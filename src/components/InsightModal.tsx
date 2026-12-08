import React from 'react';
import { Eye, CheckCircle, X, Shield, Sparkles } from 'lucide-react';
import { Card } from '../types/game';
import { CardView } from './CardView';
import { useLanguage } from '../i18n/LanguageContext';

interface InsightModalProps {
  opponentName: string;
  opponentTotal: number;
  opponentCards: Card[];
  targetThreshold: number;
  currentAmbient: number;
  onConfirm: () => void;
  onClose: () => void;
}

export const InsightModal: React.FC<InsightModalProps> = ({
  opponentName,
  opponentTotal,
  opponentCards,
  targetThreshold,
  currentAmbient,
  onConfirm,
  onClose,
}) => {
  const { language } = useLanguage();
  const eligibleOpponentCards = opponentCards.filter((c) => !c.isJoker && !c.isSurgedPokerRule);
  const diffFromTarget = Math.abs(opponentTotal - targetThreshold);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-[#16120e] border border-sky-800/80 rounded-2xl p-5 sm:p-6 shadow-2xl text-amber-100 flex flex-col gap-4 text-center">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-amber-400/60 hover:text-amber-200 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Eye Icon & Header */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="p-3 bg-sky-950/70 rounded-full border border-sky-600/50 shadow-[0_0_20px_rgba(14,165,233,0.3)]">
            <Eye className="w-7 h-7 text-sky-400 animate-pulse" />
          </div>
          <h2 className="text-base font-cinzel font-bold text-sky-200">
            {language === 'fr' ? 'Pénétration d’Esprit : Divination' : 'Insight: Arcane Scrying'}
          </h2>
          <p className="text-xs text-sky-300/80">
            {language === 'fr'
              ? `Canalisez 150 magie ambiante pour percer le voile mental de ${opponentName}`
              : `Channeling 150 ambient magic to pierce ${opponentName}'s mental shroud`}
          </p>
        </div>

        {/* Revealed Score Card */}
        <div className="p-3.5 rounded-xl bg-black/60 border border-sky-800/60 space-y-2">
          <div className="text-[10px] uppercase tracking-widest font-cinzel text-sky-400/80">
            {language === 'fr' ? `Total Révélé de ${opponentName}` : `${opponentName}'s Revealed Hand Total`}
          </div>
          <div className="font-mono-numbers font-black text-3xl text-amber-300 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]">
            {opponentTotal}
          </div>
          <div className="text-xs text-amber-200/80 flex items-center justify-center gap-2">
            <span>{language === 'fr' ? 'Seuil Cible :' : 'Target:'} <strong className="font-mono-numbers text-amber-300">{targetThreshold}</strong></span>
            <span className="text-amber-500/40">·</span>
            <span>{language === 'fr' ? 'Écart Cible :' : 'Δ from Target:'} <strong className="font-mono-numbers text-amber-300">{diffFromTarget}</strong></span>
          </div>
        </div>

        {/* Revealed Opponent Cards */}
        <div>
          <div className="text-[11px] font-cinzel font-semibold text-amber-300/80 mb-2">
            {language === 'fr' ? `Cartes Révélées dans la Main de ${opponentName} :` : `Revealed Cards in ${opponentName}'s Hand:`}
          </div>
          <div className="flex justify-center items-center gap-2 flex-wrap">
            {eligibleOpponentCards.map((card, idx) => (
              <div key={card.id || idx} className="text-center">
                <CardView card={{ ...card, faceUp: true }} size="sm" />
                <span className="text-[9px] font-mono-numbers text-amber-400/80 mt-0.5 block">
                  {language === 'fr' ? 'Valeur :' : 'Value:'} {card.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Strategic Tip */}
        <div className="p-2.5 rounded-lg bg-sky-950/40 border border-sky-800/40 text-[11px] text-sky-200/80 text-left flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
          <p>
            {language === 'fr'
              ? `Avec son score dévoilé, vous pouvez désormais cibler tactiquement une carte de ${opponentName} pour déséquilibrer son calcul !`
              : `With their score unveiled, you can now tactically target one of ${opponentName}'s cards with ambient magic to disrupt their balance!`}
          </p>
        </div>

        {/* Cost info */}
        <div className="text-[10px] font-cinzel text-amber-400/70 flex items-center justify-between px-1">
          <span>{language === 'fr' ? 'Coût : 150 Magie Ambiante' : 'Cost: 150 Ambient Magic'}</span>
          <span>{language === 'fr' ? 'Magie de Pièce :' : 'Room Magic:'} {currentAmbient} ➔ {Math.max(0, currentAmbient - 150)}</span>
        </div>

        {/* Confirm Action Button */}
        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 text-xs font-semibold rounded-lg bg-black/50 hover:bg-black/70 text-amber-400 transition-colors cursor-pointer"
          >
            {language === 'fr' ? 'Annuler' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2 text-xs font-cinzel font-bold rounded-lg bg-gradient-to-r from-sky-600 to-sky-500 hover:from-sky-500 hover:to-sky-400 text-white shadow-lg shadow-sky-600/30 transition-all cursor-pointer"
          >
            {language === 'fr' ? 'Dévoiler le Score (-150 Magie)' : 'Unveil Score (-150 Magic)'}
          </button>
        </div>
      </div>
    </div>
  );
};
