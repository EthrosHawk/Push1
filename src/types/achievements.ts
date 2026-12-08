import { AIDifficulty, ArenaId, CardBackId, CustomDeckLoadout, DeckJokerConfig, GameMode } from './game';

export interface UserStats {
  totalMagicChanneled: number;
  totalWins: number;
  totalTransmutations: number;
  totalJokersExorcised: number;
  totalInsightsUsed: number;
  totalMatchesPlayed: number;
  criticalAttunements: number;
  deanFoggWins: number;
  aliceWins: number;
  kadyWins: number;
  xp: number;
  unlockedMilestoneIds: string[];
}

export interface RankTier {
  level: number;
  id: string;
  title: string;
  titleFr: string;
  minXp: number;
  perks: string;
  perksFr: string;
}

export const RANK_LADDER: RankTier[] = [
  {
    level: 1,
    id: 'hedge_witch',
    title: 'Hedge Witch',
    titleFr: 'Sorcière Indépendante',
    minXp: 0,
    perks: 'Starting underground practitioner',
    perksFr: 'Praticienne clandestine débutante',
  },
  {
    level: 2,
    id: 'first_year',
    title: 'First-Year Initiate',
    titleFr: 'Initié de 1ère Année',
    minXp: 250,
    perks: 'Unlocks Welters Championship Arena',
    perksFr: 'Débloque l’Arène de Welters',
  },
  {
    level: 3,
    id: 'physical_kid',
    title: 'Physical Kid',
    titleFr: 'Physical Kid du Cottage',
    minXp: 650,
    perks: 'Unlocks Fillory Deck Skin & Lush Fillorian Forest Arena',
    perksFr: 'Débloque le Dos Fillory & la Forêt Luxuriante de Fillory',
  },
  {
    level: 4,
    id: 'graduate',
    title: 'Brakebills Graduate',
    titleFr: 'Diplômé de Brakebills',
    minXp: 1200,
    perks: 'Unlocks Questing Beast Special Win Joker (+75 XP boon)',
    perksFr: 'Débloque le Joker Spécial Bête de Quête (+75 XP)',
  },
  {
    level: 5,
    id: 'traveler',
    title: 'Traveler',
    titleFr: 'Voyageur Interdimensionnel',
    minXp: 2000,
    perks: 'Unlocks The Neitherlands Arena',
    perksFr: 'Débloque l’Arène des Neitherlands',
  },
  {
    level: 6,
    id: 'high_king',
    title: 'High King of Fillory',
    titleFr: 'Haut Roi de Fillory',
    minXp: 3200,
    perks: 'Unlocks Castle Whitespire Arena & Ember & Umber’s Scale Joker',
    perksFr: 'Débloque le Château Whitespire & la Balance d’Ember & Umber',
  },
  {
    level: 7,
    id: 'battle_magician',
    title: 'Battle Magician',
    titleFr: 'Mage de Combat',
    minXp: 4800,
    perks: 'Unlocks Ember & Umber Deck Skin (or Niffin via Alice)',
    perksFr: 'Débloque le Dos Ember & Umber (ou Niffin via Alice)',
  },
  {
    level: 8,
    id: 'librarian',
    title: 'Librarian',
    titleFr: 'Bibliothécaire de l’Ordre',
    minXp: 7000,
    perks: 'Pinnacle Rank · Unlocks The Library Deck Skin & Arena',
    perksFr: 'Rang Suprême · Débloque le Dos & l’Arène La Bibliothèque',
  },
];

