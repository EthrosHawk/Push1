import React from 'react';
import { Sparkles, X, Layers, AlertTriangle, Wind } from 'lucide-react';
import { Card } from '../types/game';
import { CardView } from './CardView';
import { useLanguage } from '../i18n/LanguageContext';

interface RunicWhispersModalProps {
  deckCount: number;
  currentAmbient: number;
  peekedCard: Card | null;
  onConfirmCast: () => void;
  onClose: () => void;
}

export const RunicWhispersModal: React.FC<RunicWhispersModalProps> = ({
  deckCount,
  currentAmbient,
  peekedCard,
  onConfirmCast,
  onClose,
}) => {
  const { language, t } = useLanguage();
  const WHISPERS_COST = 50;
  const canAfford = currentAmbient >= WHISPERS_COST && deckCount > 0;
  const remainingAfter = Math.max(0, currentAmbient - WHISPERS_COST);
  const willExhaust = !peekedCard && remainingAfter <= 0;

  const getPlanningHint = (card: Card) => {
    if (card.isJoker && card.jokerType === 'W') {
      return language === 'fr'
        ? "Ce Joker de Victoire repose tout au fond du paquet : personne ne le piochera sans remélange complet."
        : 'This Win Joker sits buried at the very bottom of the deck—neither duelist will draw it unless the stack reshuffles.';
    }
    if (card.isJoker && card.jokerType === 'L') {
      return language === 'fr'
        ? "Bonne nouvelle : cette Anomalie Chaotique est piégée tout en bas du paquet !"
        : "Welcome news: this chaotic Loss Joker is safely trapped at the bottom of the deck!";
    }
    if (card.isJoker && card.jokerType === 'S') {
      return language === 'fr'
        ? "La Balance d'Ember & Umber repose tout au fond du paquet."
        : "Ember & Umber's Scale rests undisturbed at the very bottom of the deck.";
    }
    if (card.isEvent) {
      return language === 'fr'
        ? "Cet Événement Arcanique est enfoui au fond du paquet et ne se déclenchera pas de sitôt."
        : 'This Arcane Event is buried at the bottom of the draw stack and will not trigger naturally soon.';
    }
    const discLabel = t(`discipline.${card.discipline}` as any);
    return language === 'fr'
      ? `${discLabel} (${card.value}) est la dernière carte du paquet (${deckCount} cartes restantes). Utilisez cette certitude pour estimer les probabilités de pioche.`
      : `${discLabel} (${card.value}) is the bottom-most card of the ${deckCount}-card deck. Factor this certainty into your draw-odds and long-term planning.`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-[#12131a] border border-indigo-700/80 rounded-2xl p-5 sm:p-6 shadow-2xl text-amber-100 flex flex-col gap-4 text-center">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-indigo-300/60 hover:text-amber-200 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="p-3 bg-indigo-950/80 rounded-full border border-indigo-500/60 shadow-[0_0_24px_rgba(99,102,241,0.35)]">
            <Wind className="w-7 h-7 text-indigo-300 animate-pulse" />
          </div>
          <h2 className="text-base font-cinzel font-bold text-indigo-200">
            {language === 'fr' ? 'Murmures Runiques · Fond du Paquet' : 'Runic Whispers · Bottom-Deck Scry'}
          </h2>
          <p className="text-xs text-indigo-300/80">
            {peekedCard
              ? language === 'fr'
                ? 'Les murmures vous ont révélé la carte tout au fond du paquet.'
                : 'The runes have whispered the identity of the bottom-most card in the deck.'
              : language === 'fr'
              ? 'Dépensez 50 magie ambiante pour percevoir secrètement la carte au fond du paquet.'
              : 'Spend 50 ambient magic to secretly peek at the bottom-most card of the deck.'}
          </p>
        </div>

        {/* Pre-cast confirmation vs Revealed card */}
        {!peekedCard ? (
          <>
            <div className="p-3.5 rounded-xl bg-black/60 border border-indigo-800/60 space-y-2 text-left">
              <div className="flex items-center justify-between text-xs">
                <span className="font-cinzel text-indigo-300 font-semibold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{language === 'fr' ? 'Profondeur du Paquet :' : 'Remaining Deck Depth:'}</span>
                </span>
                <span className="font-mono-numbers font-bold text-amber-200">
                  {deckCount} {language === 'fr' ? 'cartes' : 'cards'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-cinzel text-indigo-300 font-semibold">
                  {language === 'fr' ? 'Coût en Magie Ambiante :' : 'Ambient Magic Cost:'}
                </span>
                <span className="font-mono-numbers font-bold text-indigo-300">
                  -50 {language === 'fr' ? 'Magie' : 'Magic'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs border-t border-indigo-900/40 pt-2">
                <span className="font-cinzel text-amber-300/85">
                  {language === 'fr' ? 'Réserve Restante :' : 'Chamber Remaining:'}
                </span>
                <span className="font-mono-numbers font-bold text-amber-200">
                  {currentAmbient} ➔ {remainingAfter}
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-indigo-950/35 border border-indigo-800/40 text-[11px] text-indigo-200/85 text-left flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
              <p>
                {language === 'fr'
                  ? 'Écouter la résonance au fond du paquet ne consomme pas votre action principale de manipulation : vous pourrez encore transmuter ou rester ensuite.'
                  : 'Scrying the bottom-most card is a swift cantrip that preserves your main manipulation turn, letting you plan future transmutations or Blink pivots.'}
              </p>
            </div>

            {willExhaust && (
              <div className="p-2 rounded-lg bg-rose-950/50 border border-rose-600/60 text-[11px] text-rose-200 text-left flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  {language === 'fr'
                    ? 'Attention : dépenser 50 magie videra la chambre (0) et déclenchera la Révélation Runique dès la fermeture.'
                    : 'Warning: spending 50 magic will drain the chamber to 0 and trigger Runic Revelation upon closing.'}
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
                onClick={onConfirmCast}
                disabled={!canAfford}
                className="flex-1 py-2.5 text-xs font-cinzel font-bold rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-700/30 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {language === 'fr' ? 'Écouter les Murmures (-50)' : 'Cast Whispers (-50 Magic)'}
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Revealed Bottom Card Showcase */}
            <div className="p-4 rounded-xl bg-black/65 border border-indigo-700/60 flex flex-col items-center gap-3 shadow-[inset_0_0_24px_rgba(99,102,241,0.16)]">
              <div className="text-[10px] uppercase tracking-widest font-cinzel text-indigo-300/85">
                {language === 'fr' ? 'Dernière Carte du Paquet' : 'Bottom-Most Deck Card'}
              </div>

              <div className="py-1 drop-shadow-[0_0_18px_rgba(99,102,241,0.4)]">
                <CardView card={{ ...peekedCard, faceUp: true }} size="lg" />
              </div>

              <p className="text-[11px] text-indigo-100/85 leading-relaxed">
                {getPlanningHint(peekedCard)}
              </p>
            </div>

            {currentAmbient <= 0 && (
              <div className="p-2 rounded-lg bg-amber-950/50 border border-amber-600/60 text-[11px] text-amber-200 text-center">
                {language === 'fr'
                  ? 'La magie de la chambre est épuisée (0). La Révélation Runique débutera à la fermeture.'
                  : 'Chamber magic is depleted (0). Runic Revelation will begin upon closing.'}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 text-xs font-cinzel font-bold rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black shadow-lg shadow-amber-600/30 transition-all cursor-pointer"
            >
              {language === 'fr' ? 'Retourner au Duel' : 'Return to Duel'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
