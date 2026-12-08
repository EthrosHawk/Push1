import React, { useEffect, useState } from 'react';
import {
  GameMode,
  AIDifficulty,
  Wager,
  WagerType,
  AmbientMode,
  CardBackId,
  ArenaId,
  DeckJokerConfig,
  CustomDeckLoadout,
  RoomResonancePaletteId,
  SoundscapePresetId,
  ArenaWeatherChoice,
  Avatar,
  CardArtStyle,
  PushRuleset,
  OriginalDeckId,
  OriginalAmbientDisplayMode,
} from '../types/game';
import {
  ORIGINAL_ARCADE_DEFAULT_MANA,
  ORIGINAL_ARCADE_MANA_MAX,
  ORIGINAL_ARCADE_MANA_MIN,
  ORIGINAL_MAX_MANA,
  ORIGINAL_TOURNAMENT_ROSTER,
  ORIGINAL_UNLEASHED_MANA_MAX,
  ORIGINAL_UNLEASHED_MANA_MIN,
  ORIGINAL_DECKS,
  isOriginalDeckUnlocked,
  loadSelectedOriginalDeck,
} from '../utils/originalMode';
import { SOUNDSCAPE_PRESETS, soundEngine } from '../utils/audio';
import {
  getAvatarById,
  loadSelectedAvatarId,
  saveSelectedAvatarId,
} from '../utils/avatars';
import { AvatarSelectModal } from './AvatarSelectModal';
import {
  CARD_BACK_SKINS,
  ARENA_THEMES,
  isCardBackUnlocked,
  isArenaUnlocked,
  getRankForXp,
  AI_WIN_XP_REWARD,
  getDefaultJokerConfig,
  sanitizeJokerConfig,
  loadCustomLoadouts,
  saveCustomLoadouts,
  loadActiveLoadoutId,
  saveActiveLoadoutId,
} from '../types/achievements';
import {
  ROOM_RESONANCE_PALETTES,
  pickRandomResonancePalette,
} from '../utils/resonance';
import { CardView } from './CardView';
import { OriginalPlayingCard } from './OriginalPlayingCard';
import {
  GraphicsQualityPreset,
  getGraphicsPreset,
  setGraphicsPreset,
  subscribeGraphicsQuality,
} from '../utils/perf';
import {
  User,
  Users,
  Flame,
  Sparkles,
  Shield,
  Coins,
  Key,
  HelpCircle,
  Zap,
  RotateCcw,
  Lock,
  CheckCircle2,
  Layers,
  ChevronRight,
  ChevronLeft,
  Crown,
  X,
  Map,
  BookmarkPlus,
  Trash2,
  Scale,
  Skull,
  Save,
  Palette,
  Dices,
  Eye,
  EyeOff,
  Volume2,
  BookOpen,
  Bell,
  Wind,
  Trees,
  CloudRain,
  Snowflake,
  Gift,
  SlidersHorizontal,
  Paintbrush,
  Compass,
  Star,
  Trophy,
  Shuffle,
} from 'lucide-react';
import { getDeckRarityTier, getDeckRarityMeta } from '../utils/cards';
import { useLanguage } from '../i18n/LanguageContext';
import { useCardArtStyle } from '../contexts/CardArtStyleContext';

interface GameSetupModalProps {
  unlockedMilestoneIds?: string[];
  selectedCardBack?: CardBackId;
  selectedArena?: ArenaId;
  selectedAvatarId?: string;
  roomResonanceEnabled?: boolean;
  roomResonancePaletteId?: RoomResonancePaletteId;
  hideAmbientBar?: boolean;
  arenaWeatherEnabled?: boolean;
  weatherChoice?: ArenaWeatherChoice;
  soundscapePreset?: SoundscapePresetId;
  whisperVolume?: number;
  whisperPitch?: number;
  initialJokerConfig?: DeckJokerConfig;
  initialRuleset?: PushRuleset;
  initialOriginalTournament?: boolean;
  initialOriginalAmbientMode?: AmbientMode;
  initialOriginalMaxMana?: number;
  initialOriginalAmbientDisplay?: OriginalAmbientDisplayMode;
  selectedOriginalDeck?: OriginalDeckId;
  playerXp?: number;
  onSelectCardBack?: (skinId: CardBackId) => void;
  onSelectOriginalDeck?: (deckId: OriginalDeckId) => void;
  onSelectArena?: (arenaId: ArenaId) => void;
  onSelectAvatar?: (avatarId: string) => void;
  onToggleRoomResonance?: (enabled: boolean, paletteId: RoomResonancePaletteId) => void;
  onChangeResonancePalette?: (paletteId: RoomResonancePaletteId) => void;
  onToggleHideAmbientBar?: (hidden: boolean) => void;
  onToggleArenaWeather?: (enabled: boolean) => void;
  onSelectWeatherChoice?: (choice: ArenaWeatherChoice) => void;
  onSelectSoundscapePreset?: (presetId: SoundscapePresetId) => void;
  onChangeWhisperVolume?: (volume: number) => void;
  onChangeWhisperPitch?: (pitch: number) => void;
  canClose?: boolean;
  onStartGame: (config: {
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
  }) => void;
  onOpenTutorial?: () => void;
  onClose?: () => void;
}

type SetupStep = 'mode' | 'opponent' | 'chamber' | 'settings';

interface AIOpponentOption {
  id: AIDifficulty;
  rank: number;
  name: string;
  tierEn: string;
  tierFr: string;
  descEn: string;
  descFr: string;
  traitsEn: string;
  traitsFr: string;
  specialRewardEn?: string;
  specialRewardFr?: string;
}

const AI_OPPONENTS: AIOpponentOption[] = [
  {
    id: 'quentin',
    rank: 1,
    name: 'Quentin',
    tierEn: 'Easiest',
    tierFr: 'Très Facile',
    descEn: 'Hesitant first-year duelist. Rarely checks Insight and avoids risky transmutations.',
    descFr: 'Duelliste hésitant. Utilise rarement la Pénétration d’Esprit et évite les gros risques.',
    traitsEn: '15% Insight · Safe DC 10 · No Wagers',
    traitsFr: '15% Esprit · DD 10 Sûr · Sans Mise',
  },
  {
    id: 'eliot',
    rank: 2,
    name: 'Eliot',
    tierEn: 'Casual',
    tierFr: 'Facile',
    descEn: 'Composed and playful. Occasional deck cuts with light ambient wagers.',
    descFr: 'Détendu et élégant. Coupes occasionnelles et petites mises de magie ambiante.',
    traitsEn: '28% Insight · Mostly Safe DC · Light Wagers',
    traitsFr: '28% Esprit · DD Modéré · Mises Légères',
  },
  {
    id: 'penny',
    rank: 3,
    name: 'Penny',
    tierEn: 'Moderate',
    tierFr: 'Intermédiaire',
    descEn: 'Assertive Traveler. Balanced offense, steady Insight, and tactical card shifts.',
    descFr: 'Voyageur impulsif. Jeu équilibré entre attaque adverse et ajustement de main.',
    traitsEn: '45% Insight · Mixed DCs · Up to 100 Wager',
    traitsFr: '45% Esprit · DD Mixtes · Mises ≤ 100',
  },
  {
    id: 'kady',
    rank: 4,
    name: 'Kady Orloff-Diaz',
    tierEn: 'Guerrilla',
    tierFr: 'Guérilla',
    descEn: 'Hedge witch guerrilla tactics—disrupts opponent focus with relentless counter-play.',
    descFr: 'Tactiques de guérilla : perturbe la concentration adverse et contre-attaque sans répit.',
    traitsEn: '58% Insight · Counter-Play Focus · Up to 200 Wager',
    traitsFr: '58% Esprit · Contre-Jeu Agressif · Mises ≤ 200',
  },
  {
    id: 'margo',
    rank: 5,
    name: 'Margo',
    tierEn: 'Sharp',
    tierFr: 'Difficile',
    descEn: 'High King ruthlessness. Actively disrupts opponent totals with bold DC 15 shifts.',
    descFr: 'Impératrice impitoyable. Sabote vos cartes avec des transmutations DD 15 audacieuses.',
    traitsEn: '68% Insight · Bold DC 15 · Up to 200 Wager',
    traitsFr: '68% Esprit · DD 15 Audacieux · Mises ≤ 200',
  },
  {
    id: 'julia',
    rank: 6,
    name: 'Julia',
    tierEn: 'Master',
    tierFr: 'Maître',
    descEn: 'Hedge Witch precision. Reads your calibration quickly and invests heavily to force wins.',
    descFr: 'Précision de Sorcière Indépendante. Sonde vos cartes et investit lourdement pour gagner.',
    traitsEn: '80% Insight · High Disruption · Up to 250 Wager',
    traitsFr: '80% Esprit · Sabotage Précis · Mises ≤ 250',
  },
  {
    id: 'alice',
    rank: 7,
    name: 'Alice Quinn',
    tierEn: 'Niffin Tier',
    tierFr: 'Niffin',
    descEn: 'Niffin-adjacent mastery with aggressive mana manipulation and high-risk/reward plays.',
    descFr: 'Maîtrise proche du Niffin : manipulation agressive du mana et coups à haut risque.',
    traitsEn: '88% Insight · High Risk DC 15 · Up to 300 Wager',
    traitsFr: '88% Esprit · Risque Extrême · Mises ≤ 300',
    specialRewardEn: 'Win unlocks Niffin Skin',
    specialRewardFr: 'Victoire = Dos Niffin',
  },
  {
    id: 'dean_fogg',
    rank: 8,
    name: 'Dean Fogg',
    tierEn: 'Hardest',
    tierFr: 'Ultime',
    descEn: 'Academy Dean. Relentless Insight, maximum DC-lowering wagers, and master cuts.',
    descFr: 'Doyen de Brakebills. Vision implacable et mises maximales pour briser vos protections.',
    traitsEn: '94% Insight · Max Wagers (300)',
    traitsFr: '94% Esprit · Mises Max (300)',
    specialRewardEn: 'Win unlocks Glowing Brakebills Skin',
    specialRewardFr: 'Victoire = Dos Rayonnant',
  },
  {
    id: 'greek_gods',
    rank: 9,
    name: 'Greek Gods',
    tierEn: 'Apex Pantheon',
    tierFr: 'Panthéon Suprême',
    descEn: 'Relentless Old Gods of Olympus. Perfectly anticipate the threshold and invoke Events to ruthlessly drain ambient magic.',
    descFr: 'Dieux Anciens de l’Olympe impitoyables. Anticipent parfaitement le seuil et jouent des Événements pour vider la magie ambiante.',
    traitsEn: '100% Threshold Read · Divine Drain · Max Wagers',
    traitsFr: 'Lecture Parfaite · Drainage Divin · Mises Max',
  },
];

