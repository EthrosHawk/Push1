import {
  Card,
  DeckJokerConfig,
  DeckRarityTier,
  EventCardKey,
  EventEffectType,
  HandSortDirection,
  HandSortMode,
  MagicDiscipline,
  SpellChainComboId,
  SpellChainEntry,
} from '../types/game';

export const DISCIPLINES: { id: MagicDiscipline; name: string; symbol: string; color: string; accentBg: string }[] = [
  { id: 'physical', name: 'Physical', symbol: '⚔️', color: '#f59e0b', accentBg: 'rgba(245, 158, 11, 0.12)' },
  { id: 'knowledge', name: 'Knowledge', symbol: '📜', color: '#60a5fa', accentBg: 'rgba(96, 165, 250, 0.12)' },
  { id: 'illusion', name: 'Illusion', symbol: '👁️', color: '#c084fc', accentBg: 'rgba(192, 132, 252, 0.12)' },
  { id: 'enchantment', name: 'Enchantment', symbol: '🔮', color: '#f472b6', accentBg: 'rgba(244, 114, 182, 0.12)' },
  { id: 'natural', name: 'Natural', symbol: '🌿', color: '#34d399', accentBg: 'rgba(52, 211, 153, 0.12)' },
];

export function getDisciplineMeta(discipline: MagicDiscipline) {
  return DISCIPLINES.find(d => d.id === discipline) || DISCIPLINES[0];
}

export const DISCIPLINE_SORT_ORDER: Record<MagicDiscipline, number> = {
  physical: 0,
  knowledge: 1,
  illusion: 2,
  enchantment: 3,
  natural: 4,
};

export function getEffectiveCardSortValue(card: Card): number {
  if (card.isSurgedPokerRule) return -5;
  if (card.isJoker && card.jokerType === 'L') return -1;
  return card.value;
}

export function sortCardsInHand(
  cards: Card[],
  mode: HandSortMode,
  direction: HandSortDirection = 'asc'
): Card[] {
  const dirMult = direction === 'desc' ? -1 : 1;
  return [...cards].sort((a, b) => {
    if (mode === 'discipline') {
      const discDiff = DISCIPLINE_SORT_ORDER[a.discipline] - DISCIPLINE_SORT_ORDER[b.discipline];
      if (discDiff !== 0) return discDiff;
      const valDiff = (getEffectiveCardSortValue(a) - getEffectiveCardSortValue(b)) * dirMult;
      if (valDiff !== 0) return valDiff;
      return a.id.localeCompare(b.id);
    }

    const valDiff = (getEffectiveCardSortValue(a) - getEffectiveCardSortValue(b)) * dirMult;
    if (valDiff !== 0) return valDiff;
    const discDiff = DISCIPLINE_SORT_ORDER[a.discipline] - DISCIPLINE_SORT_ORDER[b.discipline];
    if (discDiff !== 0) return discDiff;
    return a.id.localeCompare(b.id);
  });
}

export function areCardArraysSameOrder(a: Card[], b: Card[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].id !== b[i].id) return false;
  }
  return true;
}

export interface EventCardTemplate {
  key: EventCardKey;
  discipline: MagicDiscipline;
  eventType: EventEffectType;
  eventTitle: string;
  eventTitleFr: string;
  eventSummary: string;
  eventSummaryFr: string;
  ambientDelta: number;
  thresholdDelta: number;
}

export const EVENT_CARD_TEMPLATES: EventCardTemplate[] = [
  {
    key: 'wellspring_surge',
    discipline: 'natural',
    eventType: 'ambient_surge',
    eventTitle: 'Wellspring Surge',
    eventTitleFr: 'Crue de la Source',
    eventSummary: '+300 Chamber Magic',
    eventSummaryFr: '+300 Magie Ambiante',
    ambientDelta: 300,
    thresholdDelta: 0,
  },
  {
    key: 'hollow_drain',
    discipline: 'illusion',
    eventType: 'ambient_drain',
    eventTitle: 'Hollow Drain',
    eventTitleFr: 'Siphon du Vide',
    eventSummary: '-250 Chamber Magic',
    eventSummaryFr: '-250 Magie Ambiante',
    ambientDelta: -250,
    thresholdDelta: 0,
  },
  {
    key: 'astral_convergence',
    discipline: 'knowledge',
    eventType: 'threshold_shift_up',
    eventTitle: 'Astral Convergence',
    eventTitleFr: 'Convergence Astrale',
    eventSummary: 'Target Balance +4',
    eventSummaryFr: 'Seuil Cible +4',
    ambientDelta: 0,
    thresholdDelta: 4,
  },
  {
    key: 'temporal_contraction',
    discipline: 'enchantment',
    eventType: 'threshold_shift_down',
    eventTitle: 'Temporal Contraction',
    eventTitleFr: 'Contraction Temporelle',
    eventSummary: 'Target Balance -4',
    eventSummaryFr: 'Seuil Cible -4',
    ambientDelta: 0,
    thresholdDelta: -4,
  },
  {
    key: 'ward_breach',
    discipline: 'physical',
    eventType: 'arcane_oscillation',
    eventTitle: 'Brakebills Ward Breach',
    eventTitleFr: 'Rupture de Sceau',
    eventSummary: '-200 Magic · Target +3',
    eventSummaryFr: '-200 Magie · Seuil +3',
    ambientDelta: -200,
    thresholdDelta: 3,
  },
  {
    key: 'fillorian_solstice',
    discipline: 'natural',
    eventType: 'arcane_oscillation',
    eventTitle: 'Fillorian Solstice',
    eventTitleFr: 'Solstice de Fillory',
    eventSummary: '+250 Magic · Target -3',
    eventSummaryFr: '+250 Magie · Seuil -3',
    ambientDelta: 250,
    thresholdDelta: -3,
  },
];

