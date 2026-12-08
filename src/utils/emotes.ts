import { AIDifficulty, MagicalEmoteId, MagicalEmoteMeta } from '../types/game';

export const EMOTE_DURATION_MS = 1850;
export const EMOTE_COOLDOWN_MS = 1200;
export const HARMONIC_RESONANCE_WINDOW_MS = 4500;
export const HARMONIC_RESONANCE_DURATION_MS = 2600;
export const RESONANCE_SURGE_BOOST = 25;
export const RESONANCE_SURGE_DURATION_MS = 12000;

export type EmoteHotkey = 'F1' | 'F2' | 'F3' | 'F4';

export const EMOTE_HOTKEY_MAP: Record<EmoteHotkey, MagicalEmoteId> = {
  F1: 'arcane_wink',      // Curious
  F2: 'chilling_frost',   // Dismissive
  F3: 'sovereign_salute', // Appreciative
  F4: 'spark_burst',      // Bold
};

export function getEmoteIdForHotkey(key: string): MagicalEmoteId | null {
  const normalized = key.toUpperCase();
  if (
    normalized === 'F1' ||
    normalized === 'F2' ||
    normalized === 'F3' ||
    normalized === 'F4'
  ) {
    return EMOTE_HOTKEY_MAP[normalized];
  }
  return null;
}

export const MAGICAL_EMOTES: MagicalEmoteMeta[] = [
  {
    id: 'arcane_wink',
    name: 'Arcane Wink',
    nameFr: 'Clin d’Œil Arcanique',
    tagline: 'Casts a shimmering prism of curious mischief.',
    taglineFr: 'Lance un prisme d’illusion curieuse.',
    accentHex: '#c084fc',
    secondaryHex: '#f5d0fe',
    glowRgba: 'rgba(192, 132, 252, 0.45)',
    hotkey: 'F1',
    moodEn: 'Curious',
    moodFr: 'Curieux',
  },
  {
    id: 'chilling_frost',
    name: 'Chilling Frost',
    nameFr: 'Givre Glaçant',
    tagline: 'Sends a dismissive Antarctic snap of bitter ice.',
    taglineFr: 'Envoie une vague de givre dédaigneux.',
    accentHex: '#38bdf8',
    secondaryHex: '#e0f2fe',
    glowRgba: 'rgba(56, 189, 248, 0.45)',
    hotkey: 'F2',
    moodEn: 'Dismissive',
    moodFr: 'Dédaigneux',
  },
  {
    id: 'sovereign_salute',
    name: 'Fillorian Toast',
    nameFr: 'Salut Fillorien',
    tagline: 'Raises an appreciative emerald-and-gold salute.',
    taglineFr: 'Adresse un salut royal reconnaissant.',
    accentHex: '#10b981',
    secondaryHex: '#fde68a',
    glowRgba: 'rgba(16, 185, 129, 0.45)',
    hotkey: 'F3',
    moodEn: 'Appreciative',
    moodFr: 'Reconnaissant',
  },
  {
    id: 'spark_burst',
    name: 'Spark Burst',
    nameFr: 'Éclat d’Étincelles',
    tagline: 'Fires a bold crackling arc of Brakebills fire!',
    taglineFr: 'Projette un arc audacieux d’étincelles !',
    accentHex: '#f59e0b',
    secondaryHex: '#fef08a',
    glowRgba: 'rgba(245, 158, 11, 0.45)',
    hotkey: 'F4',
    moodEn: 'Bold',
    moodFr: 'Audacieux',
  },
  {
    id: 'shadow_moth',
    name: 'Moth Warning',
    nameFr: 'Alerte Phalène',
    tagline: 'Releases spectral crimson moths toward your rival.',
    taglineFr: 'Libère des phalènes spectrales vers l’adversaire.',
    accentHex: '#f43f5e',
    secondaryHex: '#fda4af',
    glowRgba: 'rgba(244, 63, 94, 0.45)',
  },
  {
    id: 'chronos_ripple',
    name: 'Time Ripple',
    nameFr: 'Onde Temporelle',
    tagline: 'Bends the clockwork ring in a sharp retort.',
    taglineFr: 'Fait vibrer les rouages du temps en réplique.',
    accentHex: '#22d3ee',
    secondaryHex: '#a5f3fc',
    glowRgba: 'rgba(34, 211, 238, 0.45)',
  },
];

export const HARMONIC_RESONANCE_TITLES: Record<
  MagicalEmoteId,
  { en: string; fr: string }
