import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface BoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected render error',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ORETM AI ErrorBoundary:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const handleResetUiPrefs = () => {
      try {
        const keys = Object.keys(localStorage);
        for (const k of keys) {
          if (k.startsWith('oretm_ai_settings_')) {
            localStorage.removeItem(k);
          }
        }
      } catch {
        // Ignore storage restrictions
      }
      window.location.reload();
    };

    return (
      <div className="min-h-[100dvh] flex items-center justify-center p-6 bg-[#F7F9FD] dark:bg-[#121318] text-[#1A1C22] dark:text-[#E6E1E5]">
        <div className="w-full max-w-sm rounded-[28px] bg-white dark:bg-[#1B1D26] border border-black/10 dark:border-white/10 p-6 text-center space-y-4 shadow-xl">
          <div className="text-base font-semibold">ORETM AI</div>
          <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-relaxed">
            Произошёл временный сбой отображения. Нажмите кнопку ниже, чтобы восстановить интерфейс.
          </p>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                backgroundColor: 'var(--m3-accent, #2B59C3)',
                color: '#FFFFFF',
              }}
              className="w-full min-h-[44px] rounded-full text-sm font-semibold active:scale-[0.98] transition-transform"
            >
              Перезагрузить
            </button>
            <button
              type="button"
              onClick={handleResetUiPrefs}
              className="w-full min-h-[40px] rounded-full bg-[#EEF2FA] dark:bg-[#232632] text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] active:scale-[0.98] transition-transform"
            >
              Сбросить настройки темы и обновить
            </button>
          </div>
        </div>
      </div>
    );
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
