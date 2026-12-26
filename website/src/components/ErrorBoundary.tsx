import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#11100F] text-[#F2E9D8] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#1B1917] border border-[#C9B99A]/25 p-6 text-center space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C65D32]">
              Unexpected View Error
            </p>
            <h1 className="font-display text-3xl font-medium">Something went wrong</h1>
            <p className="text-sm text-[#C9B99A]">
              Please reload the page or return to the Namastey home screen.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                window.history.pushState({}, '', '/');
                window.location.reload();
              }}
              className="px-6 py-2.5 bg-[#C65D32] hover:bg-[#A7472D] text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
            >
              Reload Namastey
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

