import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveEmoteEvent,
  AIDifficulty,
  AmbientMode,
  ArenaId,
  ArenaWeatherChoice,
  BurnRoomWeather,
  CardBackId,
  GameMode,
  HarmonicResonanceEvent,
  MagicalEmoteId,
  OriginalAmbientDisplayMode,
  OriginalCard,
  OriginalDeckId,
  OriginalSpellAction,
  PokerHandEval,
  TableMaterialTier,
} from '../types/game';
import { ARENA_THEMES, isArenaUnlocked } from '../types/achievements';
import {
  BURN_ROOM_WEATHER_OPTIONS,
  MAX_SLEIGHT_STRIKES,
  ORIGINAL_ARCADE_DEFAULT_MANA,
  ORIGINAL_ARCADE_MANA_MAX,
  ORIGINAL_ARCADE_MANA_MIN,
  ORIGINAL_CHAOS_STEP,
  ORIGINAL_DECKS,
  ORIGINAL_MAX_MANA,
  ORIGINAL_SENSE_COST,
  ORIGINAL_SPELL_COSTS,
  ORIGINAL_TOURNAMENT_ROSTER,
  ORIGINAL_UNLEASHED_MANA_MAX,
  ORIGINAL_UNLEASHED_MANA_MIN,
  comparePokerHands,
  createStandard52Deck,
  decideOriginalAIAction,
  evaluatePokerHand,
  getBurnWeatherLabel,
  getOriginalAmbientTierMeta,
  getOriginalDeckById,
  getSleightOfHandDc,
  isOriginalDeckUnlocked,
  loadSelectedOriginalDeck,
  resolveOriginalManipulation,
  resolveSleightOfHandRoll,
  rollD20,
  saveSelectedOriginalDeck,
  shouldAISleightOfHand,
} from '../utils/originalMode';
import { OriginalPlayingCard } from './OriginalPlayingCard';
import { HatTossCompletePayload, HatTossMiniGame } from './HatTossMiniGame';
import { TableSurfaceMaterial } from './TableSurfaceMaterial';
import { TableDecayOverlay } from './TableDecayOverlay';
import { ArenaWeatherOverlay } from './ArenaWeatherOverlay';
import { TableParticleBurst, TableParticleOverlay } from './TableParticleOverlay';
import { FloatingDustMotesLayer } from './FloatingDustMotesLayer';
import { SenseResonanceModal } from './SenseResonanceModal';
import {
  EmotePickerPopover,
  EmotePortraitEffect,
  EmoteTravelLayer,
} from './EmoteOverlay';
import { TableHarmonicResonanceOverlay } from './TableHarmonicResonanceOverlay';
import { OriginalAiChatBubble } from './OriginalAiChatBubble';
import {
  OriginalAiChatEvent,
  OriginalAiChatTrigger,
  pickOriginalAiChatBubble,
} from '../utils/originalAiChat';
import {
  EMOTE_COOLDOWN_MS,
  EMOTE_DURATION_MS,
  HARMONIC_RESONANCE_DURATION_MS,
  HARMONIC_RESONANCE_TITLES,
  HARMONIC_RESONANCE_WINDOW_MS,
  PlayerEmoteRecord,
  checkHarmonicResonanceMatch,
  getEmoteById,
  getEmoteIdForHotkey,
  pickAIReplyEmote,
} from '../utils/emotes';
import { soundEngine } from '../utils/audio';
import { useLanguage } from '../i18n/LanguageContext';
import {
  GraphicsQualityPreset,
  getGraphicsPreset,
  prefersReducedMotionMedia,
  setGraphicsPreset,
  subscribeGraphicsQuality,
} from '../utils/perf';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  CloudLightning,
  CloudRain,
  Crown,
  Dices,
  Eye,
  EyeOff,
  Flame,
  Layers,
  Lock,
  Map as MapIcon,
  Moon,
  RotateCcw,
  Shield,
  Shuffle,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Trees,
  Trophy,
  Wind,
  X,
  Zap,
} from 'lucide-react';

export interface OriginalMatchSummary {
  winner: 'p1' | 'p2';
  p1Tricks: number;
  p2Tricks: number;
  viaHatToss: boolean;
  tournamentStageCompleted?: 1 | 2 | 3;
}

interface OriginalModeBoardProps {
  gameMode: GameMode;
  difficulty: AIDifficulty;
  player1Name: string;
  player2Name: string;
  cardBackTheme: CardBackId;
  arenaTheme?: ArenaId;
  onSelectArena?: (arenaId: ArenaId) => void;
  selectedOriginalDeck?: OriginalDeckId;
  onSelectOriginalDeck?: (deckId: OriginalDeckId) => void;
  unlockedMilestoneIds?: string[];
  isChristmasWeatherActive?: boolean;
  tableBgUrl?: string;
  ambientMode?: AmbientMode;
  customMaxMana?: number;
  ambientDisplayMode?: OriginalAmbientDisplayMode;
  hideAmbientBar?: boolean;
  arenaWeatherEnabled?: boolean;
  weatherChoice?: ArenaWeatherChoice;
  onToggleArenaWeather?: () => void;
  onSelectWeatherChoice?: (choice: ArenaWeatherChoice) => void;
  onToggleHideAmbientBar?: () => void;
  onAmbientSync?: (mana: number, maxMana: number, hasAttunedSight: boolean) => void;
  tournamentEnabled: boolean;
  tournamentStage: 1 | 2 | 3;
  matchSeed: number;
  onMatchFinish: (summary: OriginalMatchSummary) => void;
  onAdvanceTournament: () => void;
  onRestartTournament: () => void;
  onOpenSetup: () => void;
  onOpenRules: () => void;
}

type OriginalPhase =
  | 'MANIPULATE_P1'
  | 'PASS_SHIELD_TO_P2'
  | 'MANIPULATE_P2'
  | 'PASS_SHIELD_TO_REVEAL'
  | 'HAND_RESULT'
  | 'POKER_SURGE'
  | 'HAT_TOSS'
  | 'MATCH_OVER';

interface WarOutcomeView {
  burnedCount: number;
  p1WarCard: OriginalCard;
  p2WarCard: OriginalCard;
  tricksAtStake: number;
  winner: 'p1' | 'p2' | 'tie';
}

interface PokerSurgeOutcomeView {
  p1Cards: OriginalCard[];
  p2Cards: OriginalCard[];
  p1Eval: PokerHandEval;
  p2Eval: PokerHandEval;
  winner: 'p1' | 'p2';
}

interface SleightRollAnimState {
  actor: 'p1' | 'p2';
  actorName: string;
  dc: number;
  rolling: boolean;
  displayValue: number;
  finalRoll: number | null;
  outcome: 'palmed' | 'nat20' | 'strike' | 'caught' | null;
  strikeCount?: number;
  isNat1?: boolean;
  onDismissAction?: () => void;
}

const DEFAULT_TABLE_BG = '/src/assets/images/table_mahogany_texture_1794354401421.jpg';

const ORIGINAL_WEATHER_OPTIONS: Array<{
  id: ArenaWeatherChoice;
  labelEn: string;
  labelFr: string;
  icon: 'auto' | 'snowing' | 'christmas' | 'library_dust' | 'fillory_rays' | 'neitherlands_rain' | 'candlelight';
}> = [
  { id: 'auto', labelEn: 'Match Arena', labelFr: 'Selon l’Arène', icon: 'auto' },
  { id: 'snowing', labelEn: 'Snowing', labelFr: 'Neige', icon: 'snowing' },
  { id: 'christmas', labelEn: 'Christmas', labelFr: 'Noël', icon: 'christmas' },
  { id: 'library_dust', labelEn: 'Library Dust', labelFr: 'Poussière', icon: 'library_dust' },
  { id: 'fillory_rays', labelEn: 'Fillory Starlight', labelFr: 'Étoiles Fillory', icon: 'fillory_rays' },
  { id: 'neitherlands_rain', labelEn: 'Neitherlands Rain', labelFr: 'Pluie d’Ailleurs', icon: 'neitherlands_rain' },
  { id: 'candlelight', labelEn: 'Candlelight', labelFr: 'Chandelles', icon: 'candlelight' },
];

