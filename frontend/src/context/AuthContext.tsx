import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api, getAccessToken, setAccessToken } from '../api/client';
import { UserProfile } from '../api/types';

export type UserRole = 'admin' | 'staff';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  permissions: string[];
}

export interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  backendConnected: boolean;
  token: string | null;
  login: (
    email: string,
    password: string
  ) => Promise<{
    success: boolean;
    error?: string;
    retryAfterSeconds?: number;
    mfa_required?: boolean;
    mfa_token?: string;
  }>;
  validateMfa: (
    mfaToken: string,
    code: string
  ) => Promise<{ success: boolean; error?: string; retryAfterSeconds?: number }>;
  logout: () => void;
  hasRole: (requiredRole: UserRole) => boolean;
  changePassword: (oldPass: string, newPass: string) => Promise<{ success: boolean; error?: string }>;
}

/**
 * Format and sanitize authentication error messages for user-facing UI.
 * Never exposes raw Zod error JSON, Python tracebacks, or sensitive internal details.
 */
export function cleanAuthErrorMessage(err: any, defaultFallback = 'Authentication failed.'): string {
  if (!err) return defaultFallback;

  const rawMsg = typeof err === 'string' ? err : err.message || '';

  // 1. If error message is a raw JSON string (such as Zod issues array or backend JSON)
  if (rawMsg.startsWith('[') || rawMsg.startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMsg);
      if (
        Array.isArray(parsed) &&
        parsed.some((p: any) => p?.path?.includes('mfa_token') || p?.path?.includes('totp') || p?.path?.includes('code'))
      ) {
        return 'MFA verification required.';
      }
    } catch {
      // ignore JSON parse error
    }
    return defaultFallback;
  }

  const lower = rawMsg.toLowerCase();

  // 2. Specific auth error mappings
  if (
    lower.includes('invalid email or password') ||
    lower.includes('invalid credentials') ||
    lower.includes('incorrect password') ||
    lower.includes('wrong password')
  ) {
    return 'Invalid email or password.';
  }
  if (
    lower.includes('mfa session expired') ||
    lower.includes('mfa verification required') ||
    lower.includes('mfa session') ||
    lower.includes('mfa challenge') ||
    lower.includes('mfa token')
  ) {
    return 'MFA verification required. Please log in again.';
  }
  if (
    lower.includes('two-factor') ||
    lower.includes('mfa') ||
    lower.includes('totp') ||
    lower.includes('verification code') ||
    lower.includes('recovery code')
  ) {
    return 'Invalid MFA verification code.';
  }
  if (lower.includes('deactivated') || lower.includes('inactive')) {
    return 'Account is deactivated. Please contact an administrator.';
  }
  if (lower.includes('locked') || lower.includes('too many') || lower.includes('rate limit')) {
    return 'Too many login attempts. Account temporarily locked. Please try again later.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch') || lower.includes('timeout')) {
    return 'Unable to connect to backend service. Please check your connection.';
  }

  // 3. Reject any technical stack traces, file paths, or long cryptic messages
  if (
    rawMsg.includes('Traceback') ||
    rawMsg.includes(' at ') ||
    rawMsg.includes('TypeError') ||
    rawMsg.includes('SyntaxError') ||
    rawMsg.includes('expected string') ||
    rawMsg.includes('null') ||
    rawMsg.includes('undefined') ||
    rawMsg.length > 120
  ) {
    return defaultFallback;
  }

  return rawMsg;
}

