import React, { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useLanguage } from '../i18n/LanguageContext';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] sm:text-xs font-cinzel font-bold text-amber-200 bg-amber-950/75 hover:bg-amber-900/75 border border-amber-500/45 shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
        title={isFr ? 'Installer Push en application autonome' : 'Install Push as a standalone app'}
      >
        <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
        <span className="hidden sm:inline">{isFr ? 'Installer' : 'Install'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] sm:text-xs font-cinzel font-bold text-amber-200 bg-amber-950/75 hover:bg-amber-900/75 border border-amber-500/45 shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
          title={
            isFr
              ? "Ajouter Push sur l'écran d'accueil de votre iPhone"
              : 'Add Push to your iPhone Home Screen'
          }
        >
          <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
          <span className="hidden sm:inline">{isFr ? 'App iOS' : 'Add App'}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isFr ? 'Installer sur iPhone' : 'Install on iPhone'}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-amber-600/45 bg-[#140c08] p-5 shadow-2xl text-amber-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 border-b border-amber-900/50 pb-3">
                <h3 className="font-cinzel text-sm sm:text-base font-bold text-amber-300">
                  {isFr ? "Ajouter à l'écran d'accueil" : 'Add to iPhone Home Screen'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={isFr ? 'Fermer' : 'Close'}
                  className="p-1 rounded-lg text-amber-400/70 hover:text-amber-200 hover:bg-amber-950/60 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="mt-3 text-xs text-amber-200/80 leading-relaxed">
                {isFr
                  ? 'Installez Push en plein écran pour jouer hors ligne comme une application native :'
                  : 'Install Push full-screen for native offline play on iPhone:'}
              </p>

              <ol className="mt-3 space-y-2.5 text-xs text-amber-100/90">
                <li className="flex items-start gap-2.5 rounded-lg bg-black/40 border border-amber-900/40 p-2.5">
                  <Share className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {isFr ? (
                      <>
                        1. Appuyez sur le bouton <strong className="text-amber-300">Partager</strong>{' '}
                        dans la barre Safari.
                      </>
                    ) : (
                      <>
                        1. Tap the <strong className="text-amber-300">Share</strong> button in the
                        Safari toolbar.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5 rounded-lg bg-black/40 border border-amber-900/40 p-2.5">
                  <PlusSquare className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    {isFr ? (
                      <>
                        2. Faites défiler et choisissez{' '}
                        <strong className="text-amber-300">Sur l&apos;écran d&apos;accueil</strong>.
                      </>
                    ) : (
                      <>
                        2. Scroll down and tap{' '}
                        <strong className="text-amber-300">Add to Home Screen</strong>.
                      </>
                    )}
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 py-2 font-cinzel text-xs font-bold text-black hover:from-amber-400 hover:to-amber-300 transition-all cursor-pointer"
              >
                {isFr ? 'Compris' : 'Got It'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
