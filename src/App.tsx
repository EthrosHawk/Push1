/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useTransition, useRef } from 'react';
import {
  Card,
  GameMode,
  AIDifficulty,
  AmbientMode,
  GamePhase,
  Wager,
  PlayerState,
  DuelLogEntry,
  RoundResult,
  CardBackId,
  ArenaId,
  DeckJokerConfig,
  SpellChainComboId,
  SpellChainEntry,
  RoomResonancePaletteId,
  SoundscapePresetId,
  ArenaWeatherChoice,
  Avatar,
  CombatantState,
  TurnState,
  DeckRarityTier,
  BattleScar,
  MagicalEmoteId,
  ActiveEmoteEvent,
  HarmonicResonanceEvent,
  HandSortMode,
  HandSortDirection,
  DiscardHistoryEntry,
  DiscardHistoryKind,
  PushRuleset,
  OriginalDeckId,
  OriginalAmbientDisplayMode,
} from './types/game';
import {
  OriginalModeBoard,
  OriginalMatchSummary,
} from './components/OriginalModeBoard';
import {
  ORIGINAL_MAX_MANA,
  ORIGINAL_TOURNAMENT_ROSTER,
  loadSelectedOriginalDeck,
  saveSelectedOriginalDeck,
} from './utils/originalMode';
import {
  EMOTE_COOLDOWN_MS,
  EMOTE_DURATION_MS,
  HARMONIC_RESONANCE_DURATION_MS,
  HARMONIC_RESONANCE_TITLES,
  HARMONIC_RESONANCE_WINDOW_MS,
  RESONANCE_SURGE_BOOST,
  RESONANCE_SURGE_DURATION_MS,
  PlayerEmoteRecord,
  applyResonanceSurgeBoost,
  checkHarmonicResonanceMatch,
  expireResonanceSurgeBoost,
  getEmoteById,
  getEmoteIdForHotkey,
  pickAIReplyEmote,
} from './utils/emotes';
import {
  BRAKEBILLS_AVATARS,
  getAvatarById,
  getOpponentAvatarForDifficulty,
  getSecondaryLocalAvatarId,
  loadSelectedAvatarId,
  saveSelectedAvatarId,
} from './utils/avatars';
import {
  createDeck,
  calculateHandTotal,
  rollD20Threshold,
  calculateJokerThreshold,
  insertEventCardsIntoDeck,
  SPELL_CHAIN_COMBOS,
  getEventTemplate,
  buildEventCardFromTemplate,
  findSpellChainCombo,
  getDeckRarityTier,
  sortCardsInHand,
  areCardArraysSameOrder,
} from './utils/cards';
import { decideAIAction } from './utils/ai';
import { soundEngine, SOUNDSCAPE_PRESETS } from './utils/audio';
import {
  ROOM_RESONANCE_PALETTES,
  getResonanceCssVars,
  loadRoomResonancePrefs,
  saveRoomResonancePrefs,
} from './utils/resonance';

import { AnimatePresence, motion, PanInfo, useReducedMotion } from 'framer-motion';
import {
  AmbientCanvas,
  VictorySequenceTrigger,
  RoundWinSweepTrigger,
} from './components/AmbientCanvas';
import {
  WhiteLadyVictoryOverlay,
  WhiteLadyVictoryTrigger,
} from './components/WhiteLadyVictoryOverlay';
import { AmbientRippleOverlay, RippleEvent } from './components/AmbientRippleOverlay';
import { TableParticleOverlay, TableParticleBurst } from './components/TableParticleOverlay';
import {
  RunicCardTrailOverlay,
  RunicTrailParticle,
  RunicTrailSource,
  FlyingCardFlight,
  createRunicParticlesAt,
} from './components/RunicCardTrail';
import { TableDecayOverlay, TableDecayOverlayHandle } from './components/TableDecayOverlay';
import {
  TableSurfaceMaterial,
  TableArcaneRipple,
  TableEventRipple,
  TableRitualPulse,
  computeAccumulatedArcaneStrain,
  getTableMaterialInfo,
} from './components/TableSurfaceMaterial';
import { FloatingDustMotesLayer } from './components/FloatingDustMotesLayer';
import { RunicRitualsLayer, RunicRitualCompletionPayload } from './components/RunicRitualsLayer';
import { computeArcaneTableDecayLevel } from './utils/tableDecay';
import { TableScarsOverlay } from './components/TableScarsOverlay';
import { TableHarmonicResonanceOverlay } from './components/TableHarmonicResonanceOverlay';
import {
  BattleScarZone,
  CardPlayScarTrigger,
  MAX_BATTLE_SCARS,
  computeArcaneStrainIntensity,
  createBattleScar,
  shouldCardLeaveScar,
} from './utils/battleScars';
import { ArenaWeatherOverlay } from './components/ArenaWeatherOverlay';
import { TableSpectrumAnalyzer } from './components/TableSpectrumAnalyzer';
import { CardBurnOverlay, CardBurnTrigger } from './components/CardBurnOverlay';
import { DiscardPileZone } from './components/DiscardPileZone';
import { MagicMeter } from './components/MagicMeter';
import { WagerBanner } from './components/WagerBanner';
import { CardView } from './components/CardView';
import { ActionControls } from './components/ActionControls';
import { ParchmentLog } from './components/ParchmentLog';
import { ChannelModal } from './components/ChannelModal';
import { InsightModal } from './components/InsightModal';
import { GameSetupModal } from './components/GameSetupModal';
import { GameOverModal, MatchXpReport } from './components/GameOverModal';
import { RulesModal } from './components/RulesModal';
import { TutorialModal } from './components/TutorialModal';
import { AchievementsModal } from './components/AchievementsModal';
import { MilestoneCelebration } from './components/MilestoneCelebration';
import { SenseResonanceModal } from './components/SenseResonanceModal';
import { ReplaceJokerModal } from './components/ReplaceJokerModal';
import { BlinkModal } from './components/BlinkModal';
import { RunicWhispersModal } from './components/RunicWhispersModal';
import { AstralAlignmentRevealModal } from './components/AstralAlignmentRevealModal';
import { SpellChainModal } from './components/SpellChainModal';
import { RunicGlossaryDrawer } from './components/RunicGlossaryDrawer';
import { ArcaneFlowDrawer, ArcaneStrainHistoryPoint } from './components/ArcaneFlowChart';
import { RunicGalleryModal } from './components/RunicGalleryModal';
import { AvatarSelectModal } from './components/AvatarSelectModal';
import { TurnHeader } from './components/TurnHeader';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useAtmosphericVoice } from './hooks/useAtmosphericVoice';
import { useLanguage } from './i18n/LanguageContext';
import { useCardArtStyle } from './contexts/CardArtStyleContext';
import {
  loadUserStats,
  evaluateMilestones,
  UserStats,
  Milestone,
  loadSelectedCardBack,
  saveSelectedCardBack,
  loadSelectedArena,
  saveSelectedArena,
  calculateMatchXp,
  getRankForXp,
  getDefaultJokerConfig,
  sanitizeJokerConfig,
  loadCustomLoadouts,
  loadActiveLoadoutId,
} from './types/achievements';

import {
  AlertTriangle,
  Volume2,
  VolumeX,
  Music,
  AudioLines,
  Scroll,
  Layers,
  Sparkles,
  Scissors,
  Check,
  Eye,
  Shield,
  HelpCircle,
  RefreshCw,
  Edit2,
  Trophy,
  ShieldAlert,
  BookOpen,
  Languages,
  Zap,
  Link2,
  EyeOff,
  Crown,
  CloudRain,
  CloudOff,
  Paintbrush,
  Activity,
} from 'lucide-react';

const TABLE_BG = '/src/assets/images/table_mahogany_texture_1794354401421.jpg';
const LIBRARY_BACKDROP = '/src/assets/images/brakebills_library_backdrop_1794354402800.jpg';

