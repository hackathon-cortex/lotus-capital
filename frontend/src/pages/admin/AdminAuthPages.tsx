import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link, useParams, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth, cleanAuthErrorMessage } from '../../context/AuthContext';
import { api } from '../../api/client';

const LOCKOUT_STORAGE_KEY = 'lotus_admin_login_locked_until';

function getStoredLockoutSeconds(): number {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return 0;
    const until = Number.parseInt(raw, 10);
    if (!Number.isFinite(until)) return 0;
    const rem = Math.ceil((until - Date.now()) / 1000);
    if (rem <= 0) {
      localStorage.removeItem(LOCKOUT_STORAGE_KEY);
      return 0;
    }
    return rem;
  } catch {
    return 0;
  }
}

function formatLockoutTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface AdminLoginProps {
  defaultTab?: 'login' | 'signup';
}

export const AdminLogin: React.FC<AdminLoginProps> = () => {
  const { login, validateMfa, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next') || '/admin/dashboard';

  // Login form state - clean placeholders without prefilled credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(() => getStoredLockoutSeconds());

  // Two-Factor Authentication state
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');

  const isLocked = lockoutSeconds > 0;

  useEffect(() => {
    if (!isLocked) return;

    const timer = window.setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          try {
            localStorage.removeItem(LOCKOUT_STORAGE_KEY);
          } catch {
            // ignore storage failure
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isLocked]);

  const activateLockoutTimer = (seconds: number) => {
    const safeSeconds = Math.max(1, Math.ceil(seconds));
    try {
      localStorage.setItem(LOCKOUT_STORAGE_KEY, String(Date.now() + safeSeconds * 1000));
    } catch {
      // ignore storage failure
    }
    setLockoutSeconds(safeSeconds);
  };

  const clearLockoutTimer = () => {
    try {
      localStorage.removeItem(LOCKOUT_STORAGE_KEY);
    } catch {
      // ignore storage failure
    }
    setLockoutSeconds(0);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        clearLockoutTimer();
        navigate(decodeURIComponent(next), { replace: true });
      } else if (result.mfa_required && result.mfa_token) {
        setMfaRequired(true);
        setMfaToken(result.mfa_token);
        setError(null);
      } else if (result.mfa_required && !result.mfa_token) {
        setError('MFA verification required. Please try signing in again.');
      } else {
        if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
          activateLockoutTimer(result.retryAfterSeconds);
        }
        setError(cleanAuthErrorMessage(result.error, 'Invalid email or password.'));
      }
    } catch (err: any) {
      setError(cleanAuthErrorMessage(err, 'Unable to connect to backend service.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutSeconds > 0) return;
    if (!mfaToken) {
      setError('MFA verification required. Please sign in again.');
      return;
    }
    if (!mfaCode.trim()) {
      setError('Invalid MFA verification code. Please enter your code.');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await validateMfa(mfaToken, mfaCode.trim());
      if (res.success) {
        clearLockoutTimer();
        navigate(decodeURIComponent(next), { replace: true });
      } else {
        if (res.retryAfterSeconds && res.retryAfterSeconds > 0) {
          activateLockoutTimer(res.retryAfterSeconds);
          setMfaRequired(false);
          setMfaToken(null);
          setMfaCode('');
        }
        setError(cleanAuthErrorMessage(res.error, 'Invalid MFA verification code.'));
      }
    } catch (err: any) {
      setError(cleanAuthErrorMessage(err, 'Invalid MFA verification code.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin Sign In | Lotus Capital</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--silver-100)', padding: '1.5rem' }}>
        <div className="card" style={{ maxWidth: '460px', width: '100%', padding: '2.5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <img
              src="/assets/lotus_capital_logo_traced.svg"
              alt="Lotus Capital"
              style={{ height: '48px', marginBottom: '1rem' }}
            />
            <h2>Admin Sign In</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
              Lotus Capital Secure Admin Portal
            </p>
          </div>

          {lockoutSeconds > 0 && (
            <div
              role="alert"
              data-testid="login-lockout-timer"
              style={{
                display: 'block',
                padding: '0.75rem 0.9rem',
                marginBottom: '1rem',
                color: '#991b1b',
                backgroundColor: 'rgba(233, 35, 50, 0.1)',
                border: '1px solid #e92332',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              <div>Too many failed login attempts. Intruder protection is active.</div>
              <div style={{ marginTop: '0.35rem', fontFamily: 'monospace', fontSize: '0.95rem' }}>
                Try again in {formatLockoutTimer(lockoutSeconds)}
              </div>
            </div>
          )}

          {error && lockoutSeconds <= 0 && (
            <div
              style={{
                display: 'block',
                padding: '0.6rem 0.8rem',
                marginBottom: '1rem',
                color: '#e92332',
                backgroundColor: 'rgba(233, 35, 50, 0.08)',
                border: '1px solid #e92332',
                borderRadius: '4px',
                fontSize: '0.85rem',
              }}
            >
              {error}
            </div>
          )}

          {isAuthenticated && !error && (
            <div className="badge badge-info" style={{ display: 'block', padding: '0.5rem', marginBottom: '1rem', textAlign: 'center' }}>
              Currently signed in. Submitting will refresh or switch session.
            </div>
          )}

          {mfaRequired ? (
            <form onSubmit={handleMfaSubmit}>
              <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>🔐</span>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)', margin: '0 0 0.4rem' }}>
                  Two-Factor Authentication
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0 }}>
                  Enter the 6-digit authenticator code from your mobile app or an emergency backup code.
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="mfa-code" className="form-label">Authentication Code</label>
                <input
                  id="mfa-code"
                  type="text"
                  className="form-control"
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="e.g. 123456"
                  maxLength={16}
                  autoFocus
                  disabled={isSubmitting || lockoutSeconds > 0}
                  required
                  style={{ textAlign: 'center', fontSize: '1.2rem', letterSpacing: '0.2em', fontFamily: 'monospace' }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.5rem' }}
                disabled={isSubmitting || lockoutSeconds > 0 || !mfaCode.trim()}
              >
                {lockoutSeconds > 0
                  ? `Locked (${formatLockoutTimer(lockoutSeconds)})`
                  : isSubmitting
                  ? 'Verifying Code...'
                  : 'Verify & Continue'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setMfaRequired(false);
                    setMfaToken(null);
                    setMfaCode('');
                  }}
                  style={{ background: 'transparent', border: 'none', color: 'var(--navy-700)', fontSize: '0.82rem', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  ← Back to Email and Password
                </button>
              </div>
            </form>
          ) : (
            /* Sign In Form */
            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  disabled={isSubmitting || lockoutSeconds > 0}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="login-password" className="form-label">Password</label>
                <input
                  id="login-password"
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  disabled={isSubmitting || lockoutSeconds > 0}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '1rem', fontSize: '0.85rem' }}>
                <Link to="/admin/forgot-password" style={{ color: 'var(--navy-700)' }}>
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.5rem' }}
                disabled={isSubmitting || lockoutSeconds > 0}
              >
                {lockoutSeconds > 0
                  ? `Locked (${formatLockoutTimer(lockoutSeconds)})`
                  : isSubmitting
                  ? 'Authenticating...'
                  : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export const AdminSignUp: React.FC = () => {
  return <Navigate to="/admin/login" replace />;
};

export const AdminForgotPassword: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.auth.forgotPassword(email);
    } catch {
      // Always treat response neutrally to prevent account enumeration
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  };

  return (
    <>
      <Helmet>
        <title>Reset Password | Lotus Capital Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--silver-100)', padding: '1.5rem' }}>
        <div className="card" style={{ maxWidth: '440px', width: '100%', padding: '2.5rem' }}>
          <h2>Reset Password</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1.5rem' }}>
            Enter your work email and we will send a password reset link if the account exists.
          </p>

          {submitted ? (
            <div className="badge badge-success" style={{ display: 'block', padding: '1rem', lineHeight: '1.6', textAlign: 'left' }}>
              If an account exists for {email}, a password reset link has been dispatched. (Neutral security response)
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="reset-email" className="form-label">Email Address</label>
                <input
                  id="reset-email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@lotuscapital.in"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          )}

          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <Link to="/admin/login" style={{ fontSize: '0.85rem' }}>
              &larr; Back to login
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export const AdminResetPassword: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      await api.auth.resetPassword(token, password);
      setDone(true);
    } catch (err: any) {
      setError(cleanAuthErrorMessage(err, 'Password reset token is invalid or has expired.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Set New Password | Lotus Capital Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--silver-100)', padding: '1.5rem' }}>
        <div className="card" style={{ maxWidth: '440px', width: '100%', padding: '2.5rem' }}>
          <h2>Set New Password</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1rem' }}>
            Reset token: <code>{token}</code>
          </p>

          {error && (
            <div
              style={{
                display: 'block',
                padding: '0.6rem 0.8rem',
                marginBottom: '1rem',
                color: '#e92332',
                backgroundColor: 'rgba(233, 35, 50, 0.08)',
                border: '1px solid #e92332',
                borderRadius: '4px',
                fontSize: '0.85rem',
              }}
            >
              {error}
            </div>
          )}

          {done ? (
            <div>
              <div className="badge badge-success" style={{ display: 'block', padding: '1rem', marginBottom: '1.5rem' }}>
                Your password has been successfully reset.
              </div>
              <Link to="/admin/login" className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
                Sign In With New Password
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="new-pw" className="form-label">New Password</label>
                <input
                  id="new-pw"
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={12}
                  placeholder="At least 12 characters"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading || password.length < 12}>
                {loading ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

