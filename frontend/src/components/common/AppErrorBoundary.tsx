import React from 'react';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
  scope?: 'app' | 'admin';
}

interface AppErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
  errorMessage: string;
}

const CHUNK_RELOAD_KEY = 'lotus_chunk_reload_at';
const CHUNK_RELOAD_COOLDOWN_MS = 15000;

function isChunkLoadError(error: unknown): boolean {
  const msg = String((error as Error)?.message || error || '').toLowerCase();
  const name = String((error as Error)?.name || '').toLowerCase();
  return (
    name.includes('chunkloaderror') ||
    msg.includes('loading chunk') ||
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('error loading dynamically imported module')
  );
}

/**
 * Prevents blank white screens across the app and admin portal.
 * Automatically reloads once when a stale Vite chunk hash occurs after a new deploy.
 */
export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      isChunkError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      isChunkError: isChunkLoadError(error),
      errorMessage: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(error: Error): void {
    if (isChunkLoadError(error) && typeof window !== 'undefined') {
      try {
        const lastReload = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || '0');
        const now = Date.now();
        if (!Number.isFinite(lastReload) || now - lastReload > CHUNK_RELOAD_COOLDOWN_MS) {
          window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
          window.location.reload();
          return;
        }
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isAdmin = this.props.scope === 'admin';

    return (
      <div
        role="alert"
        data-testid="app-error-fallback"
        style={{
          minHeight: isAdmin ? '60vh' : '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1.25rem',
          backgroundColor: '#071B30',
          color: '#FFFFFF',
          fontFamily: 'Inter, system-ui, sans-serif',
        }}
      >
        <div
          style={{
            maxWidth: '460px',
            width: '100%',
            padding: '2rem',
            borderRadius: '16px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            textAlign: 'center',
          }}
        >
          <h2
            style={{
              margin: '0 0 0.75rem',
              fontSize: '1.25rem',
              fontWeight: 700,
              color: '#FFFFFF',
            }}
          >
            {this.state.isChunkError ? 'New update available' : 'Unable to display this view'}
          </h2>
          <p
            style={{
              margin: '0 0 1.5rem',
              fontSize: '0.9rem',
              lineHeight: 1.55,
              color: '#D7D9DC',
            }}
          >
            {this.state.isChunkError
              ? 'A newer version of Lotus Capital was deployed. Reload the page to load the latest view.'
              : 'Something interrupted rendering. Reloading usually resolves this immediately.'}
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#D9232D',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              Reload Page
            </button>
            <a
              href="/"
              style={{
                padding: '0.65rem 1.25rem',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#FFFFFF',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.9rem',
              }}
            >
              Return Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
