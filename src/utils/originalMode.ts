import {
  AIDifficulty,
  BurnRoomWeather,
  CardBackId,
  OriginalCard,
  OriginalDeckId,
  OriginalSpellAction,
  OriginalSuit,
  PokerHandEval,
} from '../types/game';

export interface OriginalDeckDefinition {
  id: OriginalDeckId;
  name: string;
  nameFr: string;
  subtitle: string;
  subtitleFr: string;
  description: string;
  descriptionFr: string;
  defaultBack: CardBackId;
  accentColor: string;
  requiredMilestoneIds: string[];
  requiresChristmasWeather?: boolean;
  unlockHint: string;
  unlockHintFr: string;
}

export const ORIGINAL_DECKS: OriginalDeckDefinition[] = [
  {
    id: 'brakebills_parlor',
    name: 'Brakebills Parlor 52',
    nameFr: 'Salon de Brakebills 52',
    subtitle: 'Classic Linen & Brass',
    subtitleFr: 'Lin Classique & Laiton',
    description: 'Ivory linen parchment stock with academy brass filigree and traditional pips.',
    descriptionFr: 'Parchemin ivoire tissé avec filigranes de laiton et enseignes classiques.',
    defaultBack: 'classic_brakebills',
    accentColor: '#f59e0b',
    requiredMilestoneIds: [],
    unlockHint: 'Unlocked by default',
    unlockHintFr: 'Débloqué par défaut',
  },
  {
    id: 'clockwork_brass',
    name: 'Chatwin Clockwork Deck',
    nameFr: 'Jeu Horloger Chatwin',
    subtitle: 'Temporal Gilt & Ruby',
    subtitleFr: 'Horloge Dorée & Rubis',
    description: 'Burnished bronze watchmaker plates steeped in temporal probability shimmer.',
    descriptionFr: 'Cartes de bronze horloger imprégnées d’éclat temporel.',
    defaultBack: 'jane_chatwin',
    accentColor: '#fbbf24',
    requiredMilestoneIds: ['wins_1', 'transmute_10'],
    unlockHint: 'Win 1 duel match (or 10 transmutations)',
    unlockHintFr: 'Gagner 1 duel complet (ou 10 transmutations)',
  },
  {
    id: 'obsidian_hedge',
    name: 'Hedge Underground Obsidian',
    nameFr: 'Obsidienne Souterraine',
    subtitle: 'Smoked Slate & Violet',
    subtitleFr: 'Ardoise Fumée & Violet',
    description: 'Matte obsidian card faces with luminous amber and crimson-rose indices.',
    descriptionFr: 'Faces en obsidienne mate avec enseignes lumineuses ambre et cramoisi.',
    defaultBack: 'beasts_void',
    accentColor: '#c084fc',
    requiredMilestoneIds: ['rank_first_year', 'kady_1'],
    unlockHint: 'Reach First-Year Initiate (250 XP) or beat Kady',
    unlockHintFr: 'Atteindre Initié 1ère Année (250 XP) ou battre Kady',
  },
  {
    id: 'fillory_crown',
    name: 'Fillory Royal Court',
    nameFr: 'Cour Royale de Fillory',
    subtitle: 'Emerald & Gilt Stag',
    subtitleFr: 'Émeraude & Cerf Doré',
    description: 'Forest-sage vellum stock inlaid with High King emerald leaf and golden trim.',
    descriptionFr: 'Vélin sauge et émeraude orné d’or royal des Hauts Rois de Fillory.',
    defaultBack: 'fillory',
    accentColor: '#34d399',
    requiredMilestoneIds: ['rank_physical_kid'],
    unlockHint: 'Reach Physical Kid rank (650 XP)',
    unlockHintFr: 'Atteindre le rang Physical Kid (650 XP)',
  },
  {
    id: 'order_ledger',
    name: 'Order Library Folio',
    nameFr: 'Folio de la Bibliothèque',
    subtitle: 'Archival Vellum & Ink',
    subtitleFr: 'Vélin d’Archive & Encre',
    description: 'Double-ruled archival manuscript plates cataloged by the Neitherlands Library.',
    descriptionFr: 'Fiches manuscrites à double bordure de l’Ordre du Neitherlands.',
    defaultBack: 'library',
    accentColor: '#eab308',
    requiredMilestoneIds: ['wins_3', 'rank_librarian'],
    unlockHint: 'Win 3 duel matches (or Librarian rank)',
    unlockHintFr: 'Gagner 3 duels complets (ou rang Bibliothécaire)',
  },
  {
    id: 'niffin_prism',
    name: 'Niffin Ethereal 52',
    nameFr: 'Niffin Éthéré 52',
    subtitle: 'Pure Arcana & Midnight Fire',
    subtitleFr: 'Arcane Pure & Feu Nocturne',
    description: 'Midnight crystal plates laced with crackling cyan-white Niffin energy.',
    descriptionFr: 'Plaques de minuit traversées d’énergie Niffin bleu-blanc crépitante.',
    defaultBack: 'niffin',
    accentColor: '#38bdf8',
    requiredMilestoneIds: ['alice_1', 'rank_battle_magician'],
    unlockHint: 'Beat Alice Quinn (or 4,800 XP Battle Magician)',
    unlockHintFr: 'Battre Alice Quinn (ou Mage de Combat 4 800 XP)',
  },
  {
    id: 'olympian_marble',
    name: 'Olympian Marble 52',
    nameFr: 'Marbre Olympien 52',
    subtitle: 'Alabaster & Divine Gold',
    subtitleFr: 'Albâtre & Or Divin',
    description: 'Carved ivory alabaster faces rimmed in sacred Old God laurels.',
    descriptionFr: 'Faces d’albâtre sculpté serties de lauriers d’or divins.',
    defaultBack: 'greek_gods',
    accentColor: '#fde047',
    requiredMilestoneIds: ['wins_10', 'dean_fogg_1'],
    unlockHint: 'Win 10 duel matches (or beat Dean Fogg)',
    unlockHintFr: 'Gagner 10 duels complets (ou battre Doyen Fogg)',
  },
  {
    id: 'solstice_velvet',
    name: 'Solstice Velvet 52',
    nameFr: 'Velours du Solstice 52',
    subtitle: 'Winter Hearth & Crimson',
    subtitleFr: 'Foyer d’Hiver & Pourpre',
    description: 'Holiday crimson-cream foil plates shimmering with Fillorian solstice starlight.',
    descriptionFr: 'Cartes de fête pourpre et or scintillant sous l’étoile du Solstice.',
    defaultBack: 'solstice_hearth',
    accentColor: '#fb7185',
    requiredMilestoneIds: [],
    requiresChristmasWeather: true,
    unlockHint: 'Activate Christmas weather to unlock',
    unlockHintFr: 'Activer la météo Noël pour débloquer',
  },
];

