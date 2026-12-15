import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info.componentStack);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-background text-light-on-background flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-md border border-light-outline-variant bg-light-surface p-6 flex flex-col gap-3 text-center">
            <span className="material-symbols-outlined text-4xl text-light-error mx-auto" aria-hidden="true">
              error_outline
            </span>
            <h2 className="font-title text-title-md text-light-on-surface">
              Something went wrong
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Please reload the app. Your DDEAL data remains safely stored in your PC local space.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 w-full py-2.5 px-4 rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
