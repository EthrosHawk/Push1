import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArenaId } from '../types/game';
import { computeArcaneTableDecayLevel } from '../utils/tableDecay';
import { prefersReducedMotionMedia } from '../utils/perf';

export interface TableDecayOverlayHandle {
  /** Calculates a random tabletop coordinate and spawns a new spreading SVG fracture path */
  spawnDynamicFracture: (tierLevel?: number) => void;
  /** Clears all dynamically spawned strain fractures (e.g., on match reset) */
  clearDynamicFractures: () => void;
}

interface TableDecayOverlayProps {
  currentRound: number;
  ambientMagic: number;
  maxAmbient: number;
  isSurging: boolean;
  arena: ArenaId;
  matchArcaneStrain?: number;
  totalMagicConsumed?: number;
  matchSeed?: number;
  /** Optional 0..100 Chaos Gauge percentage (Original Mode: 50% Poker Surge, 80% Reality Snap, 100% Backlash) */
  chaosPercent?: number;
}

type ChaosGlowTier = 0 | 1 | 2 | 3;

interface DynamicSpreadFracture {
  id: string;
  originX: number;
  originY: number;
  mainD: string;
  forkPaths: string[];
  width: number;
  innerWidth: number;
  paletteTier: 1 | 2 | 3;
}

interface ProceduralCrackPath {
  id: string;
  d: string;
  threshold: number;
  growthSpan: number;
  width: number;
  innerWidth: number;
  isVioletStress: boolean;
  depth: 0 | 1 | 2;
}

interface ChaosBranchPath {
  id: string;
  parentThreshold: number;
  originX: number;
  originY: number;
  d: string;
  width: number;
  innerWidth: number;
  chaosTierRequired: 1 | 2 | 3;
  forkOrder: 0 | 1;
  staggerIndex: number;
}

interface ProceduralStressMark {
  id: string;
  d: string;
  threshold: number;
  width: number;
}

interface ChaosTierPalette {
  seamCore: string;
  seamHighlight: string;
  halo: string;
  surgeWave: string;
  sparkFill: string;
  haloMultiplier: number;
  coreBoost: number;
}

const CHAOS_TIER_PALETTES: Record<1 | 2 | 3, ChaosTierPalette> = {
  1: {
    seamCore: 'rgba(192, 132, 252, 0.88)',
    seamHighlight: 'rgba(253, 224, 71, 0.72)',
    halo: 'rgba(168, 85, 247, 0.34)',
    surgeWave: 'rgba(216, 180, 254, 0.78)',
    sparkFill: '#fde047',
    haloMultiplier: 1.38,
    coreBoost: 0.35,
  },
  2: {
    seamCore: 'rgba(232, 121, 249, 0.96)',
    seamHighlight: 'rgba(245, 208, 254, 0.88)',
    halo: 'rgba(192, 38, 211, 0.44)',
    surgeWave: 'rgba(240, 171, 252, 0.92)',
    sparkFill: '#f0abfc',
    haloMultiplier: 1.75,
    coreBoost: 0.62,
  },
  3: {
    seamCore: 'rgba(251, 113, 133, 1)',
    seamHighlight: 'rgba(255, 241, 242, 0.96)',
    halo: 'rgba(225, 29, 72, 0.52)',
    surgeWave: 'rgba(253, 164, 175, 0.98)',
    sparkFill: '#fff1f2',
    haloMultiplier: 2.15,
    coreBoost: 0.92,
  },
};

const ARENA_FISSURE_COLORS: Record<ArenaId, { glow: string; halo: string; secondary: string }> = {
  brakebills_mahogany: {
    glow: 'rgba(245, 158, 11, 0.58)',
    halo: 'rgba(245, 158, 11, 0.24)',
    secondary: 'rgba(234, 88, 12, 0.38)',
  },
  welters_arena: {
    glow: 'rgba(56, 189, 248, 0.62)',
    halo: 'rgba(56, 189, 248, 0.24)',
    secondary: 'rgba(251, 191, 36, 0.38)',
  },
  fillory_clearing: {
    glow: 'rgba(52, 211, 153, 0.58)',
    halo: 'rgba(52, 211, 153, 0.24)',
    secondary: 'rgba(250, 204, 21, 0.35)',
  },
  dean_foggs_office: {
    glow: 'rgba(251, 146, 60, 0.62)',
    halo: 'rgba(251, 146, 60, 0.24)',
    secondary: 'rgba(245, 158, 11, 0.4)',
  },
  neitherlands_plaza: {
    glow: 'rgba(165, 180, 252, 0.65)',
    halo: 'rgba(165, 180, 252, 0.25)',
    secondary: 'rgba(34, 211, 238, 0.42)',
  },
  castle_whitespire: {
    glow: 'rgba(251, 113, 133, 0.6)',
    halo: 'rgba(251, 113, 133, 0.24)',
    secondary: 'rgba(251, 191, 36, 0.42)',
  },
  order_library: {
    glow: 'rgba(250, 204, 21, 0.6)',
    halo: 'rgba(250, 204, 21, 0.24)',
    secondary: 'rgba(217, 119, 6, 0.4)',
  },
};

