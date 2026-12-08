import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useLanguage } from '../i18n/LanguageContext';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { language } = useLanguage();
  const isFr = language === 'fr';

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 left-3 z-[75] flex items-center gap-2 rounded-lg border border-amber-500/50 bg-[#1a0f08]/95 px-3 py-1.5 text-[11px] font-cinzel font-semibold text-amber-200 shadow-lg backdrop-blur-md"
      style={{
        marginBottom: 'env(safe-area-inset-bottom, 0px)',
        marginLeft: 'env(safe-area-inset-left, 0px)',
      }}
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>
        {isFr
          ? 'Mode hors ligne — Jeu en cache actif'
          : 'Offline Mode — Playing from cached chamber'}
      </span>
    </div>
  );
};