export default function App() {
  const [, startTransition] = useTransition();
  const { language, isAuto, setLanguage, resetToAuto, t } = useLanguage();
  const { activeStyleMeta, toggleCardArtStyle, clearCardArtOverrides } = useCardArtStyle();

  // Independent Music & SFX mute states
  const [isMusicMuted, setIsMusicMuted] = useState<boolean>(() => soundEngine.getIsMusicMuted());
  const [isSfxMuted, setIsSfxMuted] = useState<boolean>(() => soundEngine.getIsSfxMuted());

  // Modals & Panels
  const [showSetupModal, setShowSetupModal] = useState<boolean>(true);
  const [showTutorialModal, setShowTutorialModal] = useState<boolean>(false);
  const [showChannelModal, setShowChannelModal] = useState<boolean>(false);
  const [showInsightModal, setShowInsightModal] = useState<boolean>(false);
  const [showWhispersModal, setShowWhispersModal] = useState<boolean>(false);
  const [showSpellChainModal, setShowSpellChainModal] = useState<boolean>(false);
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);
  const [showLogDrawer, setShowLogDrawer] = useState<boolean>(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState<boolean>(false);
  const [showSenseModal, setShowSenseModal] = useState<boolean>(false);
  const [showReplaceJokerModal, setShowReplaceJokerModal] = useState<boolean>(false);
  const [showBlinkModal, setShowBlinkModal] = useState<boolean>(false);
  const [showGlossaryDrawer, setShowGlossaryDrawer] = useState<boolean>(false);
  const [showArcaneFlowDrawer, setShowArcaneFlowDrawer] = useState<boolean>(false);
  const [showAvatarModal, setShowAvatarModal] = useState<boolean>(false);
  const [activeEmotes, setActiveEmotes] = useState<ActiveEmoteEvent[]>([]);
  const [activeHarmonicResonance, setActiveHarmonicResonance] =
    useState<HarmonicResonanceEvent | null>(null);
  const [activeResonanceSurgeBoost, setActiveResonanceSurgeBoost] = useState<number>(0);
  const [emoteCooldownByPlayer, setEmoteCooldownByPlayer] = useState<{
    p1: boolean;
    p2: boolean;
  }>({ p1: false, p2: false });
  const [echoHintByPlayer, setEchoHintByPlayer] = useState<{
    p1: MagicalEmoteId | null;
    p2: MagicalEmoteId | null;
  }>({ p1: null, p2: null });
  const emoteTimersRef = useRef<number[]>([]);
  const lastAiReplyAtRef = useRef<number>(0);
  const lastEmoteByPlayerRef = useRef<Partial<Record<'p1' | 'p2', PlayerEmoteRecord>>>({});
  const bottomPlayerIdRef = useRef<'p1' | 'p2'>('p1');
  const resonanceSurgeAmountRef = useRef<number>(0);
  const resonanceSurgeTimerRef = useRef<number | null>(null);
  const [inspectedGalleryCardId, setInspectedGalleryCardId] = useState<string | null>(null);
  const [channelInitialCardId, setChannelInitialCardId] = useState<string | undefined>(undefined);
  const [newlyUnlockedMilestone, setNewlyUnlockedMilestone] = useState<Milestone | null>(null);

  // Cumulative Achievements, Rank Progression & Atmospheric Senses
  const [userStats, setUserStats] = useState<UserStats>(() => loadUserStats());
  const [selectedCardBack, setSelectedCardBack] = useState<CardBackId>(() =>
    loadSelectedCardBack(userStats.unlockedMilestoneIds)
  );
  const [selectedArena, setSelectedArena] = useState<ArenaId>(() =>
    loadSelectedArena(userStats.unlockedMilestoneIds)
  );
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>(() =>
    loadSelectedAvatarId()
  );
  const [roomResonanceEnabled, setRoomResonanceEnabled] = useState<boolean>(
    () => loadRoomResonancePrefs(loadSelectedArena(userStats.unlockedMilestoneIds)).enabled
  );
  const [roomResonancePaletteId, setRoomResonancePaletteId] = useState<RoomResonancePaletteId>(
    () => loadRoomResonancePrefs(loadSelectedArena(userStats.unlockedMilestoneIds)).paletteId
  );
  const [hideAmbientBar, setHideAmbientBar] = useState<boolean>(() => {
    try {
      return localStorage.getItem('brakebills_hide_ambient_bar') === 'true';
    } catch {
      return false;
    }
  });
  const [arenaWeatherEnabled, setArenaWeatherEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('brakebills_arena_weather_enabled') !== 'false';
    } catch {
      return true;
    }
  });
  const [weatherChoice, setWeatherChoice] = useState<ArenaWeatherChoice>(() => {
    try {
      const saved = localStorage.getItem('brakebills_weather_choice');
      if (
        saved === 'auto' ||
        saved === 'snowing' ||
        saved === 'christmas' ||
        saved === 'library_dust' ||
        saved === 'fillory_rays' ||
        saved === 'neitherlands_rain' ||
        saved === 'candlelight'
      ) {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'auto';
  });
  const [soundscapePreset, setSoundscapePreset] = useState<SoundscapePresetId>(() =>
    soundEngine.getSoundscapePreset()
  );
  const [whisperVolume, setWhisperVolume] = useState<number>(() =>
    soundEngine.getWhisperVolume()
  );
  const [whisperPitch, setWhisperPitch] = useState<number>(() =>
    soundEngine.getWhisperPitch()
  );
  const [hasUsedSenseThisGame, setHasUsedSenseThisGame] = useState<boolean>(false);
  const [hasPermanentSense, setHasPermanentSense] = useState<boolean>(false);

  const [selectedOriginalDeck, setSelectedOriginalDeck] = useState<OriginalDeckId>(() =>
    loadSelectedOriginalDeck(userStats.unlockedMilestoneIds)
  );

  const handleSelectCardBack = useCallback((skinId: CardBackId) => {
    setSelectedCardBack(skinId);
    saveSelectedCardBack(skinId);
  }, []);

  const handleSelectOriginalDeck = useCallback((deckId: OriginalDeckId) => {
    setSelectedOriginalDeck(deckId);
    saveSelectedOriginalDeck(deckId);
  }, []);

  const handleSelectArena = useCallback((arenaId: ArenaId) => {
    setSelectedArena(arenaId);
    saveSelectedArena(arenaId);
  }, []);

  const handleToggleRoomResonance = useCallback(
    (enabled: boolean, paletteId: RoomResonancePaletteId) => {
      setRoomResonanceEnabled(enabled);
      setRoomResonancePaletteId(paletteId);
      saveRoomResonancePrefs(enabled, paletteId);
    },
    []
  );

  const handleChangeResonancePalette = useCallback(
    (paletteId: RoomResonancePaletteId) => {
      setRoomResonancePaletteId(paletteId);
      saveRoomResonancePrefs(true, paletteId);
    },
    []
  );

  const handleToggleHideAmbientBar = useCallback((hidden: boolean) => {
    setHideAmbientBar(hidden);
    try {
      localStorage.setItem('brakebills_hide_ambient_bar', hidden ? 'true' : 'false');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSelectSoundscapePreset = useCallback((presetId: SoundscapePresetId) => {
    setSoundscapePreset(presetId);
    soundEngine.setSoundscapePreset(presetId, false);
  }, []);

  const handleChangeWhisperVolume = useCallback((volume: number) => {
    setWhisperVolume(volume);
    soundEngine.setWhisperVolume(volume);
  }, []);

  const handleChangeWhisperPitch = useCallback((pitch: number) => {
    setWhisperPitch(pitch);
    soundEngine.setWhisperPitch(pitch);
  }, []);

  const handleToggleArenaWeather = useCallback(
    (enabled: boolean) => {
      if (enabled) {
        soundEngine.unlockAudio();
      }
      setArenaWeatherEnabled(enabled);
      try {
        localStorage.setItem('brakebills_arena_weather_enabled', enabled ? 'true' : 'false');
      } catch {
        // Ignore storage errors
      }
      if (enabled && weatherChoice === 'christmas') {
        handleSelectSoundscapePreset('festive_cheer');
      } else if (!enabled) {
        if (selectedCardBack === 'solstice_hearth') {
          handleSelectCardBack('classic_brakebills');
        }
        if (selectedOriginalDeck === 'solstice_velvet') {
          handleSelectOriginalDeck('brakebills_parlor');
        }
      }
    },
    [
      weatherChoice,
      selectedCardBack,
      selectedOriginalDeck,
      handleSelectSoundscapePreset,
      handleSelectCardBack,
      handleSelectOriginalDeck,
    ]
  );

  const handleSelectWeatherChoice = useCallback(
    (choice: ArenaWeatherChoice) => {
      if (arenaWeatherEnabled) {
        soundEngine.unlockAudio();
      }
      setWeatherChoice(choice);
      try {
        localStorage.setItem('brakebills_weather_choice', choice);
      } catch {
        // Ignore storage errors
      }
      if (choice === 'christmas' && arenaWeatherEnabled) {
        handleSelectSoundscapePreset('festive_cheer');
      } else if (choice !== 'christmas') {
        if (selectedCardBack === 'solstice_hearth') {
          handleSelectCardBack('classic_brakebills');
        }
        if (selectedOriginalDeck === 'solstice_velvet') {
          handleSelectOriginalDeck('brakebills_parlor');
        }
      }
    },
    [
      arenaWeatherEnabled,
      selectedCardBack,
      selectedOriginalDeck,
      handleSelectSoundscapePreset,
      handleSelectCardBack,
      handleSelectOriginalDeck,
    ]
  );

  const handleSelectAvatarId = useCallback((avatarId: string) => {
    setSelectedAvatarId(avatarId);
    saveSelectedAvatarId(avatarId);
    setPlayer1((prev) => ({
      ...prev,
      avatarId,
    }));
  }, []);

  const handleSelectAvatar = useCallback(
    (avatar: Avatar) => {
      handleSelectAvatarId(avatar.id);
    },
    [handleSelectAvatarId]
  );

  // Track stat progress & trigger milestone celebration
  const trackUserStat = useCallback((delta: Partial<UserStats>) => {
    setUserStats((prev) => {
      const next: UserStats = {
        ...prev,
        totalMagicChanneled: prev.totalMagicChanneled + (delta.totalMagicChanneled || 0),
        totalWins: prev.totalWins + (delta.totalWins || 0),
        totalTransmutations: prev.totalTransmutations + (delta.totalTransmutations || 0),
        totalJokersExorcised: prev.totalJokersExorcised + (delta.totalJokersExorcised || 0),
        totalInsightsUsed: prev.totalInsightsUsed + (delta.totalInsightsUsed || 0),
        totalMatchesPlayed: prev.totalMatchesPlayed + (delta.totalMatchesPlayed || 0),
        criticalAttunements: prev.criticalAttunements + (delta.criticalAttunements || 0),
        deanFoggWins: prev.deanFoggWins + (delta.deanFoggWins || 0),
        aliceWins: prev.aliceWins + (delta.aliceWins || 0),
        kadyWins: prev.kadyWins + (delta.kadyWins || 0),
        xp: prev.xp + (delta.xp || 0),
      };
      const { newlyUnlocked, updated } = evaluateMilestones(prev, next);
      if (newlyUnlocked.length > 0) {
        setNewlyUnlockedMilestone(newlyUnlocked[0]);
      }
      return updated;
    });
  }, []);

  // Game Configuration
  const [pushRuleset, setPushRuleset] = useState<PushRuleset>('brakebills');
  const [originalTournamentEnabled, setOriginalTournamentEnabled] = useState<boolean>(false);
  const [originalTournamentStage, setOriginalTournamentStage] = useState<1 | 2 | 3>(1);
  const [originalMatchSeed, setOriginalMatchSeed] = useState<number>(1);
  const [originalAmbientMode, setOriginalAmbientMode] = useState<AmbientMode>('unleashed');
  const [originalMaxMana, setOriginalMaxMana] = useState<number>(ORIGINAL_MAX_MANA);
  const [originalAmbientDisplay, setOriginalAmbientDisplay] =
    useState<OriginalAmbientDisplayMode>('atmospheric');
  const [gameMode, setGameMode] = useState<GameMode>('single_player');
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('penny');
  const [jokerConfig, setJokerConfig] = useState<DeckJokerConfig>(() => {
    const activeId = loadActiveLoadoutId();
    if (activeId) {
      const matched = loadCustomLoadouts().find((l) => l.id === activeId);
      if (matched) {
        return sanitizeJokerConfig(matched.jokerConfig, userStats.unlockedMilestoneIds);
      }
    }
    return getDefaultJokerConfig(userStats.unlockedMilestoneIds);
  });
  const [matchQuestingBonusXp, setMatchQuestingBonusXp] = useState<number>(0);
  const [lastMatchXpReport, setLastMatchXpReport] = useState<MatchXpReport | null>(null);
  const [wager, setWager] = useState<Wager>({
    type: 'gold',
    amount: 50,
    description: '50 Gold Sovereigns',
  });

  // Match & Round State
  const [currentRound, setCurrentRound] = useState<number>(1);
  const [phase, setPhase] = useState<GamePhase>('SETUP');

  useEffect(() => {
    if (pushRuleset === 'original') return;
    soundEngine.crossfadeArenaWeather({
      enabled: arenaWeatherEnabled,
      weatherChoice,
      arena: selectedArena,
      phase,
      overrideWeather: null,
    });
  }, [pushRuleset, arenaWeatherEnabled, weatherChoice, selectedArena, phase]);

  const [ambientMode, setAmbientMode] = useState<AmbientMode>('unleashed');
  const [maxAmbient, setMaxAmbient] = useState<number>(3000);
  const [ambientMagic, setAmbientMagic] = useState<number>(3000);
  const ambientMagicRef = useRef<number>(3000);
  useEffect(() => {
    ambientMagicRef.current = ambientMagic;
  }, [ambientMagic]);

  const [manipulationRound, setManipulationRound] = useState<1 | 2>(1);
  const [p1ManipulatedThisRound, setP1ManipulatedThisRound] = useState<boolean>(false);
  const [p2ManipulatedThisRound, setP2ManipulatedThisRound] = useState<boolean>(false);
  const [spellChainEvents, setSpellChainEvents] = useState<SpellChainEntry[]>([]);
  const spellChainEventsRef = useRef<SpellChainEntry[]>([]);
  const [triggeredChainCombos, setTriggeredChainCombos] = useState<SpellChainComboId[]>([]);
  const triggeredChainCombosRef = useRef<SpellChainComboId[]>([]);
  const [nextMagicGainDoubled, setNextMagicGainDoubled] = useState<boolean>(false);
  const nextMagicGainDoubledRef = useRef<boolean>(false);
  const [nextTransmuteDcBuff, setNextTransmuteDcBuff] = useState<number>(0);
  const [matchArcaneStrain, setMatchArcaneStrain] = useState<number>(0);
  const [matchDecaySeed, setMatchDecaySeed] = useState<number>(
    () => Math.floor(Math.random() * 0x7fffffff) + 1
  );
  const [totalMagicConsumed, setTotalMagicConsumed] = useState<number>(0);
  const prevAmbientForConsumedRef = useRef<number>(3000);
  useEffect(() => {
    if (ambientMagic < prevAmbientForConsumedRef.current) {
      setTotalMagicConsumed((prev) => prev + (prevAmbientForConsumedRef.current - ambientMagic));
    }
    prevAmbientForConsumedRef.current = ambientMagic;
  }, [ambientMagic]);
  const accumulatedArcaneStrain = computeAccumulatedArcaneStrain(
    matchArcaneStrain,
    totalMagicConsumed,
    maxAmbient
  );
  const tableMaterialInfo = getTableMaterialInfo(accumulatedArcaneStrain);
  const lastMaterialTierRef = useRef<string>('mahogany');
  const tableDecayOverlayRef = useRef<TableDecayOverlayHandle | null>(null);
  const lastArcaneStrainTierRef = useRef<number>(0);
  const [arcaneStrainHistory, setArcaneStrainHistory] = useState<ArcaneStrainHistoryPoint[]>([]);
  const prevStrainHistoryRef = useRef<{
    strain: number;
    surges: number;
    consumed: number;
    round: number;
    tier: string;
    seed: number;
  }>({
    strain: 0,
    surges: 0,
    consumed: 0,
    round: 1,
    tier: 'mahogany',
    seed: -1,
  });
  const [isSurging, setIsSurging] = useState<boolean>(false);
  const [triggerRipple, setTriggerRipple] = useState<RippleEvent | null>(null);

  const pulseRoomSurge = useCallback(() => {
    setIsSurging(true);
    setMatchArcaneStrain((prev) => prev + 1);
    setTimeout(() => setIsSurging(false), 2200);
  }, []);

  const triggerAmbientRipple = (type: 'gain' | 'loss', delta: number, label: string) => {
    const rip: RippleEvent = {
      id: 'rip_' + Math.random().toString(36).substring(2, 9),
      type,
      delta,
      label,
      xPercent: 50,
      yPercent: 48,
    };
    setTriggerRipple(rip);
  };
  const [targetThreshold, setTargetThreshold] = useState<number>(24);
  const targetThresholdRef = useRef<number>(24);
  useEffect(() => {
    targetThresholdRef.current = targetThreshold;
  }, [targetThreshold]);

  const [deck, setDeck] = useState<Card[]>([]);
  const [cutPile, setCutPile] = useState<Card[]>([]);
  const [discardHistory, setDiscardHistory] = useState<DiscardHistoryEntry[]>([]);

  // Mid-Round Arcane Event Banner & Match-Start Fading Veil Transition
  const [activeEventBanner, setActiveEventBanner] = useState<{
    id: string;
    actorName: string;
    title: string;
    effectText: string;
  } | null>(null);
  const eventBannerTimerRef = useRef<number | null>(null);

  const [isMatchEntering, setIsMatchEntering] = useState<boolean>(false);
  const matchEnterTimerRef = useRef<number | null>(null);

  // Screen-wide Arcane Victory, White Lady Sovereign Wish & Round-Win Runic Sweep sequences
  const [arcaneVictorySequence, setArcaneVictorySequence] = useState<VictorySequenceTrigger | null>(null);
  const [whiteLadyVictorySequence, setWhiteLadyVictorySequence] =
    useState<WhiteLadyVictoryTrigger | null>(null);
  const [roundWinSweep, setRoundWinSweep] = useState<RoundWinSweepTrigger | null>(null);
  const [showMatchOverModal, setShowMatchOverModal] = useState<boolean>(false);
  const victoryModalTimerRef = useRef<number | null>(null);
  const victoryBurstTimerRef = useRef<number | null>(null);
  const roundWinSweepTimerRef = useRef<number | null>(null);
  const whiteLadyVictoryTimerRef = useRef<number | null>(null);

  const triggerWhiteLadyVictory = useCallback(
    (payload: WhiteLadyVictoryTrigger, durationMs: number) => {
      if (whiteLadyVictoryTimerRef.current) {
        window.clearTimeout(whiteLadyVictoryTimerRef.current);
        whiteLadyVictoryTimerRef.current = null;
      }
      setWhiteLadyVictorySequence(payload);
      whiteLadyVictoryTimerRef.current = window.setTimeout(() => {
        setWhiteLadyVictorySequence(null);
        whiteLadyVictoryTimerRef.current = null;
      }, durationMs);
    },
    []
  );

  const triggerRoundWinSweep = useCallback((payload: RoundWinSweepTrigger) => {
    if (roundWinSweepTimerRef.current) {
      window.clearTimeout(roundWinSweepTimerRef.current);
      roundWinSweepTimerRef.current = null;
    }
    setRoundWinSweep(payload);
    roundWinSweepTimerRef.current = window.setTimeout(() => {
      setRoundWinSweep(null);
      roundWinSweepTimerRef.current = null;
    }, 1550);
  }, []);

  const clearVictorySequence = useCallback(() => {
    if (victoryModalTimerRef.current) {
      window.clearTimeout(victoryModalTimerRef.current);
      victoryModalTimerRef.current = null;
    }
    if (victoryBurstTimerRef.current) {
      window.clearTimeout(victoryBurstTimerRef.current);
      victoryBurstTimerRef.current = null;
    }
    if (roundWinSweepTimerRef.current) {
      window.clearTimeout(roundWinSweepTimerRef.current);
      roundWinSweepTimerRef.current = null;
    }
    if (whiteLadyVictoryTimerRef.current) {
      window.clearTimeout(whiteLadyVictoryTimerRef.current);
      whiteLadyVictoryTimerRef.current = null;
    }
    setArcaneVictorySequence(null);
    setWhiteLadyVictorySequence(null);
    setRoundWinSweep(null);
    setShowMatchOverModal(false);
  }, []);

  // Initial & PHASE_DRAW card dealing animation sequence + Table Particle Bursts
  const [isInitialDealActive, setIsInitialDealActive] = useState<boolean>(false);
  const [recentDrawAnim, setRecentDrawAnim] = useState<{ cardId: string; source: 'deck' | 'cut' } | null>(null);
  const [tableBurstEvent, setTableBurstEvent] = useState<TableParticleBurst | null>(null);
  const [tableEventRipple, setTableEventRipple] = useState<TableEventRipple | null>(null);
  const [tableRitualPulse, setTableRitualPulse] = useState<TableRitualPulse | null>(null);
  const [tableArcaneRipples, setTableArcaneRipples] = useState<TableArcaneRipple[]>([]);
  const [ritualsCompletedThisRound, setRitualsCompletedThisRound] = useState<number>(0);
  const [astralRevealedCards, setAstralRevealedCards] = useState<Card[]>([]);
  const [astralLastMagicGain, setAstralLastMagicGain] = useState<number>(250);
  const [showAstralRevealModal, setShowAstralRevealModal] = useState<boolean>(false);
  const [battleScars, setBattleScars] = useState<BattleScar[]>([]);
  const [handSortByPlayer, setHandSortByPlayer] = useState<{
    p1: { mode: HandSortMode; dir: HandSortDirection } | null;
    p2: { mode: HandSortMode; dir: HandSortDirection } | null;
  }>({ p1: null, p2: null });
  const hasLoggedBattleScarsRef = useRef<boolean>(false);
  const currentRoundRef = useRef<number>(1);
  currentRoundRef.current = currentRound;
  const isSurgingRef = useRef<boolean>(false);
  isSurgingRef.current = isSurging;
  const arcaneStrainIntensityRef = useRef<number>(0);
  const dealTimerRef = useRef<number | null>(null);
  const dealSoundTimersRef = useRef<number[]>([]);
  const recentDrawTimerRef = useRef<number | null>(null);
  const tableEventRippleTimerRef = useRef<number | null>(null);
  const tableRitualPulseTimerRef = useRef<number | null>(null);
  const arcaneRippleTimersRef = useRef<Map<string, number>>(new Map());
  const prefersReducedMotion = useReducedMotion();

  const triggerTableRitualPulse = useCallback((pulse: TableRitualPulse) => {
    if (tableRitualPulseTimerRef.current) {
      window.clearTimeout(tableRitualPulseTimerRef.current);
      tableRitualPulseTimerRef.current = null;
    }
    setTableRitualPulse(pulse);
    tableRitualPulseTimerRef.current = window.setTimeout(() => {
      setTableRitualPulse(null);
      tableRitualPulseTimerRef.current = null;
    }, 2200);
  }, []);

  const triggerTableEventRipple = useCallback((card: Card, intensity: number = 1.15) => {
    if (tableEventRippleTimerRef.current) {
      window.clearTimeout(tableEventRippleTimerRef.current);
      tableEventRippleTimerRef.current = null;
    }
    const ts = Date.now();
    setTableEventRipple({
      id: `wood_ripple_${card.id}_${ts}_${Math.random().toString(36).substring(2, 6)}`,
      discipline: card.discipline,
      intensity,
      timestamp: ts,
    });
    tableEventRippleTimerRef.current = window.setTimeout(() => {
      setTableEventRipple(null);
      tableEventRippleTimerRef.current = null;
    }, 2050);
  }, []);

  const emitTableBurst = useCallback(
    (type: TableParticleBurst['type'], targetSide: TableParticleBurst['targetSide'] = 'center') => {
      setTableBurstEvent({
        id: 'burst_' + Math.random().toString(36).substring(2, 9),
        type,
        targetSide,
      });
    },
    []
  );

  const triggerInitialDealSequence = useCallback(() => {
    if (dealTimerRef.current) window.clearTimeout(dealTimerRef.current);
    dealSoundTimersRef.current.forEach((id) => window.clearTimeout(id));
    dealSoundTimersRef.current = [];

    setIsInitialDealActive(true);
    emitTableBurst('deal', 'center');
    soundEngine.playCardSnap();

    const t1 = window.setTimeout(() => soundEngine.playCardSnap(), 210);
    const t2 = window.setTimeout(() => soundEngine.playCardSnap(), 420);
    dealSoundTimersRef.current = [t1, t2];

    dealTimerRef.current = window.setTimeout(() => {
      setIsInitialDealActive(false);
    }, 1250);
  }, [emitTableBurst]);

  const triggerSingleCardSlide = useCallback(
    (cardId: string, source: 'deck' | 'cut', targetSide: 'top' | 'bottom' = 'bottom') => {
      if (recentDrawTimerRef.current) window.clearTimeout(recentDrawTimerRef.current);
      setRecentDrawAnim({ cardId, source });
      emitTableBurst(source === 'cut' ? 'cut' : 'draw', targetSide);
      recentDrawTimerRef.current = window.setTimeout(() => {
        setRecentDrawAnim(null);
      }, 700);
    },
    [emitTableBurst]
  );

  // Interactive Framer Motion card drag & glowing runic particle trail system
  const tableSurfaceRef = useRef<HTMLDivElement | null>(null);
  const deckStackRef = useRef<HTMLDivElement | null>(null);
  const cutPileStackRef = useRef<HTMLDivElement | null>(null);
  const playerHandDropRef = useRef<HTMLDivElement | null>(null);
  const topHandDropRef = useRef<HTMLDivElement | null>(null);

  const [runicTrailParticles, setRunicTrailParticles] = useState<RunicTrailParticle[]>([]);
  const [activeDragSource, setActiveDragSource] = useState<RunicTrailSource | null>(null);
  const [isOverHandDropZone, setIsOverHandDropZone] = useState<boolean>(false);
  const [flyingCardFlight, setFlyingCardFlight] = useState<FlyingCardFlight | null>(null);
  const lastTrailSampleRef = useRef<{ x: number; y: number; ts: number } | null>(null);
  const didDragMoveRef = useRef<boolean>(false);
  const trailPruneTimersRef = useRef<number[]>([]);
  const activeDeckRarityRef = useRef<DeckRarityTier>('standard');

  const emitRunicTrailAt = useCallback(
    (
      x: number,
      y: number,
      source: RunicTrailSource,
      count: number = 3,
      dx: number = 0,
      dy: number = 0,
      spread: number = 22
    ) => {
      const spawned = createRunicParticlesAt(
        x,
        y,
        source,
        count,
        -dx * 1.9,
        -dy * 1.9,
        spread,
        activeDeckRarityRef.current
      );
      if (spawned.length === 0) return;
      const spawnedIds = new Set(spawned.map((p) => p.id));
      setRunicTrailParticles((prev) => [...prev.slice(-60), ...spawned]);
      const pruneId = window.setTimeout(() => {
        setRunicTrailParticles((prev) => prev.filter((p) => !spawnedIds.has(p.id)));
      }, 980);
      trailPruneTimersRef.current.push(pruneId);
    },
    []
  );

  const launchCardFlightTrail = useCallback(
    (
      source: RunicTrailSource,
      targetSide: 'top' | 'bottom',
      card: Card,
      hideFace: boolean
    ) => {
      const tableEl = tableSurfaceRef.current;
      const originEl = source === 'cut' ? cutPileStackRef.current : deckStackRef.current;
      const targetEl = targetSide === 'top' ? topHandDropRef.current : playerHandDropRef.current;
      if (!tableEl || !originEl || !targetEl) return;

      const tableRect = tableEl.getBoundingClientRect();
      const originRect = originEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      const fromX = originRect.left + originRect.width / 2 - tableRect.left;
      const fromY = originRect.top + originRect.height / 2 - tableRect.top;
      const toX = targetRect.left + targetRect.width / 2 - tableRect.left;
      const toY =
        targetSide === 'top'
          ? targetRect.top + targetRect.height * 0.56 - tableRect.top
          : targetRect.top + targetRect.height * 0.54 - tableRect.top;

      emitRunicTrailAt(fromX, fromY, source, 6, 0, targetSide === 'top' ? -6 : 6, 28);
      setFlyingCardFlight({
        id: `flight_${card.id}_${Date.now()}`,
        source,
        card,
        fromX,
        fromY,
        toX,
        toY,
        hideFace,
      });
    },
    [emitRunicTrailAt]
  );

  // Card Burn particle dissolve overlay state & DOM rect lookup
  const cardElementMapRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const [cardBurnEvent, setCardBurnEvent] = useState<CardBurnTrigger | null>(null);

  const triggerCardBurn = useCallback(
    (
      card: Card,
      reason: 'event_played' | 'card_transmuted',
      fallbackSide: 'top' | 'bottom' = 'bottom',
      newValue?: number
    ) => {
      const tableEl = tableSurfaceRef.current;
      if (!tableEl) return;

      const tableRect = tableEl.getBoundingClientRect();
      const cardEl = cardElementMapRef.current.get(card.id);
      const fallbackEl =
        fallbackSide === 'top' ? topHandDropRef.current : playerHandDropRef.current;

      let x = tableRect.width / 2;
      let y = fallbackSide === 'top' ? tableRect.height * 0.22 : tableRect.height * 0.78;
      let width = 84;
      let height = 118;

      if (cardEl) {
        const rect = cardEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          x = rect.left - tableRect.left + rect.width / 2;
          y = rect.top - tableRect.top + rect.height / 2;
          width = rect.width;
          height = rect.height;
        }
      } else if (fallbackEl) {
        const rect = fallbackEl.getBoundingClientRect();
        x = rect.left - tableRect.left + rect.width / 2;
        y = rect.top - tableRect.top + rect.height * 0.56;
      }

      const label = card.isEvent
        ? card.eventTitle || 'Event'
        : card.isJoker
        ? card.jokerVariant === 'questing_beast'
          ? 'QB'
          : card.jokerVariant === 'ember_umber_scale' || card.jokerType === 'S'
          ? 'EU'
          : card.jokerType === 'W'
          ? 'WL'
          : 'VOID'
        : String(card.value);

      setCardBurnEvent({
        id: `burn_${card.id}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        cardId: card.id,
        artStyle: card.artStyle,
        reason,
        x,
        y,
        width,
        height,
        discipline: card.discipline,
        value: card.value,
        newValue,
        label,
        isEvent: card.isEvent,
        isJoker: card.isJoker,
      });
    },
    []
  );

  const triggerArcaneRipple = useCallback(
    (card: Card, fallbackSide: 'top' | 'bottom' = 'bottom') => {
      const tableEl = tableSurfaceRef.current;
      if (!tableEl) return;

      const tableRect = tableEl.getBoundingClientRect();
      if (tableRect.width <= 0 || tableRect.height <= 0) return;

      const cardEl = cardElementMapRef.current.get(card.id);
      const fallbackEl =
        fallbackSide === 'top' ? topHandDropRef.current : playerHandDropRef.current;

      let x = tableRect.width / 2;
      let y = fallbackSide === 'top' ? tableRect.height * 0.22 : tableRect.height * 0.78;

      if (cardEl) {
        const rect = cardEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          x = rect.left - tableRect.left + rect.width / 2;
          y = rect.top - tableRect.top + rect.height / 2;
        }
      } else if (fallbackEl) {
        const rect = fallbackEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          x = rect.left - tableRect.left + rect.width / 2;
          y = rect.top - tableRect.top + rect.height * 0.56;
        }
      }

      const xPercent = Math.max(6, Math.min(94, (x / tableRect.width) * 100));
      const yPercent = Math.max(8, Math.min(92, (y / tableRect.height) * 100));
      const ts = Date.now();
      const rippleId = `arcane_ripple_${card.id}_${ts}_${Math.random().toString(36).substring(2, 6)}`;

      setTableArcaneRipples((prev) => [
        ...prev.slice(-4),
        {
          id: rippleId,
          xPercent,
          yPercent,
          discipline: card.discipline,
          timestamp: ts,
        },
      ]);

      const timerId = window.setTimeout(() => {
        arcaneRippleTimersRef.current.delete(rippleId);
        setTableArcaneRipples((prev) => prev.filter((item) => item.id !== rippleId));
      }, 1700);
      arcaneRippleTimersRef.current.set(rippleId, timerId);
    },
    []
  );

  const recordDiscardHistory = useCallback(
    (
      cardsToRecord: Array<{
        card: Card;
        kind: DiscardHistoryKind;
        actorName: string;
        previousValue?: number;
        newValue?: number;
      }>,
      roundOverride?: number
    ) => {
      if (cardsToRecord.length === 0) return;
      const now = Date.now();
      const roundNum = roundOverride ?? currentRoundRef.current;
      const newEntries: DiscardHistoryEntry[] = cardsToRecord.map((item, idx) => ({
        id: `dh_${item.kind}_${item.card.id}_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        card: { ...item.card, faceUp: true },
        kind: item.kind,
        round: roundNum,
        actorName: item.actorName,
        timestamp: now + idx,
        previousValue: item.previousValue,
        newValue: item.newValue,
      }));
      setDiscardHistory((prev) => [...prev, ...newEntries].slice(-30));
    },
    []
  );

  useEffect(() => {
    return () => {
      if (dealTimerRef.current) window.clearTimeout(dealTimerRef.current);
      if (recentDrawTimerRef.current) window.clearTimeout(recentDrawTimerRef.current);
      if (eventBannerTimerRef.current) window.clearTimeout(eventBannerTimerRef.current);
      if (matchEnterTimerRef.current) window.clearTimeout(matchEnterTimerRef.current);
      if (victoryModalTimerRef.current) window.clearTimeout(victoryModalTimerRef.current);
      if (victoryBurstTimerRef.current) window.clearTimeout(victoryBurstTimerRef.current);
      if (roundWinSweepTimerRef.current) window.clearTimeout(roundWinSweepTimerRef.current);
      if (tableEventRippleTimerRef.current) window.clearTimeout(tableEventRippleTimerRef.current);
      dealSoundTimersRef.current.forEach((id) => window.clearTimeout(id));
      trailPruneTimersRef.current.forEach((id) => window.clearTimeout(id));
      arcaneRippleTimersRef.current.forEach((id) => window.clearTimeout(id));
      arcaneRippleTimersRef.current.clear();
    };
  }, []);

  // Players
  const [player1, setPlayer1] = useState<PlayerState>({
    id: 'p1',
    name: 'Quentin',
    isAI: false,
    hand: [],
    hasDrawn: false,
    hasCut: false,
    hasChanneled: false,
    hasAttemptedInsight: false,
    isStanding: false,
    isBluffing: false,
    roundsWon: 0,
  });

  const [player2, setPlayer2] = useState<PlayerState>({
    id: 'p2',
    name: 'Penny',
    isAI: true,
    difficulty: 'penny',
    hand: [],
    hasDrawn: false,
    hasCut: false,
    hasChanneled: false,
    hasAttemptedInsight: false,
    isStanding: false,
    isBluffing: false,
    roundsWon: 0,
  });

  // Turn management: 'p1' or 'p2'
  const [activePlayerId, setActivePlayerId] = useState<string>('p1');
  // Pass and play privacy shield (to prevent peeking on shared screen)
  const [isPassAndPlayShieldActive, setIsPassAndPlayShieldActive] = useState<boolean>(false);
  // Human player name on-the-fly editing
  const [editingPlayerNameId, setEditingPlayerNameId] = useState<'p1' | 'p2' | null>(null);
  const [editingPlayerNameValue, setEditingPlayerNameValue] = useState<string>('');

  // Duel Chronicle Logs
  const [logs, setLogs] = useState<DuelLogEntry[]>([]);
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [matchWinner, setMatchWinner] = useState<string | null>(null);

  // Arcane Fatigue: tracks total magical manipulations performed per player across the current match
  // (> 3 manipulations triggers +2 DC on all subsequent transmutation attempts)
  const [matchManipulationCounts, setMatchManipulationCounts] = useState<{ p1: number; p2: number }>({
    p1: 0,
    p2: 0,
  });
  const matchManipulationsRef = useRef<{ p1: number; p2: number }>({ p1: 0, p2: 0 });

  // Helper: Append Duel Log
  const addLog = useCallback(
    (
      sender: 'system' | 'player' | 'opponent',
      type: DuelLogEntry['type'],
      message: string,
      details?: string
    ) => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const entry: DuelLogEntry = {
        id: 'log_' + Math.random().toString(36).substring(2, 9),
        timestamp: timeStr,
        round: currentRound,
        sender,
        type,
        message,
        details,
      };
      setLogs((prev) => [...prev, entry]);
    },
    [currentRound]
  );

  const incrementManipulationCount = useCallback(
    (actorId: 'p1' | 'p2', actorName?: string) => {
      const nextCount = matchManipulationsRef.current[actorId] + 1;
      const updated = {
        ...matchManipulationsRef.current,
        [actorId]: nextCount,
      };
      matchManipulationsRef.current = updated;
      setMatchManipulationCounts(updated);

      if (nextCount === 4) {
        addLog(
          'system',
          'surge',
          `Arcane Fatigue sets in for ${
            actorName || (actorId === 'p1' ? 'Player 1' : 'Opponent')
          }: After 4+ manipulations in a match, all subsequent transmutation DCs increase by +2.`
        );
      }
    },
    [addLog]
  );

  const maybeRecordBattleScar = useCallback(
    (
      card: Card | null | undefined,
      trigger: CardPlayScarTrigger,
      zone: BattleScarZone,
      forceHighStrain: boolean = false,
      customCause?: { en: string; fr: string }
    ) => {
      const strainIntensity = Math.max(
        forceHighStrain ? 0.52 : 0,
        arcaneStrainIntensityRef.current
      );
      if (
        !shouldCardLeaveScar(
          card,
          trigger,
          strainIntensity,
          currentRoundRef.current,
          isSurgingRef.current
        )
      ) {
        return;
      }

      setBattleScars((prev) => {
        const newScar = createBattleScar({
          round: currentRoundRef.current,
          zone,
          trigger,
          strainIntensity: Math.max(0.35, strainIntensity),
          card,
          existingScars: prev,
          causeEn: customCause?.en,
          causeFr: customCause?.fr,
        });
        return [...prev.slice(-(MAX_BATTLE_SCARS - 1)), newScar];
      });

      if (!hasLoggedBattleScarsRef.current) {
        hasLoggedBattleScarsRef.current = true;
        addLog(
          'system',
          'surge',
          language === 'fr'
            ? 'Cicatrices de Bataille : La haute tension arcanique grave des brûlures et éraflures persistantes sur le plateau pour le reste du duel.'
            : 'Scars of Battle: High arcane strain etches lingering burn marks and scratches onto the table surface for the remainder of the match.'
        );
      }
    },
    [addLog, language]
  );

  // Independent Music & SFX toggles + Master Soundscape switch
  const isSoundscapeActive = !(isMusicMuted && isSfxMuted);

  const toggleSoundscape = () => {
    soundEngine.toggleMute();
    setIsMusicMuted(soundEngine.getIsMusicMuted());
    setIsSfxMuted(soundEngine.getIsSfxMuted());
  };

  const toggleMusic = () => {
    const muted = soundEngine.toggleMusic();
    setIsMusicMuted(muted);
  };

  const toggleSfx = () => {
    const muted = soundEngine.toggleSfx();
    setIsSfxMuted(muted);
  };

  // Start continuous crossfading ambient soundscape + Arcane Harmony reacting to ambient %, surges, round decay & rounds won
  useEffect(() => {
    soundEngine.startAmbientHum(
      ambientMagic,
      maxAmbient,
      isSurging,
      currentRound,
      player1.roundsWon,
      player2.roundsWon
    );
  }, [ambientMagic, maxAmbient, isSurging, currentRound, player1.roundsWon, player2.roundsWon]);

  // Haunted Brakebills atmospheric voice lines reacting to ambient magic levels & surges
  useAtmosphericVoice({
    phase,
    ambientMagic,
    maxAmbient,
    isSurging,
    isPassAndPlayShieldActive,
    language,
  });

  // Track dynamic table surface wood material transitions under accumulated Arcane Strain
  useEffect(() => {
    if (phase === 'SETUP') {
      lastMaterialTierRef.current = 'mahogany';
      return;
    }
    if (tableMaterialInfo.tier !== lastMaterialTierRef.current) {
      lastMaterialTierRef.current = tableMaterialInfo.tier;
      if (tableMaterialInfo.rank > 0) {
        addLog(
          'system',
          tableMaterialInfo.rank >= 3 ? 'surge' : 'info',
          language === 'fr' ? tableMaterialInfo.chronicleNoteFr : tableMaterialInfo.chronicleNoteEn
        );
      }
    }
  }, [phase, tableMaterialInfo, language, addLog]);

  // Monitor accumulatedArcaneStrain threshold tiers and spawn spreading SVG fractures in TableDecayOverlay
  useEffect(() => {
    const ARCANE_STRAIN_THRESHOLDS = [1.25, 2.0, 3.25, 4.5, 6.0, 7.5, 9.5, 12.0, 15.0];
    if (phase === 'SETUP' || accumulatedArcaneStrain <= 0) {
      lastArcaneStrainTierRef.current = 0;
      tableDecayOverlayRef.current?.clearDynamicFractures();
      return;
    }

    let currentTier = 0;
    for (let i = 0; i < ARCANE_STRAIN_THRESHOLDS.length; i++) {
      if (accumulatedArcaneStrain >= ARCANE_STRAIN_THRESHOLDS[i]) {
        currentTier = i + 1;
      }
    }

    if (currentTier > lastArcaneStrainTierRef.current) {
      const stepsCrossed = Math.min(2, currentTier - lastArcaneStrainTierRef.current);
      for (let step = 0; step < stepsCrossed; step++) {
        tableDecayOverlayRef.current?.spawnDynamicFracture(currentTier);
      }
      lastArcaneStrainTierRef.current = currentTier;
    } else if (currentTier < lastArcaneStrainTierRef.current) {
      lastArcaneStrainTierRef.current = currentTier;
    }
  }, [accumulatedArcaneStrain, phase, matchDecaySeed]);

  // Record accumulatedArcaneStrain history points over the match for the D3 ArcaneFlowChart drawer
  useEffect(() => {
    const prev = prevStrainHistoryRef.current;
    const isFreshMatch =
      phase === 'SETUP' ||
      prev.seed !== matchDecaySeed ||
      (accumulatedArcaneStrain === 0 && totalMagicConsumed === 0 && matchArcaneStrain === 0 && currentRound === 1);

    if (isFreshMatch) {
      const initialPoint: ArcaneStrainHistoryPoint = {
        step: 0,
        timestamp: Date.now(),
        round: 1,
        strain: Number(accumulatedArcaneStrain.toFixed(2)),
        rawSurgeCount: matchArcaneStrain,
        totalMagicConsumed,
        ambientMagic,
        maxAmbient,
        materialTier: tableMaterialInfo.tier,
        eventLabelEn: 'Opening deal — table pristine',
        eventLabelFr: 'Donne initiale — table intacte',
        isTierCross: false,
      };
      setArcaneStrainHistory([initialPoint]);
      prevStrainHistoryRef.current = {
        strain: accumulatedArcaneStrain,
        surges: matchArcaneStrain,
        consumed: totalMagicConsumed,
        round: currentRound,
        tier: tableMaterialInfo.tier,
        seed: matchDecaySeed,
      };
      return;
    }

    const strainDelta = accumulatedArcaneStrain - prev.strain;
    const roundChanged = currentRound !== prev.round;
    const tierChanged = tableMaterialInfo.tier !== prev.tier;
    if (Math.abs(strainDelta) < 0.05 && !roundChanged && !tierChanged) {
      return;
    }

    const spentDelta = Math.max(0, totalMagicConsumed - prev.consumed);
    const surgeIncreased = matchArcaneStrain > prev.surges;

    let eventLabelEn = 'Arcane strain shifted';
    let eventLabelFr = 'Tension arcanique modifiée';
    if (tierChanged) {
      eventLabelEn = `Table shifted to ${tableMaterialInfo.nameEn}`;
      eventLabelFr = `Table passée en ${tableMaterialInfo.nameFr}`;
    } else if (surgeIncreased && spentDelta > 0) {
      eventLabelEn = `Arcane surge · -${spentDelta} magic`;
      eventLabelFr = `Surtension · -${spentDelta} magie`;
    } else if (surgeIncreased) {
      eventLabelEn = `Room surge (+${strainDelta.toFixed(2)} strain)`;
      eventLabelFr = `Surtension (+${strainDelta.toFixed(2)} tension)`;
    } else if (spentDelta > 0) {
      eventLabelEn = `Channeled ${spentDelta} ambient magic`;
      eventLabelFr = `${spentDelta} magie ambiante canalisée`;
    } else if (roundChanged) {
      eventLabelEn = `Entered Round ${currentRound}`;
      eventLabelFr = `Début de la Manche ${currentRound}`;
    }

    setArcaneStrainHistory((curr) => {
      const nextStep = curr.length > 0 ? curr[curr.length - 1].step + 1 : 1;
      const point: ArcaneStrainHistoryPoint = {
        step: nextStep,
        timestamp: Date.now(),
        round: currentRound,
        strain: Number(accumulatedArcaneStrain.toFixed(2)),
        rawSurgeCount: matchArcaneStrain,
        totalMagicConsumed,
        ambientMagic,
        maxAmbient,
        materialTier: tableMaterialInfo.tier,
        eventLabelEn,
        eventLabelFr,
        isTierCross: tierChanged,
      };
      return [...curr.slice(-79), point];
    });

    prevStrainHistoryRef.current = {
      strain: accumulatedArcaneStrain,
      surges: matchArcaneStrain,
      consumed: totalMagicConsumed,
      round: currentRound,
      tier: tableMaterialInfo.tier,
      seed: matchDecaySeed,
    };
  }, [
    accumulatedArcaneStrain,
    matchArcaneStrain,
    totalMagicConsumed,
    ambientMagic,
    maxAmbient,
    currentRound,
    tableMaterialInfo,
    phase,
    matchDecaySeed,
  ]);

  // Start new round
  const startNewRound = useCallback(
    (
      roundNum: number,
      keepScores: boolean = true,
      overrideMode?: AmbientMode,
      overrideMax?: number,
      overrideJokerConfig?: DeckJokerConfig
    ) => {
      // 1. Build & shuffle deck (applying custom loadout joker selections & rank unlock checks)
      const activeConfig = sanitizeJokerConfig(
        overrideJokerConfig ?? jokerConfig,
        userStats.unlockedMilestoneIds
      );
      const hasAnyJokerEnabled =
        activeConfig.includeJokers &&
        (activeConfig.enableWhiteLady ||
          activeConfig.enableQuestingBeast ||
          activeConfig.enableEmberUmberScale ||
          activeConfig.lossJokerCount > 0);
      const newDeck = createDeck(hasAnyJokerEnabled, {
        enableWhiteLady: activeConfig.enableWhiteLady,
        lossJokerCount: activeConfig.lossJokerCount,
        enableQuestingBeast: activeConfig.enableQuestingBeast,
        enableEmberUmberScale: activeConfig.enableEmberUmberScale,
      });

      // 2. Determine chamber ambient magic:
      //    - Arcade mode: 1000 max, replenishes fully at start of every round
      //    - Brakebills Unleashed: user-chosen capacity (up to 3000), NO replenishment between rounds
      if (resonanceSurgeTimerRef.current !== null) {
        window.clearTimeout(resonanceSurgeTimerRef.current);
        resonanceSurgeTimerRef.current = null;
      }
      const unboostedAmbient =
        resonanceSurgeAmountRef.current > 0
          ? expireResonanceSurgeBoost(ambientMagicRef.current, resonanceSurgeAmountRef.current)
              .nextAmbient
          : ambientMagicRef.current;
      resonanceSurgeAmountRef.current = 0;
      setActiveResonanceSurgeBoost(0);

      const activeMode = overrideMode ?? ambientMode;
      const activeMax = overrideMax ?? maxAmbient;
      const shouldReplenish = roundNum === 1 || !keepScores || activeMode === 'arcade';
      const roundStartAmbient = shouldReplenish ? activeMax : unboostedAmbient;

      prevAmbientForConsumedRef.current = roundStartAmbient;
      setAmbientMagic(roundStartAmbient);
      ambientMagicRef.current = roundStartAmbient;
      soundEngine.updateAmbientHum(
        roundStartAmbient,
        activeMax,
        false,
        roundNum,
        keepScores ? undefined : 0,
        keepScores ? undefined : 0
      );
      if (shouldReplenish) {
        triggerAmbientRipple('gain', activeMax, `Atmospheric Balance Attuned (${roundStartAmbient} Magic)`);
      }

      // 3. Calculate target threshold scaled to activeMax
      let threshold = 24;
      if (hasAnyJokerEnabled) {
        threshold = calculateJokerThreshold(roundStartAmbient, activeMax);
      } else {
        const d20Res = rollD20Threshold(roundStartAmbient, activeMax);
        threshold = d20Res.threshold;
        addLog('system', 'info', `Chamber rolled hidden D-20 (Roll: ${d20Res.d20Roll}) for atmospheric harmony.`);
      }
      setTargetThreshold(threshold);
      targetThresholdRef.current = threshold;

      // 4. Seed one synergistic Spell Chain combo pair in the upper deck before dealing so Event cards can be held in hand
      const seededCombo = SPELL_CHAIN_COMBOS[Math.floor(Math.random() * SPELL_CHAIN_COMBOS.length)];
      for (const key of seededCombo.pair) {
        const evtCard = buildEventCardFromTemplate(getEventTemplate(key));
        const windowSize = Math.min(newDeck.length, 14);
        const minIdx = Math.max(0, newDeck.length - windowSize);
        const insertAt = minIdx + Math.floor(Math.random() * (newDeck.length - minIdx + 1));
        newDeck.splice(insertAt, 0, evtCard);
      }

      // Deal starting hands (3 cards each)
      const p1Cards: Card[] = [];
      const p2Cards: Card[] = [];
      for (let i = 0; i < 3; i++) {
        const c1 = newDeck.pop();
        if (c1) p1Cards.push({ ...c1, faceUp: true });
        const c2 = newDeck.pop();
        if (c2) p2Cards.push({ ...c2, faceUp: true });
      }

      // Cut pile placeholder
      const initialCutCard = newDeck.pop();
      setCutPile(initialCutCard ? [{ ...initialCutCard, faceUp: true }] : []);

      // 5. Inject additional paired Arcane Event cards into the remaining draw stack for mid-round variance
      const randomEventCount = Math.floor(Math.random() * 2) + 2; // 2 or 3
      const deckWithEvents = insertEventCardsIntoDeck(newDeck, randomEventCount);
      setDeck(deckWithEvents);

      setCurrentRound(roundNum);
      setActivePlayerId('p1');
      setPhase('PHASE_DRAW');
      setManipulationRound(1);
      setP1ManipulatedThisRound(false);
      setP2ManipulatedThisRound(false);
      setSpellChainEvents([]);
      spellChainEventsRef.current = [];
      setTriggeredChainCombos([]);
      triggeredChainCombosRef.current = [];
      setNextTransmuteDcBuff(0);
      setRitualsCompletedThisRound(0);
      setAstralRevealedCards([]);
      setShowAstralRevealModal(false);
      setHandSortByPlayer({ p1: null, p2: null });
      if (!keepScores || roundNum === 1) {
        setNextMagicGainDoubled(false);
        nextMagicGainDoubledRef.current = false;
        setMatchArcaneStrain(0);
        setTotalMagicConsumed(0);
        lastMaterialTierRef.current = 'mahogany';
        setMatchDecaySeed(Math.floor(Math.random() * 0x7fffffff) + 1);
        matchManipulationsRef.current = { p1: 0, p2: 0 };
        setMatchManipulationCounts({ p1: 0, p2: 0 });
        setBattleScars([]);
        hasLoggedBattleScarsRef.current = false;
        setDiscardHistory([]);
        clearCardArtOverrides();
      }

      setPlayer1((prev) => ({
        ...prev,
        hand: p1Cards,
        hasDrawn: false,
        hasCut: false,
        hasChanneled: false,
        hasAttemptedInsight: false,
        hasInsightOnOpponent: false,
        peekedBottomCard: null,
        isStanding: false,
        isBluffing: false,
        roundsWon: keepScores ? prev.roundsWon : 0,
      }));

      setPlayer2((prev) => ({
        ...prev,
        hand: p2Cards,
        hasDrawn: false,
        hasCut: false,
        hasChanneled: false,
        hasAttemptedInsight: false,
        hasInsightOnOpponent: false,
        peekedBottomCard: null,
        isStanding: false,
        isBluffing: false,
        roundsWon: keepScores ? prev.roundsWon : 0,
      }));

      triggerInitialDealSequence();
      const modeLabel =
        activeMode === 'arcade'
          ? 'Arcade Mode (Replenished)'
          : roundNum > 1 && keepScores
          ? 'Brakebills Unleashed (Carryover Pool · No Replenish)'
          : 'Brakebills Unleashed';
      addLog(
        'system',
        'info',
        `Round ${roundNum} initiated [${modeLabel}]. Chamber Ambient: ${roundStartAmbient} / ${activeMax}. Target Threshold: ${threshold}. Drawing turns begin.`
      );
      if (roundNum === 2) {
        addLog(
          'system',
          'surge',
          'Arcane Table Decay: Hairline fractures etch into the mahogany surface as the chamber score deepens.'
        );
      } else if (roundNum >= 3) {
        addLog(
          'system',
          'surge',
          'Arcane Table Decay (Critical): Luminous fissures web across the table wood and harmonic tension surges!'
        );
      }
    },
    [jokerConfig, userStats.unlockedMilestoneIds, ambientMode, maxAmbient, addLog, triggerInitialDealSequence]
  );

  // Setup game handler
  const handleOriginalAmbientSync = useCallback(
    (nextMana: number, nextMaxMana: number, hasAttunedSight: boolean) => {
      setAmbientMagic(nextMana);
      setMaxAmbient(nextMaxMana);
      setHasPermanentSense(hasAttunedSight);
    },
    []
  );

  const handleStartGame = (config: {
    mode: GameMode;
    ruleset?: PushRuleset;
    originalTournament?: boolean;
    originalDeckId?: OriginalDeckId;
    originalAmbientMode?: AmbientMode;
    originalMaxMana?: number;
    originalAmbientDisplay?: OriginalAmbientDisplayMode;
    difficulty: AIDifficulty;
    jokerConfig: DeckJokerConfig;
    ambientMode: AmbientMode;
    initialMaxAmbient: number;
    cardBackTheme: CardBackId;
    arenaTheme: ArenaId;
    playerAvatarId: string;
    roomResonanceEnabled: boolean;
    roomResonancePaletteId: RoomResonancePaletteId;
    hideAmbientBar: boolean;
    arenaWeatherEnabled: boolean;
    weatherChoice: ArenaWeatherChoice;
    soundscapePreset: SoundscapePresetId;
    wager: Wager;
    playerName: string;
    opponentName: string;
  }) => {
    const nextRuleset: PushRuleset = config.ruleset || 'brakebills';
    const nextOriginalAmbientMode: AmbientMode = config.originalAmbientMode || 'unleashed';
    const nextOriginalMaxMana = config.originalMaxMana ?? ORIGINAL_MAX_MANA;
    const nextOriginalAmbientDisplay: OriginalAmbientDisplayMode =
      config.originalAmbientDisplay || 'atmospheric';
    const cleanJokerConfig = sanitizeJokerConfig(
      config.jokerConfig,
      userStats.unlockedMilestoneIds
    );
    clearVictorySequence();
    emoteTimersRef.current.forEach((id) => window.clearTimeout(id));
    emoteTimersRef.current = [];
    if (resonanceSurgeTimerRef.current !== null) {
      window.clearTimeout(resonanceSurgeTimerRef.current);
      resonanceSurgeTimerRef.current = null;
    }
    resonanceSurgeAmountRef.current = 0;
    lastEmoteByPlayerRef.current = {};
    setActiveEmotes([]);
    setActiveHarmonicResonance(null);
    setActiveResonanceSurgeBoost(0);
    setEmoteCooldownByPlayer({ p1: false, p2: false });
    setEchoHintByPlayer({ p1: null, p2: null });
    setPushRuleset(nextRuleset);
    setOriginalTournamentEnabled(Boolean(config.originalTournament));
    setOriginalTournamentStage(1);
    setOriginalAmbientMode(nextOriginalAmbientMode);
    setOriginalMaxMana(nextOriginalMaxMana);
    setOriginalAmbientDisplay(nextOriginalAmbientDisplay);
    setOriginalMatchSeed((s) => s + 1);
    if (config.originalDeckId) {
      handleSelectOriginalDeck(config.originalDeckId);
    }
    setGameMode(config.mode);
    setAiDifficulty(config.difficulty);
    setJokerConfig(cleanJokerConfig);
    setAmbientMode(config.ambientMode);
    setMaxAmbient(
      nextRuleset === 'original' ? nextOriginalMaxMana : config.initialMaxAmbient
    );
    if (nextRuleset === 'original') {
      setAmbientMagic(nextOriginalMaxMana);
    }
    handleSelectCardBack(config.cardBackTheme);
    handleSelectArena(config.arenaTheme);
    handleSelectAvatarId(config.playerAvatarId);
    handleToggleRoomResonance(config.roomResonanceEnabled, config.roomResonancePaletteId);
    handleToggleHideAmbientBar(config.hideAmbientBar);
    handleToggleArenaWeather(config.arenaWeatherEnabled);
    handleSelectWeatherChoice(config.weatherChoice);
    handleSelectSoundscapePreset(config.soundscapePreset);
    setWager(config.wager);
    setHasUsedSenseThisGame(false);
    setHasPermanentSense(false);
    setMatchQuestingBonusXp(0);
    setLastMatchXpReport(null);

    const opponentAvatarId =
      config.mode === 'single_player'
        ? getOpponentAvatarForDifficulty(config.difficulty).id
        : getSecondaryLocalAvatarId(config.playerAvatarId);

    setPlayer1((prev) => ({
      ...prev,
      name: config.playerName,
      avatarId: config.playerAvatarId,
      isAI: false,
      roundsWon: 0,
    }));

    setPlayer2((prev) => ({
      ...prev,
      name: config.opponentName,
      avatarId: opponentAvatarId,
      isAI: config.mode === 'single_player',
      difficulty: config.difficulty,
      roundsWon: 0,
    }));
    soundEngine.setArcaneHarmony(0, 0);

    setRoundResults([]);
    setMatchWinner(null);
    matchManipulationsRef.current = { p1: 0, p2: 0 };
    setMatchManipulationCounts({ p1: 0, p2: 0 });
    setShowSetupModal(false);

    // Smoothly fade the chamber veil open onto the live game board
    if (matchEnterTimerRef.current) window.clearTimeout(matchEnterTimerRef.current);
    setIsMatchEntering(true);
    matchEnterTimerRef.current = window.setTimeout(() => {
      setIsMatchEntering(false);
    }, 860);

    const resonanceNote = config.roomResonanceEnabled
      ? ` · Room Resonance: ${
          ROOM_RESONANCE_PALETTES[config.roomResonancePaletteId]?.name || config.roomResonancePaletteId
        }`
      : '';
    const soundscapeName =
      SOUNDSCAPE_PRESETS.find((p) => p.id === config.soundscapePreset)?.name ||
      config.soundscapePreset;

    const soundStartMax =
      nextRuleset === 'original' ? nextOriginalMaxMana : config.initialMaxAmbient;
    soundEngine.unlockAudio();
    soundEngine.startAmbientHum(
      soundStartMax,
      soundStartMax,
      false,
      1,
      0,
      0
    );

    if (nextRuleset === 'original') {
      setIsPassAndPlayShieldActive(false);
      setPhase('ROUND_START');
      addLog(
        'system',
        'info',
        `Original Mode Duel initiated (${config.mode}${
          config.originalTournament ? ' · 3-Match Tournament' : ''
        }): ${config.playerName} vs ${config.opponentName} · Soundscape: ${soundscapeName}.`
      );
      return;
    }

    addLog(
      'system',
      'info',
      `Duel initiated! Mode: ${config.mode} · ${
        config.ambientMode === 'arcade' ? 'Arcade (1000/round)' : `Brakebills Unleashed (${config.initialMaxAmbient} total)`
      }${resonanceNote} · Soundscape: ${soundscapeName}. Ante: ${config.wager.description}.`
    );
    startNewRound(
      1,
      false,
      config.ambientMode,
      config.initialMaxAmbient,
      cleanJokerConfig
    );
  };

  const handleOriginalMatchFinish = useCallback(
    (summary: OriginalMatchSummary) => {
      const won = summary.winner === 'p1';
      const xpGain = won
        ? summary.tournamentStageCompleted === 3
          ? 650
          : 180
        : 40;
      trackUserStat({
        totalMatchesPlayed: 1,
        totalWins: won ? 1 : 0,
        deanFoggWins: won && gameMode === 'single_player' && aiDifficulty === 'dean_fogg' ? 1 : 0,
        aliceWins: won && gameMode === 'single_player' && aiDifficulty === 'alice' ? 1 : 0,
        kadyWins: won && gameMode === 'single_player' && aiDifficulty === 'kady' ? 1 : 0,
        xp: xpGain,
      });
      addLog(
        'system',
        won ? 'win' : 'loss',
        `Original Mode finished: ${
          won ? player1.name : player2.name
        } won (${summary.p1Tricks}–${summary.p2Tricks} tricks${
          summary.viaHatToss ? ' via The Hat Toss' : ''
        }). +${xpGain} XP.`
      );
    },
    [trackUserStat, addLog, player1.name, player2.name, gameMode, aiDifficulty]
  );

  const handleAdvanceOriginalTournament = useCallback(() => {
    const nextStage = Math.min(3, originalTournamentStage + 1) as 1 | 2 | 3;
    const nextOpp = ORIGINAL_TOURNAMENT_ROSTER.find((r) => r.stage === nextStage);
    if (nextOpp) {
      setAiDifficulty(nextOpp.difficulty);
      setPlayer2((p) => ({
        ...p,
        name: nextOpp.name,
        difficulty: nextOpp.difficulty,
        avatarId: getOpponentAvatarForDifficulty(nextOpp.difficulty).id,
      }));
    }
    setOriginalTournamentStage(nextStage);
    setOriginalMatchSeed((s) => s + 1);
  }, [originalTournamentStage]);

  const handleRestartOriginalTournament = useCallback(() => {
    const firstOpp = ORIGINAL_TOURNAMENT_ROSTER[0];
    setAiDifficulty(firstOpp.difficulty);
    setPlayer2((p) => ({
      ...p,
      name: firstOpp.name,
      difficulty: firstOpp.difficulty,
      avatarId: getOpponentAvatarForDifficulty(firstOpp.difficulty).id,
    }));
    setOriginalTournamentStage(1);
    setOriginalMatchSeed((s) => s + 1);
  }, []);

  // Trigger mid-round Arcane Event Card effects (ambient magic fluctuation & target threshold shift)
  const triggerEventCardEffect = useCallback(
    (
      card: Card,
      actorName: string,
      sender: 'player' | 'opponent',
      keepMinimumDuringDraw: boolean = true
    ) => {
      if (!card.isEvent || card.eventTriggered) return;

      const baseAmbientDelta = card.ambientDelta || 0;
      const wasDoubled = baseAmbientDelta > 0 && nextMagicGainDoubledRef.current;
      const ambientDelta = wasDoubled ? baseAmbientDelta * 2 : baseAmbientDelta;
      if (wasDoubled) {
        setNextMagicGainDoubled(false);
        nextMagicGainDoubledRef.current = false;
      }
      const thresholdDelta = card.thresholdDelta || 0;
      const title =
        language === 'fr' ? card.eventTitleFr || card.eventTitle || 'Événement' : card.eventTitle || 'Arcane Event';

      const parts: string[] = [];

      if (ambientDelta !== 0) {
        const prevAmbient = ambientMagicRef.current;
        const rawNext = prevAmbient + ambientDelta;
        const minFloor = keepMinimumDuringDraw && prevAmbient > 100 ? 100 : 0;
        const nextAmbient = Math.max(minFloor, Math.min(maxAmbient, rawNext));
        const actualDelta = nextAmbient - prevAmbient;

        setAmbientMagic(nextAmbient);
        ambientMagicRef.current = nextAmbient;
        soundEngine.updateAmbientHum(nextAmbient, maxAmbient);

        const deltaLabel = `${actualDelta >= 0 ? '+' : ''}${actualDelta} Magic${wasDoubled ? ' (2× Chain!)' : ''}`;
        parts.push(deltaLabel);
        triggerAmbientRipple(
          actualDelta >= 0 ? 'gain' : 'loss',
          actualDelta,
          `${title}: ${deltaLabel}`
        );
      }

      if (thresholdDelta !== 0) {
        const prevTarget = targetThresholdRef.current;
        const nextTarget = Math.max(10, Math.min(38, prevTarget + thresholdDelta));
        setTargetThreshold(nextTarget);
        targetThresholdRef.current = nextTarget;
        parts.push(
          language === 'fr'
            ? `Seuil ${prevTarget} → ${nextTarget}`
            : `Target ${prevTarget} → ${nextTarget}`
        );
      }

      pulseRoomSurge();
      emitTableBurst(
        ambientDelta < 0 ? 'transmute_fail' : 'transmute_success',
        sender === 'player' ? 'bottom' : 'top'
      );
      maybeRecordBattleScar(
        card,
        'event_draw',
        sender === 'player' ? 'bottom_hand' : 'top_hand'
      );
      if (Math.abs(ambientDelta) >= 200 || Math.abs(thresholdDelta) >= 3) {
        const rippleIntensity =
          Math.abs(ambientDelta) >= 250 || Math.abs(thresholdDelta) >= 4 ? 1.32 : 1.1;
        triggerTableEventRipple(card, rippleIntensity);
      }
      if (ambientDelta < 0) {
        soundEngine.playSurgeFailure();
      } else {
        soundEngine.playMagicChime();
      }

      const effectText = parts.join(' · ');
      addLog(
        sender,
        'surge',
        `${actorName} triggered Event Card "${title}"! (${effectText})`,
        language === 'fr'
          ? 'La résonance de la chambre a muté en pleine manche.'
          : 'Chamber resonance shifted mid-round.'
      );

      if (eventBannerTimerRef.current) window.clearTimeout(eventBannerTimerRef.current);
      setActiveEventBanner({
        id: 'evt_banner_' + Math.random().toString(36).substring(2, 8),
        actorName,
        title,
        effectText,
      });
      eventBannerTimerRef.current = window.setTimeout(() => {
        setActiveEventBanner(null);
      }, 3600);
    },
    [language, maxAmbient, pulseRoomSurge, emitTableBurst, maybeRecordBattleScar, triggerTableEventRipple, addLog]
  );

  // Turn transitions: after both draw, move to manipulation round 1
  const checkPhaseTransition = useCallback(() => {
    if (phase === 'PHASE_DRAW') {
      if ((player1.hasDrawn || player1.hasCut) && (player2.hasDrawn || player2.hasCut)) {
        setPhase('PHASE_MANIPULATE');
        setManipulationRound(1);
        setP1ManipulatedThisRound(false);
        setP2ManipulatedThisRound(false);
        setActivePlayerId('p1');
        addLog(
          'system',
          'info',
          'Phase 2: Manipulation Round 1 of 2 begins. Magicians may spend 150 ambient magic to alter an opponent card (DC 10 for Δ≤3, DC 15 for Δ≥4) or use Insight to perceive their score.'
        );
      }
    } else if (phase === 'PHASE_MANIPULATE') {
      if (player1.isStanding && player2.isStanding) {
        setPhase('PHASE_REVEAL');
      }
    }
  }, [phase, player1.hasDrawn, player1.hasCut, player1.isStanding, player2.hasDrawn, player2.hasCut, player2.isStanding, addLog]);

  useEffect(() => {
    checkPhaseTransition();
  }, [checkPhaseTransition]);

  // Advance manipulation turn between the 2 rounds of manipulation
  const advanceManipulationTurn = useCallback((actorId: 'p1' | 'p2') => {
    if (actorId === 'p1') {
      setP1ManipulatedThisRound(true);
      if (player2.isStanding) {
        if (manipulationRound === 1) {
          setManipulationRound(2);
          setP1ManipulatedThisRound(false);
          setP2ManipulatedThisRound(false);
          setActivePlayerId('p1');
          addLog('system', 'info', 'Phase 2: Manipulation Round 2 of 2 begins.');
        } else {
          setPhase('PHASE_REVEAL');
        }
      } else {
        if (gameMode === 'pass_and_play') setIsPassAndPlayShieldActive(true);
        setActivePlayerId('p2');
      }
    } else {
      // actorId === 'p2'
      setP2ManipulatedThisRound(true);
      if (manipulationRound === 1) {
        setManipulationRound(2);
        setP1ManipulatedThisRound(false);
        setP2ManipulatedThisRound(false);
        if (player1.isStanding && !player2.isStanding) {
          setActivePlayerId('p2');
        } else {
          if (gameMode === 'pass_and_play') setIsPassAndPlayShieldActive(true);
          setActivePlayerId('p1');
        }
        addLog(
          'system',
          'info',
          'Phase 2: Manipulation Round 2 of 2 begins. Final opportunity to alter cards before runic revelation.'
        );
      } else {
        setPhase('PHASE_REVEAL');
      }
    }
  }, [manipulationRound, player1.isStanding, player2.isStanding, gameMode, addLog]);

  // AI Turn Loop
  useEffect(() => {
    if (
      pushRuleset !== 'brakebills' ||
      gameMode !== 'single_player' ||
      phase === 'PHASE_REVEAL' ||
      phase === 'ROUND_OVER' ||
      phase === 'MATCH_OVER'
    ) {
      return;
    }

    if (activePlayerId === 'p2' && !player2.isStanding) {
      const timer = setTimeout(() => {
        executeAITurn();
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [pushRuleset, activePlayerId, phase, gameMode, player2.isStanding]);

  // Execute AI action
  const executeAITurn = () => {
    const decision = decideAIAction(
      player2.hand,
      ambientMagic,
      targetThreshold,
      player2.hasCut,
      player2.hasDrawn,
      p2ManipulatedThisRound,
      Boolean(player2.hasInsightOnOpponent),
      player1.hand,
      aiDifficulty,
      manipulationRound,
      ambientMode,
      deck.length,
      Boolean(player2.peekedBottomCard),
      spellChainEventsRef.current,
      triggeredChainCombosRef.current,
      cutPile[cutPile.length - 1] ?? null
    );

    if (phase === 'PHASE_DRAW') {
      let cardDrawn: Card | undefined;
      let usedCut = false;

      // Guarantee drawing or cutting a card
      if (decision.type === 'cut' && cutPile.length > 0) {
        cardDrawn = cutPile[cutPile.length - 1];
        setCutPile((cp) => cp.slice(0, -1));
        usedCut = true;
        soundEngine.playCardCut();
        addLog('opponent', 'draw', `${player2.name} cut the deck, seizing the cut card.`);
      } else if (deck.length > 0) {
        cardDrawn = deck[deck.length - 1];
        setDeck((d) => d.slice(0, -1));
        usedCut = false;
        soundEngine.playCardSnap();
        addLog('opponent', 'draw', `${player2.name} drew a card from the deck.`);
      } else if (cutPile.length > 0) {
        cardDrawn = cutPile[cutPile.length - 1];
        setCutPile((cp) => cp.slice(0, -1));
        usedCut = true;
        soundEngine.playCardCut();
        addLog('opponent', 'draw', `${player2.name} seized card from cut pile.`);
      }

      setPlayer2((p) => ({
        ...p,
        hand: cardDrawn ? [...p.hand, { ...cardDrawn, faceUp: false, eventTriggered: true }] : p.hand,
        hasDrawn: !usedCut,
        hasCut: usedCut,
      }));
      if (cardDrawn) {
        triggerSingleCardSlide(cardDrawn.id, usedCut ? 'cut' : 'deck', 'top');
        launchCardFlightTrail(usedCut ? 'cut' : 'deck', 'top', cardDrawn, true);
        maybeRecordBattleScar(
          cardDrawn,
          usedCut ? 'cut' : 'draw',
          usedCut ? 'cut_to_top' : 'deck_to_top'
        );
        if (cardDrawn.isEvent) {
          triggerEventCardEffect(cardDrawn, player2.name, 'opponent', true);
        }
      }

      // Check if both players have now completed Phase 1
      if (player1.hasDrawn || player1.hasCut) {
        setPhase('PHASE_MANIPULATE');
        setManipulationRound(1);
        setP1ManipulatedThisRound(false);
        setP2ManipulatedThisRound(false);
        addLog(
          'system',
          'info',
          'Phase 2: Manipulation Round 1 of 2 begins. Magicians may spend 150 magic to change an opponent card or use Insight.'
        );
      }
      setActivePlayerId('p1');
    } else if (phase === 'PHASE_MANIPULATE') {
      if (decision.type === 'insight') {
        incrementManipulationCount('p2', player2.name);
        const cost = 150;
        const newAmbient = Math.max(0, ambientMagic - cost);
        setAmbientMagic(newAmbient);
        soundEngine.updateAmbientHum(newAmbient, maxAmbient);
        soundEngine.playInsightCheck();
        triggerAmbientRipple('loss', -cost, '-150 Magic: AI Insight');
        setPlayer2((p) => ({ ...p, hasAttemptedInsight: true, hasInsightOnOpponent: true }));
        const p1Eval = calculateHandTotal(player1.hand);
        addLog(
          'opponent',
          'insight',
          `${player2.name} channeled 150 ambient magic for Insight: Pierced your mental shield to perceive your score (${p1Eval.total})!`
        );

        if (newAmbient <= 0) {
          setPhase('PHASE_REVEAL');
          addLog('system', 'loss', `All ambient magic has dissipated (0 / ${maxAmbient})! The round ends immediately and cards are unveiled!`);
          return;
        }

        advanceManipulationTurn('p2');
      } else if (decision.type === 'play_event') {
        const targetEvt =
          player2.hand.find((c) => c.id === decision.targetCardId && c.isEvent) ||
          player2.hand.find((c) => c.isEvent);
        if (targetEvt) {
          handleCastEventCard('p2', targetEvt, true);
        } else {
          advanceManipulationTurn('p2');
        }
      } else if (decision.type === 'whispers') {
        handleExecuteRunicWhispers('p2', true);
      } else if (decision.type === 'blink') {
        handleExecuteBlink('p2');
      } else if (decision.type === 'change_opponent' || decision.type === 'change_own') {
        const aiFatiguePenalty = matchManipulationsRef.current.p2 > 3 ? 2 : 0;
        incrementManipulationCount('p2', player2.name);

        const extraWager = decision.extraMagicWager || 0;
        const cost = 150 + extraWager;
        const newAmbient = Math.max(0, ambientMagic - cost);
        setAmbientMagic(newAmbient);
        soundEngine.updateAmbientHum(newAmbient, maxAmbient);
        triggerAmbientRipple('loss', -cost, `-${cost} Magic: AI Transmutation`);
        pulseRoomSurge();

        const isTargetOpponent = decision.type === 'change_opponent';
        const targetList = isTargetOpponent ? player1.hand : player2.hand;
        const targetCard = targetList.find((c) => c.id === decision.targetCardId) || targetList[0];
        const targetVal = decision.targetNewValue || (targetCard.value <= 5 ? 9 : 2);

        // Hide the DC: diff <= 3 is DC 10, diff >= 4 is DC 15 (+2 if Arcane Fatigue active)
        // Every 50 magic wagered reduces DC by 1
        const diff = Math.abs(targetVal - targetCard.value);
        const baseDC = diff <= 3 ? 10 : 15;
        const dcBonus = Math.floor(extraWager / 50);
        const hiddenDC = Math.max(2, baseDC + aiFatiguePenalty - dcBonus);
        const roll = Math.floor(Math.random() * 20) + 1;
        const success = roll >= hiddenDC;
        const bonusDetail = dcBonus > 0 ? ` (+${extraWager} magic wagered for -${dcBonus} DC)` : '';
        emitTableBurst(success ? 'transmute_success' : 'transmute_fail', isTargetOpponent ? 'bottom' : 'top');
        maybeRecordBattleScar(
          targetCard,
          success ? 'transmute' : 'transmute_fail',
          isTargetOpponent ? 'bottom_hand' : 'top_hand',
          !success
        );

        if (success) {
          triggerCardBurn(
            targetCard,
            'card_transmuted',
            isTargetOpponent ? 'bottom' : 'top',
            targetVal
          );
          triggerArcaneRipple(targetCard, isTargetOpponent ? 'bottom' : 'top');
          recordDiscardHistory([
            {
              card: {
                ...targetCard,
                value: targetVal,
                originalValue: targetCard.value,
                isTransmuted: true,
              },
              kind: 'transmuted',
              actorName: player2.name,
              previousValue: targetCard.value,
              newValue: targetVal,
            },
          ]);
          soundEngine.playMagicChime();
          soundEngine.playTransmutationSpectralEcho(targetVal);
          const aiTrRecord = {
            id: `tr_ai_${targetCard.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            previousValue: targetCard.value,
            newValue: targetVal,
            actorName: player2.name,
            round: currentRound,
            timestamp: Date.now(),
          };
          if (isTargetOpponent) {
            setPlayer1((p) => ({
              ...p,
              hand: p.hand.map((c) =>
                c.id === targetCard.id
                  ? {
                      ...c,
                      value: targetVal,
                      originalValue: c.originalValue ?? c.value,
                      transmutationHistory: [...(c.transmutationHistory ?? []), aiTrRecord],
                      isTransmuted: true,
                    }
                  : c
              ),
            }));
            addLog(
              'opponent',
              'magic',
              `${player2.name} channeled ${cost} ambient magic${bonusDetail} to alter your card (Roll: ${roll}): SUCCESS! Your card was transmuted into ${targetVal}!`,
              `Chamber ambient reduced to ${newAmbient}.`
            );
          } else {
            setPlayer2((p) => ({
              ...p,
              hand: p.hand.map((c) =>
                c.id === targetCard.id
                  ? {
                      ...c,
                      value: targetVal,
                      originalValue: c.originalValue ?? c.value,
                      transmutationHistory: [...(c.transmutationHistory ?? []), aiTrRecord],
                      isTransmuted: true,
                    }
                  : c
              ),
            }));
            addLog(
              'opponent',
              'magic',
              `${player2.name} channeled ${cost} ambient magic${bonusDetail} to tune their own card (Roll: ${roll}): SUCCESS! Card transmuted into ${targetVal}.`,
              `Chamber ambient reduced to ${newAmbient}.`
            );
          }
        } else {
          soundEngine.playSurgeFailure();
          addLog(
            'opponent',
            'magic',
            `${player2.name} channeled ${cost} ambient magic${bonusDetail} to alter a card (Roll: ${roll}): FAILED! The atmospheric weave repelled the spell.`,
            `Chamber ambient reduced to ${newAmbient}.`
          );
        }

        if (newAmbient <= 0) {
          setPhase('PHASE_REVEAL');
          addLog('system', 'loss', `All ambient magic in the chamber has dissipated (0 / ${maxAmbient})! The round ends immediately and cards are unveiled!`);
          return;
        }

        advanceManipulationTurn('p2');
      } else {
        // Stand / Pass
        setPlayer2((p) => ({ ...p, isStanding: true }));
        addLog('opponent', 'info', `${player2.name} declared: 'Stand and Focus' to conserve chamber magic.`);
        advanceManipulationTurn('p2');
      }
    }
  };

  // Player 1 Actions
  const performPlayerDraw = (skipFlight: boolean = false) => {
    let drawn: Card | undefined;
    let usedCutFallback = false;
    if (deck.length > 0) {
      drawn = deck[deck.length - 1];
      setDeck((d) => d.slice(0, -1));
    } else if (cutPile.length > 0) {
      drawn = cutPile[cutPile.length - 1];
      setCutPile((cp) => cp.slice(0, -1));
      usedCutFallback = true;
    }
    if (!drawn) return;

    setPlayer1((p) => ({
      ...p,
      hand: [...p.hand, { ...drawn, faceUp: true, eventTriggered: true }],
      hasDrawn: true,
    }));
    setHandSortByPlayer((prev) => ({ ...prev, p1: null }));
    triggerSingleCardSlide(drawn.id, usedCutFallback ? 'cut' : 'deck', 'bottom');
    if (!skipFlight) {
      launchCardFlightTrail(usedCutFallback ? 'cut' : 'deck', 'bottom', drawn, false);
    }
    soundEngine.playCardSnap();
    addLog('player', 'draw', `${player1.name} drew a standard card from the deck.`);
    maybeRecordBattleScar(
      drawn,
      'draw',
      usedCutFallback ? 'cut_to_bottom' : 'deck_to_bottom'
    );
    if (drawn.isEvent) {
      triggerEventCardEffect(drawn, player1.name, 'player', true);
    }

    if (player2.hasDrawn || player2.hasCut) {
      setPhase('PHASE_MANIPULATE');
      setManipulationRound(1);
      setP1ManipulatedThisRound(false);
      setP2ManipulatedThisRound(false);
      addLog('system', 'info', 'Phase 2: Manipulation Round 1 of 2 begins. Magicians may spend 150 magic to change an opponent card or use Insight.');
    }

    if (gameMode === 'pass_and_play') {
      setIsPassAndPlayShieldActive(true);
    }
    setActivePlayerId('p2');
  };

  const handlePlayerDraw = () => performPlayerDraw(false);

  const performPlayerCut = (skipFlight: boolean = false) => {
    let cutCard: Card | undefined;
    let usedDeckFallback = false;
    if (cutPile.length > 0) {
      cutCard = cutPile[cutPile.length - 1];
      setCutPile((cp) => cp.slice(0, -1));
    } else if (deck.length > 0) {
      cutCard = deck[deck.length - 1];
      setDeck((d) => d.slice(0, -1));
      usedDeckFallback = true;
    }
    if (!cutCard) return;

    setPlayer1((p) => ({
      ...p,
      hand: [...p.hand, { ...cutCard, faceUp: true, eventTriggered: true }],
      hasCut: true,
    }));
    setHandSortByPlayer((prev) => ({ ...prev, p1: null }));
    triggerSingleCardSlide(cutCard.id, usedDeckFallback ? 'deck' : 'cut', 'bottom');
    if (!skipFlight) {
      launchCardFlightTrail(usedDeckFallback ? 'deck' : 'cut', 'bottom', cutCard, false);
    }
    soundEngine.playCardCut();
    addLog('player', 'draw', `${player1.name} cut the deck and claimed the top cut card.`);
    maybeRecordBattleScar(
      cutCard,
      'cut',
      usedDeckFallback ? 'deck_to_bottom' : 'cut_to_bottom'
    );
    if (cutCard.isEvent) {
      triggerEventCardEffect(cutCard, player1.name, 'player', true);
    }

    if (player2.hasDrawn || player2.hasCut) {
      setPhase('PHASE_MANIPULATE');
      setManipulationRound(1);
      setP1ManipulatedThisRound(false);
      setP2ManipulatedThisRound(false);
      addLog('system', 'info', 'Phase 2: Manipulation Round 1 of 2 begins. Magicians may spend 150 magic to change an opponent card or use Insight.');
    }

    if (gameMode === 'pass_and_play') {
      setIsPassAndPlayShieldActive(true);
    }
    setActivePlayerId('p2');
  };

  const handlePlayerCut = () => performPlayerCut(false);

  // Player 2 Actions (for Pass & Play)
  const performPlayer2Draw = (skipFlight: boolean = false) => {
    let drawn: Card | undefined;
    let usedCutFallback = false;
    if (deck.length > 0) {
      drawn = deck[deck.length - 1];
      setDeck((d) => d.slice(0, -1));
    } else if (cutPile.length > 0) {
      drawn = cutPile[cutPile.length - 1];
      setCutPile((cp) => cp.slice(0, -1));
      usedCutFallback = true;
    }
    if (!drawn) return;

    setPlayer2((p) => ({
      ...p,
      hand: [...p.hand, { ...drawn, faceUp: true, eventTriggered: true }],
      hasDrawn: true,
    }));
    setHandSortByPlayer((prev) => ({ ...prev, p2: null }));
    const targetSide = gameMode === 'pass_and_play' ? 'bottom' : 'top';
    triggerSingleCardSlide(drawn.id, usedCutFallback ? 'cut' : 'deck', targetSide);
    if (!skipFlight) {
      launchCardFlightTrail(usedCutFallback ? 'cut' : 'deck', targetSide, drawn, false);
    }
    soundEngine.playCardSnap();
    addLog('opponent', 'draw', `${player2.name} drew a standard card.`);
    maybeRecordBattleScar(
      drawn,
      'draw',
      usedCutFallback
        ? targetSide === 'top'
          ? 'cut_to_top'
          : 'cut_to_bottom'
        : targetSide === 'top'
        ? 'deck_to_top'
        : 'deck_to_bottom'
    );
    if (drawn.isEvent) {
      triggerEventCardEffect(drawn, player2.name, 'opponent', true);
    }

    if (player1.hasDrawn || player1.hasCut) {
      setPhase('PHASE_MANIPULATE');
      setManipulationRound(1);
      setP1ManipulatedThisRound(false);
      setP2ManipulatedThisRound(false);
      addLog('system', 'info', 'Phase 2: Manipulation Round 1 of 2 begins. Magicians may spend 150 magic to change an opponent card or use Insight.');
    }

    if (gameMode === 'pass_and_play') {
      setIsPassAndPlayShieldActive(true);
    }
    setActivePlayerId('p1');
  };

  const handlePlayer2Draw = () => performPlayer2Draw(false);

  const performPlayer2Cut = (skipFlight: boolean = false) => {
    let cutCard: Card | undefined;
    let usedDeckFallback = false;
    if (cutPile.length > 0) {
      cutCard = cutPile[cutPile.length - 1];
      setCutPile((cp) => cp.slice(0, -1));
    } else if (deck.length > 0) {
      cutCard = deck[deck.length - 1];
      setDeck((d) => d.slice(0, -1));
      usedDeckFallback = true;
    }
    if (!cutCard) return;

    setPlayer2((p) => ({
      ...p,
      hand: [...p.hand, { ...cutCard, faceUp: true, eventTriggered: true }],
      hasCut: true,
    }));
    setHandSortByPlayer((prev) => ({ ...prev, p2: null }));
    const targetSide = gameMode === 'pass_and_play' ? 'bottom' : 'top';
    triggerSingleCardSlide(cutCard.id, usedDeckFallback ? 'deck' : 'cut', targetSide);
    if (!skipFlight) {
      launchCardFlightTrail(usedDeckFallback ? 'deck' : 'cut', targetSide, cutCard, false);
    }
    soundEngine.playCardCut();
    addLog('opponent', 'draw', `${player2.name} cut the deck.`);
    maybeRecordBattleScar(
      cutCard,
      'cut',
      usedDeckFallback
        ? targetSide === 'top'
          ? 'deck_to_top'
          : 'deck_to_bottom'
        : targetSide === 'top'
        ? 'cut_to_top'
        : 'cut_to_bottom'
    );
    if (cutCard.isEvent) {
      triggerEventCardEffect(cutCard, player2.name, 'opponent', true);
    }

    if (player1.hasDrawn || player1.hasCut) {
      setPhase('PHASE_MANIPULATE');
      setManipulationRound(1);
      setP1ManipulatedThisRound(false);
      setP2ManipulatedThisRound(false);
      addLog('system', 'info', 'Phase 2: Manipulation Round 1 of 2 begins. Magicians may spend 150 magic to change an opponent card or use Insight.');
    }

    if (gameMode === 'pass_and_play') {
      setIsPassAndPlayShieldActive(true);
    }
    setActivePlayerId('p1');
  };

  const handlePlayer2Cut = () => performPlayer2Cut(false);

  // Magic Transmutation: Change Opponent Card or Own Card
  const handleTransmuteCard = (
    actorId: 'p1' | 'p2',
    targetCardId: string,
    isOpponentCard: boolean,
    targetValue: number,
    success: boolean,
    roll: number,
    diff: number,
    totalCost: number = 150,
    dcBonus: number = 0
  ) => {
    setShowChannelModal(false);
    setNextTransmuteDcBuff(0);
    const cost = totalCost;
    const newAmbient = Math.max(0, ambientMagic - cost);
    setAmbientMagic(newAmbient);
    soundEngine.updateAmbientHum(newAmbient, maxAmbient);
    triggerAmbientRipple('loss', -cost, `-${cost} Magic: Transmutation`);
    pulseRoomSurge();

    const actor = actorId === 'p1' ? player1 : player2;
    incrementManipulationCount(actorId, actor.name);
    const targetPlayer = isOpponentCard
      ? (actorId === 'p1' ? player2 : player1)
      : (actorId === 'p1' ? player1 : player2);
    const targetCard = targetPlayer.hand.find((c) => c.id === targetCardId);
    const targetVisualSide: 'top' | 'bottom' =
      gameMode === 'pass_and_play'
        ? targetPlayer.id === activePlayerId
          ? 'bottom'
          : 'top'
        : targetPlayer.id === 'p1'
        ? 'bottom'
        : 'top';

    const bonusDetail = dcBonus > 0 ? ` (+${cost - 150} magic wagered for -${dcBonus} DC)` : '';
    maybeRecordBattleScar(
      targetCard,
      success ? 'transmute' : 'transmute_fail',
      targetVisualSide === 'bottom' ? 'bottom_hand' : 'top_hand',
      !success
    );

    if (success) {
      if (targetCard) {
        triggerCardBurn(targetCard, 'card_transmuted', targetVisualSide, targetValue);
        triggerArcaneRipple(targetCard, targetVisualSide);
        recordDiscardHistory([
          {
            card: {
              ...targetCard,
              value: targetValue,
              originalValue: targetCard.value,
              isTransmuted: true,
            },
            kind: 'transmuted',
            actorName: actor.name,
            previousValue: targetCard.value,
            newValue: targetValue,
          },
        ]);
      }
      emitTableBurst('transmute_success', targetVisualSide);
      soundEngine.playMagicChime();
      soundEngine.playTransmutationSpectralEcho(targetValue);
      const playerTrRecord = {
        id: `tr_pl_${targetCardId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        previousValue: targetCard?.value ?? 0,
        newValue: targetValue,
        actorName: actor.name,
        round: currentRound,
        timestamp: Date.now(),
      };
      const updater = (prev: PlayerState) => ({
        ...prev,
        hasChanneled: true,
        hand: prev.hand.map((c) =>
          c.id === targetCardId
            ? {
                ...c,
                originalValue: c.originalValue ?? c.value,
                value: targetValue,
                transmutationHistory: [...(c.transmutationHistory ?? []), playerTrRecord],
                isTransmuted: true,
              }
            : c
        ),
      });

      if (targetPlayer.id === 'p1') setPlayer1(updater);
      else setPlayer2(updater);

      addLog(
        actorId === 'p1' ? 'player' : 'opponent',
        'magic',
        `${actor.name} channeled ${cost} ambient magic${bonusDetail} to alter ${targetPlayer.name}'s card (Roll: ${roll}): SUCCESS! Card value shifted to ${targetValue}!`,
        `Chamber ambient reduced to ${newAmbient}.`
      );
    } else {
      emitTableBurst('transmute_fail', isOpponentCard ? 'top' : 'bottom');
      soundEngine.playSurgeFailure();
      addLog(
        actorId === 'p1' ? 'player' : 'opponent',
        'magic',
        `${actor.name} channeled ${cost} ambient magic${bonusDetail} to alter ${targetPlayer.name}'s card (Roll: ${roll}): FAILED! The atmospheric weave repelled the spell. Card unchanged.`,
        `Chamber ambient reduced to ${newAmbient}.`
      );
    }

    if (actorId === 'p1') {
      trackUserStat({
        totalMagicChanneled: cost,
        totalTransmutations: success ? 1 : 0,
      });
    }

    // If there is no ambient magic remaining, the round ends. And the cards are shown.
    if (newAmbient <= 0) {
      setPhase('PHASE_REVEAL');
      addLog('system', 'loss', `All ambient magic in the chamber has dissipated (0 / ${maxAmbient})! The round ends immediately and cards are unveiled!`);
      return;
    }

    advanceManipulationTurn(actorId);
  };

  // Insight Execution (costs 150 ambient magic to see other person score)
  const handleExecuteInsight = (actorId: 'p1' | 'p2') => {
    setShowInsightModal(false);
    const cost = 150;
    const newAmbient = Math.max(0, ambientMagic - cost);
    setAmbientMagic(newAmbient);
    soundEngine.updateAmbientHum(newAmbient, maxAmbient);
    soundEngine.playInsightCheck();
    triggerAmbientRipple('loss', -cost, '-150 Magic: Insight Pierced');

    const actor = actorId === 'p1' ? player1 : player2;
    incrementManipulationCount(actorId, actor.name);
    const opponent = actorId === 'p1' ? player2 : player1;
    const opponentEval = calculateHandTotal(opponent.hand);

    if (actorId === 'p1') {
      trackUserStat({
        totalMagicChanneled: 150,
        totalInsightsUsed: 1,
      });
      setPlayer1((p) => ({ ...p, hasAttemptedInsight: true, hasInsightOnOpponent: true }));
      addLog(
        'player',
        'insight',
        `${player1.name} channeled 150 ambient magic for Insight: Unveiled ${player2.name}'s score (${opponentEval.total}) and cards!`,
        `Chamber ambient reduced to ${newAmbient}.`
      );
    } else {
      setPlayer2((p) => ({ ...p, hasAttemptedInsight: true, hasInsightOnOpponent: true }));
      addLog(
        'opponent',
        'insight',
        `${player2.name} channeled 150 ambient magic for Insight: Pierced your mental shield to discover your score (${opponentEval.total})!`,
        `Chamber ambient reduced to ${newAmbient}.`
      );
    }

    // If there is no ambient magic remaining, the round ends. And the cards are shown.
    if (newAmbient <= 0) {
      setPhase('PHASE_REVEAL');
      addLog('system', 'loss', `All ambient magic in the chamber has dissipated (0 / ${maxAmbient})! The round ends immediately and cards are unveiled!`);
    }
  };

  // Runic Whispers Execution (50 ambient magic to peek at the bottom-most card of the deck)
  const handleExecuteRunicWhispers = (actorId: 'p1' | 'p2', advanceAfterAI: boolean = false) => {
    const WHISPERS_COST = 50;
    const actor = actorId === 'p1' ? player1 : player2;
    if (actor.peekedBottomCard || deck.length === 0 || ambientMagicRef.current < WHISPERS_COST) return;

    incrementManipulationCount(actorId, actor.name);
    const bottomCard = deck[0];
    const newAmbient = Math.max(0, ambientMagicRef.current - WHISPERS_COST);
    setAmbientMagic(newAmbient);
    ambientMagicRef.current = newAmbient;
    soundEngine.updateAmbientHum(newAmbient, maxAmbient);
    soundEngine.playRunicWhispers();
    triggerAmbientRipple('loss', -WHISPERS_COST, '-50 Magic: Runic Whispers');

    const burstSide: 'top' | 'bottom' =
      gameMode === 'single_player' && actorId === 'p2' ? 'top' : 'bottom';
    emitTableBurst('draw', burstSide);

    if (actorId === 'p1') {
      trackUserStat({ totalMagicChanneled: WHISPERS_COST });
      setPlayer1((p) => ({ ...p, peekedBottomCard: bottomCard }));
    } else {
      setPlayer2((p) => ({ ...p, peekedBottomCard: bottomCard }));
    }

    addLog(
      actorId === 'p1' ? 'player' : 'opponent',
      'insight',
      `${actor.name} channeled 50 ambient magic for Runic Whispers: Secretly scryed the bottom-most card of the deck.`,
      `Chamber ambient reduced to ${newAmbient}.`
    );

    if (newAmbient <= 0) {
      addLog(
        'system',
        'loss',
        `All ambient magic in the chamber has dissipated (0 / ${maxAmbient})! The round ends immediately and cards are unveiled!`
      );
      if (advanceAfterAI) {
        setPhase('PHASE_REVEAL');
      }
      return;
    }

    if (advanceAfterAI) {
      advanceManipulationTurn(actorId);
    }
  };

  const handleCloseWhispersModal = () => {
    setShowWhispersModal(false);
    if (ambientMagicRef.current <= 0 && phase === 'PHASE_MANIPULATE') {
      setPhase('PHASE_REVEAL');
    }
  };

  // Spell Chain Execution: Invoke an Event card from hand during PHASE_MANIPULATE & trigger synergistic combos
  const handleCastEventCard = (actorId: 'p1' | 'p2', card: Card, advanceAfterAI: boolean = false) => {
    if (!card.isEvent || phase !== 'PHASE_MANIPULATE') return;

    if (!advanceAfterAI) {
      setShowSpellChainModal(false);
    }

    const actor = actorId === 'p1' ? player1 : player2;
    const sender: 'player' | 'opponent' = actorId === 'p1' ? 'player' : 'opponent';
    const isEcho = Boolean(card.eventTriggered);
    incrementManipulationCount(actorId, actor.name);

    const cardVisualSide: 'top' | 'bottom' =
      gameMode === 'pass_and_play'
        ? actorId === activePlayerId
          ? 'bottom'
          : 'top'
        : actorId === 'p1'
        ? 'bottom'
        : 'top';
    triggerCardBurn(card, 'event_played', cardVisualSide);

    // Move played Event card out of hand into the cut pile & discard history
    const playedCard: Card = { ...card, faceUp: true, eventTriggered: true };
    recordDiscardHistory([
      {
        card: playedCard,
        kind: 'burned',
        actorName: actor.name,
      },
    ]);
    if (actorId === 'p1') {
      setPlayer1((p) => ({ ...p, hand: p.hand.filter((c) => c.id !== card.id) }));
    } else {
      setPlayer2((p) => ({ ...p, hand: p.hand.filter((c) => c.id !== card.id) }));
    }
    setCutPile((cp) => [...cp, playedCard]);

    // 1. Apply individual Event card effect (100% Full Charge or 50% Echo if already triggered on draw)
    const rawAmbient = card.ambientDelta || 0;
    const baseAmbientDelta = isEcho ? Math.trunc(rawAmbient * 0.5) : rawAmbient;
    const consumedDoubler = baseAmbientDelta > 0 && nextMagicGainDoubledRef.current;
    const effectiveAmbientDelta = consumedDoubler ? baseAmbientDelta * 2 : baseAmbientDelta;
    if (consumedDoubler) {
      setNextMagicGainDoubled(false);
      nextMagicGainDoubledRef.current = false;
    }

    const rawThreshold = card.thresholdDelta || 0;
    const effectiveThresholdDelta = isEcho
      ? rawThreshold > 0
        ? Math.max(1, Math.round(rawThreshold * 0.5))
        : rawThreshold < 0
        ? Math.min(-1, Math.round(rawThreshold * 0.5))
        : 0
      : rawThreshold;

    let runningAmbient = ambientMagicRef.current;
    let runningThreshold = targetThresholdRef.current;
    const summaryParts: string[] = [];

    if (effectiveAmbientDelta !== 0) {
      const nextAmb = Math.max(0, Math.min(maxAmbient, runningAmbient + effectiveAmbientDelta));
      const actualDelta = nextAmb - runningAmbient;
      runningAmbient = nextAmb;
      summaryParts.push(`${actualDelta >= 0 ? '+' : ''}${actualDelta} Magic${consumedDoubler ? ' (2×!)' : ''}`);
      triggerAmbientRipple(actualDelta >= 0 ? 'gain' : 'loss', actualDelta, `${card.eventTitle}: ${actualDelta >= 0 ? '+' : ''}${actualDelta}`);
    }

    if (effectiveThresholdDelta !== 0) {
      const nextT = Math.max(10, Math.min(38, runningThreshold + effectiveThresholdDelta));
      summaryParts.push(
        language === 'fr' ? `Seuil ${runningThreshold}→${nextT}` : `Target ${runningThreshold}→${nextT}`
      );
      runningThreshold = nextT;
    }

    // 2. Append to active Chamber Spell Chain and evaluate combo pairs
    const priorChain = spellChainEventsRef.current;
    const matchedCombo = card.eventKey
      ? findSpellChainCombo(priorChain, card.eventKey, triggeredChainCombosRef.current)
      : null;

    if (card.eventKey) {
      const nextEntry: SpellChainEntry = {
        cardId: card.id,
        eventKey: card.eventKey,
        title: card.eventTitle || 'Event',
        titleFr: card.eventTitleFr || card.eventTitle || 'Événement',
        actorId,
        actorName: actor.name,
      };
      const updatedChain = [...priorChain, nextEntry];
      setSpellChainEvents(updatedChain);
      spellChainEventsRef.current = updatedChain;
    }

    let comboHeadline = '';
    if (matchedCombo) {
      const updatedCombos = [...triggeredChainCombosRef.current, matchedCombo.id];
      setTriggeredChainCombos(updatedCombos);
      triggeredChainCombosRef.current = updatedCombos;

      if (matchedCombo.bonusMagic > 0) {
        const nextAmb = Math.max(0, Math.min(maxAmbient, runningAmbient + matchedCombo.bonusMagic));
        runningAmbient = nextAmb;
        summaryParts.push(`+${matchedCombo.bonusMagic} Combo Magic`);
      }

      if (matchedCombo.targetNudgeToCaster > 0) {
        const remainingHand = actor.hand.filter((c) => c.id !== card.id);
        const casterEval = calculateHandTotal(remainingHand);
        const diffToTarget = casterEval.total - runningThreshold;
        const step =
          Math.sign(diffToTarget) * Math.min(matchedCombo.targetNudgeToCaster, Math.abs(diffToTarget));
        if (step !== 0) {
          const nudged = Math.max(10, Math.min(38, runningThreshold + step));
          summaryParts.push(
            language === 'fr' ? `Seuil Aligné ${runningThreshold}→${nudged}` : `Target Nudged ${runningThreshold}→${nudged}`
          );
          runningThreshold = nudged;
        }
      }

      if (matchedCombo.doublesNextMagicGain) {
        setNextMagicGainDoubled(true);
        nextMagicGainDoubledRef.current = true;
        summaryParts.push(language === 'fr' ? 'Prochain Gain ×2 Amorçé' : '2× Next Magic Gain Primed');
      }

      if (matchedCombo.nextTransmuteDcReduction > 0) {
        setNextTransmuteDcBuff((prev) => prev + matchedCombo.nextTransmuteDcReduction);
        summaryParts.push(
          language === 'fr'
            ? `Transmutation -${matchedCombo.nextTransmuteDcReduction} DD`
            : `Next Transmute -${matchedCombo.nextTransmuteDcReduction} DC`
        );
      }

      comboHeadline = language === 'fr' ? matchedCombo.nameFr : matchedCombo.name;
    }

    // Commit chamber ambient & threshold updates
    setAmbientMagic(runningAmbient);
    ambientMagicRef.current = runningAmbient;
    soundEngine.updateAmbientHum(runningAmbient, maxAmbient);
    setTargetThreshold(runningThreshold);
    targetThresholdRef.current = runningThreshold;

    const burstSide: 'top' | 'bottom' =
      gameMode === 'single_player' && actorId === 'p2' ? 'top' : 'bottom';
    pulseRoomSurge();
    emitTableBurst(matchedCombo ? 'transmute_success' : effectiveAmbientDelta < 0 ? 'transmute_fail' : 'transmute_success', burstSide);
    maybeRecordBattleScar(
      card,
      'event_cast',
      matchedCombo
        ? 'center_clash'
        : cardVisualSide === 'bottom'
        ? 'cut_to_bottom'
        : 'cut_to_top',
      Boolean(matchedCombo),
      matchedCombo
        ? {
            en: `Spell Chain: ${matchedCombo.name}`,
            fr: `Chaîne de Sorts : ${matchedCombo.nameFr}`,
          }
        : undefined
    );

    if (
      Math.abs(effectiveAmbientDelta) >= 200 ||
      Math.abs(effectiveThresholdDelta) >= 3 ||
      Boolean(matchedCombo)
    ) {
      const rippleIntensity = matchedCombo
        ? 1.45
        : Math.abs(effectiveAmbientDelta) >= 250 || Math.abs(effectiveThresholdDelta) >= 4
        ? 1.32
        : 1.12;
      triggerTableEventRipple(card, rippleIntensity);
    }

    if (matchedCombo) {
      soundEngine.playMagicChime();
      soundEngine.playVictory();
    } else if (effectiveAmbientDelta < 0) {
      soundEngine.playSurgeFailure();
    } else {
      soundEngine.playMagicChime();
    }

    const title =
      language === 'fr' ? card.eventTitleFr || card.eventTitle || 'Événement' : card.eventTitle || 'Arcane Event';
    const effectText = summaryParts.join(' · ') || title;

    addLog(
      sender,
      matchedCombo ? 'win' : 'surge',
      matchedCombo
        ? `${actor.name} wove "${title}" to trigger SPELL CHAIN [${comboHeadline}]! (${effectText})`
        : `${actor.name} invoked Event Card "${title}"${isEcho ? ' (50% Echo)' : ''}! (${effectText})`,
      matchedCombo
        ? language === 'fr'
          ? matchedCombo.effectSummaryFr
          : matchedCombo.effectSummary
        : undefined
    );

    if (eventBannerTimerRef.current) window.clearTimeout(eventBannerTimerRef.current);
    setActiveEventBanner({
      id: 'evt_banner_' + Math.random().toString(36).substring(2, 8),
      actorName: matchedCombo ? `⚡ SPELL CHAIN · ${actor.name}` : actor.name,
      title: matchedCombo ? `${title} ➔ ${comboHeadline}` : title,
      effectText,
    });
    eventBannerTimerRef.current = window.setTimeout(() => {
      setActiveEventBanner(null);
    }, 4000);

    if (runningAmbient <= 0) {
      setPhase('PHASE_REVEAL');
      addLog(
        'system',
        'loss',
        `All ambient magic in the chamber has dissipated (0 / ${maxAmbient})! The round ends immediately and cards are unveiled!`
      );
      return;
    }

    if (advanceAfterAI) {
      advanceManipulationTurn(actorId);
    }
  };

  // Blink Execution (Unleashed Only: spend 500 ambient magic to force opponent to discard & redraw their hand)
  const handleExecuteBlink = (actorId: 'p1' | 'p2') => {
    if (ambientMode !== 'unleashed' || ambientMagicRef.current < 500) return;

    setShowBlinkModal(false);
    const BLINK_COST = 500;
    const prevAmbient = ambientMagicRef.current;
    const newAmbient = Math.max(0, prevAmbient - BLINK_COST);
    setAmbientMagic(newAmbient);
    ambientMagicRef.current = newAmbient;
    soundEngine.updateAmbientHum(newAmbient, maxAmbient);
    soundEngine.playMagicChime();
    pulseRoomSurge();

    const actor = actorId === 'p1' ? player1 : player2;
    incrementManipulationCount(actorId, actor.name);
    const target = actorId === 'p1' ? player2 : player1;
    const handCount = target.hand.length;

    const discarded = target.hand.map((c) => ({ ...c, faceUp: true }));
    recordDiscardHistory(
      discarded.map((c) => ({
        card: c,
        kind: 'discarded' as const,
        actorName: actor.name,
      }))
    );
    let workingDeck = [...deck];
    let workingCut = [...cutPile, ...discarded];

    // If draw stack is smaller than needed, reshuffle cut pile back into deck
    if (workingDeck.length < handCount && workingCut.length > 0) {
      const recycled = [...workingCut, ...workingDeck].map((c) => ({ ...c, faceUp: false }));
      for (let i = recycled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [recycled[i], recycled[j]] = [recycled[j], recycled[i]];
      }
      workingDeck = recycled;
      workingCut = [];
    }

    const drawnHand: Card[] = [];
    const triggeredEvents: Card[] = [];
    const disciplines: Card['discipline'][] = ['physical', 'knowledge', 'illusion', 'enchantment', 'natural'];

    for (let i = 0; i < handCount; i++) {
      let nextCard = workingDeck.pop();
      if (!nextCard) {
        nextCard = {
          id: `card_blink_${i}_${Math.random().toString(36).substring(2, 7)}`,
          discipline: disciplines[Math.floor(Math.random() * disciplines.length)],
          value: Math.floor(Math.random() * 10) + 1,
        };
      }
      const shouldFaceUp = target.id === 'p2' && gameMode === 'single_player' ? false : true;
      if (nextCard.isEvent && !nextCard.eventTriggered) {
        triggeredEvents.push(nextCard);
      }
      drawnHand.push({ ...nextCard, faceUp: shouldFaceUp, eventTriggered: true });
    }

    const prevBottomId = deck[0]?.id;
    const newBottomId = workingDeck[0]?.id;
    const bottomChanged = prevBottomId !== newBottomId;

    setDeck(workingDeck);
    setCutPile(workingCut);

    if (target.id === 'p1') {
      setPlayer1((p) => ({
        ...p,
        hand: drawnHand,
        ...(bottomChanged ? { peekedBottomCard: null } : {}),
      }));
      setPlayer2((p) => ({
        ...p,
        hasChanneled: true,
        hasInsightOnOpponent: false,
        ...(bottomChanged ? { peekedBottomCard: null } : {}),
      }));
    } else {
      setPlayer2((p) => ({
        ...p,
        hand: drawnHand,
        ...(bottomChanged ? { peekedBottomCard: null } : {}),
      }));
      setPlayer1((p) => ({
        ...p,
        hasChanneled: true,
        hasInsightOnOpponent: false,
        ...(bottomChanged ? { peekedBottomCard: null } : {}),
      }));
    }

    const targetSide: 'top' | 'bottom' =
      (gameMode === 'pass_and_play' && activePlayerId === 'p2' && target.id === 'p1') ||
      (gameMode === 'single_player' && target.id === 'p2') ||
      (gameMode === 'pass_and_play' && activePlayerId === 'p1' && target.id === 'p2')
        ? 'top'
        : 'bottom';
    emitTableBurst('deal', targetSide);
    maybeRecordBattleScar(
      drawnHand[0] ?? null,
      'blink',
      targetSide === 'top' ? 'top_hand' : 'bottom_hand'
    );
    triggerAmbientRipple('loss', -BLINK_COST, `-500 Magic: Blink (${target.name} Redrawn)`);

    if (actorId === 'p1') {
      trackUserStat({ totalMagicChanneled: BLINK_COST });
    }

    addLog(
      actorId === 'p1' ? 'player' : 'opponent',
      'magic',
      `${actor.name} cast Blink (-500 ambient magic): Forced ${target.name} to discard all ${handCount} cards and redraw a fresh hand!`,
      `Chamber ambient reduced to ${newAmbient}.`
    );

    if (newAmbient > 0) {
      for (const evt of triggeredEvents) {
        triggerEventCardEffect(evt, target.name, target.id === 'p1' ? 'player' : 'opponent', false);
      }
    }

    if (ambientMagicRef.current <= 0) {
      setPhase('PHASE_REVEAL');
      addLog(
        'system',
        'loss',
        `All ambient magic in the chamber has dissipated (0 / ${maxAmbient})! The round ends immediately and cards are unveiled!`
      );
      return;
    }

    advanceManipulationTurn(actorId);
  };

  // Exorcise and replace Joker Card (DC 18 base, lowered by magic wager; Nat 20 gives player choice: give bad Joker to opponent OR replace with Win Joker)
  const handleConfirmJokerExorcism = (
    roll: number,
    success: boolean,
    isNat20: boolean,
    magicSpent: number = 0,
    nat20Choice?: 'give_opponent' | 'win_joker'
  ) => {
    setShowReplaceJokerModal(false);

    // Deduct wagered magic (up to 300 magic, 50 magic per -1 DC)
    const actualSpent = Math.max(0, Math.min(magicSpent, ambientMagic));
    const newAmbient = Math.max(0, ambientMagic - actualSpent);
    if (actualSpent > 0) {
      setAmbientMagic(newAmbient);
      soundEngine.updateAmbientHum(newAmbient, maxAmbient);
      triggerAmbientRipple('loss', -actualSpent, `-${actualSpent} Magic: Joker Exorcism Focus`);
    }
    pulseRoomSurge();

    // Counts as transmutation attempt
    trackUserStat({
      totalMagicChanneled: actualSpent,
      totalTransmutations: 1,
      totalJokersExorcised: success ? 1 : 0,
    });

    setPlayer1((p) => ({ ...p, hasChanneled: true }));
    setP1ManipulatedThisRound(true);
    incrementManipulationCount('p1', player1.name);

    if (success) {
      emitTableBurst('transmute_success', 'bottom');
      soundEngine.playMagicChime();
      const playerJoker = player1.hand.find((c) => c.isJoker && c.jokerType === 'L');
      maybeRecordBattleScar(
        playerJoker ?? null,
        'exorcism',
        'bottom_hand',
        Boolean(isNat20),
        isNat20 && nat20Choice === 'win_joker'
          ? { en: 'White Lady Ascension', fr: 'Ascension de la Dame Blanche' }
          : undefined
      );
      if (playerJoker) {
        const ascendedToWin = Boolean(isNat20 && nat20Choice === 'win_joker');
        triggerCardBurn(
          playerJoker,
          'card_transmuted',
          'bottom',
          ascendedToWin ? 10 : undefined
        );
        if (ascendedToWin) {
          triggerArcaneRipple(playerJoker, 'bottom');
          soundEngine.playTransmutationSpectralEcho(10);
        }
        recordDiscardHistory([
          {
            card: ascendedToWin
              ? {
                  ...playerJoker,
                  discipline: 'knowledge',
                  value: 10,
                  isJoker: true,
                  jokerType: 'W',
                  isTransmuted: true,
                }
              : playerJoker,
            kind: ascendedToWin ? 'transmuted' : 'burned',
            actorName: player1.name,
            ...(ascendedToWin ? { previousValue: 0, newValue: 10 } : {}),
          },
        ]);
      }

      if (isNat20 && nat20Choice === 'win_joker' && playerJoker) {
        // Player chose to transmute the bad Joker into The White Lady Win Joker!
        soundEngine.playVictory();
        setPlayer1((p) => ({
          ...p,
          hand: p.hand.map((c) =>
            c.id === playerJoker.id
              ? {
                  ...c,
                  discipline: 'knowledge',
                  originalValue: c.originalValue ?? c.value,
                  value: 10,
                  isJoker: true,
                  jokerType: 'W',
                  transmutationHistory: [
                    ...(c.transmutationHistory ?? []),
                    {
                      id: `tr_asc_${playerJoker.id}_${Date.now()}`,
                      previousValue: c.value,
                      newValue: 10,
                      previousDiscipline: c.discipline,
                      newDiscipline: 'knowledge',
                      actorName: player1.name,
                      round: currentRound,
                      timestamp: Date.now(),
                      noteEn: 'Ascended Void Joker into The White Lady',
                      noteFr: 'Ascension du Joker du Néant en Dame Blanche',
                    },
                  ],
                  isTransmuted: true,
                  faceUp: true,
                }
              : c
          ),
        }));

        addLog(
          'player',
          'magic',
          `${player1.name} rolled a NATURAL 20 on Joker Exorcism: ARCANUM ASCENSION! Transmuted the Loss Joker directly into The White Lady (Win Joker)!`
        );
      } else {
        let replacementCard: Card | undefined = deck[deck.length - 1];
        if (replacementCard) {
          setDeck((d) => d.slice(0, -1));
        } else {
          const disciplines: Card['discipline'][] = ['physical', 'knowledge', 'illusion', 'enchantment', 'natural'];
          replacementCard = {
            id: 'card_exorcised_' + Math.random().toString(36).substring(2, 7),
            discipline: disciplines[Math.floor(Math.random() * disciplines.length)],
            value: Math.floor(Math.random() * 10) + 1,
            faceUp: true,
          };
        }

        setPlayer1((p) => ({
          ...p,
          hand: p.hand.map((c) =>
            c.id === replacementCard?.id || (c.isJoker && c.jokerType === 'L')
              ? { ...replacementCard!, isTransmuted: true, faceUp: true, eventTriggered: true }
              : c
          ),
        }));
        if (replacementCard.isEvent) {
          triggerEventCardEffect(replacementCard, player1.name, 'player', false);
        }

        // When a 20 is rolled and player chooses give_opponent, transfer bad Joker onto a random opponent card!
        if (isNat20 && playerJoker && player2.hand.length > 0) {
          soundEngine.playVictory();
          const randIdx = Math.floor(Math.random() * player2.hand.length);
          const replacedOppCard = player2.hand[randIdx];

          setPlayer2((p) => ({
            ...p,
            hand: p.hand.map((c, i) =>
              i === randIdx
                ? {
                    ...playerJoker,
                    id: 'joker_reversed_' + Math.random().toString(36).substring(2, 7),
                    isTransmuted: true,
                    faceUp: true,
                  }
                : c
            ),
          }));

          addLog(
            'player',
            'magic',
            `${player1.name} rolled a NATURAL 20 on Joker Exorcism: CRITICAL REVERSAL! Purged Joker from own hand and transferred it into ${player2.name}'s hand, replacing card #${randIdx + 1} (${replacedOppCard.discipline} ${replacedOppCard.value})!`,
            `${player1.name} drew clean card: ${replacementCard.discipline.toUpperCase()} ${replacementCard.value}.`
          );
        } else {
          const dcBonus = Math.floor(actualSpent / 50);
          const bonusText = dcBonus > 0 ? ` (Wagered: ${actualSpent} Magic, DC lowered by -${dcBonus} to DC ${18 - dcBonus})` : '';
          addLog(
            'player',
            'magic',
            `${player1.name} invoked an ancient banishment rite (Roll: ${roll}${bonusText}): SUCCESS! The chaotic Joker was purged and replaced with ${replacementCard.discipline.toUpperCase()} ${replacementCard.value}!`,
            'Atmospheric stability restored.'
          );
        }
      }

      // Check if ambient magic depleted
      if (newAmbient <= 0) {
        setPhase('PHASE_REVEAL');
        addLog('system', 'loss', `All ambient magic in the chamber has dissipated (0 / ${maxAmbient})! The round ends immediately and cards are unveiled!`);
        return;
      }

      // Conclude player's turn in manipulation phase
      if (phase === 'PHASE_MANIPULATE') {
        advanceManipulationTurn('p1');
      }
    } else {
      emitTableBurst('transmute_fail', 'bottom');
      soundEngine.playSurgeFailure();
      const failedJoker = player1.hand.find((c) => c.isJoker && c.jokerType === 'L');
      maybeRecordBattleScar(failedJoker ?? null, 'exorcism_fail', 'bottom_hand', true);
      const dcBonus = Math.floor(actualSpent / 50);
      const bonusText = dcBonus > 0 ? ` (Wagered: ${actualSpent} Magic, DC lowered to ${18 - dcBonus})` : '';
      addLog(
        'player',
        'loss',
        `${player1.name} attempted to banish the Joker (Roll: ${roll}${bonusText}): FAILED! The chaotic entity repelled the spell and ended the turn immediately.`
      );

      // Check if ambient magic depleted
      if (newAmbient <= 0) {
        setPhase('PHASE_REVEAL');
        addLog('system', 'loss', `All ambient magic in the chamber has dissipated (0 / ${maxAmbient})! The round ends immediately and cards are unveiled!`);
        return;
      }

      // If it fails, the player ends his turn immediately
      if (phase === 'PHASE_MANIPULATE') {
        advanceManipulationTurn('p1');
      }
    }
  };

  // Sense Room Resonance (100 Magic, DC 6)
  const handleConfirmSenseResonance = (roll: number, isNat20: boolean, isSuccess: boolean) => {
    setShowSenseModal(false);
    const cost = 100;
    const newAmbient = Math.max(0, ambientMagic - cost);
    setAmbientMagic(newAmbient);
    soundEngine.updateAmbientHum(newAmbient, maxAmbient);
    triggerAmbientRipple('loss', -cost, '-100 Magic: Sense Room Resonance');
    setHasUsedSenseThisGame(true);

    trackUserStat({
      totalMagicChanneled: 100,
      criticalAttunements: isNat20 ? 1 : 0,
    });

    if (isNat20) {
      setHasPermanentSense(true);
      addLog(
        'player',
        'insight',
        `${player1.name} channeled 100 ambient magic to Sense Room Resonance (Roll: 20 · NATURAL 20!): CRITICAL ATTUNEMENT! Permanent exact sight unlocked until the end of the match (${newAmbient} / ${maxAmbient} Magic).`
      );
    } else if (isSuccess) {
      addLog(
        'player',
        'insight',
        `${player1.name} channeled 100 ambient magic to Sense Room Resonance (Roll: ${roll} ≥ 6): Divination SUCCESS! The chamber veil parted, revealing exactly ${newAmbient} / ${maxAmbient} Magic.`
      );
    } else {
      addLog(
        'player',
        'insight',
        `${player1.name} channeled 100 ambient magic to Sense Room Resonance (Roll: ${roll} < 6): Divination clouded! Sensed level: 50%.`
      );
    }

    if (newAmbient <= 0) {
      setPhase('PHASE_REVEAL');
      addLog(
        'system',
        'loss',
        `All ambient magic in the chamber has dissipated (0 / ${maxAmbient})! The round ends immediately and cards are unveiled!`
      );
    }
  };

  // Stand / Pass Action for Player 1
  const handleStandOrBluff = () => {
    setPlayer1((p) => ({ ...p, isStanding: true }));
    addLog('player', 'info', `${player1.name} passed turn / stood to conserve ambient magic.`);
    advanceManipulationTurn('p1');
  };

  // Stand / Pass Action for Player 2
  const handlePlayer2StandOrBluff = () => {
    setPlayer2((p) => ({ ...p, isStanding: true }));
    addLog('opponent', 'info', `${player2.name} passed turn / stood to conserve ambient magic.`);
    advanceManipulationTurn('p2');
  };

  // Phase 3: Resolution & Scoring
  const resolveRound = () => {
    // 1. Reveal all cards
    setPlayer2((p) => ({
      ...p,
      hand: p.hand.map((c) => ({ ...c, faceUp: true })),
    }));

    // 2. Calculate totals and check Jokers
    const p1Eval = calculateHandTotal(player1.hand);
    const p2Eval = calculateHandTotal(player2.hand);

    let roundWinner: 'p1' | 'p2' | 'tie' = 'tie';
    let summary = '';

    // Check Win Jokers FIRST ('W' The White Lady or Questing Beast guarantees an instant win!)
    if (p1Eval.hasWinJoker && !p2Eval.hasWinJoker) {
      roundWinner = 'p1';
      summary = p1Eval.hasQuestingBeast
        ? `${player1.name} summoned The Questing Beast (Special Win Joker)—Instant Victory (+75 XP Boon)!`
        : `${player1.name} aligned with The White Lady (Win Joker)—Instant Victory!`;
    } else if (p2Eval.hasWinJoker && !p1Eval.hasWinJoker) {
      roundWinner = 'p2';
      summary = p2Eval.hasQuestingBeast
        ? `${player2.name} summoned The Questing Beast (Special Win Joker)—Instant Victory!`
        : `${player2.name} aligned with The White Lady (Win Joker)—Instant Victory!`;
    } else if (p1Eval.hasWinJoker && p2Eval.hasWinJoker) {
      roundWinner = 'tie';
      summary = 'Both magicians invoked Sovereign Win Jokers! Stalemate.';
    } else if (p1Eval.hasLossJoker && !p2Eval.hasLossJoker) {
      roundWinner = 'p2';
      summary = `${player1.name} held The Beast's Void (Loss Joker)—Instant Defeat!`;
    } else if (p2Eval.hasLossJoker && !p1Eval.hasLossJoker) {
      roundWinner = 'p1';
      summary = `${player2.name} held The Beast's Void (Loss Joker)—Instant Defeat!`;
    } else if (p1Eval.hasLossJoker && p2Eval.hasLossJoker) {
      roundWinner = 'tie';
      summary = 'Both magicians succumbed to the Beast’s Void! Stalemate.';
    } else {
      // Compare distance to threshold
      const p1Dist = Math.abs(p1Eval.total - targetThreshold);
      const p2Dist = Math.abs(p2Eval.total - targetThreshold);

      if (p1Dist < p2Dist) {
        roundWinner = 'p1';
        summary = `${player1.name} calibrated closer to target (${p1Eval.total} vs Target ${targetThreshold}; ${player2.name} had ${p2Eval.total}).`;
      } else if (p2Dist < p1Dist) {
        roundWinner = 'p2';
        summary = `${player2.name} calibrated closer to target (${p2Eval.total} vs Target ${targetThreshold}; ${player1.name} had ${p1Eval.total}).`;
      } else {
        roundWinner = 'tie';
        summary = `Both magicians achieved equal calibration (${p1Eval.total} vs Target ${targetThreshold})!`;
      }
    }

    if (p1Eval.hasScaleJoker && player1.hand.some((c) => c.isJoker && c.jokerType === 'L')) {
      summary += ` (${player1.name} protected by Ember & Umber's Scale!)`;
    }

    const roundQuestingBonus = roundWinner === 'p1' && p1Eval.hasQuestingBeast ? 75 : 0;
    const totalBonusXpThisMatch = matchQuestingBonusXp + roundQuestingBonus;
    if (roundQuestingBonus > 0) {
      setMatchQuestingBonusXp(totalBonusXpThisMatch);
    }

    const p1HasWhiteLady = player1.hand.some(
      (c) => c.isJoker && c.jokerType === 'W' && c.jokerVariant !== 'questing_beast'
    );
    const p2HasWhiteLady = player2.hand.some(
      (c) => c.isJoker && c.jokerType === 'W' && c.jokerVariant !== 'questing_beast'
    );
    const roundWillClinchMatch =
      (roundWinner === 'p1' && player1.roundsWon + 1 >= 2) ||
      (roundWinner === 'p2' && player2.roundsWon + 1 >= 2);

    if (roundWinner === 'p1') {
      if (p1HasWhiteLady) {
        soundEngine.playWhiteLadyVictory();
      } else {
        soundEngine.playVictory();
      }
      setPlayer1((p) => ({ ...p, roundsWon: p.roundsWon + 1 }));
      const p1Avatar = getAvatarById(player1.avatarId || selectedAvatarId);
      triggerRoundWinSweep({
        id: `rw_${currentRound}_${Date.now()}`,
        winnerName: player1.name,
        themeColor: p1HasWhiteLady ? '#6EE7B7' : p1Avatar.themeColor,
        winnerSide: 'player',
      });
      if (p1HasWhiteLady && !roundWillClinchMatch) {
        emitTableBurst('arcane_victory', 'center');
        triggerWhiteLadyVictory(
          {
            id: `wl_round_${currentRound}_${Date.now()}`,
            winnerName: player1.name,
            scope: 'round',
          },
          2150
        );
      }
    } else if (roundWinner === 'p2') {
      if (p2HasWhiteLady && gameMode === 'pass_and_play') {
        soundEngine.playWhiteLadyVictory();
      } else {
        soundEngine.playDefeat();
      }
      setPlayer2((p) => ({ ...p, roundsWon: p.roundsWon + 1 }));
      const p2Avatar = player2.isAI
        ? getOpponentAvatarForDifficulty(player2.difficulty || aiDifficulty)
        : getAvatarById(player2.avatarId || getSecondaryLocalAvatarId(selectedAvatarId));
      triggerRoundWinSweep({
        id: `rw_${currentRound}_${Date.now()}`,
        winnerName: player2.name,
        themeColor: p2HasWhiteLady ? '#6EE7B7' : p2Avatar.themeColor,
        winnerSide: 'opponent',
      });
      if (p2HasWhiteLady && gameMode === 'pass_and_play' && !roundWillClinchMatch) {
        emitTableBurst('arcane_victory', 'center');
        triggerWhiteLadyVictory(
          {
            id: `wl_round_${currentRound}_${Date.now()}`,
            winnerName: player2.name,
            scope: 'round',
          },
          2150
        );
      }
    }

    const roundRes: RoundResult = {
      round: currentRound,
      winnerId: roundWinner === 'p1' ? 'player' : roundWinner === 'p2' ? 'opponent' : 'tie',
      playerTotal: p1Eval.total,
      opponentTotal: p2Eval.total,
      targetThreshold,
      ambientEnd: ambientMagic,
      summary,
      hadSurge: p1Eval.hasSurge || p2Eval.hasSurge,
      hadLossJoker: p1Eval.hasLossJoker || p2Eval.hasLossJoker,
    };

    setRoundResults((prev) => [...prev, roundRes]);
    addLog('system', 'win', `ROUND ${currentRound} RESOLUTION: ${summary}`);
    if (
      arcaneStrainIntensityRef.current >= 0.34 ||
      roundRes.hadSurge ||
      roundRes.hadLossJoker
    ) {
      const clashCard =
        player1.hand[player1.hand.length - 1] ?? player2.hand[player2.hand.length - 1] ?? null;
      maybeRecordBattleScar(
        clashCard,
        'round_clash',
        'center_clash',
        roundRes.hadSurge || roundRes.hadLossJoker
      );
    }

    // Check if match is won (Best of 3)
    const newP1Wins = roundWinner === 'p1' ? player1.roundsWon + 1 : player1.roundsWon;
    const newP2Wins = roundWinner === 'p2' ? player2.roundsWon + 1 : player2.roundsWon;
    soundEngine.setArcaneHarmony(newP1Wins, newP2Wins);
    if (newP1Wins < 2 && newP2Wins < 2) {
      if (newP1Wins > newP2Wins && player1.roundsWon <= player2.roundsWon) {
        addLog(
          'system',
          'magic',
          `Arcane Harmony: ${player1.name} takes the round lead—astral flute & shimmer tracks swell.`
        );
      } else if (newP2Wins > newP1Wins && player2.roundsWon <= player1.roundsWon) {
        addLog(
          'system',
          'magic',
          `Arcane Harmony: ${player2.name} takes the round lead—shadow cello & library drone tracks deepen.`
        );
      } else if (newP1Wins === newP2Wins && newP1Wins > 0 && roundWinner !== 'tie') {
        addLog(
          'system',
          'magic',
          'Arcane Harmony: Scores stand tied—chamber instruments return to equilibrium.'
        );
      }
    }
    const beatDeanFogg = gameMode === 'single_player' && aiDifficulty === 'dean_fogg' ? 1 : 0;
    const beatAlice = gameMode === 'single_player' && aiDifficulty === 'alice' ? 1 : 0;
    const beatKady = gameMode === 'single_player' && aiDifficulty === 'kady' ? 1 : 0;

    const finalizeMatch = (winner: 'p1' | 'p2') => {
      const p1Won = winner === 'p1';
      const xpRes = calculateMatchXp({
        gameMode,
        aiDifficulty,
        isPlayerWinner: p1Won,
        playerRoundsWon: newP1Wins,
        bonusXp: totalBonusXpThisMatch,
      });
      const prevXp = userStats.xp;
      const newXp = prevXp + xpRes.totalXp;
      const rankedUp = getRankForXp(newXp).current.level > getRankForXp(prevXp).current.level;

      setLastMatchXpReport({
        ...xpRes,
        prevXp,
        newXp,
        rankedUp,
      });
      setMatchWinner(winner);
      setPhase('MATCH_OVER');

      // Trigger screen-wide Arcane Victory (or bespoke White Lady Sovereign Wish) sequence whenever a human player wins the match
      const isCelebratoryVictory = p1Won || gameMode === 'pass_and_play';
      const wonWithWhiteLady =
        (p1Won && p1HasWhiteLady) || (!p1Won && gameMode === 'pass_and_play' && p2HasWhiteLady);
      if (isCelebratoryVictory) {
        clearVictorySequence();
        const winnerDisplayName = p1Won ? player1.name : player2.name;
        setArcaneVictorySequence({
          id: 'vic_' + Date.now(),
          winnerName: winnerDisplayName,
          variant: wonWithWhiteLady ? 'white_lady' : 'arcane',
        });
        emitTableBurst('arcane_victory', 'center');
        victoryBurstTimerRef.current = window.setTimeout(() => {
          emitTableBurst('arcane_victory', 'center');
        }, 560);
        if (wonWithWhiteLady) {
          triggerWhiteLadyVictory(
            {
              id: 'wl_match_' + Date.now(),
              winnerName: winnerDisplayName,
              scope: 'match',
            },
            2550
          );
          if (roundWinner !== 'p1' && !(roundWinner === 'p2' && gameMode === 'pass_and_play')) {
            soundEngine.playWhiteLadyVictory();
          }
          victoryModalTimerRef.current = window.setTimeout(() => {
            setShowMatchOverModal(true);
          }, 2550);
        } else {
          if (roundWinner !== 'p1') {
            soundEngine.playVictory();
          }
          victoryModalTimerRef.current = window.setTimeout(() => {
            setShowMatchOverModal(true);
          }, 1650);
        }
      } else {
        clearVictorySequence();
        setShowMatchOverModal(true);
      }

      trackUserStat({
        totalWins: p1Won ? 1 : 0,
        totalMatchesPlayed: 1,
        deanFoggWins: p1Won ? beatDeanFogg : 0,
        aliceWins: p1Won ? beatAlice : 0,
        kadyWins: p1Won ? beatKady : 0,
        xp: xpRes.totalXp,
      });

      if (p1Won) {
        addLog(
          'system',
          'win',
          `${player1.name} won the Best of 3 match and claimed the Ante: ${wager.description}! (+${xpRes.totalXp} XP)`
        );
      } else {
        addLog(
          'system',
          'loss',
          `${player2.name} won the Best of 3 match and claimed the Ante: ${wager.description}! (+${xpRes.totalXp} XP)`
        );
      }
    };

    if (newP1Wins >= 2) {
      finalizeMatch('p1');
    } else if (newP2Wins >= 2) {
      finalizeMatch('p2');
    } else if (currentRound >= 3) {
      const finalWinner = newP1Wins >= newP2Wins ? 'p1' : 'p2';
      finalizeMatch(finalWinner);
    } else {
      setPhase('ROUND_OVER');
    }
  };

  // Always point to fresh resolveRound so delayed reveal resolves against post-state-commit hands
  const resolveRoundRef = useRef<() => void>(() => {});
  resolveRoundRef.current = resolveRound;

  useEffect(() => {
    if (phase !== 'PHASE_REVEAL') return;

    setPlayer2((p) => ({
      ...p,
      hand: p.hand.map((c) => ({ ...c, faceUp: true })),
    }));
    emitTableBurst('deal', 'center');
    soundEngine.playCardSnap();

    const timer = window.setTimeout(() => {
      resolveRoundRef.current();
    }, 1450);

    return () => window.clearTimeout(timer);
  }, [phase, emitTableBurst]);

  const handleNextRound = () => {
    const roundSweepEntries = [
      ...player1.hand.map((c) => ({
        card: c,
        kind: 'discarded' as const,
        actorName: player1.name,
      })),
      ...player2.hand.map((c) => ({
        card: c,
        kind: 'discarded' as const,
        actorName: player2.name,
      })),
    ];
    recordDiscardHistory(roundSweepEntries, currentRound);
    startNewRound(currentRound + 1, true);
  };

  const handleRematch = () => {
    clearVictorySequence();
    emoteTimersRef.current.forEach((id) => window.clearTimeout(id));
    emoteTimersRef.current = [];
    if (resonanceSurgeTimerRef.current !== null) {
      window.clearTimeout(resonanceSurgeTimerRef.current);
      resonanceSurgeTimerRef.current = null;
    }
    resonanceSurgeAmountRef.current = 0;
    lastEmoteByPlayerRef.current = {};
    setActiveEmotes([]);
    setActiveHarmonicResonance(null);
    setActiveResonanceSurgeBoost(0);
    setEmoteCooldownByPlayer({ p1: false, p2: false });
    setEchoHintByPlayer({ p1: null, p2: null });
    setRoundResults([]);
    setMatchWinner(null);
    setMatchQuestingBonusXp(0);
    setLastMatchXpReport(null);
    startNewRound(1, false);
  };

  // Active player logic for pass-and-play and single-player
  const isP1Turn = activePlayerId === 'p1';
  // Bottom player is the active human participant looking at the device:
  // In single player: always player1 (player2 is AI)
  // In pass-and-play: player1 when p1's turn, player2 when p2's turn
  const bottomPlayer = gameMode === 'pass_and_play' && !isP1Turn ? player2 : player1;
  const topPlayer = gameMode === 'pass_and_play' && !isP1Turn ? player1 : player2;
  bottomPlayerIdRef.current = bottomPlayer.id === 'p2' ? 'p2' : 'p1';
  const bottomManipulationCount =
    bottomPlayer.id === 'p1' ? matchManipulationCounts.p1 : matchManipulationCounts.p2;
  const bottomArcaneFatiguePenalty = bottomManipulationCount > 3 ? 2 : 0;
  const bottomSortState =
    bottomPlayer.id === 'p1' ? handSortByPlayer.p1 : handSortByPlayer.p2;

  const handleSortHand = useCallback(
    (mode: HandSortMode) => {
      const targetId = bottomPlayerIdRef.current;
      const currentHand = targetId === 'p1' ? player1.hand : player2.hand;
      if (currentHand.length <= 1) return;

      const currentState = targetId === 'p1' ? handSortByPlayer.p1 : handSortByPlayer.p2;
      const ascSorted = sortCardsInHand(currentHand, mode, 'asc');
      const nextDir: HandSortDirection =
        mode === 'value' &&
        currentState?.mode === 'value' &&
        areCardArraysSameOrder(currentHand, ascSorted)
          ? 'desc'
          : 'asc';
      const sorted = nextDir === 'asc' ? ascSorted : sortCardsInHand(currentHand, mode, nextDir);

      if (targetId === 'p1') {
        setPlayer1((prev) => ({ ...prev, hand: sorted }));
        setHandSortByPlayer((prev) => ({ ...prev, p1: { mode, dir: nextDir } }));
      } else {
        setPlayer2((prev) => ({ ...prev, hand: sorted }));
        setHandSortByPlayer((prev) => ({ ...prev, p2: { mode, dir: nextDir } }));
      }
      soundEngine.playCardSnap();
    },
    [player1.hand, player2.hand, handSortByPlayer]
  );

  // Hand evaluations
  const p1HandEval = calculateHandTotal(player1.hand);
  const p2HandEval = calculateHandTotal(player2.hand);
  const bottomHandEval = bottomPlayer.id === 'p1' ? p1HandEval : p2HandEval;
  const topHandEval = topPlayer.id === 'p1' ? p1HandEval : p2HandEval;

  // Mask top player's cards and totals during active gameplay, unless Insight was used
  const viewerHasInsight =
    bottomPlayer.id === 'p1' ? Boolean(player1.hasInsightOnOpponent) : Boolean(player2.hasInsightOnOpponent);
  const isTopHandHidden =
    phase !== 'PHASE_REVEAL' && phase !== 'ROUND_OVER' && phase !== 'MATCH_OVER' && !viewerHasInsight;
  const activeDeckRarity = getDeckRarityTier(jokerConfig, userStats.unlockedMilestoneIds);
  activeDeckRarityRef.current = activeDeckRarity;
  const tableDecayState = computeArcaneTableDecayLevel({
    currentRound,
    ambientMagic,
    maxAmbient,
    isSurging,
    matchArcaneStrain,
    totalMagicConsumed,
  });
  const arcaneStrainIntensity = computeArcaneStrainIntensity({
    currentRound,
    ambientMagic,
    maxAmbient,
    isSurging,
    accumulatedArcaneStrain,
    decayLevel: tableDecayState.decayLevel,
    effectiveStress: tableDecayState.effectiveStress,
  });
  arcaneStrainIntensityRef.current = arcaneStrainIntensity;

  useEffect(() => {
    if (pushRuleset === 'original') return;
    soundEngine.setWeatherArcaneStrain(arcaneStrainIntensity);
  }, [pushRuleset, arcaneStrainIntensity]);

  // Keep any Astral Alignment revealed cards synced to what still remains on top of the draw deck
  useEffect(() => {
    setAstralRevealedCards((prev) => {
      if (prev.length === 0) return prev;
      const topIds = new Set(deck.slice(-2).map((c) => c.id));
      const stillOnTop = prev.filter((c) => topIds.has(c.id));
      return stillOnTop.length === prev.length ? prev : stillOnTop;
    });
  }, [deck]);

  const handleCompleteRunicRitual = useCallback(
    (payload: RunicRitualCompletionPayload) => {
      if (ritualsCompletedThisRound >= 2) return;
      setRitualsCompletedThisRound((prev) => prev + 1);
      const prevAmbient = ambientMagicRef.current;
      const nextAmbient = Math.min(maxAmbient, prevAmbient + payload.magicGenerated);
      const actualGain = nextAmbient - prevAmbient;
      setAmbientMagic(nextAmbient);
      ambientMagicRef.current = nextAmbient;
      soundEngine.updateAmbientHum(nextAmbient, maxAmbient);

      const ritualTitle = language === 'fr' ? payload.ritual.nameFr : payload.ritual.nameEn;
      triggerAmbientRipple(
        'gain',
        actualGain,
        `+${actualGain} Magic: ${ritualTitle}`
      );
      triggerTableRitualPulse({
        id: `ritual_pulse_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        decayTier: payload.decayTier,
        decayLevel: payload.decayLevel,
        magicGenerated: actualGain,
        timestamp: Date.now(),
      });
      emitTableBurst('transmute_success', 'center');

      if (payload.ritual.revealsTopDeckCount && payload.ritual.revealsTopDeckCount > 0) {
        const revealCount = Math.min(payload.ritual.revealsTopDeckCount, deck.length);
        const topCards: Card[] = [];
        for (let i = 0; i < revealCount; i++) {
          topCards.push(deck[deck.length - 1 - i]);
        }
        setAstralRevealedCards(topCards);
        setAstralLastMagicGain(actualGain);
        setShowAstralRevealModal(true);
        addLog(
          'player',
          'insight',
          language === 'fr'
            ? `Rituel Runique « ${ritualTitle} » achevé : +${actualGain} Magie Ambiante générée et ${revealCount} carte(s) du sommet de la pioche révélée(s).`
            : `Runic Ritual "${ritualTitle}" completed: +${actualGain} Ambient Magic infused and top ${revealCount} draw deck card(s) revealed.`
        );
      } else {
        addLog(
          'player',
          'magic',
          language === 'fr'
            ? `Rituel Runique « ${ritualTitle} » (Déclin T${payload.decayTier}) achevé : +${actualGain} Magie Ambiante générée.`
            : `Runic Ritual "${ritualTitle}" (Decay T${payload.decayTier}) completed: +${actualGain} Ambient Magic woven.`
        );
      }
    },
    [
      ritualsCompletedThisRound,
      maxAmbient,
      deck,
      language,
      triggerTableRitualPulse,
      emitTableBurst,
      addLog,
    ]
  );

  useEffect(() => {
    return () => {
      emoteTimersRef.current.forEach((id) => window.clearTimeout(id));
      emoteTimersRef.current = [];
      if (resonanceSurgeTimerRef.current !== null) {
        window.clearTimeout(resonanceSurgeTimerRef.current);
        resonanceSurgeTimerRef.current = null;
      }
    };
  }, []);

  const spawnEmoteEvent = useCallback(
    (emoteId: MagicalEmoteId, actorId: 'p1' | 'p2') => {
      const now = Date.now();
      const senderSide: 'player' | 'opponent' =
        actorId === bottomPlayerIdRef.current ? 'player' : 'opponent';

      const evt: ActiveEmoteEvent = {
        id: `${actorId}-${emoteId}-${now}-${Math.random().toString(36).slice(2, 6)}`,
        emoteId,
        sender: senderSide,
        timestamp: now,
      };
      setActiveEmotes((prev) => [...prev.slice(-1), evt]);
      soundEngine.playEmoteCue(emoteId);
      const removeTimer = window.setTimeout(() => {
        setActiveEmotes((prev) => prev.filter((item) => item.id !== evt.id));
      }, EMOTE_DURATION_MS);
      emoteTimersRef.current.push(removeTimer);

      // Check for quick-succession Harmonic Resonance between both duelists
      const match = checkHarmonicResonanceMatch(
        lastEmoteByPlayerRef.current,
        actorId,
        emoteId,
        now
      );

      if (match.matched) {
        lastEmoteByPlayerRef.current = {};
        setEchoHintByPlayer({ p1: null, p2: null });

        const syncTriggerTimer = window.setTimeout(() => {
          // Apply Resonance Surge: temporary +25 boost to current ambient magic
          const surge = applyResonanceSurgeBoost(
            ambientMagicRef.current,
            resonanceSurgeAmountRef.current,
            RESONANCE_SURGE_BOOST
          );

          resonanceSurgeAmountRef.current = surge.nextActiveBoost;
          setActiveResonanceSurgeBoost(surge.nextActiveBoost);

          if (!surge.refreshedOnly && surge.addedAmount > 0) {
            setAmbientMagic(surge.nextAmbient);
            ambientMagicRef.current = surge.nextAmbient;
            soundEngine.updateAmbientHum(surge.nextAmbient, maxAmbient);
            triggerAmbientRipple(
              'gain',
              surge.addedAmount,
              language === 'fr'
                ? `+${surge.addedAmount} Sursaut de Résonance`
                : `+${surge.addedAmount} Resonance Surge`
            );
          }

          if (resonanceSurgeTimerRef.current !== null) {
            window.clearTimeout(resonanceSurgeTimerRef.current);
          }
          resonanceSurgeTimerRef.current = window.setTimeout(() => {
            resonanceSurgeTimerRef.current = null;
            const activeBoost = resonanceSurgeAmountRef.current;
            if (activeBoost <= 0) return;

            const expired = expireResonanceSurgeBoost(ambientMagicRef.current, activeBoost);
            resonanceSurgeAmountRef.current = 0;
            setActiveResonanceSurgeBoost(0);
            // Update consumed tracker baseline first so temporary surge expiry isn't counted as magic spent
            prevAmbientForConsumedRef.current = expired.nextAmbient;
            ambientMagicRef.current = expired.nextAmbient;
            setAmbientMagic(expired.nextAmbient);
            soundEngine.updateAmbientHum(expired.nextAmbient, maxAmbient);

            if (expired.removedAmount > 0) {
              addLog(
                'system',
                'info',
                language === 'fr'
                  ? `Le Sursaut de Résonance (-${expired.removedAmount} Magie temporaire) s’est dissipé.`
                  : `Resonance Surge subsided (-${expired.removedAmount} temporary Ambient Magic).`
              );
            }
          }, RESONANCE_SURGE_DURATION_MS);

          const resEvt: HarmonicResonanceEvent = {
            id: `resonance-${emoteId}-${now}-${Math.random().toString(36).slice(2, 6)}`,
            emoteId,
            initiatorId: match.initiatorId,
            responderId: actorId,
            timestamp: now,
            resonanceSurgeGain: surge.addedAmount,
            resonanceSurgeRefreshed: surge.refreshedOnly,
          };

          setActiveHarmonicResonance(resEvt);
          soundEngine.playHarmonicResonance(emoteId);

          const meta = getEmoteById(emoteId);
          const motif = HARMONIC_RESONANCE_TITLES[emoteId];
          addLog(
            'system',
            'magic',
            surge.refreshedOnly
              ? language === 'fr'
                ? `✦ Résonance Harmonique — ${motif.fr} (${meta.nameFr}) : Sursaut de Résonance prolongé !`
                : `✦ Harmonic Resonance — ${motif.en} (${meta.name}): Resonance Surge duration refreshed!`
              : language === 'fr'
              ? `✦ Résonance Harmonique — ${motif.fr} (${meta.nameFr}) : Sursaut de Résonance (+${surge.addedAmount} Magie Ambiante temporaire) !`
              : `✦ Harmonic Resonance — ${motif.en} (${meta.name}): Resonance Surge (+${surge.addedAmount} temporary Ambient Magic)!`
          );

          const clearResonanceTimer = window.setTimeout(() => {
            setActiveHarmonicResonance((curr) => (curr?.id === resEvt.id ? null : curr));
          }, HARMONIC_RESONANCE_DURATION_MS);
          emoteTimersRef.current.push(clearResonanceTimer);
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
    [addLog, language, maxAmbient, triggerAmbientRipple]
  );

  const handleSendEmote = useCallback(
    (emoteId: MagicalEmoteId, explicitActorId?: 'p1' | 'p2') => {
      if (phase === 'SETUP' || showSetupModal) return;
      const actorId: 'p1' | 'p2' =
        explicitActorId || (bottomPlayer.id === 'p2' ? 'p2' : 'p1');

      if (emoteCooldownByPlayer[actorId]) return;

      setEmoteCooldownByPlayer((prev) => ({ ...prev, [actorId]: true }));
      const cdTimer = window.setTimeout(() => {
        setEmoteCooldownByPlayer((prev) => ({ ...prev, [actorId]: false }));
      }, EMOTE_COOLDOWN_MS);
      emoteTimersRef.current.push(cdTimer);

      spawnEmoteEvent(emoteId, actorId);

      // In single-player mode, AI opponent plays an in-character counter-emote (sometimes echoing for Harmonic Resonance)
      const now = Date.now();
      if (
        gameMode === 'single_player' &&
        actorId === 'p1' &&
        now - lastAiReplyAtRef.current > 3200 &&
        Math.random() < 0.78
      ) {
        lastAiReplyAtRef.current = now;
        const replyDelay = 850 + Math.floor(Math.random() * 300);
        const aiDifficultySnapshot = player2.difficulty || aiDifficulty;
        const replyTimer = window.setTimeout(() => {
          const replyEmote = pickAIReplyEmote(aiDifficultySnapshot, emoteId);
          spawnEmoteEvent(replyEmote, 'p2');
        }, replyDelay);
        emoteTimersRef.current.push(replyTimer);
      }
    },
    [
      emoteCooldownByPlayer,
      phase,
      showSetupModal,
      bottomPlayer.id,
      spawnEmoteEvent,
      gameMode,
      player2.difficulty,
      aiDifficulty,
    ]
  );

  const turnState: TurnState =
    phase === 'PHASE_REVEAL' || phase === 'ROUND_OVER' || phase === 'MATCH_OVER'
      ? 'resolving'
      : activePlayerId === bottomPlayer.id
      ? 'player'
      : 'opponent';
  const bottomCombatant: CombatantState = {
    id: bottomPlayer.id,
    name: bottomPlayer.name,
    avatarId:
      bottomPlayer.id === 'p1'
        ? bottomPlayer.avatarId || selectedAvatarId
        : bottomPlayer.avatarId || getSecondaryLocalAvatarId(selectedAvatarId),
    isAI: bottomPlayer.isAI,
    magicLevel: ambientMagic,
  };
  const topCombatant: CombatantState = {
    id: topPlayer.id,
    name: topPlayer.name,
    avatarId:
      topPlayer.avatarId ||
      (topPlayer.isAI
        ? getOpponentAvatarForDifficulty(topPlayer.difficulty || aiDifficulty).id
        : getSecondaryLocalAvatarId(selectedAvatarId)),
    isAI: topPlayer.isAI,
    magicLevel: ambientMagic,
  };
  // Auto-dimming spotlight focus during PHASE_REVEAL and settled MATCH_OVER (kept clear during celebratory victory showcase)
  const isBoardFocusDimmed = phase === 'PHASE_REVEAL' || (phase === 'MATCH_OVER' && showMatchOverModal);

  // Check whether the bottom active player has an available Spell Chain combo in hand (either pairing with chamber chain or self-contained pair in hand)
  const isCardSpellChainParticipant = (card: Card): boolean => {
    if (!card.isEvent || !card.eventKey) return false;
    if (findSpellChainCombo(spellChainEvents, card.eventKey, triggeredChainCombos)) return true;
    return bottomPlayer.hand.some(
      (other) =>
        other.id !== card.id &&
        other.isEvent &&
        other.eventKey &&
        SPELL_CHAIN_COMBOS.some(
          (combo) =>
            !triggeredChainCombos.includes(combo.id) &&
            ((combo.pair[0] === card.eventKey && combo.pair[1] === other.eventKey) ||
              (combo.pair[1] === card.eventKey && combo.pair[0] === other.eventKey))
        )
    );
  };
  const hasPotentialSpellChainInHand = bottomPlayer.hand.some((c) => isCardSpellChainParticipant(c));
  const shouldBreatheActiveHand =
    !isPassAndPlayShieldActive &&
    !bottomPlayer.isStanding &&
    (phase === 'PHASE_DRAW' || phase === 'PHASE_MANIPULATE');

  const canBottomPlayerDraw =
    phase === 'PHASE_DRAW' &&
    !isPassAndPlayShieldActive &&
    activePlayerId === bottomPlayer.id &&
    !bottomPlayer.hasDrawn &&
    !bottomPlayer.hasCut;

  const isPointOverHandDropZone = (
    clientX: number,
    clientY: number,
    offset: { x: number; y: number }
  ): boolean => {
    const dropEl = playerHandDropRef.current;
    if (dropEl) {
      const rect = dropEl.getBoundingClientRect();
      const insideExpandedRect =
        clientX >= rect.left - 56 &&
        clientX <= rect.right + 56 &&
        clientY >= rect.top - 58 &&
        clientY <= rect.bottom + 36;
      if (insideExpandedRect) return true;
    }
    return offset.y > 76 && Math.abs(offset.x) < 280;
  };

  const handleCardDragStart = (source: RunicTrailSource, info: PanInfo) => {
    if (!canBottomPlayerDraw) return;
    didDragMoveRef.current = false;
    setActiveDragSource(source);
    const tableEl = tableSurfaceRef.current;
    if (!tableEl) return;
    const tableRect = tableEl.getBoundingClientRect();
    const lx = info.point.x - tableRect.left;
    const ly = info.point.y - tableRect.top;
    lastTrailSampleRef.current = { x: lx, y: ly, ts: performance.now() };
    emitRunicTrailAt(lx, ly, source, 5, 0, 0, 24);
  };

  const handleCardDrag = (source: RunicTrailSource, info: PanInfo) => {
    if (!canBottomPlayerDraw) return;
    if (Math.hypot(info.offset.x, info.offset.y) >= 8) {
      didDragMoveRef.current = true;
    }
    setIsOverHandDropZone(isPointOverHandDropZone(info.point.x, info.point.y, info.offset));

    const tableEl = tableSurfaceRef.current;
    if (!tableEl) return;
    const tableRect = tableEl.getBoundingClientRect();
    const lx = info.point.x - tableRect.left;
    const ly = info.point.y - tableRect.top;
    const now = performance.now();
    const prev = lastTrailSampleRef.current;
    if (!prev || now - prev.ts >= 18 || Math.hypot(lx - prev.x, ly - prev.y) >= 9) {
      const dx = prev ? lx - prev.x : info.delta.x;
      const dy = prev ? ly - prev.y : info.delta.y;
      lastTrailSampleRef.current = { x: lx, y: ly, ts: now };
      emitRunicTrailAt(lx, ly, source, 3, dx, dy, 22);
    }
  };

  const handleCardDragEnd = (source: RunicTrailSource, info: PanInfo) => {
    const droppedInHand =
      canBottomPlayerDraw &&
      didDragMoveRef.current &&
      isPointOverHandDropZone(info.point.x, info.point.y, info.offset);

    const tableEl = tableSurfaceRef.current;
    if (tableEl) {
      const tableRect = tableEl.getBoundingClientRect();
      const lx = info.point.x - tableRect.left;
      const ly = info.point.y - tableRect.top;
      if (droppedInHand) {
        emitRunicTrailAt(lx, ly, source, 14, 0, 4, 46);
      } else if (didDragMoveRef.current) {
        emitRunicTrailAt(lx, ly, source, 5, -info.velocity.x * 0.01, -info.velocity.y * 0.01, 22);
      }
    }

    setActiveDragSource(null);
    setIsOverHandDropZone(false);
    lastTrailSampleRef.current = null;

    if (droppedInHand) {
      if (source === 'deck') {
        if (bottomPlayer.id === 'p1') performPlayerDraw(true);
        else performPlayer2Draw(true);
      } else {
        if (bottomPlayer.id === 'p1') performPlayerCut(true);
        else performPlayer2Cut(true);
      }
    }

    window.setTimeout(() => {
      didDragMoveRef.current = false;
    }, 50);
  };

  // Global Veteran Keyboard Shortcuts (disabled during Pass & Play shield, open modals, or text input)
  const keydownHandlerRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keydownHandlerRef.current = (e: KeyboardEvent) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;

    // Strictly disable all keyboard shortcuts during Pass & Play privacy shield
    if (isPassAndPlayShieldActive) return;

    // Ignore when typing in any form field or renaming a player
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
    if (editingPlayerNameId !== null || isEditable(activeEl) || isEditable(targetEl)) {
      return;
    }

    const key = e.key.toLowerCase();

    // Escape closes topmost dismissible modal or drawer
    if (e.key === 'Escape') {
      if (showAvatarModal) setShowAvatarModal(false);
      else if (showChannelModal) setShowChannelModal(false);
      else if (showInsightModal) setShowInsightModal(false);
      else if (showWhispersModal) handleCloseWhispersModal();
      else if (showAstralRevealModal) setShowAstralRevealModal(false);
      else if (showSpellChainModal) setShowSpellChainModal(false);
      else if (showBlinkModal) setShowBlinkModal(false);
      else if (showSenseModal) setShowSenseModal(false);
      else if (showReplaceJokerModal) setShowReplaceJokerModal(false);
      else if (showTutorialModal) setShowTutorialModal(false);
      else if (showRulesModal) setShowRulesModal(false);
      else if (showAchievementsModal) setShowAchievementsModal(false);
      else if (showGlossaryDrawer) setShowGlossaryDrawer(false);
      else if (showArcaneFlowDrawer) setShowArcaneFlowDrawer(false);
      else if (showLogDrawer) setShowLogDrawer(false);
      else if (showSetupModal && phase !== 'SETUP') setShowSetupModal(false);
      return;
    }

    // Block shortcuts while any modal or celebration banner is open
    const hasBlockingModal =
      showAvatarModal ||
      showSetupModal ||
      showTutorialModal ||
      showChannelModal ||
      showInsightModal ||
      showWhispersModal ||
      showAstralRevealModal ||
      showSpellChainModal ||
      showBlinkModal ||
      showRulesModal ||
      showAchievementsModal ||
      showSenseModal ||
      showReplaceJokerModal ||
      Boolean(newlyUnlockedMilestone);

    if (hasBlockingModal) return;

    // Global table utilities
    if (key === 'm') {
      e.preventDefault();
      toggleMusic();
      return;
    }
    if (key === 'v') {
      e.preventDefault();
      toggleSfx();
      return;
    }
    if (key === 'h') {
      e.preventDefault();
      handleToggleHideAmbientBar(!hideAmbientBar);
      return;
    }
    if (key === 'g') {
      e.preventDefault();
      setShowLogDrawer(false);
      setShowArcaneFlowDrawer(false);
      setShowGlossaryDrawer((prev) => !prev);
      return;
    }
    if (key === 'l') {
      e.preventDefault();
      setShowGlossaryDrawer(false);
      setShowArcaneFlowDrawer(false);
      setShowLogDrawer((prev) => !prev);
      return;
    }
    if (e.key === '?') {
      e.preventDefault();
      setShowRulesModal(true);
      return;
    }

    // Do not fire board actions while side drawers are open or during Original Mode
    if (showGlossaryDrawer || showLogDrawer || showArcaneFlowDrawer || pushRuleset === 'original') return;

    // F1-F4 Quick Magical Emotes (Curious, Dismissive, Appreciative, Bold) available anytime during active duels
    const quickEmoteId = getEmoteIdForHotkey(e.key);
    if (quickEmoteId && phase !== 'SETUP') {
      e.preventDefault();
      handleSendEmote(quickEmoteId);
      return;
    }

    // Round Over progression shortcut
    if (phase === 'ROUND_OVER') {
      const isFocusedButton = activeEl?.tagName === 'BUTTON';
      if (key === 'n' || ((e.key === 'Enter' || e.key === ' ') && !isFocusedButton)) {
        e.preventDefault();
        handleNextRound();
      }
      return;
    }

    // Active turn duel actions
    const isHumanTurn = gameMode === 'single_player' ? activePlayerId === 'p1' : true;
    if (!isHumanTurn) return;

    if (phase === 'PHASE_DRAW') {
      const canDrawOrCut = !bottomPlayer.hasDrawn && !bottomPlayer.hasCut;
      if (!canDrawOrCut) return;

      if (key === 'd') {
        e.preventDefault();
        if (bottomPlayer.id === 'p1') handlePlayerDraw();
        else handlePlayer2Draw();
        return;
      }
      if (key === 'c') {
        e.preventDefault();
        if (bottomPlayer.id === 'p1') handlePlayerCut();
        else handlePlayer2Cut();
        return;
      }
    }

    if (phase === 'PHASE_MANIPULATE') {
      if (key === 't' && ambientMagic >= 150 && !bottomPlayer.isStanding) {
        e.preventDefault();
        setShowChannelModal(true);
        return;
      }
      if (key === 'i' && ambientMagic >= 150 && !viewerHasInsight && !bottomPlayer.isStanding) {
        e.preventDefault();
        setShowInsightModal(true);
        return;
      }
      if (
        key === 'w' &&
        !bottomPlayer.isStanding &&
        (Boolean(bottomPlayer.peekedBottomCard) || (ambientMagic >= 50 && deck.length > 0))
      ) {
        e.preventDefault();
        setShowWhispersModal(true);
        return;
      }
      if (key === 'e' && !bottomPlayer.isStanding && bottomPlayer.hand.some((c) => c.isEvent)) {
        e.preventDefault();
        setShowSpellChainModal(true);
        return;
      }
      if (key === 'k' && ambientMode === 'unleashed' && ambientMagic >= 500 && !bottomPlayer.isStanding) {
        e.preventDefault();
        setShowBlinkModal(true);
        return;
      }
      if (key === 's' && !bottomPlayer.isStanding) {
        e.preventDefault();
        if (bottomPlayer.id === 'p1') handleStandOrBluff();
        else handlePlayer2StandOrBluff();
        return;
      }
    }

    // Cross-phase turn utilities (Banish Joker [B], Sense Room Resonance [R])
    if ((phase === 'PHASE_DRAW' || phase === 'PHASE_MANIPULATE') && !bottomPlayer.isStanding) {
      if (key === 'b' && bottomPlayer.hand.some((c) => c.isJoker && c.jokerType === 'L')) {
        e.preventDefault();
        setShowReplaceJokerModal(true);
        return;
      }
      if (key === 'r' && !hasUsedSenseThisGame && !hasPermanentSense && ambientMagic >= 100) {
        e.preventDefault();
        setShowSenseModal(true);
        return;
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => keydownHandlerRef.current(e);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div
      data-room-resonance={roomResonanceEnabled ? 'true' : 'false'}
      style={getResonanceCssVars(roomResonanceEnabled, roomResonancePaletteId)}
      className="relative min-h-[calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] lg:h-[calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] lg:max-h-[calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] w-full flex flex-col justify-between overflow-x-hidden overflow-y-auto lg:overflow-hidden font-sans bg-[#0c0806] text-[#e8dfd6]"
    >
      {/* Dynamic Ambient Canvas overlay */}
      <AmbientCanvas
        ambientMagic={ambientMagic}
        maxAmbient={maxAmbient}
        isSurging={isSurging}
        victorySequence={arcaneVictorySequence}
        roundWinSweep={roundWinSweep}
        particleOnlyMode={hideAmbientBar}
      />

      {/* CSS Ambient Magic Ripple Suite Overlay */}
      <AmbientRippleOverlay ambientMagic={ambientMagic} triggerRipple={triggerRipple} />

      {/* TOP BAR CONTRACT: Zone 1 (Wordmark) - Zone 2 (4-5 Nav Links) - Zone 3 (1 Action CTA + Sound + Language) */}
      <header
        className={`resonance-header relative z-30 flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-1.5 sm:gap-x-3 gap-y-1.5 px-2 sm:px-4 py-1.5 sm:py-2 border-b border-amber-900/40 bg-[#120a06]/95 backdrop-blur-md shrink-0 transition-all duration-700 ${
          phase === 'MATCH_OVER'
            ? 'opacity-20 brightness-50 saturate-50'
            : phase === 'PHASE_REVEAL'
            ? 'opacity-35 brightness-75 saturate-75'
            : 'opacity-100'
        }`}
      >
        {/* Zone 1: Single text element wordmark */}
        <div className="order-1 flex items-center gap-1.5 min-w-0 flex-1 xl:flex-initial">
          <span className="resonance-wordmark text-amber-400 font-cinzel text-[11px] min-[375px]:text-[12px] sm:text-base lg:text-lg font-black tracking-normal sm:tracking-wider truncate transition-colors duration-700">
            {t('app.title')}
          </span>
        </div>

        {/* Zone 2: Responsive nav links — second row below xl so portrait & mobile landscape keep all tools on-screen */}
        <nav className="order-3 xl:order-2 basis-full xl:basis-auto flex flex-wrap items-center justify-center xl:justify-start gap-x-2.5 sm:gap-x-3 gap-y-1 pt-1 border-t border-amber-900/30 xl:pt-0 xl:border-t-0 text-[10px] sm:text-xs font-cinzel font-semibold text-amber-200/80">
          <button
            onClick={() => setShowTutorialModal(true)}
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 text-amber-300"
          >
            <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
            <span>{t('nav.tutorial')}</span>
          </button>
          <span className="text-amber-500/40 hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <button
            onClick={() => setShowGlossaryDrawer(true)}
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 text-amber-300"
          >
            <BookOpen className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
            <span className="sm:hidden">{language === 'fr' ? 'Glossaire' : 'Glossary'}</span>
            <span className="hidden sm:inline">{t('nav.glossary')}</span>
          </button>
          <button
            onClick={() => setShowRulesModal(true)}
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('nav.rules')}
          </button>
          <button
            onClick={() => setShowAchievementsModal(true)}
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 text-amber-300"
          >
            <Trophy className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
            <span>{t('nav.honors')} ({userStats.unlockedMilestoneIds.length})</span>
          </button>
          <button
            onClick={() => setShowSetupModal(true)}
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('nav.ledger')}
          </button>
          <span className="text-amber-500/40 hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <div
            className="flex items-center gap-1 text-amber-300 font-cinzel text-[10px] sm:text-xs select-none whitespace-nowrap"
            title={
              hideAmbientBar
                ? t('nav.bar.show')
                : 'Shared chamber ambient magic. Does not regenerate between turns. When depleted, the round ends immediately.'
            }
          >
            <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
            <span>
              {t('nav.ambience')}:{' '}
              {hideAmbientBar
                ? t('nav.particlesOnly')
                : hasPermanentSense
                ? `${ambientMagic} / ${maxAmbient} (${language === 'fr' ? 'Harmonisé' : 'Attuned'})`
                : ambientMagic / Math.max(1, maxAmbient) >= 0.6
                ? t('ambience.strong')
                : ambientMagic / Math.max(1, maxAmbient) >= 0.4
                ? t('ambience.fine')
                : ambientMagic > 0
                ? t('ambience.weak')
                : t('ambience.void')}
            </span>
          </div>
          <span className="text-amber-500/40 hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <button
            onClick={() => {
              setShowArcaneFlowDrawer(false);
              setShowGlossaryDrawer(false);
              setShowLogDrawer(!showLogDrawer);
            }}
            className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1"
          >
            <Scroll className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>{t('nav.chronicle')}</span>
          </button>
          <span className="text-amber-500/40 hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={() => {
              setShowLogDrawer(false);
              setShowGlossaryDrawer(false);
              setShowArcaneFlowDrawer((prev) => !prev);
            }}
            className={`hover:text-purple-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
              showArcaneFlowDrawer ? 'text-purple-300' : ''
            }`}
            title={
              language === 'fr'
                ? 'Ouvrir le graphique de Flux Arcanique et de déclin de la table'
                : 'Open Arcane Flow chart & table decay history'
            }
          >
            <Activity className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-400" />
            <span>{language === 'fr' ? 'Flux' : 'Arcane Flow'}</span>
          </button>
        </nav>

        {/* Zone 3: 1 primary action CTA + Sound toggle + Language Switcher */}
        <div className="order-2 xl:order-3 flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Automatic Phone Sync Language Switcher */}
          <div className="flex items-center bg-black/60 border border-amber-900/50 rounded-lg p-0.5 text-[10px] sm:text-xs font-cinzel">
            <button
              type="button"
              onClick={() => (language === 'en' ? setLanguage('fr') : setLanguage('en'))}
              className="flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 text-amber-200 hover:text-amber-100 transition-colors cursor-pointer"
              title={
                isAuto
                  ? language === 'fr'
                    ? 'Langue synchronisée avec votre téléphone (Français). Cliquez pour basculer en Anglais.'
                    : 'Language synced with your phone (English). Click to switch to French.'
                  : language === 'fr'
                  ? 'Langue active : Français. Cliquez pour basculer en Anglais.'
                  : 'Active language: English. Click to switch to French.'
              }
            >
              <Languages className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 hidden min-[400px]:inline" />
              <span className={`font-bold transition-all ${language === 'fr' ? 'text-amber-300' : 'text-amber-500/40'}`}>FR</span>
              <span className="text-amber-700/80">/</span>
              <span className={`font-bold transition-all ${language === 'en' ? 'text-amber-300' : 'text-amber-500/40'}`}>EN</span>
              {isAuto && (
                <span className="text-[9px] uppercase tracking-tighter px-1 py-0.2 rounded bg-amber-950/80 text-amber-400/80 border border-amber-800/40 hidden sm:inline ml-0.5" title="Auto Phone Synced">
                  Auto
                </span>
              )}
            </button>
          </div>

          {/* Master Soundscape & Independent Music / SFX Toggles */}
          <div className="flex items-center gap-0.5 sm:gap-1 bg-black/50 border border-amber-900/40 rounded-lg p-0.5">
            <button
              type="button"
              onClick={toggleSoundscape}
              aria-label={t('nav.soundscape')}
              aria-pressed={isSoundscapeActive}
              className={`flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md text-[10px] font-cinzel font-bold transition-all cursor-pointer ${
                !isSoundscapeActive
                  ? 'text-amber-500/45 bg-transparent hover:bg-black/40 line-through'
                  : 'text-amber-100 bg-gradient-to-r from-amber-800/60 to-amber-900/50 hover:from-amber-700/65 hover:to-amber-800/55 border border-amber-500/50 shadow-sm shadow-amber-900/30'
              }`}
              title={isSoundscapeActive ? t('nav.soundscape.on') : t('nav.soundscape.off')}
            >
              <AudioLines className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${!isSoundscapeActive ? 'text-amber-500/40' : 'text-amber-300'}`} />
              <span className="hidden sm:inline">{t('nav.soundscape')}</span>
            </button>

            <button
              type="button"
              onClick={toggleMusic}
              aria-pressed={!isMusicMuted}
              aria-keyshortcuts="M"
              className={`flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md text-[10px] font-cinzel font-bold transition-all cursor-pointer ${
                isMusicMuted
                  ? 'text-amber-500/45 bg-transparent hover:bg-black/40 line-through'
                  : 'text-amber-200 bg-amber-900/35 hover:bg-amber-800/45 border border-amber-600/35'
              }`}
              title={isMusicMuted ? t('nav.music.off') : t('nav.music.on')}
            >
              <Music className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isMusicMuted ? 'text-amber-500/40' : 'text-amber-400'}`} />
              <span className="hidden md:inline">{t('nav.music')}</span>
            </button>

            <button
              type="button"
              onClick={toggleSfx}
              aria-pressed={!isSfxMuted}
              aria-keyshortcuts="V"
              className={`flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md text-[10px] font-cinzel font-bold transition-all cursor-pointer ${
                isSfxMuted
                  ? 'text-amber-500/45 bg-transparent hover:bg-black/40 line-through'
                  : 'text-amber-200 bg-amber-900/35 hover:bg-amber-800/45 border border-amber-600/35'
              }`}
              title={isSfxMuted ? t('nav.sfx.off') : t('nav.sfx.on')}
            >
              {isSfxMuted ? (
                <VolumeX className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500/40" />
              ) : (
                <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
              )}
              <span className="hidden md:inline">{t('nav.sfx')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleHideAmbientBar(!hideAmbientBar)}
              aria-pressed={hideAmbientBar}
              aria-keyshortcuts="H"
              className={`flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md text-[10px] font-cinzel font-bold transition-all cursor-pointer ${
                hideAmbientBar
                  ? 'text-purple-200 bg-purple-900/45 hover:bg-purple-800/55 border border-purple-500/45'
                  : 'text-amber-200 bg-amber-900/35 hover:bg-amber-800/45 border border-amber-600/35'
              }`}
              title={hideAmbientBar ? t('nav.bar.show') : t('nav.bar.hide')}
            >
              {hideAmbientBar ? (
                <EyeOff className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-300" />
              ) : (
                <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
              )}
              <span className="hidden lg:inline">{t('nav.particlesOnly')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleToggleArenaWeather(!arenaWeatherEnabled)}
              aria-label={t('nav.weather')}
              aria-pressed={arenaWeatherEnabled}
              className={`flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md text-[10px] font-cinzel font-bold transition-all cursor-pointer ${
                !arenaWeatherEnabled
                  ? 'text-amber-500/45 bg-transparent hover:bg-black/40 line-through'
                  : 'text-sky-100 bg-sky-900/45 hover:bg-sky-800/55 border border-sky-500/45'
              }`}
              title={arenaWeatherEnabled ? t('nav.weather.on') : t('nav.weather.off')}
            >
              {arenaWeatherEnabled ? (
                <CloudRain className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-300" />
              ) : (
                <CloudOff className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500/40" />
              )}
              <span className="hidden lg:inline">{t('nav.weather')}</span>
            </button>
          </div>

          <PWAInstallButton />

          <button
            type="button"
            onClick={() => setShowSetupModal(true)}
            className="resonance-cta px-2 sm:px-3.5 py-1 sm:py-1.5 text-[10px] sm:text-xs font-cinzel font-bold text-black bg-gradient-to-r from-amber-500 to-amber-400 rounded-lg hover:from-amber-400 hover:to-amber-300 shadow-md shadow-amber-600/30 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('nav.newDuel')}
          </button>
        </div>
      </header>

      {/* MAIN CARD DUEL ARENA - Full-screen viewport presence, zero scrolling */}
      <main
        className={`relative z-10 flex-1 min-h-0 flex flex-col justify-between p-1.5 sm:p-3 max-w-7xl mx-auto w-full overflow-visible lg:overflow-hidden transition-all duration-700 ease-out ${
          showSetupModal && phase === 'SETUP'
            ? 'opacity-40 scale-[0.985]'
            : 'opacity-100 scale-100'
        }`}
      >
        {pushRuleset === 'original' ? (
          <OriginalModeBoard
            gameMode={gameMode}
            difficulty={aiDifficulty}
            player1Name={player1.name}
            player2Name={player2.name}
            cardBackTheme={selectedCardBack}
            arenaTheme={selectedArena}
            onSelectArena={handleSelectArena}
            selectedOriginalDeck={selectedOriginalDeck}
            onSelectOriginalDeck={handleSelectOriginalDeck}
            unlockedMilestoneIds={userStats.unlockedMilestoneIds}
            isChristmasWeatherActive={arenaWeatherEnabled && weatherChoice === 'christmas'}
            tableBgUrl={TABLE_BG}
            ambientMode={originalAmbientMode}
            customMaxMana={originalMaxMana}
            ambientDisplayMode={originalAmbientDisplay}
            hideAmbientBar={hideAmbientBar}
            arenaWeatherEnabled={arenaWeatherEnabled}
            weatherChoice={weatherChoice}
            onToggleArenaWeather={() => handleToggleArenaWeather(!arenaWeatherEnabled)}
            onSelectWeatherChoice={handleSelectWeatherChoice}
            onToggleHideAmbientBar={() => handleToggleHideAmbientBar(!hideAmbientBar)}
            onAmbientSync={handleOriginalAmbientSync}
            tournamentEnabled={originalTournamentEnabled}
            tournamentStage={originalTournamentStage}
            matchSeed={originalMatchSeed}
            onMatchFinish={handleOriginalMatchFinish}
            onAdvanceTournament={handleAdvanceOriginalTournament}
            onRestartTournament={handleRestartOriginalTournament}
            onOpenSetup={() => setShowSetupModal(true)}
            onOpenRules={() => setShowRulesModal(true)}
          />
        ) : (
        <>
        {/* Top Header Row: Wager Banner & Ambient Magic Meter side by side */}
        <div
          className={`flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-2 mb-1 sm:mb-1.5 shrink-0 transition-all duration-700 ${
            isBoardFocusDimmed
              ? 'opacity-35 brightness-75 scale-[0.99] pointer-events-none'
              : 'opacity-100 scale-100'
          }`}
        >
          <div className="w-full sm:flex-1 min-w-0">
            <WagerBanner
              wager={wager}
              currentRound={currentRound}
              playerRoundsWon={player1.roundsWon}
              opponentRoundsWon={player2.roundsWon}
              playerName={player1.name}
              opponentName={player2.name}
              targetThreshold={targetThreshold}
              phase={phase}
              hasJokers={jokerConfig.includeJokers}
            />
          </div>
          {!hideAmbientBar && (
            <div className="w-full sm:w-auto sm:min-w-[260px] md:min-w-[340px] shrink-0">
              <MagicMeter
                ambientMagic={ambientMagic}
                maxAmbient={maxAmbient}
                hasPermanentSense={hasPermanentSense}
                onOpenSenseModal={() => setShowSenseModal(true)}
                canSense={!hasUsedSenseThisGame && ambientMagic >= 100}
                resonanceSurgeBoost={activeResonanceSurgeBoost}
              />
            </div>
          )}
        </div>

        {/* TurnHeader HUD: Side-by-Side Brakebills Avatars, Nameplates, Active Turn Pulse & Magical Emotes */}
        <div
          className={`relative z-30 mb-1 sm:mb-1.5 shrink-0 transition-all duration-700 ${
            isBoardFocusDimmed
              ? 'opacity-65 scale-[0.99]'
              : 'opacity-100 scale-100'
          }`}
        >
          <TurnHeader
            player={bottomCombatant}
            opponent={topCombatant}
            turnState={turnState}
            onSelectPlayerAvatar={
              bottomPlayer.id === 'p1' ? () => setShowAvatarModal(true) : undefined
            }
            activeEmotes={activeEmotes}
            onSendEmote={handleSendEmote}
            isEmoteCooldown={
              bottomPlayer.id === 'p2' ? emoteCooldownByPlayer.p2 : emoteCooldownByPlayer.p1
            }
            isOpponentEmoteCooldown={
              topPlayer.id === 'p2' ? emoteCooldownByPlayer.p2 : emoteCooldownByPlayer.p1
            }
            isMatchActive={phase !== 'SETUP' && !showSetupModal}
            echoHintForLeft={
              bottomPlayer.id === 'p2' ? echoHintByPlayer.p2 : echoHintByPlayer.p1
            }
            echoHintForRight={
              topPlayer.id === 'p2' ? echoHintByPlayer.p2 : echoHintByPlayer.p1
            }
            harmonicResonance={activeHarmonicResonance}
          />
        </div>

        {/* THE WOODEN CARD TABLE VIEWPORT (Themed by Selected Arena + Dynamic Arcane Strain Wood Material) */}
        <div
          ref={tableSurfaceRef}
          className={`resonance-table-rim relative w-full flex-1 min-h-[370px] sm:min-h-[410px] lg:min-h-0 rounded-2xl md:rounded-3xl overflow-hidden border bg-[#120b07] shadow-[0_15px_40px_rgba(0,0,0,0.9)] flex flex-col justify-between p-1.5 sm:p-3 transition-all duration-700 touch-none select-none ${
            selectedArena === 'welters_arena'
              ? 'border-sky-500/70 shadow-[0_15px_45px_rgba(14,165,233,0.22)]'
              : selectedArena === 'fillory_clearing'
              ? 'border-emerald-600/75 shadow-[0_15px_45px_rgba(16,185,129,0.2)]'
              : selectedArena === 'dean_foggs_office'
              ? 'border-amber-600/75 shadow-[0_15px_45px_rgba(217,119,6,0.25)]'
              : selectedArena === 'neitherlands_plaza'
              ? 'border-indigo-500/70 shadow-[0_15px_45px_rgba(99,102,241,0.24)]'
              : selectedArena === 'castle_whitespire'
              ? 'border-rose-400/70 shadow-[0_15px_45px_rgba(244,63,94,0.22)]'
              : selectedArena === 'order_library'
              ? 'border-yellow-500/75 shadow-[0_15px_45px_rgba(234,179,8,0.22)]'
              : 'border-amber-900/60'
          }`}
        >
          {/* Dynamic Wood Material Layer (shifts automatically from Mahogany -> Walnut -> Ash Driftwood -> Charred Driftwood with Arcane Strain) */}
          <TableSurfaceMaterial
            arena={selectedArena}
            materialTier={tableMaterialInfo.tier}
            isSurging={isSurging}
            tableBgUrl={TABLE_BG}
            eventRipple={tableEventRipple}
            ritualPulse={tableRitualPulse}
            arcaneRipples={tableArcaneRipples}
            containerRef={tableSurfaceRef}
          />

          {/* Arena-specific Architectural Overlay */}
          {selectedArena === 'welters_arena' && (
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(56,189,248,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.2) 1px, transparent 1px)',
                backgroundSize: '56px 56px',
              }}
            />
          )}
          {selectedArena === 'fillory_clearing' && (
            <div
              className="absolute inset-0 pointer-events-none opacity-35"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 20% 20%, rgba(163, 230, 53, 0.16), transparent 40%), radial-gradient(circle at 80% 18%, rgba(251, 191, 36, 0.16), transparent 36%)',
              }}
            />
          )}
          {selectedArena === 'dean_foggs_office' && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-20">
              <div className="w-[340px] h-[340px] rounded-full border border-amber-400/50" />
              <div className="absolute w-[250px] h-[250px] rounded-full border border-dashed border-amber-300/40" />
            </div>
          )}
          {selectedArena === 'neitherlands_plaza' && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-25">
              <div className="w-[380px] h-[380px] rounded-full border border-cyan-300/40" />
              <div className="absolute w-[280px] h-[280px] rounded-full border border-indigo-300/35" />
              <div className="absolute w-[180px] h-[180px] rounded-full border border-sky-200/30" />
            </div>
          )}
          {selectedArena === 'castle_whitespire' && (
            <div className="absolute inset-3 pointer-events-none rounded-2xl border-2 border-amber-300/20 opacity-70" />
          )}
          {selectedArena === 'order_library' && (
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(251,191,36,0.14) 0px, rgba(251,191,36,0.14) 1px, transparent 1px, transparent 64px)',
              }}
            />
          )}

          {/* Subtle Brass Inlay Rune Overlay in table center */}
          <div className="absolute inset-0 pointer-events-none opacity-25 mix-blend-screen bg-no-repeat bg-center" />

          {/* Arcane Table Decay Wood Patina & Contrast Shift (only alters background table surface) */}
          {currentRound > 1 && (
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[3] pointer-events-none transition-all duration-1000"
              style={{
                backdropFilter:
                  currentRound >= 3
                    ? 'contrast(1.14) saturate(0.84) sepia(0.18) brightness(0.92)'
                    : 'contrast(1.07) saturate(0.92) sepia(0.09) brightness(0.96)',
                WebkitBackdropFilter:
                  currentRound >= 3
                    ? 'contrast(1.14) saturate(0.84) sepia(0.18) brightness(0.92)'
                    : 'contrast(1.07) saturate(0.92) sepia(0.09) brightness(0.96)',
              }}
            />
          )}

          {/* Arcane Table Decay Fissure & Procedural Stress Crack Overlay */}
          <TableDecayOverlay
            ref={tableDecayOverlayRef}
            currentRound={currentRound}
            ambientMagic={ambientMagic}
            maxAmbient={maxAmbient}
            isSurging={isSurging}
            arena={selectedArena}
            matchArcaneStrain={matchArcaneStrain}
            totalMagicConsumed={totalMagicConsumed}
            matchSeed={matchDecaySeed}
          />

          {/* Scars of Battle: Lingering semi-transparent burn marks & scratches from high-strain card plays */}
          <TableScarsOverlay
            scars={battleScars}
            matchArcaneStrain={matchArcaneStrain}
            currentRound={currentRound}
            containerRef={tableSurfaceRef}
          />

          {/* Synchronized Emote Harmonic Resonance Tabletop Effect */}
          <TableHarmonicResonanceOverlay resonance={activeHarmonicResonance} />

          {/* Living Embers & Magical Dust Particle Overlay reacting to ambientMagic, draws, and transmutations */}
          <TableParticleOverlay
            ambientMagic={ambientMagic}
            maxAmbient={maxAmbient}
            isSurging={isSurging}
            arena={selectedArena}
            burstEvent={tableBurstEvent}
            particleOnlyMode={hideAmbientBar}
          />

          {/* Floating Dust Mote Parallax Layer (heightened atmospheric motes in Order Library & Dean Fogg's Office) */}
          <FloatingDustMotesLayer
            arena={selectedArena}
            ambientMagic={ambientMagic}
            maxAmbient={maxAmbient}
            isSurging={isSurging}
            containerRef={tableSurfaceRef}
          />

          {/* Glowing Runic Particle Trail Overlay for Drags & Draws (Framer Motion) */}
          <RunicCardTrailOverlay
            particles={runicTrailParticles}
            flyingCard={flyingCardFlight}
            cardBackTheme={selectedCardBack}
            deckRarity={activeDeckRarity}
            onEmitTrailSample={(x, y, source, dx, dy) =>
              emitRunicTrailAt(x, y, source, 2, dx, dy, 18)
            }
            onFlightComplete={(flightId) => {
              setFlyingCardFlight((curr) => {
                if (curr?.id === flightId) {
                  if (activeDeckRarity !== 'standard') {
                    emitRunicTrailAt(curr.toX, curr.toY, curr.source, 10, 0, -4, 34);
                  }
                  return null;
                }
                return curr;
              });
            }}
          />

          {/* Card Burn Canvas Particle Dissolve Overlay (Event Plays & Transmutations) */}
          <CardBurnOverlay burnEvent={cardBurnEvent} />

          {/* Dynamic Arena Weather Overlay (Snowing, Christmas, Library dust motes, Fillory starlight rays, Neitherlands rain, etc.) */}
          {arenaWeatherEnabled && (
            <ArenaWeatherOverlay
              arena={selectedArena}
              weatherChoice={weatherChoice}
              ambientMagic={ambientMagic}
              maxAmbient={maxAmbient}
              isSurging={isSurging}
              arcaneStrainIntensity={arcaneStrainIntensity}
              enabled={arenaWeatherEnabled}
            />
          )}

          {/* Audio-Reactive Soundscape Spectrum & Harmonic Waveform along the Bottom Table Edge */}
          <TableSpectrumAnalyzer
            soundscapePreset={soundscapePreset}
            ambientMagic={ambientMagic}
            maxAmbient={maxAmbient}
            isSurging={isSurging}
            isMuted={isMusicMuted && isSfxMuted}
            isMusicMuted={isMusicMuted}
          />

          {/* Table Dimming Scrim when Magic is Drained */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-700"
            style={{
              backgroundColor: '#000000',
              opacity: Math.max(0, 0.5 - (ambientMagic / Math.max(1, maxAmbient)) * 0.45),
            }}
          />

          {/* Auto-Dimming Spotlight Vignette Overlay during PHASE_REVEAL and MATCH_OVER */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 z-20 pointer-events-none transition-opacity duration-700 ${
              isBoardFocusDimmed ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background:
                phase === 'MATCH_OVER'
                  ? 'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(4, 2, 2, 0.42) 0%, rgba(3, 2, 2, 0.84) 64%, rgba(2, 1, 1, 0.96) 100%)'
                  : 'radial-gradient(ellipse 64% 62% at 50% 50%, rgba(245, 158, 11, 0.05) 0%, rgba(4, 2, 2, 0.68) 62%, rgba(2, 1, 1, 0.90) 100%)',
            }}
          />

          {/* Mid-Round Arcane Event Notification Banner */}
          {activeEventBanner && !isPassAndPlayShieldActive && (
            <div
              key={activeEventBanner.id}
              className="absolute top-3 left-1/2 z-40 pointer-events-none w-[90%] max-w-md px-4 py-2 rounded-xl bg-gradient-to-r from-[#0a1d2c]/95 via-[#15132b]/95 to-[#0a1d2c]/95 border border-cyan-400/80 shadow-[0_0_28px_rgba(34,211,238,0.35)] backdrop-blur-md flex items-center justify-center gap-2.5 animate-event-banner"
            >
              <Zap className="w-4 h-4 text-cyan-300 shrink-0 animate-pulse" />
              <div className="text-center">
                <div className="text-[11px] font-cinzel font-bold text-cyan-100 leading-tight">
                  {activeEventBanner.actorName}: {activeEventBanner.title}
                </div>
                <div className="text-[10px] font-mono-numbers font-bold text-amber-300 leading-tight">
                  {activeEventBanner.effectText}
                </div>
              </div>
            </div>
          )}

          {/* ZONE A: OPPONENT / TOP HAND (TOP ZONE) */}
          <div
            ref={topHandDropRef}
            className={`relative flex flex-col items-center shrink-0 transition-all duration-700 ${
              isBoardFocusDimmed ? 'z-30' : 'z-10'
            }`}
          >
            <div
              className={`resonance-chip flex items-center gap-2 sm:gap-3 px-2.5 py-0.5 border rounded-full backdrop-blur-md mb-1 sm:mb-1.5 transition-all duration-700 ${
                phase === 'PHASE_REVEAL'
                  ? 'bg-black/85 border-amber-400/75 shadow-[0_0_20px_rgba(245,158,11,0.35)] scale-105'
                  : 'bg-black/60 border-amber-900/40'
              }`}
            >
              <span className="text-[11px] sm:text-xs font-cinzel font-bold text-amber-200">
                {topPlayer.name}
              </span>
              <span className="text-amber-500/40" aria-hidden="true">
                ·
              </span>
              <span className="text-[10px] sm:text-[11px] text-amber-400/80">
                {topPlayer.isStanding
                  ? (language === 'fr' ? 'Reste et Médite' : 'Stands with Focus')
                  : activePlayerId === topPlayer.id
                  ? (language === 'fr' ? 'Canalise...' : 'Channeling...')
                  : (language === 'fr' ? 'En Attente' : 'Awaiting Action')}
              </span>
              {activePlayerId === topPlayer.id && topPlayer.isAI && phase !== 'PHASE_REVEAL' && phase !== 'ROUND_OVER' && phase !== 'MATCH_OVER' && (
                <button
                  type="button"
                  onClick={() => executeAITurn()}
                  className="px-1.5 py-0.5 text-[9px] sm:text-[10px] font-cinzel font-bold rounded bg-amber-500/30 hover:bg-amber-500/50 text-amber-200 border border-amber-500/50 cursor-pointer ml-1 animate-pulse"
                  title={language === 'fr' ? "Forcer l'action de l'IA" : "Force AI turn if paused"}
                >
                  {language === 'fr' ? 'Tour IA' : 'Prompt AI Move'}
                </button>
              )}
              {!isTopHandHidden ? (
                <span className="text-xs font-mono-numbers font-bold text-amber-300 flex items-center gap-1">
                  <span>Total: {topHandEval.total}</span>
                  {viewerHasInsight && phase !== 'PHASE_REVEAL' && phase !== 'ROUND_OVER' && phase !== 'MATCH_OVER' && (
                    <span className="text-[10px] text-sky-400 font-sans font-normal">(Insight 👁️)</span>
                  )}
                </span>
              ) : (
                <span className="text-[10px] sm:text-[11px] text-amber-500/80 font-cinzel flex items-center gap-1">
                  <Shield className="w-3 h-3 text-amber-400" />
                  <span>{language === 'fr' ? 'Main Protégée' : 'Hand Shielded'}</span>
                </span>
              )}
            </div>

            {/* Opponent / Top Player Card Fan */}
            <div className="flex items-center justify-center -space-x-3 sm:-space-x-4 md:-space-x-5 hover:space-x-1.5 transition-all duration-300">
              {topPlayer.hand.map((card, idx) => {
                const isInitialSlide = isInitialDealActive && idx < 3;
                const isRecentSlide = recentDrawAnim?.cardId === card.id;
                const isRevealFlip = phase === 'PHASE_REVEAL';
                const shouldSlide = isInitialSlide || isRecentSlide;
                const fromCut = isRecentSlide && recentDrawAnim?.source === 'cut';
                const dealStyle = shouldSlide
                  ? ({
                      animationDelay: isInitialSlide ? `${110 + idx * 210}ms` : '0ms',
                      '--deal-from-x': fromCut ? `${175 - idx * 42}px` : `${-105 - idx * 44}px`,
                      '--deal-rot': fromCut ? '10deg' : '-10deg',
                    } as React.CSSProperties)
                  : isRevealFlip
                  ? ({
                      animationDelay: `${idx * 90}ms`,
                    } as React.CSSProperties)
                  : undefined;

                const ambientRatio = Math.max(0, Math.min(1, ambientMagic / Math.max(1, maxAmbient)));
                const topIdleFloat =
                  !shouldSlide && !isRevealFlip && !prefersReducedMotion && ambientRatio > 0.12;
                const topLiftY = 1.2 + ambientRatio * 3.2;

                return (
                  <div
                    key={card.id}
                    data-card-interactive="true"
                    ref={(el) => {
                      if (el) cardElementMapRef.current.set(card.id, el);
                      else cardElementMapRef.current.delete(card.id);
                    }}
                    style={dealStyle}
                    className={`transition-transform duration-300 ${
                      shouldSlide
                        ? 'relative z-20 animate-deal-to-top'
                        : isRevealFlip
                        ? 'relative z-20 animate-card-reveal'
                        : ''
                    }`}
                  >
                    <motion.div
                      animate={
                        topIdleFloat
                          ? {
                              y: [0, topLiftY, 0],
                              rotate: idx % 2 === 0 ? [-0.35, 0.35, -0.35] : [0.35, -0.35, 0.35],
                            }
                          : { y: 0, rotate: 0 }
                      }
                      transition={
                        topIdleFloat
                          ? {
                              duration: Math.max(2.2, 4.1 - ambientRatio * 1.4),
                              delay: idx * 0.28,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                          : { duration: 0.25 }
                      }
                      className="will-change-transform"
                    >
                      <CardView
                        card={card}
                        size="md"
                        hideFace={isTopHandHidden}
                        expandOnHover={!isTopHandHidden}
                        isRoomSurging={isSurging || ambientRatio < 0.4}
                        cardBackTheme={selectedCardBack}
                        deckRarity={activeDeckRarity}
                        ambientMagicRatio={ambientRatio}
                      />
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ZONE B: CENTER DUEL ZONE (DECK, TARGET BALANCE, CUT PILE, DISCARD PILE) */}
          <div
            className={`relative my-auto flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 min-[390px]:gap-3.5 sm:gap-5 md:gap-8 lg:gap-10 py-1 shrink-0 ${
              activeDragSource ? 'z-40' : ''
            }`}
          >
            {/* Draw Deck Stack */}
            {(() => {
              const isLowDrawDeck = deck.length > 0 && deck.length <= 3;
              const isFinalCard = deck.length === 1;
              return (
                <div
                  className={`relative flex flex-col items-center gap-1 transition-all duration-700 ${
                    activeDragSource === 'deck' ? 'z-50' : 'z-10'
                  } ${
                    isBoardFocusDimmed ? 'opacity-20 scale-95 pointer-events-none' : 'opacity-100 scale-100'
                  }`}
                >
                  <div
                    ref={deckStackRef}
                    className={`relative w-14 h-20 sm:w-16 sm:h-22 md:w-18 md:h-26 rounded-xl border shadow-2xl transition-all ${
                      isInitialDealActive
                        ? 'animate-deck-riffle'
                        : isLowDrawDeck
                        ? 'animate-low-deck-pulse'
                        : ''
                    } ${
                      isLowDrawDeck
                        ? 'border-rose-400/90 ring-2 ring-rose-500/80 shadow-[0_0_24px_rgba(244,63,94,0.55)]'
                        : canBottomPlayerDraw
                        ? 'border-amber-900/60 ring-1 ring-amber-400/50 hover:ring-2 hover:ring-amber-400'
                        : 'border-amber-900/60'
                    }`}
                  >
                    {/* Low-Deck Pulsing Ember Aura Halo (≤ 3 cards remaining) */}
                    {isLowDrawDeck && (
                      <div
                        aria-hidden="true"
                        className="animate-low-deck-aura absolute -inset-1.5 rounded-2xl border-2 border-rose-400/85 bg-rose-500/15 pointer-events-none"
                      />
                    )}
                    {/* 3D Stack depth underneath dragged top card (thins dynamically on low deck) */}
                    {deck.length > 1 && (
                      <div
                        className={`absolute -top-1 -left-1 w-full h-full rounded-xl border pointer-events-none transition-colors ${
                          isLowDrawDeck
                            ? 'bg-rose-950/60 border-rose-500/50'
                            : 'bg-amber-950/40 border-amber-900/30'
                        }`}
                      />
                    )}
                    {deck.length > 2 && (
                      <div
                        className={`absolute -top-1.5 -left-1.5 w-full h-full rounded-xl border pointer-events-none transition-colors ${
                          isLowDrawDeck
                            ? 'bg-rose-950/75 border-rose-500/65'
                            : 'bg-amber-950/60 border-amber-900/40'
                        }`}
                      />
                    )}
                    {deck.length > 1 && (
                      <div className="absolute inset-0 pointer-events-none opacity-90">
                        <CardView
                          card={{ id: 'deck_under', discipline: 'knowledge', value: 0, faceUp: false }}
                          size="sm"
                          hideFace
                          cardBackTheme={selectedCardBack}
                          deckRarity={activeDeckRarity}
                          enableParallax={false}
                        />
                      </div>
                    )}

                    {deck.length > 0 ? (
                      <motion.div
                        key={deck[deck.length - 1].id}
                        data-drag-card="true"
                        drag={canBottomPlayerDraw}
                        dragSnapToOrigin
                        dragMomentum={false}
                        dragElastic={0.14}
                        whileHover={canBottomPlayerDraw ? { y: -4, scale: 1.04 } : undefined}
                        whileDrag={{
                          scale: 1.14,
                          rotate: -4,
                          zIndex: 60,
                          boxShadow:
                            '0 22px 44px rgba(0, 0, 0, 0.88), 0 0 28px rgba(251, 191, 36, 0.65)',
                        }}
                        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                        onDragStart={(_, info) => handleCardDragStart('deck', info)}
                        onDrag={(_, info) => handleCardDrag('deck', info)}
                        onDragEnd={(_, info) => handleCardDragEnd('deck', info)}
                        onClick={() => {
                          if (didDragMoveRef.current) return;
                          if (canBottomPlayerDraw) {
                            if (bottomPlayer.id === 'p1') handlePlayerDraw();
                            else handlePlayer2Draw();
                          }
                        }}
                        className={`relative w-full h-full rounded-xl select-none touch-none ${
                          canBottomPlayerDraw ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                        }`}
                        title={
                          isLowDrawDeck
                            ? t('table.deckLowTooltip', { count: deck.length })
                            : canBottomPlayerDraw
                            ? language === 'fr'
                              ? 'Glisser vers votre main ou cliquer pour piocher'
                              : 'Drag to your hand or click to draw'
                            : undefined
                        }
                      >
                        <CardView
                          card={{ id: 'deck_top', discipline: 'knowledge', value: 0, faceUp: false }}
                          size="sm"
                          hideFace
                          cardBackTheme={selectedCardBack}
                          deckRarity={activeDeckRarity}
                        />
                        {isLowDrawDeck && (
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 rounded-xl bg-gradient-to-t from-rose-600/35 via-transparent to-amber-400/15 ring-1 ring-inset ring-rose-300/75 pointer-events-none"
                          />
                        )}
                      </motion.div>
                    ) : (
                      <div
                        onClick={() => {
                          if (canBottomPlayerDraw) {
                            if (bottomPlayer.id === 'p1') handlePlayerDraw();
                            else handlePlayer2Draw();
                          }
                        }}
                        className="w-full h-full rounded-xl border-2 border-dashed border-amber-900/40 flex items-center justify-center text-[9px] text-amber-600 font-cinzel cursor-pointer"
                      >
                        {t('table.empty')}
                      </div>
                    )}
                  </div>
                  <span
                    className={`text-[9px] uppercase tracking-wider font-cinzel tabular-nums transition-colors ${
                      isLowDrawDeck ? 'text-rose-300 font-bold' : 'text-amber-300/70'
                    }`}
                  >
                    {t('table.deck', { count: deck.length })}
                  </span>
                  {isLowDrawDeck && (
                    <span
                      aria-live="polite"
                      className="inline-flex items-center gap-1 text-[9px] font-cinzel font-semibold text-rose-300 tracking-wide whitespace-nowrap"
                    >
                      <AlertTriangle className="w-2.5 h-2.5 text-rose-400 shrink-0" aria-hidden="true" />
                      <span>
                        {isFinalCard ? t('table.deckFinalCardWarning') : t('table.deckLowWarning')}
                      </span>
                    </span>
                  )}
                  {canBottomPlayerDraw && deck.length > 0 && !activeDragSource && (
                    <span className="text-[8px] font-cinzel text-amber-300/65 tracking-wider uppercase animate-pulse">
                      {language === 'fr' ? 'Glisser ↓' : 'Drag ↓'}
                    </span>
                  )}
                </div>
              );
            })()}

            {/* Center Wager Pile & Astrolabe Anchor (Stays Spotlighted during Reveal & Match Over) */}
            <div
              className={`resonance-panel relative text-center px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl backdrop-blur-md shadow-2xl transition-all duration-700 ${
                isBoardFocusDimmed
                  ? 'z-30 bg-black/85 border-2 border-amber-400/80 animate-reveal-spotlight scale-105'
                  : 'z-10 bg-black/60 border border-amber-900/50'
              }`}
            >
              <div className="resonance-accent-text text-[9px] uppercase tracking-widest font-cinzel text-amber-400/80 leading-tight">
                {t('table.targetBalance')}
              </div>
              <div className="font-mono-numbers font-black text-xl sm:text-2xl text-amber-200 leading-tight">
                {targetThreshold}
              </div>

              {isBoardFocusDimmed && (
                <div className="flex items-center justify-center gap-2 mt-1 pt-1 border-t border-amber-800/60 text-[10px] font-mono-numbers font-bold">
                  <span className="text-amber-300">
                    {topPlayer.name}: {topHandEval.total}
                  </span>
                  <span className="text-amber-500/50 font-cinzel">vs</span>
                  <span className="text-emerald-300">
                    {bottomPlayer.name}: {bottomHandEval.total}
                  </span>
                </div>
              )}

              <div className="text-[9px] text-amber-300/75 font-sans mt-0.5 leading-tight">
                {phase === 'PHASE_DRAW'
                  ? t('phase.draw')
                  : phase === 'PHASE_MANIPULATE'
                  ? t('phase.manipulate')
                  : phase === 'PHASE_REVEAL'
                  ? t('phase.reveal')
                  : t('phase.roundOver')}
              </div>
            </div>

            {/* Cut Pile */}
            <div
              className={`relative flex flex-col items-center gap-1 transition-all duration-700 ${
                activeDragSource === 'cut' ? 'z-50' : 'z-10'
              } ${
                isBoardFocusDimmed ? 'opacity-20 scale-95 pointer-events-none' : 'opacity-100 scale-100'
              }`}
            >
              <div
                ref={cutPileStackRef}
                className={`relative w-14 h-20 sm:w-16 sm:h-22 md:w-18 md:h-26 rounded-xl border border-amber-900/60 shadow-2xl transition-all ${
                  canBottomPlayerDraw && cutPile.length > 0
                    ? 'ring-1 ring-emerald-400/45 hover:ring-2 hover:ring-emerald-400'
                    : ''
                }`}
              >
                {/* Underlying card or empty outline visible while dragging top cut card */}
                {cutPile.length > 1 ? (
                  <div className="absolute inset-0 pointer-events-none opacity-85">
                    <CardView
                      card={cutPile[cutPile.length - 2]}
                      size="sm"
                      cardBackTheme={selectedCardBack}
                      deckRarity={activeDeckRarity}
                      enableParallax={false}
                    />
                  </div>
                ) : (
                  <div className="absolute inset-0 rounded-xl border-2 border-dashed border-amber-900/40 flex items-center justify-center text-[9px] text-amber-600 font-cinzel pointer-events-none">
                    {t('table.empty')}
                  </div>
                )}

                {cutPile.length > 0 && (
                  <motion.div
                    key={cutPile[cutPile.length - 1].id}
                    data-drag-card="true"
                    drag={canBottomPlayerDraw}
                    dragSnapToOrigin
                    dragMomentum={false}
                    dragElastic={0.14}
                    whileHover={canBottomPlayerDraw ? { y: -4, scale: 1.04 } : undefined}
                    whileDrag={{
                      scale: 1.14,
                      rotate: 4,
                      zIndex: 60,
                      boxShadow:
                        '0 22px 44px rgba(0, 0, 0, 0.88), 0 0 28px rgba(52, 211, 153, 0.65)',
                    }}
                    transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                    onDragStart={(_, info) => handleCardDragStart('cut', info)}
                    onDrag={(_, info) => handleCardDrag('cut', info)}
                    onDragEnd={(_, info) => handleCardDragEnd('cut', info)}
                    onClick={() => {
                      if (didDragMoveRef.current) return;
                      if (canBottomPlayerDraw) {
                        if (bottomPlayer.id === 'p1') handlePlayerCut();
                        else handlePlayer2Cut();
                      }
                    }}
                    className={`relative w-full h-full rounded-xl select-none touch-none ${
                      canBottomPlayerDraw ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                    }`}
                    title={
                      canBottomPlayerDraw
                        ? language === 'fr'
                          ? 'Glisser vers votre main ou cliquer pour couper'
                          : 'Drag to your hand or click to cut'
                        : undefined
                    }
                  >
                    <CardView
                      card={cutPile[cutPile.length - 1]}
                      size="sm"
                      cardBackTheme={selectedCardBack}
                      deckRarity={activeDeckRarity}
                    />
                  </motion.div>
                )}
              </div>
              <span className="text-[9px] uppercase tracking-wider font-cinzel text-amber-300/70">
                {language === 'fr' ? `Défausse (${cutPile.length})` : `Cut Pile (${cutPile.length})`}
              </span>
              {canBottomPlayerDraw && cutPile.length > 0 && !activeDragSource && (
                <span className="text-[8px] font-cinzel text-emerald-300/65 tracking-wider uppercase animate-pulse">
                  {language === 'fr' ? 'Glisser ↓' : 'Drag ↓'}
                </span>
              )}
            </div>

            {/* Visual Discard Pile Area (Last 5 Cards + Hover Burn & Transmute History) */}
            <DiscardPileZone
              entries={discardHistory}
              isDimmed={isBoardFocusDimmed}
            />
          </div>

          {/* Interactive Tabletop Runic Rituals Layer (swipe gestures generate ambient magic scaled by Decay) */}
          <RunicRitualsLayer
            containerRef={tableSurfaceRef}
            enabled={
              (phase === 'PHASE_DRAW' || phase === 'PHASE_MANIPULATE') &&
              !isPassAndPlayShieldActive &&
              !showSetupModal
            }
            decayState={tableDecayState}
            ritualsRemaining={Math.max(0, 2 - ritualsCompletedThisRound)}
            language={language}
            onRitualComplete={handleCompleteRunicRitual}
            astralRevealedCount={astralRevealedCards.length}
            onViewAstralCards={() => setShowAstralRevealModal(true)}
          />

          {/* ZONE C: ACTIVE PLAYER HAND (BOTTOM ZONE & DRAG DROP TARGET) */}
          <div
            ref={playerHandDropRef}
            className={`relative flex flex-col items-center shrink-0 rounded-2xl px-1.5 sm:px-4 py-1 sm:py-1.5 transition-all duration-300 ${
              isBoardFocusDimmed ? 'z-30' : 'z-10'
            } ${
              activeDragSource
                ? isOverHandDropZone
                  ? activeDragSource === 'cut'
                    ? 'bg-emerald-950/35 ring-2 ring-emerald-400/85 shadow-[0_0_32px_rgba(16,185,129,0.38)] scale-[1.02]'
                    : 'bg-amber-950/35 ring-2 ring-amber-400/85 shadow-[0_0_32px_rgba(251,191,36,0.38)] scale-[1.02]'
                  : 'ring-1 ring-dashed ring-amber-400/45 bg-black/20'
                : ''
            }`}
          >
            {activeDragSource && (
              <div
                className={`mb-1 px-3 py-0.5 rounded-md border text-[10px] font-cinzel font-bold uppercase tracking-wider pointer-events-none transition-all ${
                  isOverHandDropZone
                    ? activeDragSource === 'cut'
                      ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100 shadow-lg'
                      : 'bg-amber-950/90 border-amber-400 text-amber-100 shadow-lg'
                    : 'bg-black/70 border-amber-700/50 text-amber-200/80'
                }`}
              >
                {isOverHandDropZone
                  ? activeDragSource === 'cut'
                    ? language === 'fr'
                      ? '✦ Relâcher pour couper la carte'
                      : '✦ Release to Claim Cut Card'
                    : language === 'fr'
                    ? '✦ Relâcher pour piocher dans la main'
                    : '✦ Release to Draw into Hand'
                  : language === 'fr'
                  ? 'Déposer la carte dans votre main'
                  : 'Drag Card Here to Add to Hand'}
              </div>
            )}
            {/* Player Hand Header with Click-to-Rename */}
            <div
              className={`resonance-chip flex flex-wrap items-center justify-center gap-x-2 sm:gap-x-3 gap-y-0.5 px-2.5 py-0.5 border rounded-xl sm:rounded-full backdrop-blur-md mb-1 sm:mb-1.5 transition-all duration-700 ${
                phase === 'PHASE_REVEAL'
                  ? 'bg-black/85 border-amber-400/75 shadow-[0_0_20px_rgba(245,158,11,0.35)] scale-105'
                  : 'bg-black/60 border-amber-900/40'
              }`}
            >
              {editingPlayerNameId === bottomPlayer.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = editingPlayerNameValue.trim();
                    if (trimmed) {
                      if (bottomPlayer.id === 'p1') {
                        setPlayer1((p) => ({ ...p, name: trimmed }));
                      } else {
                        setPlayer2((p) => ({ ...p, name: trimmed }));
                      }
                    }
                    setEditingPlayerNameId(null);
                  }}
                  className="flex items-center gap-1"
                >
                  <input
                    type="text"
                    maxLength={20}
                    value={editingPlayerNameValue}
                    onChange={(e) => setEditingPlayerNameValue(e.target.value)}
                    className="px-1.5 py-0.5 bg-black/90 border border-amber-400 rounded text-[11px] text-amber-200 font-cinzel w-24 focus:outline-none"
                    autoFocus
                    onBlur={() => {
                      const trimmed = editingPlayerNameValue.trim();
                      if (trimmed) {
                        if (bottomPlayer.id === 'p1') {
                          setPlayer1((p) => ({ ...p, name: trimmed }));
                        } else {
                          setPlayer2((p) => ({ ...p, name: trimmed }));
                        }
                      }
                      setEditingPlayerNameId(null);
                    }}
                  />
                  <button type="submit" className="text-amber-400 hover:text-amber-200 cursor-pointer">
                    <Check className="w-3 h-3" />
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPlayerNameId(bottomPlayer.id as 'p1' | 'p2');
                    setEditingPlayerNameValue(bottomPlayer.name);
                  }}
                  className="text-[11px] sm:text-xs font-cinzel font-bold text-amber-200 hover:text-amber-300 flex items-center gap-1 transition-colors group cursor-pointer"
                  title="Click to rename your magician"
                >
                  <span>{bottomPlayer.name}</span>
                  <span className="text-[9px] text-amber-400/60 font-sans">
                    {gameMode === 'single_player' ? (language === 'fr' ? '(Vous)' : '(You)') : (language === 'fr' ? '(Actif)' : '(Active)')}
                  </span>
                  <Edit2 className="w-2.5 h-2.5 text-amber-500/50 group-hover:text-amber-300 transition-colors" />
                </button>
              )}
              <span className="text-amber-500/40" aria-hidden="true">
                ·
              </span>
              <span className="text-[11px] sm:text-xs font-mono-numbers font-bold text-amber-300 whitespace-nowrap">
                {language === 'fr' ? 'Total Main :' : 'Hand Total:'} {bottomHandEval.total}
              </span>
              <span className="text-amber-500/40" aria-hidden="true">
                ·
              </span>
              <span className="text-[10px] sm:text-[11px] text-amber-400/80 whitespace-nowrap">
                {language === 'fr' ? 'Écart Cible :' : 'Δ from Target:'} {Math.abs(bottomHandEval.total - targetThreshold)}
              </span>
              {bottomPlayer.hand.length > 0 && (
                <>
                  <span className="text-amber-500/40" aria-hidden="true">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => setInspectedGalleryCardId(bottomPlayer.hand[0].id)}
                    className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-cinzel font-semibold text-amber-300 hover:text-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    title={
                      language === 'fr'
                        ? 'Ouvrir la Galerie Runique pour inspecter vos cartes'
                        : 'Open Runic Gallery to inspect cards in hand'
                    }
                  >
                    <Eye className="w-3 h-3 text-amber-400" />
                    <span>{language === 'fr' ? 'Galerie' : 'Gallery'}</span>
                  </button>
                </>
              )}
              <span className="text-amber-500/40" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={toggleCardArtStyle}
                className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-cinzel font-semibold text-amber-300/90 hover:text-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title={t('setup.cardArtStyle.cycleHint')}
              >
                <Paintbrush className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{t(activeStyleMeta.titleKey)}</span>
              </button>
            </div>

            {/* Active Spell Chain / Synergy Buff Pill */}
            {(spellChainEvents.length > 0 || nextMagicGainDoubled || nextTransmuteDcBuff > 0) &&
              phase === 'PHASE_MANIPULATE' && (
                <div className="mb-1 flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-950/75 border border-cyan-500/50 text-[10px] font-cinzel text-cyan-200 shadow-md">
                  <Link2 className="w-3 h-3 text-cyan-300" />
                  <span>
                    {language === 'fr' ? 'Chaîne' : 'Chain'}: {spellChainEvents.length}
                  </span>
                  {nextMagicGainDoubled && (
                    <span className="px-1.5 py-0.2 rounded bg-amber-500/25 border border-amber-400/60 text-amber-200 font-bold">
                      {language === 'fr' ? '2× Gain Magie' : '2× Magic Gain'}
                    </span>
                  )}
                  {nextTransmuteDcBuff > 0 && (
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/25 border border-emerald-400/60 text-emerald-200 font-bold">
                      -{nextTransmuteDcBuff} {language === 'fr' ? 'DD' : 'DC'}
                    </span>
                  )}
                </div>
              )}

            {/* Active Player Card Fan */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-center -space-x-2 min-[390px]:-space-x-2.5 sm:-space-x-4 md:-space-x-5 gap-y-1 hover:space-x-1 sm:hover:space-x-1.5 transition-all duration-300">
              {bottomPlayer.hand.map((card, idx) => {
                const isInitialSlide = isInitialDealActive && idx < 3;
                const isRecentSlide = recentDrawAnim?.cardId === card.id;
                const shouldSlide = isInitialSlide || isRecentSlide;
                const fromCut = isRecentSlide && recentDrawAnim?.source === 'cut';
                const dealStyle = shouldSlide
                  ? ({
                      animationDelay: isInitialSlide ? `${idx * 210}ms` : '0ms',
                      '--deal-from-x': fromCut ? `${175 - idx * 42}px` : `${-105 - idx * 44}px`,
                      '--deal-rot': fromCut ? '-10deg' : '10deg',
                    } as React.CSSProperties)
                  : undefined;

                const isComboReadyCard = isCardSpellChainParticipant(card);
                const ambientRatio = Math.max(0, Math.min(1, ambientMagic / Math.max(1, maxAmbient)));
                const shouldArcaneLevitate =
                  !shouldSlide && !prefersReducedMotion && (shouldBreatheActiveHand || ambientRatio > 0.12);

                const floatLiftPx = isComboReadyCard
                  ? -(4.5 + ambientRatio * 5.5)
                  : -(1.5 + ambientRatio * 6.5);
                const swayDeg = (idx % 2 === 0 ? 1 : -1) * (0.35 + ambientRatio * 1.15);
                const pulseScale = isComboReadyCard
                  ? 1.028 + ambientRatio * 0.022
                  : 1.006 + ambientRatio * 0.024;
                const cycleDuration = isComboReadyCard
                  ? Math.max(1.35, 2.2 - ambientRatio * 0.65)
                  : Math.max(1.85, 3.85 - ambientRatio * 1.65);

                return (
                  <motion.div
                    key={card.id}
                    layout={!shouldSlide && !prefersReducedMotion ? 'position' : false}
                    data-card-interactive="true"
                    ref={(el) => {
                      if (el) cardElementMapRef.current.set(card.id, el);
                      else cardElementMapRef.current.delete(card.id);
                    }}
                    style={dealStyle}
                    title={
                      language === 'fr'
                        ? 'Cliquer pour inspecter dans la Galerie Runique'
                        : 'Click to inspect in Runic Gallery'
                    }
                    className={`relative ${
                      shouldSlide ? 'z-20 animate-deal-to-bottom' : 'hand-card-expand'
                    }`}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  >
                    <motion.div
                      animate={
                        shouldArcaneLevitate
                          ? {
                              y: [0, floatLiftPx, 0],
                              rotate: [-swayDeg * 0.5, swayDeg, -swayDeg * 0.5],
                              scale: [1, pulseScale, 1],
                            }
                          : { y: 0, rotate: 0, scale: 1 }
                      }
                      whileHover={{ y: 0, rotate: 0, scale: 1 }}
                      transition={
                        shouldArcaneLevitate
                          ? {
                              duration: cycleDuration,
                              delay: (idx * 0.24) % 1.4,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                          : { duration: 0.2 }
                      }
                      style={
                        isComboReadyCard && shouldBreatheActiveHand
                          ? {
                              filter:
                                'drop-shadow(0 10px 16px rgba(34, 211, 238, 0.55)) drop-shadow(0 0 10px rgba(251, 191, 36, 0.4))',
                            }
                          : undefined
                      }
                      className="will-change-transform"
                    >
                      <CardView
                        card={card}
                        size="md"
                        expandOnHover
                        isSelectable
                        isSpellChainReady={isComboReadyCard}
                        isRoomSurging={isSurging || ambientRatio < 0.4}
                        cardBackTheme={selectedCardBack}
                        deckRarity={activeDeckRarity}
                        ambientMagicRatio={ambientRatio}
                        onClick={() => setInspectedGalleryCardId(card.id)}
                      />
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* BOTTOM CONTROLS & TURN STATUS */}
        <div
          className={`mt-1.5 sm:mt-2 shrink-0 transition-all duration-700 ${
            phase === 'MATCH_OVER'
              ? 'opacity-20 brightness-50 pointer-events-none'
              : phase === 'PHASE_REVEAL'
              ? 'opacity-80'
              : 'opacity-100'
          }`}
        >
          {phase === 'ROUND_OVER' ? (
            <div className="resonance-panel w-full max-w-md mx-auto p-2.5 sm:p-3 rounded-xl bg-amber-950/80 border border-amber-600/70 text-center space-y-1.5 shadow-2xl transition-colors duration-700">
              <h3 className="resonance-accent-text text-xs sm:text-sm font-cinzel font-bold text-amber-200">
                Round {currentRound} Concluded
              </h3>
              <p className="text-[11px] text-amber-300/80">
                {roundResults[roundResults.length - 1]?.summary}
              </p>
              <button
                type="button"
                onClick={handleNextRound}
                aria-keyshortcuts="N"
                className="resonance-cta inline-flex items-center justify-center gap-1.5 px-5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-cinzel font-bold text-[11px] uppercase tracking-wider shadow-md shadow-amber-600/30 transition-all cursor-pointer"
              >
                <span>Proceed to Round {currentRound + 1}</span>
                <kbd className="hidden md:inline-flex items-center justify-center px-1 py-0.2 text-[9px] font-mono font-bold rounded bg-black/20 border border-black/30 text-current">
                  N
                </kbd>
              </button>
            </div>
          ) : phase === 'PHASE_REVEAL' ? (
            <div className="w-full max-w-md mx-auto py-2 px-4 rounded-xl bg-[#140c08]/90 border border-amber-500/50 text-center shadow-[0_0_24px_rgba(245,158,11,0.25)] flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
              <span className="text-xs font-cinzel font-bold tracking-wider uppercase text-amber-200">
                {language === 'fr'
                  ? 'Révélation Runique · Calcul des Scores Finaux...'
                  : 'Runic Revelation · Unveiling Final Scores...'}
              </span>
            </div>
          ) : (
            <ActionControls
              player={bottomPlayer}
              phase={phase}
              ambientMode={ambientMode}
              ambientMagic={ambientMagic}
              maxAmbient={maxAmbient}
              deckCount={deck.length}
              manipulationRound={manipulationRound}
              onDraw={bottomPlayer.id === 'p1' ? handlePlayerDraw : handlePlayer2Draw}
              onCut={bottomPlayer.id === 'p1' ? handlePlayerCut : handlePlayer2Cut}
              onOpenChannel={() => setShowChannelModal(true)}
              onAttemptInsight={() => setShowInsightModal(true)}
              onOpenWhispers={() => setShowWhispersModal(true)}
              onOpenSpellChain={() => setShowSpellChainModal(true)}
              onOpenBlink={() => setShowBlinkModal(true)}
              onStandOrBluff={bottomPlayer.id === 'p1' ? handleStandOrBluff : handlePlayer2StandOrBluff}
              isCurrentTurn={gameMode === 'single_player' ? activePlayerId === 'p1' : true}
              hasInsightOnOpponent={viewerHasInsight}
              hasPeekedBottom={Boolean(bottomPlayer.peekedBottomCard)}
              hasEventCards={bottomPlayer.hand.some((c) => c.isEvent)}
              hasSpellChainMatch={hasPotentialSpellChainInHand}
              hasJokerInHand={bottomPlayer.hand.some((c) => c.isJoker && c.jokerType === 'L')}
              onReplaceJoker={() => setShowReplaceJokerModal(true)}
              canSense={!hasUsedSenseThisGame && ambientMagic >= 100}
              hasPermanentSense={hasPermanentSense}
              onOpenSenseModal={() => setShowSenseModal(true)}
              matchManipulationCount={bottomManipulationCount}
              arcaneFatiguePenalty={bottomArcaneFatiguePenalty}
              onSortHand={handleSortHand}
              activeSortMode={bottomSortState?.mode ?? null}
              sortDirection={bottomSortState?.dir ?? 'asc'}
            />
          )}
        </div>
        </>
        )}
      </main>

      {/* DUEL CHRONICLE LOG DRAWER (SLIDE-OVER ON DESKTOP & MOBILE) */}
      {showLogDrawer && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md p-4 bg-black/85 backdrop-blur-md shadow-2xl flex flex-col">
          <div className="flex justify-end mb-2">
            <button
              onClick={() => setShowLogDrawer(false)}
              className="text-xs font-cinzel font-semibold text-amber-300 hover:text-amber-100"
            >
              Close Chronicle ✕
            </button>
          </div>
          <div className="flex-1 overflow-hidden">
            <ParchmentLog logs={logs} />
          </div>
        </div>
      )}

      {/* ARCANE FLOW D3 CHART SLIDE-OUT DRAWER */}
      <ArcaneFlowDrawer
        isOpen={showArcaneFlowDrawer}
        onClose={() => setShowArcaneFlowDrawer(false)}
        history={arcaneStrainHistory}
        currentStrain={accumulatedArcaneStrain}
        matchArcaneStrain={matchArcaneStrain}
        totalMagicConsumed={totalMagicConsumed}
        currentRound={currentRound}
      />

      {/* PASS & PLAY SHIELD SCREEN */}
      {isPassAndPlayShieldActive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#0c0806]/95 backdrop-blur-lg text-center">
          <div className="max-w-md p-6 rounded-2xl bg-[#1c120c] border border-amber-800/80 space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-amber-950/80 border border-amber-500/40 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              <Shield className="w-8 h-8 text-amber-400 animate-pulse" />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-widest font-cinzel font-bold text-amber-400/80 mb-1">
                Pass & Play Handover
              </div>
              <h2 className="text-xl font-cinzel font-bold text-amber-100">
                Hand Device to {activePlayerId === 'p1' ? player1.name : player2.name}
              </h2>
            </div>
            <p className="text-xs text-amber-300/80 leading-relaxed">
              Magical veil active. All cards and arcane totals are shielded from your opponent&apos;s prying gaze.
            </p>
            <button
              type="button"
              onClick={() => setIsPassAndPlayShieldActive(false)}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-black font-cinzel font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-600/30 transition-all cursor-pointer"
            >
              I am {activePlayerId === 'p1' ? player1.name : player2.name} · Reveal Hand
            </button>
            <p className="text-[10px] text-amber-400/55 font-cinzel">
              {language === 'fr'
                ? 'Raccourcis clavier verrouillés jusqu’à la révélation.'
                : 'Keyboard shortcuts locked until hand is revealed.'}
            </p>
          </div>
        </div>
      )}

      {/* CHANNEL AMBIENT MAGIC MODAL */}
      {showChannelModal && (
        <ChannelModal
          ownHand={bottomPlayer.hand}
          opponentHand={topPlayer.hand}
          opponentName={topPlayer.name}
          hasInsightOnOpponent={viewerHasInsight}
          currentAmbient={ambientMagic}
          transmuteDcBuff={nextTransmuteDcBuff}
          arcaneFatiguePenalty={bottomArcaneFatiguePenalty}
          matchManipulationCount={bottomManipulationCount}
          initialTargetCardId={channelInitialCardId}
          onConfirm={(targetCardId, isOpponentCard, targetValue, success, roll, diff, totalCost, dcBonus) => {
            setChannelInitialCardId(undefined);
            handleTransmuteCard(
              bottomPlayer.id as 'p1' | 'p2',
              targetCardId,
              isOpponentCard,
              targetValue,
              success,
              roll,
              diff,
              totalCost,
              dcBonus
            );
          }}
          onClose={() => {
            setChannelInitialCardId(undefined);
            setShowChannelModal(false);
          }}
        />
      )}

      {/* INSIGHT CHECK MODAL */}
      {showInsightModal && (
        <InsightModal
          opponentName={topPlayer.name}
          opponentTotal={topHandEval.total}
          opponentCards={topPlayer.hand}
          targetThreshold={targetThreshold}
          currentAmbient={ambientMagic}
          onConfirm={() => handleExecuteInsight(bottomPlayer.id as 'p1' | 'p2')}
          onClose={() => setShowInsightModal(false)}
        />
      )}

      {/* RUNIC WHISPERS MODAL (50 MAGIC · PEEK BOTTOM DECK CARD) */}
      {showWhispersModal && (
        <RunicWhispersModal
          deckCount={deck.length}
          currentAmbient={ambientMagic}
          peekedCard={bottomPlayer.peekedBottomCard ?? null}
          onConfirmCast={() => handleExecuteRunicWhispers(bottomPlayer.id as 'p1' | 'p2', false)}
          onClose={handleCloseWhispersModal}
        />
      )}

      {/* ASTRAL ALIGNMENT REVEAL MODAL (+250 MAGIC · TOP 2 DRAW DECK CARDS) */}
      {showAstralRevealModal && (
        <AstralAlignmentRevealModal
          revealedCards={astralRevealedCards}
          magicGained={astralLastMagicGain}
          deckCount={deck.length}
          onClose={() => setShowAstralRevealModal(false)}
        />
      )}

      {/* SPELL CHAIN · EVENT COMBO MODAL */}
      {showSpellChainModal && (
        <SpellChainModal
          hand={bottomPlayer.hand}
          spellChainEvents={spellChainEvents}
          triggeredCombos={triggeredChainCombos}
          currentAmbient={ambientMagic}
          maxAmbient={maxAmbient}
          targetThreshold={targetThreshold}
          playerTotal={bottomHandEval.total}
          nextMagicGainDoubled={nextMagicGainDoubled}
          nextTransmuteDcBuff={nextTransmuteDcBuff}
          onCastEvent={(card) => handleCastEventCard(bottomPlayer.id as 'p1' | 'p2', card, false)}
          onClose={() => setShowSpellChainModal(false)}
        />
      )}

      {/* BLINK PIVOT MODAL (UNLEASHED ONLY · 500 MAGIC) */}
      {showBlinkModal && ambientMode === 'unleashed' && (
        <BlinkModal
          opponentName={topPlayer.name}
          opponentHandCount={topPlayer.hand.length}
          currentAmbient={ambientMagic}
          hasInsightOnOpponent={viewerHasInsight}
          onConfirm={() => handleExecuteBlink(bottomPlayer.id as 'p1' | 'p2')}
          onClose={() => setShowBlinkModal(false)}
        />
      )}

      {/* RULES & LORE MODAL */}
      {showRulesModal && (
        <RulesModal initialTab={pushRuleset} onClose={() => setShowRulesModal(false)} />
      )}

      {/* INTERACTIVE TUTORIAL MODAL */}
      {showTutorialModal && (
        <TutorialModal
          initialTab={pushRuleset}
          onClose={() => setShowTutorialModal(false)}
          onStartDuel={() => {
            setShowTutorialModal(false);
            setShowSetupModal(true);
          }}
        />
      )}

      {/* GAME SETUP MODAL */}
      {showSetupModal && (
        <GameSetupModal
          unlockedMilestoneIds={userStats.unlockedMilestoneIds}
          selectedCardBack={selectedCardBack}
          selectedArena={selectedArena}
          selectedAvatarId={selectedAvatarId}
          roomResonanceEnabled={roomResonanceEnabled}
          roomResonancePaletteId={roomResonancePaletteId}
          hideAmbientBar={hideAmbientBar}
          arenaWeatherEnabled={arenaWeatherEnabled}
          weatherChoice={weatherChoice}
          soundscapePreset={soundscapePreset}
          whisperVolume={whisperVolume}
          whisperPitch={whisperPitch}
          initialJokerConfig={jokerConfig}
          initialRuleset={pushRuleset}
          initialOriginalTournament={originalTournamentEnabled}
          initialOriginalAmbientMode={originalAmbientMode}
          initialOriginalMaxMana={originalMaxMana}
          initialOriginalAmbientDisplay={originalAmbientDisplay}
          selectedOriginalDeck={selectedOriginalDeck}
          playerXp={userStats.xp}
          onSelectCardBack={handleSelectCardBack}
          onSelectOriginalDeck={handleSelectOriginalDeck}
          onSelectArena={handleSelectArena}
          onSelectAvatar={handleSelectAvatarId}
          onToggleRoomResonance={handleToggleRoomResonance}
          onChangeResonancePalette={handleChangeResonancePalette}
          onToggleHideAmbientBar={handleToggleHideAmbientBar}
          onToggleArenaWeather={handleToggleArenaWeather}
          onSelectWeatherChoice={handleSelectWeatherChoice}
          onSelectSoundscapePreset={handleSelectSoundscapePreset}
          onChangeWhisperVolume={handleChangeWhisperVolume}
          onChangeWhisperPitch={handleChangeWhisperPitch}
          canClose={phase !== 'SETUP'}
          onStartGame={handleStartGame}
          onOpenTutorial={() => setShowTutorialModal(true)}
          onClose={() => setShowSetupModal(false)}
        />
      )}

      {/* MYTHIC FILLORIAN WHITE LADY WIN JOKER VICTORY SEQUENCE (Round & Match Sovereign Wish) */}
      <WhiteLadyVictoryOverlay sequence={whiteLadyVictorySequence} />

      {/* SCREEN-WIDE ARCANE VICTORY SHOWCASE CREST (1.65s unobstructed particle & rune celebration) */}
      {phase === 'MATCH_OVER' &&
        arcaneVictorySequence &&
        arcaneVictorySequence.variant !== 'white_lady' &&
        !showMatchOverModal && (
        <div
          aria-live="polite"
          className="fixed inset-0 z-[46] pointer-events-none flex items-center justify-center p-6"
        >
          <div className="animate-victory-crest px-8 py-5 rounded-2xl bg-gradient-to-b from-[#1e120a]/85 via-[#130b08]/88 to-[#1b0e18]/85 border-2 border-amber-400/80 shadow-[0_0_55px_rgba(245,158,11,0.5),0_0_95px_rgba(168,85,247,0.38)] backdrop-blur-md text-center flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-2 text-amber-300">
              <Crown className="w-6 h-6 text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
              <span className="text-xs font-cinzel font-black uppercase tracking-[0.26em] text-amber-300">
                {t('victory.arcaneTitle')}
              </span>
              <Crown className="w-6 h-6 text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
            </div>
            <div className="text-2xl sm:text-3xl font-decorative font-black text-amber-100 drop-shadow-[0_2px_16px_rgba(251,191,36,0.65)]">
              {arcaneVictorySequence.winnerName}
            </div>
            <div className="text-[11px] font-cinzel text-purple-200/90 tracking-wider">
              {t('victory.arcaneSubtitle')}
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER MODAL (VICTORY / DEFEAT) */}
      {phase === 'MATCH_OVER' && matchWinner && showMatchOverModal && (
        <GameOverModal
          winnerId={matchWinner}
          isPlayerWinner={matchWinner === 'p1'}
          playerName={player1.name}
          opponentName={player2.name}
          wager={wager}
          roundResults={roundResults}
          xpReport={lastMatchXpReport}
          skipMountVictoryAudio={Boolean(arcaneVictorySequence)}
          onRematch={handleRematch}
          onNewDuel={() => {
            clearVictorySequence();
            setShowSetupModal(true);
            setPhase('SETUP');
          }}
        />
      )}

      {/* ACHIEVEMENTS / HALL OF HONORS MODAL */}
      {showAchievementsModal && (
        <AchievementsModal
          stats={userStats}
          onClose={() => setShowAchievementsModal(false)}
        />
      )}

      {/* MILESTONE UNLOCKED CELEBRATION BANNER */}
      <MilestoneCelebration
        milestone={newlyUnlockedMilestone}
        onDismiss={() => setNewlyUnlockedMilestone(null)}
      />

      {/* SENSE ROOM RESONANCE MODAL */}
      {showSenseModal && (
        <SenseResonanceModal
          currentAmbient={ambientMagic}
          maxAmbient={maxAmbient}
          onConfirmCast={handleConfirmSenseResonance}
          onClose={() => setShowSenseModal(false)}
        />
      )}

      {/* REPLACE JOKER (DC 18) MODAL */}
      {showReplaceJokerModal && bottomPlayer.hand.some((c) => c.isJoker && c.jokerType === 'L') && (
        <ReplaceJokerModal
          jokerCard={bottomPlayer.hand.find((c) => c.isJoker && c.jokerType === 'L')!}
          opponentName={topPlayer.name}
          currentAmbient={ambientMagic}
          arcaneFatiguePenalty={bottomArcaneFatiguePenalty}
          matchManipulationCount={bottomManipulationCount}
          onConfirmExorcism={(roll, success, isNat20, magicSpent, nat20Choice) =>
            handleConfirmJokerExorcism(roll, success, isNat20, magicSpent, nat20Choice)
          }
          onClose={() => setShowReplaceJokerModal(false)}
        />
      )}

      {/* RUNIC GLOSSARY SIDE-DRAWER */}
      <RunicGlossaryDrawer
        isOpen={showGlossaryDrawer}
        onClose={() => setShowGlossaryDrawer(false)}
        includeJokers={jokerConfig.includeJokers}
        hasWhiteLady={jokerConfig.enableWhiteLady}
        lossJokerCount={jokerConfig.lossJokerCount}
        hasQuestingBeast={
          jokerConfig.enableQuestingBeast &&
          userStats.unlockedMilestoneIds.includes('rank_graduate')
        }
        hasEmberUmberScale={
          jokerConfig.enableEmberUmberScale &&
          userStats.unlockedMilestoneIds.includes('rank_high_king')
        }
        ambientMode={ambientMode}
        gameMode={gameMode}
        remainingDeck={deck}
        phase={phase}
      />

      {/* BRAKEBILLS AVATAR SELECTION MODAL */}
      {showAvatarModal && (
        <AvatarSelectModal
          selectedAvatarId={selectedAvatarId || BRAKEBILLS_AVATARS[0].id}
          onSelectAvatar={handleSelectAvatar}
          onClose={() => setShowAvatarModal(false)}
        />
      )}

      {/* FULL-SCREEN RUNIC GALLERY VIEWER */}
      <AnimatePresence>
        {inspectedGalleryCardId && bottomPlayer.hand.length > 0 && (
          <RunicGalleryModal
            hand={bottomPlayer.hand}
            initialCardId={inspectedGalleryCardId}
            playerName={bottomPlayer.name}
            phase={phase}
            cardBackTheme={selectedCardBack}
            deckRarity={activeDeckRarity}
            discardHistory={discardHistory}
            canTransmuteCard={
              phase === 'PHASE_MANIPULATE' &&
              !bottomPlayer.hasChanneled &&
              !bottomPlayer.isStanding &&
              ambientMagic >= 150 &&
              (gameMode === 'pass_and_play' || activePlayerId === 'p1')
            }
            canInvokeEvent={
              phase === 'PHASE_MANIPULATE' &&
              !bottomPlayer.isStanding &&
              (gameMode === 'pass_and_play' || activePlayerId === 'p1')
            }
            canExorciseJoker={
              phase === 'PHASE_MANIPULATE' &&
              !bottomPlayer.hasChanneled &&
              !bottomPlayer.isStanding &&
              (gameMode === 'pass_and_play' || activePlayerId === 'p1')
            }
            onTransmuteCard={(card) => {
              setChannelInitialCardId(card.id);
              setShowChannelModal(true);
            }}
            onInvokeEvent={() => setShowSpellChainModal(true)}
            onExorciseJoker={() => setShowReplaceJokerModal(true)}
            onClose={() => setInspectedGalleryCardId(null)}
          />
        )}
      </AnimatePresence>

      {/* IMMERSIVE MATCH-START CHAMBER VEIL FADE OVERLAY */}
      {isMatchEntering && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none bg-[#090503] animate-match-veil-fade"
        />
      )}

      {/* OFFLINE CONNECTIVITY INDICATOR */}
      <OfflineIndicator />
    </div>
  );
}
