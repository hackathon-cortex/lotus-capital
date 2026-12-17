import React, { useState, ReactNode } from 'react';
import { AuthContext, AuthUser, UserRole } from '../../src/context/AuthContext';

export const defaultTestAdminUser: AuthUser = {
  id: 'usr_test_001',
  name: 'Abhilash Chudasama',
  email: 'lotuscapitalinfo@gmail.com',
  role: 'admin',
  permissions: ['all'],
};

export interface TestAuthProviderProps {
  children: ReactNode;
  initialUser?: AuthUser | null;
  initialLoading?: boolean;
}

/**
 * Test-only AuthContext wrapper strictly confined to Vitest test files.
 * Production code uses AuthProvider from src/context/AuthContext.tsx exclusively.
 */
export const MockAuthProvider: React.FC<TestAuthProviderProps> = ({
  children,
  initialUser = defaultTestAdminUser,
  initialLoading = false,
}) => {
  const [user, setUser] = useState<AuthUser | null>(initialUser);
  const [isLoading] = useState<boolean>(initialLoading);
  const [backendConnected] = useState<boolean>(true);
  const [token, setToken] = useState<string | null>(initialUser ? 'test_jwt_token' : null);

  const login = async (email: string): Promise<{ success: boolean; error?: string }> => {
    const testUser: AuthUser = {
      id: 'usr_test_session',
      name: email.split('@')[0],
      email,
      role: 'admin',
      permissions: ['all'],
    };
    setUser(testUser);
    setToken('test_jwt_token');
    return { success: true };
  };

  const validateMfa = async (_mfaToken: string, _code: string) => ({ success: true });

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  const hasRole = (requiredRole: UserRole): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    return user.role === requiredRole;
  };

  const changePassword = async () => ({ success: true });

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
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