export interface SpellChainCombo {
  id: SpellChainComboId;
  pair: [EventCardKey, EventCardKey];
  name: string;
  nameFr: string;
  effectSummary: string;
  effectSummaryFr: string;
  bonusMagic: number;
  doublesNextMagicGain: boolean;
  targetNudgeToCaster: number;
  nextTransmuteDcReduction: number;
}

export const SPELL_CHAIN_COMBOS: SpellChainCombo[] = [
  {
    id: 'luminous_flood',
    pair: ['wellspring_surge', 'fillorian_solstice'],
    name: 'Luminous Flood',
    nameFr: 'Déluge Lumineux',
    effectSummary: '+150 Bonus Magic & Doubles Next Magic Gain (2×)',
    effectSummaryFr: '+150 Magie Bonus & Double le Prochain Gain de Magie (2×)',
    bonusMagic: 150,
    doublesNextMagicGain: true,
    targetNudgeToCaster: 0,
    nextTransmuteDcReduction: 0,
  },
  {
    id: 'time_tide_alignment',
    pair: ['astral_convergence', 'temporal_contraction'],
    name: 'Time-Tide Alignment',
    nameFr: 'Alignement Chrono-Astral',
    effectSummary: 'Shifts Target 3 pts Toward You & Doubles Next Magic Gain (2×)',
    effectSummaryFr: 'Attire le Seuil de 3 pts vers Vous & Double le Prochain Gain (2×)',
    bonusMagic: 0,
    doublesNextMagicGain: true,
    targetNudgeToCaster: 3,
    nextTransmuteDcReduction: 0,
  },
  {
    id: 'entropic_reversal',
    pair: ['hollow_drain', 'ward_breach'],
    name: 'Entropic Reversal',
    nameFr: 'Inversion Entropique',
    effectSummary: 'Inverts Drain (+300 Magic) & Doubles Next Magic Gain (2×)',
    effectSummaryFr: 'Inverse le Siphon (+300 Magie) & Double le Prochain Gain (2×)',
    bonusMagic: 300,
    doublesNextMagicGain: true,
    targetNudgeToCaster: 0,
    nextTransmuteDcReduction: 0,
  },
  {
    id: 'tidal_albedo',
    pair: ['wellspring_surge', 'hollow_drain'],
    name: 'Tidal Albedo',
    nameFr: 'Albédo des Marées',
    effectSummary: 'Doubles Next Magic Gain (2×) & -3 DC on Next Transmutation',
    effectSummaryFr: 'Double le Prochain Gain (2×) & -3 DD à la Prochaine Transmutation',
    bonusMagic: 0,
    doublesNextMagicGain: true,
    targetNudgeToCaster: 0,
    nextTransmuteDcReduction: 3,
  },
];

export function getEventTemplate(key: EventCardKey): EventCardTemplate {
  return EVENT_CARD_TEMPLATES.find((t) => t.key === key) || EVENT_CARD_TEMPLATES[0];
}

export function buildEventCardFromTemplate(tpl: EventCardTemplate): Card {
  return {
    id: `event_${tpl.key}_${Math.random().toString(36).substring(2, 7)}`,
    discipline: tpl.discipline,
    value: 0,
    isEvent: true,
    eventKey: tpl.key,
    eventType: tpl.eventType,
    eventTitle: tpl.eventTitle,
    eventTitleFr: tpl.eventTitleFr,
    eventSummary: tpl.eventSummary,
    eventSummaryFr: tpl.eventSummaryFr,
    ambientDelta: tpl.ambientDelta,
    thresholdDelta: tpl.thresholdDelta,
    eventTriggered: false,
    faceUp: false,
  };
}

