import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Beklenmeyen bir hata oluştu.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let friendly = 'Sayfa yüklenirken beklenmeyen bir hata oluştu.';
      if (
        this.state.message.includes('Missing or insufficient permissions') ||
        this.state.message.includes('permission-denied')
      ) {
        friendly =
          'Bu içeriğe erişim yetkiniz bulunmuyor. Lütfen yetkili hesapla tekrar giriş yapın.';
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF7F0] p-6 text-[#171512]">
          <div className="w-full max-w-md rounded-xl border border-[#DFD6C5] bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2C21A]/20 text-[#8A6500]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold">
              Bir Sorun Oluştu
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#595247]">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 min-h-[44px] rounded-md bg-[#12110F] px-6 py-2.5 text-sm font-bold text-[#F2C21A] transition-colors hover:bg-[#26231E]"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
