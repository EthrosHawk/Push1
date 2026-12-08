import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ArenaId } from '../types/game';
import { getQualityProfile, subscribeGraphicsQuality } from '../utils/perf';

interface FloatingDustMotesLayerProps {
  arena: ArenaId;
  ambientMagic: number;
  maxAmbient: number;
  isSurging?: boolean;
  containerRef?: React.RefObject<HTMLDivElement | null>;
}

type DepthPlane = 'far' | 'mid' | 'near';

interface DustMoteSpec {
  id: number;
  plane: DepthPlane;
  leftPct: number;
  topPct: number;
  sizePx: number;
  driftX: number;
  driftY: number;
  duration: number;
  delay: number;
  baseOpacity: number;
  color: string;
  glowColor: string;
}

interface ArenaDustPalette {
  count: number;
  colors: string[];
  glow: string;
  shaftTint?: string;
}

function getArenaDustPalette(arena: ArenaId): ArenaDustPalette {
  switch (arena) {
    case 'order_library':
      return {
        count: 34,
        colors: ['#fef3c7', '#fde68a', '#f59e0b', '#fcd34d'],
        glow: 'rgba(251, 191, 36, 0.55)',
        shaftTint:
          'linear-gradient(118deg, transparent 14%, rgba(253, 230, 138, 0.065) 30%, transparent 48%, rgba(245, 158, 11, 0.05) 66%, transparent 82%)',
      };
    case 'dean_foggs_office':
      return {
        count: 32,
        colors: ['#fde68a', '#fdba74', '#fbbf24', '#fed7aa'],
        glow: 'rgba(245, 158, 11, 0.52)',
        shaftTint:
          'linear-gradient(124deg, transparent 18%, rgba(251, 191, 36, 0.06) 36%, transparent 56%, rgba(217, 119, 6, 0.045) 74%, transparent 90%)',
      };
    case 'neitherlands_plaza':
      return {
        count: 22,
        colors: ['#e0f2fe', '#a5f3fc', '#c7d2fe'],
        glow: 'rgba(125, 211, 252, 0.45)',
      };
    case 'fillory_clearing':
      return {
        count: 24,
        colors: ['#fef08a', '#bbf7d0', '#6ee7b7'],
        glow: 'rgba(110, 231, 183, 0.45)',
      };
    case 'castle_whitespire':
      return {
        count: 20,
        colors: ['#fecdd3', '#fde68a', '#fda4af'],
        glow: 'rgba(251, 191, 36, 0.4)',
      };
    case 'welters_arena':
      return {
        count: 20,
        colors: ['#bae6fd', '#fde68a', '#7dd3fc'],
        glow: 'rgba(56, 189, 248, 0.42)',
      };
    case 'brakebills_mahogany':
    default:
      return {
        count: 22,
        colors: ['#fef3c7', '#fbbf24', '#fed7aa'],
        glow: 'rgba(245, 158, 11, 0.42)',
      };
  }
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const FloatingDustMotesLayerInner: React.FC<FloatingDustMotesLayerProps> = ({
  arena,
  ambientMagic,
  maxAmbient,
  isSurging = false,
  containerRef,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [qualityProfile, setQualityProfile] = useState(() => getQualityProfile());
  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);
  const pointerRafRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeGraphicsQuality((_, resolved) => {
      setQualityProfile(getQualityProfile(resolved));
    });
  }, []);

  const springX = useSpring(rawPointerX, { stiffness: 42, damping: 22, mass: 0.9 });
  const springY = useSpring(rawPointerY, { stiffness: 42, damping: 22, mass: 0.9 });

  const farX = useTransform(springX, [-1, 1], [-8, 8]);
  const farY = useTransform(springY, [-1, 1], [-6, 6]);
  const midX = useTransform(springX, [-1, 1], [-18, 18]);
  const midY = useTransform(springY, [-1, 1], [-14, 14]);
  const nearX = useTransform(springX, [-1, 1], [-32, 32]);
  const nearY = useTransform(springY, [-1, 1], [-24, 24]);

  const parallaxDisabled = Boolean(prefersReducedMotion) || !qualityProfile.enableParallax;

  useEffect(() => {
    if (parallaxDisabled || typeof window === 'undefined') {
      rawPointerX.set(0);
      rawPointerY.set(0);
      return;
    }

    let latestX = 0;
    let latestY = 0;

    const flushPointer = () => {
      pointerRafRef.current = null;
      const targetEl = containerRef?.current;
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          rawPointerX.set(Math.max(-1, Math.min(1, ((latestX - rect.left) / rect.width - 0.5) * 2)));
          rawPointerY.set(Math.max(-1, Math.min(1, ((latestY - rect.top) / rect.height - 0.5) * 2)));
          return;
        }
      }
      rawPointerX.set((latestX / Math.max(1, window.innerWidth) - 0.5) * 2);
      rawPointerY.set((latestY / Math.max(1, window.innerHeight) - 0.5) * 2);
    };

    const handlePointerMove = (e: PointerEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (pointerRafRef.current === null) {
        pointerRafRef.current = window.requestAnimationFrame(flushPointer);
      }
    };

    const handlePointerLeave = () => {
      if (pointerRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRafRef.current);
        pointerRafRef.current = null;
      }
      rawPointerX.set(0);
      rawPointerY.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    return () => {
      if (pointerRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRafRef.current);
        pointerRafRef.current = null;
      }
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [containerRef, parallaxDisabled, rawPointerX, rawPointerY]);

  const palette = useMemo(() => getArenaDustPalette(arena), [arena]);
  const magicRatio = Math.max(0.15, Math.min(1, ambientMagic / Math.max(1, maxAmbient)));
  const isAcademicChamber = arena === 'order_library' || arena === 'dean_foggs_office';

  const motesByPlane = useMemo(() => {
    const far: DustMoteSpec[] = [];
    const mid: DustMoteSpec[] = [];
    const near: DustMoteSpec[] = [];
    const scaledCount = Math.max(5, Math.round(palette.count * qualityProfile.dustMoteScale));

    for (let i = 0; i < scaledCount; i++) {
      const s1 = seededUnit(i * 7 + 1);
      const s2 = seededUnit(i * 11 + 3);
      const s3 = seededUnit(i * 13 + 5);
      const s4 = seededUnit(i * 17 + 7);
      const s5 = seededUnit(i * 19 + 9);
      const s6 = seededUnit(i * 23 + 11);

      const plane: DepthPlane = s1 < 0.38 ? 'far' : s1 < 0.78 ? 'mid' : 'near';
      const sizePx =
        plane === 'far'
          ? 2.2 + s2 * 1.6
          : plane === 'mid'
          ? 3.4 + s2 * 2.1
          : 5.2 + s2 * 3.0;

      const baseOpacity =
        (plane === 'far' ? 0.24 : plane === 'mid' ? 0.4 : 0.34) *
        (isAcademicChamber ? 1.2 : 0.92);

      const spec: DustMoteSpec = {
        id: i,
        plane,
        leftPct: 4 + s3 * 92,
        topPct: 6 + s4 * 88,
        sizePx,
        driftX: (s5 - 0.5) * (plane === 'near' ? 48 : plane === 'mid' ? 34 : 22),
        driftY: -18 - s6 * (plane === 'near' ? 36 : 24),
        duration: (plane === 'far' ? 16 : plane === 'mid' ? 12 : 9) + s2 * 8,
        delay: s4 * 4.5,
        baseOpacity: Math.min(0.68, baseOpacity),
        color: palette.colors[i % palette.colors.length],
        glowColor: palette.glow,
      };

      if (plane === 'far') far.push(spec);
      else if (plane === 'mid') mid.push(spec);
      else near.push(spec);
    }

    return { far, mid, near };
  }, [palette, isAcademicChamber, qualityProfile.dustMoteScale]);

  if (prefersReducedMotion) return null;

  const renderPlaneMotes = (motes: DustMoteSpec[]) =>
    motes.map((mote) => {
      const intensityOpacity = Math.min(
        0.78,
        mote.baseOpacity * (0.65 + magicRatio * 0.45 + (isSurging ? 0.18 : 0))
      );
      const haloSize = mote.plane === 'near' ? mote.sizePx * 2.2 : mote.sizePx * 1.75;
      const moteVars: React.CSSProperties & Record<string, string | number> = {
        left: `${mote.leftPct}%`,
        top: `${mote.topPct}%`,
        width: `${haloSize}px`,
        height: `${haloSize}px`,
        background: `radial-gradient(circle, ${mote.color} 0%, ${mote.glowColor} 45%, transparent 74%)`,
        '--mote-dx': `${mote.driftX.toFixed(1)}px`,
        '--mote-dy': `${mote.driftY.toFixed(1)}px`,
        '--mote-op': intensityOpacity.toFixed(2),
        '--mote-dur': `${(mote.duration / (isSurging ? 1.25 : 1)).toFixed(2)}s`,
        '--mote-delay': `${mote.delay.toFixed(2)}s`,
      };
      return (
        <span
          key={`${arena}-${mote.id}`}
          style={moteVars}
          className="absolute rounded-full animate-dust-mote"
        />
      );
    });

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-[4] pointer-events-none overflow-hidden"
    >
      {/* Faint diagonal sunlit / candlelit air shaft in Library & Dean Fogg's Office */}
      {palette.shaftTint && (
        <motion.div
          style={{ x: farX, y: farY, backgroundImage: palette.shaftTint }}
          className="absolute -inset-6 mix-blend-screen opacity-75 will-change-transform"
        />
      )}

      {/* Far Depth Dust Plane */}
      <motion.div
        style={{ x: farX, y: farY }}
        className="absolute -inset-6 will-change-transform"
      >
        {renderPlaneMotes(motesByPlane.far)}
      </motion.div>

      {/* Mid Depth Dust Plane */}
      <motion.div
        style={{ x: midX, y: midY }}
        className="absolute -inset-8 will-change-transform"
      >
        {renderPlaneMotes(motesByPlane.mid)}
      </motion.div>

      {/* Near Depth Foreground Dust Plane */}
      <motion.div
        style={{ x: nearX, y: nearY }}
        className="absolute -inset-10 will-change-transform"
      >
        {renderPlaneMotes(motesByPlane.near)}
      </motion.div>
    </div>
  );
};

export const FloatingDustMotesLayer = React.memo(FloatingDustMotesLayerInner);
