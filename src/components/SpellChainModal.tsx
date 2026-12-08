import React, { useState } from 'react';
import { Card, SpellChainComboId, SpellChainEntry } from '../types/game';
import {
  SPELL_CHAIN_COMBOS,
  findSpellChainCombo,
  getEventTemplate,
} from '../utils/cards';
import { CardView } from './CardView';
import { Zap, X, Sparkles, Flame, ArrowRight, Link2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface SpellChainModalProps {
  hand: Card[];
  spellChainEvents: SpellChainEntry[];
  triggeredCombos: SpellChainComboId[];
  currentAmbient: number;
  maxAmbient: number;
  targetThreshold: number;
  playerTotal: number;
  nextMagicGainDoubled: boolean;
  nextTransmuteDcBuff: number;
  onCastEvent: (card: Card) => void;
  onClose: () => void;
}

export const SpellChainModal: React.FC<SpellChainModalProps> = ({
  hand,
  spellChainEvents,
  triggeredCombos,
  currentAmbient,
  maxAmbient,
  targetThreshold,
  playerTotal,
  nextMagicGainDoubled,
  nextTransmuteDcBuff,
  onCastEvent,
  onClose,
}) => {
  const { language } = useLanguage();
  const eventCards = hand.filter((c) => c.isEvent);
  const [selectedId, setSelectedId] = useState<string>(eventCards[0]?.id || '');

  const selectedCard = eventCards.find((c) => c.id === selectedId) || eventCards[0] || null;
  const matchedCombo =
    selectedCard?.eventKey
      ? findSpellChainCombo(spellChainEvents, selectedCard.eventKey, triggeredCombos)
      : null;

  const isEchoOnly = Boolean(selectedCard?.eventTriggered);
  const baseAmbientDelta = selectedCard?.ambientDelta || 0;
  const effectiveAmbientDelta = isEchoOnly
    ? Math.trunc(baseAmbientDelta * 0.5)
    : baseAmbientDelta;
  const multipliedAmbientDelta =
    effectiveAmbientDelta > 0 && nextMagicGainDoubled
      ? effectiveAmbientDelta * 2
      : effectiveAmbientDelta;

  const baseThresholdDelta = selectedCard?.thresholdDelta || 0;
  const effectiveThresholdDelta = isEchoOnly
    ? baseThresholdDelta > 0
      ? Math.max(1, Math.round(baseThresholdDelta * 0.5))
      : baseThresholdDelta < 0
      ? Math.min(-1, Math.round(baseThresholdDelta * 0.5))
      : 0
    : baseThresholdDelta;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg my-auto bg-[#101620] border border-cyan-600/80 rounded-2xl p-5 sm:p-6 shadow-2xl text-amber-100 flex flex-col gap-4 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-cyan-300/60 hover:text-amber-200 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2.5 border-b border-cyan-900/50 pb-3">
          <div className="p-2.5 rounded-full bg-cyan-950/80 border border-cyan-500/60 shadow-[0_0_20px_rgba(34,211,238,0.28)]">
            <Link2 className="w-5 h-5 text-cyan-300" />
          </div>
          <div>
            <h2 className="text-base font-cinzel font-bold text-cyan-200">
              {language === 'fr' ? 'Chaîne de Sorts · Événements' : 'Spell Chain · Event Weave'}
            </h2>
            <p className="text-xs text-cyan-300/75">
              {language === 'fr'
                ? 'Invoquez une carte Événement et enchaînez deux cartes spécifiques pour libérer un combo.'
                : 'Invoke an Event card from your hand—pair two specific Events in this phase for a combo.'}
            </p>
          </div>
        </div>

        {/* Active Chamber Chain & Buffs */}
        <div className="p-3 rounded-xl bg-black/55 border border-cyan-900/50 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-cinzel">
            <span className="text-cyan-300 font-bold uppercase tracking-wider">
              {language === 'fr' ? 'Chaîne Active de la Chambre' : 'Active Chamber Chain'}
            </span>
            <span className="font-mono-numbers text-amber-300/85">
              {spellChainEvents.length}{' '}
              {language === 'fr'
                ? spellChainEvents.length === 1
                  ? 'sort tissé'
                  : 'sorts tissés'
                : spellChainEvents.length === 1
                ? 'event woven'
                : 'events woven'}
            </span>
          </div>

          {spellChainEvents.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {spellChainEvents.map((entry, idx) => (
                <React.Fragment key={`${entry.cardId}_${idx}`}>
                  {idx > 0 && <ArrowRight className="w-3 h-3 text-cyan-500/70" />}
                  <span className="px-2 py-1 rounded-md bg-cyan-950/75 border border-cyan-600/50 text-[10px] font-cinzel font-semibold text-cyan-100">
                    {language === 'fr' ? entry.titleFr : entry.title}{' '}
                    <span className="text-cyan-300/65 font-sans">({entry.actorName})</span>
                  </span>
                </React.Fragment>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-cyan-200/60 italic">
              {language === 'fr'
                ? 'Aucun Événement invoqué dans cette phase de Manipulation. Jouez le premier maillon !'
                : 'No Event cards woven yet in this Manipulation Phase. Cast the first link!'}
            </p>
          )}

          {(nextMagicGainDoubled || nextTransmuteDcBuff > 0) && (
            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-cyan-900/40">
              {nextMagicGainDoubled && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-[10px] font-cinzel font-bold text-amber-200">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  {language === 'fr' ? 'Prochain Gain Magique ×2' : '2× Next Magic Gain Primed'}
                </span>
              )}
              {nextTransmuteDcBuff > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 text-[10px] font-cinzel font-bold text-emerald-200">
                  <Flame className="w-3 h-3 text-emerald-300" />
                  {language === 'fr'
                    ? `Prochaine Transmutation -${nextTransmuteDcBuff} DD`
                    : `Next Transmutation -${nextTransmuteDcBuff} DC`}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Event Cards in Hand */}
        <div>
          <div className="text-[11px] uppercase font-cinzel font-semibold text-amber-300/85 mb-2">
            {language === 'fr' ? 'Vos Cartes Événement en Main :' : 'Event Cards in Your Hand:'}
          </div>

          {eventCards.length > 0 ? (
            <div className="flex items-center justify-center gap-3 flex-wrap py-1">
              {eventCards.map((card) => {
                const comboIfPlayed = card.eventKey
                  ? findSpellChainCombo(spellChainEvents, card.eventKey, triggeredCombos)
                  : null;
                const pairsInHand = eventCards.some(
                  (other) =>
                    other.id !== card.id &&
                    other.eventKey &&
                    card.eventKey &&
                    SPELL_CHAIN_COMBOS.some(
                      (c) =>
                        !triggeredCombos.includes(c.id) &&
                        ((c.pair[0] === card.eventKey && c.pair[1] === other.eventKey) ||
                          (c.pair[1] === card.eventKey && c.pair[0] === other.eventKey))
                    )
                );

                return (
                  <div
                    key={card.id}
                    onClick={() => setSelectedId(card.id)}
                    className="flex flex-col items-center gap-1 cursor-pointer transition-transform hover:-translate-y-1"
                  >
                    <CardView
                      card={{ ...card, faceUp: true }}
                      size="sm"
                      isSelectable
                      isSelected={card.id === selectedCard?.id}
                    />
                    {comboIfPlayed ? (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-400 text-[9px] font-cinzel font-bold text-amber-200 animate-pulse">
                        {language === 'fr' ? 'COMBO PRÊT !' : 'COMBO READY!'}
                      </span>
                    ) : pairsInHand ? (
                      <span className="px-1.5 py-0.5 rounded bg-cyan-900/60 border border-cyan-500/60 text-[9px] font-cinzel font-bold text-cyan-200">
                        {language === 'fr' ? 'Duo en Main' : 'Pair in Hand'}
                      </span>
                    ) : (
                      <span className="text-[9px] text-amber-300/60 font-cinzel">
                        {card.eventTriggered
                          ? language === 'fr'
                            ? 'Écho (50%)'
                            : 'Echo (50%)'
                          : language === 'fr'
                          ? 'Charge Pleine'
                          : 'Full Charge'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-black/40 border border-amber-900/30 text-center text-xs text-amber-300/65 italic">
              {language === 'fr'
                ? 'Aucune carte Événement disponible dans votre main.'
                : 'You do not currently hold any Event cards in your hand.'}
            </div>
          )}
        </div>

        {/* Selected Card Preview & Synergistic Combo Callout */}
        {selectedCard && (
          <div className="p-3 rounded-xl bg-black/60 border border-cyan-800/60 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-cinzel font-bold text-cyan-200">
                {language === 'fr'
                  ? selectedCard.eventTitleFr || selectedCard.eventTitle
                  : selectedCard.eventTitle}
              </span>
              <span className="font-mono-numbers text-[11px] font-bold text-amber-300">
                {multipliedAmbientDelta !== 0 &&
                  `${multipliedAmbientDelta >= 0 ? '+' : ''}${multipliedAmbientDelta} Magic`}
                {multipliedAmbientDelta !== 0 && effectiveThresholdDelta !== 0 ? ' · ' : ''}
                {effectiveThresholdDelta !== 0 &&
                  `${language === 'fr' ? 'Seuil' : 'Target'} ${
                    effectiveThresholdDelta >= 0 ? '+' : ''
                  }${effectiveThresholdDelta}`}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-amber-200/75">
              <span>
                {language === 'fr' ? 'Votre Main :' : 'Your Hand:'}{' '}
                <strong className="font-mono-numbers">{playerTotal}</strong> vs{' '}
                {language === 'fr' ? 'Seuil' : 'Target'}{' '}
                <strong className="font-mono-numbers">{targetThreshold}</strong>
              </span>
              <span>
                {language === 'fr' ? 'Chambre :' : 'Chamber:'}{' '}
                <strong className="font-mono-numbers">
                  {currentAmbient}/{maxAmbient}
                </strong>
              </span>
            </div>

            {matchedCombo && (
              <div className="p-2.5 rounded-lg bg-gradient-to-r from-amber-950/80 via-cyan-950/70 to-amber-950/80 border border-amber-400/80 text-left space-y-0.5 shadow-[0_0_16px_rgba(245,158,11,0.25)]">
                <div className="flex items-center gap-1.5 text-amber-300 font-cinzel font-bold text-[11px]">
                  <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>
                    {language === 'fr' ? 'CHAÎNE DE SORTS DÉCLENCHÉE : ' : 'SPELL CHAIN TRIGGERED: '}
                    {language === 'fr' ? matchedCombo.nameFr : matchedCombo.name}
                  </span>
                </div>
                <p className="text-[11px] text-amber-100/90">
                  {language === 'fr' ? matchedCombo.effectSummaryFr : matchedCombo.effectSummary}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Codex of Synergistic Spell Chain Pairs */}
        <div className="p-3 rounded-xl bg-black/45 border border-amber-900/40 space-y-1.5 text-[10px]">
          <div className="font-cinzel font-bold text-amber-300/90 uppercase tracking-wider">
            {language === 'fr' ? 'Recettes de Chaînes de Sorts' : 'Synergistic Spell Chain Pairs'}
          </div>
          <div className="space-y-1">
            {SPELL_CHAIN_COMBOS.map((combo) => {
              const tA = getEventTemplate(combo.pair[0]);
              const tB = getEventTemplate(combo.pair[1]);
              const isDone = triggeredCombos.includes(combo.id);
              return (
                <div
                  key={combo.id}
                  className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 px-2 py-1 rounded border ${
                    isDone
                      ? 'bg-emerald-950/30 border-emerald-700/40 text-emerald-200/70'
                      : 'bg-black/40 border-amber-900/30 text-amber-200/85'
                  }`}
                >
                  <span className="font-cinzel font-semibold">
                    {language === 'fr' ? `${tA.eventTitleFr} + ${tB.eventTitleFr}` : `${tA.eventTitle} + ${tB.eventTitle}`}
                  </span>
                  <span className="text-cyan-300/90 font-semibold">
                    {language === 'fr' ? combo.nameFr : combo.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-black/50 hover:bg-black/70 text-amber-300 transition-colors cursor-pointer"
          >
            {language === 'fr' ? 'Fermer' : 'Close'}
          </button>
          {selectedCard && (
            <button
              type="button"
              onClick={() => onCastEvent(selectedCard)}
              className={`flex-1 py-2.5 text-xs font-cinzel font-bold rounded-lg transition-all cursor-pointer shadow-lg ${
                matchedCombo
                  ? 'bg-gradient-to-r from-amber-500 via-cyan-400 to-amber-500 hover:brightness-110 text-black shadow-amber-500/30'
                  : 'bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white shadow-cyan-700/30'
              }`}
            >
              {matchedCombo
                ? language === 'fr'
                  ? 'Déclencher Chaîne de Sorts !'
                  : 'Trigger Spell Chain!'
                : language === 'fr'
                ? 'Invoquer l’Événement'
                : 'Invoke Event Card'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
