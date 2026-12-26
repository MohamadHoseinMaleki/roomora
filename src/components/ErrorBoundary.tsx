import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { reportError } from '@/lib/errors';

// ---------------------------------------------------------------------------
// Persian error boundary (Task 005). Wraps the viewport and the control
// panel in EditorPage so a rendering failure in one surface shows a
// recoverable Persian fallback instead of a blank app. Errors are routed
// through reportError (console + future remote reporter seam).
// ---------------------------------------------------------------------------

interface ErrorBoundaryProps {
  /** Persian label of the failing surface, shown in the fallback */
  title: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error): void {
    reportError(error, `ui:${this.props.title}`);
  }

  private handleRetry = () => {
    this.setState({ error: null });
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-ink-800/60 p-6 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/15 text-red-300">
          <AlertTriangle size={22} />
        </span>
        <p className="text-sm font-bold text-slate-100">
          در نمایش «{this.props.title}» مشکلی پیش آمد
        </p>
        <p className="max-w-sm text-xs leading-6 text-slate-400">
          پروژه شما ذخیره شده و از بین نمی‌رود. می‌توانید دوباره تلاش کنید یا صفحه را تازه‌سازی
          کنید.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={this.handleRetry}
            className="flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-bold text-white shadow-soft transition hover:bg-orange-400"
          >
            <RefreshCw size={14} />
            تلاش دوباره
          </button>
          <button
            type="button"
            onClick={this.handleReload}
            className="rounded-xl bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
          >
            تازه‌سازی صفحه
          </button>
        </div>
      </div>
    );
  }
}