export const GameSetupModal: React.FC<GameSetupModalProps> = ({
  unlockedMilestoneIds = [],
  selectedCardBack = 'classic_brakebills',
  selectedArena = 'brakebills_mahogany',
  selectedAvatarId,
  roomResonanceEnabled = false,
  roomResonancePaletteId,
  hideAmbientBar = false,
  arenaWeatherEnabled = true,
  weatherChoice = 'auto',
  soundscapePreset = 'brakebills_library',
  whisperVolume,
  whisperPitch,
  initialJokerConfig,
  initialRuleset = 'brakebills',
  initialOriginalTournament = false,
  initialOriginalAmbientMode = 'unleashed',
  initialOriginalMaxMana = ORIGINAL_MAX_MANA,
  initialOriginalAmbientDisplay = 'atmospheric',
  selectedOriginalDeck,
  playerXp = 0,
  onSelectCardBack,
  onSelectOriginalDeck,
  onSelectArena,
  onSelectAvatar,
  onToggleRoomResonance,
  onChangeResonancePalette,
  onToggleHideAmbientBar,
  onToggleArenaWeather,
  onSelectWeatherChoice,
  onSelectSoundscapePreset,
  onChangeWhisperVolume,
  onChangeWhisperPitch,
  canClose = false,
  onStartGame,
  onOpenTutorial,
  onClose,
}) => {
  const { language, t } = useLanguage();
  const { cardArtStyle, setCardArtStyle } = useCardArtStyle();
  const [step, setStep] = useState<SetupStep>('mode');
  const [ruleset, setRuleset] = useState<PushRuleset>(initialRuleset);
  const [originalTournament, setOriginalTournament] = useState<boolean>(initialOriginalTournament);
  const [originalAmbientMode, setOriginalAmbientMode] = useState<AmbientMode>(
    initialOriginalAmbientMode
  );
  const [originalUnleashedMaxMana, setOriginalUnleashedMaxMana] = useState<number>(() =>
    initialOriginalAmbientMode === 'unleashed'
      ? Math.max(ORIGINAL_UNLEASHED_MANA_MIN, Math.min(ORIGINAL_UNLEASHED_MANA_MAX, initialOriginalMaxMana))
      : ORIGINAL_MAX_MANA
  );
  const [originalArcadeMana, setOriginalArcadeMana] = useState<number>(() =>
    initialOriginalAmbientMode === 'arcade'
      ? Math.max(ORIGINAL_ARCADE_MANA_MIN, Math.min(ORIGINAL_ARCADE_MANA_MAX, initialOriginalMaxMana))
      : ORIGINAL_ARCADE_DEFAULT_MANA
  );
  const [originalAmbientDisplay, setOriginalAmbientDisplay] = useState<OriginalAmbientDisplayMode>(
    initialOriginalAmbientDisplay
  );
  const [originalDeckId, setOriginalDeckId] = useState<OriginalDeckId>(
    () => selectedOriginalDeck || loadSelectedOriginalDeck()
  );
  const [mode, setMode] = useState<GameMode>('single_player');
  const [difficulty, setDifficulty] = useState<AIDifficulty>('penny');
  const [jokerConfig, setJokerConfig] = useState<DeckJokerConfig>(() =>
    sanitizeJokerConfig(
      initialJokerConfig || getDefaultJokerConfig(unlockedMilestoneIds),
      unlockedMilestoneIds
    )
  );
  const [customLoadouts, setCustomLoadouts] = useState<CustomDeckLoadout[]>(() =>
    loadCustomLoadouts()
  );
  const [activeLoadoutId, setActiveLoadoutId] = useState<string | null>(() =>
    loadActiveLoadoutId()
  );
  const [newLoadoutName, setNewLoadoutName] = useState<string>('');
  const [loadoutFeedback, setLoadoutFeedback] = useState<string | null>(null);
  const [ambientMode, setAmbientMode] = useState<AmbientMode>('unleashed');
  const [unleashedMax, setUnleashedMax] = useState<number>(3000);
  const [cardBackTheme, setCardBackTheme] = useState<CardBackId>(selectedCardBack);
  const [arenaTheme, setArenaTheme] = useState<ArenaId>(selectedArena);
  const [avatarId, setAvatarId] = useState<string>(() => selectedAvatarId || loadSelectedAvatarId());
  const [showAvatarModal, setShowAvatarModal] = useState<boolean>(false);
  const [roomResonance, setRoomResonance] = useState<boolean>(roomResonanceEnabled);
  const [resonancePalette, setResonancePalette] = useState<RoomResonancePaletteId>(
    () => roomResonancePaletteId || pickRandomResonancePalette(selectedArena)
  );
  const [particleOnlyGauge, setParticleOnlyGauge] = useState<boolean>(hideAmbientBar);
  const [arenaWeather, setArenaWeather] = useState<boolean>(arenaWeatherEnabled);
  const [selectedWeatherChoice, setSelectedWeatherChoice] =
    useState<ArenaWeatherChoice>(weatherChoice);
  const [graphicsPreset, setLocalGraphicsPreset] = useState<GraphicsQualityPreset>(() =>
    getGraphicsPreset()
  );

  useEffect(() => {
    return subscribeGraphicsQuality((nextPreset) => {
      setLocalGraphicsPreset(nextPreset);
    });
  }, []);

  useEffect(() => {
    setArenaWeather(arenaWeatherEnabled);
  }, [arenaWeatherEnabled]);

  useEffect(() => {
    setSelectedWeatherChoice(weatherChoice);
  }, [weatherChoice]);
  const [selectedSoundscape, setSelectedSoundscape] = useState<SoundscapePresetId>(soundscapePreset);
  const [localWhisperVolume, setLocalWhisperVolume] = useState<number>(() =>
    typeof whisperVolume === 'number' ? whisperVolume : soundEngine.getWhisperVolume()
  );
  const [localWhisperPitch, setLocalWhisperPitch] = useState<number>(() =>
    typeof whisperPitch === 'number' ? whisperPitch : soundEngine.getWhisperPitch()
  );
  const [wagerType, setWagerType] = useState<WagerType>('gold');
  const [wagerAmount] = useState<number>(50);
  const [wagerDescription, setWagerDescription] = useState<string>(
    language === 'fr' ? '50 Souverains d’Or' : '50 Gold Sovereigns'
  );
  const [playerName, setPlayerName] = useState<string>('Quentin');
  const [opponentName, setOpponentName] = useState<string>('Penny');

  const equippedAvatar = getAvatarById(avatarId);

  const handleChooseAvatar = (avatar: Avatar) => {
    setAvatarId(avatar.id);
    saveSelectedAvatarId(avatar.id);
    onSelectAvatar?.(avatar.id);
    const defaultShortNames = ['Quentin', 'Alice', 'Kady', 'Eliot', 'Dean Fogg', 'Julia', 'Margo', 'Penny', 'Santa Claus', 'Santa'];
    if (!playerName.trim() || defaultShortNames.includes(playerName.trim())) {
      setPlayerName(avatar.name.split(' ')[0]);
    }
  };

  const rankState = getRankForXp(playerXp);
  const questingBeastUnlocked = unlockedMilestoneIds.includes('rank_graduate');
  const emberScaleUnlocked = unlockedMilestoneIds.includes('rank_high_king');
  const isChristmasWeatherActive = arenaWeather && selectedWeatherChoice === 'christmas';

  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setIsVisible(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const activeJokerCount = jokerConfig.includeJokers
    ? (jokerConfig.enableWhiteLady ? 1 : 0) +
      (jokerConfig.enableQuestingBeast && questingBeastUnlocked ? 1 : 0) +
      (jokerConfig.enableEmberUmberScale && emberScaleUnlocked ? 1 : 0) +
      jokerConfig.lossJokerCount
    : 0;
  const totalDeckCards = 50 + activeJokerCount;
  const currentDeckRarity = getDeckRarityTier(jokerConfig, unlockedMilestoneIds);
  const currentRarityMeta = getDeckRarityMeta(currentDeckRarity);

  const showLoadoutNotice = (msg: string) => {
    setLoadoutFeedback(msg);
    window.setTimeout(() => {
      setLoadoutFeedback((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const applyJokerConfig = (next: DeckJokerConfig, clearActiveLoadout = true) => {
    setJokerConfig(sanitizeJokerConfig(next, unlockedMilestoneIds));
    if (clearActiveLoadout) {
      setActiveLoadoutId(null);
      saveActiveLoadoutId(null);
    }
  };

  const handleSaveNewLoadout = () => {
    const trimmed = newLoadoutName.trim();
    const fallbackName =
      language === 'fr'
        ? `Deck ${customLoadouts.length + 1}`
        : `Custom Loadout ${customLoadouts.length + 1}`;
    const finalName = trimmed || fallbackName;
    const sanitized = sanitizeJokerConfig(jokerConfig, unlockedMilestoneIds);
    const created: CustomDeckLoadout = {
      id: `loadout_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: finalName,
      createdAt: Date.now(),
      jokerConfig: sanitized,
      cardBackTheme,
      arenaTheme,
    };
    const nextList = [created, ...customLoadouts];
    setCustomLoadouts(nextList);
    saveCustomLoadouts(nextList);
    setActiveLoadoutId(created.id);
    saveActiveLoadoutId(created.id);
    setNewLoadoutName('');
    showLoadoutNotice(
      language === 'fr' ? `Loadout « ${finalName} » enregistré` : `Saved "${finalName}"`
    );
  };

  const handleUpdateActiveLoadout = () => {
    if (!activeLoadoutId) return;
    const sanitized = sanitizeJokerConfig(jokerConfig, unlockedMilestoneIds);
    const nextList = customLoadouts.map((item) =>
      item.id === activeLoadoutId
        ? { ...item, jokerConfig: sanitized, cardBackTheme, arenaTheme }
        : item
    );
    setCustomLoadouts(nextList);
    saveCustomLoadouts(nextList);
    const matched = nextList.find((l) => l.id === activeLoadoutId);
    showLoadoutNotice(
      language === 'fr'
        ? `« ${matched?.name || 'Deck'} » mis à jour`
        : `Updated "${matched?.name || 'Loadout'}"`
    );
  };

  const handleSelectCustomLoadout = (loadout: CustomDeckLoadout) => {
    const sanitized = sanitizeJokerConfig(loadout.jokerConfig, unlockedMilestoneIds);
    setJokerConfig(sanitized);
    setActiveLoadoutId(loadout.id);
    saveActiveLoadoutId(loadout.id);

    if (
      loadout.cardBackTheme &&
      isCardBackUnlocked(loadout.cardBackTheme, unlockedMilestoneIds, isChristmasWeatherActive)
    ) {
      setCardBackTheme(loadout.cardBackTheme);
      onSelectCardBack?.(loadout.cardBackTheme);
    }
    if (loadout.arenaTheme && isArenaUnlocked(loadout.arenaTheme, unlockedMilestoneIds)) {
      setArenaTheme(loadout.arenaTheme);
      onSelectArena?.(loadout.arenaTheme);
    }
    showLoadoutNotice(
      language === 'fr' ? `Deck « ${loadout.name} » chargé` : `Loaded "${loadout.name}"`
    );
  };

  const handleDeleteLoadout = (id: string) => {
    const nextList = customLoadouts.filter((l) => l.id !== id);
    setCustomLoadouts(nextList);
    saveCustomLoadouts(nextList);
    if (activeLoadoutId === id) {
      setActiveLoadoutId(null);
      saveActiveLoadoutId(null);
    }
  };

  const selectedOpponentObj =
    AI_OPPONENTS.find((op) => op.id === difficulty) || AI_OPPONENTS[2];

  const steps: { id: SetupStep; label: string }[] =
    mode === 'single_player'
      ? [
          { id: 'mode', label: language === 'fr' ? '1. Mode & Nom' : '1. Mode & Name' },
          { id: 'opponent', label: language === 'fr' ? '2. Adversaire IA' : '2. AI Opponent' },
          { id: 'chamber', label: language === 'fr' ? '3. Chambre & Dos' : '3. Chamber & Unlocks' },
          { id: 'settings', label: t('setup.tab.settings') },
        ]
      : [
          { id: 'mode', label: language === 'fr' ? '1. Mode & Noms' : '1. Mode & Names' },
          { id: 'chamber', label: language === 'fr' ? '2. Chambre & Dos' : '2. Chamber & Unlocks' },
          { id: 'settings', label: t('setup.tab.settings') },
        ];

  const handleModeChange = (nextMode: GameMode) => {
    setMode(nextMode);
    if (nextMode !== 'single_player' && step === 'opponent') {
      setStep('chamber');
    }
  };

  const handleWagerTypeChange = (type: WagerType) => {
    setWagerType(type);
    if (type === 'gold') {
      setWagerDescription(
        language === 'fr' ? `${wagerAmount} Souverains d’Or` : `${wagerAmount} Gold Sovereigns`
      );
    } else if (type === 'secret') {
      setWagerDescription(
        language === 'fr'
          ? 'Le passage secret derrière l’horloge de la bibliothèque'
          : 'The Secret Passage behind the Library Clock'
      );
    } else {
      setWagerDescription(
        language === 'fr'
          ? 'Une faveur inviolable due aux Physical Kids'
          : 'An Unbreakable Favor owed to the Physical Kids'
      );
    }
  };

  const handleNext = () => {
    if (step === 'mode') {
      setStep(mode === 'single_player' ? 'opponent' : 'chamber');
    } else if (step === 'opponent') {
      setStep('chamber');
    }
  };

  const handleBack = () => {
    if (step === 'settings') {
      setStep('chamber');
    } else if (step === 'chamber') {
      setStep(mode === 'single_player' ? 'opponent' : 'mode');
    } else if (step === 'opponent') {
      setStep('mode');
    }
  };

  const handleToggleResonance = () => {
    const nextEnabled = !roomResonance;
    if (nextEnabled) {
      const picked = pickRandomResonancePalette(arenaTheme, resonancePalette);
      setRoomResonance(true);
      setResonancePalette(picked);
      onToggleRoomResonance?.(true, picked);
    } else {
      setRoomResonance(false);
      onToggleRoomResonance?.(false, resonancePalette);
    }
  };

  const handleRerollResonance = () => {
    const picked = pickRandomResonancePalette(arenaTheme, resonancePalette);
    setRoomResonance(true);
    setResonancePalette(picked);
    onToggleRoomResonance?.(true, picked);
    onChangeResonancePalette?.(picked);
  };

  const handleStart = () => {
    const isOrigTournament = ruleset === 'original' && mode === 'single_player' && originalTournament;
    const effectiveDifficulty = isOrigTournament
      ? ORIGINAL_TOURNAMENT_ROSTER[0].difficulty
      : difficulty;
    const effectiveOpponentName =
      mode === 'single_player'
        ? isOrigTournament
          ? ORIGINAL_TOURNAMENT_ROSTER[0].name
          : selectedOpponentObj.name
        : opponentName.trim() || (language === 'fr' ? 'Duelliste Visiteur' : 'Visiting Duelist');

    const initialMaxAmbient = ambientMode === 'arcade' ? 1000 : unleashedMax;
    const validSkin = isCardBackUnlocked(
      cardBackTheme,
      unlockedMilestoneIds,
      isChristmasWeatherActive
    )
      ? cardBackTheme
      : 'classic_brakebills';
    const validArena = isArenaUnlocked(arenaTheme, unlockedMilestoneIds)
      ? arenaTheme
      : 'brakebills_mahogany';
    const sanitizedConfig = sanitizeJokerConfig(jokerConfig, unlockedMilestoneIds);
    const effectiveJokersActive =
      sanitizedConfig.includeJokers &&
      (sanitizedConfig.enableWhiteLady ||
        sanitizedConfig.enableQuestingBeast ||
        sanitizedConfig.enableEmberUmberScale ||
        sanitizedConfig.lossJokerCount > 0);
    const validOriginalDeck = isOriginalDeckUnlocked(
      originalDeckId,
      unlockedMilestoneIds,
      isChristmasWeatherActive
    )
      ? originalDeckId
      : 'brakebills_parlor';
    const initialOriginalMaxMana =
      originalAmbientMode === 'arcade' ? originalArcadeMana : originalUnleashedMaxMana;

    onStartGame({
      mode,
      ruleset,
      originalTournament: isOrigTournament,
      originalDeckId: validOriginalDeck,
      originalAmbientMode,
      originalMaxMana: initialOriginalMaxMana,
      originalAmbientDisplay,
      difficulty: effectiveDifficulty,
      jokerConfig: {
        ...sanitizedConfig,
        includeJokers: effectiveJokersActive,
      },
      ambientMode,
      initialMaxAmbient,
      cardBackTheme: validSkin,
      arenaTheme: validArena,
      playerAvatarId: equippedAvatar.id,
      roomResonanceEnabled: roomResonance,
      roomResonancePaletteId: resonancePalette,
      hideAmbientBar: particleOnlyGauge,
      arenaWeatherEnabled: arenaWeather,
      weatherChoice: selectedWeatherChoice,
      soundscapePreset: selectedSoundscape,
      wager: {
        type: wagerType,
        amount: wagerAmount,
        description: wagerDescription,
      },
      playerName:
        playerName.trim() || (language === 'fr' ? 'Magicien Quentin' : 'Magician Quentin'),
      opponentName: effectiveOpponentName,
    });
  };

  const handleAnimatedStart = () => {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(() => {
      handleStart();
    }, 360);
  };

  const handleAnimatedClose = () => {
    if (isClosing || !canClose || !onClose) return;
    setIsClosing(true);
    window.setTimeout(() => {
      onClose();
    }, 240);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md transition-opacity duration-350 ease-out ${
        isVisible && !isClosing ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        className={`resonance-modal-frame relative w-full max-w-3xl max-h-[92vh] bg-[#18100b] border border-amber-800/70 rounded-2xl shadow-2xl text-amber-100 flex flex-col overflow-hidden transition-all duration-350 ease-out ${
          isVisible && !isClosing
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-[0.97] translate-y-2'
        }`}
      >
        {/* Pinned Modal Header + Stepper */}
        <div className="resonance-modal-bar shrink-0 px-4 sm:px-6 pt-4 pb-3 border-b border-amber-900/40 bg-[#140d09] space-y-3 transition-colors duration-700">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="resonance-accent-text text-[11px] uppercase tracking-widest text-amber-400 font-cinzel font-semibold">
                {language === 'fr'
                  ? `Rang ${rankState.current.level} · ${rankState.current.titleFr} (${playerXp.toLocaleString()} XP)`
                  : `Rank ${rankState.current.level} · ${rankState.current.title} (${playerXp.toLocaleString()} XP)`}
              </div>
              <h1 className="resonance-wordmark text-lg sm:text-xl font-decorative font-bold text-amber-200 tracking-wide">
                {language === 'fr'
                  ? 'Push : Duel de Cartes Ambiant'
                  : 'Push: Ambient Card Duel'}
              </h1>
            </div>

            {canClose && onClose && (
              <button
                type="button"
                onClick={handleAnimatedClose}
                className="p-1.5 rounded-lg text-amber-400/70 hover:text-amber-100 hover:bg-black/40 transition-colors cursor-pointer"
                title={language === 'fr' ? 'Fermer' : 'Close'}
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Clickable Stepper Navigation */}
          <div className="flex items-center gap-1 sm:gap-1.5 p-1 bg-black/60 border border-amber-900/40 rounded-xl">
            {steps.map((s) => {
              const isActive = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`flex-1 min-w-0 py-2 px-1.5 sm:px-2.5 rounded-lg text-[10px] sm:text-xs font-cinzel font-bold transition-all whitespace-nowrap truncate cursor-pointer flex items-center justify-center gap-1 ${
                    isActive
                      ? 'resonance-cta bg-amber-500 text-black shadow-sm'
                      : 'text-amber-300/75 hover:text-amber-100 hover:bg-amber-950/40'
                  }`}
                >
                  {s.id === 'settings' && <SlidersHorizontal className="w-3 h-3 shrink-0" />}
                  <span className="truncate">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Step Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 parchment-scroll">
          {/* STEP 1: DUEL MODE & IDENTITIES */}
          {step === 'mode' && (
            <>
              <div>
                <label className="block text-xs uppercase font-cinzel font-bold text-amber-300 mb-2">
                  {language === 'fr' ? 'Sélectionner le Mode de Duel' : 'Select Duel Mode'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setRuleset('brakebills');
                      handleModeChange('single_player');
                    }}
                    className={`p-4 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                      ruleset === 'brakebills' && mode === 'single_player'
                        ? 'border-amber-400 bg-amber-950/60 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                        : 'border-amber-900/40 bg-black/40 text-amber-300/60 hover:border-amber-800'
                    }`}
                  >
                    <User className="w-5 h-5 text-amber-400" />
                    <span className="font-cinzel text-sm font-bold text-amber-100">
                      {language === 'fr' ? 'Solo (vs IA)' : 'Single Player vs AI'}
                    </span>
                    <span className="text-[11px] text-amber-300/75 leading-tight">
                      {language === 'fr'
                        ? 'Affronter 9 duellistes de Quentin aux Dieux Grecs et gagner de l’XP'
                        : 'Challenge 9 AI duelists from Quentin to Greek Gods to earn Rank XP'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRuleset('brakebills');
                      handleModeChange('pass_and_play');
                    }}
                    className={`p-4 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                      ruleset === 'brakebills' && mode === 'pass_and_play'
                        ? 'border-amber-400 bg-amber-950/60 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                        : 'border-amber-900/40 bg-black/40 text-amber-300/60 hover:border-amber-800'
                    }`}
                  >
                    <Users className="w-5 h-5 text-amber-400" />
                    <span className="font-cinzel text-sm font-bold text-amber-100">
                      {language === 'fr' ? 'Passe & Joue' : 'Pass & Play'}
                    </span>
                    <span className="text-[11px] text-amber-300/75 leading-tight">
                      {language === 'fr'
                        ? 'Deux joueurs sur le même appareil avec voile privé'
                        : 'Two local players on one device with turn privacy shield'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRuleset('original')}
                    className={`p-4 rounded-xl border flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer ${
                      ruleset === 'original'
                        ? 'border-cyan-400 bg-gradient-to-b from-cyan-950/60 to-amber-950/50 shadow-[0_0_16px_rgba(34,211,238,0.25)]'
                        : 'border-amber-900/40 bg-black/40 text-amber-300/60 hover:border-cyan-700/70'
                    }`}
                  >
                    <Shuffle className="w-5 h-5 text-cyan-300" />
                    <span className="font-cinzel text-sm font-bold text-amber-100">
                      {language === 'fr' ? 'Mode Original' : 'Original Mode'}
                    </span>
                    <span className="text-[11px] text-cyan-200/80 leading-tight">
                      {language === 'fr'
                        ? 'Sabot 52 cartes · 20 Mana · Sorts de probabilité, Chaos & Chapeau'
                        : '52-card shoe · 20 Mana · Probability spells, Chaos & Hat Toss'}
                    </span>
                  </button>
                </div>

                {/* Original Mode Opponent & Tournament Options */}
                {ruleset === 'original' && (
                  <div className="mt-3 p-3.5 rounded-xl bg-cyan-950/25 border border-cyan-700/50 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-cinzel font-bold text-cyan-200">
                        {language === 'fr'
                          ? 'Configuration Mode Original'
                          : 'Original Mode Match Format'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleModeChange('single_player')}
                          className={`px-3 py-1 rounded-lg border text-xs font-cinzel font-bold cursor-pointer transition-colors ${
                            mode === 'single_player'
                              ? 'bg-cyan-500 text-black border-cyan-300'
                              : 'bg-black/50 text-amber-200/75 border-amber-800/50'
                          }`}
                        >
                          {language === 'fr' ? 'vs IA' : 'vs AI'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleModeChange('pass_and_play')}
                          className={`px-3 py-1 rounded-lg border text-xs font-cinzel font-bold cursor-pointer transition-colors ${
                            mode === 'pass_and_play'
                              ? 'bg-cyan-500 text-black border-cyan-300'
                              : 'bg-black/50 text-amber-200/75 border-amber-800/50'
                          }`}
                        >
                          {language === 'fr' ? 'Passe & Joue (2J)' : 'Pass & Play (2P)'}
                        </button>
                      </div>
                    </div>

                    {mode === 'single_player' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-cyan-800/40">
                        <div className="space-y-0.5">
                          <div className="text-xs font-cinzel font-bold text-amber-200 flex items-center gap-1.5">
                            <Trophy className="w-3.5 h-3.5 text-amber-400" />
                            <span>
                              {language === 'fr'
                                ? 'Option Tournoi (3 Matchs Consécutifs)'
                                : 'Tournament Option (Win 3 Consecutive Matches)'}
                            </span>
                          </div>
                          <p className="text-[11px] text-amber-300/75">
                            {language === 'fr'
                              ? 'Affrontez Eliot → Julia → Doyen Fogg pour le Grand Prix (+500 XP).'
                              : 'Face escalating rivals Eliot → Julia → Dean Fogg to claim the Grand Prize.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOriginalTournament((prev) => !prev)}
                          className={`px-3.5 py-1.5 rounded-lg border text-xs font-cinzel font-bold transition-all cursor-pointer whitespace-nowrap ${
                            originalTournament
                              ? 'bg-amber-500 text-black border-amber-300 shadow-md'
                              : 'bg-black/55 text-amber-300 border-amber-800/60 hover:border-amber-500'
                          }`}
                        >
                          {originalTournament
                            ? language === 'fr'
                              ? 'Tournoi Activé ✓'
                              : 'Tournament ON ✓'
                            : language === 'fr'
                            ? 'Activer Tournoi'
                            : 'Enable Tournament'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Duelist Identity & Brakebills Representative */}
              <div className="p-4 bg-black/40 border border-amber-900/50 rounded-xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-900/40">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 bg-black/70"
                      style={{
                        borderColor: equippedAvatar.themeColor,
                        boxShadow: `0 0 16px ${equippedAvatar.themeColor}40`,
                      }}
                    >
                      <img
                        src={equippedAvatar.avatarUrl}
                        alt={equippedAvatar.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-wider font-cinzel font-bold text-amber-400">
                        {language === 'fr' ? 'Représentant de Brakebills' : 'Brakebills Representative'}
                      </div>
                      <div className="text-sm font-cinzel font-bold text-amber-100 truncate">
                        {equippedAvatar.name}
                      </div>
                      <div
                        className="text-[11px] font-cinzel truncate"
                        style={{ color: `${equippedAvatar.themeColor}dd` }}
                      >
                        {language === 'fr' && equippedAvatar.titleFr
                          ? equippedAvatar.titleFr
                          : equippedAvatar.title}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAvatarModal(true)}
                    className="px-3.5 py-2 rounded-xl border border-amber-500/60 bg-amber-950/50 hover:bg-amber-900/60 text-amber-200 font-cinzel font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>{language === 'fr' ? 'Choisir un Portrait' : 'Choose Avatar'}</span>
                  </button>
                </div>

                <label className="block text-xs uppercase font-cinzel font-bold text-amber-300">
                  {language === 'fr' ? 'Identité des Duellistes' : 'Duelist Identities'}
                </label>

                {mode === 'single_player' ? (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-xs font-cinzel text-amber-300/80 mb-1">
                        {language === 'fr' ? 'Nom de votre Magicien' : 'Your Magician Name'}
                      </label>
                      <input
                        type="text"
                        maxLength={20}
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        placeholder="Quentin..."
                        className="w-full px-3 py-2 bg-black/70 border border-amber-800/80 rounded-lg text-amber-100 font-sans text-xs focus:outline-none focus:border-amber-400 transition-colors"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] text-amber-500/80 font-cinzel">
                        {language === 'fr' ? 'Modèles :' : 'Presets:'}
                      </span>
                      {['Quentin', 'Alice', 'Eliot', 'Kady', 'Julia', 'Margo', 'Penny', 'Santa'].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setPlayerName(preset)}
                          className={`px-2.5 py-1 rounded text-[11px] font-cinzel transition-colors cursor-pointer ${
                            playerName === preset
                              ? 'bg-amber-500/30 text-amber-200 border border-amber-500/60'
                              : 'bg-black/50 text-amber-400/70 hover:text-amber-200 border border-amber-950'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-cinzel text-amber-300/80 mb-1">
                        {language === 'fr' ? 'Magicien 1 (Premier Tour)' : 'Magician 1 (First Turn)'}
                      </label>
                      <input
                        type="text"
                        maxLength={20}
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        placeholder="Player 1..."
                        className="w-full px-3 py-2 bg-black/70 border border-amber-800/80 rounded-lg text-amber-100 font-sans text-xs focus:outline-none focus:border-amber-400 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-cinzel text-amber-300/80 mb-1">
                        {language === 'fr' ? 'Magicien 2 (Deuxième Tour)' : 'Magician 2 (Second Turn)'}
                      </label>
                      <input
                        type="text"
                        maxLength={20}
                        value={opponentName}
                        onChange={(e) => setOpponentName(e.target.value)}
                        placeholder="Player 2..."
                        className="w-full px-3 py-2 bg-black/70 border border-amber-800/80 rounded-lg text-amber-100 font-sans text-xs focus:outline-none focus:border-amber-400 transition-colors"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Active Selection Summary */}
              <div className="p-3 rounded-xl bg-amber-950/25 border border-amber-900/40 text-xs text-amber-200/80 flex flex-wrap items-center justify-between gap-2">
                <span>
                  {ruleset === 'original'
                    ? originalTournament && mode === 'single_player'
                      ? language === 'fr'
                        ? 'Tournoi Original : Eliot → Julia → Doyen Fogg'
                        : 'Original Tournament: Eliot → Julia → Dean Fogg'
                      : mode === 'single_player'
                      ? language === 'fr'
                        ? `Mode Original contre ${selectedOpponentObj.name}`
                        : `Original Mode vs ${selectedOpponentObj.name}`
                      : language === 'fr'
                      ? 'Mode Original local (Passe & Joue)'
                      : 'Original Mode Local Pass & Play'
                    : mode === 'single_player'
                    ? language === 'fr'
                      ? `Adversaire actuel : ${selectedOpponentObj.name} (+${AI_WIN_XP_REWARD[selectedOpponentObj.id]} XP si victoire)`
                      : `Current Opponent: ${selectedOpponentObj.name} (+${AI_WIN_XP_REWARD[selectedOpponentObj.id]} Victory XP)`
                    : language === 'fr'
                    ? 'Passez à l’étape suivante pour configurer la chambre, les dos et l’arène.'
                    : 'Proceed to configure ambient magic, card back skins, and arena.'}
                </span>
                <span className="font-cinzel text-amber-300/90 text-[11px]">
                  {ruleset === 'original'
                    ? `52-Card Shoe · ${
                        originalAmbientMode === 'arcade'
                          ? `Arcade ${originalArcadeMana}/Hand`
                          : `Unleashed ${originalUnleashedMaxMana} Mana`
                      } · Hat Toss`
                    : `${ambientMode === 'arcade' ? 'Arcade 1000/Rd' : `Unleashed ${unleashedMax}`} · ${
                        activeJokerCount > 0 ? `${totalDeckCards}-Card Deck` : 'D-20 (50)'
                      }`}
                </span>
              </div>
            </>
          )}

          {/* STEP 2: AI OPPONENT / DIFFICULTY SELECTION (Single Player Only) */}
          {step === 'opponent' && mode === 'single_player' && ruleset === 'original' && originalTournament && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-gradient-to-br from-amber-950/55 via-black/70 to-cyan-950/40 border border-amber-500/60 space-y-3">
                <div className="flex items-center gap-2 text-amber-200 font-cinzel font-bold text-sm">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <span>
                    {language === 'fr'
                      ? 'Échelle du Tournoi Mode Original (3 Matchs)'
                      : 'Original Mode 3-Match Tournament Ladder'}
                  </span>
                </div>
                <p className="text-xs text-amber-200/80">
                  {language === 'fr'
                    ? 'Remportez 3 matchs consécutifs contre des adversaires de plus en plus redoutables pour décrocher le Grand Prix.'
                    : 'Win 3 consecutive matches against escalating opponents to claim the Brakebills Grand Prize.'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {ORIGINAL_TOURNAMENT_ROSTER.map((tier) => (
                    <div
                      key={tier.stage}
                      className="p-3 rounded-xl bg-black/55 border border-amber-800/60 space-y-1"
                    >
                      <div className="text-[10px] font-cinzel uppercase tracking-wider text-amber-400 font-bold">
                        {language === 'fr' ? `Match ${tier.stage} sur 3` : `Match ${tier.stage} of 3`}
                      </div>
                      <div className="text-sm font-cinzel font-bold text-amber-100">
                        {tier.name}
                      </div>
                      <div className="text-[11px] text-amber-300/75">
                        {language === 'fr' ? tier.titleFr : tier.titleEn}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 'opponent' && mode === 'single_player' && !(ruleset === 'original' && originalTournament) && (
            <div className="space-y-3">
              <div>
                <h2 className="text-xs uppercase font-cinzel font-bold text-amber-300">
                  {language === 'fr'
                    ? 'Choisir votre Adversaire IA (9 Niveaux : Quentin aux Dieux Grecs)'
                    : 'Choose AI Opponent (9 Tiers: Easiest Quentin to Apex Greek Gods)'}
                </h2>
                <p className="text-[11px] text-amber-300/70 mt-0.5">
                  {language === 'fr'
                    ? 'Les adversaires plus difficiles accordent plus d’XP vers le rang de Bibliothécaire.'
                    : 'Stronger opponents yield higher Rank XP toward Master Librarian.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {AI_OPPONENTS.map((op) => {
                  const isSelected = difficulty === op.id;
                  const isBoss = op.id === 'dean_fogg' || op.id === 'alice' || op.id === 'greek_gods';
                  const winXp = AI_WIN_XP_REWARD[op.id];

                  return (
                    <button
                      key={op.id}
                      type="button"
                      onClick={() => setDifficulty(op.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                        isSelected
                          ? op.id === 'greek_gods'
                            ? 'border-amber-300 bg-gradient-to-br from-rose-950/90 via-[#220a18] to-amber-950/70 shadow-[0_0_20px_rgba(251,191,36,0.42)]'
                            : op.id === 'alice'
                            ? 'border-sky-300 bg-gradient-to-br from-sky-950/75 to-black/70 shadow-[0_0_16px_rgba(56,189,248,0.28)]'
                            : op.id === 'dean_fogg'
                            ? 'border-amber-300 bg-gradient-to-br from-amber-950/80 to-yellow-950/40 shadow-[0_0_16px_rgba(245,158,11,0.3)]'
                            : 'border-amber-400 bg-amber-950/60 shadow-[0_0_12px_rgba(245,158,11,0.22)]'
                          : op.id === 'greek_gods'
                          ? 'border-rose-800/70 bg-gradient-to-br from-[#1b0812] to-black/60 hover:border-amber-400/70'
                          : 'border-amber-900/40 bg-black/40 hover:border-amber-700/70'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-cinzel text-xs sm:text-sm font-bold text-amber-100 flex items-center gap-1.5">
                            {isBoss && (
                              <Crown
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  op.id === 'greek_gods'
                                    ? 'text-rose-300'
                                    : op.id === 'alice'
                                    ? 'text-sky-300'
                                    : 'text-amber-300'
                                }`}
                              />
                            )}
                            <span>
                              {op.rank}. {op.name}
                            </span>
                          </span>
                          <span
                            className={`text-[10px] font-cinzel font-semibold ${
                              op.id === 'greek_gods'
                                ? 'text-amber-300'
                                : op.id === 'alice'
                                ? 'text-sky-300'
                                : op.id === 'dean_fogg'
                                ? 'text-amber-300'
                                : op.rank >= 4
                                ? 'text-purple-300'
                                : 'text-amber-400/80'
                            }`}
                          >
                            {language === 'fr' ? op.tierFr : op.tierEn} · +{winXp} XP
                          </span>
                        </div>

                        <p className="text-[11px] text-amber-200/80 leading-snug">
                          {language === 'fr' ? op.descFr : op.descEn}
                        </p>
                      </div>

                      <div className="pt-1 border-t border-amber-900/30 flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono-numbers text-amber-300/75">
                        <span>{language === 'fr' ? op.traitsFr : op.traitsEn}</span>
                        {op.specialRewardEn && (
                          <span className="font-cinzel text-emerald-300 font-semibold">
                            {language === 'fr' ? op.specialRewardFr : op.specialRewardEn}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: CHAMBER RULES, ARENAS, DECK SKINS & ANTE */}
          {step === 'chamber' && (
            <>
              {ruleset === 'original' ? (
                <div className="space-y-3">
                  <div className="p-4 bg-cyan-950/25 border border-cyan-700/55 rounded-xl space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs uppercase font-cinzel font-bold text-cyan-200 flex items-center gap-1.5">
                        <Shuffle className="w-4 h-4 text-cyan-300" />
                        <span>
                          {language === 'fr'
                            ? 'Règles du Sabot 52 Cartes (Mode Original)'
                            : 'Original Mode Ruleset (52-Card Shoe)'}
                        </span>
                      </span>
                      <span className="text-[11px] font-mono-numbers text-cyan-300 font-bold">
                        {originalAmbientMode === 'arcade'
                          ? `${originalArcadeMana} Mana / Hand`
                          : `${originalUnleashedMaxMana} Mana · 26 Hands`}
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-200/85 leading-relaxed">
                      {language === 'fr'
                        ? 'Les joueurs partagent la réserve ambiante (Nudge 2, Cloud Swap 3, Probability Lock 4, Burn the Room 5+). Chaque sort ajoute +15% de Chaos (50% Poker Surge, 80% 2 > As, 100% Retour -2 levées). En cas d’égalité finale, le Lancer au Chapeau départage.'
                        : 'Both players share the room’s Ambient Magic (Nudge 2, Cloud Swap 3, Probability Lock 4, Burn the Room 5+). Each spell adds +15% Chaos (50% Poker Surge, 80% Rank Inversion, 100% Backlash). Ties on an empty shoe trigger The Hat Toss!' }
                    </p>
                  </div>

                  {/* Customizable Ambient Magic Mechanics (Parity with Brakebills Mode) */}
                  <div className="p-3.5 bg-black/45 border border-amber-900/50 rounded-xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="flex items-center gap-1.5 text-xs uppercase font-cinzel font-bold text-amber-300">
                        <Zap className="w-3.5 h-3.5 text-purple-400" />
                        <span>
                          {language === 'fr'
                            ? 'Magie Ambiante Personnalisée (Système Brakebills)'
                            : 'Customizable Ambient Magic (Brakebills Mechanics)'}
                        </span>
                      </label>
                      <span className="text-[10px] font-cinzel text-amber-300/75">
                        {language === 'fr' ? 'Modifiable aussi en jeu' : 'Also adjustable in-game'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setOriginalAmbientMode('arcade')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          originalAmbientMode === 'arcade'
                            ? 'border-amber-400 bg-amber-950/60 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                            : 'border-amber-900/40 bg-black/30 text-amber-200/60 hover:border-amber-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 font-cinzel text-xs font-bold text-amber-200">
                          <span className="flex items-center gap-1.5">
                            <RotateCcw className="w-4 h-4 text-amber-400" />
                            <span>{language === 'fr' ? 'Mode Arcade' : 'Arcade Mode'}</span>
                          </span>
                          <span className="font-mono-numbers text-[11px] text-amber-300">
                            {originalArcadeMana} / Hand
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-300/75 mt-1 leading-tight">
                          {language === 'fr'
                            ? 'Se recharge à chaque nouvelle main, sauf si Brûler la Salle vide la pièce.'
                            : 'Replenishes fully before each hand, unless Burn the Room drains the room.'}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setOriginalAmbientMode('unleashed')}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          originalAmbientMode === 'unleashed'
                            ? 'border-purple-400 bg-purple-950/50 shadow-[0_0_14px_rgba(168,85,247,0.28)]'
                            : 'border-amber-900/40 bg-black/30 text-amber-200/60 hover:border-amber-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 font-cinzel text-xs font-bold text-amber-200">
                          <span className="flex items-center gap-1.5">
                            <Zap className="w-4 h-4 text-purple-400" />
                            <span>
                              {language === 'fr' ? 'Réserve Déchaînée' : 'Brakebills Unleashed'}
                            </span>
                          </span>
                          <span className="font-mono-numbers text-[11px] text-purple-200">
                            {originalUnleashedMaxMana} Max
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-300/75 mt-1 leading-tight">
                          {language === 'fr'
                            ? 'Réserve totale partagée sur tout le match (8 à 60 Mana), zéro régénération.'
                            : 'Shared pool for the whole match (8–60 Mana) with zero replenishment.'}
                        </p>
                      </button>
                    </div>

                    {originalAmbientMode === 'unleashed' ? (
                      <div className="pt-2 border-t border-amber-900/40 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-cinzel font-semibold text-purple-200">
                            {language === 'fr' ? 'Réserve Totale Choisie :' : 'Chosen Total Chamber Mana:'}
                          </span>
                          <span className="font-mono-numbers font-black text-sm text-amber-300">
                            {originalUnleashedMaxMana} / {ORIGINAL_UNLEASHED_MANA_MAX}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={ORIGINAL_UNLEASHED_MANA_MIN}
                          max={ORIGINAL_UNLEASHED_MANA_MAX}
                          step={2}
                          value={originalUnleashedMaxMana}
                          onChange={(e) => setOriginalUnleashedMaxMana(Number(e.target.value))}
                          className="w-full accent-purple-400 cursor-pointer h-1.5 bg-black/70 rounded-lg"
                        />
                        <div className="flex items-center justify-between text-[10px] font-mono-numbers text-amber-400/70">
                          {[10, 20, 35, 50, 60].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setOriginalUnleashedMaxMana(preset)}
                              className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                                originalUnleashedMaxMana === preset
                                  ? 'bg-purple-500/30 text-purple-200 font-bold'
                                  : 'hover:text-amber-200'
                              }`}
                            >
                              {preset}M{preset === ORIGINAL_MAX_MANA ? ' ★' : ''}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-amber-900/40 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-cinzel font-semibold text-amber-200">
                            {language === 'fr' ? 'Mana par Main (Arcade) :' : 'Mana Per Hand (Arcade):'}
                          </span>
                          <span className="font-mono-numbers font-black text-sm text-amber-300">
                            {originalArcadeMana} / {ORIGINAL_ARCADE_MANA_MAX}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={ORIGINAL_ARCADE_MANA_MIN}
                          max={ORIGINAL_ARCADE_MANA_MAX}
                          step={1}
                          value={originalArcadeMana}
                          onChange={(e) => setOriginalArcadeMana(Number(e.target.value))}
                          className="w-full accent-amber-400 cursor-pointer h-1.5 bg-black/70 rounded-lg"
                        />
                      </div>
                    )}

                    {/* Brakebills Qualitative Tiers + Sense DC 6 vs Exact Readout */}
                    <div className="pt-2 border-t border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-cinzel font-bold text-amber-100 flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span>
                            {language === 'fr'
                              ? 'Lecture de la Jauge Ambiante'
                              : 'Ambient Meter Readout'}
                          </span>
                        </div>
                        <p className="text-[10px] text-amber-300/75 leading-tight mt-0.5">
                          {originalAmbientDisplay === 'atmospheric'
                            ? language === 'fr'
                              ? 'Paliers Forte / Stable / Faible — lancez Sonder (1M · DD 6) pour voir le Mana exact.'
                              : 'Strong / Fine / Weak tiers — cast Sense Room (1M · DC 6) to reveal exact Mana.'
                            : language === 'fr'
                            ? 'Affiche directement le Mana exact restant dans la jauge.'
                            : 'Always displays exact numeric Mana remaining on the gauge.'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 p-1 rounded-lg bg-black/60 border border-amber-900/50 shrink-0 self-start sm:self-center">
                        <button
                          type="button"
                          onClick={() => setOriginalAmbientDisplay('atmospheric')}
                          className={`px-2.5 py-1 rounded text-[10px] font-cinzel font-bold cursor-pointer whitespace-nowrap transition-colors ${
                            originalAmbientDisplay === 'atmospheric'
                              ? 'bg-sky-500 text-black'
                              : 'text-amber-300/75 hover:text-amber-100'
                          }`}
                        >
                          {language === 'fr' ? 'Paliers + Sonder' : 'Tiers + Sense'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setOriginalAmbientDisplay('exact')}
                          className={`px-2.5 py-1 rounded text-[10px] font-cinzel font-bold cursor-pointer whitespace-nowrap transition-colors ${
                            originalAmbientDisplay === 'exact'
                              ? 'bg-amber-500 text-black'
                              : 'text-amber-300/75 hover:text-amber-100'
                          }`}
                        >
                          {language === 'fr' ? 'Mana Exact' : 'Exact Mana'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Original Mode Unlockable 52-Card Decks */}
                  <div className="p-3.5 bg-black/45 border border-cyan-800/55 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-1.5 text-xs uppercase font-cinzel font-bold text-cyan-200">
                        <Layers className="w-3.5 h-3.5 text-cyan-300" />
                        <span>
                          {language === 'fr'
                            ? `Paquets 52 Cartes — Mode Original (${ORIGINAL_DECKS.filter((d) => isOriginalDeckUnlocked(d.id, unlockedMilestoneIds, isChristmasWeatherActive)).length}/${ORIGINAL_DECKS.length})`
                            : `Original Mode 52-Card Decks (${ORIGINAL_DECKS.filter((d) => isOriginalDeckUnlocked(d.id, unlockedMilestoneIds, isChristmasWeatherActive)).length}/${ORIGINAL_DECKS.length})`}
                        </span>
                      </label>
                      <span className="text-[10px] font-cinzel text-cyan-300/80">
                        {language === 'fr' ? 'Recto & Dos déblocables' : 'Unlockable Flair Editions'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {ORIGINAL_DECKS.map((deckOpt) => {
                        const unlocked = isOriginalDeckUnlocked(
                          deckOpt.id,
                          unlockedMilestoneIds,
                          isChristmasWeatherActive
                        );
                        const isChosen =
                          unlocked &&
                          (originalDeckId === deckOpt.id ||
                            (!isOriginalDeckUnlocked(
                              originalDeckId,
                              unlockedMilestoneIds,
                              isChristmasWeatherActive
                            ) &&
                              deckOpt.id === 'brakebills_parlor'));
                        return (
                          <button
                            key={deckOpt.id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => {
                              if (!unlocked) return;
                              setOriginalDeckId(deckOpt.id);
                              onSelectOriginalDeck?.(deckOpt.id);
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                              !unlocked
                                ? 'border-neutral-800/80 bg-black/55 opacity-60 cursor-not-allowed'
                                : isChosen
                                ? 'border-cyan-400 bg-cyan-950/45 shadow-[0_0_14px_rgba(34,211,238,0.25)] cursor-pointer'
                                : 'border-amber-900/45 bg-black/35 hover:border-cyan-600/70 cursor-pointer'
                            }`}
                          >
                            <div className="flex items-center -space-x-4 shrink-0 py-0.5">
                              <OriginalPlayingCard
                                faceUp={false}
                                cardBackTheme={deckOpt.defaultBack}
                                deckStyle={deckOpt.id}
                                size="xs"
                                className="-rotate-6"
                              />
                              <OriginalPlayingCard
                                faceUp={true}
                                card={{
                                  id: `setup_preview_${deckOpt.id}`,
                                  suit:
                                    deckOpt.id === 'fillory_crown' || deckOpt.id === 'solstice_velvet'
                                      ? 'hearts'
                                      : 'spades',
                                  rank: deckOpt.id === 'olympian_marble' ? 13 : 14,
                                  rankLabel: deckOpt.id === 'olympian_marble' ? 'K' : 'A',
                                  color:
                                    deckOpt.id === 'fillory_crown' || deckOpt.id === 'solstice_velvet'
                                      ? 'red'
                                      : 'black',
                                }}
                                deckStyle={deckOpt.id}
                                cardBackTheme={deckOpt.defaultBack}
                                size="xs"
                                className="rotate-6"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-cinzel font-bold text-amber-100 truncate">
                                  {language === 'fr' ? deckOpt.nameFr : deckOpt.name}
                                </span>
                                {!unlocked ? (
                                  <Lock className="w-3.5 h-3.5 text-amber-400/70 shrink-0" />
                                ) : isChosen ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                                ) : null}
                              </div>
                              <div className="text-[10px] font-cinzel text-cyan-300/85 truncate">
                                {language === 'fr' ? deckOpt.subtitleFr : deckOpt.subtitle}
                              </div>
                              <p className="text-[10px] text-amber-200/70 leading-tight mt-0.5 line-clamp-2">
                                {unlocked
                                  ? language === 'fr'
                                    ? deckOpt.descriptionFr
                                    : deckOpt.description
                                  : language === 'fr'
                                  ? deckOpt.unlockHintFr
                                  : deckOpt.unlockHint}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
              <>
              {/* Ambient Magic Mode */}
              <div className="p-3.5 bg-black/40 border border-amber-900/50 rounded-xl space-y-3">
                <label className="block text-xs uppercase font-cinzel font-bold text-amber-300">
                  {language === 'fr' ? 'Régime de Magie Ambiante' : 'Ambient Magic Mode'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAmbientMode('arcade')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      ambientMode === 'arcade'
                        ? 'border-amber-400 bg-amber-950/60 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                        : 'border-amber-900/40 bg-black/30 text-amber-200/60 hover:border-amber-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 font-cinzel text-xs font-bold text-amber-200">
                      <span className="flex items-center gap-1.5">
                        <RotateCcw className="w-4 h-4 text-amber-400" />
                        <span>{language === 'fr' ? 'Mode Arcade' : 'Arcade Mode'}</span>
                      </span>
                      <span className="font-mono-numbers text-[11px] text-amber-300">
                        1000 / Rd
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-300/75 mt-1 leading-tight">
                      {language === 'fr'
                        ? '1000 magie par manche. Se recharge entièrement entre chaque manche.'
                        : '1000 ambient magic per round. Replenishes fully between rounds.'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAmbientMode('unleashed')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      ambientMode === 'unleashed'
                        ? 'border-purple-400 bg-purple-950/50 shadow-[0_0_14px_rgba(168,85,247,0.28)]'
                        : 'border-amber-900/40 bg-black/30 text-amber-200/60 hover:border-amber-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 font-cinzel text-xs font-bold text-amber-200">
                      <span className="flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-purple-400" />
                        <span>
                          {language === 'fr' ? 'Brakebills Déchaîné' : 'Brakebills Unleashed'}
                        </span>
                      </span>
                      <span className="font-mono-numbers text-[11px] text-purple-200">
                        {unleashedMax} Max
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-300/75 mt-1 leading-tight">
                      {language === 'fr'
                        ? 'Réserve totale pour tout le match (jusqu’à 3000), sans recharge entre manches.'
                        : 'Total pool for the entire match (up to 3000) with zero replenishment.'}
                    </p>
                  </button>
                </div>

                {ambientMode === 'unleashed' && (
                  <div className="pt-2 border-t border-amber-900/40 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-cinzel font-semibold text-purple-200">
                        {language === 'fr' ? 'Réserve Totale Choisie :' : 'Chosen Total Chamber Magic:'}
                      </span>
                      <span className="font-mono-numbers font-black text-sm text-amber-300">
                        {unleashedMax} / 3000
                      </span>
                    </div>
                    <input
                      type="range"
                      min={500}
                      max={3000}
                      step={100}
                      value={unleashedMax}
                      onChange={(e) => setUnleashedMax(Number(e.target.value))}
                      className="w-full accent-purple-400 cursor-pointer h-1.5 bg-black/70 rounded-lg"
                    />
                    <div className="flex justify-between text-[10px] font-mono-numbers text-amber-400/65">
                      <span>500</span>
                      <span>1500</span>
                      <span>2500</span>
                      <span className="text-purple-300 font-bold">3000</span>
                    </div>
                  </div>
                )}

              </div>

              {/* DECK BUILDER & CUSTOM LOADOUTS */}
              <div className="p-3.5 bg-black/45 border border-amber-900/50 rounded-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs uppercase font-cinzel font-bold text-amber-300">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {language === 'fr'
                        ? 'Constructeur de Deck & Loadouts Personnalisés'
                        : 'Deck Builder & Custom Loadouts'}
                    </span>
                  </label>
                  <span className="text-[11px] font-mono-numbers font-bold px-2 py-0.5 rounded-md bg-amber-950/70 border border-amber-700/50 text-amber-200">
                    {totalDeckCards} {language === 'fr' ? 'Cartes' : 'Cards'}{' '}
                    {activeJokerCount > 0
                      ? `(+${activeJokerCount} ${activeJokerCount === 1 ? 'Joker' : 'Jokers'})`
                      : '· D-20'}{' '}
                    · <span className="text-cyan-300">+2–4 Events</span>
                  </span>
                </div>

                {/* Primary Mode Switch: Custom Joker Deck vs Pure 50-Card D-20 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      applyJokerConfig({ ...jokerConfig, includeJokers: true })
                    }
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      jokerConfig.includeJokers
                        ? 'border-amber-400 bg-amber-950/50 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                        : 'border-amber-900/40 bg-black/30 text-amber-200/60 hover:border-amber-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-cinzel text-xs font-bold text-amber-200">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>
                        {language === 'fr'
                          ? 'Deck Personnalisé (Jokers Actifs)'
                          : 'Custom Joker Deck'}
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-300/75 mt-1 leading-tight">
                      {language === 'fr'
                        ? 'Choisissez quels Jokers spéciaux et Papillons inclure dans le paquet.'
                        : 'Select which Special Win, Scale, and Loss Jokers enter the deck.'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      applyJokerConfig({ ...jokerConfig, includeJokers: false })
                    }
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      !jokerConfig.includeJokers
                        ? 'border-amber-400 bg-amber-950/50 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                        : 'border-amber-900/40 bg-black/30 text-amber-200/60 hover:border-amber-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-cinzel text-xs font-bold text-amber-200">
                      <Flame className="w-4 h-4 text-amber-400" />
                      <span>
                        {language === 'fr'
                          ? 'Sans Jokers (Jet D-20 Pur)'
                          : 'Omit Jokers (Pure D-20 Roll)'}
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-300/75 mt-1 leading-tight">
                      {language === 'fr'
                        ? 'Un seuil D-20 secret est tiré ; paquet pur de 50 cartes.'
                        : 'Hidden D-20 threshold; pure 50-card discipline deck decides.'}
                    </p>
                  </button>
                </div>

                {/* Custom Joker Selector Cards */}
                {jokerConfig.includeJokers && (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {/* 1. The White Lady (W) */}
                      <button
                        type="button"
                        onClick={() =>
                          applyJokerConfig({
                            ...jokerConfig,
                            enableWhiteLady: !jokerConfig.enableWhiteLady,
                          })
                        }
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                          jokerConfig.enableWhiteLady
                            ? 'border-emerald-400/75 bg-emerald-950/35 shadow-[0_0_10px_rgba(52,211,153,0.18)]'
                            : 'border-amber-900/40 bg-black/30 opacity-75 hover:border-amber-700'
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-cinzel font-black text-xs flex items-center justify-center shrink-0">
                            W
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-cinzel font-bold text-amber-100 truncate">
                              {language === 'fr' ? 'La Dame Blanche' : 'The White Lady'}
                            </div>
                            <div className="text-[10px] text-emerald-300/80 leading-tight mt-0.5">
                              {language === 'fr'
                                ? 'Naturelle (10) · Victoire instantanée'
                                : 'Natural (10) · Instant round victory'}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-cinzel font-bold shrink-0 ${
                            jokerConfig.enableWhiteLady
                              ? 'bg-emerald-500 text-black'
                              : 'bg-black/60 text-amber-300/60 border border-amber-900/50'
                          }`}
                        >
                          {jokerConfig.enableWhiteLady
                            ? language === 'fr'
                              ? 'ACTIF'
                              : 'ON'
                            : language === 'fr'
                            ? 'INACTIF'
                            : 'OFF'}
                        </span>
                      </button>

                      {/* 2. The Questing Beast (W - Rank 4) */}
                      <button
                        type="button"
                        disabled={!questingBeastUnlocked}
                        onClick={() => {
                          if (!questingBeastUnlocked) return;
                          applyJokerConfig({
                            ...jokerConfig,
                            enableQuestingBeast: !jokerConfig.enableQuestingBeast,
                          });
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                          !questingBeastUnlocked
                            ? 'border-neutral-800/70 bg-black/50 opacity-55 cursor-not-allowed'
                            : jokerConfig.enableQuestingBeast
                            ? 'border-amber-400/80 bg-amber-950/45 shadow-[0_0_10px_rgba(245,158,11,0.2)] cursor-pointer'
                            : 'border-amber-900/40 bg-black/30 opacity-80 hover:border-amber-700 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-300 font-cinzel font-black text-xs flex items-center justify-center shrink-0">
                            W+
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-cinzel font-bold text-amber-100 truncate">
                              {language === 'fr' ? 'Bête de Quête' : 'Questing Beast'}
                            </div>
                            <div className="text-[10px] text-amber-300/80 leading-tight mt-0.5">
                              {questingBeastUnlocked
                                ? language === 'fr'
                                  ? 'Physique (10) · Victoire +75 XP'
                                  : 'Physical (10) · Instant Win +75 XP'
                                : language === 'fr'
                                ? 'Requis : Diplômé (1 200 XP)'
                                : 'Unlocks at Graduate (1,200 XP)'}
                            </div>
                          </div>
                        </div>
                        {!questingBeastUnlocked ? (
                          <Lock className="w-4 h-4 text-amber-400/60 shrink-0 mt-0.5" />
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-cinzel font-bold shrink-0 ${
                              jokerConfig.enableQuestingBeast
                                ? 'bg-amber-400 text-black'
                                : 'bg-black/60 text-amber-300/60 border border-amber-900/50'
                            }`}
                          >
                            {jokerConfig.enableQuestingBeast
                              ? language === 'fr'
                                ? 'ACTIF'
                                : 'ON'
                              : language === 'fr'
                              ? 'INACTIF'
                              : 'OFF'}
                          </span>
                        )}
                      </button>

                      {/* 3. Ember & Umber's Scale (S - Rank 6) */}
                      <button
                        type="button"
                        disabled={!emberScaleUnlocked}
                        onClick={() => {
                          if (!emberScaleUnlocked) return;
                          applyJokerConfig({
                            ...jokerConfig,
                            enableEmberUmberScale: !jokerConfig.enableEmberUmberScale,
                          });
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                          !emberScaleUnlocked
                            ? 'border-neutral-800/70 bg-black/50 opacity-55 cursor-not-allowed'
                            : jokerConfig.enableEmberUmberScale
                            ? 'border-sky-400/80 bg-sky-950/40 shadow-[0_0_10px_rgba(56,189,248,0.2)] cursor-pointer'
                            : 'border-amber-900/40 bg-black/30 opacity-80 hover:border-amber-700 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-400/50 text-sky-300 font-cinzel font-black text-xs flex items-center justify-center shrink-0">
                            <Scale className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-cinzel font-bold text-amber-100 truncate">
                              {language === 'fr' ? 'Balance d’Ember & Umber' : "Ember & Umber's Scale"}
                            </div>
                            <div className="text-[10px] text-sky-300/80 leading-tight mt-0.5">
                              {emberScaleUnlocked
                                ? language === 'fr'
                                  ? 'Connaissance (+8) · Annule les (L)'
                                  : 'Knowledge (+8) · Nullifies Loss (L)'
                                : language === 'fr'
                                ? 'Requis : Haut Roi (3 200 XP)'
                                : 'Unlocks at High King (3,200 XP)'}
                            </div>
                          </div>
                        </div>
                        {!emberScaleUnlocked ? (
                          <Lock className="w-4 h-4 text-amber-400/60 shrink-0 mt-0.5" />
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-cinzel font-bold shrink-0 ${
                              jokerConfig.enableEmberUmberScale
                                ? 'bg-sky-400 text-black'
                                : 'bg-black/60 text-amber-300/60 border border-amber-900/50'
                            }`}
                          >
                            {jokerConfig.enableEmberUmberScale
                              ? language === 'fr'
                                ? 'ACTIF'
                                : 'ON'
                              : language === 'fr'
                              ? 'INACTIF'
                              : 'OFF'}
                          </span>
                        )}
                      </button>

                      {/* 4. Beast's Moth (L) Copies (0 / 1 / 2) */}
                      <div className="p-2.5 rounded-xl border border-rose-900/50 bg-rose-950/20 flex items-center justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-300 font-cinzel font-black text-xs flex items-center justify-center shrink-0">
                            <Skull className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-cinzel font-bold text-amber-100 truncate">
                              {language === 'fr' ? 'Papillon de la Bête (L)' : "Beast's Moth (L)"}
                            </div>
                            <div className="text-[10px] text-rose-300/80 leading-tight mt-0.5">
                              {language === 'fr'
                                ? 'Illusion / Enchant. · Risque de défaite'
                                : 'Illusion / Enchant · Auto-loss hazard'}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 p-0.5 bg-black/70 border border-amber-900/50 rounded-lg shrink-0">
                          {([0, 1, 2] as const).map((cnt) => (
                            <button
                              key={cnt}
                              type="button"
                              onClick={() =>
                                applyJokerConfig({ ...jokerConfig, lossJokerCount: cnt })
                              }
                              className={`w-6 h-6 rounded text-[11px] font-mono-numbers font-bold transition-colors cursor-pointer ${
                                jokerConfig.lossJokerCount === cnt
                                  ? 'bg-rose-500 text-black'
                                  : 'text-amber-300/70 hover:text-amber-100'
                              }`}
                            >
                              {cnt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {activeJokerCount === 0 && (
                      <div className="text-[11px] text-amber-300/85 bg-amber-950/40 border border-amber-700/40 rounded-lg px-2.5 py-1.5">
                        {language === 'fr'
                          ? '0 Joker sélectionné : la chambre utilisera automatiquement le seuil D-20 sur 50 cartes.'
                          : '0 Jokers selected: the chamber will automatically use the 50-card D-20 threshold.'}
                      </div>
                    )}
                  </div>
                )}

                {/* Saved Custom Loadouts & Quick Presets */}
                <div className="pt-2.5 border-t border-amber-900/40 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-cinzel font-bold uppercase tracking-wider text-amber-300/90">
                      {language === 'fr' ? 'Loadouts Sauvegardés & Modèles' : 'Saved Loadouts & Presets'}
                    </span>
                    {loadoutFeedback && (
                      <span className="text-[11px] font-cinzel font-semibold text-emerald-300">
                        {loadoutFeedback}
                      </span>
                    )}
                  </div>

                  {/* Quick Presets + Custom Saved Loadouts */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        applyJokerConfig({
                          includeJokers: true,
                          enableWhiteLady: true,
                          enableQuestingBeast: false,
                          enableEmberUmberScale: false,
                          lossJokerCount: 2,
                        })
                      }
                      className="px-2.5 py-1 rounded-lg border border-amber-800/60 bg-black/50 hover:border-amber-500 text-[10px] font-cinzel font-semibold text-amber-200 cursor-pointer transition-colors"
                    >
                      {language === 'fr' ? 'Classique 53' : 'Classic 53'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyJokerConfig({
                          includeJokers: true,
                          enableWhiteLady: true,
                          enableQuestingBeast: questingBeastUnlocked,
                          enableEmberUmberScale: emberScaleUnlocked,
                          lossJokerCount: 2,
                        })
                      }
                      className="px-2.5 py-1 rounded-lg border border-purple-700/60 bg-purple-950/35 hover:border-purple-400 text-[10px] font-cinzel font-semibold text-purple-200 cursor-pointer transition-colors"
                    >
                      {language === 'fr' ? 'Arcanes Complètes' : 'Full Arcana'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyJokerConfig({
                          includeJokers: true,
                          enableWhiteLady: true,
                          enableQuestingBeast: questingBeastUnlocked,
                          enableEmberUmberScale: emberScaleUnlocked,
                          lossJokerCount: 0,
                        })
                      }
                      className="px-2.5 py-1 rounded-lg border border-emerald-700/60 bg-emerald-950/30 hover:border-emerald-400 text-[10px] font-cinzel font-semibold text-emerald-200 cursor-pointer transition-colors"
                    >
                      {language === 'fr' ? 'Sans Papillons' : 'Zero Moths'}
                    </button>

                    {customLoadouts.map((loadout) => {
                      const isActive = activeLoadoutId === loadout.id;
                      const jCount = loadout.jokerConfig.includeJokers
                        ? (loadout.jokerConfig.enableWhiteLady ? 1 : 0) +
                          (loadout.jokerConfig.enableQuestingBeast && questingBeastUnlocked ? 1 : 0) +
                          (loadout.jokerConfig.enableEmberUmberScale && emberScaleUnlocked ? 1 : 0) +
                          loadout.jokerConfig.lossJokerCount
                        : 0;
                      return (
                        <div
                          key={loadout.id}
                          className={`inline-flex items-center rounded-lg border text-[10px] font-cinzel font-bold transition-all ${
                            isActive
                              ? 'border-amber-400 bg-amber-500/20 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                              : 'border-amber-800/60 bg-black/60 text-amber-200/85 hover:border-amber-500/70'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectCustomLoadout(loadout)}
                            className="px-2.5 py-1 flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{loadout.name}</span>
                            <span className="font-mono-numbers text-[9px] text-amber-300/75">
                              ({50 + jCount})
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLoadout(loadout.id)}
                            className="pr-2 pl-1 py-1 text-amber-400/60 hover:text-rose-400 transition-colors cursor-pointer"
                            title={language === 'fr' ? 'Supprimer ce loadout' : 'Delete loadout'}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Save / Update Loadout Controls */}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <input
                      type="text"
                      maxLength={24}
                      value={newLoadoutName}
                      onChange={(e) => setNewLoadoutName(e.target.value)}
                      placeholder={
                        language === 'fr'
                          ? 'Nom du loadout (ex: Tueur de Doyen)...'
                          : 'Loadout name (e.g. Fogg Slayer)...'
                      }
                      className="flex-1 min-w-[170px] px-2.5 py-1.5 bg-black/70 border border-amber-800/70 rounded-lg text-xs text-amber-100 placeholder:text-amber-400/40 focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={handleSaveNewLoadout}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/60 text-amber-200 font-cinzel font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5 text-amber-400" />
                      <span>{language === 'fr' ? 'Sauvegarder Loadout' : 'Save Loadout'}</span>
                    </button>
                    {activeLoadoutId && (
                      <button
                        type="button"
                        onClick={handleUpdateActiveLoadout}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/60 text-emerald-200 font-cinzel font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Save className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{language === 'fr' ? 'Mettre à jour' : 'Update'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
              </>
              )}

              {/* Arena / Table Theme Selector (7 Lore Arenas) */}
              <div className="p-3.5 bg-black/40 border border-amber-900/50 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs uppercase font-cinzel font-bold text-amber-300">
                    <Map className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {language === 'fr'
                        ? `Arènes de Duel (${ARENA_THEMES.filter((a) => isArenaUnlocked(a.id, unlockedMilestoneIds)).length}/${ARENA_THEMES.length})`
                        : `Duel Arenas (${ARENA_THEMES.filter((a) => isArenaUnlocked(a.id, unlockedMilestoneIds)).length}/${ARENA_THEMES.length})`}
                    </span>
                  </label>
                  <span className="text-[10px] font-cinzel text-amber-400/70">
                    {language === 'fr' ? 'Ambiance de la Table' : 'Table Atmosphere'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ARENA_THEMES.map((arena) => {
                    const unlocked = isArenaUnlocked(arena.id, unlockedMilestoneIds);
                    const isChosen = arenaTheme === arena.id;
                    return (
                      <button
                        key={arena.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          if (!unlocked) return;
                          setArenaTheme(arena.id);
                          onSelectArena?.(arena.id);
                          if (roomResonance) {
                            const matched = pickRandomResonancePalette(arena.id);
                            setResonancePalette(matched);
                            onChangeResonancePalette?.(matched);
                          }
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 ${
                          !unlocked
                            ? 'border-neutral-800/70 bg-black/50 opacity-55 cursor-not-allowed'
                            : isChosen
                            ? 'border-amber-400 bg-amber-950/60 shadow-[0_0_12px_rgba(245,158,11,0.25)] cursor-pointer'
                            : 'border-amber-900/40 bg-black/30 hover:border-amber-700 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-lg bg-gradient-to-br ${arena.swatchClass} border flex items-center justify-center text-base shrink-0 shadow-inner`}
                          >
                            <span>{arena.badgeSigil}</span>
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-cinzel font-bold text-amber-200 truncate">
                              {language === 'fr' ? arena.nameFr : arena.name}
                            </div>
                            <div className="text-[10px] text-amber-300/75 leading-tight mt-0.5">
                              {unlocked
                                ? language === 'fr'
                                  ? arena.descriptionFr
                                  : arena.description
                                : language === 'fr'
                                ? arena.unlockHintFr
                                : arena.unlockHint}
                            </div>
                          </div>
                        </div>
                        {!unlocked ? (
                          <Lock className="w-4 h-4 text-amber-400/60 shrink-0 mt-0.5" />
                        ) : isChosen ? (
                          <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

              </div>

              {/* Expanded 10 Deck Skins / Card Back Themes with Live Interactive 3D Parallax Spotlight */}
              <div className="p-3.5 bg-black/40 border border-amber-900/50 rounded-xl space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs uppercase font-cinzel font-bold text-amber-300">
                    <Layers className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {language === 'fr'
                        ? `Dos de Cartes & Apparences (${CARD_BACK_SKINS.filter((s) => isCardBackUnlocked(s.id, unlockedMilestoneIds, isChristmasWeatherActive)).length}/${CARD_BACK_SKINS.length})`
                        : `Deck Skins & Card Backs (${CARD_BACK_SKINS.filter((s) => isCardBackUnlocked(s.id, unlockedMilestoneIds, isChristmasWeatherActive)).length}/${CARD_BACK_SKINS.length})`}
                    </span>
                  </label>
                  <span className="text-[11px] font-cinzel text-amber-400/70">
                    {language === 'fr' ? 'Survolez pour effet 3D' : 'Hover for 3D Parallax'}
                  </span>
                </div>

                {/* Live Interactive Spotlight of Selected Card Back */}
                {(() => {
                  const activeSkin =
                    CARD_BACK_SKINS.find((s) => s.id === cardBackTheme) || CARD_BACK_SKINS[0];
                  return (
                    <div className="p-3 rounded-xl bg-gradient-to-r from-amber-950/45 via-black/55 to-amber-950/35 border border-amber-500/40 flex items-center gap-4">
                      <div className="perspective-card shrink-0 py-1 px-1">
                        <CardView
                          card={{
                            id: `spotlight_${activeSkin.id}`,
                            discipline: 'knowledge',
                            value: 0,
                            faceUp: false,
                          }}
                          size="md"
                          hideFace
                          cardBackTheme={activeSkin.id}
                          deckRarity={currentDeckRarity}
                          isShowcaseSelected
                          enableParallax
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="text-[10px] uppercase tracking-widest font-cinzel font-bold text-amber-400/90 flex items-center gap-1.5 flex-wrap">
                          <Sparkles className="w-3 h-3 text-amber-300" />
                          <span>{language === 'fr' ? 'Dos Équipé' : 'Equipped Card Back'}</span>
                          <span aria-hidden="true" className="text-amber-500/40">·</span>
                          <span className={currentRarityMeta.accentClass}>
                            {language === 'fr' ? currentRarityMeta.labelFr : currentRarityMeta.labelEn}
                          </span>
                        </div>
                        <div className="text-sm font-cinzel font-bold text-amber-100">
                          {language === 'fr' ? activeSkin.nameFr : activeSkin.name}
                        </div>
                        <p className="text-[11px] text-amber-300/80 leading-snug">
                          {language === 'fr' ? activeSkin.descriptionFr : activeSkin.description}
                        </p>
                        <p className="text-[10px] text-amber-400/65 italic">
                          {language === 'fr'
                            ? 'L’aurore et les runes évoluent selon la composition Joker / D-20 du deck.'
                            : 'Aurora glow & runic filigree evolve dynamically with your deck’s Joker hazard tier.'}
                        </p>
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {CARD_BACK_SKINS.map((skin) => {
                    const unlocked = isCardBackUnlocked(
                      skin.id,
                      unlockedMilestoneIds,
                      isChristmasWeatherActive
                    );
                    const isChosen = cardBackTheme === skin.id;

                    return (
                      <button
                        key={skin.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          if (!unlocked) return;
                          setCardBackTheme(skin.id);
                          onSelectCardBack?.(skin.id);
                        }}
                        className={`group p-2 rounded-xl border flex flex-col items-center text-center gap-1 transition-all duration-200 ${
                          !unlocked
                            ? 'border-neutral-800/70 bg-black/50 opacity-55 cursor-not-allowed'
                            : isChosen
                            ? skin.requiresChristmasWeather
                              ? 'border-rose-400 bg-gradient-to-br from-rose-950/70 to-emerald-950/60 shadow-[0_0_16px_rgba(244,63,94,0.35)] cursor-pointer'
                              : 'border-amber-400 bg-amber-950/60 shadow-[0_0_16px_rgba(245,158,11,0.35)] cursor-pointer'
                            : skin.requiresChristmasWeather
                            ? 'border-emerald-500/60 bg-gradient-to-br from-rose-950/35 to-emerald-950/35 hover:border-amber-300 hover:-translate-y-0.5 cursor-pointer'
                            : 'border-amber-900/40 bg-black/30 hover:border-amber-600/80 hover:-translate-y-0.5 cursor-pointer'
                        }`}
                      >
                        <div className="relative scale-90 perspective-card">
                          <CardView
                            card={{
                              id: `preview_${skin.id}`,
                              discipline: 'knowledge',
                              value: 0,
                              faceUp: false,
                            }}
                            size="sm"
                            hideFace
                            cardBackTheme={skin.id}
                            deckRarity={unlocked ? currentDeckRarity : 'standard'}
                            isShowcaseSelected={isChosen && unlocked}
                            enableParallax={unlocked}
                          />
                          {!unlocked && (
                            <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center pointer-events-none">
                              <Lock className="w-4 h-4 text-amber-300/80" />
                            </div>
                          )}
                          {isChosen && unlocked && (
                            <div className="absolute -top-1.5 -right-1.5 bg-amber-400 text-black rounded-full p-0.5 shadow pointer-events-none">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>

                        <div className="text-[10px] font-cinzel font-bold text-amber-200 leading-tight">
                          {language === 'fr' ? skin.nameFr : skin.name}
                        </div>
                        <div className="text-[9px] text-amber-400/75 leading-tight">
                          {unlocked
                            ? language === 'fr'
                              ? skin.descriptionFr
                              : skin.description
                            : language === 'fr'
                            ? skin.unlockHintFr
                            : skin.unlockHint}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Quick Card Face Art Style Switcher (updates cards in real time) */}
                <div className="pt-3 border-t border-amber-900/40 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-cinzel font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Paintbrush className="w-3.5 h-3.5 text-amber-400" />
                      <span>{t('setup.cardArtStyle.title')}</span>
                    </span>
                    <span className="text-[10px] text-amber-300/75">
                      {t('setup.cardArtStyle.hint')}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 flex-1 w-full">
                      {(
                        [
                          {
                            id: 'classical_oil' as CardArtStyle,
                            label: t('setup.cardArtStyle.oil'),
                            Icon: Paintbrush,
                            activeClass: 'border-amber-400 bg-amber-950/70 text-amber-100 shadow-[0_0_12px_rgba(245,158,11,0.22)]',
                            iconColor: 'text-amber-300',
                          },
                          {
                            id: 'filorian_mythic' as CardArtStyle,
                            label: t('setup.cardArtStyle.filorian'),
                            Icon: Crown,
                            activeClass: 'border-emerald-400 bg-emerald-950/70 text-emerald-100 shadow-[0_0_12px_rgba(52,211,153,0.22)]',
                            iconColor: 'text-emerald-300',
                          },
                          {
                            id: 'ancient_enochian' as CardArtStyle,
                            label: t('setup.cardArtStyle.enochian'),
                            Icon: Star,
                            activeClass: 'border-yellow-400 bg-indigo-950/75 text-yellow-100 shadow-[0_0_12px_rgba(234,179,8,0.25)]',
                            iconColor: 'text-yellow-300',
                          },
                          {
                            id: 'beasts_grimoire' as CardArtStyle,
                            label: t('setup.cardArtStyle.grimoire'),
                            Icon: Skull,
                            activeClass: 'border-rose-400 bg-rose-950/70 text-rose-100 shadow-[0_0_12px_rgba(244,63,94,0.25)]',
                            iconColor: 'text-rose-300',
                          },
                          {
                            id: 'minimalist_runic' as CardArtStyle,
                            label: t('setup.cardArtStyle.runic'),
                            Icon: Compass,
                            activeClass: 'border-sky-400 bg-slate-900 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.22)]',
                            iconColor: 'text-sky-300',
                          },
                          {
                            id: 'christmas_holiday' as CardArtStyle,
                            label: t('setup.cardArtStyle.christmas'),
                            Icon: Snowflake,
                            activeClass: 'border-rose-400 bg-gradient-to-r from-rose-950/80 to-emerald-950/80 text-amber-100 shadow-[0_0_12px_rgba(244,63,94,0.25)]',
                            iconColor: 'text-emerald-300',
                          },
                        ]
                      ).map(({ id, label, Icon, activeClass, iconColor }) => {
                        const isActive = cardArtStyle === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            data-art-style-option={id}
                            aria-pressed={isActive}
                            onClick={() => setCardArtStyle(id)}
                            className={`px-2.5 py-2 rounded-lg border text-[10px] sm:text-[11px] font-cinzel font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                              isActive
                                ? activeClass
                                : 'border-amber-900/45 bg-black/45 text-amber-200/75 hover:border-amber-700 hover:text-amber-100'
                            }`}
                          >
                            <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? iconColor : 'text-amber-400/60'}`} />
                            <span className="truncate">{label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <CardView
                        card={{
                          id: 'arena_quick_preview_card',
                          discipline: 'knowledge',
                          value: 9,
                          faceUp: true,
                        }}
                        size="sm"
                        enableParallax={false}
                        showFullArtOption={false}
                        artStyle={cardArtStyle}
                      />
                      <CardView
                        card={{
                          id: 'arena_quick_preview_joker',
                          discipline: 'illusion',
                          value: 0,
                          isJoker: true,
                          jokerType: 'L',
                          faceUp: true,
                        }}
                        size="sm"
                        enableParallax={false}
                        showFullArtOption={false}
                        artStyle={cardArtStyle}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Pre-Game Ante Wager */}
              <div>
                <label className="block text-xs uppercase font-cinzel font-bold text-amber-300 mb-2">
                  {language === 'fr' ? 'Mise en Jeu Préalable' : 'Pre-Game Staked Ante'}
                </label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => handleWagerTypeChange('gold')}
                    className={`p-2.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-cinzel font-bold transition-all cursor-pointer ${
                      wagerType === 'gold'
                        ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                        : 'border-amber-900/40 bg-black/30 text-amber-200/60'
                    }`}
                  >
                    <Coins className="w-4 h-4 text-amber-400" />
                    <span>{language === 'fr' ? 'Or' : 'Gold'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWagerTypeChange('secret')}
                    className={`p-2.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-cinzel font-bold transition-all cursor-pointer ${
                      wagerType === 'secret'
                        ? 'border-purple-400 bg-purple-950/60 text-purple-200'
                        : 'border-amber-900/40 bg-black/30 text-amber-200/60'
                    }`}
                  >
                    <Key className="w-4 h-4 text-purple-400" />
                    <span>{language === 'fr' ? 'Secrets' : 'Secrets'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleWagerTypeChange('favor')}
                    className={`p-2.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-cinzel font-bold transition-all cursor-pointer ${
                      wagerType === 'favor'
                        ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                        : 'border-amber-900/40 bg-black/30 text-amber-200/60'
                    }`}
                  >
                    <Shield className="w-4 h-4 text-emerald-400" />
                    <span>{language === 'fr' ? 'Faveurs' : 'Favors'}</span>
                  </button>
                </div>

                <input
                  type="text"
                  value={wagerDescription}
                  onChange={(e) => setWagerDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-black/60 border border-amber-800/70 rounded-lg text-xs text-amber-100 font-sans"
                  placeholder={language === 'fr' ? 'Décrire la mise engagée...' : 'Describe the staked wager...'}
                />
              </div>
            </>
          )}

          {/* STEP 4: SETTINGS TAB (Card Art Style, HUD, Weather, Audio & Whispers) */}
          {step === 'settings' && (
            <>
              {/* Deck Card Art Style Selector Section */}
              {(() => {
                const artStyleOptions: Array<{
                  id: CardArtStyle;
                  title: string;
                  desc: string;
                  Icon: React.ComponentType<{ className?: string }>;
                  activeClass: string;
                  iconClass: string;
                }> = [
                  {
                    id: 'classical_oil',
                    title: t('setup.cardArtStyle.oil'),
                    desc: t('setup.cardArtStyle.oilDesc'),
                    Icon: Paintbrush,
                    activeClass:
                      'border-amber-400 bg-amber-950/65 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.22)]',
                    iconClass: 'text-amber-300',
                  },
                  {
                    id: 'filorian_mythic',
                    title: t('setup.cardArtStyle.filorian'),
                    desc: t('setup.cardArtStyle.filorianDesc'),
                    Icon: Crown,
                    activeClass:
                      'border-emerald-400 bg-emerald-950/65 text-emerald-100 shadow-[0_0_16px_rgba(52,211,153,0.22)]',
                    iconClass: 'text-emerald-300',
                  },
                  {
                    id: 'ancient_enochian',
                    title: t('setup.cardArtStyle.enochian'),
                    desc: t('setup.cardArtStyle.enochianDesc'),
                    Icon: Star,
                    activeClass:
                      'border-yellow-400 bg-indigo-950/70 text-yellow-100 shadow-[0_0_16px_rgba(234,179,8,0.24)]',
                    iconClass: 'text-yellow-300',
                  },
                  {
                    id: 'beasts_grimoire',
                    title: t('setup.cardArtStyle.grimoire'),
                    desc: t('setup.cardArtStyle.grimoireDesc'),
                    Icon: Skull,
                    activeClass:
                      'border-rose-400 bg-rose-950/65 text-rose-100 shadow-[0_0_16px_rgba(244,63,94,0.25)]',
                    iconClass: 'text-rose-300',
                  },
                  {
                    id: 'minimalist_runic',
                    title: t('setup.cardArtStyle.runic'),
                    desc: t('setup.cardArtStyle.runicDesc'),
                    Icon: Compass,
                    activeClass:
                      'border-sky-400 bg-slate-900 text-sky-100 shadow-[0_0_16px_rgba(56,189,248,0.22)]',
                    iconClass: 'text-sky-300',
                  },
                  {
                    id: 'christmas_holiday',
                    title: t('setup.cardArtStyle.christmas'),
                    desc: t('setup.cardArtStyle.christmasDesc'),
                    Icon: Snowflake,
                    activeClass:
                      'border-rose-400 bg-gradient-to-br from-rose-950/75 via-[#220a10]/85 to-emerald-950/75 text-amber-100 shadow-[0_0_16px_rgba(244,63,94,0.24)]',
                    iconClass: 'text-emerald-300',
                  },
                ];
                const activeMeta =
                  artStyleOptions.find((o) => o.id === cardArtStyle) || artStyleOptions[0];
                const ActiveStyleIcon = activeMeta.Icon;

                return (
                  <div className="p-4 bg-black/45 border border-amber-800/60 rounded-xl space-y-4">
                    <div className="space-y-0.5">
                      <label className="flex items-center gap-1.5 text-xs uppercase font-cinzel font-bold text-amber-300">
                        <ActiveStyleIcon className={`w-4 h-4 shrink-0 ${activeMeta.iconClass}`} />
                        <span>{t('setup.cardArtStyle.title')}</span>
                      </label>
                      <p className="text-[11px] text-amber-200/75 leading-snug">
                        {t('setup.cardArtStyle.hint')}
                      </p>
                    </div>

                    {/* Card Art Style Selector Buttons */}
                    <div
                      role="radiogroup"
                      aria-label={t('setup.cardArtStyle.title')}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                    >
                      {artStyleOptions.map((opt) => {
                        const isSelected = cardArtStyle === opt.id;
                        const OptIcon = opt.Icon;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            data-art-style-option={opt.id}
                            onClick={() => setCardArtStyle(opt.id)}
                            className={`p-2.5 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 cursor-pointer ${
                              isSelected
                                ? opt.activeClass
                                : 'border-amber-900/45 bg-black/40 text-amber-200/80 hover:border-amber-700 hover:bg-black/55'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <span className="w-8 h-8 rounded-lg bg-black/50 border border-white/10 flex items-center justify-center shrink-0">
                                <OptIcon
                                  className={`w-4 h-4 ${isSelected ? opt.iconClass : 'text-amber-400/70'}`}
                                />
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-cinzel font-bold truncate">
                                  {opt.title}
                                </div>
                                <div className="text-[10px] opacity-80 leading-tight mt-0.5 line-clamp-2">
                                  {opt.desc}
                                </div>
                              </div>
                            </div>
                            {isSelected && (
                              <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${opt.iconClass}`} />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Live 4-Card Deck Style Preview */}
                    <div
                      data-art-style-preview={cardArtStyle}
                      className="p-3 rounded-xl bg-black/55 border border-amber-900/45 flex flex-col sm:flex-row items-center justify-between gap-4"
                    >
                      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 shrink-0">
                        <CardView
                          card={{
                            id: 'preview_art_physical',
                            discipline: 'physical',
                            value: 7,
                            faceUp: true,
                          }}
                          size="sm"
                          enableParallax={false}
                          showFullArtOption={false}
                          artStyle={cardArtStyle}
                        />
                        <CardView
                          card={{
                            id: 'preview_art_event',
                            discipline: 'knowledge',
                            value: 0,
                            isEvent: true,
                            eventKey: 'wellspring_surge',
                            eventTitle: 'Wellspring Surge',
                            eventTitleFr: 'Crue du Puits',
                            eventSummary: '+200 Magic',
                            eventSummaryFr: '+200 Magie',
                            faceUp: true,
                          }}
                          size="sm"
                          enableParallax={false}
                          showFullArtOption={false}
                          artStyle={cardArtStyle}
                        />
                        <CardView
                          card={{
                            id: 'preview_art_beast_moth',
                            discipline: 'illusion',
                            value: 0,
                            isJoker: true,
                            jokerType: 'L',
                            faceUp: true,
                          }}
                          size="sm"
                          enableParallax={false}
                          showFullArtOption={false}
                          artStyle={cardArtStyle}
                        />
                        <CardView
                          card={{
                            id: 'preview_art_whitelady',
                            discipline: 'natural',
                            value: 10,
                            isJoker: true,
                            jokerType: 'W',
                            faceUp: true,
                          }}
                          size="sm"
                          enableParallax={false}
                          showFullArtOption={false}
                          artStyle={cardArtStyle}
                        />
                      </div>

                      <div className="space-y-1 text-center sm:text-left min-w-0 flex-1">
                        <div className="text-xs font-cinzel font-bold text-amber-100">
                          {activeMeta.title}
                        </div>
                        <p className="text-[11px] text-amber-300/80 leading-relaxed">
                          {activeMeta.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Display & Visual Atmosphere Preferences */}
              <div className="p-3.5 bg-black/40 border border-amber-900/50 rounded-xl space-y-3">
                <label className="flex items-center gap-1.5 text-xs uppercase font-cinzel font-bold text-amber-300">
                  <Palette className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {language === 'fr' ? 'Interface & Atmosphère' : 'HUD & Chamber Atmosphere'}
                  </span>
                </label>

                {/* Particle-Only Gauge Option (Hide Ambient Magic Bar) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                        particleOnlyGauge
                          ? 'border-amber-400/75 bg-amber-500/20 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                          : 'bg-black/50 border-amber-900/50 text-amber-400/60'
                      }`}
                    >
                      <EyeOff className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-cinzel font-bold text-amber-100">
                        {language === 'fr'
                          ? 'Masquer la Barre de Magie Ambiante'
                          : 'Hide Ambient Magic Bar'}
                      </div>
                      <p className="text-[10px] text-amber-300/75 leading-tight mt-0.5">
                        {language === 'fr'
                          ? 'Désactive la jauge chiffrée et le texte de palier — jaugez la magie uniquement grâce aux particules et braises ambiantes.'
                          : 'Removes the progress bar & tier labels — gauge chamber magic solely from ambient particles, embers, and lighting.'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={particleOnlyGauge}
                    onClick={() => {
                      const next = !particleOnlyGauge;
                      setParticleOnlyGauge(next);
                      onToggleHideAmbientBar?.(next);
                    }}
                    className={`relative inline-flex h-7 w-14 items-center rounded-full border transition-all cursor-pointer px-1 shrink-0 self-end sm:self-center ${
                      particleOnlyGauge
                        ? 'resonance-cta border-amber-300 bg-amber-500 justify-end shadow-md'
                        : 'border-amber-900/60 bg-black/70 justify-start'
                    }`}
                  >
                    <span
                      className={`text-[9px] font-cinzel font-black px-1 ${
                        particleOnlyGauge ? 'text-current order-1 mr-auto' : 'text-amber-400/70 order-2 ml-auto'
                      }`}
                    >
                      {particleOnlyGauge
                        ? language === 'fr'
                          ? 'OUI'
                          : 'ON'
                        : language === 'fr'
                        ? 'NON'
                        : 'OFF'}
                    </span>
                    <span
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        particleOnlyGauge ? 'order-2' : 'order-1 bg-amber-400/70'
                      }`}
                    />
                  </button>
                </div>

                {/* Room Resonance Chromatic UI Toggle */}
                {(() => {
                  const activePalette =
                    ROOM_RESONANCE_PALETTES[resonancePalette] || ROOM_RESONANCE_PALETTES.volatile_violet;
                  return (
                    <div className="pt-2.5 mt-1 border-t border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                            roomResonance
                              ? `bg-gradient-to-br ${activePalette.swatchClass} border-white/40 shadow-md`
                              : 'bg-black/50 border-amber-900/50 text-amber-400/60'
                          }`}
                        >
                          <Palette className="w-4 h-4 text-white/90" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-cinzel font-bold text-amber-100">
                              {language === 'fr' ? 'Résonance de Chambre' : 'Room Resonance'}
                            </span>
                            {roomResonance && (
                              <span
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-cinzel font-bold"
                                style={{
                                  borderColor: activePalette.borderStrong,
                                  color: activePalette.accent,
                                  backgroundColor: 'rgba(0,0,0,0.55)',
                                }}
                              >
                                <span
                                  className="w-2 h-2 rounded-full"
                                  style={{ backgroundColor: activePalette.dotColor }}
                                />
                                <span>
                                  {language === 'fr' ? activePalette.nameFr : activePalette.name}
                                </span>
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-amber-300/75 leading-tight mt-0.5">
                            {roomResonance
                              ? language === 'fr'
                                ? `${activePalette.taglineFr} — harmonisé à l’arène.`
                                : `${activePalette.tagline} — matched to arena aesthetics.`
                              : language === 'fr'
                              ? 'Sélectionne aléatoirement une palette chromatique (ex. Violet Volatil ou Braise Profonde) pour l’interface.'
                              : 'Randomly attunes a color palette (e.g. Volatile Violet or Deep Ember) for the UI chrome matching the arena.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        {roomResonance && (
                          <button
                            type="button"
                            onClick={handleRerollResonance}
                            className="px-2.5 py-1.5 rounded-lg border border-amber-700/60 bg-black/55 hover:bg-amber-950/60 text-amber-200 font-cinzel font-bold text-[10px] flex items-center gap-1 transition-colors cursor-pointer"
                            title={
                              language === 'fr'
                                ? 'Tirer une autre palette assortie à cette arène'
                                : 'Roll another palette matched to this arena'
                            }
                          >
                            <Dices className="w-3.5 h-3.5 text-amber-300 resonance-accent-text" />
                            <span>{language === 'fr' ? 'Relancer' : 'Re-roll'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={roomResonance}
                          onClick={handleToggleResonance}
                          className={`relative inline-flex h-7 w-14 items-center rounded-full border transition-all cursor-pointer px-1 ${
                            roomResonance
                              ? 'resonance-cta border-amber-300 bg-amber-500 justify-end shadow-md'
                              : 'border-amber-900/60 bg-black/70 justify-start'
                          }`}
                        >
                          <span
                            className={`text-[9px] font-cinzel font-black px-1 ${
                              roomResonance ? 'text-current order-1 mr-auto' : 'text-amber-400/70 order-2 ml-auto'
                            }`}
                          >
                            {roomResonance
                              ? language === 'fr'
                                ? 'OUI'
                                : 'ON'
                              : language === 'fr'
                              ? 'NON'
                              : 'OFF'}
                          </span>
                          <span
                            className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                              roomResonance ? 'order-2' : 'order-1 bg-amber-400/70'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })()}

                {/* Arena Weather Visual Overlay Toggle & Weather Environment Selector */}
                <div className="pt-2.5 mt-1 border-t border-amber-900/40 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                          arenaWeather
                            ? 'bg-sky-950/70 border-sky-400/50 text-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.22)]'
                            : 'bg-black/50 border-amber-900/50 text-amber-400/50'
                        }`}
                      >
                        <CloudRain className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-cinzel font-bold text-amber-100">
                          {language === 'fr' ? 'Météo d’Arène Dynamique' : 'Arena Weather Effects'}
                        </div>
                        <p className="text-[10px] text-amber-300/75 leading-tight mt-0.5">
                          {language === 'fr'
                            ? 'Choisissez entre Neige, Noël, Bibliothèque, Rayons Stellaires de Fillory, Pluie du Neitherlands ou Bougies — amplifiés lors des déferlements.'
                            : 'Choose Snowing, Christmas, Library Dust, Fillory Starlight Rays, Neitherlands Rain, or Candlelight over the table.'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={arenaWeather}
                      onClick={() => {
                        const next = !arenaWeather;
                        setArenaWeather(next);
                        onToggleArenaWeather?.(next);
                        if (next && selectedWeatherChoice === 'christmas') {
                          setSelectedSoundscape('festive_cheer');
                          soundEngine.setSoundscapePreset('festive_cheer', true);
                          onSelectSoundscapePreset?.('festive_cheer');
                        } else if (!next && cardBackTheme === 'solstice_hearth') {
                          setCardBackTheme('classic_brakebills');
                          onSelectCardBack?.('classic_brakebills');
                        }
                      }}
                      className={`relative inline-flex h-7 w-14 items-center rounded-full border transition-all cursor-pointer px-1 shrink-0 self-end sm:self-center ${
                        arenaWeather
                          ? 'resonance-cta border-sky-300 bg-sky-500 justify-end shadow-md'
                          : 'border-amber-900/60 bg-black/70 justify-start'
                      }`}
                    >
                      <span
                        className={`text-[9px] font-cinzel font-black px-1 ${
                          arenaWeather ? 'text-slate-950 order-1 mr-auto' : 'text-amber-400/70 order-2 ml-auto'
                        }`}
                      >
                        {arenaWeather
                          ? language === 'fr'
                            ? 'OUI'
                            : 'ON'
                          : language === 'fr'
                          ? 'NON'
                          : 'OFF'}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                          arenaWeather ? 'order-2' : 'order-1 bg-amber-400/70'
                        }`}
                      />
                    </button>
                  </div>

                  {arenaWeather && (
                    <div className="space-y-1.5">
                      <div className="text-[10px] uppercase font-cinzel font-bold text-sky-300/90">
                        {language === 'fr' ? 'Choix de Météo / Environnement' : 'Weather Environment Choice'}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {(
                          [
                            {
                              id: 'auto' as ArenaWeatherChoice,
                              en: 'Match Arena',
                              fr: 'Selon l’Arène',
                              icon: <Sparkles className="w-3.5 h-3.5 text-amber-300" />,
                              accent: 'border-amber-400 bg-amber-950/60 text-amber-100',
                            },
                            {
                              id: 'snowing' as ArenaWeatherChoice,
                              en: 'Snowing',
                              fr: 'Neige',
                              icon: <Snowflake className="w-3.5 h-3.5 text-sky-200" />,
                              accent: 'border-sky-300 bg-sky-950/70 text-sky-100',
                            },
                            {
                              id: 'christmas' as ArenaWeatherChoice,
                              en: 'Christmas',
                              fr: 'Noël',
                              icon: <Trees className="w-3.5 h-3.5 text-emerald-300" />,
                              accent: 'border-rose-400 bg-gradient-to-br from-rose-950/75 to-emerald-950/75 text-amber-100',
                            },
                            {
                              id: 'library_dust' as ArenaWeatherChoice,
                              en: 'Library Dust',
                              fr: 'Poussière',
                              icon: <BookOpen className="w-3.5 h-3.5 text-amber-200" />,
                              accent: 'border-amber-400 bg-amber-950/60 text-amber-100',
                            },
                            {
                              id: 'fillory_rays' as ArenaWeatherChoice,
                              en: 'Fillory Starlight',
                              fr: 'Rayons Stellaires',
                              icon: <Wind className="w-3.5 h-3.5 text-emerald-300" />,
                              accent: 'border-emerald-400 bg-emerald-950/60 text-emerald-100',
                            },
                            {
                              id: 'neitherlands_rain' as ArenaWeatherChoice,
                              en: 'Neitherlands Rain',
                              fr: 'Pluie Brume',
                              icon: <CloudRain className="w-3.5 h-3.5 text-cyan-300" />,
                              accent: 'border-cyan-400 bg-cyan-950/60 text-cyan-100',
                            },
                            {
                              id: 'candlelight' as ArenaWeatherChoice,
                              en: 'Candlelight',
                              fr: 'Bougies',
                              icon: <Flame className="w-3.5 h-3.5 text-orange-300" />,
                              accent: 'border-orange-400 bg-orange-950/60 text-orange-100',
                            },
                          ] as const
                        ).map((opt) => {
                          const isSelected = selectedWeatherChoice === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setSelectedWeatherChoice(opt.id);
                                onSelectWeatherChoice?.(opt.id);
                                if (opt.id === 'christmas') {
                                  setSelectedSoundscape('festive_cheer');
                                  soundEngine.setSoundscapePreset('festive_cheer', true);
                                  onSelectSoundscapePreset?.('festive_cheer');
                                } else if (cardBackTheme === 'solstice_hearth') {
                                  setCardBackTheme('classic_brakebills');
                                  onSelectCardBack?.('classic_brakebills');
                                }
                              }}
                              className={`px-2 py-1.5 rounded-lg border text-left transition-all cursor-pointer flex items-center gap-1.5 text-[11px] font-cinzel font-semibold ${
                                isSelected
                                  ? `${opt.accent} shadow-sm`
                                  : 'border-amber-900/40 bg-black/45 text-amber-200/75 hover:border-amber-700/70'
                              }`}
                            >
                              {opt.icon}
                              <span className="truncate">{language === 'fr' ? opt.fr : opt.en}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Graphics Quality & Resource Profile Selector */}
                <div className="pt-2.5 mt-1 border-t border-amber-900/40 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-cinzel font-bold text-amber-100">
                        {language === 'fr' ? 'Qualité Graphique & Performance' : 'Graphics Quality & Performance'}
                      </div>
                      <p className="text-[10px] text-amber-300/75 leading-tight mt-0.5">
                        {language === 'fr'
                          ? 'Ajuste la netteté des cartes, la densité des particules et la parallaxe 3D selon votre appareil.'
                          : 'Balances card clarity, particle density, and 3D parallax against CPU & battery usage.'}
                      </p>
                    </div>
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
                          className={`px-2 py-1.5 rounded-lg border text-[11px] font-cinzel font-bold whitespace-nowrap transition-all cursor-pointer ${
                            active
                              ? 'border-amber-400 bg-amber-950/75 text-amber-100 shadow-sm'
                              : 'border-amber-900/45 bg-black/45 text-amber-200/70 hover:border-amber-700/70'
                          }`}
                        >
                          {language === 'fr' ? opt.fr : opt.en}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Soundscape Preset (Acoustic Environment Dropdown) & Whisper Control */}
              <div className="p-3.5 bg-black/40 border border-amber-900/50 rounded-xl space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="soundscape-preset-select"
                    className="flex items-center gap-1.5 text-xs uppercase font-cinzel font-bold text-amber-300"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      {language === 'fr' ? 'Ambiance Sonore' : 'Atmospheric Soundscape'}
                    </span>
                  </label>
                  <span className="text-[10px] font-cinzel text-amber-400/70">
                    {language === 'fr' ? 'Boucles Audio Multi-Couches' : 'Layered Audio Loops'}
                  </span>
                </div>

                {(() => {
                  const activePreset =
                    SOUNDSCAPE_PRESETS.find((p) => p.id === selectedSoundscape) ||
                    SOUNDSCAPE_PRESETS[0];
                  const renderPresetIcon = (id: SoundscapePresetId) => {
                    if (id === 'brakebills_library') {
                      return <BookOpen className="w-4 h-4 text-amber-300" />;
                    }
                    if (id === 'neitherlands') {
                      return <Bell className="w-4 h-4 text-indigo-300" />;
                    }
                    if (id === 'physical_cottage') {
                      return <Wind className="w-4 h-4 text-orange-300" />;
                    }
                    if (id === 'festive_cheer') {
                      return <Gift className="w-4 h-4 text-rose-300" />;
                    }
                    return <Trees className="w-4 h-4 text-emerald-300" />;
                  };

                  return (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <select
                            id="soundscape-preset-select"
                            value={selectedSoundscape}
                            onChange={(e) => {
                              const nextId = e.target.value as SoundscapePresetId;
                              setSelectedSoundscape(nextId);
                              soundEngine.setSoundscapePreset(nextId, true);
                              onSelectSoundscapePreset?.(nextId);
                            }}
                            className="w-full appearance-none pl-3 pr-9 py-2.5 rounded-xl border border-amber-700/65 bg-[#120b08] text-xs sm:text-sm font-cinzel font-bold text-amber-100 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/60 transition-colors cursor-pointer"
                          >
                            {SOUNDSCAPE_PRESETS.map((preset) => (
                              <option
                                key={preset.id}
                                value={preset.id}
                                className="bg-[#120b08] text-amber-100"
                              >
                                {language === 'fr' ? preset.nameFr : preset.name} —{' '}
                                {language === 'fr' ? preset.cuesFr : preset.cues}
                              </option>
                            ))}
                          </select>
                          <ChevronRight className="w-4 h-4 text-amber-400/80 rotate-90 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>

                        <button
                          type="button"
                          onClick={() => soundEngine.setSoundscapePreset(selectedSoundscape, true)}
                          className="px-3 py-2.5 rounded-xl border border-amber-600/55 bg-amber-950/60 hover:bg-amber-900/70 text-amber-200 font-cinzel font-bold text-[11px] transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
                          title={
                            language === 'fr'
                              ? 'Écouter cette boucle sonore'
                              : 'Preview this soundscape loop'
                          }
                        >
                          <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                          <span className="hidden sm:inline">
                            {language === 'fr' ? 'Écouter' : 'Preview'}
                          </span>
                        </button>
                      </div>

                      <div className="p-2.5 rounded-xl border border-amber-900/45 bg-black/35 flex items-start gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 shadow-inner ${activePreset.badgeGlow}`}
                        >
                          {renderPresetIcon(activePreset.id)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-cinzel font-bold text-amber-100">
                            {language === 'fr' ? activePreset.nameFr : activePreset.name}
                          </div>
                          <div className="text-[10px] font-cinzel text-amber-300/90 mt-0.5">
                            {language === 'fr' ? activePreset.cuesFr : activePreset.cues}
                          </div>
                          <div className="text-[10px] text-amber-200/75 leading-tight mt-0.5">
                            {language === 'fr'
                              ? activePreset.descriptionFr
                              : activePreset.description}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Dedicated Whisper Control: Independent Volume & Pitch Sliders */}
                <div className="pt-3 mt-1 border-t border-amber-900/40 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-cinzel font-bold text-amber-100">
                        {language === 'fr' ? 'Contrôle des Murmures' : 'Whisper Control'}
                      </div>
                      <p className="text-[10px] text-amber-300/75 leading-tight mt-0.5">
                        {language === 'fr'
                          ? 'Ajustez indépendamment le volume et la hauteur des voix fantomatiques.'
                          : 'Fine-tune the volume and pitch of ghostly Brakebills whispers independently.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => soundEngine.previewWhisper()}
                      disabled={localWhisperVolume <= 0.01}
                      className="px-3 py-1 rounded-lg border border-purple-400/50 bg-purple-950/50 hover:bg-purple-900/60 disabled:opacity-45 text-purple-200 font-cinzel font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {language === 'fr' ? 'Tester' : 'Test Whisper'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-2.5 rounded-lg bg-black/50 border border-amber-900/40 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <label
                          htmlFor="whisper-volume-slider"
                          className="font-cinzel font-semibold text-amber-200"
                        >
                          {language === 'fr' ? 'Volume des Murmures' : 'Whisper Volume'}
                        </label>
                        <span className="font-mono-numbers font-bold text-purple-300">
                          {localWhisperVolume <= 0.01
                            ? language === 'fr'
                              ? 'Muet'
                              : 'Muted'
                            : `${Math.round(localWhisperVolume * 100)}%`}
                        </span>
                      </div>
                      <input
                        id="whisper-volume-slider"
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={localWhisperVolume}
                        onChange={(e) => {
                          const nextVol = Number(e.target.value);
                          setLocalWhisperVolume(nextVol);
                          soundEngine.setWhisperVolume(nextVol);
                          onChangeWhisperVolume?.(nextVol);
                        }}
                        className="w-full accent-purple-400 cursor-pointer"
                      />
                    </div>

                    <div className="p-2.5 rounded-lg bg-black/50 border border-amber-900/40 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <label
                          htmlFor="whisper-pitch-slider"
                          className="font-cinzel font-semibold text-amber-200"
                        >
                          {language === 'fr' ? 'Hauteur Spectrale' : 'Whisper Pitch'}
                        </label>
                        <span className="font-mono-numbers font-bold text-purple-300">
                          {localWhisperPitch.toFixed(2)}x ·{' '}
                          {localWhisperPitch < 0.85
                            ? language === 'fr'
                              ? 'Abyssal'
                              : 'Abyssal'
                            : localWhisperPitch > 1.15
                            ? language === 'fr'
                              ? 'Éthéré'
                              : 'Ethereal'
                            : 'Spectral'}
                        </span>
                      </div>
                      <input
                        id="whisper-pitch-slider"
                        type="range"
                        min={0.5}
                        max={1.5}
                        step={0.05}
                        value={localWhisperPitch}
                        onChange={(e) => {
                          const nextPitch = Number(e.target.value);
                          setLocalWhisperPitch(nextPitch);
                          soundEngine.setWhisperPitch(nextPitch);
                          onChangeWhisperPitch?.(nextPitch);
                        }}
                        className="w-full accent-purple-400 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Pinned Footer Navigation & Primary CTA */}
        <div className="resonance-modal-bar shrink-0 p-4 border-t border-amber-900/40 bg-[#140d09] flex flex-wrap items-center justify-between gap-2.5 transition-colors duration-700">
          <div className="flex items-center gap-2">
            {step !== 'mode' ? (
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2.5 rounded-xl border border-amber-700/60 bg-black/50 hover:bg-amber-950/50 text-amber-200 font-cinzel font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{language === 'fr' ? 'Retour' : 'Back'}</span>
              </button>
            ) : (
              onOpenTutorial && (
                <button
                  type="button"
                  onClick={onOpenTutorial}
                  className="px-4 py-2.5 rounded-xl border border-amber-500/40 bg-amber-950/50 hover:bg-amber-900/50 text-amber-300 font-cinzel font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
                >
                  <HelpCircle className="w-4 h-4 text-amber-400" />
                  <span>{language === 'fr' ? 'Tutoriel' : 'Tutorial'}</span>
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {step !== 'chamber' && step !== 'settings' ? (
              <button
                type="button"
                onClick={handleNext}
                className="resonance-cta px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-black font-cinzel font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-amber-600/25 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>
                  {step === 'mode' && mode === 'single_player'
                    ? language === 'fr'
                      ? 'Choisir l’Adversaire IA'
                      : 'Choose AI Difficulty'
                    : language === 'fr'
                    ? 'Chambre & Dos de Cartes'
                    : 'Chamber & Unlocks'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isClosing}
                onClick={handleAnimatedStart}
                className="resonance-cta px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-black font-cinzel font-black text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-amber-600/30 transition-all cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                {language === 'fr' ? 'Commencer le Duel' : 'Start Match'}
              </button>
            )}
          </div>
        </div>
      </div>

      {showAvatarModal && (
        <AvatarSelectModal
          selectedAvatarId={equippedAvatar.id}
          onSelectAvatar={handleChooseAvatar}
          onClose={() => setShowAvatarModal(false)}
        />
      )}
    </div>
  );
};
