import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught error:', error, info.componentStack);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendlyDetail =
      'Please refresh the page. If this happened while editing content, verify you are signed in with the authorized owner account.';
    try {
      const parsed = JSON.parse(this.state.message) as { error?: string };
      if (parsed.error?.toLowerCase().includes('permission')) {
        friendlyDetail =
          'Permission was denied for this action. Sign in with the verified owner account to manage protected content.';
      }
    } catch {
      // Non-JSON error message, keep friendly default copy
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--canvas)] px-6 text-[var(--ink)]">
        <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-8">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--hero-name-accent)]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="font-display mt-5 text-2xl font-bold tracking-tight">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            {friendlyDetail}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2.5 text-sm font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Reload Page</span>
          </button>
        </div>
      </div>
    );
  }
}