export const OriginalModeBoard: React.FC<OriginalModeBoardProps> = ({
  gameMode,
  difficulty,
  player1Name,
  player2Name,
  cardBackTheme,
  arenaTheme = 'brakebills_mahogany',
  onSelectArena,
  selectedOriginalDeck,
  onSelectOriginalDeck,
  unlockedMilestoneIds = [],
  isChristmasWeatherActive = false,
  tableBgUrl = DEFAULT_TABLE_BG,
  ambientMode = 'unleashed',
  customMaxMana = ORIGINAL_MAX_MANA,
  ambientDisplayMode = 'atmospheric',
  hideAmbientBar = false,
  arenaWeatherEnabled = true,
  weatherChoice = 'auto',
  onToggleArenaWeather,
  onSelectWeatherChoice,
  onToggleHideAmbientBar,
  onAmbientSync,
  tournamentEnabled,
  tournamentStage,
  matchSeed,
  onMatchFinish,
  onAdvanceTournament,
  onRestartTournament,
  onOpenSetup,
  onOpenRules,
}) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const isAI = gameMode === 'single_player';
  const tableRef = useRef<HTMLDivElement | null>(null);

  // Selected Original 52-card Deck edition + Arena switcher modals
  const [activeDeckId, setActiveDeckId] = useState<OriginalDeckId>(() => {
    const initial = selectedOriginalDeck || loadSelectedOriginalDeck(unlockedMilestoneIds, isChristmasWeatherActive);
    return isOriginalDeckUnlocked(initial, unlockedMilestoneIds, isChristmasWeatherActive)
      ? initial
      : 'brakebills_parlor';
  });
  const [activeArena, setActiveArena] = useState<ArenaId>(() =>
    isArenaUnlocked(arenaTheme, unlockedMilestoneIds) ? arenaTheme : 'brakebills_mahogany'
  );
  const [showDeckPicker, setShowDeckPicker] = useState<boolean>(false);
  const [showArenaPicker, setShowArenaPicker] = useState<boolean>(false);

  useEffect(() => {
    if (
      selectedOriginalDeck &&
      isOriginalDeckUnlocked(selectedOriginalDeck, unlockedMilestoneIds, isChristmasWeatherActive)
    ) {
      setActiveDeckId(selectedOriginalDeck);
    } else if (!isOriginalDeckUnlocked(activeDeckId, unlockedMilestoneIds, isChristmasWeatherActive)) {
      setActiveDeckId('brakebills_parlor');
    }
  }, [selectedOriginalDeck, unlockedMilestoneIds, isChristmasWeatherActive, activeDeckId]);

  useEffect(() => {
    if (isArenaUnlocked(arenaTheme, unlockedMilestoneIds)) {
      setActiveArena(arenaTheme);
    } else {
      setActiveArena('brakebills_mahogany');
    }
  }, [arenaTheme, unlockedMilestoneIds]);

  const handleChooseDeck = (deckId: OriginalDeckId) => {
    if (!isOriginalDeckUnlocked(deckId, unlockedMilestoneIds, isChristmasWeatherActive)) return;
    setActiveDeckId(deckId);
    saveSelectedOriginalDeck(deckId);
    onSelectOriginalDeck?.(deckId);
    soundEngine.playCardSnap();
  };

  const handleChooseArena = (arenaId: ArenaId) => {
    if (!isArenaUnlocked(arenaId, unlockedMilestoneIds)) return;
    setActiveArena(arenaId);
    onSelectArena?.(arenaId);
    soundEngine.playCardSnap();
  };

  // Customizable Ambient Magic + Sense Room Resonance + In-Game Atmosphere modal
  const [liveAmbientMode, setLiveAmbientMode] = useState<AmbientMode>(ambientMode);
  const [liveMaxMana, setLiveMaxMana] = useState<number>(customMaxMana);
  const [liveDisplayMode, setLiveDisplayMode] =
    useState<OriginalAmbientDisplayMode>(ambientDisplayMode);
  const [pendingPoolInput, setPendingPoolInput] = useState<number>(customMaxMana);
  const [burnedRoomPermanentLock, setBurnedRoomPermanentLock] = useState<boolean>(false);
  const [hasUsedSenseThisMatch, setHasUsedSenseThisMatch] = useState<boolean>(false);
  const [hasPermanentSense, setHasPermanentSense] = useState<boolean>(false);
  const [showSenseModal, setShowSenseModal] = useState<boolean>(false);
  const [senseReadingBanner, setSenseReadingBanner] = useState<string | null>(null);
  const [showAtmosphereModal, setShowAtmosphereModal] = useState<boolean>(false);
  const [graphicsPreset, setLocalGraphicsPreset] = useState<GraphicsQualityPreset>(() =>
    getGraphicsPreset()
  );
  const [tableBurstEvent, setTableBurstEvent] = useState<TableParticleBurst | null>(null);
  const [meterPulse, setMeterPulse] = useState<'gain' | 'loss' | null>(null);

  useEffect(() => {
    return subscribeGraphicsQuality((nextPreset) => {
      setLocalGraphicsPreset(nextPreset);
    });
  }, []);

  // Core match state
  const [shoe, setShoe] = useState<OriginalCard[]>([]);
  const [handNumber, setHandNumber] = useState<number>(1);
  const [p1Tricks, setP1Tricks] = useState<number>(0);
  const [p2Tricks, setP2Tricks] = useState<number>(0);
  const [mana, setMana] = useState<number>(customMaxMana);
  const [chaos, setChaos] = useState<number>(0);

  // Per-hand cards & pending actions
  const [p1Card, setP1Card] = useState<OriginalCard | null>(null);
  const [p2Card, setP2Card] = useState<OriginalCard | null>(null);
  const [p1Action, setP1Action] = useState<OriginalSpellAction>({ type: 'none' });
  const [phase, setPhase] = useState<OriginalPhase>('MANIPULATE_P1');

  // Cloud Swap modal state
  const [cloudSwapActor, setCloudSwapActor] = useState<'p1' | 'p2' | null>(null);
  const [cloudSwapPreview, setCloudSwapPreview] = useState<[OriginalCard, OriginalCard] | null>(null);
  const [cloudSwapSelfIdx, setCloudSwapSelfIdx] = useState<0 | 1>(0);

  // Burn the Room lingering weather state (persists for remainder of match, replaces in-game weather)
  const [burnWeatherModalActor, setBurnWeatherModalActor] = useState<'p1' | 'p2' | null>(null);
  const [selectedBurnWeather, setSelectedBurnWeather] = useState<BurnRoomWeather>('fire');
  const [activeBurnWeather, setActiveBurnWeather] = useState<BurnRoomWeather | null>(null);
  const [burnWeatherEnabled, setBurnWeatherEnabled] = useState<boolean>(true);
  const prevManaRef = useRef<number>(customMaxMana);

  // Sleight of Hand (Honest Game Only — 3 Strikes tolerance except Natural 1 Critical Failure)
  const [sleightAttempts, setSleightAttempts] = useState<{ p1: number; p2: number }>({
    p1: 0,
    p2: 0,
  });
  const [sleightStrikes, setSleightStrikes] = useState<{ p1: number; p2: number }>({
    p1: 0,
    p2: 0,
  });
  const [hasCheatedThisHand, setHasCheatedThisHand] = useState<{ p1: boolean; p2: boolean }>({
    p1: false,
    p2: false,
  });
  const [sleightBannerMsg, setSleightBannerMsg] = useState<{
    text: string;
    tone: 'success' | 'warning';
  } | null>(null);
  const [sleightRollAnim, setSleightRollAnim] = useState<SleightRollAnimState | null>(null);
  const [caughtCheatingBy, setCaughtCheatingBy] = useState<'p1' | 'p2' | null>(null);
  const [caughtCheatingReason, setCaughtCheatingReason] = useState<'nat1' | 'strikes' | null>(null);

  // Hand outcome display
  const [handHeadline, setHandHeadline] = useState<string>('');
  const [handEvents, setHandEvents] = useState<string[]>([]);
  const [lastHandWinner, setLastHandWinner] = useState<'p1' | 'p2' | 'tie' | null>(null);
  const [lockedFlags, setLockedFlags] = useState<{ p1: boolean; p2: boolean }>({
    p1: false,
    p2: false,
  });
  const [warOutcome, setWarOutcome] = useState<WarOutcomeView | null>(null);
  const [pokerSurgeOutcome, setPokerSurgeOutcome] = useState<PokerSurgeOutcomeView | null>(null);
  const [pendingHatToss, setPendingHatToss] = useState<boolean>(false);
  const [matchWinner, setMatchWinner] = useState<'p1' | 'p2' | null>(null);
  const [hatTossSummary, setHatTossSummary] = useState<HatTossCompletePayload | null>(null);
  const reportedFinishRef = useRef<boolean>(false);
  const sleightTimersRef = useRef<{ intervals: number[]; timeouts: number[] }>({
    intervals: [],
    timeouts: [],
  });

  // Magical Emotes, Harmonic Resonance & F1-F4 Quick Emote Shortcuts
  const [activeEmotes, setActiveEmotes] = useState<ActiveEmoteEvent[]>([]);
  const [emoteCooldownByPlayer, setEmoteCooldownByPlayer] = useState<{
    p1: boolean;
    p2: boolean;
  }>({ p1: false, p2: false });
  const [showEmotePicker, setShowEmotePicker] = useState<boolean>(false);
  const [echoHintByPlayer, setEchoHintByPlayer] = useState<{
    p1: MagicalEmoteId | null;
    p2: MagicalEmoteId | null;
  }>({ p1: null, p2: null });
  const [activeHarmonicResonance, setActiveHarmonicResonance] =
    useState<HarmonicResonanceEvent | null>(null);
  const emoteAnchorRef = useRef<HTMLDivElement | null>(null);
  const emoteTimersRef = useRef<number[]>([]);
  const lastEmoteByPlayerRef = useRef<{ p1?: PlayerEmoteRecord; p2?: PlayerEmoteRecord }>({});
  const lastAiReplyAtRef = useRef<number>(0);

  // Personality-driven AI chat bubble reactions (Single-Player Original Mode)
  const effectiveAiDifficulty: AIDifficulty = useMemo(() => {
    if (tournamentEnabled) {
      const rosterEntry = ORIGINAL_TOURNAMENT_ROSTER.find((r) => r.stage === tournamentStage);
      if (rosterEntry) return rosterEntry.difficulty;
    }
    return difficulty;
  }, [tournamentEnabled, tournamentStage, difficulty]);

  const [aiChatBubble, setAiChatBubble] = useState<OriginalAiChatEvent | null>(null);
  const aiChatTimersRef = useRef<number[]>([]);
  const aiChatLastSpokenAtRef = useRef<number>(0);
  const aiChatLastLineRef = useRef<string | null>(null);

  const clearSleightTimers = useCallback(() => {
    sleightTimersRef.current.intervals.forEach((id) => window.clearInterval(id));
    sleightTimersRef.current.timeouts.forEach((id) => window.clearTimeout(id));
    sleightTimersRef.current.intervals = [];
    sleightTimersRef.current.timeouts = [];
  }, []);

  const clearEmoteTimers = useCallback(() => {
    emoteTimersRef.current.forEach((id) => window.clearTimeout(id));
    emoteTimersRef.current = [];
  }, []);

  const clearAiChatTimers = useCallback(() => {
    aiChatTimersRef.current.forEach((id) => window.clearTimeout(id));
    aiChatTimersRef.current = [];
  }, []);

  const triggerAiChat = useCallback(
    (trigger: OriginalAiChatTrigger, opts?: { force?: boolean; delayMs?: number }) => {
      if (!isAI) return;
      const emit = () => {
        const now = Date.now();
        const nextBubble = pickOriginalAiChatBubble({
          difficulty: effectiveAiDifficulty,
          trigger,
          isFr,
          now,
          lastSpokenAt: aiChatLastSpokenAtRef.current,
          lastLineText: aiChatLastLineRef.current,
          force: opts?.force,
        });
        if (!nextBubble) return;

        aiChatLastSpokenAtRef.current = nextBubble.timestamp;
        aiChatLastLineRef.current = nextBubble.text;
        setAiChatBubble(nextBubble);

        const dismissTimer = window.setTimeout(() => {
          setAiChatBubble((curr) => (curr?.id === nextBubble.id ? null : curr));
        }, nextBubble.durationMs);
        aiChatTimersRef.current.push(dismissTimer);
      };

      const delay = opts?.delayMs ?? 0;
      if (delay > 0) {
        const delayTimer = window.setTimeout(emit, delay);
        aiChatTimersRef.current.push(delayTimer);
      } else {
        emit();
      }
    },
    [isAI, effectiveAiDifficulty, isFr]
  );

  const triggerAiChatRef = useRef(triggerAiChat);
  triggerAiChatRef.current = triggerAiChat;

  useEffect(() => {
    return () => {
      clearSleightTimers();
      clearEmoteTimers();
      clearAiChatTimers();
    };
  }, [clearSleightTimers, clearEmoteTimers, clearAiChatTimers]);

  const spawnOriginalEmote = useCallback(
    (emoteId: MagicalEmoteId, actorId: 'p1' | 'p2') => {
      const now = Date.now();
      const eventId = `orig_emote_${now}_${Math.random().toString(36).slice(2, 6)}`;
      const senderSide: 'player' | 'opponent' = actorId === 'p1' ? 'player' : 'opponent';

      const evt: ActiveEmoteEvent = {
        id: eventId,
        emoteId,
        sender: senderSide,
        timestamp: now,
      };

      soundEngine.playEmoteCue(emoteId);
      setActiveEmotes((prev) => [...prev.slice(-3), evt]);

      const clearTimer = window.setTimeout(() => {
        setActiveEmotes((prev) => prev.filter((item) => item.id !== eventId));
      }, EMOTE_DURATION_MS);
      emoteTimersRef.current.push(clearTimer);

      const matched = checkHarmonicResonanceMatch(
        lastEmoteByPlayerRef.current,
        actorId,
        emoteId,
        now
      );

      if (matched) {
        const initiatorId: 'p1' | 'p2' = actorId === 'p1' ? 'p2' : 'p1';
        lastEmoteByPlayerRef.current = {};
        setEchoHintByPlayer({ p1: null, p2: null });

        const syncTriggerTimer = window.setTimeout(() => {
          const resEvt: HarmonicResonanceEvent = {
            id: `orig_res_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            emoteId,
            initiatorId,
            responderId: actorId,
            timestamp: Date.now(),
          };
          setActiveHarmonicResonance(resEvt);
          soundEngine.playHarmonicResonance(emoteId);

          const meta = getEmoteById(emoteId);
          const motif = HARMONIC_RESONANCE_TITLES[emoteId];
          setHandEvents((prev) => [
            ...prev.slice(-5),
            isFr
              ? `✦ Résonance Harmonique — ${motif.fr} (${meta.nameFr})`
              : `✦ Harmonic Resonance — ${motif.en} (${meta.name})`,
          ]);

          const clearResTimer = window.setTimeout(() => {
            setActiveHarmonicResonance((curr) => (curr?.id === resEvt.id ? null : curr));
          }, HARMONIC_RESONANCE_DURATION_MS);
          emoteTimersRef.current.push(clearResTimer);
        }, 210);
        emoteTimersRef.current.push(syncTriggerTimer);
      } else {
        lastEmoteByPlayerRef.current[actorId] = { emoteId, timestamp: now };
        const otherId: 'p1' | 'p2' = actorId === 'p1' ? 'p2' : 'p1';
        setEchoHintByPlayer((prev) => ({ ...prev, [otherId]: emoteId }));

        const expireHintTimer = window.setTimeout(() => {
          if (lastEmoteByPlayerRef.current[actorId]?.timestamp === now) {
            delete lastEmoteByPlayerRef.current[actorId];
            setEchoHintByPlayer((prev) =>
              prev[otherId] === emoteId ? { ...prev, [otherId]: null } : prev
            );
          }
        }, HARMONIC_RESONANCE_WINDOW_MS);
        emoteTimersRef.current.push(expireHintTimer);
      }
    },
    [isFr]
  );

  const activeEmoteActorId: 'p1' | 'p2' =
    gameMode === 'pass_and_play' && phase === 'MANIPULATE_P2' ? 'p2' : 'p1';

  const handleSendOriginalEmote = useCallback(
    (emoteId: MagicalEmoteId, explicitActorId?: 'p1' | 'p2') => {
      if (
        phase === 'PASS_SHIELD_TO_P2' ||
        phase === 'PASS_SHIELD_TO_REVEAL' ||
        phase === 'MATCH_OVER'
      ) {
        return;
      }

      const actorId: 'p1' | 'p2' = explicitActorId || activeEmoteActorId;
      if (emoteCooldownByPlayer[actorId]) return;

      setEmoteCooldownByPlayer((prev) => ({ ...prev, [actorId]: true }));
      const cdTimer = window.setTimeout(() => {
        setEmoteCooldownByPlayer((prev) => ({ ...prev, [actorId]: false }));
      }, EMOTE_COOLDOWN_MS);
      emoteTimersRef.current.push(cdTimer);

      spawnOriginalEmote(emoteId, actorId);

      // In single-player mode, AI opponent plays an in-character counter-emote & optional chat bubble
      const now = Date.now();
      if (gameMode === 'single_player' && actorId === 'p1') {
        triggerAiChat('emote_received', { delayMs: 620 });
      }
      if (
        gameMode === 'single_player' &&
        actorId === 'p1' &&
        now - lastAiReplyAtRef.current > 3200 &&
        Math.random() < 0.78
      ) {
        lastAiReplyAtRef.current = now;
        const replyDelay = 850 + Math.floor(Math.random() * 300);
        const replyTimer = window.setTimeout(() => {
          const replyEmote = pickAIReplyEmote(effectiveAiDifficulty, emoteId);
          spawnOriginalEmote(replyEmote, 'p2');
        }, replyDelay);
        emoteTimersRef.current.push(replyTimer);
      }
    },
    [
      phase,
      activeEmoteActorId,
      emoteCooldownByPlayer,
      spawnOriginalEmote,
      gameMode,
      effectiveAiDifficulty,
      triggerAiChat,
    ]
  );

  const emitBurst = useCallback(
    (
      type: TableParticleBurst['type'],
      targetSide: TableParticleBurst['targetSide'] = 'center'
    ) => {
      setTableBurstEvent({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type,
        targetSide,
      });
    },
    []
  );

  useEffect(() => {
    soundEngine.updateAmbientHum(mana, liveMaxMana);
    onAmbientSync?.(mana, liveMaxMana, hasPermanentSense);
  }, [mana, liveMaxMana, hasPermanentSense, onAmbientSync]);

  const originalArcaneStrainIntensity = Math.max(
    0,
    Math.min(
      1,
      Math.max(
        chaos / 100,
        Math.max(0, (0.68 - Math.max(0, Math.min(1, mana / Math.max(1, liveMaxMana)))) / 0.68) * 0.85,
        activeBurnWeather && burnWeatherEnabled ? 0.65 : 0
      ) + (chaos >= 80 ? 0.2 : 0)
    )
  );

  useEffect(() => {
    const weatherOn = activeBurnWeather ? burnWeatherEnabled : arenaWeatherEnabled;
    const mappedPhase =
      phase === 'HAND_RESULT' || phase === 'POKER_SURGE' ? 'PHASE_REVEAL' : phase;
    soundEngine.crossfadeArenaWeather({
      enabled: weatherOn,
      weatherChoice: activeBurnWeather ? 'auto' : weatherChoice,
      arena: activeArena,
      overrideWeather: activeBurnWeather,
      phase: mappedPhase,
    });
  }, [activeArena, weatherChoice, arenaWeatherEnabled, activeBurnWeather, burnWeatherEnabled, phase]);

  useEffect(() => {
    soundEngine.setWeatherArcaneStrain(originalArcaneStrainIntensity);
  }, [originalArcaneStrainIntensity]);

  useEffect(() => {
    if (prevManaRef.current === mana) return;
    const direction: 'gain' | 'loss' = mana > prevManaRef.current ? 'gain' : 'loss';
    prevManaRef.current = mana;
    setMeterPulse(direction);
    const id = window.setTimeout(() => setMeterPulse(null), 750);
    return () => window.clearTimeout(id);
  }, [mana]);

  useEffect(() => {
    const canQuickSense =
      liveDisplayMode === 'atmospheric' &&
      !hasPermanentSense &&
      !hasUsedSenseThisMatch &&
      mana >= ORIGINAL_SENSE_COST &&
      !showSenseModal &&
      !showAtmosphereModal &&
      !showDeckPicker &&
      !showArenaPicker &&
      !burnWeatherModalActor &&
      !cloudSwapActor &&
      !sleightRollAnim &&
      phase !== 'HAT_TOSS' &&
      phase !== 'MATCH_OVER';
    if (!canQuickSense) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setShowSenseModal(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    liveDisplayMode,
    hasPermanentSense,
    hasUsedSenseThisMatch,
    mana,
    showSenseModal,
    showAtmosphereModal,
    showDeckPicker,
    showArenaPicker,
    burnWeatherModalActor,
    cloudSwapActor,
    sleightRollAnim,
    phase,
  ]);

  // F1-F4 Quick Magical Emotes (Curious, Dismissive, Appreciative, Bold) in Original Mode
  useEffect(() => {
    const handleEmoteHotkey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const quickEmoteId = getEmoteIdForHotkey(e.key);
      if (!quickEmoteId) return;

      const activeEl = document.activeElement as HTMLElement | null;
      const targetEl = e.target as HTMLElement | null;
      const isEditable = (el: HTMLElement | null) =>
        Boolean(
          el &&
            (el.tagName === 'INPUT' ||
              el.tagName === 'TEXTAREA' ||
              el.tagName === 'SELECT' ||
              el.isContentEditable)
        );
      if (isEditable(activeEl) || isEditable(targetEl)) return;

      const hasBlockingModal =
        showSenseModal ||
        showAtmosphereModal ||
        showDeckPicker ||
        showArenaPicker ||
        Boolean(burnWeatherModalActor) ||
        Boolean(cloudSwapActor) ||
        Boolean(sleightRollAnim);
      if (
        hasBlockingModal ||
        phase === 'PASS_SHIELD_TO_P2' ||
        phase === 'PASS_SHIELD_TO_REVEAL' ||
        phase === 'MATCH_OVER'
      ) {
        return;
      }

      e.preventDefault();
      setShowEmotePicker(false);
      handleSendOriginalEmote(quickEmoteId);
    };

    window.addEventListener('keydown', handleEmoteHotkey);
    return () => window.removeEventListener('keydown', handleEmoteHotkey);
  }, [
    showSenseModal,
    showAtmosphereModal,
    showDeckPicker,
    showArenaPicker,
    burnWeatherModalActor,
    cloudSwapActor,
    sleightRollAnim,
    phase,
    handleSendOriginalEmote,
  ]);

  // Initialize fresh 52-card shoe whenever matchSeed / tournamentStage changes
  useEffect(() => {
    clearSleightTimers();
    clearEmoteTimers();
    clearAiChatTimers();
    setActiveEmotes([]);
    setEmoteCooldownByPlayer({ p1: false, p2: false });
    setShowEmotePicker(false);
    setEchoHintByPlayer({ p1: null, p2: null });
    setActiveHarmonicResonance(null);
    lastEmoteByPlayerRef.current = {};
    lastAiReplyAtRef.current = 0;
    setAiChatBubble(null);
    aiChatLastSpokenAtRef.current = 0;
    aiChatLastLineRef.current = null;
    const fresh = createStandard52Deck();
    const c1 = fresh[0];
    const c2 = fresh[1];
    setShoe(fresh.slice(2));
    setP1Card(c1);
    setP2Card(c2);
    setHandNumber(1);
    setP1Tricks(0);
    setP2Tricks(0);
    setLiveAmbientMode(ambientMode);
    setLiveMaxMana(customMaxMana);
    setPendingPoolInput(customMaxMana);
    setLiveDisplayMode(ambientDisplayMode);
    setMana(customMaxMana);
    prevManaRef.current = customMaxMana;
    setBurnedRoomPermanentLock(false);
    setHasUsedSenseThisMatch(false);
    setHasPermanentSense(false);
    setShowSenseModal(false);
    setSenseReadingBanner(null);
    setShowAtmosphereModal(false);
    setChaos(0);
    setP1Action({ type: 'none' });
    setPhase('MANIPULATE_P1');
    setCloudSwapActor(null);
    setCloudSwapPreview(null);
    setBurnWeatherModalActor(null);
    setActiveBurnWeather(null);
    setBurnWeatherEnabled(true);
    setSleightAttempts({ p1: 0, p2: 0 });
    setSleightStrikes({ p1: 0, p2: 0 });
    setHasCheatedThisHand({ p1: false, p2: false });
    setSleightBannerMsg(null);
    setSleightRollAnim(null);
    setCaughtCheatingBy(null);
    setCaughtCheatingReason(null);
    setHandHeadline('');
    setHandEvents([]);
    setLastHandWinner(null);
    setLockedFlags({ p1: false, p2: false });
    setWarOutcome(null);
    setPokerSurgeOutcome(null);
    setPendingHatToss(false);
    setMatchWinner(null);
    setHatTossSummary(null);
    reportedFinishRef.current = false;
    soundEngine.playCardSnap();
    emitBurst('deal', 'center');
    triggerAiChatRef.current('match_start', { force: true, delayMs: 650 });
  }, [
    matchSeed,
    tournamentStage,
    ambientMode,
    customMaxMana,
    ambientDisplayMode,
    clearSleightTimers,
    clearEmoteTimers,
    clearAiChatTimers,
    emitBurst,
  ]);

  const finalizeMatchIfNeeded = useCallback(
    (winner: 'p1' | 'p2', finalP1Tricks: number, finalP2Tricks: number, viaHatToss: boolean) => {
      setMatchWinner(winner);
      setPhase('MATCH_OVER');
      triggerAiChat(winner === 'p2' ? 'match_victory_ai' : 'match_victory_player', {
        force: true,
        delayMs: 320,
      });
      if (winner === 'p1') {
        emitBurst('arcane_victory', 'center');
      }
      if (!reportedFinishRef.current) {
        reportedFinishRef.current = true;
        onMatchFinish({
          winner,
          p1Tricks: finalP1Tricks,
          p2Tricks: finalP2Tricks,
          viaHatToss,
          tournamentStageCompleted: tournamentEnabled && winner === 'p1' ? tournamentStage : undefined,
        });
      }
    },
    [onMatchFinish, tournamentEnabled, tournamentStage, emitBurst, triggerAiChat]
  );

  const checkDeckEmptyOrAdvance = useCallback(
    (nextShoe: OriginalCard[], nextP1Tricks: number, nextP2Tricks: number) => {
      if (nextShoe.length < 2) {
        if (nextP1Tricks === nextP2Tricks) {
          setPendingHatToss(true);
        } else {
          const w: 'p1' | 'p2' = nextP1Tricks > nextP2Tricks ? 'p1' : 'p2';
          finalizeMatchIfNeeded(w, nextP1Tricks, nextP2Tricks, false);
        }
      }
    },
    [finalizeMatchIfNeeded]
  );

  // Settle a complete hand given P1 & P2 spell actions (with optional card/shoe overrides after Sleight of Hand)
  const settleHand = useCallback(
    (
      chosenP1Action: OriginalSpellAction,
      chosenP2Action: OriginalSpellAction,
      overrides?: {
        p1Card?: OriginalCard;
        p2Card?: OriginalCard;
        shoe?: OriginalCard[];
        extraLogs?: { en: string; fr: string }[];
      }
    ) => {
      const activeP1Card = overrides?.p1Card ?? p1Card;
      const activeP2Card = overrides?.p2Card ?? p2Card;
      const activeShoe = overrides?.shoe ?? shoe;
      if (!activeP1Card || !activeP2Card) return;

      const resolved = resolveOriginalManipulation({
        p1Card: activeP1Card,
        p2Card: activeP2Card,
        p1Action: chosenP1Action,
        p2Action: chosenP2Action,
        mana,
        chaos,
        shoe: activeShoe,
        p1Name: player1Name,
        p2Name: player2Name,
      });

      const logs = [
        ...(overrides?.extraLogs ? overrides.extraLogs.map((ev) => (isFr ? ev.fr : ev.en)) : []),
        ...resolved.events.map((ev) => (isFr ? ev.fr : ev.en)),
      ];
      let workingShoe = [...resolved.shoe];
      let nextP1Tricks = p1Tricks;
      let nextP2Tricks = p2Tricks;
      const isInverted = resolved.chaos >= 80;

      setP1Card(resolved.p1Card);
      setP2Card(resolved.p2Card);
      setMana(resolved.mana);
      setChaos(resolved.chaos);
      setLockedFlags({
        p1: resolved.p1LockedByOpponent,
        p2: resolved.p2LockedByOpponent,
      });
      setWarOutcome(null);
      setPokerSurgeOutcome(null);

      // Apply Burn the Room lingering weather & permanent mana lock whenever Burn the Room resolved (even if 100% Chaos Backlash also occurred)
      const didBurnRoomCast =
        resolved.burnedRoomBy !== null ||
        ((chosenP1Action.type === 'burn_room' || chosenP2Action.type === 'burn_room') &&
          resolved.mana === 0);
      if (didBurnRoomCast) {
        setBurnedRoomPermanentLock(true);
      }
      if (resolved.burnWeather) {
        setActiveBurnWeather(resolved.burnWeather);
        setBurnWeatherEnabled(true);
      }

      // 1. Check 100% Chaos Backlash
      if (resolved.backlashBy) {
        soundEngine.playSurgeFailure();
        emitBurst('transmute_fail', resolved.backlashBy === 'p1' ? 'bottom' : 'top');
        if (resolved.backlashBy === 'p1') {
          nextP1Tricks = Math.max(0, nextP1Tricks - 2);
          nextP2Tricks += 1;
          setLastHandWinner('p2');
          setHandHeadline(
            isFr
              ? `Retour de Chaos 100% — ${player1Name} perd la main & 2 levées !`
              : `100% Chaos Backlash — ${player1Name} loses hand & 2 won tricks!`
          );
        } else {
          nextP2Tricks = Math.max(0, nextP2Tricks - 2);
          nextP1Tricks += 1;
          setLastHandWinner('p1');
          setHandHeadline(
            isFr
              ? `Retour de Chaos 100% — ${player2Name} perd la main & 2 levées !`
              : `100% Chaos Backlash — ${player2Name} loses hand & 2 won tricks!`
          );
        }
        setShoe(workingShoe);
        setP1Tricks(nextP1Tricks);
        setP2Tricks(nextP2Tricks);
        setHandEvents(logs);
        setPhase('HAND_RESULT');
        triggerAiChat('chaos_backlash', { delayMs: 280 });
        checkDeckEmptyOrAdvance(workingShoe, nextP1Tricks, nextP2Tricks);
        return;
      }

      // 2. Check Burn the Room (5+ Mana force-win + permanent 0 Mana lock + optional lingering weather replacing room weather)
      if (resolved.burnedRoomBy) {
        soundEngine.playMagicChime();
        emitBurst('transmute_success', 'center');
        const weatherTag = resolved.burnWeather
          ? ` · ${getBurnWeatherLabel(resolved.burnWeather, isFr)}`
          : '';
        if (resolved.burnedRoomBy === 'p1') {
          nextP1Tricks += 1;
          setLastHandWinner('p1');
          setHandHeadline(
            isFr
              ? `${player1Name} a Brûlé la Salle — Victoire Forcée (+1 Levée)${weatherTag}`
              : `${player1Name} Burned the Room — Force-Win (+1 Trick)${weatherTag}`
          );
        } else {
          nextP2Tricks += 1;
          setLastHandWinner('p2');
          setHandHeadline(
            isFr
              ? `${player2Name} a Brûlé la Salle — Victoire Forcée (+1 Levée)${weatherTag}`
              : `${player2Name} Burned the Room — Force-Win (+1 Trick)${weatherTag}`
          );
        }
        setShoe(workingShoe);
        setP1Tricks(nextP1Tricks);
        setP2Tricks(nextP2Tricks);
        setHandEvents(logs);
        setPhase('HAND_RESULT');
        triggerAiChat('burn_room', { delayMs: 260 });
        checkDeckEmptyOrAdvance(workingShoe, nextP1Tricks, nextP2Tricks);
        return;
      }

      // 3. Compare card ranks (respecting 80%+ Reality Snap inversion)
      const r1 = resolved.p1Card.rank;
      const r2 = resolved.p2Card.rank;
      if (r1 !== r2) {
        const p1Wins = isInverted ? r1 < r2 : r1 > r2;
        soundEngine.playCardSnap();
        if (chosenP1Action.type === 'nudge' || chosenP2Action.type === 'nudge') {
          const nudgedRank =
            chosenP1Action.type === 'nudge'
              ? chosenP1Action.target === 'self'
                ? resolved.p1Card.rank
                : resolved.p2Card.rank
              : chosenP2Action.type === 'nudge' && chosenP2Action.target === 'self'
              ? resolved.p2Card.rank
              : resolved.p1Card.rank;
          soundEngine.playTransmutationSpectralEcho(nudgedRank);
        }
        emitBurst(
          resolved.events.length > 0 ? 'transmute_success' : 'draw',
          p1Wins ? 'bottom' : 'top'
        );
        if (p1Wins) {
          nextP1Tricks += 1;
          setLastHandWinner('p1');
          setHandHeadline(
            isFr
              ? `${player1Name} remporte la levée (${resolved.p1Card.rankLabel} bat ${resolved.p2Card.rankLabel})${isInverted ? ' · Réalité Inversée !' : ''}`
              : `${player1Name} wins the trick (${resolved.p1Card.rankLabel} beats ${resolved.p2Card.rankLabel})${isInverted ? ' · Reality Snap!' : ''}`
          );
        } else {
          nextP2Tricks += 1;
          setLastHandWinner('p2');
          setHandHeadline(
            isFr
              ? `${player2Name} remporte la levée (${resolved.p2Card.rankLabel} bat ${resolved.p1Card.rankLabel})${isInverted ? ' · Réalité Inversée !' : ''}`
              : `${player2Name} wins the trick (${resolved.p2Card.rankLabel} beats ${resolved.p1Card.rankLabel})${isInverted ? ' · Reality Snap!' : ''}`
          );
        }
        setShoe(workingShoe);
        setP1Tricks(nextP1Tricks);
        setP2Tricks(nextP2Tricks);
        setHandEvents(logs);
        setPhase('HAND_RESULT');
        const handChatTrigger: OriginalAiChatTrigger =
          chaos < 80 && resolved.chaos >= 80
            ? 'reality_snap'
            : mana > 0 && resolved.mana === 0
            ? 'honest_game'
            : chosenP2Action.type !== 'none' && Math.random() < 0.45
            ? 'ai_cast_spell'
            : chosenP1Action.type !== 'none' && Math.random() < 0.45
            ? 'player_cast_spell'
            : p1Wins
            ? 'player_win_trick'
            : 'ai_win_trick';
        triggerAiChat(handChatTrigger, { delayMs: 300 });
        checkDeckEmptyOrAdvance(workingShoe, nextP1Tricks, nextP2Tricks);
        return;
      }

      // 4. Tied Ranks!
      // 4A. Chaos 50%+ -> Poker Hand Surge (5 cards each; highest 5-card poker hand wins 5 tricks)
      if (resolved.chaos >= 50) {
        if (workingShoe.length >= 10) {
          const p1Surge = workingShoe.slice(0, 5);
          const p2Surge = workingShoe.slice(5, 10);
          workingShoe = workingShoe.slice(10);

          const eval1 = evaluatePokerHand(p1Surge);
          const eval2 = evaluatePokerHand(p2Surge);
          const cmp = comparePokerHands(eval1, eval2);
          const surgeWinner: 'p1' | 'p2' = cmp >= 0 ? 'p1' : 'p2';

          soundEngine.playMagicChime();
          emitBurst('arcane_victory', surgeWinner === 'p1' ? 'bottom' : 'top');
          if (surgeWinner === 'p1') nextP1Tricks += 5;
          else nextP2Tricks += 5;

          logs.push(
            isFr
              ? `Déferlement Poker (${resolved.chaos}% Chaos) : ${surgeWinner === 'p1' ? player1Name : player2Name} gagne +5 levées avec ${isFr ? (surgeWinner === 'p1' ? eval1.categoryNameFr : eval2.categoryNameFr) : (surgeWinner === 'p1' ? eval1.categoryName : eval2.categoryName)} !`
              : `Poker Hand Surge (${resolved.chaos}% Chaos): ${surgeWinner === 'p1' ? player1Name : player2Name} wins all 5 tricks with ${surgeWinner === 'p1' ? eval1.categoryName : eval2.categoryName}!`
          );

          setPokerSurgeOutcome({
            p1Cards: p1Surge,
            p2Cards: p2Surge,
            p1Eval: eval1,
            p2Eval: eval2,
            winner: surgeWinner,
          });
          setLastHandWinner(surgeWinner);
          setHandHeadline(
            isFr
              ? `Déferlement Poker (50%+ Chaos) — ${surgeWinner === 'p1' ? player1Name : player2Name} gagne +5 Levées !`
              : `Poker Hand Surge (50%+ Chaos) — ${surgeWinner === 'p1' ? player1Name : player2Name} wins 5 Tricks!`
          );
          setShoe(workingShoe);
          setP1Tricks(nextP1Tricks);
          setP2Tricks(nextP2Tricks);
          setHandEvents(logs);
          setPhase('POKER_SURGE');
          triggerAiChat('poker_surge', { delayMs: 320 });
          checkDeckEmptyOrAdvance(workingShoe, nextP1Tricks, nextP2Tricks);
          return;
        }

        // Low-Shoe Poker Surge Guard: fewer than 10 cards in shoe -> fall back cleanly
        if (workingShoe.length < 4) {
          logs.push(
            isFr
              ? `Déferlement Poker impossible (${workingShoe.length} cartes < 10) — passage direct au départage Lancer au Chapeau !`
              : `Low-Shoe Guard (${workingShoe.length} cards < 10) — skipping Poker Surge straight to Hat Toss tie-breaker!`
          );
          workingShoe = [];
          setShoe([]);
          setP1Tricks(nextP1Tricks);
          setP2Tricks(nextP2Tricks);
          setHandEvents(logs);
          setLastHandWinner('tie');
          setHandHeadline(
            isFr
              ? 'Égalité finale · Sabot bas (< 4 cartes) — Passage au Départage !'
              : 'Tied Ranks · Low Shoe (< 4 Cards) — Straight to Tie-Breaker!'
          );
          if (nextP1Tricks === nextP2Tricks) {
            setPendingHatToss(true);
            setPhase('HAT_TOSS');
            triggerAiChat('hat_toss', { delayMs: 320 });
          } else {
            setPhase('HAND_RESULT');
            checkDeckEmptyOrAdvance([], nextP1Tricks, nextP2Tricks);
          }
          return;
        }

        // 4..9 cards remain in shoe: fall back to a standard War Pot below
        logs.push(
          isFr
            ? `Déferlement Poker reporté (${workingShoe.length} cartes < 10) — repli sur un Pot de Guerre standard !`
            : `Low-Shoe Poker Surge Guard (${workingShoe.length} cards < 10) — falling back to a standard War Pot!`
        );
      }

      // 4B. Below 50% Chaos -> War Pot (burn 1 card face-down, draw 1 face-up for double tricks)
      if (workingShoe.length < 2) {
        logs.push(
          isFr
            ? 'Égalité avec moins de 2 cartes restantes — Pot de Guerre ignoré, passage au départage !'
            : 'Tied ranks with fewer than 2 cards remaining — War Pot skipped, heading straight to tie-breaker!'
        );
        workingShoe = [];
        setShoe([]);
        setHandEvents(logs);
        setLastHandWinner('tie');
        setHandHeadline(
          isFr
            ? 'Égalité · Sabot épuisé (< 2 cartes)'
            : 'Tied Ranks · War Pot Skipped (< 2 Cards Left)'
        );
        setPhase('HAND_RESULT');
        checkDeckEmptyOrAdvance([], nextP1Tricks, nextP2Tricks);
        return;
      }

      // Burn 1 card face-down (if >= 3 cards remain so 2 face-up cards still exist), draw 1 face-up each
      let burnedCount = 0;
      if (workingShoe.length >= 3) {
        workingShoe = workingShoe.slice(1); // Burn 1 card face-down
        burnedCount = 1;
      }
      const p1War = workingShoe[0];
      const p2War = workingShoe[1];
      workingShoe = workingShoe.slice(2);

      let warWinner: 'p1' | 'p2' | 'tie' = 'tie';
      if (p1War.rank !== p2War.rank) {
        warWinner = isInverted
          ? p1War.rank < p2War.rank
            ? 'p1'
            : 'p2'
          : p1War.rank > p2War.rank
          ? 'p1'
          : 'p2';
      }

      if (warWinner === 'p1') {
        nextP1Tricks += 2;
        soundEngine.playVictory();
        logs.push(
          isFr
            ? `Pot de Guerre : ${burnedCount} carte brûlée, ${player1Name} (${p1War.rankLabel}) bat ${player2Name} (${p2War.rankLabel}) pour +2 levées !`
            : `War Pot: burned ${burnedCount} card face-down, ${player1Name}'s ${p1War.rankLabel} beats ${p2War.rankLabel} for double tricks (+2)!`
        );
        setHandHeadline(
          isFr
            ? `Pot de Guerre — ${player1Name} gagne +2 Levées !`
            : `War Pot — ${player1Name} wins Double Tricks (+2)!`
        );
      } else if (warWinner === 'p2') {
        nextP2Tricks += 2;
        soundEngine.playCardCut();
        logs.push(
          isFr
            ? `Pot de Guerre : ${burnedCount} carte brûlée, ${player2Name} (${p2War.rankLabel}) bat ${player1Name} (${p1War.rankLabel}) pour +2 levées !`
            : `War Pot: burned ${burnedCount} card face-down, ${player2Name}'s ${p2War.rankLabel} beats ${p1War.rankLabel} for double tricks (+2)!`
        );
        setHandHeadline(
          isFr
            ? `Pot de Guerre — ${player2Name} gagne +2 Levées !`
            : `War Pot — ${player2Name} wins Double Tricks (+2)!`
        );
      } else {
        // Double tie inside War Pot: split +1/+1 so stakes never drop or get stuck
        nextP1Tricks += 1;
        nextP2Tricks += 1;
        logs.push(
          isFr
            ? `Double égalité au Pot de Guerre (${p1War.rankLabel} = ${p2War.rankLabel}) — chaque joueur marque +1 levée !`
            : `War Pot tied (${p1War.rankLabel} = ${p2War.rankLabel}) — stakes split (+1 Trick each)!`
        );
        setHandHeadline(
          isFr
            ? `Pot de Guerre Partagé (+1 Levée chacun)`
            : `War Pot Split (+1 Trick Each)`
        );
      }

      setWarOutcome({
        burnedCount,
        p1WarCard: p1War,
        p2WarCard: p2War,
        tricksAtStake: 2,
        winner: warWinner,
      });
      setLastHandWinner(warWinner);
      setShoe(workingShoe);
      setP1Tricks(nextP1Tricks);
      setP2Tricks(nextP2Tricks);
      setHandEvents(logs);
      setPhase('HAND_RESULT');
      triggerAiChat('war_pot', { delayMs: 280 });
      checkDeckEmptyOrAdvance(workingShoe, nextP1Tricks, nextP2Tricks);
    },
    [
      p1Card,
      p2Card,
      mana,
      chaos,
      shoe,
      player1Name,
      player2Name,
      isFr,
      p1Tricks,
      p2Tricks,
      checkDeckEmptyOrAdvance,
      emitBurst,
      triggerAiChat,
    ]
  );

  // Trigger Sleight of Hand animated d20 roll for player or AI during Honest Game (0 Mana)
  const runAnimatedSleightCheck = useCallback(
    (params: {
      actor: 'p1' | 'p2';
      actorName: string;
      attemptIndex: number;
      currentStrikes: number;
      actorCard: OriginalCard;
      opponentCard: OriginalCard;
      currentShoe: OriginalCard[];
      isInverted: boolean;
      onResolveSuccess: (res: {
        roll: number;
        isNat20: boolean;
        nextActorCard: OriginalCard;
        nextShoe: OriginalCard[];
      }) => void;
      onResolveStrike: (res: { roll: number; dc: number; strikeCount: number }) => void;
    }) => {
      const {
        actor,
        actorName,
        attemptIndex,
        currentStrikes,
        actorCard,
        opponentCard,
        currentShoe,
        isInverted,
        onResolveSuccess,
        onResolveStrike,
      } = params;
      clearSleightTimers();
      const dc = getSleightOfHandDc(attemptIndex);
      setSleightAttempts((prev) => ({
        ...prev,
        [actor]: prev[actor] + 1,
      }));
      setSleightRollAnim({
        actor,
        actorName,
        dc,
        rolling: true,
        displayValue: rollD20(),
        finalRoll: null,
        outcome: null,
      });
      soundEngine.playCardSnap();

      const intervalId = window.setInterval(() => {
        setSleightRollAnim((prev) =>
          prev && prev.rolling ? { ...prev, displayValue: rollD20() } : prev
        );
      }, 65);
      sleightTimersRef.current.intervals.push(intervalId);

      const landTimeoutId = window.setTimeout(() => {
        window.clearInterval(intervalId);
        const finalRoll = rollD20();
        const res = resolveSleightOfHandRoll({
          actorCard,
          opponentCard,
          shoe: currentShoe,
          roll: finalRoll,
          dc,
          isInverted,
        });

        if (!res.succeeded) {
          soundEngine.playSurgeFailure();
          const nextStrikes = res.isNat1 ? MAX_SLEIGHT_STRIKES : currentStrikes + 1;
          setSleightStrikes((prev) => ({ ...prev, [actor]: nextStrikes }));
          const isFatalCatch = res.isNat1 || nextStrikes >= MAX_SLEIGHT_STRIKES;

          if (isFatalCatch) {
            const completeCaught = () => {
              clearSleightTimers();
              setSleightRollAnim(null);
              setCaughtCheatingBy(actor);
              setCaughtCheatingReason(res.isNat1 ? 'nat1' : 'strikes');
              finalizeMatchIfNeeded(
                actor === 'p1' ? 'p2' : 'p1',
                p1Tricks,
                p2Tricks,
                false
              );
            };

            setSleightRollAnim({
              actor,
              actorName,
              dc,
              rolling: false,
              displayValue: finalRoll,
              finalRoll,
              outcome: 'caught',
              strikeCount: nextStrikes,
              isNat1: res.isNat1,
              onDismissAction: completeCaught,
            });
            if (actor === 'p1') {
              triggerAiChat('sleight_spotted', { delayMs: 200 });
            }

            const finishTimeoutId = window.setTimeout(completeCaught, 1650);
            sleightTimersRef.current.timeouts.push(finishTimeoutId);
            return;
          }

          // Non-fatal caught strike (1/3 or 2/3): card remains unchanged, warn player/AI
          const completeStrikeWarning = () => {
            clearSleightTimers();
            setSleightRollAnim(null);
            onResolveStrike({
              roll: finalRoll,
              dc,
              strikeCount: nextStrikes,
            });
          };

          setSleightRollAnim({
            actor,
            actorName,
            dc,
            rolling: false,
            displayValue: finalRoll,
            finalRoll,
            outcome: 'strike',
            strikeCount: nextStrikes,
            isNat1: false,
            onDismissAction: completeStrikeWarning,
          });

          const warningTimeoutId = window.setTimeout(completeStrikeWarning, 1300);
          sleightTimersRef.current.timeouts.push(warningTimeoutId);
          return;
        }

        soundEngine.playMagicChime();
        const completeSuccess = () => {
          clearSleightTimers();
          setSleightRollAnim(null);
          onResolveSuccess({
            roll: finalRoll,
            isNat20: res.isNat20,
            nextActorCard: res.nextActorCard,
            nextShoe: res.nextShoe,
          });
        };

        setSleightRollAnim({
          actor,
          actorName,
          dc,
          rolling: false,
          displayValue: finalRoll,
          finalRoll,
          outcome: res.isNat20 ? 'nat20' : 'palmed',
          onDismissAction: completeSuccess,
        });

        const nextTimeoutId = window.setTimeout(completeSuccess, 1050);
        sleightTimersRef.current.timeouts.push(nextTimeoutId);
      }, 680);
      sleightTimersRef.current.timeouts.push(landTimeoutId);
    },
    [clearSleightTimers, finalizeMatchIfNeeded, p1Tricks, p2Tricks, triggerAiChat]
  );

  // Trigger player Sleight of Hand during Honest Game
  const handleTriggerPlayerSleight = (actor: 'p1' | 'p2') => {
    if (mana > 0 || sleightRollAnim || !p1Card || !p2Card) return;
    if (hasCheatedThisHand[actor]) return;
    if (phase !== 'MANIPULATE_P1' && phase !== 'MANIPULATE_P2') return;

    const actorCard = actor === 'p1' ? p1Card : p2Card;
    const opponentCard = actor === 'p1' ? p2Card : p1Card;
    const actorName = actor === 'p1' ? player1Name : player2Name;

    runAnimatedSleightCheck({
      actor,
      actorName,
      attemptIndex: sleightAttempts[actor],
      currentStrikes: sleightStrikes[actor],
      actorCard,
      opponentCard,
      currentShoe: shoe,
      isInverted: chaos >= 80,
      onResolveSuccess: ({ roll, isNat20, nextActorCard, nextShoe }) => {
        if (actor === 'p1') setP1Card(nextActorCard);
        else setP2Card(nextActorCard);
        setShoe(nextShoe);
        setHasCheatedThisHand((prev) => ({ ...prev, [actor]: true }));
        setSleightBannerMsg({
          tone: 'success',
          text: isNat20
            ? isFr
              ? `20 Naturel ! Escamoté Proprement → As (${roll} · +0% Chaos)`
              : `Natural 20! Palmed Cleanly → Ace swapped in (${roll} · +0% Chaos)`
            : isFr
            ? `Escamoté Proprement ! (d20: ${roll} · +0% Chaos)`
            : `Palmed Cleanly! (d20: ${roll} · +0% Chaos)`,
        });
      },
      onResolveStrike: ({ roll, dc, strikeCount }) => {
        setHasCheatedThisHand((prev) => ({ ...prev, [actor]: true }));
        setSleightBannerMsg({
          tone: 'warning',
          text: isFr
            ? `Repéré ! (${roll} < DD ${dc}) · Avertissement ${strikeCount}/${MAX_SLEIGHT_STRIKES} — Carte inchangée.`
            : `Spotted! (${roll} vs DC ${dc}) · Strike ${strikeCount}/${MAX_SLEIGHT_STRIKES} — Card unchanged.`,
        });
        if (actor === 'p1') {
          triggerAiChat('sleight_spotted', { delayMs: 220 });
        }
      },
    });
  };

  // Submit spell choice for currently active player
  const handleCommitSpellAction = (actor: 'p1' | 'p2', action: OriginalSpellAction) => {
    if (sleightRollAnim) return;
    if (actor === 'p1') {
      if (isAI) {
        if (!p1Card || !p2Card) return;
        const p1Spend =
          action.type === 'nudge'
            ? ORIGINAL_SPELL_COSTS.nudge
            : action.type === 'cloud_swap'
            ? ORIGINAL_SPELL_COSTS.cloud_swap
            : action.type === 'probability_lock'
            ? ORIGINAL_SPELL_COSTS.probability_lock
            : action.type === 'burn_room'
            ? mana
            : 0;
        const manaAfterP1 = Math.max(0, mana - p1Spend);
        // Remove Cloud Swap cards from shoe snapshot if P1 picked them so AI doesn't duplicate them
        const shoeForAi =
          action.type === 'cloud_swap'
            ? shoe.filter(
                (c) => c.id !== action.previewCards[0].id && c.id !== action.previewCards[1].id
              )
            : shoe;

        // Honest Game AI Sleight of Hand check (only when mana <= 0, trailing by 2+ tricks, final 5 hands)
        if (
          mana <= 0 &&
          shouldAISleightOfHand({
            mana,
            p1Tricks,
            p2Tricks,
            handsRemainingInShoe: Math.floor(shoe.length / 2),
            aiAttempts: sleightAttempts.p2,
            aiStrikes: sleightStrikes.p2,
          })
        ) {
          runAnimatedSleightCheck({
            actor: 'p2',
            actorName: player2Name,
            attemptIndex: sleightAttempts.p2,
            currentStrikes: sleightStrikes.p2,
            actorCard: p2Card,
            opponentCard: p1Card,
            currentShoe: shoe,
            isInverted: chaos >= 80,
            onResolveSuccess: ({ roll, isNat20, nextActorCard, nextShoe }) => {
              setP2Card(nextActorCard);
              setShoe(nextShoe);
              triggerAiChat('sleight_ai_palmed', { delayMs: 220 });
              settleHand(action, { type: 'none' }, {
                p2Card: nextActorCard,
                shoe: nextShoe,
                extraLogs: [
                  {
                    en: `${player2Name} risked Sleight of Hand (d20: ${roll}) — Palmed Cleanly!${isNat20 ? ' (Nat 20 → Ace)' : ''}`,
                    fr: `${player2Name} a tenté un Escamotage (d20 : ${roll}) — Escamoté Proprement !${isNat20 ? ' (20 Nat → As)' : ''}`,
                  },
                ],
              });
            },
            onResolveStrike: ({ roll, dc, strikeCount }) => {
              settleHand(action, { type: 'none' }, {
                extraLogs: [
                  {
                    en: `${player2Name} tried Sleight of Hand (${roll} vs DC ${dc}) — Spotted! (Strike ${strikeCount}/${MAX_SLEIGHT_STRIKES})`,
                    fr: `${player2Name} a tenté un Escamotage (${roll} < DD ${dc}) — Repéré ! (Avertissement ${strikeCount}/${MAX_SLEIGHT_STRIKES})`,
                  },
                ],
              });
            },
          });
          return;
        }

        const aiChoice = decideOriginalAIAction({
          aiCard: p2Card,
          manaRemaining: manaAfterP1,
          chaosPercent: Math.min(100, chaos + (p1Spend > 0 ? ORIGINAL_CHAOS_STEP : 0)),
          shoe: shoeForAi,
          p1HasCastSpell: action.type !== 'none',
          aiTricks: p2Tricks,
          p1Tricks,
          difficulty,
        });
        settleHand(action, aiChoice);
      } else {
        setP1Action(action);
        setSleightBannerMsg(null);
        setPhase('PASS_SHIELD_TO_P2');
      }
    } else {
      // Pass & Play P2 just finished -> settle immediately
      settleHand(p1Action, action);
    }
  };

  // Start Cloud Swap preview for actor
  const handleStartCloudSwap = (actor: 'p1' | 'p2') => {
    if (mana < ORIGINAL_SPELL_COSTS.cloud_swap || shoe.length < 2) return;
    setCloudSwapActor(actor);
    setCloudSwapPreview([shoe[0], shoe[1]]);
    setCloudSwapSelfIdx(0);
  };

  const handleConfirmCloudSwap = () => {
    if (!cloudSwapActor || !cloudSwapPreview) return;
    const actor = cloudSwapActor;
    const action: OriginalSpellAction = {
      type: 'cloud_swap',
      previewCards: cloudSwapPreview,
      giveSelfIndex: cloudSwapSelfIdx,
    };
    setCloudSwapActor(null);
    setCloudSwapPreview(null);
    handleCommitSpellAction(actor, action);
  };

  // Start Burn the Room Weather Picker modal
  const handleOpenBurnWeatherModal = (actor: 'p1' | 'p2') => {
    if (actorManaDepleted || effectiveManaForActor < ORIGINAL_SPELL_COSTS.burn_room_min) return;
    setBurnWeatherModalActor(actor);
  };

  const handleConfirmBurnRoom = (withWeather: boolean) => {
    if (!burnWeatherModalActor) return;
    const actor = burnWeatherModalActor;
    const chosenWeather = withWeather ? selectedBurnWeather : undefined;
    setBurnWeatherModalActor(null);
    handleCommitSpellAction(actor, { type: 'burn_room', weather: chosenWeather });
  };

  const renderBurnWeatherIcon = (weather: BurnRoomWeather, className = 'w-4 h-4') => {
    switch (weather) {
      case 'snow':
        return <Snowflake className={className} />;
      case 'lightning':
        return <CloudLightning className={className} />;
      case 'fire':
        return <Flame className={className} />;
      case 'rain':
        return <CloudRain className={className} />;
    }
  };

  const handleSenseRoomComplete = (roll: number, isNat20: boolean, succeeded: boolean) => {
    setHasUsedSenseThisMatch(true);
    setMana((prev) => Math.max(0, prev - ORIGINAL_SENSE_COST));
    if (isNat20) {
      setHasPermanentSense(true);
      soundEngine.playMagicChime();
      setSenseReadingBanner(
        isFr
          ? `20 Naturel ! Vue Harmonisée active — ${Math.max(0, mana - ORIGINAL_SENSE_COST)} / ${liveMaxMana} Mana`
          : `Natural 20! Attuned Sight granted — ${Math.max(0, mana - ORIGINAL_SENSE_COST)} / ${liveMaxMana} Mana`
      );
    } else if (succeeded) {
      soundEngine.playMagicChime();
      const tier = getOriginalAmbientTierMeta(Math.max(0, mana - ORIGINAL_SENSE_COST), liveMaxMana);
      setSenseReadingBanner(
        isFr
          ? `Résonance (${roll}) : ~${Math.max(0, mana - ORIGINAL_SENSE_COST)} / ${liveMaxMana} Mana (${tier.labelFr})`
          : `Resonance (${roll}): ${Math.max(0, mana - ORIGINAL_SENSE_COST)} / ${liveMaxMana} Mana (${tier.labelEn})`
      );
    } else {
      soundEngine.playCardCut();
      const tier = getOriginalAmbientTierMeta(Math.max(0, mana - ORIGINAL_SENSE_COST), liveMaxMana);
      setSenseReadingBanner(
        isFr
          ? `Voile trouble (${roll} < 6) — Ambiance ${tier.labelFr}`
          : `Clouded Veil (${roll} < 6) — Chamber feels ${tier.labelEn}`
      );
    }
    emitBurst('draw', 'center');
    setShowSenseModal(false);
  };

  const handleDealNextHandOrFinish = () => {
    if (pendingHatToss) {
      setPendingHatToss(false);
      setPhase('HAT_TOSS');
      triggerAiChat('hat_toss', { delayMs: 320 });
      return;
    }
    if (shoe.length < 2) {
      if (p1Tricks === p2Tricks) {
        setPhase('HAT_TOSS');
        triggerAiChat('hat_toss', { delayMs: 320 });
      } else {
        finalizeMatchIfNeeded(p1Tricks > p2Tricks ? 'p1' : 'p2', p1Tricks, p2Tricks, false);
      }
      return;
    }
    const nextC1 = shoe[0];
    const nextC2 = shoe[1];
    setShoe((prev) => prev.slice(2));
    setP1Card(nextC1);
    setP2Card(nextC2);
    setP1Action({ type: 'none' });
    setHasCheatedThisHand({ p1: false, p2: false });
    setSleightBannerMsg(null);
    setHandNumber((h) => h + 1);
    setLastHandWinner(null);
    setLockedFlags({ p1: false, p2: false });
    setWarOutcome(null);
    setPokerSurgeOutcome(null);
    setHandHeadline('');
    setHandEvents([]);
    if (liveAmbientMode === 'arcade' && !burnedRoomPermanentLock) {
      setMana(liveMaxMana);
    }
    setPhase('MANIPULATE_P1');
    soundEngine.playCardSnap();
    emitBurst('deal', 'center');
  };

  const handleHatTossDone = (payload: HatTossCompletePayload) => {
    setHatTossSummary(payload);
    finalizeMatchIfNeeded(payload.winner, p1Tricks, p2Tricks, true);
  };

  const handleQuickReplay = () => {
    clearSleightTimers();
    clearEmoteTimers();
    clearAiChatTimers();
    setAiChatBubble(null);
    aiChatLastSpokenAtRef.current = 0;
    aiChatLastLineRef.current = null;
    const fresh = createStandard52Deck();
    setShoe(fresh.slice(2));
    setP1Card(fresh[0]);
    setP2Card(fresh[1]);
    setHandNumber(1);
    setP1Tricks(0);
    setP2Tricks(0);
    setLiveAmbientMode(ambientMode);
    setLiveMaxMana(customMaxMana);
    setPendingPoolInput(customMaxMana);
    setLiveDisplayMode(ambientDisplayMode);
    setMana(customMaxMana);
    prevManaRef.current = customMaxMana;
    setBurnedRoomPermanentLock(false);
    setHasUsedSenseThisMatch(false);
    setHasPermanentSense(false);
    setShowSenseModal(false);
    setSenseReadingBanner(null);
    setShowAtmosphereModal(false);
    setChaos(0);
    setP1Action({ type: 'none' });
    setPhase('MANIPULATE_P1');
    setBurnWeatherModalActor(null);
    setActiveBurnWeather(null);
    setBurnWeatherEnabled(true);
    setSleightAttempts({ p1: 0, p2: 0 });
    setSleightStrikes({ p1: 0, p2: 0 });
    setHasCheatedThisHand({ p1: false, p2: false });
    setSleightBannerMsg(null);
    setSleightRollAnim(null);
    setCaughtCheatingBy(null);
    setCaughtCheatingReason(null);
    setHandHeadline('');
    setHandEvents([]);
    setLastHandWinner(null);
    setLockedFlags({ p1: false, p2: false });
    setWarOutcome(null);
    setPokerSurgeOutcome(null);
    setPendingHatToss(false);
    setMatchWinner(null);
    setHatTossSummary(null);
    reportedFinishRef.current = false;
    emitBurst('deal', 'center');
    triggerAiChat('match_start', { force: true, delayMs: 650 });
  };

  const activeManipulator: 'p1' | 'p2' = phase === 'MANIPULATE_P2' ? 'p2' : 'p1';
  const manaDepleted = mana <= 0;
  const isRealitySnapActive = chaos >= 80;
  const isPokerSurgeArmed = chaos >= 50;
  const handsRemaining = Math.floor(shoe.length / 2);
  const currentActorAttempts = sleightAttempts[activeManipulator];
  const currentActorStrikes = sleightStrikes[activeManipulator];
  const currentActorDc = getSleightOfHandDc(currentActorAttempts);
  const activeDeckDef = getOriginalDeckById(activeDeckId);
  const activeArenaDef = ARENA_THEMES.find((a) => a.id === activeArena) || ARENA_THEMES[0];
  const effectiveBackTheme: CardBackId =
    activeDeckId === 'brakebills_parlor' ? cardBackTheme : activeDeckDef.defaultBack;
  const originalMaterialTier: TableMaterialTier =
    mana <= 0 && chaos >= 75
      ? 'charred_driftwood'
      : chaos >= 75
      ? 'ash_driftwood'
      : chaos >= 40
      ? 'weathered_walnut'
      : 'mahogany';
  const discardPileCount = Math.max(
    0,
    52 - shoe.length - (p1Card ? 1 : 0) - (p2Card ? 1 : 0)
  );

  // Remaining mana shown to P2 in Pass & Play before resolution
  const p1ReservedMana = useMemo(() => {
    if (phase !== 'MANIPULATE_P2') return 0;
    if (p1Action.type === 'nudge') return ORIGINAL_SPELL_COSTS.nudge;
    if (p1Action.type === 'cloud_swap') return ORIGINAL_SPELL_COSTS.cloud_swap;
    if (p1Action.type === 'probability_lock') return ORIGINAL_SPELL_COSTS.probability_lock;
    if (p1Action.type === 'burn_room') return mana;
    return 0;
  }, [phase, p1Action, mana]);

  const effectiveManaForActor = Math.max(0, mana - p1ReservedMana);
  const actorManaDepleted = effectiveManaForActor <= 0;
  const effectiveShoeForActor =
    phase === 'MANIPULATE_P2' && p1Action.type === 'cloud_swap' ? shoe.slice(2) : shoe;

  const currentTournamentMeta = tournamentEnabled
    ? ORIGINAL_TOURNAMENT_ROSTER.find((r) => r.stage === tournamentStage)
    : undefined;

  const isRevealVisible =
    phase === 'HAND_RESULT' || phase === 'POKER_SURGE' || phase === 'MATCH_OVER';

  // Visibility of each hand card
  const showP1Face =
    isRevealVisible || phase === 'MANIPULATE_P1';
  const showP2Face =
    isRevealVisible || phase === 'MANIPULATE_P2';

  const originalTierMeta = useMemo(
    () => getOriginalAmbientTierMeta(mana, liveMaxMana),
    [mana, liveMaxMana]
  );
  const canShowExactMana = liveDisplayMode === 'exact' || hasPermanentSense;
  const canCastSenseNow =
    liveDisplayMode === 'atmospheric' &&
    !hasPermanentSense &&
    !hasUsedSenseThisMatch &&
    !manaDepleted &&
    mana >= ORIGINAL_SENSE_COST &&
    (phase === 'MANIPULATE_P1' || phase === 'MANIPULATE_P2' || phase === 'HAND_RESULT');
  const activeWeatherOption =
    ORIGINAL_WEATHER_OPTIONS.find((w) => w.id === weatherChoice) || ORIGINAL_WEATHER_OPTIONS[0];

  const prefersReducedMotion = prefersReducedMotionMedia();
  const incomingP1Emote = [...activeEmotes].reverse().find((e) => e.sender === 'opponent');
  const incomingP2Emote = [...activeEmotes].reverse().find((e) => e.sender === 'player');
  const activeEmoteCooldown = emoteCooldownByPlayer[activeEmoteActorId];
  const activeEchoTargetEmoteId = echoHintByPlayer[activeEmoteActorId];

  return (
    <div className="relative z-10 w-full flex-1 min-h-0 flex flex-col justify-between gap-2">
      {/* Top Original Mode HUD Row: Shared Ambient Mana + Chaos Gauge + Tricks & Shoe */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 shrink-0">
        {/* Match & Tricks Scoreboard */}
        <div className="relative z-30 lg:col-span-4 px-3 py-2 rounded-xl bg-black/65 border border-amber-800/60 backdrop-blur-md flex flex-col justify-between gap-1">
          <EmoteTravelLayer
            activeEmotes={activeEmotes}
            prefersReducedMotion={prefersReducedMotion}
          />
          <div className="flex items-center justify-between gap-1.5 text-[10px] font-cinzel uppercase tracking-wider text-amber-400/90">
            <span className="flex items-center gap-1.5 font-bold truncate min-w-0">
              <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">
                {tournamentEnabled && currentTournamentMeta
                  ? isFr
                    ? `Tournoi · Match ${tournamentStage}/3`
                    : `Tournament · Match ${tournamentStage}/3`
                  : isFr
                  ? 'Mode Original'
                  : 'Original Mode'}
              </span>
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowAtmosphereModal(true)}
                className="text-sky-300/95 hover:text-sky-100 underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                title={isFr ? 'Météo & Magie Ambiante' : 'In-Game Weather & Ambient Magic'}
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>{isFr ? 'Atmosphère' : 'Atmosphere'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowArenaPicker(true)}
                className="text-amber-200/90 hover:text-amber-100 underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <MapIcon className="w-3 h-3" />
                <span>{isFr ? 'Arènes' : 'Arenas'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDeckPicker(true)}
                className="text-cyan-300/90 hover:text-cyan-100 underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Layers className="w-3 h-3" />
                <span>{isFr ? 'Paquets' : 'Decks'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenRules}
                className="text-amber-300/80 hover:text-amber-100 underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3 h-3" />
                <span>{isFr ? 'Règles' : 'Rules'}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="relative flex items-baseline gap-1.5 min-w-0">
              <EmotePortraitEffect
                incomingEmote={incomingP1Emote}
                align="left"
                senderName={player2Name}
                isFr={isFr}
                prefersReducedMotion={prefersReducedMotion}
              />
              <span className="text-xs font-cinzel font-bold text-amber-100 truncate">
                {player1Name}
              </span>
              <span className="text-lg font-mono-numbers font-black text-emerald-300">
                {p1Tricks}
              </span>
              <span className="text-[10px] text-amber-400/70">
                {isFr ? 'levées' : 'tricks'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="text-[11px] font-mono-numbers text-amber-300/85 px-2 py-0.5 rounded bg-amber-950/60 border border-amber-800/50 whitespace-nowrap">
                {isFr ? `Main ${Math.min(26, handNumber)}/26` : `Hand ${Math.min(26, handNumber)}/26`}
              </div>
              <div ref={emoteAnchorRef} className="inline-flex">
                <button
                  type="button"
                  onClick={() => setShowEmotePicker((prev) => !prev)}
                  className="relative px-1.5 py-0.5 rounded border border-fuchsia-500/45 bg-fuchsia-950/45 hover:bg-fuchsia-900/55 text-fuchsia-200 text-[10px] font-cinzel font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
                  title={
                    isFr
                      ? 'Gestes magiques (raccourcis F1–F4)'
                      : 'Magical Emotes (F1–F4 quick keys)'
                  }
                  aria-label={isFr ? 'Gestes magiques (F1–F4)' : 'Magical Emotes (F1–F4)'}
                >
                  <Sparkles className="w-3 h-3 text-fuchsia-300" />
                  <span className="hidden sm:inline">{isFr ? 'Émotes' : 'Emotes'}</span>
                  {activeEchoTargetEmoteId && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse"
                    />
                  )}
                </button>
              </div>
            </div>

            <div className="relative flex items-baseline gap-1.5 min-w-0 justify-end">
              <EmotePortraitEffect
                incomingEmote={incomingP2Emote}
                align="right"
                senderName={player1Name}
                isFr={isFr}
                prefersReducedMotion={prefersReducedMotion}
              />
              <span className="text-[10px] text-amber-400/70">
                {isFr ? 'levées' : 'tricks'}
              </span>
              <span className="text-lg font-mono-numbers font-black text-sky-300">
                {p2Tricks}
              </span>
              <span className="text-xs font-cinzel font-bold text-amber-100 truncate">
                {player2Name}
              </span>
            </div>
          </div>

          <EmotePickerPopover
            isOpen={showEmotePicker}
            isFr={isFr}
            isCooldownActive={activeEmoteCooldown}
            onSelectEmote={(emoteId) => handleSendOriginalEmote(emoteId)}
            onClose={() => setShowEmotePicker(false)}
            anchorRef={emoteAnchorRef}
            align="left"
            echoTargetEmoteId={activeEchoTargetEmoteId}
          />
        </div>

        {/* Shared Ambient Magic Pool — Brakebills Tiers / Sense Resonance / Particle-Only / Customizable Pool */}
        {hideAmbientBar ? (
          <div
            className={`lg:col-span-4 px-3 py-2 rounded-xl border backdrop-blur-md flex flex-col justify-between gap-1 transition-all duration-500 ${
              manaDepleted
                ? 'bg-slate-950/85 border-slate-500/70'
                : 'bg-black/65 border-amber-800/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[10px] font-cinzel uppercase tracking-wider">
              <span className="flex items-center gap-1.5 font-bold text-amber-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{isFr ? 'Ambiance : Particules Seules' : 'Ambient Magic: Particle-Only'}</span>
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {canCastSenseNow && (
                  <button
                    type="button"
                    onClick={() => setShowSenseModal(true)}
                    className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/60 hover:bg-amber-900/80 text-amber-200 text-[10px] font-cinzel font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    title={isFr ? 'Sonder la salle (1M · DD 6)' : 'Sense Room (1M · DC 6 · Key R)'}
                  >
                    <Eye className="w-2.5 h-2.5" />
                    <span>{isFr ? 'Sonder' : 'Sense'} (R)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAtmosphereModal(true)}
                  className="p-1 rounded border border-amber-800/60 bg-black/50 hover:border-amber-500 text-amber-300 cursor-pointer"
                  title={isFr ? 'Personnaliser Magie & Météo' : 'Customize Ambient Magic & Weather'}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                </button>
              </div>
            </div>
            <p className="text-[10px] text-amber-300/75 leading-snug">
              {manaDepleted
                ? isFr
                  ? 'Braises éteintes · Magie épuisée — Jeu Honnête actif.'
                  : 'Embers extinguished · Ambient Magic Depleted — Honest Game active.'
                : senseReadingBanner ||
                  (isFr
                    ? 'Observez les braises flottantes et la lueur de la table pour juger l’énergie.'
                    : 'Watch table embers & ambient lighting to judge room energy.')}
            </p>
          </div>
        ) : (
          <div
            className={`lg:col-span-4 px-3 py-2 rounded-xl border backdrop-blur-md flex flex-col justify-between gap-1 transition-all duration-500 ${
              manaDepleted
                ? 'bg-slate-950/85 border-slate-500/70'
                : meterPulse === 'gain'
                ? 'bg-emerald-950/75 border-emerald-400/70 ring-2 ring-emerald-400/50'
                : meterPulse === 'loss'
                ? 'bg-rose-950/70 border-rose-500/65 ring-2 ring-rose-500/45'
                : 'bg-black/65 border-sky-700/60'
            }`}
          >
            <div className="flex items-center justify-between gap-1.5 text-[10px] font-cinzel uppercase tracking-wider">
              <span className="flex items-center gap-1.5 font-bold text-sky-300 min-w-0">
                <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="truncate">
                  {isFr ? 'Magie Ambiante' : 'Shared Ambient Magic'}
                </span>
              </span>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className={`font-mono-numbers font-black text-xs ${originalTierMeta.colorClass}`}>
                  {canShowExactMana
                    ? `${mana}/${liveMaxMana}M${hasPermanentSense ? (isFr ? ' · Vue' : ' · Attuned') : ''}`
                    : `${isFr ? originalTierMeta.labelFr : originalTierMeta.labelEn} (${originalTierMeta.pct}%)`}
                </span>
                {canCastSenseNow && (
                  <button
                    type="button"
                    onClick={() => setShowSenseModal(true)}
                    className="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-500/60 hover:bg-amber-900/80 text-amber-200 text-[9px] font-cinzel font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    title={isFr ? 'Sonder la salle (1 Mana · DD 6 · Touche R)' : 'Sense Room (1 Mana · DC 6 · Key R)'}
                  >
                    <Eye className="w-2.5 h-2.5 shrink-0" />
                    <span>{isFr ? 'Sonder' : 'Sense'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowAtmosphereModal(true)}
                  className="p-1 rounded border border-sky-800/60 bg-black/45 hover:border-sky-400 text-sky-300 cursor-pointer"
                  title={isFr ? 'Personnaliser Magie & Météo' : 'Customize Ambient Magic & Weather'}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="relative w-full h-2.5 rounded-full bg-black/80 border border-sky-900/60 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 bg-gradient-to-r ${originalTierMeta.barGradient}`}
                style={{ width: `${Math.max(0, Math.min(100, originalTierMeta.pct))}%` }}
              />
              {/* 40% & 60% Brakebills tier threshold markers */}
              <div className="absolute top-0 bottom-0 left-[40%] w-0.5 bg-amber-200/65" />
              <div className="absolute top-0 bottom-0 left-[60%] w-0.5 bg-emerald-200/75" />
            </div>

            {manaDepleted ? (
              <div className="flex items-center justify-between gap-1.5 text-[10px] font-cinzel font-bold text-amber-300">
                <span className="flex items-center gap-1 truncate">
                  <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="truncate">
                    {isFr
                      ? burnedRoomPermanentLock
                        ? 'Salle Brûlée — Jeu Honnête'
                        : 'Magie Épuisée — Jeu Honnête'
                      : burnedRoomPermanentLock
                      ? 'Room Burned — Honest Game'
                      : 'Ambient Depleted — Honest Game'}
                  </span>
                </span>
                <span className="font-mono-numbers text-slate-300/80 shrink-0">0/{liveMaxMana}M</span>
              </div>
            ) : (
              <div className="text-[10px] text-sky-200/80 flex items-center justify-between gap-2">
                <span className="truncate">
                  {senseReadingBanner ||
                    (liveAmbientMode === 'arcade'
                      ? isFr
                        ? `Arcade · Recharge ${liveMaxMana}M / main`
                        : `Arcade · Refills ${liveMaxMana}M/hand`
                      : isFr
                      ? 'Déchaînée · Zéro régénération'
                      : 'Unleashed · Shared pool')}
                </span>
                <span className="font-mono-numbers shrink-0">
                  {isFr ? '0 · Faible · Correct · Max' : '0 · Weak · Fine · Max'}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Chaos / Improbability Gauge */}
        <div
          className={`lg:col-span-4 px-3 py-2 rounded-xl border backdrop-blur-md flex flex-col justify-between gap-1 transition-colors ${
            chaos >= 80
              ? 'bg-purple-950/80 border-purple-400/80 shadow-[0_0_20px_rgba(168,85,247,0.3)]'
              : chaos >= 50
              ? 'bg-amber-950/75 border-amber-500/70'
              : 'bg-black/65 border-amber-800/60'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-[10px] font-cinzel uppercase tracking-wider">
            <span className="flex items-center gap-1.5 font-bold text-purple-300">
              <Zap className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span>{isFr ? 'Jauge de Chaos / Improbabilité' : 'Chaos / Improbability Gauge'}</span>
            </span>
            <span className="font-mono-numbers font-black text-xs text-purple-200">{chaos}%</span>
          </div>

          <div className="relative w-full h-2.5 rounded-full bg-black/80 border border-purple-900/60 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                chaos >= 80
                  ? 'bg-gradient-to-r from-purple-500 via-fuchsia-500 to-rose-500'
                  : chaos >= 50
                  ? 'bg-gradient-to-r from-amber-500 to-purple-500'
                  : 'bg-gradient-to-r from-indigo-500 to-purple-400'
              }`}
              style={{ width: `${Math.min(100, chaos)}%` }}
            />
            {/* Threshold tick marks at 50% & 80% */}
            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-amber-200/80" />
            <div className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-rose-200/90" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-cinzel">
            <span className={isPokerSurgeArmed ? 'text-amber-300 font-bold' : 'text-amber-400/60'}>
              50% {isFr ? 'Poker' : 'Poker Surge'}
            </span>
            <span
              className={
                isRealitySnapActive
                  ? 'text-cyan-300 font-bold flex items-center gap-0.5'
                  : 'text-purple-300/60'
              }
            >
              <ArrowUpDown className="w-2.5 h-2.5" />
              80% {isFr ? '2 > As' : 'Reality Snap'}
            </span>
            <span className={chaos >= 90 ? 'text-rose-300 font-bold' : 'text-rose-300/60'}>
              100% {isFr ? 'Retour (-2)' : 'Backlash'}
            </span>
          </div>
        </div>
      </div>

      {/* Center Duel Felt Tabletop: Themed by Selected Arena + Dynamic Arcane Table Material */}
      <div
        ref={tableRef}
        className={`relative flex-1 min-h-[360px] rounded-2xl md:rounded-3xl bg-[#120b07] shadow-2xl p-3 sm:p-4 flex flex-col justify-between gap-2.5 overflow-hidden border transition-all duration-700 ${
          activeArena === 'welters_arena'
            ? 'border-sky-500/70 shadow-[0_15px_45px_rgba(14,165,233,0.22)]'
            : activeArena === 'fillory_clearing'
            ? 'border-emerald-600/75 shadow-[0_15px_45px_rgba(16,185,129,0.2)]'
            : activeArena === 'dean_foggs_office'
            ? 'border-amber-600/75 shadow-[0_15px_45px_rgba(217,119,6,0.25)]'
            : activeArena === 'neitherlands_plaza'
            ? 'border-indigo-500/70 shadow-[0_15px_45px_rgba(99,102,241,0.24)]'
            : activeArena === 'castle_whitespire'
            ? 'border-rose-400/70 shadow-[0_15px_45px_rgba(244,63,94,0.22)]'
            : activeArena === 'order_library'
            ? 'border-yellow-500/75 shadow-[0_15px_45px_rgba(234,179,8,0.22)]'
            : 'border-amber-800/70'
        }`}
      >
        <TableSurfaceMaterial
          arena={activeArena}
          materialTier={originalMaterialTier}
          isSurging={isRealitySnapActive}
          tableBgUrl={tableBgUrl}
          containerRef={tableRef}
        />

        <TableDecayOverlay
          currentRound={Math.min(4, 1 + Math.floor((handNumber - 1) / 4))}
          ambientMagic={mana}
          maxAmbient={liveMaxMana}
          isSurging={isRealitySnapActive || chaos >= 50}
          arena={activeArena}
          matchArcaneStrain={Math.round(chaos / 10) + Math.max(0, liveMaxMana - mana)}
          totalMagicConsumed={Math.max(0, liveMaxMana - mana) * 35}
          chaosPercent={chaos}
          matchSeed={matchSeed}
        />

        <FloatingDustMotesLayer
          arena={activeArena}
          ambientMagic={mana}
          maxAmbient={liveMaxMana}
          isSurging={isRealitySnapActive || chaos >= 50}
          containerRef={tableRef}
        />

        <TableParticleOverlay
          ambientMagic={mana}
          maxAmbient={liveMaxMana}
          isSurging={isRealitySnapActive || chaos >= 50}
          arena={activeArena}
          burstEvent={tableBurstEvent}
          particleOnlyMode={hideAmbientBar}
        />

        <ArenaWeatherOverlay
          arena={activeArena}
          weatherChoice={activeBurnWeather ? 'auto' : weatherChoice}
          overrideWeather={activeBurnWeather}
          ambientMagic={mana}
          maxAmbient={liveMaxMana}
          isSurging={
            isRealitySnapActive ||
            chaos >= 50 ||
            Boolean(activeBurnWeather && burnWeatherEnabled)
          }
          arcaneStrainIntensity={originalArcaneStrainIntensity}
          enabled={activeBurnWeather ? burnWeatherEnabled : arenaWeatherEnabled}
        />

        <TableHarmonicResonanceOverlay resonance={activeHarmonicResonance} />

        <OriginalAiChatBubble
          bubble={isAI ? aiChatBubble : null}
          speakerName={player2Name}
          onDismiss={() => setAiChatBubble(null)}
        />

        {/* Arena-specific Architectural Overlay */}
        {activeArena === 'welters_arena' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(56,189,248,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.2) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
            }}
          />
        )}
        {activeArena === 'fillory_clearing' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, rgba(163, 230, 53, 0.16), transparent 40%), radial-gradient(circle at 80% 18%, rgba(251, 191, 36, 0.16), transparent 36%)',
            }}
          />
        )}
        {activeArena === 'dean_foggs_office' && (
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-20">
            <div className="w-[340px] h-[340px] rounded-full border border-amber-400/50" />
            <div className="absolute w-[250px] h-[250px] rounded-full border border-dashed border-amber-300/40" />
          </div>
        )}
        {activeArena === 'neitherlands_plaza' && (
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-25">
            <div className="w-[380px] h-[380px] rounded-full border border-cyan-300/40" />
            <div className="absolute w-[280px] h-[280px] rounded-full border border-indigo-300/35" />
            <div className="absolute w-[180px] h-[180px] rounded-full border border-sky-200/30" />
          </div>
        )}
        {activeArena === 'castle_whitespire' && (
          <div aria-hidden="true" className="absolute inset-3 pointer-events-none rounded-2xl border-2 border-amber-300/20 opacity-70" />
        )}
        {activeArena === 'order_library' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(251,191,36,0.14) 0px, rgba(251,191,36,0.14) 1px, transparent 1px, transparent 64px)',
            }}
          />
        )}

        {/* TOP SEAT: AI / OPPONENT ZONE */}
        <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-8">
          {/* AI / Opponent Won Tricks Deck Pile */}
          <div className="hidden sm:flex flex-col items-center gap-1 min-w-[78px]">
            {p2Tricks > 0 ? (
              <div className="relative">
                {p2Tricks >= 3 && (
                  <div className="absolute -top-1 -left-1 w-full h-full rounded-xl bg-black/60 border border-sky-500/35" />
                )}
                {p2Tricks >= 2 && (
                  <div className="absolute -top-0.5 -left-0.5 w-full h-full rounded-xl bg-black/50 border border-sky-400/40" />
                )}
                <OriginalPlayingCard
                  faceUp={false}
                  cardBackTheme={effectiveBackTheme}
                  deckStyle={activeDeckId}
                  size="xs"
                />
              </div>
            ) : (
              <div className="w-12 h-[68px] rounded-xl border border-dashed border-amber-900/50 bg-black/25 flex items-center justify-center text-[10px] font-mono-numbers text-amber-500/50">
                0
              </div>
            )}
            <span className="text-[10px] font-mono-numbers text-sky-300/85">
              {isFr ? `Plis : ${p2Tricks}` : `Won: ${p2Tricks}`}
            </span>
          </div>

          {/* AI / Opponent Active Duel Card */}
          <div className="flex flex-col items-center gap-1">
            <div className="text-xs font-cinzel font-bold text-sky-200 flex items-center gap-1.5">
              <span>{player2Name}</span>
              <span className="text-[10px] font-sans font-normal text-sky-300/75">
                · {isAI ? (isFr ? 'IA' : 'AI') : isFr ? 'Adversaire' : 'Opponent'} · {p2Tricks}{' '}
                {isFr ? 'plis' : 'tricks'}
              </span>
              {lockedFlags.p2 && (
                <span className="text-[10px] text-sky-300 flex items-center gap-0.5">
                  <Shield className="w-3 h-3" /> {isFr ? 'Verrouillé' : 'Locked'}
                </span>
              )}
            </div>
            <OriginalPlayingCard
              card={p2Card}
              faceUp={showP2Face}
              cardBackTheme={effectiveBackTheme}
              deckStyle={activeDeckId}
              size="md"
              arcaneHoverGlow={showP2Face}
              ambientMagicRatio={mana / Math.max(1, liveMaxMana)}
              isInvertedChaos={isRealitySnapActive && showP2Face}
              highlight={
                lastHandWinner === 'p2'
                  ? 'win'
                  : lastHandWinner === 'p1'
                  ? 'loss'
                  : warOutcome
                  ? 'war'
                  : 'none'
              }
            />
          </div>

          {/* Active Deck Label Column (balances layout cleanly on desktop) */}
          <div className="hidden sm:flex flex-col items-center gap-1 min-w-[78px]">
            <button
              type="button"
              onClick={() => setShowDeckPicker(true)}
              className="px-2.5 py-1.5 rounded-xl border border-amber-800/60 bg-black/45 hover:border-amber-400/70 text-center transition-colors cursor-pointer whitespace-nowrap"
              title={isFr ? 'Changer de paquet (52 cartes)' : 'Switch 52-card deck'}
            >
              <div className="text-[9px] font-cinzel uppercase tracking-wider text-amber-400/80">
                {isFr ? 'Paquet Actif' : 'Active Deck'}
              </div>
              <div className="text-[11px] font-cinzel font-bold text-amber-100 max-w-[110px] truncate">
                {isFr ? activeDeckDef.nameFr : activeDeckDef.name}
              </div>
            </button>
          </div>
        </div>

        {/* CENTER BATTLEFELT: Chaos / Honest Game + Central 52-Card Shoe Deck + War Pot / Discard Pile */}
        <div className="relative z-10 flex flex-col items-center justify-center gap-2 my-auto">
          {/* Active Global Chaos Modifier & Honest Game Sleight of Hand Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2 w-full">
            {isRealitySnapActive && (
              <div className="px-3 py-1 rounded-lg bg-purple-950/90 border border-purple-400/80 text-purple-100 text-[11px] font-cinzel font-bold flex items-center gap-1.5 shadow-lg">
                <ArrowUpDown className="w-3.5 h-3.5 text-cyan-300" />
                <span>
                  {isFr
                    ? 'RUPTURE DE RÉALITÉ (80%+) : Les rangs sont inversés (2 bat l’As) !'
                    : 'REALITY SNAP ACTIVE (80%+ Chaos): Ranks Inverted — 2 Beats Ace!'}
                </span>
              </div>
            )}
            {!isRealitySnapActive && isPokerSurgeArmed && (
              <div className="px-3 py-1 rounded-lg bg-amber-950/85 border border-amber-500/70 text-amber-200 text-[11px] font-cinzel font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {isFr
                    ? 'Chaos 50%+ : Toute égalité déclenche un Déferlement Poker (5 cartes · +5 levées)'
                    : '50%+ Chaos: Tied ranks trigger a 5-Card Poker Hand Surge (+5 Tricks)'}
                </span>
              </div>
            )}
            {manaDepleted && (
              <div className="flex flex-col items-center gap-1.5 w-full">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <div className="px-3 py-1 rounded-lg bg-slate-900/95 border border-amber-500/60 text-amber-200 text-[11px] font-cinzel font-bold flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {isFr
                        ? 'MAGIE AMBIANTE ÉPUISÉE — JEU HONNÊTE (Sorts Verrouillés)'
                        : 'AMBIENT MAGIC DEPLETED — HONEST GAME (All Spells Locked)'}
                    </span>
                  </div>

                  {activeBurnWeather && (
                    <button
                      type="button"
                      onClick={() => setBurnWeatherEnabled((prev) => !prev)}
                      className={`px-3 py-1 rounded-lg border text-[11px] font-cinzel font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                        burnWeatherEnabled
                          ? activeBurnWeather === 'fire'
                            ? 'bg-orange-950/90 border-orange-400/80 text-orange-200 hover:bg-orange-900/90'
                            : activeBurnWeather === 'lightning'
                            ? 'bg-indigo-950/90 border-sky-400/80 text-sky-200 hover:bg-indigo-900/90'
                            : activeBurnWeather === 'snow'
                            ? 'bg-sky-950/90 border-cyan-300/80 text-cyan-100 hover:bg-sky-900/90'
                            : 'bg-cyan-950/90 border-cyan-400/80 text-cyan-200 hover:bg-cyan-900/90'
                          : 'bg-black/75 border-slate-600/80 text-slate-300 hover:border-amber-500/70'
                      }`}
                      title={
                        burnWeatherEnabled
                          ? isFr
                            ? 'Météo Brûler la Salle (remplace la météo normale) · Cliquer pour couper'
                            : 'Burn Room Weather (replaces room weather) · Click to turn off'
                          : isFr
                          ? 'Réactiver la météo Brûler la Salle'
                          : 'Turn Burn Room weather back on'
                      }
                    >
                      {burnWeatherEnabled ? (
                        renderBurnWeatherIcon(activeBurnWeather, 'w-3.5 h-3.5 shrink-0')
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      )}
                      <span>
                        {burnWeatherEnabled
                          ? isFr
                            ? `Météo Brûlée : ${getBurnWeatherLabel(activeBurnWeather, true)} · Couper`
                            : `Burn Weather: ${getBurnWeatherLabel(activeBurnWeather, false)} · Off`
                          : isFr
                          ? `${getBurnWeatherLabel(activeBurnWeather, true)} coupée · Activer`
                          : `${getBurnWeatherLabel(activeBurnWeather, false)} Off · Turn On`}
                      </span>
                    </button>
                  )}
                </div>

                {(phase === 'MANIPULATE_P1' || phase === 'MANIPULATE_P2') && (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={hasCheatedThisHand[activeManipulator] || Boolean(sleightRollAnim)}
                      onClick={() => handleTriggerPlayerSleight(activeManipulator)}
                      className="px-3.5 py-1.5 rounded-xl border border-amber-400/75 bg-gradient-to-r from-amber-950/90 to-slate-900/95 hover:from-amber-900/90 hover:to-slate-800/95 disabled:opacity-45 disabled:cursor-not-allowed text-amber-100 text-[11px] font-cinzel font-bold flex items-center gap-1.5 shadow-md transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Dices className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <span>
                        {isFr
                          ? `Escamotage (d20 · DD ${currentActorDc})`
                          : `Sleight of Hand (d20 · DC ${currentActorDc})`}
                      </span>
                    </button>
                    <span className="text-[11px] font-mono-numbers text-amber-200/90">
                      {isFr
                        ? `Attrapés : ${currentActorStrikes}/${MAX_SLEIGHT_STRIKES} (1 Nat = Défaite)`
                        : `Strikes: ${currentActorStrikes}/${MAX_SLEIGHT_STRIKES} (Nat 1 = Forfeit)`}
                    </span>
                  </div>
                )}

                {sleightBannerMsg && (
                  <div
                    className={`px-3 py-1 rounded-lg border text-[11px] font-cinzel font-semibold flex items-center gap-1.5 ${
                      sleightBannerMsg.tone === 'warning'
                        ? 'bg-rose-950/85 border-rose-500/70 text-rose-200'
                        : 'bg-emerald-950/85 border-emerald-500/60 text-emerald-200'
                    }`}
                  >
                    {sleightBannerMsg.tone === 'warning' ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                    <span>{sleightBannerMsg.text}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Central Deck Row: 52-Card Shoe Stack + War Pot OR Discard Deck Pile */}
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8 py-1">
            {/* Central 52-Card Shoe Deck */}
            {(() => {
              const isLowShoe = shoe.length > 0 && shoe.length <= 3;
              return (
                <div className="flex flex-col items-center gap-1">
                  {shoe.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setShowDeckPicker(true)}
                      className={`relative group cursor-pointer focus:outline-none rounded-xl ${
                        isLowShoe ? 'animate-low-deck-pulse ring-2 ring-rose-500/80 shadow-[0_0_24px_rgba(244,63,94,0.55)]' : ''
                      }`}
                      title={
                        isLowShoe
                          ? isFr
                            ? `Plus que ${shoe.length} carte(s) dans le sabot — fin de match imminente`
                            : `${shoe.length} card(s) left in the shoe — match nearing its end`
                          : isFr
                          ? 'Cliquer pour choisir un paquet Original'
                          : 'Click to switch Original Deck'
                      }
                    >
                      {isLowShoe && (
                        <div
                          aria-hidden="true"
                          className="animate-low-deck-aura absolute -inset-1.5 rounded-2xl border-2 border-rose-400/85 bg-rose-500/15 pointer-events-none"
                        />
                      )}
                      {shoe.length >= 20 && (
                        <div className="absolute -top-1.5 -left-1.5 w-full h-full rounded-xl bg-black/70 border border-amber-700/45" />
                      )}
                      {shoe.length >= 6 && (
                        <div className="absolute -top-0.5 -left-0.5 w-full h-full rounded-xl bg-black/60 border border-amber-600/50" />
                      )}
                      <OriginalPlayingCard
                        faceUp={false}
                        cardBackTheme={effectiveBackTheme}
                        deckStyle={activeDeckId}
                        size="sm"
                        className="group-hover:-translate-y-1 transition-transform"
                      />
                      {isLowShoe && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 rounded-xl bg-gradient-to-t from-rose-600/35 via-transparent to-amber-400/15 ring-1 ring-inset ring-rose-300/75 pointer-events-none"
                        />
                      )}
                    </button>
                  ) : (
                    <div className="w-16 h-[92px] sm:w-[74px] sm:h-[106px] rounded-xl border-2 border-dashed border-amber-800/60 bg-black/35 flex items-center justify-center text-[10px] font-cinzel text-amber-400/70 text-center px-1">
                      {isFr ? 'Sabot Vide' : 'Shoe Empty'}
                    </div>
                  )}
                  <span
                    className={`text-[10px] font-mono-numbers tabular-nums transition-colors ${
                      isLowShoe ? 'text-rose-300 font-bold' : 'text-amber-300/90'
                    }`}
                  >
                    {isFr
                      ? `Sabot : ${shoe.length}/52 · ${handsRemaining} mains`
                      : `Shoe: ${shoe.length}/52 · ${handsRemaining} hands`}
                  </span>
                  {isLowShoe && (
                    <span
                      aria-live="polite"
                      className="inline-flex items-center gap-1 text-[9px] font-cinzel font-semibold text-rose-300 tracking-wide whitespace-nowrap"
                    >
                      <AlertTriangle className="w-2.5 h-2.5 text-rose-400 shrink-0" aria-hidden="true" />
                      <span>{isFr ? 'Sabot Bas · Fin Proche' : 'Low Deck · Final Hands'}</span>
                    </span>
                  )}
                </div>
              );
            })()}

            {/* War Pot OR Played / Burned Discard Deck Pile */}
            {warOutcome ? (
              <div className="p-2.5 rounded-xl bg-amber-950/75 border border-amber-400/75 shadow-xl space-y-1.5 text-center">
                <div className="text-[10px] font-cinzel font-black uppercase tracking-wider text-amber-300">
                  {isFr ? 'Pot de Guerre · Double Levées' : 'War Pot · Double Tricks (+2)'}
                </div>
                <div className="flex items-center justify-center gap-2">
                  <OriginalPlayingCard
                    card={warOutcome.p1WarCard}
                    faceUp
                    deckStyle={activeDeckId}
                    cardBackTheme={effectiveBackTheme}
                    size="xs"
                    highlight={warOutcome.winner === 'p1' ? 'win' : 'none'}
                  />
                  {warOutcome.burnedCount > 0 && (
                    <OriginalPlayingCard
                      faceUp={false}
                      cardBackTheme={effectiveBackTheme}
                      deckStyle={activeDeckId}
                      size="xs"
                      badgeText={isFr ? 'Brûlée' : 'Burned'}
                    />
                  )}
                  <OriginalPlayingCard
                    card={warOutcome.p2WarCard}
                    faceUp
                    deckStyle={activeDeckId}
                    cardBackTheme={effectiveBackTheme}
                    size="xs"
                    highlight={warOutcome.winner === 'p2' ? 'win' : 'none'}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1">
                {discardPileCount > 0 ? (
                  <div className="relative opacity-85">
                    {discardPileCount >= 6 && (
                      <div className="absolute top-1 left-1 w-full h-full rounded-xl bg-black/65 border border-amber-900/50 rotate-3" />
                    )}
                    <OriginalPlayingCard
                      faceUp={false}
                      cardBackTheme={effectiveBackTheme}
                      deckStyle={activeDeckId}
                      size="sm"
                      className="-rotate-2"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-[92px] sm:w-[74px] sm:h-[106px] rounded-xl border border-dashed border-amber-900/45 bg-black/25 flex items-center justify-center text-[10px] font-cinzel text-amber-500/50 text-center px-1">
                    {isFr ? 'Défausse' : 'Discard'}
                  </div>
                )}
                <span className="text-[10px] font-mono-numbers text-amber-400/75">
                  {isFr
                    ? `Défausse : ${discardPileCount} cartes`
                    : `Discard Pile: ${discardPileCount}`}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM SEAT: PLAYER ZONE */}
        <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-8">
          {/* Player Won Tricks Deck Pile */}
          <div className="hidden sm:flex flex-col items-center gap-1 min-w-[78px]">
            {p1Tricks > 0 ? (
              <div className="relative">
                {p1Tricks >= 3 && (
                  <div className="absolute -top-1 -left-1 w-full h-full rounded-xl bg-black/60 border border-emerald-500/40" />
                )}
                {p1Tricks >= 2 && (
                  <div className="absolute -top-0.5 -left-0.5 w-full h-full rounded-xl bg-black/50 border border-emerald-400/45" />
                )}
                <OriginalPlayingCard
                  faceUp={false}
                  cardBackTheme={effectiveBackTheme}
                  deckStyle={activeDeckId}
                  size="xs"
                />
              </div>
            ) : (
              <div className="w-12 h-[68px] rounded-xl border border-dashed border-emerald-900/45 bg-black/25 flex items-center justify-center text-[10px] font-mono-numbers text-emerald-500/50">
                0
              </div>
            )}
            <span className="text-[10px] font-mono-numbers text-emerald-300/90">
              {isFr ? `Plis : ${p1Tricks}` : `Won: ${p1Tricks}`}
            </span>
          </div>

          {/* Player Active Duel Card */}
          <div className="flex flex-col items-center gap-1">
            <OriginalPlayingCard
              card={p1Card}
              faceUp={showP1Face}
              cardBackTheme={effectiveBackTheme}
              deckStyle={activeDeckId}
              size="md"
              arcaneHoverGlow
              ambientMagicRatio={mana / Math.max(1, liveMaxMana)}
              isInvertedChaos={isRealitySnapActive && showP1Face}
              highlight={
                lastHandWinner === 'p1'
                  ? 'win'
                  : lastHandWinner === 'p2'
                  ? 'loss'
                  : warOutcome
                  ? 'war'
                  : 'none'
              }
            />
            <div className="text-xs font-cinzel font-bold text-emerald-200 flex items-center gap-1.5">
              <span>{player1Name}</span>
              <span className="text-[10px] font-sans font-normal text-emerald-300/80">
                · {isAI ? (isFr ? 'Vous' : 'You') : isFr ? 'Joueur 1' : 'Player 1'} · {p1Tricks}{' '}
                {isFr ? 'plis' : 'tricks'}
              </span>
              {lockedFlags.p1 && (
                <span className="text-[10px] text-sky-300 flex items-center gap-0.5">
                  <Shield className="w-3 h-3" /> {isFr ? 'Verrouillé' : 'Locked'}
                </span>
              )}
            </div>
          </div>

          {/* Balancing Arena & Deck Switch Buttons on Bottom Right */}
          <div className="hidden sm:flex flex-col items-center gap-1.5 min-w-[92px]">
            <button
              type="button"
              onClick={() => setShowArenaPicker(true)}
              className="px-2.5 py-1 rounded-xl border border-amber-700/60 bg-black/45 hover:border-amber-400/75 text-amber-200 text-[10px] font-cinzel font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap max-w-[125px]"
              title={isFr ? 'Changer d’arène' : 'Change Duel Arena'}
            >
              <span>{activeArenaDef.badgeSigil}</span>
              <span className="truncate">{isFr ? activeArenaDef.nameFr : activeArenaDef.name}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDeckPicker(true)}
              className="px-2.5 py-1.5 rounded-xl border border-cyan-700/60 bg-cyan-950/35 hover:bg-cyan-900/45 text-cyan-200 text-[10px] font-cinzel font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Layers className="w-3 h-3 text-cyan-300 shrink-0" />
              <span>{isFr ? 'Changer Paquet' : 'Change Deck'}</span>
            </button>
          </div>
        </div>

        {/* Poker Hand Surge (50%+ Tie Showdown) Panel */}
        {phase === 'POKER_SURGE' && pokerSurgeOutcome && (
          <div className="relative z-10 p-3 rounded-xl bg-black/80 border border-amber-400/75 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-cinzel font-black text-amber-300 uppercase tracking-wider">
                {handHeadline}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div
                className={`p-2 rounded-lg border ${
                  pokerSurgeOutcome.winner === 'p2'
                    ? 'bg-emerald-950/40 border-emerald-400/70'
                    : 'bg-black/45 border-amber-900/40'
                }`}
              >
                <div className="text-[11px] font-cinzel font-bold text-amber-100 mb-1.5 flex items-center justify-between">
                  <span>{player2Name}</span>
                  <span className="text-sky-300">
                    {isFr
                      ? pokerSurgeOutcome.p2Eval.categoryNameFr
                      : pokerSurgeOutcome.p2Eval.categoryName}
                  </span>
                </div>
                <div className="flex items-center justify-center gap-1 flex-wrap">
                  {pokerSurgeOutcome.p2Cards.map((c) => (
                    <OriginalPlayingCard
                      key={c.id}
                      card={c}
                      deckStyle={activeDeckId}
                      cardBackTheme={effectiveBackTheme}
                      size="xs"
                      arcaneHoverGlow
                      ambientMagicRatio={mana / Math.max(1, liveMaxMana)}
                    />
                  ))}
                </div>
              </div>

              <div
                className={`p-2 rounded-lg border ${
                  pokerSurgeOutcome.winner === 'p1'
                    ? 'bg-emerald-950/40 border-emerald-400/70'
                    : 'bg-black/45 border-amber-900/40'
                }`}
              >
                <div className="text-[11px] font-cinzel font-bold text-amber-100 mb-1.5 flex items-center justify-between">
                  <span>{player1Name}</span>
                  <span className="text-emerald-300">
                    {isFr
                      ? pokerSurgeOutcome.p1Eval.categoryNameFr
                      : pokerSurgeOutcome.p1Eval.categoryName}
                  </span>
                </div>
                <div className="flex items-center justify-center gap-1 flex-wrap">
                  {pokerSurgeOutcome.p1Cards.map((c) => (
                    <OriginalPlayingCard
                      key={c.id}
                      card={c}
                      deckStyle={activeDeckId}
                      cardBackTheme={effectiveBackTheme}
                      size="xs"
                      arcaneHoverGlow
                      ambientMagicRatio={mana / Math.max(1, liveMaxMana)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hand Result / Action Chronicle Strip */}
        {(phase === 'HAND_RESULT' || phase === 'POKER_SURGE') && (
          <div className="relative z-10 p-3 rounded-xl bg-black/75 border border-amber-700/60 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="space-y-1 text-center sm:text-left">
              <div className="text-xs sm:text-sm font-cinzel font-bold text-amber-200">
                {handHeadline}
              </div>
              {handEvents.length > 0 && (
                <ul className="text-[11px] text-amber-300/80 space-y-0.5">
                  {handEvents.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="button"
              onClick={handleDealNextHandOrFinish}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-cinzel font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              {pendingHatToss
                ? isFr
                  ? 'Lancer le Chapeau !'
                  : 'Launch The Hat Toss!'
                : shoe.length < 2
                ? isFr
                  ? 'Voir le Résultat du Match'
                  : 'Finish Match'
                : isFr
                ? 'Main Suivante'
                : 'Deal Next Hand'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Manipulation Spell Controls */}
      {(phase === 'MANIPULATE_P1' || phase === 'MANIPULATE_P2') && (
        <div className="p-3 rounded-2xl bg-[#160e09]/95 border border-amber-800/75 shadow-xl space-y-2.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-cinzel font-bold text-amber-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {activeManipulator === 'p1' ? player1Name : player2Name} ·{' '}
                {isFr
                  ? 'Phase de Manipulation (1 sort max · Priorité : Verrou → Nuée → Impulsion)'
                  : 'Manipulation Phase (Max 1 spell · Priority: Lock → Cloud Swap → Nudge)'}
              </span>
            </span>
            <span className="text-[11px] text-amber-300/80 font-mono-numbers">
              {actorManaDepleted
                ? isFr
                  ? '0 Mana — Jeu Honnête'
                  : '0 Mana — Honest Game'
                : `${effectiveManaForActor} Mana · +${ORIGINAL_CHAOS_STEP}% Chaos`}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {/* Nudge Self +2 */}
            <button
              type="button"
              disabled={actorManaDepleted || effectiveManaForActor < ORIGINAL_SPELL_COSTS.nudge}
              onClick={() =>
                handleCommitSpellAction(activeManipulator, { type: 'nudge', target: 'self' })
              }
              className="px-2.5 py-2 rounded-xl border border-emerald-700/70 bg-emerald-950/45 hover:bg-emerald-900/55 disabled:opacity-40 disabled:cursor-not-allowed text-left transition-all cursor-pointer flex flex-col gap-0.5"
            >
              <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-emerald-200">
                <span className="flex items-center gap-1">
                  <ArrowUp className="w-3 h-3" />
                  <span>{isFr ? 'Impulsion +' : 'Nudge +2'}</span>
                </span>
                <span className="font-mono-numbers text-emerald-300">2M</span>
              </div>
              <span className="text-[10px] text-emerald-200/75 leading-tight">
                {isFr ? 'Votre carte +2 (max As)' : 'Your card +2 (cap Ace)'}
              </span>
            </button>

            {/* Nudge Opponent -2 */}
            <button
              type="button"
              disabled={actorManaDepleted || effectiveManaForActor < ORIGINAL_SPELL_COSTS.nudge}
              onClick={() =>
                handleCommitSpellAction(activeManipulator, { type: 'nudge', target: 'opponent' })
              }
              className="px-2.5 py-2 rounded-xl border border-rose-700/70 bg-rose-950/45 hover:bg-rose-900/55 disabled:opacity-40 disabled:cursor-not-allowed text-left transition-all cursor-pointer flex flex-col gap-0.5"
            >
              <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-rose-200">
                <span className="flex items-center gap-1">
                  <ArrowDown className="w-3 h-3" />
                  <span>{isFr ? 'Impulsion -' : 'Nudge -2'}</span>
                </span>
                <span className="font-mono-numbers text-rose-300">2M</span>
              </div>
              <span className="text-[10px] text-rose-200/75 leading-tight">
                {isFr ? 'Adverse -2 (min 2)' : 'Opponent -2 (floor 2)'}
              </span>
            </button>

            {/* Cloud Swap */}
            <button
              type="button"
              disabled={
                actorManaDepleted ||
                effectiveManaForActor < ORIGINAL_SPELL_COSTS.cloud_swap ||
                effectiveShoeForActor.length < 2
              }
              onClick={() => handleStartCloudSwap(activeManipulator)}
              className="px-2.5 py-2 rounded-xl border border-amber-600/70 bg-amber-950/45 hover:bg-amber-900/55 disabled:opacity-40 disabled:cursor-not-allowed text-left transition-all cursor-pointer flex flex-col gap-0.5"
            >
              <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-amber-200">
                <span className="flex items-center gap-1">
                  <Shuffle className="w-3 h-3" />
                  <span>{isFr ? 'Nuée' : 'Cloud Swap'}</span>
                </span>
                <span className="font-mono-numbers text-amber-300">3M</span>
              </div>
              <span className="text-[10px] text-amber-200/75 leading-tight">
                {isFr ? 'Voir 2 cartes & assigner' : 'Preview 2 & assign'}
              </span>
            </button>

            {/* Probability Lock */}
            <button
              type="button"
              disabled={
                actorManaDepleted || effectiveManaForActor < ORIGINAL_SPELL_COSTS.probability_lock
              }
              onClick={() =>
                handleCommitSpellAction(activeManipulator, { type: 'probability_lock' })
              }
              className="px-2.5 py-2 rounded-xl border border-sky-600/70 bg-sky-950/45 hover:bg-sky-900/55 disabled:opacity-40 disabled:cursor-not-allowed text-left transition-all cursor-pointer flex flex-col gap-0.5"
            >
              <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-sky-200">
                <span className="flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  <span>{isFr ? 'Verrou' : 'Prob. Lock'}</span>
                </span>
                <span className="font-mono-numbers text-sky-300">4M</span>
              </div>
              <span className="text-[10px] text-sky-200/75 leading-tight">
                {isFr ? 'Annule sorts adverses' : 'Cancel enemy spells'}
              </span>
            </button>

            {/* Burn the Room */}
            <button
              type="button"
              disabled={
                actorManaDepleted || effectiveManaForActor < ORIGINAL_SPELL_COSTS.burn_room_min
              }
              onClick={() => handleOpenBurnWeatherModal(activeManipulator)}
              className="px-2.5 py-2 rounded-xl border border-purple-500/80 bg-purple-950/55 hover:bg-purple-900/65 disabled:opacity-40 disabled:cursor-not-allowed text-left transition-all cursor-pointer flex flex-col gap-0.5"
            >
              <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-purple-200">
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3 text-orange-400" />
                  <span>{isFr ? 'Brûler Salle' : 'Burn Room'}</span>
                </span>
                <span className="font-mono-numbers text-purple-300">
                  {effectiveManaForActor >= 5 ? `${effectiveManaForActor}M` : '5+M'}
                </span>
              </div>
              <span className="text-[10px] text-purple-200/75 leading-tight">
                {isFr ? 'Gagne, vide Mana & météo' : 'Force-win & pick weather'}
              </span>
            </button>

            {/* Play Honest / Reveal Hand */}
            <button
              type="button"
              onClick={() => handleCommitSpellAction(activeManipulator, { type: 'none' })}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-cinzel font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer flex flex-col items-center justify-center text-center"
            >
              <span>{actorManaDepleted ? (isFr ? 'Révéler (Honnête)' : 'Reveal (Honest)') : isFr ? 'Révéler (0M)' : 'Pass & Reveal'}</span>
              <span className="text-[9px] font-sans font-semibold opacity-80">
                {isFr ? 'Sans sort' : 'No spell cast'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Pass & Play Handover Shield for P2 */}
      {phase === 'PASS_SHIELD_TO_P2' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#0c0806]/95 backdrop-blur-lg text-center">
          <div className="max-w-md p-6 rounded-2xl bg-[#1c120c] border border-amber-700/80 space-y-4 shadow-2xl">
            <Shield className="w-10 h-10 text-amber-400 mx-auto animate-pulse" />
            <h3 className="text-lg font-cinzel font-bold text-amber-100">
              {isFr ? `Passez l’appareil à ${player2Name}` : `Hand Device to ${player2Name}`}
            </h3>
            <p className="text-xs text-amber-300/80 leading-relaxed">
              {isFr
                ? 'Le choix de sort précédent est voilé. Révélez votre carte pour manipuler la main ou passer.'
                : 'Player 1’s spell choice is hidden. Reveal your card to cast a manipulation spell or reveal.'}
            </p>
            <button
              type="button"
              onClick={() => setPhase('MANIPULATE_P2')}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-cinzel font-black text-xs uppercase tracking-wider cursor-pointer"
            >
              {isFr ? `Je suis ${player2Name} · Voir ma Carte` : `I am ${player2Name} · Reveal Card`}
            </button>
          </div>
        </div>
      )}

      {/* Cloud Swap Preview & Secret Assignment Modal */}
      {cloudSwapActor && cloudSwapPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#18100a] border-2 border-amber-600/80 rounded-2xl p-5 shadow-2xl space-y-4 text-amber-100">
            <div className="flex items-center gap-2 border-b border-amber-900/50 pb-2.5">
              <Layers className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="text-sm font-cinzel font-black text-amber-200">
                  {isFr ? 'Échange de Nuée (3 Mana)' : 'Cloud Swap · Preview Next 2 Cards'}
                </h3>
                <p className="text-[11px] text-amber-300/75">
                  {isFr
                    ? 'Assignez secrètement quelle carte va à vous vs votre adversaire.'
                    : 'Secretly assign which card goes to you and which goes to your opponent.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {cloudSwapPreview.map((card, idx) => {
                const isForSelf = cloudSwapSelfIdx === idx;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setCloudSwapSelfIdx(idx as 0 | 1)}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                      isForSelf
                        ? 'border-emerald-400 bg-emerald-950/45 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                        : 'border-rose-700/60 bg-rose-950/25 hover:border-amber-400/70'
                    }`}
                  >
                    <OriginalPlayingCard
                      card={card}
                      deckStyle={activeDeckId}
                      cardBackTheme={effectiveBackTheme}
                      size="md"
                      arcaneHoverGlow
                      ambientMagicRatio={mana / Math.max(1, liveMaxMana)}
                      isInvertedChaos={isRealitySnapActive}
                    />
                    <span
                      className={`text-xs font-cinzel font-bold ${
                        isForSelf ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {isForSelf
                        ? isFr
                          ? 'Pour Moi'
                          : 'Take for Yourself'
                        : isFr
                        ? 'Pour Adversaire'
                        : 'Send to Opponent'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-900/40">
              <button
                type="button"
                onClick={() => {
                  setCloudSwapActor(null);
                  setCloudSwapPreview(null);
                }}
                className="px-4 py-2 rounded-xl border border-amber-800/70 bg-black/50 text-amber-300 text-xs font-cinzel font-bold cursor-pointer"
              >
                {isFr ? 'Annuler' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleConfirmCloudSwap}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-cinzel font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                {isFr ? 'Confirmer Échange' : 'Confirm Cloud Swap'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Burn the Room Weather Selector Modal */}
      {burnWeatherModalActor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#18100a] border-2 border-purple-500/80 rounded-2xl p-5 shadow-[0_0_45px_rgba(168,85,247,0.3)] space-y-4 text-amber-100">
            <div className="flex items-start justify-between gap-3 border-b border-amber-900/50 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-950/90 border border-purple-400/70 flex items-center justify-center shrink-0">
                  <Flame className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <h3 className="text-sm font-cinzel font-black text-amber-200">
                    {isFr
                      ? `Brûler la Salle (${effectiveManaForActor} Mana)`
                      : `Burn the Room (${effectiveManaForActor} Mana)`}
                  </h3>
                  <p className="text-[11px] text-amber-300/80 leading-snug">
                    {isFr
                      ? 'Forcez la victoire de cette main, videz tout le Mana et choisissez une météo pour le reste du match.'
                      : 'Spend all remaining Mana to force-win this hand, lock Honest Game, and choose lingering weather.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BURN_ROOM_WEATHER_OPTIONS.map((opt) => {
                const isSelected = selectedBurnWeather === opt.id;
                const activeTone =
                  opt.id === 'snow'
                    ? 'border-cyan-300 bg-sky-950/60 shadow-[0_0_18px_rgba(103,232,249,0.28)]'
                    : opt.id === 'lightning'
                    ? 'border-violet-400 bg-indigo-950/65 shadow-[0_0_18px_rgba(167,139,250,0.3)]'
                    : opt.id === 'fire'
                    ? 'border-orange-400 bg-orange-950/60 shadow-[0_0_18px_rgba(251,146,60,0.3)]'
                    : 'border-sky-400 bg-cyan-950/60 shadow-[0_0_18px_rgba(56,189,248,0.28)]';
                const iconTone =
                  opt.id === 'snow'
                    ? 'text-cyan-200 bg-sky-900/60 border-cyan-400/50'
                    : opt.id === 'lightning'
                    ? 'text-violet-200 bg-indigo-900/60 border-violet-400/50'
                    : opt.id === 'fire'
                    ? 'text-orange-300 bg-orange-900/60 border-orange-400/50'
                    : 'text-sky-200 bg-cyan-900/60 border-sky-400/50';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSelectedBurnWeather(opt.id);
                      soundEngine.playCardSnap();
                    }}
                    className={`p-3 rounded-xl border text-left transition-all flex items-center gap-3 cursor-pointer ${
                      isSelected
                        ? activeTone
                        : 'border-amber-900/55 bg-black/45 hover:border-amber-600/75'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconTone}`}
                    >
                      {renderBurnWeatherIcon(opt.id, 'w-5 h-5')}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-cinzel font-black text-amber-100">
                          {isFr ? opt.nameFr : opt.name}
                        </span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />}
                      </div>
                      <p className="text-[10px] text-amber-200/75 leading-snug mt-0.5">
                        {isFr ? opt.subtitleFr : opt.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-[10px] text-amber-300/70 text-center">
              {isFr
                ? 'La météo sélectionnée persiste pour tout le match mais peut être coupée manuellement à tout moment.'
                : 'Selected weather persists for the remainder of the match and can be toggled off manually anytime.'}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-900/40">
              <button
                type="button"
                onClick={() => setBurnWeatherModalActor(null)}
                className="px-3.5 py-2 rounded-xl border border-amber-800/70 bg-black/50 hover:bg-black/75 text-amber-300 text-xs font-cinzel font-bold cursor-pointer whitespace-nowrap"
              >
                {isFr ? 'Annuler' : 'Cancel'}
              </button>

              <div className="flex flex-wrap items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => handleConfirmBurnRoom(false)}
                  className="px-3.5 py-2 rounded-xl border border-purple-700/70 bg-purple-950/40 hover:bg-purple-900/50 text-purple-200 text-xs font-cinzel font-bold cursor-pointer whitespace-nowrap"
                >
                  {isFr ? 'Brûler sans météo' : 'Burn Only'}
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmBurnRoom(true)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 via-amber-500 to-amber-400 hover:from-orange-400 hover:to-amber-300 text-black font-cinzel font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                >
                  {renderBurnWeatherIcon(selectedBurnWeather, 'w-3.5 h-3.5 shrink-0')}
                  <span>
                    {isFr
                      ? `Brûler · ${getBurnWeatherLabel(selectedBurnWeather, true)}`
                      : `Burn · ${getBurnWeatherLabel(selectedBurnWeather, false)}`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Visible Animated Sleight of Hand d20 Check Modal */}
      {sleightRollAnim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div
            className={`w-full max-w-sm rounded-2xl p-5 border-2 shadow-2xl text-center space-y-3.5 transition-colors ${
              sleightRollAnim.outcome === 'caught'
                ? 'bg-[#22090b] border-rose-500 shadow-[0_0_45px_rgba(244,63,94,0.45)]'
                : sleightRollAnim.outcome === 'strike'
                ? 'bg-[#21120a] border-amber-500 shadow-[0_0_35px_rgba(245,158,11,0.35)]'
                : sleightRollAnim.outcome === 'palmed' || sleightRollAnim.outcome === 'nat20'
                ? 'bg-[#0a1d15] border-emerald-400 shadow-[0_0_35px_rgba(16,185,129,0.35)]'
                : 'bg-[#18100a] border-amber-500/80'
            }`}
          >
            <div className="text-[10px] font-cinzel uppercase tracking-widest text-amber-300/90">
              {sleightRollAnim.actorName} ·{' '}
              {isFr
                ? `Escamotage (d20 · DD ${sleightRollAnim.dc})`
                : `Sleight of Hand (d20 · DC ${sleightRollAnim.dc})`}
            </div>

            <div className="flex items-center justify-center">
              <div
                className={`w-20 h-20 rounded-2xl border-2 flex flex-col items-center justify-center font-mono-numbers transition-transform ${
                  sleightRollAnim.rolling
                    ? 'scale-105 border-amber-400 bg-amber-950/60 text-amber-200 animate-pulse'
                    : sleightRollAnim.outcome === 'caught'
                    ? 'border-rose-400 bg-rose-950/80 text-rose-200'
                    : sleightRollAnim.outcome === 'strike'
                    ? 'border-amber-400 bg-amber-950/80 text-amber-200'
                    : 'border-emerald-400 bg-emerald-950/80 text-emerald-200'
                }`}
              >
                <span className="text-[10px] uppercase tracking-wider opacity-75">d20</span>
                <span className="text-3xl font-black leading-none">
                  {sleightRollAnim.displayValue}
                </span>
              </div>
            </div>

            {sleightRollAnim.rolling ? (
              <div className="text-xs font-cinzel text-amber-200/90">
                {isFr
                  ? 'Tentative de manipulation discrète…'
                  : 'Palming from the top of the shoe…'}
              </div>
            ) : sleightRollAnim.outcome === 'caught' ? (
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-950/90 border border-rose-400 text-rose-200 font-cinzel font-black text-sm tracking-wider">
                  <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
                  <span>
                    {sleightRollAnim.isNat1
                      ? isFr
                        ? 'ÉCHEC CRITIQUE (1 NATUREL) !'
                        : 'CRITICAL FAILURE (NAT 1)!'
                      : isFr
                      ? 'PRIS 3 FOIS EN FLAGRANT DÉLIT !'
                      : 'CAUGHT CHEATING (3 STRIKES)!'}
                  </span>
                </div>
                <p className="text-xs text-rose-200/90">
                  {sleightRollAnim.isNat1
                    ? isFr
                      ? `1 Naturel ! ${sleightRollAnim.actorName} perd le match sur-le-champ.`
                      : `Natural 1 critical failure! ${sleightRollAnim.actorName} forfeits the match immediately.`
                    : isFr
                    ? `Jet ${sleightRollAnim.finalRoll} < DD ${sleightRollAnim.dc} (3e avertissement) — ${sleightRollAnim.actorName} perd le match.`
                    : `Rolled ${sleightRollAnim.finalRoll} vs DC ${sleightRollAnim.dc} (3rd strike) — ${sleightRollAnim.actorName} forfeits the match.`}
                </p>
              </div>
            ) : sleightRollAnim.outcome === 'strike' ? (
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-950/90 border border-amber-400 text-amber-200 font-cinzel font-black text-xs tracking-wider">
                  <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>
                    {isFr
                      ? `REPÉRÉ ! (${sleightRollAnim.strikeCount}/${MAX_SLEIGHT_STRIKES})`
                      : `SPOTTED! (Strike ${sleightRollAnim.strikeCount}/${MAX_SLEIGHT_STRIKES})`}
                  </span>
                </div>
                <p className="text-[11px] text-amber-200/85">
                  {isFr
                    ? `Jet ${sleightRollAnim.finalRoll} < DD ${sleightRollAnim.dc}. Carte inchangée. À 3 avertissements (ou 1 Naturel), défaite immédiate.`
                    : `Rolled ${sleightRollAnim.finalRoll} vs DC ${sleightRollAnim.dc}. Swap cancelled — 3rd strike or any Natural 1 forfeits the match.`}
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-950/90 border border-emerald-400 text-emerald-200 font-cinzel font-black text-xs tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>
                    {sleightRollAnim.outcome === 'nat20'
                      ? isFr
                        ? '20 Naturel · Escamoté Proprement → As !'
                        : 'Natural 20 · Palmed Cleanly → Ace!'
                      : isFr
                      ? 'Escamoté Proprement !'
                      : 'Palmed Cleanly!'}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-200/80">
                  {isFr
                    ? 'Aucun Chaos ajouté · Carte échangée secrètement.'
                    : 'Zero Chaos added · Card swapped cleanly.'}
                </p>
              </div>
            )}

            {!sleightRollAnim.rolling && sleightRollAnim.onDismissAction && (
              <button
                type="button"
                onClick={sleightRollAnim.onDismissAction}
                className="px-4 py-1.5 rounded-lg bg-black/55 border border-amber-700/60 hover:bg-amber-950/60 text-amber-200 text-xs font-cinzel font-bold cursor-pointer"
              >
                {isFr ? 'Continuer' : 'Continue'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Original Mode Unlockable Arena Selector Modal */}
      {showArenaPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-2xl max-h-[88vh] bg-[#18100a] border-2 border-amber-600/80 rounded-2xl p-5 shadow-2xl flex flex-col gap-4 text-amber-100 overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-amber-900/50 pb-2.5 shrink-0">
              <div className="flex items-center gap-2">
                <MapIcon className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-cinzel font-black text-amber-200">
                    {isFr
                      ? `Arènes du Mode Original (${ARENA_THEMES.filter((a) => isArenaUnlocked(a.id, unlockedMilestoneIds)).length}/${ARENA_THEMES.length})`
                      : `Original Mode Arenas (${ARENA_THEMES.filter((a) => isArenaUnlocked(a.id, unlockedMilestoneIds)).length}/${ARENA_THEMES.length})`}
                  </h3>
                  <p className="text-[11px] text-amber-300/75">
                    {isFr
                      ? 'Débloquez de nouvelles tables en gagnant de l’XP et des duels.'
                      : 'Unlock new dueling chambers as you win matches and rank up.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowArenaPicker(false)}
                className="px-3 py-1 rounded-lg bg-black/60 border border-amber-800/60 hover:border-amber-500 text-xs font-cinzel text-amber-200 cursor-pointer"
              >
                {isFr ? 'Fermer' : 'Close'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto pr-1 parchment-scroll">
              {ARENA_THEMES.map((arena) => {
                const unlocked = isArenaUnlocked(arena.id, unlockedMilestoneIds);
                const isChosen = activeArena === arena.id;
                return (
                  <button
                    key={arena.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      handleChooseArena(arena.id);
                      setShowArenaPicker(false);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 ${
                      !unlocked
                        ? 'border-neutral-800/80 bg-black/55 opacity-60 cursor-not-allowed'
                        : isChosen
                        ? 'border-amber-400 bg-amber-950/55 shadow-[0_0_16px_rgba(245,158,11,0.28)] cursor-pointer'
                        : 'border-amber-900/50 bg-black/45 hover:border-amber-600/80 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-lg bg-gradient-to-br ${arena.swatchClass} border flex items-center justify-center text-base shrink-0 shadow-inner`}
                      >
                        <span>{arena.badgeSigil}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-cinzel font-bold text-amber-100 truncate">
                          {isFr ? arena.nameFr : arena.name}
                        </div>
                        <p className="text-[10px] text-amber-300/80 leading-snug mt-0.5">
                          {unlocked
                            ? isFr
                              ? arena.descriptionFr
                              : arena.description
                            : isFr
                            ? arena.unlockHintFr
                            : arena.unlockHint}
                        </p>
                      </div>
                    </div>
                    {!unlocked ? (
                      <Lock className="w-4 h-4 text-amber-400/65 shrink-0 mt-0.5" />
                    ) : isChosen ? (
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Original Mode Unlockable 52-Card Deck Selector Modal */}
      {showDeckPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-2xl max-h-[88vh] bg-[#18100a] border-2 border-amber-600/80 rounded-2xl p-5 shadow-2xl flex flex-col gap-4 text-amber-100 overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-amber-900/50 pb-2.5 shrink-0">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-cyan-300" />
                <div>
                  <h3 className="text-sm font-cinzel font-black text-amber-200">
                    {isFr
                      ? `Paquets 52 Cartes — Mode Original (${ORIGINAL_DECKS.filter((d) => isOriginalDeckUnlocked(d.id, unlockedMilestoneIds, isChristmasWeatherActive)).length}/${ORIGINAL_DECKS.length})`
                      : `Original Mode 52-Card Decks (${ORIGINAL_DECKS.filter((d) => isOriginalDeckUnlocked(d.id, unlockedMilestoneIds, isChristmasWeatherActive)).length}/${ORIGINAL_DECKS.length})`}
                  </h3>
                  <p className="text-[11px] text-amber-300/75">
                    {isFr
                      ? 'Collectionnez des éditions exclusives en remportant des duels et des rangs.'
                      : 'Select an edition or unlock new collector flair decks via victories and ranks.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDeckPicker(false)}
                className="px-3 py-1 rounded-lg bg-black/60 border border-amber-800/60 hover:border-amber-500 text-xs font-cinzel text-amber-200 cursor-pointer"
              >
                {isFr ? 'Fermer' : 'Close'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1 parchment-scroll">
              {ORIGINAL_DECKS.map((deck) => {
                const unlocked = isOriginalDeckUnlocked(
                  deck.id,
                  unlockedMilestoneIds,
                  isChristmasWeatherActive
                );
                const isSelected = activeDeckId === deck.id;
                const sampleCard: OriginalCard = {
                  id: `preview_${deck.id}`,
                  suit:
                    deck.id === 'fillory_crown' || deck.id === 'solstice_velvet'
                      ? 'hearts'
                      : deck.id === 'obsidian_hedge'
                      ? 'diamonds'
                      : 'spades',
                  rank: deck.id === 'olympian_marble' ? 13 : 14,
                  rankLabel: deck.id === 'olympian_marble' ? 'K' : 'A',
                  color:
                    deck.id === 'fillory_crown' ||
                    deck.id === 'obsidian_hedge' ||
                    deck.id === 'solstice_velvet'
                      ? 'red'
                      : 'black',
                };
                return (
                  <button
                    key={deck.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      handleChooseDeck(deck.id);
                      setShowDeckPicker(false);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      !unlocked
                        ? 'border-neutral-800/80 bg-black/60 opacity-60 cursor-not-allowed'
                        : isSelected
                        ? 'border-cyan-400 bg-cyan-950/35 shadow-[0_0_18px_rgba(34,211,238,0.25)] cursor-pointer'
                        : 'border-amber-900/50 bg-black/45 hover:border-amber-600/80 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center -space-x-3 shrink-0">
                      <OriginalPlayingCard
                        faceUp={false}
                        cardBackTheme={deck.defaultBack}
                        deckStyle={deck.id}
                        size="xs"
                      />
                      <OriginalPlayingCard
                        card={sampleCard}
                        faceUp
                        deckStyle={deck.id}
                        cardBackTheme={deck.defaultBack}
                        size="xs"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-cinzel font-bold text-amber-100 truncate">
                          {isFr ? deck.nameFr : deck.name}
                        </span>
                        {!unlocked ? (
                          <Lock className="w-3.5 h-3.5 text-amber-400/70 shrink-0" />
                        ) : isSelected ? (
                          <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0" />
                        ) : null}
                      </div>
                      <div className="text-[10px] font-cinzel text-amber-400/90">
                        {isFr ? deck.subtitleFr : deck.subtitle}
                      </div>
                      <p className="text-[10px] text-amber-200/75 leading-snug">
                        {unlocked
                          ? isFr
                            ? deck.descriptionFr
                            : deck.description
                          : isFr
                          ? deck.unlockHintFr
                          : deck.unlockHint}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* The Hat Toss Tie-Breaker Mini-Game */}
      {phase === 'HAT_TOSS' && (
        <HatTossMiniGame
          player1Name={player1Name}
          player2Name={player2Name}
          isPlayer2AI={isAI}
          cardBackTheme={effectiveBackTheme}
          deckStyle={activeDeckId}
          onComplete={handleHatTossDone}
        />
      )}

      {/* In-Game Atmosphere Modal: Weather Effects (replaced by Burn Weather) & Customizable Ambient Magic */}
      {showAtmosphereModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-xl max-h-[90vh] bg-[#18100a] border-2 border-amber-600/80 rounded-2xl p-5 shadow-2xl flex flex-col gap-4 text-amber-100 overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-amber-900/50 pb-2.5 shrink-0">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-sky-400 shrink-0" />
                <div>
                  <h3 className="text-sm font-cinzel font-black text-amber-200">
                    {isFr
                      ? 'Atmosphère · Météo & Magie Ambiante'
                      : 'In-Game Atmosphere · Weather & Ambient Magic'}
                  </h3>
                  <p className="text-[11px] text-amber-300/75">
                    {isFr
                      ? 'Ajustez la réserve de Mana, l’affichage et la météo du duel en direct.'
                      : 'Customize pool size, Brakebills meter style, and live room weather mid-match.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAtmosphereModal(false)}
                className="p-1.5 rounded-lg bg-black/60 border border-amber-800/60 hover:border-amber-500 text-amber-200 cursor-pointer"
                aria-label={isFr ? 'Fermer' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto pr-1 space-y-4 parchment-scroll">
              {/* SECTION 1: IN-GAME WEATHER EFFECTS */}
              <div className="p-3.5 rounded-xl bg-black/45 border border-amber-800/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-cinzel font-bold uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                    <Wind className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span>{isFr ? 'Effets Météo en Partie' : 'In-Game Weather Effects'}</span>
                  </div>
                  {onToggleArenaWeather && (
                    <button
                      type="button"
                      onClick={onToggleArenaWeather}
                      className={`px-3 py-1 rounded-lg border text-[11px] font-cinzel font-bold cursor-pointer whitespace-nowrap transition-all ${
                        arenaWeatherEnabled
                          ? 'bg-emerald-950/80 border-emerald-500/70 text-emerald-200'
                          : 'bg-black/60 border-amber-800/50 text-amber-400/70'
                      }`}
                    >
                      {arenaWeatherEnabled
                        ? isFr
                          ? 'Météo Salle : Activée'
                          : 'Room Weather: On'
                        : isFr
                        ? 'Météo Salle : Coupée'
                        : 'Room Weather: Off'}
                    </button>
                  )}
                </div>

                {activeBurnWeather && (
                  <div className="p-2.5 rounded-lg bg-orange-950/60 border border-orange-400/70 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5 text-orange-200 font-semibold">
                      {renderBurnWeatherIcon(activeBurnWeather, 'w-4 h-4 text-orange-300 shrink-0')}
                      <span>
                        {isFr
                          ? `Brûler la Salle remplace la météo (${getBurnWeatherLabel(activeBurnWeather, true)})`
                          : `Burn Room Weather active (${getBurnWeatherLabel(activeBurnWeather, false)}) — replaces normal weather`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBurnWeatherEnabled((prev) => !prev)}
                      className="px-2.5 py-1 rounded border border-orange-400/70 bg-black/55 hover:bg-orange-900/50 text-orange-100 font-cinzel font-bold cursor-pointer whitespace-nowrap"
                    >
                      {burnWeatherEnabled
                        ? isFr
                          ? 'Couper Météo Brûlée'
                          : 'Turn Off'
                        : isFr
                        ? 'Réactiver'
                        : 'Turn On'}
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ORIGINAL_WEATHER_OPTIONS.map((opt) => {
                    const isSelected = weatherChoice === opt.id;
                    const IconEl =
                      opt.icon === 'snowing' ? (
                        <Snowflake className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                      ) : opt.icon === 'christmas' ? (
                        <Trees className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                      ) : opt.icon === 'library_dust' ? (
                        <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      ) : opt.icon === 'fillory_rays' ? (
                        <Sparkles className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      ) : opt.icon === 'neitherlands_rain' ? (
                        <CloudRain className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                      ) : opt.icon === 'candlelight' ? (
                        <Moon className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                      ) : (
                        <Wind className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      );
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onSelectWeatherChoice?.(opt.id);
                          soundEngine.playCardSnap();
                        }}
                        className={`px-2.5 py-2 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-sky-950/65 border-sky-400 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.22)]'
                            : 'bg-black/50 border-amber-900/50 text-amber-200/80 hover:border-amber-500/70'
                        }`}
                      >
                        {IconEl}
                        <span className="text-[11px] font-cinzel font-bold truncate">
                          {isFr ? opt.labelFr : opt.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-amber-300/65">
                  {isFr
                    ? `Préréglage actuel : ${activeWeatherOption.labelFr}. Si Brûler la Salle est lancé avec une météo, elle remplace celle-ci pour le reste du match.`
                    : `Active room preset: ${activeWeatherOption.labelEn}. Casting Burn the Room with weather replaces this preset for the rest of the match.`}
                </p>
              </div>

              {/* SECTION 2: CUSTOMIZABLE AMBIENT MAGIC */}
              <div className="p-3.5 rounded-xl bg-black/45 border border-sky-800/60 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-cinzel font-bold uppercase tracking-wider text-sky-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span>{isFr ? 'Magie Ambiante Personnalisable' : 'Customizable Ambient Magic'}</span>
                  </div>
                  <span className="text-[10px] font-mono-numbers text-sky-300">
                    {mana} / {liveMaxMana} Mana
                  </span>
                </div>

                {/* Unleashed vs Arcade */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLiveAmbientMode('unleashed');
                      const clamped = Math.max(
                        ORIGINAL_UNLEASHED_MANA_MIN,
                        Math.min(ORIGINAL_UNLEASHED_MANA_MAX, pendingPoolInput)
                      );
                      setPendingPoolInput(clamped);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      liveAmbientMode === 'unleashed'
                        ? 'bg-sky-950/75 border-sky-400 text-sky-100'
                        : 'bg-black/50 border-amber-900/50 text-amber-200/75 hover:border-amber-600'
                    }`}
                  >
                    <div className="text-xs font-cinzel font-bold">
                      {isFr ? 'Déchaînée (Sans Recharge)' : 'Brakebills Unleashed'}
                    </div>
                    <div className="text-[10px] text-sky-200/75 mt-0.5">
                      {isFr ? 'Réserve partagée · 0 régénération' : 'Shared match pool · 0 regeneration'}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLiveAmbientMode('arcade');
                      const clamped = Math.max(
                        ORIGINAL_ARCADE_MANA_MIN,
                        Math.min(ORIGINAL_ARCADE_MANA_MAX, ORIGINAL_ARCADE_DEFAULT_MANA)
                      );
                      setPendingPoolInput(clamped);
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      liveAmbientMode === 'arcade'
                        ? 'bg-amber-950/75 border-amber-400 text-amber-100'
                        : 'bg-black/50 border-amber-900/50 text-amber-200/75 hover:border-amber-600'
                    }`}
                  >
                    <div className="text-xs font-cinzel font-bold">
                      {isFr ? 'Arcade (Recharge par Main)' : 'Arcade (Refill Per Hand)'}
                    </div>
                    <div className="text-[10px] text-amber-200/75 mt-0.5">
                      {isFr ? 'Restaure le Mana à chaque main' : 'Restores pool at start of each hand'}
                    </div>
                  </button>
                </div>

                {/* Custom Pool Size Slider */}
                {(() => {
                  const minCap =
                    liveAmbientMode === 'arcade'
                      ? ORIGINAL_ARCADE_MANA_MIN
                      : ORIGINAL_UNLEASHED_MANA_MIN;
                  const maxCap =
                    liveAmbientMode === 'arcade'
                      ? ORIGINAL_ARCADE_MANA_MAX
                      : ORIGINAL_UNLEASHED_MANA_MAX;
                  return (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-cinzel text-sky-200">
                          {liveAmbientMode === 'arcade'
                            ? isFr
                              ? 'Mana par Main'
                              : 'Mana Pool Per Hand'
                            : isFr
                            ? 'Réserve Totale de Salle'
                            : 'Total Match Room Pool'}
                        </span>
                        <span className="font-mono-numbers font-bold text-amber-300">
                          {pendingPoolInput} Mana
                        </span>
                      </div>
                      <input
                        type="range"
                        min={minCap}
                        max={maxCap}
                        step={1}
                        value={Math.max(minCap, Math.min(maxCap, pendingPoolInput))}
                        onChange={(e) => setPendingPoolInput(Number(e.target.value))}
                        className="w-full accent-sky-400 cursor-pointer"
                      />
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[10px] font-mono-numbers text-amber-400/70">
                          {minCap} – {maxCap} Mana
                        </span>
                        <button
                          type="button"
                          disabled={burnedRoomPermanentLock}
                          onClick={() => {
                            const nextMax = Math.max(minCap, Math.min(maxCap, pendingPoolInput));
                            setLiveMaxMana(nextMax);
                            setMana(nextMax);
                            soundEngine.playMagicChime();
                            emitBurst('draw', 'center');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-cinzel font-black text-[11px] uppercase tracking-wider cursor-pointer whitespace-nowrap"
                        >
                          {burnedRoomPermanentLock
                            ? isFr
                              ? 'Verrouillé (Salle Brûlée)'
                              : 'Locked (Room Burned)'
                            : isFr
                            ? 'Appliquer & Remplir la Salle'
                            : 'Apply & Refill Room Mana'}
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Meter Display Style + Particle Only */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-sky-900/40">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setLiveDisplayMode('atmospheric')}
                      className={`px-2.5 py-1 rounded-lg border text-[10px] font-cinzel font-bold cursor-pointer whitespace-nowrap ${
                        liveDisplayMode === 'atmospheric'
                          ? 'bg-amber-950/80 border-amber-400 text-amber-100'
                          : 'bg-black/50 border-amber-900/50 text-amber-300/70'
                      }`}
                    >
                      {isFr ? 'Paliers + Sonder (DD 6)' : 'Tiers + Sense (DC 6)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLiveDisplayMode('exact')}
                      className={`px-2.5 py-1 rounded-lg border text-[10px] font-cinzel font-bold cursor-pointer whitespace-nowrap ${
                        liveDisplayMode === 'exact'
                          ? 'bg-sky-950/80 border-sky-400 text-sky-100'
                          : 'bg-black/50 border-amber-900/50 text-amber-300/70'
                      }`}
                    >
                      {isFr ? 'Mana Exact' : 'Exact Mana'}
                    </button>
                  </div>

                  {onToggleHideAmbientBar && (
                    <button
                      type="button"
                      onClick={onToggleHideAmbientBar}
                      className={`px-2.5 py-1 rounded-lg border text-[10px] font-cinzel font-bold cursor-pointer whitespace-nowrap ${
                        hideAmbientBar
                          ? 'bg-purple-950/80 border-purple-400 text-purple-100'
                          : 'bg-black/50 border-amber-900/50 text-amber-300/75'
                      }`}
                    >
                      {hideAmbientBar
                        ? isFr
                          ? 'Particules Seules : ON (H)'
                          : 'Particle-Only: ON (H)'
                        : isFr
                        ? 'Particules Seules : OFF (H)'
                        : 'Particle-Only: OFF (H)'}
                    </button>
                  )}
                </div>
              </div>

              {/* Section 3: Graphics Quality & Resource Profile */}
              <div className="p-3 rounded-xl bg-black/45 border border-amber-900/50 space-y-2">
                <div className="text-[11px] font-cinzel font-bold uppercase tracking-wider text-amber-200">
                  {isFr ? 'Qualité Graphique & Performance' : 'Graphics Quality & Performance'}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'auto' as GraphicsQualityPreset, en: 'Auto', fr: 'Auto' },
                      { id: 'high' as GraphicsQualityPreset, en: 'High', fr: 'Haute' },
                      { id: 'balanced' as GraphicsQualityPreset, en: 'Balanced', fr: 'Équilibrée' },
                      { id: 'lite' as GraphicsQualityPreset, en: 'Lite', fr: 'Légère' },
                    ] as const
                  ).map((opt) => {
                    const active = graphicsPreset === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setGraphicsPreset(opt.id);
                          setLocalGraphicsPreset(opt.id);
                          soundEngine.playCardSnap();
                        }}
                        className={`px-2 py-1.5 rounded-lg border text-[10px] font-cinzel font-bold whitespace-nowrap transition-all cursor-pointer ${
                          active
                            ? 'bg-amber-950/80 border-amber-400 text-amber-100'
                            : 'bg-black/50 border-amber-900/50 text-amber-300/75 hover:border-amber-700/70'
                        }`}
                      >
                        {isFr ? opt.fr : opt.en}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1 border-t border-amber-900/50 shrink-0">
              <button
                type="button"
                onClick={() => setShowAtmosphereModal(false)}
                className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-cinzel font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                {isFr ? 'Terminé' : 'Done'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sense Room Resonance Modal (1 Mana · d20 DC 6 · Nat 20 Attuned Sight) */}
      {showSenseModal && (
        <SenseResonanceModal
          currentAmbient={mana}
          maxAmbient={liveMaxMana}
          cost={ORIGINAL_SENSE_COST}
          unitLabelEn="Mana"
          unitLabelFr="Mana"
          onConfirmCast={handleSenseRoomComplete}
          onClose={() => setShowSenseModal(false)}
        />
      )}

      {/* Match Over / Tournament Progression Modal */}
      {phase === 'MATCH_OVER' && matchWinner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#18100b] border-2 border-amber-500/80 rounded-2xl p-6 shadow-[0_0_50px_rgba(245,158,11,0.35)] text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-950/90 border border-amber-400/70 flex items-center justify-center">
              {caughtCheatingBy ? (
                <AlertTriangle className="w-8 h-8 text-rose-400" />
              ) : matchWinner === 'p1' ? (
                <Trophy className="w-8 h-8 text-amber-300" />
              ) : (
                <Crown className="w-8 h-8 text-rose-300" />
              )}
            </div>

            {caughtCheatingBy && (
              <div className="px-3 py-2 rounded-xl bg-rose-950/90 border border-rose-500 text-rose-200 space-y-0.5">
                <div className="text-xs font-cinzel font-black tracking-widest uppercase">
                  {caughtCheatingReason === 'nat1'
                    ? isFr
                      ? 'ÉCHEC CRITIQUE (1 NATUREL) — TRICHE DÉMASQUÉE !'
                      : 'CRITICAL FAILURE (NATURAL 1) — CAUGHT CHEATING!'
                    : isFr
                    ? 'PRIS 3 FOIS EN FLAGRANT DÉLIT !'
                    : 'CAUGHT CHEATING (3 STRIKES)!'}
                </div>
                <div className="text-[11px] text-rose-200/90">
                  {caughtCheatingReason === 'nat1'
                    ? isFr
                      ? `${caughtCheatingBy === 'p1' ? player1Name : player2Name} a fait un 1 Naturel à l’Escamotage et perd immédiatement.`
                      : `${caughtCheatingBy === 'p1' ? player1Name : player2Name} rolled a Natural 1 on Sleight of Hand and forfeits immediately.`
                    : isFr
                    ? `${caughtCheatingBy === 'p1' ? player1Name : player2Name} a été pris 3 fois en Escamotage et perd le match.`
                    : `${caughtCheatingBy === 'p1' ? player1Name : player2Name} was caught 3 times on Sleight of Hand and forfeits the match.`}
                </div>
              </div>
            )}

            <div>
              <div className="text-[11px] font-cinzel uppercase tracking-widest text-amber-400">
                {tournamentEnabled
                  ? isFr
                    ? `Tournoi Original · Étape ${tournamentStage}/3`
                    : `Original Tournament · Match ${tournamentStage}/3`
                  : isFr
                  ? 'Mode Original Terminé'
                  : 'Original Mode Match Complete'}
              </div>
              <h2 className="text-2xl font-cinzel font-black text-amber-100 mt-1">
                {matchWinner === 'p1'
                  ? tournamentEnabled && tournamentStage === 3
                    ? isFr
                      ? 'Grand Prix Remporté !'
                      : 'Grand Prize Claimed!'
                    : isFr
                    ? `Victoire de ${player1Name} !`
                    : `${player1Name} Wins!`
                  : isFr
                  ? `Victoire de ${player2Name}`
                  : `${player2Name} Wins`}
              </h2>
            </div>

            <div className="p-3 rounded-xl bg-black/50 border border-amber-900/50 space-y-1 text-xs">
              <div className="font-mono-numbers text-amber-200 font-bold">
                {player1Name}: {p1Tricks} {isFr ? 'levées' : 'tricks'} · {player2Name}: {p2Tricks}{' '}
                {isFr ? 'levées' : 'tricks'}
              </div>
              {hatTossSummary && (
                <div className="text-amber-300/85">
                  {isFr ? 'Départage Lancer au Chapeau :' : 'Hat Toss Tie-Breaker:'}{' '}
                  <strong>
                    {isFr
                      ? hatTossSummary.p1Eval.categoryNameFr
                      : hatTossSummary.p1Eval.categoryName}
                  </strong>{' '}
                  vs{' '}
                  <strong>
                    {isFr
                      ? hatTossSummary.p2Eval.categoryNameFr
                      : hatTossSummary.p2Eval.categoryName}
                  </strong>
                </div>
              )}
              {tournamentEnabled && tournamentStage === 3 && matchWinner === 'p1' && (
                <div className="pt-1 text-emerald-300 font-cinzel font-bold">
                  {isFr
                    ? '✦ Champion du Tournoi de Brakebills (+500 XP Bonus) ✦'
                    : '✦ Undefeated Brakebills Champion (+500 Bonus XP) ✦'}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {tournamentEnabled && matchWinner === 'p1' && tournamentStage < 3 ? (
                <button
                  type="button"
                  onClick={onAdvanceTournament}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-cinzel font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer"
                >
                  {isFr
                    ? `Match Suivant (${tournamentStage + 1}/3)`
                    : `Advance to Match ${tournamentStage + 1} of 3`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={tournamentEnabled ? onRestartTournament : handleQuickReplay}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-cinzel font-black text-xs uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {tournamentEnabled
                      ? isFr
                        ? 'Rejouer le Tournoi'
                        : 'Restart Tournament'
                      : isFr
                      ? 'Rejouer'
                      : 'Rematch'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenSetup}
                className="flex-1 py-2.5 px-4 rounded-xl border border-amber-700/70 bg-black/60 hover:bg-amber-950/60 text-amber-200 font-cinzel font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                {isFr ? 'Nouveau Duel' : 'New Duel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