export function getRankForXp(xp: number): {
  current: RankTier;
  next: RankTier | null;
  progressPercent: number;
} {
  let current = RANK_LADDER[0];
  let next: RankTier | null = RANK_LADDER[1] || null;

  for (let i = 0; i < RANK_LADDER.length; i++) {
    if (xp >= RANK_LADDER[i].minXp) {
      current = RANK_LADDER[i];
      next = RANK_LADDER[i + 1] || null;
    }
  }

  if (!next) {
    return { current, next: null, progressPercent: 100 };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const gained = Math.max(0, xp - current.minXp);
  const progressPercent = Math.min(100, Math.round((gained / span) * 100));
  return { current, next, progressPercent };
}

export const AI_WIN_XP_REWARD: Record<AIDifficulty, number> = {
  quentin: 80,
  eliot: 110,
  penny: 150,
  kady: 200,
  margo: 250,
  julia: 310,
  alice: 400,
  dean_fogg: 500,
  greek_gods: 650,
};

export function calculateMatchXp(params: {
  gameMode: GameMode;
  aiDifficulty: AIDifficulty;
  isPlayerWinner: boolean;
  playerRoundsWon: number;
  bonusXp?: number;
}): {
  baseXp: number;
  victoryXp: number;
  roundsXp: number;
  bonusXp: number;
  totalXp: number;
} {
  const baseXp = params.gameMode === 'single_player' ? 40 : 25;
  const victoryXp =
    params.isPlayerWinner && params.gameMode === 'single_player'
      ? AI_WIN_XP_REWARD[params.aiDifficulty] || 150
      : params.isPlayerWinner
      ? 90
      : 0;
  const roundsXp = params.playerRoundsWon * 35;
  const bonusXp = params.bonusXp || 0;
  return {
    baseXp,
    victoryXp,
    roundsXp,
    bonusXp,
    totalXp: baseXp + victoryXp + roundsXp + bonusXp,
  };
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  category: 'magic' | 'wins' | 'transmute' | 'joker' | 'divine' | 'special' | 'rank';
  target: number;
  rewardTitle: string;
  rewardSkinId?: CardBackId;
  rewardArenaId?: ArenaId;
  rewardJokerName?: string;
  iconName: string;
}

export interface CardBackSkin {
  id: CardBackId;
  name: string;
  nameFr: string;
  description: string;
  descriptionFr: string;
  requiredMilestoneId: string | null;
  requiresChristmasWeather?: boolean;
  unlockHint: string;
  unlockHintFr: string;
}

export const CARD_BACK_SKINS: CardBackSkin[] = [
  {
    id: 'classic_brakebills',
    name: 'Classic Brakebills',
    nameFr: 'Brakebills Classique',
    description: 'Traditional mahogany & brass academy crest back.',
    descriptionFr: 'Dos traditionnel d’acajou et de laiton de l’Académie.',
    requiredMilestoneId: null,
    unlockHint: 'Unlocked by default',
    unlockHintFr: 'Débloqué par défaut',
  },
  {
    id: 'white_lady',
    name: 'White Lady',
    nameFr: 'La Dame Blanche',
    description: 'Luminous ivory & emerald sigil of the Fillory stag.',
    descriptionFr: 'Sceau lumineux d’ivoire et d’émeraude du cerf de Fillory.',
    requiredMilestoneId: 'wins_1',
    unlockHint: 'Win 1 duel match',
    unlockHintFr: 'Gagner 1 duel complet',
  },
  {
    id: 'beasts_void',
    name: "Beast's Void",
    nameFr: 'Vide de la Bête',
    description: 'Obsidian-violet abyssal weave crowned with the six-fingered moth.',
    descriptionFr: 'Trame abyssale violette ornée du papillon de la Bête.',
    requiredMilestoneId: 'joker_1',
    unlockHint: 'Exorcise 1 chaotic Joker',
    unlockHintFr: 'Exorciser 1 Joker chaotique',
  },
  {
    id: 'fillory',
    name: 'Fillory',
    nameFr: 'Fillory',
    description: 'Lush emerald and royal gold motifs bearing crown and stag sigils.',
    descriptionFr: 'Motifs vert émeraude et or royal ornés de couronnes et cerfs.',
    requiredMilestoneId: 'rank_physical_kid',
    unlockHint: 'Reach Physical Kid rank (650 XP)',
    unlockHintFr: 'Atteindre le rang Physical Kid (650 XP)',
  },
  {
    id: 'jane_chatwin',
    name: 'Jane Chatwin',
    nameFr: 'Jane Chatwin',
    description: 'Brass clockwork gears with subtle temporal-shift shimmer.',
    descriptionFr: 'Engrenages d’horloge en laiton avec lueur temporelle subtile.',
    requiredMilestoneId: 'transmute_10',
    unlockHint: 'Complete 10 card transmutations',
    unlockHintFr: 'Réussir 10 transmutations de cartes',
  },
  {
    id: 'niffin',
    name: 'Niffin',
    nameFr: 'Niffin',
    description: 'Luminous blue-white ethereal flames crackling across midnight black.',
    descriptionFr: 'Flammes éthérées bleu-blanc crépitant sur noir de minuit.',
    requiredMilestoneId: 'alice_1',
    unlockHint: 'Beat Alice Quinn (or reach Battle Magician)',
    unlockHintFr: 'Battre Alice Quinn (ou rang Mage de Combat)',
  },
  {
    id: 'glowing_brakebills',
    name: 'Glowing Brakebills',
    nameFr: 'Brakebills Rayonnant',
    description: 'Radiant gold-infused academy crest pulsing with Master-level arcana.',
    descriptionFr: 'Blason d’académie imprégné d’or rayonnant de haute magie.',
    requiredMilestoneId: 'dean_fogg_1',
    unlockHint: 'Beat Dean Fogg (Hardest AI)',
    unlockHintFr: 'Battre le Doyen Fogg (IA Ultime)',
  },
  {
    id: 'greek_gods',
    name: 'Greek Gods',
    nameFr: 'Dieux Grecs',
    description: 'Classic ivory marble and divine Olympian gold iconography.',
    descriptionFr: 'Marbre antique et iconographie d’or olympien divin.',
    requiredMilestoneId: 'wins_10',
    unlockHint: 'Ultimate: Win 10 duel matches',
    unlockHintFr: 'Ultime : Gagner 10 duels complets',
  },
  {
    id: 'ember_umber',
    name: 'Ember & Umber',
    nameFr: 'Ember & Umber',
    description: 'World-builder chaotic divine motif with twin cosmic scales.',
    descriptionFr: 'Motif cosmique des dieux bâtisseurs aux balances jumelles.',
    requiredMilestoneId: 'rank_battle_magician',
    unlockHint: 'Ultimate: Reach Battle Magician (4,800 XP)',
    unlockHintFr: 'Ultime : Rang Mage de Combat (4 800 XP)',
  },
  {
    id: 'library',
    name: 'The Library',
    nameFr: 'La Bibliothèque',
    description: 'Bound leather and antique gold folio with Order institutional crest.',
    descriptionFr: 'Cuir relié et or antique frappé du sceau de l’Ordre.',
    requiredMilestoneId: 'rank_librarian',
    unlockHint: 'Reach Librarian rank (7,000 XP)',
    unlockHintFr: 'Atteindre le rang Bibliothécaire (7 000 XP)',
  },
  {
    id: 'solstice_hearth',
    name: 'Solstice Hearth',
    nameFr: 'Foyer du Solstice',
    description: 'Holiday crimson velvet, holly wreath & golden winter starlight.',
    descriptionFr: 'Velours pourpre de Noël, couronne de houx et étoile d’hiver dorée.',
    requiredMilestoneId: null,
    requiresChristmasWeather: true,
    unlockHint: 'Activate Christmas weather to unlock',
    unlockHintFr: 'Activer la météo Noël pour débloquer',
  },
];

export interface ArenaTheme {
  id: ArenaId;
  name: string;
  nameFr: string;
  description: string;
  descriptionFr: string;
  requiredMilestoneId: string | null;
  unlockHint: string;
  unlockHintFr: string;
  swatchClass: string;
  badgeSigil: string;
}

export const ARENA_THEMES: ArenaTheme[] = [
  {
    id: 'brakebills_mahogany',
    name: 'Brakebills Courtyard',
    nameFr: 'Cour de Brakebills',
    description: 'Polished academy mahogany inlaid with brass runes.',
    descriptionFr: 'Acajou poli de l’académie incrusté de runes de laiton.',
    requiredMilestoneId: null,
    unlockHint: 'Unlocked by default',
    unlockHintFr: 'Débloqué par défaut',
    swatchClass: 'from-amber-700 via-amber-950 to-stone-950 border-amber-500/60',
    badgeSigil: '🔑',
  },
  {
    id: 'welters_arena',
    name: 'Welters Arena',
    nameFr: 'Arène de Welters',
    description: 'Elemental tile battlefield pulsing with kinetic cobalt & gold squares.',
    descriptionFr: 'Damier élémentaire vibrant d’énergie cinétique cobalt et or.',
    requiredMilestoneId: 'rank_first_year',
    unlockHint: 'Reach First-Year Initiate (250 XP)',
    unlockHintFr: 'Atteindre Initié 1ère Année (250 XP)',
    swatchClass: 'from-sky-600 via-slate-900 to-amber-700 border-sky-400/70',
    badgeSigil: '⚡',
  },
  {
    id: 'fillory_clearing',
    name: 'Lush Fillorian Forest',
    nameFr: 'Forêt Luxuriante de Fillory',
    description: 'Sun-dappled emerald canopy and living moss under twin Fillorian suns.',
    descriptionFr: 'Canopée émeraude baignée de lumière dorée sous deux soleils.',
    requiredMilestoneId: 'rank_physical_kid',
    unlockHint: 'Reach Physical Kid rank (650 XP)',
    unlockHintFr: 'Atteindre le rang Physical Kid (650 XP)',
    swatchClass: 'from-emerald-600 via-emerald-950 to-lime-900 border-emerald-400/70',
    badgeSigil: '🌿',
  },
  {
    id: 'dean_foggs_office',
    name: "Dean Fogg's Office",
    nameFr: 'Bureau du Doyen Fogg',
    description: 'Smoky walnut study with brass astrolabes and warded whiskey glass.',
    descriptionFr: 'Étude de noyer fumé, astrolabes en laiton et sceaux protecteurs.',
    requiredMilestoneId: 'wins_3',
    unlockHint: 'Win 3 full duel matches',
    unlockHintFr: 'Remporter 3 duels complets',
    swatchClass: 'from-amber-600 via-stone-900 to-neutral-950 border-amber-400/70',
    badgeSigil: '🥃',
  },
  {
    id: 'neitherlands_plaza',
    name: 'The Neitherlands',
    nameFr: 'Les Neitherlands',
    description: 'Starlit obsidian-marble plaza surrounded by shimmering world fountains.',
    descriptionFr: 'Marbre d’obsidienne étoilé entre les fontaines vers d’autres mondes.',
    requiredMilestoneId: 'rank_traveler',
    unlockHint: 'Reach Traveler rank (2,000 XP)',
    unlockHintFr: 'Atteindre le rang Voyageur (2 000 XP)',
    swatchClass: 'from-indigo-500 via-slate-950 to-cyan-900 border-indigo-400/70',
    badgeSigil: '⛲',
  },
  {
    id: 'castle_whitespire',
    name: 'Castle Whitespire',
    nameFr: 'Château de Whitespire',
    description: 'Regal Fillorian white marble hall draped in royal crimson and gold.',
    descriptionFr: 'Salle de marbre blanc ornée de bannières pourpres et d’or royal.',
    requiredMilestoneId: 'rank_high_king',
    unlockHint: 'Reach High King of Fillory (3,200 XP)',
    unlockHintFr: 'Atteindre Haut Roi de Fillory (3 200 XP)',
    swatchClass: 'from-rose-700 via-stone-200/20 to-amber-500 border-rose-300/70',
    badgeSigil: '👑',
  },
  {
    id: 'order_library',
    name: 'The Library',
    nameFr: 'La Bibliothèque',
    description: 'Endless leather-bound stacks and gilded silence of the Neitherlands Branch.',
    descriptionFr: 'Rayonnages infinis, cuir relié et silence doré de l’Ordre.',
    requiredMilestoneId: 'rank_librarian',
    unlockHint: 'Reach Librarian rank (7,000 XP)',
    unlockHintFr: 'Atteindre le rang Bibliothécaire (7 000 XP)',
    swatchClass: 'from-yellow-600 via-red-950 to-stone-950 border-yellow-400/75',
    badgeSigil: '📚',
  },
];

export function isCardBackUnlocked(
  skinId: CardBackId,
  unlockedMilestoneIds: string[],
  isChristmasWeatherActive: boolean = false
): boolean {
  const skin = CARD_BACK_SKINS.find((s) => s.id === skinId);
  if (!skin) return true;
  if (skin.requiresChristmasWeather) {
    return isChristmasWeatherActive;
  }
  if (!skin.requiredMilestoneId) return true;
  return unlockedMilestoneIds.includes(skin.requiredMilestoneId);
}

export function isArenaUnlocked(arenaId: ArenaId, unlockedMilestoneIds: string[]): boolean {
  const arena = ARENA_THEMES.find((a) => a.id === arenaId);
  if (!arena || !arena.requiredMilestoneId) return true;
  return unlockedMilestoneIds.includes(arena.requiredMilestoneId);
}

export const MILESTONES: Milestone[] = [
  // 1. Rank Progression Milestones
  {
    id: 'rank_first_year',
    title: 'Brakebills Initiate',
    description: 'Reach Rank 2: First-Year Initiate (250 Match XP).',
    category: 'rank',
    target: 250,
    rewardTitle: 'First-Year Initiate',
    rewardArenaId: 'welters_arena',
    iconName: 'Zap',
  },
  {
    id: 'rank_physical_kid',
    title: 'South Cottage Resident',
    description: 'Reach Rank 3: Physical Kid (650 Match XP).',
    category: 'rank',
    target: 650,
    rewardTitle: 'Physical Kid',
    rewardSkinId: 'fillory',
    rewardArenaId: 'fillory_clearing',
    iconName: 'Award',
  },
  {
    id: 'rank_graduate',
    title: 'Brakebills Alumni',
    description: 'Reach Rank 4: Brakebills Graduate (1,200 Match XP).',
    category: 'rank',
    target: 1200,
    rewardTitle: 'Brakebills Graduate',
    rewardJokerName: 'Questing Beast (Win Joker)',
    iconName: 'Sparkles',
  },
  {
    id: 'rank_traveler',
    title: 'Keeper of the Key',
    description: 'Reach Rank 5: Traveler (2,000 Match XP).',
    category: 'rank',
    target: 2000,
    rewardTitle: 'Traveler',
    rewardArenaId: 'neitherlands_plaza',
    iconName: 'Compass',
  },
  {
    id: 'rank_high_king',
    title: 'Crowned at Whitespire',
    description: 'Reach Rank 6: High King of Fillory (3,200 Match XP).',
    category: 'rank',
    target: 3200,
    rewardTitle: 'High King of Fillory',
    rewardArenaId: 'castle_whitespire',
    rewardJokerName: "Ember & Umber's Scale",
    iconName: 'Crown',
  },
  {
    id: 'rank_battle_magician',
    title: 'Architect of Fillory',
    description: 'Reach Rank 7: Battle Magician (4,800 Match XP).',
    category: 'rank',
    target: 4800,
    rewardTitle: 'Battle Magician',
    rewardSkinId: 'ember_umber',
    iconName: 'Flame',
  },
  {
    id: 'rank_librarian',
    title: 'Head of the Order',
    description: 'Reach Rank 8: Librarian (7,000 Match XP).',
    category: 'rank',
    target: 7000,
    rewardTitle: 'Master Librarian',
    rewardSkinId: 'library',
    rewardArenaId: 'order_library',
    iconName: 'BookOpen',
  },

  // 2. Rival & Special Boss Milestones
  {
    id: 'kady_1',
    title: 'Hedge Counter-Spell',
    description: 'Defeat Kady Orloff-Diaz in a full single-player match.',
    category: 'special',
    target: 1,
    rewardTitle: 'Guerrilla Duellist',
    iconName: 'ShieldCheck',
  },
  {
    id: 'alice_1',
    title: "Niffin's Crucible",
    description: 'Defeat Alice Quinn (or reach 4,800 Match XP) to harness blue-white fire.',
    category: 'special',
    target: 1,
    rewardTitle: 'Niffin Tamer',
    rewardSkinId: 'niffin',
    iconName: 'Flame',
  },
  {
    id: 'dean_fogg_1',
    title: 'Besting Dean Fogg',
    description: 'Defeat Dean Fogg (Hardest AI) in a full ambient card duel.',
    category: 'special',
    target: 1,
    rewardTitle: 'Dean’s Equal',
    rewardSkinId: 'glowing_brakebills',
    iconName: 'Crown',
  },

  // 3. Total Wins
  {
    id: 'wins_1',
    title: 'First Blood at Brakebills',
    description: 'Win your first full card duel match.',
    category: 'wins',
    target: 1,
    rewardTitle: 'Initiate Duellist',
    rewardSkinId: 'white_lady',
    iconName: 'Trophy',
  },
  {
    id: 'wins_3',
    title: 'Cottage Champion',
    description: 'Win 3 card duel matches against fellow magicians.',
    category: 'wins',
    target: 3,
    rewardTitle: 'Physical Kid Victor',
    rewardArenaId: 'dean_foggs_office',
    iconName: 'Award',
  },
  {
    id: 'wins_10',
    title: 'Favor of the Old Gods',
    description: 'Win 10 card duel matches with divine precision.',
    category: 'wins',
    target: 10,
    rewardTitle: 'Olympian Sovereign',
    rewardSkinId: 'greek_gods',
    iconName: 'Crown',
  },

  // 4. Total Magic Channeled
  {
    id: 'magic_500',
    title: 'Adept Channeler',
    description: 'Channel 500 total ambient magic across duels.',
    category: 'magic',
    target: 500,
    rewardTitle: 'Spark of Brakebills',
    iconName: 'Sparkles',
  },
  {
    id: 'magic_2000',
    title: 'Atmospheric Scholar',
    description: 'Channel 2,000 total ambient magic in high-stakes duels.',
    category: 'magic',
    target: 2000,
    rewardTitle: 'Weave Harmonizer',
    iconName: 'Flame',
  },
  {
    id: 'magic_5000',
    title: 'Master of the Current',
    description: 'Channel 5,000 total ambient magic into card transformations.',
    category: 'magic',
    target: 5000,
    rewardTitle: 'Grand Thaumaturge',
    iconName: 'Zap',
  },
  {
    id: 'magic_10000',
    title: 'Wellspring Conduit',
    description: 'Channel 10,000 total ambient magic across your career.',
    category: 'magic',
    target: 10000,
    rewardTitle: 'Archmage of Ambience',
    iconName: 'Compass',
  },

  // 5. Total Transmutations
  {
    id: 'transmute_1',
    title: 'First Transmutation',
    description: 'Successfully alter a card using atmospheric magic.',
    category: 'transmute',
    target: 1,
    rewardTitle: 'Alchemical Apprentice',
    iconName: 'RefreshCw',
  },
  {
    id: 'transmute_5',
    title: 'Weave Sculptor',
    description: 'Successfully transmute 5 cards across your matches.',
    category: 'transmute',
    target: 5,
    rewardTitle: 'Card Bender',
    iconName: 'Swords',
  },
  {
    id: 'transmute_10',
    title: 'Temporal Keykeeper',
    description: 'Successfully transmute 10 cards across duels.',
    category: 'transmute',
    target: 10,
    rewardTitle: 'Watchmaker Ally',
    rewardSkinId: 'jane_chatwin',
    iconName: 'Layers',
  },
  {
    id: 'transmute_15',
    title: 'Reality Shifter',
    description: 'Successfully transmute 15 cards through veiled DC checks.',
    category: 'transmute',
    target: 15,
    rewardTitle: 'Master Transmuter',
    iconName: 'Layers',
  },

  // 6. Joker Exorcism (DC 18)
  {
    id: 'joker_1',
    title: 'Moth Banisher',
    description: 'Exorcise and replace a chaotic Joker card (DC 18 check).',
    category: 'joker',
    target: 1,
    rewardTitle: 'Anomaly Purifier',
    rewardSkinId: 'beasts_void',
    iconName: 'ShieldAlert',
  },
  {
    id: 'joker_3',
    title: 'Master Exorcist',
    description: 'Banish 3 chaotic Jokers from your hand with pure resolve.',
    category: 'joker',
    target: 3,
    rewardTitle: 'Bane of the Beast',
    iconName: 'ShieldCheck',
  },

  // 7. Divination / Sense Resonance
  {
    id: 'divine_nat20',
    title: 'The Third Eye Awakens',
    description: 'Roll a Natural 20 on Sense Room Resonance to reveal exact magic.',
    category: 'divine',
    target: 1,
    rewardTitle: 'Omnipresent Sight',
    iconName: 'Eye',
  },
];

const STATS_KEY = 'push_magicians_user_stats_v1';
const SKIN_KEY = 'push_magicians_card_back_v1';
const ARENA_KEY = 'push_magicians_arena_v1';
const LOADOUTS_KEY = 'push_magicians_custom_loadouts_v1';
const ACTIVE_LOADOUT_KEY = 'push_magicians_active_loadout_v1';

export function getDefaultJokerConfig(unlockedMilestoneIds: string[]): DeckJokerConfig {
  return {
    includeJokers: true,
    enableWhiteLady: true,
    enableQuestingBeast: unlockedMilestoneIds.includes('rank_graduate'),
    enableEmberUmberScale: unlockedMilestoneIds.includes('rank_high_king'),
    lossJokerCount: 2,
  };
}

export function sanitizeJokerConfig(
  config: DeckJokerConfig,
  unlockedMilestoneIds: string[]
): DeckJokerConfig {
  return {
    includeJokers: Boolean(config.includeJokers),
    enableWhiteLady: Boolean(config.enableWhiteLady),
    enableQuestingBeast:
      Boolean(config.enableQuestingBeast) && unlockedMilestoneIds.includes('rank_graduate'),
    enableEmberUmberScale:
      Boolean(config.enableEmberUmberScale) && unlockedMilestoneIds.includes('rank_high_king'),
    lossJokerCount: config.lossJokerCount === 0 || config.lossJokerCount === 1 ? config.lossJokerCount : 2,
  };
}

export function loadCustomLoadouts(): CustomDeckLoadout[] {
  try {
    const raw = localStorage.getItem(LOADOUTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CustomDeckLoadout =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Boolean(item.jokerConfig)
    );
  } catch {
    return [];
  }
}

export function saveCustomLoadouts(loadouts: CustomDeckLoadout[]): void {
  try {
    localStorage.setItem(LOADOUTS_KEY, JSON.stringify(loadouts));
  } catch {
    // ignore
  }
}

export function loadActiveLoadoutId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_LOADOUT_KEY);
  } catch {
    return null;
  }
}

