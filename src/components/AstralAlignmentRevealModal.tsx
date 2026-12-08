import React from 'react';
import { Compass, X } from 'lucide-react';
import { Card } from '../types/game';
import { CardView } from './CardView';
import { useLanguage } from '../i18n/LanguageContext';

interface AstralAlignmentRevealModalProps {
  revealedCards: Card[];
  magicGained: number;
  deckCount: number;
  onClose: () => void;
}

export const AstralAlignmentRevealModal: React.FC<AstralAlignmentRevealModalProps> = ({
  revealedCards,
  magicGained,
  deckCount,
  onClose,
}) => {
  const { language, t } = useLanguage();
  const isFr = language === 'fr';

  const describeCard = (card: Card): string => {
    if (card.isJoker) {
      if (card.jokerType === 'W') {
        return isFr ? 'Joker de Victoire' : 'Win Joker';
      }
      if (card.jokerType === 'L') {
        return isFr ? 'Joker de Défaite' : 'Loss Joker';
      }
      return isFr ? 'Joker Équilibre' : 'Scale Joker';
    }
    if (card.isEvent) {
      return isFr ? 'Événement Arcanique' : 'Arcane Event';
    }
    const discLabel = t(`discipline.${card.discipline}` as any);
    return `${discLabel} · ${card.value}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/82 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="astral-alignment-title"
    >
      <div className="relative w-full max-w-lg bg-[#0d121d] border border-sky-400/50 rounded-2xl p-6 shadow-[0_24px_64px_rgba(2,132,199,0.28)] text-slate-100 flex flex-col gap-5">
        <button
          type="button"
          onClick={onClose}
          aria-label={isFr ? 'Fermer' : 'Close'}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-sky-300/70 hover:text-sky-100 hover:bg-sky-500/15 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex flex-col items-center text-center gap-1.5">
          <div className="w-11 h-11 rounded-full bg-sky-950/90 border border-sky-400/55 flex items-center justify-center shadow-[0_0_24px_rgba(56,189,248,0.32)]">
            <Compass className="w-5 h-5 text-sky-300" />
          </div>
          <h2
            id="astral-alignment-title"
            className="text-lg font-cinzel font-bold text-sky-100 tracking-wide"
          >
            {isFr ? 'Alignement Astral' : 'Astral Alignment'}
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-sky-200/80 font-mono tabular-nums">
            <span className="text-emerald-300 font-semibold">
              +{magicGained} {isFr ? 'Magie Ambiante' : 'Ambient Magic'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isFr
                ? `${deckCount} cartes dans la pioche`
                : `${deckCount} cards in draw deck`}
            </span>
          </div>
        </div>

        <div className="h-px bg-sky-500/20" />

        {/* Revealed Top 2 Cards */}
        {revealedCards.length === 0 ? (
          <div className="py-6 text-center text-sm text-slate-300">
            {isFr
              ? 'La pioche est vide — aucune carte supplémentaire à révéler.'
              : 'The draw deck is empty — no upcoming cards remain to reveal.'}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <p className="text-xs text-slate-300 text-center max-w-md leading-relaxed">
              {isFr
                ? 'La constellation a dévoilé les prochaines cartes au sommet de la pioche, dans leur ordre exact de tirage.'
                : 'The constellation has unveiled the top cards of the draw deck in their exact draw order.'}
            </p>

            <div className="flex items-start justify-center gap-6 sm:gap-8 w-full py-1">
              {revealedCards.map((card, index) => (
                <div key={`${card.id}_${index}`} className="flex flex-col items-center gap-2.5">
                  <div className="text-xs font-cinzel font-semibold text-sky-200 tracking-wide">
                    {index === 0
                      ? isFr
                        ? '1re · Prochaine pioche'
                        : '1st · Next Draw'
                      : isFr
                      ? '2e · Carte suivante'
                      : '2nd · Following Draw'}
                  </div>
                  <div className="drop-shadow-[0_0_22px_rgba(56,189,248,0.35)]">
                    <CardView card={{ ...card, faceUp: true }} size="lg" />
                  </div>
                  <div className="text-xs text-slate-300 font-mono tabular-nums text-center">
                    {describeCard(card)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 px-4 text-xs font-cinzel font-bold rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-lg shadow-sky-600/25 transition-colors cursor-pointer whitespace-nowrap"
        >
          {isFr ? 'Retourner à la table' : 'Return to Table'}
        </button>
      </div>
    </div>
  );
};