function createSeededRng(seed: number): () => number {
  let state = (Math.floor(seed) ^ 0x6d2b79f5) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateProceduralCrackWeb(seed: number): {
  cracks: ProceduralCrackPath[];
  chaosBranches: ChaosBranchPath[];
  stressMarks: ProceduralStressMark[];
} {
  const rand = createSeededRng(seed || 104729);
  const cracks: ProceduralCrackPath[] = [];
  const chaosBranches: ChaosBranchPath[] = [];
  const stressMarks: ProceduralStressMark[] = [];

  const clampX = (x: number) => Math.max(8, Math.min(1192, x));
  const clampY = (y: number) => Math.max(8, Math.min(712, y));

  let branchCounter = 0;

  // Sprout jagged Chaos-tier offshoots directly from vertices on existing wood cracks
  const sproutChaosOffshoot = (
    originX: number,
    originY: number,
    baseAngle: number,
    baseWidth: number,
    parentThreshold: number,
    tier: 1 | 2 | 3,
    forkOrder: 0 | 1,
    prefix: string
  ) => {
    const segments = forkOrder === 0 ? (tier === 3 ? 4 : 3) : 2;
    const segLen =
      (forkOrder === 0 ? 28 + tier * 7 : 18 + tier * 4) * (0.78 + rand() * 0.44);
    let x = originX;
    let y = originY;
    let angle = baseAngle;
    const pts: Array<{ x: number; y: number }> = [{ x, y }];

    for (let s = 0; s < segments; s++) {
      angle += (rand() - 0.5) * 0.95;
      const step = segLen * (0.7 + rand() * 0.55);
      x = clampX(x + Math.cos(angle) * step);
      y = clampY(y + Math.sin(angle) * step);
      pts.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });

      // Sub-fork off the newly grown branch for organic lightning-like splitting
      if (forkOrder === 0 && s === 1 && rand() < (tier >= 2 ? 0.78 : 0.55)) {
        const subSign = rand() < 0.5 ? -1 : 1;
        sproutChaosOffshoot(
          x,
          y,
          angle + subSign * (0.5 + rand() * 0.55),
          baseWidth * 0.68,
          parentThreshold,
          tier,
          1,
          `${prefix}_sub`
        );
      }
    }

    const d = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const idx = branchCounter++;
    chaosBranches.push({
      id: `${prefix}_t${tier}_${idx}`,
      parentThreshold,
      originX,
      originY,
      d,
      width: Math.max(1.05, baseWidth * (forkOrder === 0 ? 0.8 : 0.58)),
      innerWidth: Math.max(0.6, baseWidth * (forkOrder === 0 ? 0.42 : 0.3)),
      chaosTierRequired: tier,
      forkOrder,
      staggerIndex: idx % 8,
    });
  };

  const growFracture = (
    startX: number,
    startY: number,
    baseAngle: number,
    segments: number,
    segLen: number,
    baseWidth: number,
    baseThreshold: number,
    depth: 0 | 1 | 2,
    isVioletStress: boolean,
    prefix: string
  ) => {
    let x = startX;
    let y = startY;
    let angle = baseAngle;
    const pts: Array<{ x: number; y: number }> = [{ x, y }];
    const vertexAngles: number[] = [baseAngle];

    for (let i = 0; i < segments; i++) {
      const jitter = (rand() - 0.5) * (depth === 0 ? 0.85 : 1.05);
      angle += jitter;
      const step = segLen * (0.68 + rand() * 0.64);
      x = clampX(x + Math.cos(angle) * step);
      y = clampY(y + Math.sin(angle) * step);
      pts.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
      vertexAngles.push(angle);

      if (depth < 2 && i > 0 && i < segments - 1 && rand() < (depth === 0 ? 0.55 : 0.38)) {
        const forkSign = rand() < 0.5 ? -1 : 1;
        const forkAngle = angle + forkSign * (0.45 + rand() * 0.65);
        growFracture(
          x,
          y,
          forkAngle,
          Math.max(2, segments - 2),
          segLen * 0.72,
          baseWidth * 0.68,
          Math.min(0.92, baseThreshold + 0.08 + rand() * 0.14),
          (depth + 1) as 1 | 2,
          isVioletStress || rand() < 0.5,
          `${prefix}_f${i}`
        );
      }
    }

    const clampedThreshold = Math.max(0.015, Math.min(0.92, baseThreshold));
    const d = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    cracks.push({
      id: prefix,
      d,
      threshold: clampedThreshold,
      growthSpan: depth === 0 ? 0.24 : depth === 1 ? 0.2 : 0.16,
      width: Math.max(1.2, baseWidth),
      innerWidth: Math.max(0.65, baseWidth * 0.38),
      isVioletStress,
      depth,
    });

    // Attach progressive Chaos-tier branching offshoots onto existing primary & secondary cracks
    if (depth === 0 && pts.length >= 3) {
      const midIdx = Math.max(1, Math.floor(pts.length * 0.5));
      const tipIdx = pts.length - 1;
      const midPt = pts[midIdx];
      const tipPt = pts[tipIdx];
      const midAngle = vertexAngles[midIdx];
      const tipAngle = vertexAngles[tipIdx];

      // Tier 1 (50%+ Chaos / Decay T2): First-wave branch splits from crack mid-joint
      const sign1 = rand() < 0.5 ? -1 : 1;
      sproutChaosOffshoot(
        midPt.x,
        midPt.y,
        midAngle + sign1 * (0.52 + rand() * 0.45),
        baseWidth * 0.74,
        clampedThreshold,
        1,
        0,
        `${prefix}_cb1`
      );

      // Tier 2 (80%+ Chaos Reality Snap / Decay T3): Dual forks erupt from crack tip & opposite flank
      const sign2 = -sign1;
      sproutChaosOffshoot(
        tipPt.x,
        tipPt.y,
        tipAngle + sign2 * (0.35 + rand() * 0.48),
        baseWidth * 0.68,
        clampedThreshold,
        2,
        0,
        `${prefix}_cb2a`
      );
      if (rand() < 0.65) {
        const elbowIdx = Math.max(1, pts.length - 2);
        sproutChaosOffshoot(
          pts[elbowIdx].x,
          pts[elbowIdx].y,
          vertexAngles[elbowIdx] + sign1 * (0.65 + rand() * 0.45),
          baseWidth * 0.62,
          clampedThreshold,
          2,
          0,
          `${prefix}_cb2b`
        );
      }

      // Tier 3 (100% Chaos Backlash / Critical Overload): High-voltage spiderweb splinter off tip
      sproutChaosOffshoot(
        tipPt.x,
        tipPt.y,
        tipAngle + sign1 * (0.3 + rand() * 0.55),
        baseWidth * 0.64,
        clampedThreshold,
        3,
        0,
        `${prefix}_cb3`
      );
    } else if (depth === 1 && pts.length >= 2 && rand() < 0.55) {
      const tipIdx = pts.length - 1;
      const tipPt = pts[tipIdx];
      const tipAngle = vertexAngles[tipIdx];
      const tierForFork: 2 | 3 = rand() < 0.55 ? 2 : 3;
      const forkSign = rand() < 0.5 ? -1 : 1;
      sproutChaosOffshoot(
        tipPt.x,
        tipPt.y,
        tipAngle + forkSign * (0.4 + rand() * 0.55),
        baseWidth * 0.72,
        clampedThreshold,
        tierForFork,
        0,
        `${prefix}_cb_d1`
      );
    }
  };

  const centerRoots = 7;
  for (let i = 0; i < centerRoots; i++) {
    const theta = (i / centerRoots) * Math.PI * 2 + (rand() - 0.5) * 0.42;
    const rx = 185 + rand() * 55;
    const ry = 115 + rand() * 38;
    const sx = 600 + Math.cos(theta) * rx;
    const sy = 360 + Math.sin(theta) * ry;
    const tierThreshold = 0.025 + (i / centerRoots) * 0.46 + rand() * 0.1;
    growFracture(
      sx,
      sy,
      theta + (rand() - 0.5) * 0.28,
      4 + Math.floor(rand() * 3),
      44 + rand() * 20,
      2.6 + rand() * 0.9,
      tierThreshold,
      0,
      i % 2 === 0 || rand() < 0.45,
      `center_${i}`
    );
  }

  const edgeAnchors: Array<{ x: number; y: number; angle: number }> = [
    { x: 18 + rand() * 30, y: 20 + rand() * 26, angle: 0.55 },
    { x: 1182 - rand() * 30, y: 20 + rand() * 26, angle: Math.PI - 0.55 },
    { x: 18 + rand() * 30, y: 700 - rand() * 26, angle: -0.55 },
    { x: 1182 - rand() * 30, y: 700 - rand() * 26, angle: -Math.PI + 0.55 },
    { x: 280 + rand() * 140, y: 12, angle: Math.PI * 0.5 + (rand() - 0.5) * 0.4 },
    { x: 780 + rand() * 140, y: 12, angle: Math.PI * 0.5 + (rand() - 0.5) * 0.4 },
    { x: 280 + rand() * 140, y: 708, angle: -Math.PI * 0.5 + (rand() - 0.5) * 0.4 },
    { x: 780 + rand() * 140, y: 708, angle: -Math.PI * 0.5 + (rand() - 0.5) * 0.4 },
    { x: 14, y: 240 + rand() * 220, angle: (rand() - 0.5) * 0.45 },
    { x: 1186, y: 240 + rand() * 220, angle: Math.PI + (rand() - 0.5) * 0.45 },
  ];

  edgeAnchors.forEach((anchor, idx) => {
    const tierThreshold = 0.06 + (idx / edgeAnchors.length) * 0.56 + rand() * 0.1;
    growFracture(
      anchor.x,
      anchor.y,
      anchor.angle,
      4 + Math.floor(rand() * 3),
      46 + rand() * 22,
      2.5 + rand() * 1.1,
      tierThreshold,
      0,
      idx % 2 === 1 || rand() < 0.4,
      `edge_${idx}`
    );
  });

  // Graduated radial wood stress splinters etched along the central arcane perimeter
  const stressCount = 14;
  for (let i = 0; i < stressCount; i++) {
    const theta = (i / stressCount) * Math.PI * 2 + (rand() - 0.5) * 0.18;
    const rInnerX = 192 + rand() * 26;
    const rInnerY = 122 + rand() * 18;
    const len = 26 + rand() * 34;
    const sx = Math.round((600 + Math.cos(theta) * rInnerX) * 10) / 10;
    const sy = Math.round((360 + Math.sin(theta) * rInnerY) * 10) / 10;
    const midAngle = theta + (rand() - 0.5) * 0.35;
    const mx = Math.round((sx + Math.cos(midAngle) * (len * 0.52)) * 10) / 10;
    const my = Math.round((sy + Math.sin(midAngle) * (len * 0.52)) * 10) / 10;
    const endAngle = midAngle + (rand() - 0.5) * 0.45;
    const ex = Math.round((mx + Math.cos(endAngle) * (len * 0.55)) * 10) / 10;
    const ey = Math.round((my + Math.sin(endAngle) * (len * 0.55)) * 10) / 10;

    stressMarks.push({
      id: `stress_${i}`,
      d: `M ${sx} ${sy} L ${mx} ${my} L ${ex} ${ey}`,
      threshold: 0.03 + (i / stressCount) * 0.68,
      width: 1.1 + rand() * 0.9,
    });
  }

  return { cracks, chaosBranches, stressMarks };
}