export function saveActiveLoadoutId(loadoutId: string | null): void {
  try {
    if (loadoutId) {
      localStorage.setItem(ACTIVE_LOADOUT_KEY, loadoutId);
    } else {
      localStorage.removeItem(ACTIVE_LOADOUT_KEY);
    }
  } catch {
    // ignore
  }
}

export const INITIAL_STATS: UserStats = {
  totalMagicChanneled: 0,
  totalWins: 0,
  totalTransmutations: 0,
  totalJokersExorcised: 0,
  totalInsightsUsed: 0,
  totalMatchesPlayed: 0,
  criticalAttunements: 0,
  deanFoggWins: 0,
  aliceWins: 0,
  kadyWins: 0,
  xp: 0,
  unlockedMilestoneIds: [],
};

export function loadUserStats(): UserStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return INITIAL_STATS;
    const parsed = JSON.parse(raw);
    // Retroactively estimate XP for returning players if xp was not yet saved
    const legacyXp =
      typeof parsed.xp === 'number'
        ? parsed.xp
        : (parsed.totalWins || 0) * 140 + (parsed.totalMatchesPlayed || 0) * 40;
    return {
      ...INITIAL_STATS,
      ...parsed,
      xp: legacyXp,
      unlockedMilestoneIds: Array.isArray(parsed.unlockedMilestoneIds)
        ? parsed.unlockedMilestoneIds
        : [],
    };
  } catch {
    return INITIAL_STATS;
  }
}

