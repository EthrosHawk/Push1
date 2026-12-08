import React from 'react';
import { AmbientMode, GamePhase, HandSortDirection, HandSortMode, PlayerState } from '../types/game';
import {
  PlusCircle,
  Scissors,
  Eye,
  Shield,
  Swords,
  ShieldAlert,
  RefreshCw,
  Wind,
  Link2,
  AlertTriangle,
  Layers,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface ActionControlsProps {
  player: PlayerState;
  phase: GamePhase;
  ambientMode?: AmbientMode;
  ambientMagic: number;
  maxAmbient?: number;
  deckCount?: number;
  manipulationRound?: number;
  onDraw: () => void;
  onCut: () => void;
  onOpenChannel: () => void;
  onAttemptInsight: () => void;
  onOpenWhispers?: () => void;
  onOpenSpellChain?: () => void;
  onOpenBlink?: () => void;
  onStandOrBluff: () => void;
  isCurrentTurn: boolean;
  hasInsightOnOpponent?: boolean;
  hasPeekedBottom?: boolean;
  hasEventCards?: boolean;
  hasSpellChainMatch?: boolean;
  hasJokerInHand?: boolean;
  onReplaceJoker?: () => void;
  canSense?: boolean;
  hasPermanentSense?: boolean;
  onOpenSenseModal?: () => void;
  matchManipulationCount?: number;
  arcaneFatiguePenalty?: number;
  onSortHand?: (mode: HandSortMode) => void;
  activeSortMode?: HandSortMode | null;
  sortDirection?: HandSortDirection;
}

export const ActionControls: React.FC<ActionControlsProps> = ({
  player,
  phase,
  ambientMode = 'unleashed',
  ambientMagic,
  maxAmbient = 3000,
  deckCount = 0,
  manipulationRound = 1,
  onDraw,
  onCut,
  onOpenChannel,
  onAttemptInsight,
  onOpenWhispers,
  onOpenSpellChain,
  onOpenBlink,
  onStandOrBluff,
  isCurrentTurn,
  hasInsightOnOpponent = false,
  hasPeekedBottom = false,
  hasEventCards = false,
  hasSpellChainMatch = false,
  hasJokerInHand = false,
  onReplaceJoker,
  canSense = false,
  hasPermanentSense = false,
  onOpenSenseModal,
  matchManipulationCount = 0,
  arcaneFatiguePenalty = 0,
  onSortHand,
  activeSortMode = null,
  sortDirection = 'asc',
}) => {
  const { t, language } = useLanguage();
  const isArcaneFatigued = arcaneFatiguePenalty > 0;
  const isDrawPhase = phase === 'PHASE_DRAW';
  const isManipulatePhase = phase === 'PHASE_MANIPULATE';

  const canDrawOrCut = isCurrentTurn && isDrawPhase && !player.hasDrawn && !player.hasCut;
  const canChannel = isCurrentTurn && isManipulatePhase && ambientMagic >= 150 && !player.isStanding;
  const canInsight = isCurrentTurn && isManipulatePhase && ambientMagic >= 150 && !hasInsightOnOpponent && !player.isStanding;
  const canWhispers =
    isCurrentTurn &&
    isManipulatePhase &&
    !player.isStanding &&
    (hasPeekedBottom || (ambientMagic >= 50 && deckCount > 0));
  const canPlayEvent = isCurrentTurn && isManipulatePhase && !player.isStanding && hasEventCards;
  const canBlink = isCurrentTurn && isManipulatePhase && ambientMode === 'unleashed' && ambientMagic >= 500 && !player.isStanding;
  const canStand = isCurrentTurn && isManipulatePhase && !player.isStanding;

  const pct = (ambientMagic / Math.max(1, maxAmbient)) * 100;
  // Qualitative Ambient Status
  const qualitativeStatus =
    pct >= 60
      ? t('ambience.status.strong')
      : pct >= 40
      ? t('ambience.status.fine')
      : ambientMagic > 0
      ? t('ambience.status.weak')
      : t('ambience.status.void');

  return (
    <div className="resonance-panel w-full max-w-2xl mx-auto flex flex-col items-center gap-1.5 p-1.5 sm:p-2 rounded-xl bg-[#130d0a]/90 border border-amber-900/50 backdrop-blur-md shadow-2xl transition-colors duration-700">
      {/* Phase Status Banner */}
      {isManipulatePhase && (
        <div className="resonance-chip flex flex-wrap items-center justify-center gap-2 px-3 py-0.5 rounded-full bg-black/60 border border-amber-800/40 text-[10px] font-cinzel text-amber-300 transition-colors duration-700">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span>{t('phase.status.manipulationRound', { round: manipulationRound })}</span>
          <span className="text-amber-500/40">·</span>
          <span className="text-amber-400/80">
            {isCurrentTurn ? t('phase.status.playerTurn', { name: player.name }) : t('phase.status.opponentTurn')}
          </span>
          <span className="text-amber-500/40">·</span>
          <span className="font-cinzel font-bold text-amber-200 resonance-accent-text">
            {hasPermanentSense ? t('ambience.status.attuned', { value: ambientMagic }) : qualitativeStatus}
          </span>

          {matchManipulationCount > 0 && (
            <>
              <span className="text-amber-500/40">·</span>
              {isArcaneFatigued ? (
                <span
                  tabIndex={0}
                  aria-describedby="arcane-fatigue-status-tooltip"
                  title={
                    language === 'fr'
                      ? `Fatigue Arcanique : ${matchManipulationCount} manipulations effectuées (> 3). Le DD de toutes les transmutations suivantes augmente de +${arcaneFatiguePenalty}.`
                      : `Arcane Fatigue: ${matchManipulationCount} manipulations performed (>3). All subsequent transmutation DCs increase by +${arcaneFatiguePenalty}.`
                  }
                  className="group/fatigue relative inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-950/85 border border-rose-500/75 text-rose-200 font-bold cursor-help focus:outline-none focus-visible:ring-1 focus-visible:ring-rose-300"
                >
                  <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                  <span>
                    {language === 'fr'
                      ? `Fatigue +${arcaneFatiguePenalty} DD`
                      : `Arcane Fatigue +${arcaneFatiguePenalty} DC`}
                  </span>
                  <span
                    id="arcane-fatigue-status-tooltip"
                    role="tooltip"
                    className="pointer-events-none opacity-0 group-hover/fatigue:opacity-100 group-focus-within/fatigue:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2.5 rounded-xl bg-[#160b0c]/98 border border-rose-500/80 shadow-2xl text-[11px] font-sans font-normal text-rose-100 leading-snug z-50 text-left"
                  >
                    <span className="font-cinzel font-bold text-rose-300 flex items-center gap-1 mb-0.5">
                      <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                      {language === 'fr'
                        ? `Fatigue Arcanique (+${arcaneFatiguePenalty} DD)`
                        : `Arcane Fatigue (+${arcaneFatiguePenalty} DC)`}
                    </span>
                    {language === 'fr'
                      ? `Vous avez effectué ${matchManipulationCount} manipulations dans ce duel (> 3). Le DD de toutes les tentatives de transmutation suivantes augmente de +${arcaneFatiguePenalty}.`
                      : `You have performed ${matchManipulationCount} manipulations in this match (>3). All subsequent transmutation DCs are increased by +${arcaneFatiguePenalty}.`}
                  </span>
                </span>
              ) : (
                <span
                  tabIndex={0}
                  title={
                    language === 'fr'
                      ? `Manipulations ce duel : ${matchManipulationCount} / 3 avant Fatigue Arcanique (+2 DD).`
                      : `Match manipulations: ${matchManipulationCount} / 3 before Arcane Fatigue (+2 DC).`
                  }
                  className={`font-mono-numbers text-[10px] cursor-help ${
                    matchManipulationCount === 3 ? 'text-amber-300 font-bold' : 'text-amber-400/75'
                  }`}
                >
                  {language === 'fr'
                    ? `Sorts : ${matchManipulationCount}/3`
                    : `Casts: ${matchManipulationCount}/3`}
                </span>
              )}
            </>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 w-full">
        {/* Phase 1 Actions: Draw & Cut */}
        {isDrawPhase && (
          <>
            <button
              type="button"
              disabled={!canDrawOrCut}
              onClick={onDraw}
              aria-keyshortcuts="D"
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-cinzel font-bold transition-all ${
                canDrawOrCut
                  ? 'resonance-chip bg-amber-600/30 hover:bg-amber-500/40 text-amber-200 border border-amber-500/50 cursor-pointer shadow-md shadow-amber-900/30'
                  : 'bg-black/30 text-amber-200/30 border border-transparent cursor-not-allowed'
              }`}
              title={`${t('action.draw.title')} [D]`}
            >
              <PlusCircle className="w-3.5 h-3.5 text-amber-400 resonance-accent-text" />
              <span>{t('action.draw')}</span>
              <kbd className="hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded bg-black/45 border border-amber-500/35 text-amber-300/85">
                D
              </kbd>
            </button>

            <button
              type="button"
              disabled={!canDrawOrCut}
              onClick={onCut}
              aria-keyshortcuts="C"
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-[11px] sm:text-xs font-cinzel font-bold transition-all ${
                canDrawOrCut
                  ? 'resonance-chip bg-amber-600/30 hover:bg-amber-500/40 text-amber-200 border border-amber-500/50 cursor-pointer shadow-md shadow-amber-900/30'
                  : 'bg-black/30 text-amber-200/30 border border-transparent cursor-not-allowed'
              }`}
              title={`${t('action.cut.title')} [C]`}
            >
              <Scissors className="w-3.5 h-3.5 text-amber-400 resonance-accent-text" />
              <span>{t('action.cut')}</span>
              <kbd className="hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded bg-black/45 border border-amber-500/35 text-amber-300/85">
                C
              </kbd>
            </button>
          </>
        )}

        {/* Phase 2 Actions: Manipulation Actions */}
        {isManipulatePhase && (
          <>
            {/* 1. Change Opponent / Own Card */}
            <div className="group/transmute relative">
              <button
                type="button"
                disabled={!canChannel}
                onClick={onOpenChannel}
                aria-keyshortcuts="T"
                aria-describedby={isArcaneFatigued ? 'transmute-fatigue-tooltip' : undefined}
                className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-cinzel font-bold transition-all ${
                  canChannel
                    ? 'resonance-cta bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black border border-amber-400 shadow-lg shadow-amber-600/30 cursor-pointer scale-100 hover:scale-102'
                    : 'bg-black/30 text-amber-200/30 border border-transparent cursor-not-allowed'
                }`}
                title={`${t('action.changeCard.title')} [T]${
                  isArcaneFatigued
                    ? language === 'fr'
                      ? ` · ⚠ Fatigue Arcanique : +${arcaneFatiguePenalty} DD (${matchManipulationCount} manipulations)`
                      : ` · ⚠ Arcane Fatigue: +${arcaneFatiguePenalty} DC (${matchManipulationCount} manipulations)`
                    : ''
                }`}
              >
                <Swords className="w-3.5 h-3.5" />
                <span>{t('action.changeCard')}</span>
                {isArcaneFatigued && (
                  <span
                    className={`inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[9px] font-mono-numbers font-black ${
                      canChannel
                        ? 'bg-rose-950/90 text-rose-200 border border-rose-500/70'
                        : 'bg-rose-950/40 text-rose-300/60 border border-rose-800/40'
                    }`}
                  >
                    <AlertTriangle className="w-2.5 h-2.5 text-rose-400" />
                    +{arcaneFatiguePenalty}
                  </span>
                )}
                <kbd
                  className={`hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded border ${
                    canChannel
                      ? 'bg-black/20 border-black/30 text-current'
                      : 'bg-black/40 border-amber-500/20 text-amber-300/40'
                  }`}
                >
                  T
                </kbd>
              </button>

              {isArcaneFatigued && (
                <div
                  id="transmute-fatigue-tooltip"
                  role="tooltip"
                  className="pointer-events-none opacity-0 group-hover/transmute:opacity-100 group-focus-within/transmute:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-60 p-2.5 rounded-xl bg-[#160b0c]/98 border border-rose-500/80 shadow-2xl text-[11px] font-sans text-rose-100 leading-snug z-50"
                >
                  <div className="font-cinzel font-bold text-rose-300 flex items-center gap-1 mb-0.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>
                      {language === 'fr'
                        ? `Avertissement · Fatigue (+${arcaneFatiguePenalty} DD)`
                        : `Warning · Arcane Fatigue (+${arcaneFatiguePenalty} DC)`}
                    </span>
                  </div>
                  <p>
                    {language === 'fr'
                      ? `${matchManipulationCount} manipulations lancées ce duel (> 3). Toutes les transmutations subissent +${arcaneFatiguePenalty} au DD.`
                      : `${matchManipulationCount} manipulations performed this match (>3). All subsequent transmutation attempts suffer +${arcaneFatiguePenalty} DC.`}
                  </p>
                </div>
              )}
            </div>

            {/* 2. Insight Read */}
            <button
              type="button"
              disabled={!canInsight}
              onClick={onAttemptInsight}
              aria-keyshortcuts="I"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-cinzel font-bold transition-all ${
                hasInsightOnOpponent
                  ? 'bg-sky-950/40 text-sky-300/60 border border-sky-800/40 cursor-default'
                  : canInsight
                  ? 'bg-sky-950/60 hover:bg-sky-900/60 text-sky-200 border border-sky-600/60 cursor-pointer shadow-md shadow-sky-900/30'
                  : 'bg-black/30 text-amber-200/30 border border-transparent cursor-not-allowed'
              }`}
              title={`${hasInsightOnOpponent ? t('action.insight.title.unveiled') : t('action.insight.title')} [I]`}
            >
              <Eye className="w-3.5 h-3.5 text-sky-400" />
              <span>
                {hasInsightOnOpponent ? t('action.insight.unveiled') : t('action.insight')}
              </span>
              {!hasInsightOnOpponent && (
                <kbd className="hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded bg-black/45 border border-sky-500/35 text-sky-300/85">
                  I
                </kbd>
              )}
            </button>

            {/* 2b. Runic Whispers (50 Magic · Peek Bottom Deck Card) */}
            {onOpenWhispers && (
              <button
                type="button"
                disabled={!canWhispers}
                onClick={onOpenWhispers}
                aria-keyshortcuts="W"
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-cinzel font-bold transition-all ${
                  hasPeekedBottom && isCurrentTurn && !player.isStanding
                    ? 'bg-indigo-950/70 hover:bg-indigo-900/70 text-indigo-200 border border-indigo-500/60 cursor-pointer shadow-md shadow-indigo-950/40'
                    : canWhispers
                    ? 'bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-200 border border-indigo-500/60 cursor-pointer shadow-md shadow-indigo-900/30'
                    : 'bg-black/30 text-amber-200/30 border border-transparent cursor-not-allowed'
                }`}
                title={`${hasPeekedBottom ? t('action.whispers.title.peeked') : t('action.whispers.title')} [W]`}
              >
                <Wind className="w-3.5 h-3.5 text-indigo-300" />
                <span>
                  {hasPeekedBottom ? t('action.whispers.peeked') : t('action.whispers')}
                </span>
                <kbd className="hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded bg-black/45 border border-indigo-400/35 text-indigo-200/85">
                  W
                </kbd>
              </button>
            )}

            {/* 2c. Spell Chain · Invoke Event Card */}
            {onOpenSpellChain && hasEventCards && (
              <button
                type="button"
                disabled={!canPlayEvent}
                onClick={onOpenSpellChain}
                aria-keyshortcuts="E"
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-cinzel font-bold transition-all ${
                  hasSpellChainMatch && canPlayEvent
                    ? 'bg-gradient-to-r from-cyan-600 via-amber-500 to-cyan-600 hover:brightness-110 text-black border border-amber-300 shadow-lg shadow-cyan-500/35 cursor-pointer animate-pulse'
                    : canPlayEvent
                    ? 'bg-cyan-950/75 hover:bg-cyan-900/80 text-cyan-100 border border-cyan-500/75 cursor-pointer shadow-md shadow-cyan-900/35'
                    : 'bg-black/30 text-amber-200/30 border border-transparent cursor-not-allowed'
                }`}
                title={`${t('action.playEvent.title')} [E]`}
              >
                <Link2 className={`w-3.5 h-3.5 ${hasSpellChainMatch && canPlayEvent ? 'text-black' : 'text-cyan-300'}`} />
                <span>
                  {hasSpellChainMatch ? t('action.playEvent.ready') : t('action.playEvent')}
                </span>
                <kbd
                  className={`hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded border ${
                    hasSpellChainMatch && canPlayEvent
                      ? 'bg-black/20 border-black/35 text-black'
                      : 'bg-black/45 border-cyan-400/35 text-cyan-200/85'
                  }`}
                >
                  E
                </kbd>
              </button>
            )}

            {/* 3. Unleashed Blink Pivot (500 Magic) */}
            {ambientMode === 'unleashed' && onOpenBlink && (
              <button
                type="button"
                disabled={!canBlink}
                onClick={onOpenBlink}
                aria-keyshortcuts="K"
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-cinzel font-bold transition-all ${
                  canBlink
                    ? 'bg-gradient-to-r from-fuchsia-950/90 to-purple-900/80 hover:from-fuchsia-900 hover:to-purple-800 text-purple-100 border border-fuchsia-400/75 cursor-pointer shadow-md shadow-purple-900/40'
                    : 'bg-black/30 text-amber-200/30 border border-transparent cursor-not-allowed'
                }`}
                title={`${t('action.blink.title')} [K]`}
              >
                <RefreshCw className="w-3.5 h-3.5 text-fuchsia-300" />
                <span>{t('action.blink')}</span>
                <kbd className="hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded bg-black/45 border border-fuchsia-400/35 text-fuchsia-200/85">
                  K
                </kbd>
              </button>
            )}

            {/* 4. Pass Turn / Stand */}
            <button
              type="button"
              disabled={!canStand}
              onClick={onStandOrBluff}
              aria-keyshortcuts="S"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-cinzel font-bold transition-all ${
                canStand
                  ? 'bg-purple-950/60 hover:bg-purple-900/60 text-purple-200 border border-purple-600/60 cursor-pointer shadow-md shadow-purple-900/30'
                  : 'bg-black/30 text-amber-200/30 border border-transparent cursor-not-allowed'
              }`}
              title={`${t('action.pass.title')} [S]`}
            >
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              <span>{t('action.pass')}</span>
              <kbd className="hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded bg-black/45 border border-purple-500/35 text-purple-300/85">
                S
              </kbd>
            </button>
          </>
        )}

        {/* Joker Replacement Action */}
        {hasJokerInHand && onReplaceJoker && isCurrentTurn && !player.isStanding && (
          <button
            type="button"
            onClick={onReplaceJoker}
            aria-keyshortcuts="B"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-cinzel font-bold bg-gradient-to-r from-red-700 via-rose-600 to-red-600 hover:from-red-600 hover:to-rose-500 text-white border border-red-400 shadow-md shadow-red-900/50 cursor-pointer animate-pulse"
            title={`${t('action.banishJoker.title')} [B]`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-white" />
            <span>{t('action.banishJoker')}</span>
            <kbd className="hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded bg-black/30 border border-white/30 text-white/90">
              B
            </kbd>
          </button>
        )}

        {/* Sense Resonance Action */}
        {canSense && !hasPermanentSense && onOpenSenseModal && isCurrentTurn && !player.isStanding && (
          <button
            type="button"
            onClick={onOpenSenseModal}
            aria-keyshortcuts="R"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-cinzel font-bold bg-sky-950/70 hover:bg-sky-900/70 text-sky-200 border border-sky-500/60 shadow-md shadow-sky-900/40 cursor-pointer"
            title={`${t('action.senseMagic.title')} [R]`}
          >
            <Eye className="w-3.5 h-3.5 text-sky-400" />
            <span>{t('action.senseMagic')}</span>
            <kbd className="hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded bg-black/45 border border-sky-400/35 text-sky-200/85">
              R
            </kbd>
          </button>
        )}

        {/* Hand Auto-Sort Controls (Single-Click Discipline or Value) */}
        {onSortHand && isCurrentTurn && player.hand.length > 1 && (
          <div
            role="group"
            aria-label={t('action.sort.group')}
            className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-black/55 border border-amber-800/45 shrink-0"
          >
            <span className="hidden sm:inline px-1.5 text-[10px] font-cinzel font-semibold text-amber-400/75 whitespace-nowrap select-none">
              {t('action.sort.label')}
            </span>
            <button
              type="button"
              onClick={() => onSortHand('discipline')}
              aria-pressed={activeSortMode === 'discipline'}
              title={t('action.sort.discipline.title')}
              className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-md text-[10px] sm:text-[11px] font-cinzel font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeSortMode === 'discipline'
                  ? 'resonance-chip bg-amber-600/35 text-amber-100 border border-amber-400/65 shadow-sm shadow-amber-900/30'
                  : 'text-amber-200/80 hover:text-amber-100 hover:bg-amber-900/35 border border-transparent'
              }`}
            >
              <Layers className="w-3 h-3 text-amber-400 shrink-0" />
              <span>{t('action.sort.discipline')}</span>
            </button>
            <button
              type="button"
              onClick={() => onSortHand('value')}
              aria-pressed={activeSortMode === 'value'}
              title={t('action.sort.value.title')}
              className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-md text-[10px] sm:text-[11px] font-cinzel font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeSortMode === 'value'
                  ? 'resonance-chip bg-amber-600/35 text-amber-100 border border-amber-400/65 shadow-sm shadow-amber-900/30'
                  : 'text-amber-200/80 hover:text-amber-100 hover:bg-amber-900/35 border border-transparent'
              }`}
            >
              {activeSortMode === 'value' ? (
                sortDirection === 'desc' ? (
                  <ArrowDown className="w-3 h-3 text-amber-300 shrink-0" />
                ) : (
                  <ArrowUp className="w-3 h-3 text-amber-300 shrink-0" />
                )
              ) : (
                <ArrowUpDown className="w-3 h-3 text-amber-400 shrink-0" />
              )}
              <span>{t('action.sort.value')}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
