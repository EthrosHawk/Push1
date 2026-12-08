import { DecayComplexityTier } from './tableDecay';

export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

export interface RitualPathNode {
  id: string;
  label: string;
  /** Normalized horizontal coordinate (0..1) across the tabletop surface */
  x: number;
  /** Normalized vertical coordinate (0..1) across the tabletop surface */
  y: number;
}

export interface RunicRitualDefinition {
  id: string;
  nameEn: string;
  nameFr: string;
  tier: DecayComplexityTier;
  steps: SwipeDirection[];
  magicGain: number;
  /** Optional constellation path waypoints required to complete the ritual on the table surface */
  pathNodes?: RitualPathNode[];
  /** Optional number of top draw-deck cards revealed to the player on completion */
  revealsTopDeckCount?: number;
  accentHex?: string;
  glowRgb?: string;
}

/**
 * Sovereign celestial path ritual: tracing the 5-star Crown Constellation across
 * the table surface grants +250 ambient magic and reveals the top 2 cards of the draw deck.
 */
export const ASTRAL_ALIGNMENT_RITUAL: RunicRitualDefinition = {
  id: 'astral_alignment',
  nameEn: 'Astral Alignment',
  nameFr: 'Alignement Astral',
  tier: 3,
  steps: ['up', 'right', 'down', 'right', 'up'],
  magicGain: 250,
  revealsTopDeckCount: 2,
  accentHex: '#38bdf8',
  glowRgb: '56, 189, 248',
  pathNodes: [
    { id: 'star_1', label: 'I', x: 0.22, y: 0.62 },
    { id: 'star_2', label: 'II', x: 0.36, y: 0.34 },
    { id: 'star_3', label: 'III', x: 0.50, y: 0.56 },
    { id: 'star_4', label: 'IV', x: 0.64, y: 0.34 },
    { id: 'star_5', label: 'V', x: 0.78, y: 0.62 },
  ],
};

export interface DecayTierMeta {
  tier: DecayComplexityTier;
  labelEn: string;
  labelFr: string;
  magicGain: number;
  stepCount: number;
  accentHex: string;
  glowRgb: string;
}

const DECAY_TIER_META: Record<DecayComplexityTier, DecayTierMeta> = {
  1: {
    tier: 1,
    labelEn: 'Tier I · Nascent Grain',
    labelFr: 'Palier I · Bois Serein',
    magicGain: 35,
    stepCount: 2,
    accentHex: '#f59e0b',
    glowRgb: '245, 158, 11',
  },
  2: {
    tier: 2,
    labelEn: 'Tier II · Fraying Ward',
    labelFr: 'Palier II · Sceau Fissuré',
    magicGain: 55,
    stepCount: 3,
    accentHex: '#a78bfa',
    glowRgb: '167, 139, 250',
  },
  3: {
    tier: 3,
    labelEn: 'Tier III · Shattered Veil',
    labelFr: 'Palier III · Voile Brisé',
    magicGain: 80,
    stepCount: 4,
    accentHex: '#fb7185',
    glowRgb: '251, 113, 133',
  },
};

const RITUAL_CATALOG: Record<DecayComplexityTier, RunicRitualDefinition[]> = {
  1: [
    {
      id: 't1_spark_weave',
      nameEn: 'Spark Weave',
      nameFr: 'Tissage d’Étincelle',
      tier: 1,
      steps: ['up', 'right'],
      magicGain: 35,
    },
    {
      id: 't1_ember_draw',
      nameEn: 'Ember Draw',
      nameFr: 'Appel de Braise',
      tier: 1,
      steps: ['right', 'down'],
      magicGain: 35,
    },
    {
      id: 't1_quill_arc',
      nameEn: 'Quill Arc',
      nameFr: 'Arc de Plume',
      tier: 1,
      steps: ['left', 'up'],
      magicGain: 35,
    },
  ],
  2: [
    {
      id: 't2_astrolabe_turn',
      nameEn: 'Astrolabe Turn',
      nameFr: 'Tour d’Astrolabe',
      tier: 2,
      steps: ['up', 'right', 'down'],
      magicGain: 55,
    },
    {
      id: 't2_fountain_bind',
      nameEn: 'Fountain Bind',
      nameFr: 'Lien de la Source',
      tier: 2,
      steps: ['left', 'up', 'right'],
      magicGain: 55,
    },
    {
      id: 't2_prism_sigil',
      nameEn: 'Prism Sigil',
      nameFr: 'Sceau du Prisme',
      tier: 2,
      steps: ['down', 'left', 'up'],
      magicGain: 55,
    },
  ],
  3: [
    {
      id: 't3_neitherlands_key',
      nameEn: 'Neitherlands Key',
      nameFr: 'Clé des Entre-Mondes',
      tier: 3,
      steps: ['up', 'right', 'down', 'left'],
      magicGain: 80,
    },
    {
      id: 't3_circumstance_vortex',
      nameEn: 'Circumstance Vortex',
      nameFr: 'Vortex des Circonstances',
      tier: 3,
      steps: ['left', 'down', 'right', 'up'],
      magicGain: 80,
    },
    {
      id: 't3_welters_seal',
      nameEn: 'Welters Sovereign Seal',
      nameFr: 'Sceau Souverain des Welters',
      tier: 3,
      steps: ['up', 'left', 'down', 'right'],
      magicGain: 80,
    },
  ],
};

export function getDecayTierMeta(tier: DecayComplexityTier): DecayTierMeta {
  return DECAY_TIER_META[tier] || DECAY_TIER_META[1];
}

export function pickRitualForDecayTier(
  tier: DecayComplexityTier,
  seedOffset: number = 0
): RunicRitualDefinition {
  const list = RITUAL_CATALOG[tier] || RITUAL_CATALOG[1];
  const idx = ((Math.floor(seedOffset) % list.length) + list.length) % list.length;
  return list[idx];
}

export function classifySwipeDirection(
  dx: number,
  dy: number,
  minDistance: number = 28
): SwipeDirection | null {
  const dist = Math.hypot(dx, dy);
  if (dist < minDistance) return null;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'right' : 'left';
  }
  return dy >= 0 ? 'down' : 'up';
}

export function isPointNearPathNode(
  x: number,
  y: number,
  nodeX: number,
  nodeY: number,
  hitRadius: number
): boolean {
  return Math.hypot(x - nodeX, y - nodeY) <= hitRadius;
}