export function saveUserStats(stats: UserStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore localStorage write failures
  }
}

export function loadSelectedCardBack(unlockedMilestoneIds: string[]): CardBackId {
  try {
    const raw = localStorage.getItem(SKIN_KEY) as CardBackId | null;
    const isChristmasWeatherActive =
      localStorage.getItem('brakebills_arena_weather_enabled') !== 'false' &&
      localStorage.getItem('brakebills_weather_choice') === 'christmas';
    if (raw && isCardBackUnlocked(raw, unlockedMilestoneIds, isChristmasWeatherActive)) {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'classic_brakebills';
}

export function saveSelectedCardBack(skinId: CardBackId): void {
  try {
    localStorage.setItem(SKIN_KEY, skinId);
  } catch {
    // ignore
  }
}

export function loadSelectedArena(unlockedMilestoneIds: string[]): ArenaId {
  try {
    const raw = localStorage.getItem(ARENA_KEY) as ArenaId | null;
    if (raw && isArenaUnlocked(raw, unlockedMilestoneIds)) {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'brakebills_mahogany';
}

export function saveSelectedArena(arenaId: ArenaId): void {
  try {
    localStorage.setItem(ARENA_KEY, arenaId);
  } catch {
    // ignore
  }
}

export function getMilestoneProgressValue(milestone: Milestone, stats: UserStats): number {
  switch (milestone.category) {
    case 'magic':
      return stats.totalMagicChanneled;
    case 'wins':
      return stats.totalWins;
    case 'transmute':
      return stats.totalTransmutations;
    case 'joker':
      return stats.totalJokersExorcised;
    case 'divine':
      return stats.criticalAttunements;
    case 'rank':
      return stats.xp;
    case 'special':
      if (milestone.id === 'dean_fogg_1') return stats.deanFoggWins;
      if (milestone.id === 'alice_1') {
        return stats.aliceWins >= 1 || stats.xp >= 4800 ? 1 : 0;
      }
      if (milestone.id === 'kady_1') return stats.kadyWins;
      return 0;
    default:
      return 0;
  }
}

export function evaluateMilestones(
  _prevStats: UserStats,
  updatedStats: UserStats
): { newlyUnlocked: Milestone[]; updated: UserStats } {
  const currentUnlocked = new Set(updatedStats.unlockedMilestoneIds);
  const newlyUnlocked: Milestone[] = [];

  for (const m of MILESTONES) {
    if (currentUnlocked.has(m.id)) continue;
    const currentValue = getMilestoneProgressValue(m, updatedStats);
    if (currentValue >= m.target) {
      currentUnlocked.add(m.id);
      newlyUnlocked.push(m);
    }
  }

  const finalStats: UserStats = {
    ...updatedStats,
    unlockedMilestoneIds: Array.from(currentUnlocked),
  };

  saveUserStats(finalStats);
  return { newlyUnlocked, updated: finalStats };
}