const CRACK_GROWTH_EASE = [0.22, 1, 0.36, 1] as const;
const MAX_DYNAMIC_FRACTURES = 24;

function createRandomDynamicFracture(tierLevel: number): DynamicSpreadFracture {
  const clampX = (x: number) => Math.max(14, Math.min(1186, x));
  const clampY = (y: number) => Math.max(14, Math.min(706, y));

  // Pick a random coordinate on the wood tabletop, favoring visible outer & mid-table wood regions
  const angleAroundCenter = Math.random() * Math.PI * 2;
  const ringBias = Math.random();
  const radiusScale = ringBias < 0.72 ? 0.58 + Math.random() * 0.38 : 0.28 + Math.random() * 0.32;
  const originX = Math.round(clampX(600 + Math.cos(angleAroundCenter) * (540 * radiusScale)) * 10) / 10;
  const originY = Math.round(clampY(360 + Math.sin(angleAroundCenter) * (315 * radiusScale)) * 10) / 10;

  // Direction points organically inward or tangentially across the wood grain
  let angle =
    angleAroundCenter +
    Math.PI * (Math.random() < 0.5 ? 0.75 : -0.75) +
    (Math.random() - 0.5) * 1.1;

  const intensityTier: 1 | 2 | 3 = tierLevel >= 6 ? 3 : tierLevel >= 3 ? 2 : 1;
  const segments = 4 + Math.floor(Math.random() * 3) + (intensityTier >= 3 ? 1 : 0);
  const baseStepLen = 30 + intensityTier * 7;

  let x = originX;
  let y = originY;
  const pts: Array<{ x: number; y: number }> = [{ x, y }];
  const forkPaths: string[] = [];

  for (let i = 0; i < segments; i++) {
    angle += (Math.random() - 0.5) * 0.92;
    const step = baseStepLen * (0.68 + Math.random() * 0.62);
    x = Math.round(clampX(x + Math.cos(angle) * step) * 10) / 10;
    y = Math.round(clampY(y + Math.sin(angle) * step) * 10) / 10;
    pts.push({ x, y });

    // Spawn 1–2 jagged offshoot branches along the new fracture path
    if (i > 0 && i < segments - 1 && forkPaths.length < 2 && Math.random() < 0.58 + intensityTier * 0.1) {
      const forkSign = Math.random() < 0.5 ? -1 : 1;
      let forkAngle = angle + forkSign * (0.45 + Math.random() * 0.62);
      let fx = x;
      let fy = y;
      const forkPts: Array<{ x: number; y: number }> = [{ x: fx, y: fy }];
      const forkSegs = 2 + (intensityTier >= 2 && Math.random() < 0.6 ? 1 : 0);
      for (let f = 0; f < forkSegs; f++) {
        forkAngle += (Math.random() - 0.5) * 0.85;
        const fStep = (20 + intensityTier * 4) * (0.7 + Math.random() * 0.55);
        fx = Math.round(clampX(fx + Math.cos(forkAngle) * fStep) * 10) / 10;
        fy = Math.round(clampY(fy + Math.sin(forkAngle) * fStep) * 10) / 10;
        forkPts.push({ x: fx, y: fy });
      }
      forkPaths.push(forkPts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' '));
    }
  }

  const mainD = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const width = 2.1 + intensityTier * 0.45 + Math.random() * 0.55;

  return {
    id: `dyn_frac_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    originX,
    originY,
    mainD,
    forkPaths,
    width,
    innerWidth: Math.max(0.8, width * 0.42),
    paletteTier: intensityTier,
  };
}

const TableDecayOverlayInner = forwardRef<TableDecayOverlayHandle, TableDecayOverlayProps>(
  (
    {
      currentRound,
      ambientMagic,
      maxAmbient,
      isSurging,
      arena,
      matchArcaneStrain = 0,
      totalMagicConsumed = 0,
      matchSeed = 133742,
      chaosPercent,
    },
    ref
  ) => {
    const prefersReducedMotion = prefersReducedMotionMedia();
    const { cracks: proceduralCracks, chaosBranches, stressMarks } = useMemo(
      () => generateProceduralCrackWeb(matchSeed),
      [matchSeed]
    );
    const [dynamicFractures, setDynamicFractures] = useState<DynamicSpreadFracture[]>([]);

    const spawnDynamicFracture = useCallback((tierLevel: number = 1) => {
      const nextFracture = createRandomDynamicFracture(tierLevel);
      setDynamicFractures((prev) => [...prev.slice(-(MAX_DYNAMIC_FRACTURES - 1)), nextFracture]);
    }, []);

    const clearDynamicFractures = useCallback(() => {
      setDynamicFractures([]);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        spawnDynamicFracture,
        clearDynamicFractures,
      }),
      [spawnDynamicFracture, clearDynamicFractures]
    );

  const { decayLevel, decayTier, effectiveStress: baseEffectiveStress } =
    computeArcaneTableDecayLevel({
      currentRound,
      ambientMagic,
      maxAmbient,
      isSurging,
      matchArcaneStrain,
      totalMagicConsumed,
    });

  // Normalized 0..1 Chaos Gauge level when supplied (Original Mode)
  const chaosRatio =
    typeof chaosPercent === 'number'
      ? Math.max(0, Math.min(1, chaosPercent / 100))
      : null;

  // Unified Chaos Glow Tier:
  // Original Mode: 0 (<50%), 1 (50%+ Poker Surge), 2 (80%+ Reality Snap), 3 (100% Backlash)
  // Brakebills Mode: mirrors Arcane Decay Tier (T1 -> 0, T2 -> 1, T3 -> 2, T3 + Surging/High Strain -> 3)
  const chaosTier: ChaosGlowTier =
    chaosPercent !== undefined
      ? chaosPercent >= 100
        ? 3
        : chaosPercent >= 80
        ? 2
        : chaosPercent >= 50
        ? 1
        : 0
      : decayTier === 3 && (isSurging || baseEffectiveStress >= 0.72)
      ? 3
      : decayTier === 3
      ? 2
      : decayTier === 2
      ? 1
      : 0;

  // Detect upward Chaos tier transitions to fire an incandescent fracture branching & glow surge
  const [tierUpBurst, setTierUpBurst] = useState<{
    id: number;
    tier: 1 | 2 | 3;
  } | null>(null);
  const prevTierRef = useRef<ChaosGlowTier>(chaosTier);
  const prevSeedRef = useRef<number>(matchSeed);
  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (prevSeedRef.current !== matchSeed) {
      prevSeedRef.current = matchSeed;
      prevTierRef.current = chaosTier;
      setTierUpBurst(null);
      setDynamicFractures([]);
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
        burstTimerRef.current = null;
      }
      return;
    }

    if (chaosTier > prevTierRef.current && chaosTier >= 1) {
      const nextTier = chaosTier as 1 | 2 | 3;
      const burstId = Date.now();
      setTierUpBurst({ id: burstId, tier: nextTier });
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
      burstTimerRef.current = window.setTimeout(
        () => {
          setTierUpBurst((curr) => (curr?.id === burstId ? null : curr));
          burstTimerRef.current = null;
        },
        prefersReducedMotion ? 420 : 1650
      );
    }
    prevTierRef.current = chaosTier;
  }, [chaosTier, matchSeed, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  const effectiveStress = Math.min(
    1,
    Math.max(
      baseEffectiveStress,
      chaosRatio !== null ? chaosRatio * 0.92 : 0,
      chaosTier === 3 ? 0.98 : chaosTier === 2 ? 0.78 : chaosTier === 1 ? 0.48 : 0
    )
  );

  const effectiveDecayLevel = Math.min(
    1,
    Math.max(
      decayLevel,
      chaosRatio !== null && chaosRatio > 0 ? Math.min(1, 0.16 + chaosRatio * 0.84) : 0
    )
  );

  const activeTierPalette: ChaosTierPalette | null =
    chaosTier >= 1 ? CHAOS_TIER_PALETTES[chaosTier as 1 | 2 | 3] : null;
  const burstPalette: ChaosTierPalette | null = tierUpBurst
    ? CHAOS_TIER_PALETTES[tierUpBurst.tier]
    : null;

  const colors = ARENA_FISSURE_COLORS[arena] || ARENA_FISSURE_COLORS.brakebills_mahogany;
  const decayVisibility =
    effectiveDecayLevel > 0.015 ? Math.min(1, 0.24 + effectiveDecayLevel * 0.76) : 0;

  const stressAuraOpacity =
    effectiveStress > 0.01
      ? Math.min(0.94, 0.14 + effectiveStress * 0.72 + chaosTier * 0.04)
      : 0;

  // Higher Chaos tiers visibly push existing cracks slightly farther outward in addition to sprouting branches
  const tierCrackExtensionBoost = chaosTier * 0.085;
  const crackRevealProgress = Math.min(
    1,
    Math.max(effectiveDecayLevel, effectiveStress * 0.58) + tierCrackExtensionBoost
  );
  const ringRevealFraction = Math.min(1, effectiveStress * 1.15);
  const haloBoost = (isSurging ? 1.35 : 1) * (activeTierPalette ? activeTierPalette.haloMultiplier : 1);

  const growthDuration = prefersReducedMotion ? 0.18 : 0.92;
  const stressRingOpacity =
    effectiveStress > 0.01 ? Math.min(0.95, 0.2 + effectiveStress * 0.75) : 0;

  const filterId = `chaos-crack-glow-${matchSeed}`;
  const isTierUpActive = tierUpBurst !== null;

  return (
    <div
      aria-hidden="true"
      data-chaos-tier={chaosTier}
      className="absolute inset-0 z-[4] pointer-events-none overflow-hidden"
    >
      {/* Arcane Stress Violet / Chaos Tier Table-Surface Glow */}
      <motion.div
        animate={{ opacity: stressAuraOpacity }}
        transition={{ duration: prefersReducedMotion ? 0.15 : 0.85, ease: CRACK_GROWTH_EASE }}
        className="absolute inset-0 animate-arcane-stress-pulse"
        style={{
          background:
            chaosTier >= 3
              ? `radial-gradient(ellipse 86% 80% at 50% 50%, rgba(225, 29, 72, ${(
                  0.07 +
                  effectiveStress * 0.16
                ).toFixed(3)}) 0%, rgba(168, 85, 247, ${(
                  0.08 +
                  effectiveStress * 0.18
                ).toFixed(3)}) 58%, rgba(244, 63, 94, ${(
                  0.14 +
                  effectiveStress * 0.26
                ).toFixed(3)}) 100%)`
              : chaosTier === 2
              ? `radial-gradient(ellipse 84% 78% at 50% 50%, rgba(192, 38, 211, ${(
                  0.06 +
                  effectiveStress * 0.15
                ).toFixed(3)}) 0%, rgba(139, 92, 246, ${(
                  0.07 +
                  effectiveStress * 0.17
                ).toFixed(3)}) 58%, rgba(232, 121, 249, ${(
                  0.13 +
                  effectiveStress * 0.26
                ).toFixed(3)}) 100%)`
              : `radial-gradient(ellipse 84% 78% at 50% 50%, rgba(139, 92, 246, ${(
                  0.04 +
                  effectiveStress * 0.14
                ).toFixed(3)}) 0%, rgba(124, 58, 237, ${(
                  0.06 +
                  effectiveStress * 0.16
                ).toFixed(3)}) 58%, rgba(167, 139, 250, ${(
                  0.12 +
                  effectiveStress * 0.26
                ).toFixed(3)}) 100%)`,
          boxShadow: `inset 0 0 ${Math.round(36 + effectiveStress * 54 + chaosTier * 14)}px ${
            chaosTier >= 3
              ? `rgba(244, 63, 94, ${(0.22 + effectiveStress * 0.32).toFixed(3)})`
              : chaosTier === 2
              ? `rgba(217, 70, 239, ${(0.18 + effectiveStress * 0.34).toFixed(3)})`
              : `rgba(139, 92, 246, ${(0.14 + effectiveStress * 0.34).toFixed(3)})`
          }`,
          mixBlendMode: 'screen',
        }}
      />

      {/* Ephemeral Chaos Tier-Up Shockwave Glow across the Wood Surface */}
      <AnimatePresence>
        {tierUpBurst && burstPalette && (
          <motion.div
            key={`tier-shock-${tierUpBurst.id}`}
            initial={{
              opacity: 0,
              scale: prefersReducedMotion ? 1 : 0.84,
            }}
            animate={{
              opacity: [0, 0.42 + tierUpBurst.tier * 0.08, 0.16, 0],
              scale: prefersReducedMotion ? 1 : [0.84, 1.03, 1.08],
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.38 : 1.45,
              ease: CRACK_GROWTH_EASE,
            }}
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 74% 68% at 50% 50%, ${burstPalette.surgeWave} 0%, ${burstPalette.halo} 48%, transparent 82%)`,
              mixBlendMode: 'screen',
            }}
          />
        )}
      </AnimatePresence>

      {/* Subtle Weathered Wood Patina & Stress Vignette */}
      <motion.div
        animate={{ opacity: decayVisibility }}
        transition={{ duration: prefersReducedMotion ? 0.15 : 0.95, ease: CRACK_GROWTH_EASE }}
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, rgba(18, 8, 4, ${(
            effectiveDecayLevel * 0.08
          ).toFixed(3)}) 28%, rgba(8, 3, 2, ${(effectiveDecayLevel * 0.34).toFixed(3)}) 100%)`,
          mixBlendMode: 'multiply',
        }}
      />

      {/* Scorch & Arcane Stress Halo around Center Table Arena */}
      <motion.div
        animate={{
          opacity: decayVisibility * effectiveDecayLevel * (isSurging || chaosTier >= 2 ? 0.95 : 0.65),
        }}
        transition={{ duration: prefersReducedMotion ? 0.15 : 0.9, ease: CRACK_GROWTH_EASE }}
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${colors.secondary.replace(
            /0\.\d+/,
            (0.06 + effectiveDecayLevel * 0.09).toFixed(2)
          )} 0%, transparent 56%)`,
          mixBlendMode: 'screen',
        }}
      />

      {/* Procedurally Generated Mahogany Crack, Chaos Branching & Luminous Fissure SVG Layer */}
      <svg
        key={matchSeed}
        viewBox="0 0 1200 720"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur
              stdDeviation={chaosTier >= 3 ? 3.2 : chaosTier === 2 ? 2.4 : 1.7}
              result="blur"
            />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Central Arcane Stress Rings that grow incrementally as stress climbs */}
        <motion.g
          className="animate-arcane-stress-pulse"
          animate={{ opacity: stressRingOpacity }}
          transition={{ duration: growthDuration, ease: CRACK_GROWTH_EASE }}
        >
          <g
            fill="none"
            stroke={
              activeTierPalette
                ? activeTierPalette.halo
                : `rgba(139, 92, 246, ${(0.14 + effectiveStress * 0.24).toFixed(3)})`
            }
          >
            <motion.ellipse
              cx="600"
              cy="360"
              rx="228"
              ry="148"
              initial={{ pathLength: 0 }}
              animate={{
                pathLength: ringRevealFraction,
                strokeWidth: (4.2 + effectiveStress * 3.5) * Math.min(2.2, haloBoost),
              }}
              transition={{ duration: growthDuration, ease: CRACK_GROWTH_EASE }}
            />
            <motion.ellipse
              cx="600"
              cy="360"
              rx="182"
              ry="114"
              strokeDasharray="10 14"
              initial={{ pathLength: 0 }}
              animate={{
                pathLength: ringRevealFraction,
                strokeWidth: (3.2 + effectiveStress * 2.4) * Math.min(2.2, haloBoost),
              }}
              transition={{ duration: growthDuration * 1.1, ease: CRACK_GROWTH_EASE }}
            />
          </g>
          <g
            fill="none"
            stroke={
              activeTierPalette
                ? activeTierPalette.seamCore
                : `rgba(167, 139, 250, ${(0.24 + effectiveStress * 0.56).toFixed(3)})`
            }
          >
            <motion.ellipse
              cx="600"
              cy="360"
              rx="228"
              ry="148"
              initial={{ pathLength: 0 }}
              animate={{
                pathLength: ringRevealFraction,
                strokeWidth: 1.1 + effectiveStress * 1.1 + chaosTier * 0.22,
              }}
              transition={{ duration: growthDuration, ease: CRACK_GROWTH_EASE }}
            />
            <motion.ellipse
              cx="600"
              cy="360"
              rx="182"
              ry="114"
              strokeDasharray="10 14"
              stroke={
                activeTierPalette
                  ? activeTierPalette.seamHighlight
                  : `rgba(192, 132, 252, ${(0.2 + effectiveStress * 0.48).toFixed(3)})`
              }
              initial={{ pathLength: 0 }}
              animate={{
                pathLength: ringRevealFraction,
                strokeWidth: 0.9 + effectiveStress * 0.85 + chaosTier * 0.18,
              }}
              transition={{ duration: growthDuration * 1.1, ease: CRACK_GROWTH_EASE }}
            />
          </g>
        </motion.g>

        {/* Graduated Radial Stress Splinters */}
        <g>
          {stressMarks.map((mark) => {
            const markProgress = Math.max(
              0,
              Math.min(1, (crackRevealProgress - mark.threshold) / 0.22)
            );
            const isVisible = markProgress > 0.005;
            const markOpacity = isVisible
              ? (0.2 + markProgress * 0.8) *
                Math.min(0.95, 0.24 + crackRevealProgress * 0.65 + chaosTier * 0.08)
              : 0;
            const markColor = activeTierPalette
              ? activeTierPalette.seamCore
              : effectiveStress > 0.22
              ? `rgba(192, 132, 252, ${(0.25 + effectiveStress * 0.55).toFixed(2)})`
              : colors.secondary;

            return (
              <motion.path
                key={mark.id}
                d={mark.d}
                fill="none"
                stroke={markColor}
                strokeWidth={mark.width + chaosTier * 0.22}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: markProgress,
                  opacity: markOpacity,
                }}
                transition={{
                  pathLength: { duration: growthDuration, ease: CRACK_GROWTH_EASE },
                  opacity: { duration: prefersReducedMotion ? 0.15 : 0.65, ease: 'easeOut' },
                }}
              />
            );
          })}
        </g>

        {/* Existing Wood Fractures & Intensifying Luminous Fissure Seams */}
        <g>
          {proceduralCracks.map((crack) => {
            const localProgress = Math.max(
              0,
              Math.min(1, (crackRevealProgress - crack.threshold) / crack.growthSpan)
            );
            const hasStarted = localProgress > 0.005;

            const showChaosGlow = chaosTier >= 1;
            const showVioletTint =
              showChaosGlow ||
              (effectiveStress > 0.01 && (crack.isVioletStress || effectiveStress > 0.35));

            const seamStroke = activeTierPalette
              ? activeTierPalette.seamCore
              : showVioletTint
              ? `rgba(${crack.depth === 0 ? '167, 139, 250' : '192, 132, 252'}, ${(
                  0.28 +
                  effectiveStress * 0.56
                ).toFixed(2)})`
              : crack.depth === 2
              ? colors.secondary
              : colors.glow;

            const haloStroke = activeTierPalette
              ? activeTierPalette.halo
              : showVioletTint
              ? `rgba(139, 92, 246, ${(0.14 + effectiveStress * 0.24).toFixed(2)})`
              : colors.halo;

            const grooveOpacity = hasStarted
              ? (0.22 + localProgress * 0.78) *
                (decayVisibility > 0
                  ? Math.min(1, 0.42 + effectiveDecayLevel * 0.58)
                  : Math.min(0.65, effectiveStress * 0.6))
              : 0;

            const baseSeamOpacity = hasStarted
              ? (0.2 + localProgress * 0.8) *
                (showChaosGlow
                  ? Math.min(1, 0.44 + effectiveStress * 0.46 + chaosTier * 0.12)
                  : showVioletTint
                  ? Math.min(0.95, 0.28 + effectiveStress * 0.65)
                  : Math.min(0.9, 0.34 + effectiveDecayLevel * 0.54))
              : 0;

            const coreWidth =
              (showVioletTint ? crack.innerWidth + effectiveStress * 0.45 : crack.innerWidth) +
              (activeTierPalette ? activeTierPalette.coreBoost : 0);

            const haloWidth =
              coreWidth *
              (isSurging ? 3.4 : 2.6) *
              (activeTierPalette ? activeTierPalette.haloMultiplier : 1) *
              (isTierUpActive ? 1.32 : 1);

            const pathDuration = prefersReducedMotion
              ? 0.18
              : crack.depth === 0
              ? 1.05
              : crack.depth === 1
              ? 0.88
              : 0.74;

            const pulseClass =
              hasStarted && !prefersReducedMotion
                ? chaosTier >= 2
                  ? 'animate-crack-pulse-intense'
                  : crack.depth > 0 || showVioletTint
                  ? 'animate-crack-pulse'
                  : undefined
                : undefined;

            return (
              <g key={crack.id}>
                {/* Deep carved wood fissure */}
                <motion.path
                  d={crack.d}
                  fill="none"
                  stroke="#060201"
                  strokeWidth={crack.width + chaosTier * 0.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: localProgress,
                    opacity: grooveOpacity,
                  }}
                  transition={{
                    pathLength: { duration: pathDuration, ease: CRACK_GROWTH_EASE },
                    opacity: { duration: prefersReducedMotion ? 0.15 : 0.6, ease: 'easeOut' },
                  }}
                />
                {/* Soft outer seam halo — widens & brightens on Chaos tier-ups */}
                <motion.path
                  d={crack.d}
                  fill="none"
                  stroke={haloStroke}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={chaosTier >= 2 && hasStarted ? `url(#${filterId})` : undefined}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: localProgress,
                    opacity: Math.min(1, baseSeamOpacity * (chaosTier >= 2 ? 0.92 : 0.72)),
                    strokeWidth: haloWidth,
                  }}
                  transition={{
                    pathLength: { duration: pathDuration, ease: CRACK_GROWTH_EASE },
                    opacity: { duration: prefersReducedMotion ? 0.15 : 0.55, ease: 'easeOut' },
                    strokeWidth: { duration: prefersReducedMotion ? 0.15 : 0.5, ease: 'easeOut' },
                  }}
                />
                {/* Luminous inner arcane seam */}
                <motion.path
                  d={crack.d}
                  fill="none"
                  stroke={seamStroke}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={pulseClass}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: localProgress,
                    opacity: baseSeamOpacity,
                    strokeWidth: coreWidth,
                  }}
                  transition={{
                    pathLength: { duration: pathDuration, ease: CRACK_GROWTH_EASE },
                    opacity: { duration: prefersReducedMotion ? 0.15 : 0.55, ease: 'easeOut' },
                    strokeWidth: { duration: prefersReducedMotion ? 0.15 : 0.5, ease: 'easeOut' },
                  }}
                />
                {/* Incandescent inner filament at Chaos Tier 2+ */}
                {hasStarted && chaosTier >= 2 && activeTierPalette && (
                  <motion.path
                    d={crack.d}
                    fill="none"
                    stroke={activeTierPalette.seamHighlight}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{
                      pathLength: localProgress,
                      opacity: Math.min(0.95, baseSeamOpacity * (chaosTier >= 3 ? 0.92 : 0.68)),
                      strokeWidth: Math.max(0.55, coreWidth * 0.44),
                    }}
                    transition={{
                      pathLength: { duration: pathDuration, ease: CRACK_GROWTH_EASE },
                      opacity: { duration: prefersReducedMotion ? 0.15 : 0.45, ease: 'easeOut' },
                    }}
                  />
                )}
                {/* Ephemeral Tier-Up Energy Flare pulsing along existing cracks */}
                {hasStarted && tierUpBurst && burstPalette && (
                  <motion.path
                    key={`${crack.id}_surge_${tierUpBurst.id}`}
                    d={crack.d}
                    fill="none"
                    stroke={burstPalette.seamHighlight}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter={`url(#${filterId})`}
                    initial={{
                      pathLength: localProgress,
                      opacity: 0,
                      strokeWidth: coreWidth,
                    }}
                    animate={{
                      pathLength: localProgress,
                      opacity: prefersReducedMotion ? [0, 0.65, 0] : [0, 0.95, 0.5, 0],
                      strokeWidth: prefersReducedMotion
                        ? coreWidth * 1.4
                        : [coreWidth, coreWidth * 2.5, coreWidth * 1.3],
                    }}
                    transition={{
                      duration: prefersReducedMotion ? 0.38 : 1.35,
                      ease: CRACK_GROWTH_EASE,
                    }}
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* Chaos Tier-Up Branching Fissures sprouting outward from existing cracks */}
        <g>
          {chaosBranches.map((branch) => {
            const parentVisible = crackRevealProgress > branch.parentThreshold + 0.04;
            const isUnlocked = chaosTier >= branch.chaosTierRequired && parentVisible;
            const branchPalette =
              CHAOS_TIER_PALETTES[
                Math.max(branch.chaosTierRequired, Math.min(3, chaosTier || 1)) as 1 | 2 | 3
              ];
            const isFreshlyTiered =
              tierUpBurst !== null && tierUpBurst.tier === branch.chaosTierRequired && isUnlocked;

            const branchDelay = prefersReducedMotion
              ? 0
              : branch.forkOrder === 0
              ? branch.staggerIndex * 0.045
              : 0.24 + branch.staggerIndex * 0.04;
            const branchDuration = prefersReducedMotion
              ? 0.16
              : branch.forkOrder === 0
              ? 0.72
              : 0.56;

            return (
              <g key={branch.id}>
                {/* Carved wood splinter groove */}
                <motion.path
                  d={branch.d}
                  fill="none"
                  stroke="#050201"
                  strokeWidth={branch.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: isUnlocked ? 1 : 0,
                    opacity: isUnlocked ? 0.88 : 0,
                  }}
                  transition={{
                    pathLength: {
                      duration: branchDuration,
                      delay: isUnlocked ? branchDelay : 0,
                      ease: CRACK_GROWTH_EASE,
                    },
                    opacity: {
                      duration: prefersReducedMotion ? 0.15 : 0.35,
                      delay: isUnlocked ? branchDelay : 0,
                      ease: 'easeOut',
                    },
                  }}
                />
                {/* Glowing outer halo along the newly branched fissure */}
                <motion.path
                  d={branch.d}
                  fill="none"
                  stroke={branchPalette.halo}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={isUnlocked ? `url(#${filterId})` : undefined}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: isUnlocked ? 1 : 0,
                    opacity: isUnlocked ? (chaosTier >= 2 ? 0.92 : 0.78) : 0,
                    strokeWidth:
                      branch.innerWidth *
                      branchPalette.haloMultiplier *
                      (isFreshlyTiered ? 3.3 : 2.5),
                  }}
                  transition={{
                    pathLength: {
                      duration: branchDuration,
                      delay: isUnlocked ? branchDelay : 0,
                      ease: CRACK_GROWTH_EASE,
                    },
                    opacity: {
                      duration: prefersReducedMotion ? 0.15 : 0.4,
                      delay: isUnlocked ? branchDelay : 0,
                      ease: 'easeOut',
                    },
                    strokeWidth: { duration: 0.45, ease: 'easeOut' },
                  }}
                />
                {/* Luminous Chaos fissure core */}
                <motion.path
                  d={branch.d}
                  fill="none"
                  stroke={branchPalette.seamCore}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={
                    isUnlocked && !prefersReducedMotion
                      ? chaosTier >= 2
                        ? 'animate-crack-pulse-intense'
                        : 'animate-crack-pulse'
                      : undefined
                  }
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: isUnlocked ? 1 : 0,
                    opacity: isUnlocked ? 0.96 : 0,
                    strokeWidth: branch.innerWidth + branchPalette.coreBoost * 0.6,
                  }}
                  transition={{
                    pathLength: {
                      duration: branchDuration,
                      delay: isUnlocked ? branchDelay : 0,
                      ease: CRACK_GROWTH_EASE,
                    },
                    opacity: {
                      duration: prefersReducedMotion ? 0.15 : 0.38,
                      delay: isUnlocked ? branchDelay : 0,
                      ease: 'easeOut',
                    },
                  }}
                />
                {/* White-hot fracture tip filament when newly branching or at Tier 2+ */}
                {isUnlocked && (chaosTier >= 2 || isFreshlyTiered) && (
                  <motion.path
                    d={branch.d}
                    fill="none"
                    stroke={branchPalette.seamHighlight}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{
                      pathLength: 1,
                      opacity: isFreshlyTiered ? [0, 1, 0.72] : chaosTier >= 3 ? 0.85 : 0.58,
                      strokeWidth: Math.max(0.5, branch.innerWidth * 0.5),
                    }}
                    transition={{
                      pathLength: {
                        duration: branchDuration,
                        delay: branchDelay,
                        ease: CRACK_GROWTH_EASE,
                      },
                      opacity: {
                        duration: prefersReducedMotion ? 0.2 : 0.95,
                        delay: branchDelay,
                        ease: 'easeOut',
                      },
                    }}
                  />
                )}
                {/* Splitting junction spark flash right where the new branch tears out of the existing crack */}
                {isFreshlyTiered && branch.forkOrder === 0 && !prefersReducedMotion && (
                  <motion.circle
                    key={`spark_${branch.id}_${tierUpBurst.id}`}
                    cx={branch.originX}
                    cy={branch.originY}
                    r={3.8 + tierUpBurst.tier * 1.1}
                    fill={branchPalette.sparkFill}
                    filter={`url(#${filterId})`}
                    initial={{ opacity: 0, scale: 0.35 }}
                    animate={{
                      opacity: [0, 0.95, 0.45, 0],
                      scale: [0.35, 1.45, 0.9, 0.2],
                    }}
                    transition={{
                      duration: 0.95,
                      delay: branchDelay,
                      ease: CRACK_GROWTH_EASE,
                    }}
                    style={{
                      transformOrigin: `${branch.originX}px ${branch.originY}px`,
                    }}
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* Dynamically Spawned Spreading Fractures triggered when accumulatedArcaneStrain crosses a threshold tier */}
        <g data-dynamic-fracture-count={dynamicFractures.length}>
          {dynamicFractures.map((frac) => {
            const fracPalette = CHAOS_TIER_PALETTES[frac.paletteTier];
            const mainDuration = prefersReducedMotion ? 0.16 : 0.85;
            const forkDuration = prefersReducedMotion ? 0.14 : 0.62;
            const pulseClass = !prefersReducedMotion
              ? frac.paletteTier >= 2
                ? 'animate-crack-pulse-intense'
                : 'animate-crack-pulse'
              : undefined;

            return (
              <g key={frac.id}>
                {/* Deep carved wood split */}
                <motion.path
                  d={frac.mainD}
                  fill="none"
                  stroke="#050201"
                  strokeWidth={frac.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.92 }}
                  transition={{
                    pathLength: { duration: mainDuration, ease: CRACK_GROWTH_EASE },
                    opacity: { duration: prefersReducedMotion ? 0.12 : 0.3, ease: 'easeOut' },
                  }}
                />
                {/* Glowing fissure halo */}
                <motion.path
                  d={frac.mainD}
                  fill="none"
                  stroke={fracPalette.halo}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={`url(#${filterId})`}
                  initial={{ pathLength: 0, opacity: 0, strokeWidth: frac.innerWidth * 3.8 }}
                  animate={{
                    pathLength: 1,
                    opacity: 0.86,
                    strokeWidth: frac.innerWidth * fracPalette.haloMultiplier * 2.4,
                  }}
                  transition={{
                    pathLength: { duration: mainDuration, ease: CRACK_GROWTH_EASE },
                    opacity: { duration: prefersReducedMotion ? 0.14 : 0.4, ease: 'easeOut' },
                    strokeWidth: { duration: 0.7, ease: 'easeOut' },
                  }}
                />
                {/* Luminous arcane fracture core */}
                <motion.path
                  d={frac.mainD}
                  fill="none"
                  stroke={fracPalette.seamCore}
                  strokeWidth={frac.innerWidth + fracPalette.coreBoost * 0.55}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={pulseClass}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.96 }}
                  transition={{
                    pathLength: { duration: mainDuration, ease: CRACK_GROWTH_EASE },
                    opacity: { duration: prefersReducedMotion ? 0.14 : 0.35, ease: 'easeOut' },
                  }}
                />
                {/* White-hot fracture tip flare that settles into a sharp filament */}
                <motion.path
                  d={frac.mainD}
                  fill="none"
                  stroke={fracPalette.seamHighlight}
                  strokeWidth={Math.max(0.55, frac.innerWidth * 0.48)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: 1,
                    opacity: prefersReducedMotion ? 0.55 : [0, 1, 0.52],
                  }}
                  transition={{
                    pathLength: { duration: mainDuration, ease: CRACK_GROWTH_EASE },
                    opacity: { duration: prefersReducedMotion ? 0.2 : 1.15, ease: 'easeOut' },
                  }}
                />

                {/* Spreading offshoot forks from the dynamically spawned crack */}
                {frac.forkPaths.map((forkD, fIdx) => (
                  <g key={`${frac.id}_fork_${fIdx}`}>
                    <motion.path
                      d={forkD}
                      fill="none"
                      stroke="#050201"
                      strokeWidth={Math.max(1.1, frac.width * 0.68)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.85 }}
                      transition={{
                        pathLength: {
                          duration: forkDuration,
                          delay: prefersReducedMotion ? 0 : 0.26 + fIdx * 0.12,
                          ease: CRACK_GROWTH_EASE,
                        },
                        opacity: {
                          duration: prefersReducedMotion ? 0.12 : 0.28,
                          delay: prefersReducedMotion ? 0 : 0.26 + fIdx * 0.12,
                          ease: 'easeOut',
                        },
                      }}
                    />
                    <motion.path
                      d={forkD}
                      fill="none"
                      stroke={fracPalette.halo}
                      strokeWidth={frac.innerWidth * 2.1}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.72 }}
                      transition={{
                        pathLength: {
                          duration: forkDuration,
                          delay: prefersReducedMotion ? 0 : 0.26 + fIdx * 0.12,
                          ease: CRACK_GROWTH_EASE,
                        },
                        opacity: {
                          duration: prefersReducedMotion ? 0.12 : 0.34,
                          delay: prefersReducedMotion ? 0 : 0.26 + fIdx * 0.12,
                          ease: 'easeOut',
                        },
                      }}
                    />
                    <motion.path
                      d={forkD}
                      fill="none"
                      stroke={fracPalette.seamCore}
                      strokeWidth={Math.max(0.65, frac.innerWidth * 0.78)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={pulseClass}
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.9 }}
                      transition={{
                        pathLength: {
                          duration: forkDuration,
                          delay: prefersReducedMotion ? 0 : 0.26 + fIdx * 0.12,
                          ease: CRACK_GROWTH_EASE,
                        },
                        opacity: {
                          duration: prefersReducedMotion ? 0.12 : 0.34,
                          delay: prefersReducedMotion ? 0 : 0.26 + fIdx * 0.12,
                          ease: 'easeOut',
                        },
                      }}
                    />
                  </g>
                ))}

                {/* Origin splitting impact spark right at the random spawn coordinate */}
                {!prefersReducedMotion && (
                  <motion.circle
                    cx={frac.originX}
                    cy={frac.originY}
                    r={4.2 + frac.paletteTier * 1.1}
                    fill={fracPalette.sparkFill}
                    filter={`url(#${filterId})`}
                    initial={{ opacity: 0, scale: 0.3 }}
                    animate={{
                      opacity: [0, 0.95, 0.4, 0],
                      scale: [0.3, 1.55, 0.85, 0.15],
                    }}
                    transition={{
                      duration: 0.9,
                      ease: CRACK_GROWTH_EASE,
                    }}
                    style={{
                      transformOrigin: `${frac.originX}px ${frac.originY}px`,
                    }}
                  />
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
  }
);

TableDecayOverlayInner.displayName = 'TableDecayOverlay';

export const TableDecayOverlay = React.memo(TableDecayOverlayInner);
