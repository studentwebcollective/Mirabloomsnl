import { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('MIRA Blooms render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 text-center text-[#1D1917]">
          <div className="max-w-md rounded-lg border border-[#E6E0D8] bg-white p-8 shadow-sm">
            <h1 className="font-display text-2xl font-medium text-[#5C1B28]">
              MIRA Blooms
            </h1>
            <p className="mt-2 text-sm text-[#57504B]">
              Er ging tijdelijk iets mis bij het laden van de pagina. Vernieuw
              de pagina om verder te gaan.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center justify-center rounded-md bg-[#5C1B28] px-5 py-2.5 text-xs font-medium text-[#FAF8F5] hover:bg-[#46131D]"
            >
              Pagina vernieuwen
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
