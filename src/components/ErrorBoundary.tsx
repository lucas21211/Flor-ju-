import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Erro capturado na aplicação:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-areia px-6 text-center text-cacau">
          <h1 className="font-display text-3xl font-semibold">
            Ops, algo inesperado aconteceu
          </h1>
          <p className="mt-3 max-w-md text-sm text-cacau-muted">
            Não foi possível carregar esta parte da página agora. Recarregue o navegador para tentar novamente.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 min-h-[44px] rounded-sm bg-cacau px-6 py-2.5 text-sm font-medium text-areia transition-colors hover:bg-terracota-dark"
          >
            Recarregar página
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
