export type MagicDiscipline = 'physical' | 'knowledge' | 'illusion' | 'enchantment' | 'natural';

export type SpecialJokerVariant = 'questing_beast' | 'ember_umber_scale';

export type EventEffectType =
  | 'ambient_surge'
  | 'ambient_drain'
  | 'threshold_shift_up'
  | 'threshold_shift_down'
  | 'arcane_oscillation';

export type EventCardKey =
  | 'wellspring_surge'
  | 'hollow_drain'
  | 'astral_convergence'
  | 'temporal_contraction'
  | 'ward_breach'
  | 'fillorian_solstice';

export type SpellChainComboId =
  | 'luminous_flood'
  | 'time_tide_alignment'
  | 'entropic_reversal'
  | 'tidal_albedo';

export interface SpellChainEntry {
  cardId: string;
  eventKey: EventCardKey;
  title: string;
  titleFr: string;
  actorId: 'p1' | 'p2';
  actorName: string;
}

export interface CardTransmutationRecord {
  id: string;
  previousValue: number;
  newValue: number;
  previousDiscipline?: MagicDiscipline;
  newDiscipline?: MagicDiscipline;
  actorName: string;
  round: number;
  timestamp: number;
  noteEn?: string;
  noteFr?: string;
}

export interface Card {
  id: string;
  discipline: MagicDiscipline;
  value: number; // 1 to 10 for standard cards, or 0 for special / event
  isJoker?: boolean;
  jokerType?: 'L' | 'W' | 'S'; // 'L' = Loss ("Beast's Moth"), 'W' = Win ("White Lady" / "Questing Beast"), 'S' = Special Scale
  jokerVariant?: SpecialJokerVariant;
  isEvent?: boolean;
  eventKey?: EventCardKey;
  eventType?: EventEffectType;
  eventTitle?: string;
  eventTitleFr?: string;
  eventSummary?: string;
  eventSummaryFr?: string;
  ambientDelta?: number;
  thresholdDelta?: number;
  eventTriggered?: boolean;
  isTransmuted?: boolean;
  originalValue?: number;
  transmutationHistory?: CardTransmutationRecord[];
  artStyle?: CardArtStyle;
  isSurgedPokerRule?: boolean; // Transformed into "The Rules of Poker"
  faceUp?: boolean;
}

export type WagerType = 'gold' | 'secret' | 'favor';

export interface Wager {
  type: WagerType;
  amount: number;
  description: string;
}

export type GameMode = 'single_player' | 'pass_and_play';
export type PushRuleset = 'brakebills' | 'original';

export type OriginalSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type OriginalDeckId =
  | 'brakebills_parlor'
  | 'obsidian_hedge'
  | 'clockwork_brass'
  | 'fillory_crown'
  | 'order_ledger'
  | 'niffin_prism'
  | 'olympian_marble'
  | 'solstice_velvet';

export interface OriginalCard {
  id: string;
  suit: OriginalSuit;
  rank: number; // 2..14 (11=J, 12=Q, 13=K, 14=A)
  rankLabel: string;
  color: 'red' | 'black';
  nudgedDelta?: number;
}

export type OriginalSpellType = 'nudge' | 'cloud_swap' | 'probability_lock' | 'burn_room';

export type BurnRoomWeather = 'snow' | 'lightning' | 'fire' | 'rain';

export type OriginalSpellAction =
  | { type: 'none' }
  | { type: 'nudge'; target: 'self' | 'opponent' }
  | {
      type: 'cloud_swap';
      previewCards: [OriginalCard, OriginalCard];
      giveSelfIndex: 0 | 1;
    }
  | { type: 'probability_lock' }
  | { type: 'burn_room'; weather?: BurnRoomWeather };

export interface PokerHandEval {
  category: number; // 0=none, 1=High Card .. 9=Straight Flush
  categoryName: string;
  categoryNameFr: string;
  tiebreakers: number[];
  score: number;
  cardCount: number;
}

export type AIDifficulty =
  | 'quentin'
  | 'eliot'
  | 'penny'
  | 'kady'
  | 'margo'
  | 'julia'
  | 'alice'
  | 'dean_fogg'
  | 'greek_gods';
export type AmbientMode = 'arcade' | 'unleashed';
export type OriginalAmbientDisplayMode = 'atmospheric' | 'exact';

export interface DeckJokerConfig {
  includeJokers: boolean;
  enableWhiteLady: boolean;
  enableQuestingBeast: boolean;
  enableEmberUmberScale: boolean;
  lossJokerCount: 0 | 1 | 2;
}

export interface CustomDeckLoadout {
  id: string;
  name: string;
  createdAt: number;
  jokerConfig: DeckJokerConfig;
  cardBackTheme?: CardBackId;
  arenaTheme?: ArenaId;
}

export type DeckRarityTier = 'standard' | 'arcane' | 'mythic' | 'eldritch';

export type CardArtStyle =
  | 'classical_oil'
  | 'filorian_mythic'
  | 'ancient_enochian'
  | 'beasts_grimoire'
  | 'minimalist_runic'
  | 'christmas_holiday';

export type CardBackId =
  | 'classic_brakebills'
  | 'white_lady'
  | 'beasts_void'
  | 'glowing_brakebills'
  | 'fillory'
  | 'library'
  | 'jane_chatwin'
  | 'niffin'
  | 'greek_gods'
  | 'ember_umber'
  | 'solstice_hearth';

