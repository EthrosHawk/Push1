import React from 'react';
import { RefreshCw, X, Sparkles, AlertTriangle, Zap } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface BlinkModalProps {
  opponentName: string;
  opponentHandCount: number;
  currentAmbient: number;
  hasInsightOnOpponent: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const BlinkModal: React.FC<BlinkModalProps> = ({
  opponentName,
  opponentHandCount,
  currentAmbient,
  hasInsightOnOpponent,
  onConfirm,
  onClose,
}) => {
  const { language } = useLanguage();
  const BLINK_COST = 500;
  const remainingAfter = Math.max(0, currentAmbient - BLINK_COST);
  const willExhaust = remainingAfter <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-[#16101b] border border-purple-700/80 rounded-2xl p-5 sm:p-6 shadow-2xl text-amber-100 flex flex-col gap-4 text-center">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-purple-300/60 hover:text-amber-200 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="p-3 bg-purple-950/80 rounded-full border border-purple-500/60 shadow-[0_0_24px_rgba(168,85,247,0.35)]">
            <RefreshCw className="w-7 h-7 text-purple-300 animate-spin" style={{ animationDuration: '5s' }} />
          </div>
          <h2 className="text-base font-cinzel font-bold text-purple-200">
            {language === 'fr' ? 'Éclipse Spatiale : Blink' : 'Temporal Pivot: Blink'}
          </h2>
          <p className="text-xs text-purple-300/80">
            {language === 'fr'
              ? `Dépensez 500 magie ambiante pour forcer ${opponentName} à défausser et repiocher toute sa main.`
              : `Spend 500 ambient magic to force ${opponentName} to discard and redraw their entire hand.`}
          </p>
        </div>

        {/* Effect Summary */}
        <div className="p-3.5 rounded-xl bg-black/60 border border-purple-800/60 space-y-2 text-left">
          <div className="flex items-center justify-between text-xs">
            <span className="font-cinzel text-purple-300 font-semibold">
              {language === 'fr' ? 'Cible du Sort :' : 'Target Hand:'}
            </span>
            <span className="font-mono-numbers font-bold text-amber-200">
              {opponentName} ({opponentHandCount} {language === 'fr' ? 'cartes' : 'cards'})
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-cinzel text-purple-300 font-semibold">
              {language === 'fr' ? 'Coût en Magie Ambiante :' : 'Ambient Magic Cost:'}
            </span>
            <span className="font-mono-numbers font-bold text-rose-300">
              -500 {language === 'fr' ? 'Magie' : 'Magic'}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs border-t border-purple-900/40 pt-2">
            <span className="font-cinzel text-amber-300/85">
              {language === 'fr' ? 'Réserve Restante :' : 'Chamber Remaining:'}
            </span>
            <span className="font-mono-numbers font-bold text-amber-200">
              {currentAmbient} ➔ {remainingAfter}
            </span>
          </div>
        </div>

        {/* Tactical notes */}
        <div className="p-2.5 rounded-lg bg-purple-950/35 border border-purple-800/40 text-[11px] text-purple-200/85 text-left flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-purple-300 shrink-0 mt-0.5" />
          <p>
            {language === 'fr'
              ? `Toutes les cartes actuelles de ${opponentName} (y compris les cartes transmutées ou Jokers) sont défaussées et remplacées par ${opponentHandCount} nouvelles cartes du paquet.`
              : `All of ${opponentName}'s current cards (including transmuted cards or Win Jokers) are discarded and replaced with ${opponentHandCount} fresh cards from the deck.`}
          </p>
        </div>

        {hasInsightOnOpponent && (
          <div className="p-2 rounded-lg bg-sky-950/40 border border-sky-700/40 text-[11px] text-sky-200/85 text-left flex items-start gap-2">
            <Zap className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
            <span>
              {language === 'fr'
                ? 'Votre Pénétration d’Esprit précédente sera réinitialisée sur sa nouvelle main.'
                : 'Your prior Insight reveal will reset since they are drawing a brand-new hand.'}
            </span>
          </div>
        )}

        {willExhaust && (
          <div className="p-2 rounded-lg bg-rose-950/50 border border-rose-600/60 text-[11px] text-rose-200 text-left flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>
              {language === 'fr'
                ? 'Attention : dépenser 500 magie videra la chambre (0) et déclenchera immédiatement la Révélation Runique !'
                : 'Warning: spending 500 magic will drain the chamber to 0 and immediately trigger Runic Revelation!'}
            </span>
          </div>
        )}

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-black/50 hover:bg-black/70 text-amber-300 transition-colors cursor-pointer"
          >
            {language === 'fr' ? 'Annuler' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={currentAmbient < BLINK_COST}
            className="flex-1 py-2.5 text-xs font-cinzel font-bold rounded-lg bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white shadow-lg shadow-purple-700/30 transition-all cursor-pointer disabled:opacity-40"
          >
            {language === 'fr' ? 'Lancer Blink (-500 Magie)' : 'Cast Blink (-500 Magic)'}
          </button>
        </div>
      </div>
    </div>
  );
};