> = {
  spark_burst: {
    en: 'Dual Ignition',
    fr: 'Embrasement Harmonique',
  },
  chilling_frost: {
    en: 'Glacial Convergence',
    fr: 'Convergence Glaciale',
  },
  arcane_wink: {
    en: 'Mirrored Prism',
    fr: 'Prisme en Miroir',
  },
  sovereign_salute: {
    en: 'Royal Accord',
    fr: 'Accord Souverain',
  },
  shadow_moth: {
    en: 'Crimson Swarm',
    fr: 'Essaim Écarlate',
  },
  chronos_ripple: {
    en: 'Temporal Sync',
    fr: 'Synchronie Temporelle',
  },
};

export function getEmoteById(emoteId: MagicalEmoteId): MagicalEmoteMeta {
  return MAGICAL_EMOTES.find((e) => e.id === emoteId) || MAGICAL_EMOTES[0];
}

const AI_SIGNATURE_EMOTES: Record<AIDifficulty, MagicalEmoteId[]> = {
  quentin: ['spark_burst', 'arcane_wink', 'sovereign_salute'],
  alice: ['spark_burst', 'chilling_frost', 'arcane_wink'],
  penny: ['arcane_wink', 'chronos_ripple', 'spark_burst'],
  kady: ['spark_burst', 'shadow_moth', 'chilling_frost'],
  margo: ['sovereign_salute', 'chilling_frost', 'arcane_wink'],
  julia: ['arcane_wink', 'shadow_moth', 'spark_burst'],
  eliot: ['sovereign_salute', 'arcane_wink', 'spark_burst'],
  dean_fogg: ['chronos_ripple', 'sovereign_salute', 'chilling_frost'],
  greek_gods: ['shadow_moth', 'chronos_ripple', 'spark_burst'],
};

export function pickAIReplyEmote(
  difficulty?: AIDifficulty,
  incomingEmoteId?: MagicalEmoteId,
  roll: number = Math.random()
): MagicalEmoteId {
  const pool = (difficulty && AI_SIGNATURE_EMOTES[difficulty]) || [
    'spark_burst',
    'chilling_frost',
    'arcane_wink',
    'sovereign_salute',
  ];

  // Chance for AI to mirror the player's emote directly to spark a Harmonic Resonance duet
  if (incomingEmoteId) {
    const mirrorChance = pool.includes(incomingEmoteId) ? 0.45 : 0.3;
    if (roll < mirrorChance) {
      return incomingEmoteId;
    }
  }

  const candidates = pool.filter((id) => id !== incomingEmoteId);
  const effectivePool = candidates.length > 0 ? candidates : pool;
  return effectivePool[Math.floor(Math.random() * effectivePool.length)];
}

export interface PlayerEmoteRecord {
  emoteId: MagicalEmoteId;
  timestamp: number;
}

export function checkHarmonicResonanceMatch(
  lastByPlayer: Partial<Record<'p1' | 'p2', PlayerEmoteRecord>>,
  actorId: 'p1' | 'p2',
  emoteId: MagicalEmoteId,
  now: number,
  windowMs: number = HARMONIC_RESONANCE_WINDOW_MS
): { matched: boolean; initiatorId: 'p1' | 'p2' } {
  const otherId: 'p1' | 'p2' = actorId === 'p1' ? 'p2' : 'p1';
  const otherRecord = lastByPlayer[otherId];
  if (
    otherRecord &&
    otherRecord.emoteId === emoteId &&
    now >= otherRecord.timestamp &&
    now - otherRecord.timestamp <= windowMs
  ) {
    return { matched: true, initiatorId: otherId };
  }
  return { matched: false, initiatorId: otherId };
}

export function applyResonanceSurgeBoost(
  currentAmbient: number,
  activeBoost: number,
  boostAmount: number = RESONANCE_SURGE_BOOST
): {
  nextAmbient: number;
  nextActiveBoost: number;
  addedAmount: number;
  refreshedOnly: boolean;
} {
  if (activeBoost > 0) {
    // Already boosted: refresh timer without infinitely stacking ambient magic
    return {
      nextAmbient: currentAmbient,
      nextActiveBoost: activeBoost,
      addedAmount: 0,
      refreshedOnly: true,
    };
  }
  const safeCurrent = Math.max(0, currentAmbient);
  const safeGain = Math.max(0, boostAmount);
  return {
    nextAmbient: safeCurrent + safeGain,
    nextActiveBoost: safeGain,
    addedAmount: safeGain,
    refreshedOnly: false,
  };
}

export function expireResonanceSurgeBoost(
  currentAmbient: number,
  activeBoost: number
): {
  nextAmbient: number;
  removedAmount: number;
} {
  const safeCurrent = Math.max(0, currentAmbient);
  const safeBoost = Math.max(0, activeBoost);
  const nextAmbient = Math.max(0, safeCurrent - safeBoost);
  return {
    nextAmbient,
    removedAmount: safeCurrent - nextAmbient,
  };
}

