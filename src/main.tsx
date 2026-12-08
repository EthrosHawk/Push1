import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { LanguageProvider } from './i18n/LanguageContext';
import { CardArtStyleProvider } from './contexts/CardArtStyleContext';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected runtime error',
    };
  }

  handleResetCacheAndReload = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((reg) => reg.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } catch {
      // Ignore cleanup errors and proceed to reload
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[#0c0806] text-[#e8dfd6] p-6">
          <div className="max-w-md w-full rounded-2xl border border-amber-600/45 bg-[#150d08] p-6 text-center shadow-2xl">
            <h1 className="font-cinzel text-lg font-bold text-amber-300">
              Push: The Magicians Ambient Card Duel
            </h1>
            <p className="mt-2 text-xs text-amber-200/80 leading-relaxed">
              The chamber encountered a rendering disruption ({this.state.errorMessage}). Clear cached files and reload to restore the duel.
            </p>
            <button
              type="button"
              onClick={this.handleResetCacheAndReload}
              className="mt-4 px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 text-black font-cinzel text-xs font-bold cursor-pointer"
            >
              Reset Cache &amp; Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener(
    'load',
    () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((registration) => {
          registration.update().catch(() => undefined);
          registration.addEventListener('updatefound', () => {
            const installing = registration.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                installing.postMessage({ type: 'SKIP_WAITING' });
              }
            });
          });
        })
        .catch(() => {
          // Silently ignore SW registration errors in restricted preview sandboxes
        });
    },
    { once: true }
  );
}

function mountApp() {
  let container = document.getElementById('root');
  if (!container) {
    container = document.createElement('div');
    container.id = 'root';
    document.body.appendChild(container);
  }

  const root = createRoot(container);
  root.render(
    <AppErrorBoundary>
      <LanguageProvider>
        <CardArtStyleProvider>
          <App />
        </CardArtStyleProvider>
      </LanguageProvider>
    </AppErrorBoundary>
  );

  registerServiceWorker();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountApp, { once: true });
} else {
  mountApp();
}