const ORIGINAL_DECK_STORAGE_KEY = 'brakebills_original_deck_id';

export function getOriginalDeckById(deckId?: OriginalDeckId | null): OriginalDeckDefinition {
  return ORIGINAL_DECKS.find((d) => d.id === deckId) || ORIGINAL_DECKS[0];
}

export function isOriginalDeckUnlocked(
  deckId: OriginalDeckId,
  unlockedMilestoneIds: string[] = [],
  isChristmasWeatherActive: boolean = false
): boolean {
  const deck = ORIGINAL_DECKS.find((d) => d.id === deckId);
  if (!deck) return true;
  if (deck.requiresChristmasWeather) {
    return isChristmasWeatherActive;
  }
  if (!deck.requiredMilestoneIds || deck.requiredMilestoneIds.length === 0) {
    return true;
  }
  return deck.requiredMilestoneIds.some((mId) => unlockedMilestoneIds.includes(mId));
}

export function loadSelectedOriginalDeck(
  unlockedMilestoneIds?: string[],
  isChristmasWeatherActive?: boolean
): OriginalDeckId {
  try {
    const raw = localStorage.getItem(ORIGINAL_DECK_STORAGE_KEY) as OriginalDeckId | null;
    if (raw && ORIGINAL_DECKS.some((d) => d.id === raw)) {
      if (unlockedMilestoneIds) {
        const christmas =
          typeof isChristmasWeatherActive === 'boolean'
            ? isChristmasWeatherActive
            : localStorage.getItem('brakebills_arena_weather_enabled') !== 'false' &&
              localStorage.getItem('brakebills_weather_choice') === 'christmas';
        if (!isOriginalDeckUnlocked(raw, unlockedMilestoneIds, christmas)) {
          return 'brakebills_parlor';
        }
      }
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'brakebills_parlor';
}

export function saveSelectedOriginalDeck(deckId: OriginalDeckId): void {
  try {
    localStorage.setItem(ORIGINAL_DECK_STORAGE_KEY, deckId);
  } catch {
    // Ignore storage write errors
  }
}

export const ORIGINAL_MAX_MANA = 20;
export const ORIGINAL_UNLEASHED_MANA_MIN = 8;
export const ORIGINAL_UNLEASHED_MANA_MAX = 60;
export const ORIGINAL_ARCADE_MANA_MIN = 6;
export const ORIGINAL_ARCADE_MANA_MAX = 20;
export const ORIGINAL_ARCADE_DEFAULT_MANA = 10;
export const ORIGINAL_SENSE_COST = 1;
export const ORIGINAL_CHAOS_STEP = 15;

export interface OriginalAmbientTierMeta {
  tier: 'strong' | 'fine' | 'weak' | 'dissipated';
  labelEn: string;
  labelFr: string;
  percentage: number;
  pct: number;
  colorClass: string;
  barGradient: string;
  weakCeiling: number;
  fineFloor: number;
  fineCeiling: number;
}

export function getOriginalAmbientTierMeta(
  mana: number,
  maxMana: number
): OriginalAmbientTierMeta {
  const safeMax = Math.max(1, maxMana);
  const percentage = Math.max(0, Math.min(100, (mana / safeMax) * 100));
  const pct = Math.round(percentage);
  const weakCeiling = Math.max(1, Math.floor(safeMax * 0.4) - 1);
  const fineFloor = Math.floor(safeMax * 0.4);
  const fineCeiling = Math.max(fineFloor, Math.floor(safeMax * 0.6) - 1);

  if (mana <= 0 || percentage <= 0) {
    return {
      tier: 'dissipated',
      labelEn: 'Dissipated',
      labelFr: 'Dissipée',
      percentage: 0,
      pct: 0,
      colorClass: 'text-rose-300',
      barGradient: 'from-rose-700 via-rose-500 to-amber-500',
      weakCeiling,
      fineFloor,
      fineCeiling,
    };
  }
  if (percentage < 40) {
    return {
      tier: 'weak',
      labelEn: 'Weak',
      labelFr: 'Faible',
      percentage,
      pct,
      colorClass: 'text-amber-300',
      barGradient: 'from-rose-600 via-orange-500 to-amber-400',
      weakCeiling,
      fineFloor,
      fineCeiling,
    };
  }
  if (percentage < 60) {
    return {
      tier: 'fine',
      labelEn: 'Fine',
      labelFr: 'Stable',
      percentage,
      pct,
      colorClass: 'text-sky-300',
      barGradient: 'from-amber-500 via-sky-400 to-cyan-300',
      weakCeiling,
      fineFloor,
      fineCeiling,
    };
  }
  return {
    tier: 'strong',
    labelEn: 'Strong',
    labelFr: 'Forte',
    percentage,
    pct,
    colorClass: 'text-emerald-300',
    barGradient: 'from-sky-500 via-emerald-400 to-amber-300',
    weakCeiling,
    fineFloor,
    fineCeiling,
  };
}

export const ORIGINAL_SPELL_COSTS = {
  nudge: 2,
  cloud_swap: 3,
  probability_lock: 4,
  burn_room_min: 5,
} as const;

export const BURN_ROOM_WEATHER_OPTIONS: Array<{
  id: BurnRoomWeather;
  name: string;
  nameFr: string;
  subtitle: string;
  subtitleFr: string;
}> = [
  {
    id: 'snow',
    name: 'Snow',
    nameFr: 'Neige',
    subtitle: 'Drifting frost crystals & chill glow',
    subtitleFr: 'Cristaux de givre & brume glaciale',
  },
  {
    id: 'lightning',
    name: 'Lightning',
    nameFr: 'Foudre',
    subtitle: 'Forked storm arcs & thunder flashes',
    subtitleFr: 'Arcs d’orage & éclairs fulgurants',
  },
  {
    id: 'fire',
    name: 'Fire',
    nameFr: 'Feu',
    subtitle: 'Rising embers & scorched heat haze',
    subtitleFr: 'Braises ardentes & voile de chaleur',
  },
  {
    id: 'rain',
    name: 'Rain',
    nameFr: 'Pluie',
    subtitle: 'Torrential downpour & table ripples',
    subtitleFr: 'Pluie battante & ondes sur la table',
  },
];

export function getBurnWeatherLabel(weather: BurnRoomWeather, isFr: boolean): string {
  const found = BURN_ROOM_WEATHER_OPTIONS.find((opt) => opt.id === weather);
  if (!found) return weather;
  return isFr ? found.nameFr : found.name;
}

export const ORIGINAL_TOURNAMENT_ROSTER: Array<{
  stage: 1 | 2 | 3;
  difficulty: AIDifficulty;
  name: string;
  titleEn: string;
  titleFr: string;
}> = [
  {
    stage: 1,
    difficulty: 'eliot',
    name: 'Eliot Waugh',
    titleEn: 'Quarterfinals · Physical Cottage Parlor',
    titleFr: 'Quart de Finale · Salon du Cottage',
  },
  {
    stage: 2,
    difficulty: 'julia',
    name: 'Julia Wicker',
    titleEn: 'Semifinals · Hedge Underground Table',
    titleFr: 'Demi-Finale · Table Souterraine',
  },
  {
    stage: 3,
    difficulty: 'dean_fogg',
    name: 'Dean Fogg',
    titleEn: 'Grand Finale · Dean’s Private Sanctuary',
    titleFr: 'Grande Finale · Sanctuaire du Doyen',
  },
];

const SUITS: OriginalSuit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export function formatOriginalRankLabel(rank: number): string {
  if (rank === 14) return 'A';
  if (rank === 13) return 'K';
  if (rank === 12) return 'Q';
  if (rank === 11) return 'J';
  return String(rank);
}

export function clampOriginalRank(rank: number): number {
  return Math.max(2, Math.min(14, Math.round(rank)));
}

export function getSuitSymbol(suit: OriginalSuit): string {
  switch (suit) {
    case 'spades':
      return '♠';
    case 'hearts':
      return '♥';
    case 'diamonds':
      return '♦';
    case 'clubs':
      return '♣';
  }
}

export function createStandard52Deck(): OriginalCard[] {
  const deck: OriginalCard[] = [];
  let seq = 0;
  for (const suit of SUITS) {
    const color: 'red' | 'black' = suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
    for (let rank = 2; rank <= 14; rank += 1) {
      seq += 1;
      deck.push({
        id: `orig_${suit}_${rank}_${seq}_${Math.random().toString(36).slice(2, 6)}`,
        suit,
        rank,
        rankLabel: formatOriginalRankLabel(rank),
        color,
      });
    }
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function findStraightHigh(uniqueDescRanks: number[]): number | null {
  if (uniqueDescRanks.length < 5) return null;
  for (let i = 0; i <= uniqueDescRanks.length - 5; i += 1) {
    const top = uniqueDescRanks[i];
    if (
      uniqueDescRanks[i + 1] === top - 1 &&
      uniqueDescRanks[i + 2] === top - 2 &&
      uniqueDescRanks[i + 3] === top - 3 &&
      uniqueDescRanks[i + 4] === top - 4
    ) {
      return top;
    }
  }
  // Ace-low wheel (A-2-3-4-5 -> 5 high)
  if (
    uniqueDescRanks.includes(14) &&
    uniqueDescRanks.includes(5) &&
    uniqueDescRanks.includes(4) &&
    uniqueDescRanks.includes(3) &&
    uniqueDescRanks.includes(2)
  ) {
    return 5;
  }
  return null;
}

function encodePokerScore(category: number, tiebreakers: number[]): number {
  let score = category * 1_000_000_000;
  const padded = [
    tiebreakers[0] ?? 0,
    tiebreakers[1] ?? 0,
    tiebreakers[2] ?? 0,
    tiebreakers[3] ?? 0,
    tiebreakers[4] ?? 0,
  ];
  score +=
    padded[0] * 1_000_000 +
    padded[1] * 40_000 +
    padded[2] * 1_600 +
    padded[3] * 60 +
    padded[4];
  return score;
}

/**
 * Evaluates 0..5 standard cards into a poker hand ranking.
 * Works seamlessly both for full 5-card Poker Surge and partial (0..5 sunken cards) Hat Toss hands.
 */
export function evaluatePokerHand(cards: OriginalCard[]): PokerHandEval {
  if (cards.length === 0) {
    return {
      category: 0,
      categoryName: 'No Cards Sunk',
      categoryNameFr: 'Aucune Carte Réussie',
      tiebreakers: [],
      score: 0,
      cardCount: 0,
    };
  }

  const ranksDesc = cards.map((c) => c.rank).sort((a, b) => b - a);
  const countMap = new Map<number, number>();
  const suitMap = new Map<OriginalSuit, number>();

  for (const card of cards) {
    countMap.set(card.rank, (countMap.get(card.rank) || 0) + 1);
    suitMap.set(card.suit, (suitMap.get(card.suit) || 0) + 1);
  }

  const groups = Array.from(countMap.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return b[0] - a[0];
  });

  const uniqueDesc = Array.from(new Set(ranksDesc)).sort((a, b) => b - a);
  const isFiveCardFlush = cards.length === 5 && Array.from(suitMap.values()).some((cnt) => cnt === 5);
  const straightHigh = cards.length === 5 ? findStraightHigh(uniqueDesc) : null;

  if (isFiveCardFlush && straightHigh !== null) {
    const isRoyal = straightHigh === 14;
    return {
      category: 9,
      categoryName: isRoyal ? 'Royal Flush' : `Straight Flush (${formatOriginalRankLabel(straightHigh)} High)`,
      categoryNameFr: isRoyal ? 'Quinte Flush Royale' : `Quinte Flush (Hauteur ${formatOriginalRankLabel(straightHigh)})`,
      tiebreakers: [straightHigh],
      score: encodePokerScore(9, [straightHigh]),
      cardCount: cards.length,
    };
  }

  if (groups[0][1] === 4) {
    const quad = groups[0][0];
    const kicker = groups.find((g) => g[0] !== quad)?.[0] ?? 0;
    return {
      category: 8,
      categoryName: `Four of a Kind (${formatOriginalRankLabel(quad)}s)`,
      categoryNameFr: `Carré (${formatOriginalRankLabel(quad)})`,
      tiebreakers: [quad, kicker],
      score: encodePokerScore(8, [quad, kicker]),
      cardCount: cards.length,
    };
  }

  if (groups[0][1] === 3 && groups[1]?.[1] >= 2) {
    const trip = groups[0][0];
    const pair = groups[1][0];
    return {
      category: 7,
      categoryName: `Full House (${formatOriginalRankLabel(trip)}s over ${formatOriginalRankLabel(pair)}s)`,
      categoryNameFr: `Full (${formatOriginalRankLabel(trip)} par ${formatOriginalRankLabel(pair)})`,
      tiebreakers: [trip, pair],
      score: encodePokerScore(7, [trip, pair]),
      cardCount: cards.length,
    };
  }

  if (isFiveCardFlush) {
    return {
      category: 6,
      categoryName: `Flush (${formatOriginalRankLabel(ranksDesc[0])} High)`,
      categoryNameFr: `Couleur (Hauteur ${formatOriginalRankLabel(ranksDesc[0])})`,
      tiebreakers: ranksDesc,
      score: encodePokerScore(6, ranksDesc),
      cardCount: cards.length,
    };
  }

  if (straightHigh !== null) {
    return {
      category: 5,
      categoryName: `Straight (${formatOriginalRankLabel(straightHigh)} High)`,
      categoryNameFr: `Suite (Hauteur ${formatOriginalRankLabel(straightHigh)})`,
      tiebreakers: [straightHigh],
      score: encodePokerScore(5, [straightHigh]),
      cardCount: cards.length,
    };
  }

  if (groups[0][1] === 3) {
    const trip = groups[0][0];
    const kickers = ranksDesc.filter((r) => r !== trip);
    const tb = [trip, ...kickers];
    return {
      category: 4,
      categoryName: `Three of a Kind (${formatOriginalRankLabel(trip)}s)`,
      categoryNameFr: `Brelan (${formatOriginalRankLabel(trip)})`,
      tiebreakers: tb,
      score: encodePokerScore(4, tb),
      cardCount: cards.length,
    };
  }

  if (groups[0][1] === 2 && groups[1]?.[1] === 2) {
    const highPair = Math.max(groups[0][0], groups[1][0]);
    const lowPair = Math.min(groups[0][0], groups[1][0]);
    const kicker = groups.find((g) => g[0] !== highPair && g[0] !== lowPair)?.[0] ?? 0;
    const tb = [highPair, lowPair, kicker];
    return {
      category: 3,
      categoryName: `Two Pair (${formatOriginalRankLabel(highPair)}s & ${formatOriginalRankLabel(lowPair)}s)`,
      categoryNameFr: `Deux Paires (${formatOriginalRankLabel(highPair)} & ${formatOriginalRankLabel(lowPair)})`,
      tiebreakers: tb,
      score: encodePokerScore(3, tb),
      cardCount: cards.length,
    };
  }

  if (groups[0][1] === 2) {
    const pair = groups[0][0];
    const kickers = ranksDesc.filter((r) => r !== pair);
    const tb = [pair, ...kickers];
    return {
      category: 2,
      categoryName: `Pair of ${formatOriginalRankLabel(pair)}s`,
      categoryNameFr: `Paire de ${formatOriginalRankLabel(pair)}`,
      tiebreakers: tb,
      score: encodePokerScore(2, tb),
      cardCount: cards.length,
    };
  }

  return {
    category: 1,
    categoryName: `High Card (${formatOriginalRankLabel(ranksDesc[0])})`,
    categoryNameFr: `Carte Haute (${formatOriginalRankLabel(ranksDesc[0])})`,
    tiebreakers: ranksDesc,
    score: encodePokerScore(1, ranksDesc),
    cardCount: cards.length,
  };
}

export function comparePokerHands(a: PokerHandEval, b: PokerHandEval): -1 | 0 | 1 {
  if (a.category !== b.category) {
    return a.category > b.category ? 1 : -1;
  }
  const len = Math.max(a.tiebreakers.length, b.tiebreakers.length);
  for (let i = 0; i < len; i += 1) {
    const av = a.tiebreakers[i] ?? 0;
    const bv = b.tiebreakers[i] ?? 0;
    if (av !== bv) return av > bv ? 1 : -1;
  }
  return 0;
}

export interface ResolveManipulationInput {
  p1Card: OriginalCard;
  p2Card: OriginalCard;
  p1Action: OriginalSpellAction;
  p2Action: OriginalSpellAction;
  mana: number;
  chaos: number;
  shoe: OriginalCard[];
  p1Name: string;
  p2Name: string;
}

export interface ResolveManipulationOutput {
  p1Card: OriginalCard;
  p2Card: OriginalCard;
  mana: number;
  chaos: number;
  shoe: OriginalCard[];
  p1LockedByOpponent: boolean;
  p2LockedByOpponent: boolean;
  burnedRoomBy: 'p1' | 'p2' | null;
  burnWeather: BurnRoomWeather | null;
  backlashBy: 'p1' | 'p2' | null;
  events: Array<{ en: string; fr: string }>;
}

function getActionCost(action: OriginalSpellAction, availableMana: number): number {
  switch (action.type) {
    case 'nudge':
      return ORIGINAL_SPELL_COSTS.nudge;
    case 'cloud_swap':
      return ORIGINAL_SPELL_COSTS.cloud_swap;
    case 'probability_lock':
      return ORIGINAL_SPELL_COSTS.probability_lock;
    case 'burn_room':
      return availableMana >= ORIGINAL_SPELL_COSTS.burn_room_min ? availableMana : 0;
    default:
      return 0;
  }
}

/**
 * Resolves Original Mode spells before Reveal in strict priority order:
 * 1. Probability Lock -> 2. Cloud Swap -> 3. Nudge (+ Burn the Room & +15% Chaos / 100% Backlash)
 */
export function resolveOriginalManipulation(
  input: ResolveManipulationInput
): ResolveManipulationOutput {
  let mana = input.mana;
  let chaos = input.chaos;
  let shoe = [...input.shoe];
  let p1Card: OriginalCard = { ...input.p1Card };
  let p2Card: OriginalCard = { ...input.p2Card };
  const events: Array<{ en: string; fr: string }> = [];

  let p1Accepted = false;
  let p2Accepted = false;
  let backlashBy: 'p1' | 'p2' | null = null;
  let burnedRoomBy: 'p1' | 'p2' | null = null;
  let burnWeather: BurnRoomWeather | null = null;

  // Deduct shared mana & increment Chaos (+15% per spell cast)
  const applyCastCost = (actor: 'p1' | 'p2', actorName: string, action: OriginalSpellAction): boolean => {
    if (action.type === 'none') return false;
    const cost = getActionCost(action, mana);
    if (cost <= 0 || mana < cost) return false;
    if (action.type === 'burn_room' && mana < ORIGINAL_SPELL_COSTS.burn_room_min) return false;

    mana = Math.max(0, mana - cost);
    chaos = Math.min(100, chaos + ORIGINAL_CHAOS_STEP);

    if (chaos >= 100 && backlashBy === null) {
      backlashBy = actor;
      events.push({
        en: `100% CHAOS BACKLASH! ${actorName}'s spell fractured reality — ${actorName} loses the hand and forfeits 2 won tricks!`,
        fr: `RETOUR DE CHAOS 100% ! Le sort de ${actorName} brise la réalité — ${actorName} perd la main et 2 levées !`,
      });
    }
    return true;
  };

  p1Accepted = applyCastCost('p1', input.p1Name, input.p1Action);
  p2Accepted = applyCastCost('p2', input.p2Name, input.p2Action);

  // Capture any Burn the Room weather immediately so even a 100% Chaos Backlash still unleashes the chosen weather
  if (p1Accepted && input.p1Action.type === 'burn_room') {
    burnWeather = input.p1Action.weather ?? null;
  } else if (p2Accepted && input.p2Action.type === 'burn_room') {
    burnWeather = input.p2Action.weather ?? null;
  }

  // If Backlash triggered on either caster, skip normal spell buffs (chaos rules immediately settle the hand)
  if (backlashBy !== null) {
    if (burnWeather) {
      events.push({
        en: `Despite the Chaos Backlash, burning the room unleashed ${getBurnWeatherLabel(burnWeather, false)} weather across the table!`,
        fr: `Malgré le Retour de Chaos, brûler la salle déchaîne la météo ${getBurnWeatherLabel(burnWeather, true)} sur la table !`,
      });
    }
    return {
      p1Card,
      p2Card,
      mana,
      chaos,
      shoe,
      p1LockedByOpponent: false,
      p2LockedByOpponent: false,
      burnedRoomBy: null,
      burnWeather,
      backlashBy,
      events,
    };
  }

  // PRIORITY 1: PROBABILITY LOCK
  const p1CastLock = p1Accepted && input.p1Action.type === 'probability_lock';
  const p2CastLock = p2Accepted && input.p2Action.type === 'probability_lock';

  const p1LockedByOpponent = p2CastLock && p1Accepted && input.p1Action.type !== 'burn_room';
  const p2LockedByOpponent = p1CastLock && p2Accepted && input.p2Action.type !== 'burn_room';

  if (p1CastLock) {
    events.push({
      en: `${input.p1Name} cast Probability Lock (4 Mana) — cancelling opponent probability spells so cards resolve naturally.`,
      fr: `${input.p1Name} lance Verrou Probabiliste (4 Mana) — annule les sorts adverses pour une résolution naturelle.`,
    });
  }
  if (p2CastLock) {
    events.push({
      en: `${input.p2Name} cast Probability Lock (4 Mana) — cancelling opponent probability spells so cards resolve naturally.`,
      fr: `${input.p2Name} lance Verrou Probabiliste (4 Mana) — annule les sorts adverses pour une résolution naturelle.`,
    });
  }

  // Burn the Room check (5+ Mana, empties room mana, force-wins hand, and optionally unleashes lingering weather)
  if (p1Accepted && input.p1Action.type === 'burn_room') {
    burnedRoomBy = 'p1';
    burnWeather = input.p1Action.weather ?? null;
    const weatherEn = burnWeather ? ` & unleashed ${getBurnWeatherLabel(burnWeather, false)} weather` : '';
    const weatherFr = burnWeather ? ` & déchaîne la météo ${getBurnWeatherLabel(burnWeather, true)}` : '';
    events.push({
      en: `${input.p1Name} cast Burn the Room — spent all remaining Mana${weatherEn} to force-win the hand and enforce an Honest Game!`,
      fr: `${input.p1Name} lance Brûler la Salle — dépense tout le Mana restant${weatherFr} pour forcer la victoire et imposer un Jeu Honnête !`,
    });
  } else if (p2Accepted && input.p2Action.type === 'burn_room') {
    burnedRoomBy = 'p2';
    burnWeather = input.p2Action.weather ?? null;
    const weatherEn = burnWeather ? ` & unleashed ${getBurnWeatherLabel(burnWeather, false)} weather` : '';
    const weatherFr = burnWeather ? ` & déchaîne la météo ${getBurnWeatherLabel(burnWeather, true)}` : '';
    events.push({
      en: `${input.p2Name} cast Burn the Room — spent all remaining Mana${weatherEn} to force-win the hand and enforce an Honest Game!`,
      fr: `${input.p2Name} lance Brûler la Salle — dépense tout le Mana restant${weatherFr} pour forcer la victoire et imposer un Jeu Honnête !`,
    });
  }

  // PRIORITY 2: CLOUD SWAP (unless cancelled by Probability Lock)
  const runCloudSwap = (
    actor: 'p1' | 'p2',
    actorName: string,
    action: Extract<OriginalSpellAction, { type: 'cloud_swap' }>
  ) => {
    const [cardA, cardB] = action.previewCards;
    // Remove those preview cards from the top of the shoe if still present
    const removeIds = new Set([cardA.id, cardB.id]);
    shoe = shoe.filter((c) => !removeIds.has(c.id));

    const selfChosen = action.giveSelfIndex === 0 ? cardA : cardB;
    const oppChosen = action.giveSelfIndex === 0 ? cardB : cardA;
    if (actor === 'p1') {
      p1Card = { ...selfChosen };
      p2Card = { ...oppChosen };
    } else {
      p2Card = { ...selfChosen };
      p1Card = { ...oppChosen };
    }
    events.push({
      en: `${actorName} cast Cloud Swap (3 Mana) — secretly reassigned the next 2 cards from the shoe.`,
      fr: `${actorName} lance Échange de Nuée (3 Mana) — réassigne secrètement les 2 prochaines cartes du sabot.`,
    });
  };

  if (p1Accepted && input.p1Action.type === 'cloud_swap' && !p1LockedByOpponent) {
    runCloudSwap('p1', input.p1Name, input.p1Action);
  } else if (p1Accepted && input.p1Action.type === 'cloud_swap' && p1LockedByOpponent) {
    events.push({
      en: `${input.p1Name}'s Cloud Swap was cancelled by Probability Lock!`,
      fr: `L’Échange de Nuée de ${input.p1Name} a été annulé par le Verrou Probabiliste !`,
    });
  }

  if (p2Accepted && input.p2Action.type === 'cloud_swap' && !p2LockedByOpponent) {
    runCloudSwap('p2', input.p2Name, input.p2Action);
  } else if (p2Accepted && input.p2Action.type === 'cloud_swap' && p2LockedByOpponent) {
    events.push({
      en: `${input.p2Name}'s Cloud Swap was cancelled by Probability Lock!`,
      fr: `L’Échange de Nuée de ${input.p2Name} a été annulé par le Verrou Probabiliste !`,
    });
  }

  // PRIORITY 3: NUDGE (applied after Cloud Swap, unless cancelled by Probability Lock)
  const runNudge = (
    actor: 'p1' | 'p2',
    actorName: string,
    target: 'self' | 'opponent'
  ) => {
    const hittingP1 = (actor === 'p1' && target === 'self') || (actor === 'p2' && target === 'opponent');
    const delta = target === 'self' ? 2 : -2;
    if (hittingP1) {
      const nextRank = clampOriginalRank(p1Card.rank + delta);
      const actualDelta = nextRank - p1Card.rank;
      p1Card = {
        ...p1Card,
        rank: nextRank,
        rankLabel: formatOriginalRankLabel(nextRank),
        nudgedDelta: (p1Card.nudgedDelta || 0) + actualDelta,
      };
    } else {
      const nextRank = clampOriginalRank(p2Card.rank + delta);
      const actualDelta = nextRank - p2Card.rank;
      p2Card = {
        ...p2Card,
        rank: nextRank,
        rankLabel: formatOriginalRankLabel(nextRank),
        nudgedDelta: (p2Card.nudgedDelta || 0) + actualDelta,
      };
    }
    events.push({
      en: `${actorName} cast Nudge (2 Mana) on ${target === 'self' ? 'own card (+2 max Ace)' : "opponent's card (-2 min 2)"}.`,
      fr: `${actorName} lance Impulsion (2 Mana) sur ${target === 'self' ? 'sa carte (+2 max As)' : 'la carte adverse (-2 min 2)'}.`,
    });
  };

  if (p1Accepted && input.p1Action.type === 'nudge' && !p1LockedByOpponent) {
    runNudge('p1', input.p1Name, input.p1Action.target);
  } else if (p1Accepted && input.p1Action.type === 'nudge' && p1LockedByOpponent) {
    events.push({
      en: `${input.p1Name}'s Nudge was cancelled by Probability Lock!`,
      fr: `L’Impulsion de ${input.p1Name} a été annulée par le Verrou Probabiliste !`,
    });
  }

  if (p2Accepted && input.p2Action.type === 'nudge' && !p2LockedByOpponent) {
    runNudge('p2', input.p2Name, input.p2Action.target);
  } else if (p2Accepted && input.p2Action.type === 'nudge' && p2LockedByOpponent) {
    events.push({
      en: `${input.p2Name}'s Nudge was cancelled by Probability Lock!`,
      fr: `L’Impulsion de ${input.p2Name} a été annulé par le Verrou Probabiliste !`,
    });
  }

  return {
    p1Card,
    p2Card,
    mana,
    chaos,
    shoe,
    p1LockedByOpponent,
    p2LockedByOpponent,
    burnedRoomBy,
    burnWeather,
    backlashBy: null,
    events,
  };
}

/**
 * AI tactical spell selector for Original Mode based on difficulty, shared mana, and Chaos %
 */
export function decideOriginalAIAction(params: {
  aiCard: OriginalCard;
  manaRemaining: number;
  chaosPercent: number;
  shoe: OriginalCard[];
  p1HasCastSpell: boolean;
  aiTricks: number;
  p1Tricks: number;
  difficulty: AIDifficulty;
}): OriginalSpellAction {
  const { aiCard, manaRemaining, chaosPercent, shoe, p1HasCastSpell, aiTricks, p1Tricks, difficulty } =
    params;

  if (manaRemaining <= 0) return { type: 'none' };

  // Avoid self-inflicting 100% Chaos Backlash unless desperate/reckless novice
  const wouldHitBacklash = chaosPercent + ORIGINAL_CHAOS_STEP >= 100;
  const isInverted = chaosPercent >= 80;
  const smartRating =
    difficulty === 'greek_gods' || difficulty === 'dean_fogg' || difficulty === 'alice'
      ? 0.92
      : difficulty === 'julia' || difficulty === 'margo' || difficulty === 'kady'
      ? 0.72
      : 0.45;

  if (wouldHitBacklash && Math.random() < smartRating) {
    return { type: 'none' };
  }

  const cardStrength = isInverted ? 16 - aiCard.rank : aiCard.rank;

  // Consider Burn the Room late or when trailing with strong mana pool (5..8 mana left)
  if (
    manaRemaining >= ORIGINAL_SPELL_COSTS.burn_room_min &&
    manaRemaining <= 8 &&
    aiTricks <= p1Tricks &&
    shoe.length <= 12 &&
    Math.random() < smartRating * 0.55
  ) {
    const weathers: BurnRoomWeather[] = ['fire', 'lightning', 'snow', 'rain'];
    const pickedWeather = weathers[Math.floor(Math.random() * weathers.length)];
    return { type: 'burn_room', weather: pickedWeather };
  }

  // Consider Probability Lock if opponent cast a spell and mana >= 4
  if (p1HasCastSpell && manaRemaining >= ORIGINAL_SPELL_COSTS.probability_lock) {
    if (cardStrength >= 10 && Math.random() < smartRating * 0.65) {
      return { type: 'probability_lock' };
    }
  }

  // Consider Cloud Swap if current card is weak and >= 2 cards remain in shoe
  if (manaRemaining >= ORIGINAL_SPELL_COSTS.cloud_swap && shoe.length >= 2 && cardStrength <= 7) {
    if (Math.random() < smartRating * 0.6) {
      const nextA = shoe[0];
      const nextB = shoe[1];
      const scoreA = isInverted ? 16 - nextA.rank : nextA.rank;
      const scoreB = isInverted ? 16 - nextB.rank : nextB.rank;
      return {
        type: 'cloud_swap',
        previewCards: [nextA, nextB],
        giveSelfIndex: scoreA >= scoreB ? 0 : 1,
      };
    }
  }

  // Consider Nudge if mana >= 2
  if (manaRemaining >= ORIGINAL_SPELL_COSTS.nudge && Math.random() < smartRating * 0.7) {
    if (isInverted) {
      // Inverted ranks: 2 beats Ace! Avoid counterproductive nudges in Reality Snap
      if (Math.random() < 0.15) return { type: 'nudge', target: 'opponent' };
      return { type: 'none' };
    }
    if (aiCard.rank >= 6 && aiCard.rank <= 12) {
      return { type: 'nudge', target: 'self' };
    }
    return { type: 'nudge', target: 'opponent' };
  }

  return { type: 'none' };
}

export const MAX_SLEIGHT_STRIKES = 3;

/**
 * Escalating DC for Sleight of Hand during Honest Game:
 * Attempt 1 (idx 0) -> DC 14, Attempt 2 (idx 1) -> DC 17, Attempt 3 (idx 2) -> DC 20, etc.
 */
export function getSleightOfHandDc(attemptIndex: number): number {
  return 14 + Math.max(0, attemptIndex) * 3;
}

/**
 * Roll an unbiased 20-sided die (1..20).
 */
export function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

/**
 * Determine whether AI should risk a Sleight of Hand check during Honest Game (0 Mana):
 * Allowed ONLY when mana <= 0, trailing by 2+ tricks, and in the final 5 hands of the shoe.
 */
export function shouldAISleightOfHand(params: {
  mana: number;
  p1Tricks: number;
  p2Tricks: number;
  handsRemainingInShoe: number;
  aiAttempts: number;
  aiStrikes?: number;
}): boolean {
  const { mana, p1Tricks, p2Tricks, handsRemainingInShoe, aiAttempts, aiStrikes = 0 } = params;
  if (mana > 0) return false;
  const trailingBy = p1Tricks - p2Tricks;
  if (trailingBy < 2) return false;
  // Current hand + handsRemainingInShoe <= 5 (i.e. final 5 hands)
  const handsLeftIncludingCurrent = 1 + handsRemainingInShoe;
  if (handsLeftIncludingCurrent > 5) return false;
  // Avoid risking final match-losing strike unless trailing in final 2 hands
  if (aiStrikes >= MAX_SLEIGHT_STRIKES - 1 && handsLeftIncludingCurrent > 2) return false;
  // Skip if DC already exceeded 20 unless truly desperate on final 2 hands (Nat 20 still saves)
  const dc = getSleightOfHandDc(aiAttempts);
  if (dc > 20 && handsLeftIncludingCurrent > 2) return false;
  return true;
}

/**
 * Resolve the card swap result of a Sleight of Hand d20 check (0% Chaos impact).
 * Natural 1 is a critical failure; rolls below DC count as non-critical caught strikes up to MAX_SLEIGHT_STRIKES.
 */
export function resolveSleightOfHandRoll(params: {
  actorCard: OriginalCard;
  opponentCard: OriginalCard;
  shoe: OriginalCard[];
  roll: number;
  dc: number;
  isInverted: boolean;
}): {
  succeeded: boolean;
  isNat20: boolean;
  isNat1: boolean;
  nextActorCard: OriginalCard;
  nextShoe: OriginalCard[];
} {
  const { actorCard, opponentCard, shoe, roll, dc, isInverted } = params;

  // Natural 1 always fails critically; rolls strictly below DC fail unless Natural 20
  if (roll === 1 || (roll !== 20 && roll < dc)) {
    return {
      succeeded: false,
      isNat20: false,
      isNat1: roll === 1,
      nextActorCard: actorCard,
      nextShoe: shoe,
    };
  }

  // Natural 20: Auto-succeed & replace card with an Ace
  if (roll === 20) {
    return {
      succeeded: true,
      isNat20: true,
      isNat1: false,
      nextActorCard: {
        ...actorCard,
        suit: 'spades',
        color: 'black',
        rank: 14,
        rankLabel: 'A',
        nudgedDelta: undefined,
      },
      nextShoe: shoe,
    };
  }

  // Normal success (roll >= dc): swap with top card of shoe if >= 2 cards remain
  if (shoe.length >= 2) {
    const topCard = shoe[0];
    const nextShoe = [actorCard, ...shoe.slice(1)];
    return {
      succeeded: true,
      isNat20: false,
      isNat1: false,
      nextActorCard: topCard,
      nextShoe,
    };
  }

  // < 2 cards remain in shoe: guarantee a +1 rank edge over opponent's card
  const edgeRank = isInverted
    ? Math.max(2, Math.min(14, opponentCard.rank - 1))
    : Math.min(14, Math.max(2, opponentCard.rank + 1));

  return {
    succeeded: true,
    isNat20: false,
    isNat1: false,
    nextActorCard: {
      ...actorCard,
      rank: edgeRank,
      rankLabel: formatOriginalRankLabel(edgeRank),
      nudgedDelta: undefined,
    },
    nextShoe: shoe,
  };
}