export type ArenaId =
  | 'brakebills_mahogany'
  | 'welters_arena'
  | 'fillory_clearing'
  | 'dean_foggs_office'
  | 'neitherlands_plaza'
  | 'castle_whitespire'
  | 'order_library';

export type RoomResonancePaletteId =
  | 'volatile_violet'
  | 'deep_ember'
  | 'celestial_cobalt'
  | 'sylvan_emerald'
  | 'astral_indigo'
  | 'crimson_sovereign'
  | 'gilded_archive';

export type SoundscapePresetId =
  | 'brakebills_library'
  | 'neitherlands'
  | 'physical_cottage'
  | 'fillory_glade'
  | 'festive_cheer';

export type ArenaWeatherChoice =
  | 'auto'
  | 'snowing'
  | 'christmas'
  | 'library_dust'
  | 'fillory_rays'
  | 'neitherlands_rain'
  | 'candlelight';

export type TableMaterialTier =
  | 'mahogany'
  | 'weathered_walnut'
  | 'ash_driftwood'
  | 'charred_driftwood';

export type BattleScarVariant =
  | 'scorch_mark'
  | 'claw_scratches'
  | 'sigil_brand'
  | 'ember_slash';

export interface BattleScar {
  id: string;
  round: number;
  variant: BattleScarVariant;
  discipline: MagicDiscipline;
  xPct: number;
  yPct: number;
  rotationDeg: number;
  scale: number;
  intensity: number;
  seed: number;
  createdAt: number;
  causeEn?: string;
  causeFr?: string;
}

export type GamePhase =
  | 'SETUP'
  | 'ANTE'
  | 'ROUND_START'
  | 'PHASE_DRAW'       // Phase 1: Draw or Cut
  | 'PHASE_MANIPULATE' // Phase 2: Channel magic, Insight, Bluff/Stand
  | 'PHASE_REVEAL'     // Phase 3: Reveal cards & compare
  | 'ROUND_OVER'
  | 'MATCH_OVER';

export interface Avatar {
  id: string;
  name: string;
  title: string;
  titleFr?: string;
  avatarUrl: string;
  themeColor: string;
  disciplineTag: string;
  disciplineTagFr?: string;
  abilityName: string;
  abilityNameFr?: string;
  abilityDescription: string;
  abilityDescriptionFr?: string;
  quote?: string;
  quoteFr?: string;
}

export interface CombatantState {
  id: string;
  name: string;
  avatarId: string;
  isAI: boolean;
  magicLevel: number;
}

export type TurnState = 'player' | 'opponent' | 'resolving';

export interface PlayerState {
  id: string;
  name: string;
  avatarId?: string;
  isAI: boolean;
  difficulty?: AIDifficulty;
  hand: Card[];
  hasDrawn: boolean;
  hasCut: boolean;
  hasChanneled: boolean;
  hasAttemptedInsight: boolean;
  hasInsightOnOpponent?: boolean;
  isStanding: boolean;
  isBluffing: boolean;
  roundsWon: number;
  knownIntelAboutOpponent?: string[];
  lastInsightSuccess?: boolean;
  peekedBottomCard?: Card | null;
}

export interface DuelLogEntry {
  id: string;
  timestamp: string;
  round: number;
  sender: 'system' | 'player' | 'opponent';
  type: 'info' | 'magic' | 'surge' | 'insight' | 'draw' | 'win' | 'loss';
  message: string;
  details?: string;
}

export interface RoundResult {
  round: number;
  winnerId: string | 'tie';
  playerTotal: number;
  opponentTotal: number;
  targetThreshold: number;
  ambientEnd: number;
  summary: string;
  hadSurge: boolean;
  hadLossJoker: boolean;
}

export type MagicalEmoteId =
  | 'spark_burst'
  | 'chilling_frost'
  | 'arcane_wink'
  | 'sovereign_salute'
  | 'shadow_moth'
  | 'chronos_ripple';

export interface MagicalEmoteMeta {
  id: MagicalEmoteId;
  name: string;
  nameFr: string;
  tagline: string;
  taglineFr: string;
  accentHex: string;
  secondaryHex: string;
  glowRgba: string;
  hotkey?: 'F1' | 'F2' | 'F3' | 'F4';
  moodEn?: string;
  moodFr?: string;
}

export interface ActiveEmoteEvent {
  id: string;
  emoteId: MagicalEmoteId;
  sender: 'player' | 'opponent';
  timestamp: number;
}

export interface HarmonicResonanceEvent {
  id: string;
  emoteId: MagicalEmoteId;
  initiatorId: 'p1' | 'p2';
  responderId: 'p1' | 'p2';
  timestamp: number;
  resonanceSurgeGain?: number;
  resonanceSurgeRefreshed?: boolean;
}

export type HandSortMode = 'discipline' | 'value';
export type HandSortDirection = 'asc' | 'desc';

export type DiscardHistoryKind = 'burned' | 'transmuted' | 'discarded';

export interface DiscardHistoryEntry {
  id: string;
  card: Card;
  kind: DiscardHistoryKind;
  round: number;
  actorName: string;
  timestamp: number;
  previousValue?: number;
  newValue?: number;
}