function extractRetryAfterSeconds(err: any): number | undefined {
  const raw = err?.details?.retry_after_seconds;
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.ceil(raw);
  }
  if (err?.status === 429) {
    return 900;
  }
  return undefined;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Security Hardening: Initial state MUST be null (fail-closed).
  // No hardcoded defaultAdminUser in production.
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [backendConnected, setBackendConnected] = useState<boolean>(false);
  const [token, setTokenState] = useState<string | null>(getAccessToken());

  const mapBackendUser = (profile: UserProfile): AuthUser => ({
    id: String(profile.id),
    name: profile.full_name || profile.email.split('@')[0],
    email: profile.email,
    role: profile.role === 'editor' ? 'staff' : 'admin',
    permissions: profile.role === 'editor' ? ['view_leads', 'edit_content'] : ['all'],
  });

  useEffect(() => {
    let mounted = true;

    async function checkAuthSession() {
      try {
        const existingToken = getAccessToken();

        // If no token exists, immediately fail-closed and finish loading
        if (!existingToken) {
          if (mounted) {
            setUser(null);
            setTokenState(null);
            setIsLoading(false);
          }
          return;
        }

        // Verify backend health
        try {
          const health = await api.public.checkHealth();
          if (mounted && health && health.status === 'healthy') {
            setBackendConnected(true);
          }
        } catch {
          // Health check non-critical if offline
        }

        // Verify existing token with backend /api/v1/auth/me
        try {
          const profile = await api.auth.getMe();
          if (mounted && profile) {
            setUser(mapBackendUser(profile));
            setTokenState(existingToken);
            setBackendConnected(true);
          }
        } catch {
          // Attempt silent refresh
          try {
            const refreshed = await api.auth.refreshToken();
            if (mounted && refreshed?.user) {
              setUser(mapBackendUser(refreshed.user));
              setTokenState(refreshed.access_token);
              setAccessToken(refreshed.access_token);
              setBackendConnected(true);
            } else {
              throw new Error('Refresh failed');
            }
          } catch {
            // Failed refresh: wipe tokens and force unauthenticated
            setAccessToken(null);
            if (mounted) {
              setTokenState(null);
              setUser(null);
            }
          }
        }
      } catch {
        if (mounted) {
          setBackendConnected(false);
          setUser(null);
          setTokenState(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    checkAuthSession();

    return () => {
      mounted = false;
    };
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<{
    success: boolean;
    error?: string;
    retryAfterSeconds?: number;
    mfa_required?: boolean;
    mfa_token?: string;
  }> => {
    if (!password || password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    try {
      const tokenRes = await api.auth.login(email, password);
      if (tokenRes.mfa_required) {
        return {
          success: false,
          mfa_required: true,
          mfa_token: tokenRes.mfa_token || undefined,
        };
      }
      if (tokenRes.user) {
        const mapped = mapBackendUser(tokenRes.user);
        setUser(mapped);
      }
      setTokenState(tokenRes.access_token || null);
      setBackendConnected(true);
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: cleanAuthErrorMessage(err, 'Invalid email or password. Please verify credentials.'),
        retryAfterSeconds: extractRetryAfterSeconds(err),
      };
    }
  };

  const validateMfa = async (
    mfaToken: string,
    code: string
  ): Promise<{ success: boolean; error?: string; retryAfterSeconds?: number }> => {
    if (!mfaToken || !mfaToken.trim()) {
      return { success: false, error: 'MFA verification required. Please log in again.' };
    }
    if (!code || !code.trim()) {
      return { success: false, error: 'Invalid MFA verification code.' };
    }

    try {
      const tokenRes = await api.auth.validateMfaLogin(mfaToken.trim(), code.trim());
      if (tokenRes.user) {
        setUser(mapBackendUser(tokenRes.user));
      }
      setTokenState(tokenRes.access_token || null);
      setBackendConnected(true);
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: cleanAuthErrorMessage(err, 'Invalid MFA verification code.'),
        retryAfterSeconds: extractRetryAfterSeconds(err),
      };
    }
  };

  const logout = () => {
    api.auth.logout().catch(() => {});
    setAccessToken(null);
    setTokenState(null);
    setUser(null);
  };

  const hasRole = (requiredRole: UserRole): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user.role === requiredRole;
  };

  const changePassword = async (oldPass: string, newPass: string): Promise<{ success: boolean; error?: string }> => {
    try {
      await api.auth.changePassword(oldPass, newPass);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to change password.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user && !!token,
        isLoading,
        backendConnected,
        token,
        login,
        validateMfa,
        logout,
        hasRole,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