export function findSpellChainCombo(
  priorChain: SpellChainEntry[],
  candidateKey: EventCardKey,
  alreadyTriggered: SpellChainComboId[] = []
): SpellChainCombo | null {
  const priorKeys = new Set(priorChain.map((e) => e.eventKey));
  for (const combo of SPELL_CHAIN_COMBOS) {
    if (alreadyTriggered.includes(combo.id)) continue;
    const [a, b] = combo.pair;
    if (candidateKey === a && priorKeys.has(b)) return combo;
    if (candidateKey === b && priorKeys.has(a)) return combo;
  }
  return null;
}

export function getComboPartnersForKey(key: EventCardKey): SpellChainCombo[] {
  return SPELL_CHAIN_COMBOS.filter((c) => c.pair[0] === key || c.pair[1] === key);
}

export function createRandomEventCards(count: number = 4): Card[] {
  // Seed at least one complete Spell Chain combo pair so tactical Spell Chains are organically reachable
  const shuffledCombos = [...SPELL_CHAIN_COMBOS].sort(() => Math.random() - 0.5);
  const pickedTemplates: EventCardTemplate[] = [];
  const usedKeys = new Set<EventCardKey>();

  for (const combo of shuffledCombos) {
    if (pickedTemplates.length + 2 <= count) {
      for (const k of combo.pair) {
        if (!usedKeys.has(k)) {
          usedKeys.add(k);
          pickedTemplates.push(getEventTemplate(k));
        }
      }
    }
  }

  const remainingTemplates = EVENT_CARD_TEMPLATES.filter((t) => !usedKeys.has(t.key)).sort(
    () => Math.random() - 0.5
  );
  for (const tpl of remainingTemplates) {
    if (pickedTemplates.length >= count) break;
    pickedTemplates.push(tpl);
  }

  return pickedTemplates
    .slice(0, count)
    .sort(() => Math.random() - 0.5)
    .map(buildEventCardFromTemplate);
}

export function insertEventCardsIntoDeck(
  remainingDeck: Card[],
  count: number = 4,
  windowFraction: number = 0.72
): Card[] {
  const events = createRandomEventCards(count);
  const combined = [...remainingDeck];
  // Place each event randomly within the upper fraction of the draw stack (near end, drawn via deck.pop())
  for (const evt of events) {
    const windowSize = Math.max(4, Math.floor(combined.length * windowFraction));
    const minIndex = Math.max(0, combined.length - windowSize);
    const insertAt = minIndex + Math.floor(Math.random() * (combined.length - minIndex + 1));
    combined.splice(insertAt, 0, evt);
  }
  return combined;
}

export interface SpecialJokerOptions {
  enableWhiteLady?: boolean;
  lossJokerCount?: 0 | 1 | 2;
  enableQuestingBeast?: boolean;
  enableEmberUmberScale?: boolean;
}

export function createDeck(includeJokers: boolean, specialOptions: SpecialJokerOptions = {}): Card[] {
  const deck: Card[] = [];
  const disciplines: MagicDiscipline[] = ['physical', 'knowledge', 'illusion', 'enchantment', 'natural'];

  // 10 cards per discipline (values 1 to 10)
  disciplines.forEach(discipline => {
    for (let val = 1; val <= 10; val++) {
      deck.push({
        id: `card_${discipline}_${val}_${Math.random().toString(36).substring(2, 7)}`,
        discipline,
        value: val,
        faceUp: false,
      });
    }
  });

  if (includeJokers) {
    const lossCount = specialOptions.lossJokerCount ?? 2;
    const enableWhiteLady = specialOptions.enableWhiteLady ?? true;

    // 0, 1, or 2 Loss Jokers ('L' - The Beast's Moth)
    if (lossCount >= 1) {
      deck.push({
        id: `joker_loss_1_${Math.random().toString(36).substring(2, 7)}`,
        discipline: 'illusion',
        value: 0,
        isJoker: true,
        jokerType: 'L',
        faceUp: false,
      });
    }
    if (lossCount >= 2) {
      deck.push({
        id: `joker_loss_2_${Math.random().toString(36).substring(2, 7)}`,
        discipline: 'enchantment',
        value: 0,
        isJoker: true,
        jokerType: 'L',
        faceUp: false,
      });
    }

    // Standard Win Joker ('W' - The White Lady, guarantees instant win)
    if (enableWhiteLady) {
      deck.push({
        id: `joker_white_lady_${Math.random().toString(36).substring(2, 7)}`,
        discipline: 'natural',
        value: 10,
        isJoker: true,
        jokerType: 'W',
        faceUp: false,
      });
    }

    // Unlockable Special Jokers tied to Rank Progression
    if (specialOptions.enableQuestingBeast) {
      deck.push({
        id: `joker_questing_beast_${Math.random().toString(36).substring(2, 7)}`,
        discipline: 'physical',
        value: 10,
        isJoker: true,
        jokerType: 'W',
        jokerVariant: 'questing_beast',
        faceUp: false,
      });
    }

    if (specialOptions.enableEmberUmberScale) {
      deck.push({
        id: `joker_ember_umber_${Math.random().toString(36).substring(2, 7)}`,
        discipline: 'knowledge',
        value: 8,
        isJoker: true,
        jokerType: 'S',
        jokerVariant: 'ember_umber_scale',
        faceUp: false,
      });
    }
  }

  // Shuffle deck using Fisher-Yates
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
}

export function calculateHandTotal(cards: Card[]): {
  total: number;
  hasLossJoker: boolean;
  hasWinJoker: boolean;
  hasQuestingBeast: boolean;
  hasScaleJoker: boolean;
  hasSurge: boolean;
} {
  let rawHasLossJoker = false;
  let hasWinJoker = false;
  let hasQuestingBeast = false;
  let hasScaleJoker = false;
  let hasSurge = false;
  let sum = 0;

  for (const card of cards) {
    if (card.isJoker && card.jokerType === 'L') {
      rawHasLossJoker = true;
    }
    if (card.isJoker && card.jokerType === 'W') {
      hasWinJoker = true;
      if (card.jokerVariant === 'questing_beast') {
        hasQuestingBeast = true;
      }
    }
    if (card.isJoker && card.jokerType === 'S') {
      hasScaleJoker = true;
    }
    if (card.isSurgedPokerRule) {
      hasSurge = true;
      // "The Rules of Poker" chaotic penalty condition: nullifies magical synergy, adds negative weight
      sum -= 5;
    } else {
      sum += card.value;
    }
  }

  // Ember & Umber's Scale neutralizes any Loss Joker held in hand!
  const hasLossJoker = rawHasLossJoker && !hasScaleJoker;

  return {
    total: Math.max(0, sum),
    hasLossJoker,
    hasWinJoker,
    hasQuestingBeast,
    hasScaleJoker,
    hasSurge,
  };
}

// Roll hidden D20 threshold when Jokers are omitted
export function rollD20Threshold(ambientMagic: number, maxAmbient: number = 3000): { threshold: number; d20Roll: number } {
  const d20 = Math.floor(Math.random() * 20) + 1;
  const ratio = maxAmbient > 0 ? Math.max(0, Math.min(1, ambientMagic / maxAmbient)) : 0.5;
  const ambientModifier = Math.round((ratio - 0.5) * 8);
  const threshold = Math.max(12, Math.min(35, 12 + d20 + ambientModifier));
  return { threshold, d20Roll: d20 };
}

// Adaptive threshold when Jokers are included
export function calculateJokerThreshold(ambientMagic: number, maxAmbient: number = 3000): number {
  const safeMax = Math.max(1, maxAmbient);
  const ratio = Math.max(0, Math.min(1, ambientMagic / safeMax));
  const base = Math.round(ratio * 15) + 12;
  return base;
}

export function getDeckRarityTier(
  jokerConfig?: DeckJokerConfig,
  unlockedMilestoneIds: string[] = []
): DeckRarityTier {
  if (!jokerConfig || !jokerConfig.includeJokers) {
    return 'standard';
  }
  const hasQuesting = jokerConfig.enableQuestingBeast && unlockedMilestoneIds.includes('rank_graduate');
  const hasScale = jokerConfig.enableEmberUmberScale && unlockedMilestoneIds.includes('rank_high_king');
  const activeCount =
    (jokerConfig.enableWhiteLady ? 1 : 0) +
    (hasQuesting ? 1 : 0) +
    (hasScale ? 1 : 0) +
    jokerConfig.lossJokerCount;

  if (activeCount <= 0) return 'standard';
  if (activeCount >= 4 || (jokerConfig.lossJokerCount === 2 && activeCount >= 3)) {
    return 'eldritch';
  }
  if (activeCount >= 2 || hasQuesting || hasScale) {
    return 'mythic';
  }
  return 'arcane';
}

export function getDeckRarityMeta(tier: DeckRarityTier): {
  labelEn: string;
  labelFr: string;
  accentClass: string;
} {
  switch (tier) {
    case 'eldritch':
      return {
        labelEn: 'Eldritch Violet-Crimson Aurora',
        labelFr: 'Aurore Écarlate & Violette',
        accentClass: 'text-fuchsia-300',
      };
    case 'mythic':
      return {
        labelEn: 'Mythic Astral-Gold Filigree',
        labelFr: 'Filigrane Astral & Or',
        accentClass: 'text-cyan-300',
      };
    case 'arcane':
      return {
        labelEn: 'Arcane Emerald-Amber Veil',
        labelFr: 'Voile Arcanique Émeraude',
        accentClass: 'text-emerald-300',
      };
    default:
      return {
        labelEn: 'Standard D-20 Silk',
        labelFr: 'Soie Classique D-20',
        accentClass: 'text-amber-300/75',
      };
  }
}
