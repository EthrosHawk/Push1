import React, { useEffect, useId, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  Variants,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArenaId, MagicDiscipline, TableMaterialTier } from '../types/game';
import { DecayComplexityTier } from '../utils/tableDecay';
import { getDecayTierMeta } from '../utils/runicRituals';
import { getQualityProfile, subscribeGraphicsQuality } from '../utils/perf';

export interface TableMaterialMeta {
  tier: TableMaterialTier;
  rank: 0 | 1 | 2 | 3;
  nameEn: string;
  nameFr: string;
  chronicleNoteEn: string;
  chronicleNoteFr: string;
}

export interface TableEventRipple {
  id: string;
  discipline: MagicDiscipline;
  intensity?: number;
  timestamp: number;
}

export interface TableRitualPulse {
  id: string;
  decayTier: DecayComplexityTier;
  decayLevel: number;
  magicGenerated: number;
  timestamp: number;
}

export interface TableArcaneRipple {
  id: string;
  xPercent: number;
  yPercent: number;
  discipline: MagicDiscipline;
  timestamp: number;
}

const ARCANE_RIPPLE_SVG_SIZE = 320;
const ARCANE_RIPPLE_CENTER = ARCANE_RIPPLE_SVG_SIZE / 2;

const arcaneRipplePrimaryVariants: Variants = {
  initial: {
    scale: 0.22,
    opacity: 0.54,
  },
  propagate: {
    scale: 2.35,
    opacity: [0.54, 0.32, 0],
    transition: {
      scale: {
        duration: 1.35,
        ease: [0.16, 1, 0.3, 1],
      },
      opacity: {
        duration: 1.35,
        times: [0, 0.42, 1],
        ease: 'easeOut',
      },
    },
  },
  reduced: {
    scale: 1,
    opacity: [0.4, 0],
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
};

const arcaneRippleSecondaryVariants: Variants = {
  initial: {
    scale: 0.16,
    opacity: 0.36,
  },
  propagate: {
    scale: 1.88,
    opacity: [0.36, 0.2, 0],
    transition: {
      scale: {
        duration: 1.45,
        delay: 0.14,
        ease: [0.16, 1, 0.3, 1],
      },
      opacity: {
        duration: 1.45,
        delay: 0.14,
        times: [0, 0.46, 1],
        ease: 'easeOut',
      },
    },
  },
  reduced: {
    scale: 1,
    opacity: 0,
  },
};

const DISCIPLINE_RIPPLE_PALETTE: Record<
  MagicDiscipline,
  { hex: string; rgb: string }
> = {
  physical: { hex: '#f59e0b', rgb: '245, 158, 11' },
  knowledge: { hex: '#60a5fa', rgb: '96, 165, 250' },
  illusion: { hex: '#c084fc', rgb: '192, 132, 252' },
  enchantment: { hex: '#f472b6', rgb: '244, 114, 182' },
  natural: { hex: '#34d399', rgb: '52, 211, 153' },
};

export const TABLE_MATERIAL_STAGES: TableMaterialMeta[] = [
  {
    tier: 'mahogany',
    rank: 0,
    nameEn: 'Academy Mahogany',
    nameFr: 'Acajou de l’Académie',
    chronicleNoteEn: 'Polished Academy Mahogany — The table grain gleams under warded candlelight.',
    chronicleNoteFr: 'Acajou Poli de l’Académie — Le bois verni luit sous les chandelles.',
  },
  {
    tier: 'weathered_walnut',
    rank: 1,
    nameEn: 'Weathered Walnut',
    nameFr: 'Noyer Patiné',
    chronicleNoteEn:
      'Table Material Shift (Weathered Walnut): Accumulated Arcane Strain dulls the varnish and etches aged grain across the surface.',
    chronicleNoteFr:
      'Mutation de Table (Noyer Patiné) : La tension arcanique ternit le vernis et creuse le grain du bois.',
  },
  {
    tier: 'ash_driftwood',
    rank: 2,
    nameEn: 'Ashen Driftwood',
    nameFr: 'Bois Flotté Cendré',
    chronicleNoteEn:
      'Table Material Shift (Ashen Driftwood): Sustained spellwork bleaches the timber into pale, silvered driftwood planks.',
    chronicleNoteFr:
      'Mutation de Table (Bois Flotté Cendré) : L’effort magique blanchit les planches en bois flotté argenté.',
  },
  {
    tier: 'charred_driftwood',
    rank: 3,
    nameEn: 'Charred Driftwood',
    nameFr: 'Bois Flotté Carbonisé',
    chronicleNoteEn:
      'Table Material Shift (Charred Driftwood): Extreme Arcane Strain scorches the wood into blackened charcoal driftwood glowing with ember seams!',
    chronicleNoteFr:
      'Mutation de Table (Bois Flotté Carbonisé) : Une tension extrême calcine la table en bois flotté noirci parcouru de braises !',
  },
];

export function computeAccumulatedArcaneStrain(
  matchArcaneStrain: number,
  totalMagicConsumed: number,
  maxAmbient: number
): number {
  const safeMax = Math.max(400, maxAmbient);
  return Math.max(0, matchArcaneStrain * 1.25 + (totalMagicConsumed / safeMax) * 6.5);
}

export function getTableMaterialInfo(accumulatedStrain: number): TableMaterialMeta {
  if (accumulatedStrain >= 7.5) return TABLE_MATERIAL_STAGES[3];
  if (accumulatedStrain >= 4.5) return TABLE_MATERIAL_STAGES[2];
  if (accumulatedStrain >= 2.0) return TABLE_MATERIAL_STAGES[1];
  return TABLE_MATERIAL_STAGES[0];
}

const ARENA_VIGNETTE_GRADIENTS: Record<ArenaId, string> = {
  welters_arena:
    'radial-gradient(circle at center, rgba(14, 52, 88, 0.56) 0%, rgba(7, 13, 28, 0.94) 100%)',
  fillory_clearing:
    'radial-gradient(circle at center, rgba(14, 72, 42, 0.54) 0%, rgba(4, 24, 14, 0.94) 100%)',
  dean_foggs_office:
    'radial-gradient(circle at center, rgba(72, 42, 16, 0.52) 0%, rgba(18, 10, 6, 0.94) 100%)',
  neitherlands_plaza:
    'radial-gradient(circle at center, rgba(30, 27, 82, 0.56) 0%, rgba(6, 7, 22, 0.95) 100%)',
  castle_whitespire:
    'radial-gradient(circle at center, rgba(88, 22, 36, 0.52) 0%, rgba(28, 16, 20, 0.94) 100%)',
  order_library:
    'radial-gradient(circle at center, rgba(72, 48, 14, 0.52) 0%, rgba(16, 10, 4, 0.94) 100%)',
  brakebills_mahogany:
    'radial-gradient(circle at center, rgba(30, 20, 15, 0.36) 0%, rgba(10, 6, 4, 0.92) 100%)',
};

interface TableSurfaceMaterialProps {
  arena: ArenaId;
  materialTier: TableMaterialTier;
  isSurging: boolean;
  tableBgUrl: string;
  eventRipple?: TableEventRipple | null;
  ritualPulse?: TableRitualPulse | null;
  arcaneRipples?: TableArcaneRipple[];
  containerRef?: React.RefObject<HTMLDivElement | null>;
}

const RIPPLE_DURATION_MS = 2000;

const TableSurfaceMaterialInner: React.FC<TableSurfaceMaterialProps> = ({
  arena,
  materialTier,
  isSurging,
  tableBgUrl,
  eventRipple = null,
  ritualPulse = null,
  arcaneRipples = [],
  containerRef,
}) => {
  const rawFilterId = useId().replace(/:/g, '_');
  const rippleFilterId = `tableWoodRipple_${rawFilterId}`;
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const [isDistorting, setIsDistorting] = useState<boolean>(false);
  const [qualityProfile, setQualityProfile] = useState(() => getQualityProfile());

  useEffect(() => {
    return subscribeGraphicsQuality((_, resolved) => {
      setQualityProfile(getQualityProfile(resolved));
    });
  }, []);

  // 3D Depth Parallax (Accelerometer -> devicemotion -> deviceorientation -> pointer fallback)
  const prefersReducedMotion = useReducedMotion();
  const parallaxDisabled = Boolean(prefersReducedMotion) || !qualityProfile.enableParallax;
  const [parallaxSource, setParallaxSource] = useState<
    'pointer' | 'accelerometer' | 'orientation'
  >('pointer');
  const rawTiltX = useMotionValue(0); // -1..1 horizontal tilt
  const rawTiltY = useMotionValue(0); // -1..1 vertical tilt
  const springTiltX = useSpring(rawTiltX, { stiffness: 65, damping: 20, mass: 0.8 });
  const springTiltY = useSpring(rawTiltY, { stiffness: 65, damping: 20, mass: 0.8 });

  // Multi-plane 3D transforms for subtle timber & inlay depth
  const woodX = useTransform(springTiltX, [-1, 1], [-12, 12]);
  const woodY = useTransform(springTiltY, [-1, 1], [-9, 9]);
  const woodRotateY = useTransform(springTiltX, [-1, 1], [-2.2, 2.2]);
  const woodRotateX = useTransform(springTiltY, [-1, 1], [2.2, -2.2]);

  const inlayX = useTransform(springTiltX, [-1, 1], [-20, 20]);
  const inlayY = useTransform(springTiltY, [-1, 1], [-14, 14]);
  const sheenX = useTransform(springTiltX, [-1, 1], [22, -22]);
  const sheenY = useTransform(springTiltY, [-1, 1], [16, -16]);

  const baselineAccelRef = useRef<{ x: number; y: number } | null>(null);
  const lastSensorTsRef = useRef<number>(0);
  const parallaxSourceRef = useRef<'pointer' | 'accelerometer' | 'orientation'>('pointer');
  const pointerRafRef = useRef<number | null>(null);

  // Only keep the active timber tier mounted (plus previous tier briefly during the 1s crossfade)
  const [renderedTierState, setRenderedTierState] = useState<{
    active: TableMaterialTier;
    prev: TableMaterialTier | null;
  }>({ active: materialTier, prev: null });

  useEffect(() => {
    setRenderedTierState((curr) => {
      if (curr.active === materialTier) return curr;
      return { active: materialTier, prev: curr.active };
    });
    const timer = window.setTimeout(() => {
      setRenderedTierState({ active: materialTier, prev: null });
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [materialTier]);

  const setParallaxSourceIfChanged = (next: 'pointer' | 'accelerometer' | 'orientation') => {
    if (parallaxSourceRef.current !== next) {
      parallaxSourceRef.current = next;
      setParallaxSource(next);
    }
  };

  useEffect(() => {
    if (parallaxDisabled || typeof window === 'undefined') {
      rawTiltX.set(0);
      rawTiltY.set(0);
      return;
    }

    const clampUnit = (v: number) => Math.max(-1, Math.min(1, v));

    // 1. Generic Sensor API Accelerometer (when exposed by browser)
    let accelSensor: {
      x?: number;
      y?: number;
      addEventListener: (t: string, cb: () => void) => void;
      removeEventListener: (t: string, cb: () => void) => void;
      start: () => void;
      stop: () => void;
    } | null = null;
    let onAccelReading: (() => void) | null = null;

    if ('Accelerometer' in window) {
      try {
        const AccelCtor = (
          window as unknown as {
            Accelerometer: new (opts: { frequency: number }) => NonNullable<typeof accelSensor>;
          }
        ).Accelerometer;
        const sensor = new AccelCtor({ frequency: 30 });
        onAccelReading = () => {
          if (document.hidden) return;
          if (typeof sensor.x !== 'number' || typeof sensor.y !== 'number') return;
          if (!baselineAccelRef.current) {
            baselineAccelRef.current = { x: sensor.x, y: sensor.y };
          }
          const nx = clampUnit((sensor.x - baselineAccelRef.current.x) / 4.2);
          const ny = clampUnit((sensor.y - baselineAccelRef.current.y) / 4.2);
          lastSensorTsRef.current = performance.now();
          setParallaxSourceIfChanged('accelerometer');
          rawTiltX.set(nx);
          rawTiltY.set(ny);
        };
        sensor.addEventListener('reading', onAccelReading);
        sensor.start();
        accelSensor = sensor;
      } catch {
        accelSensor = null;
      }
    }

    // 2. DeviceMotion gravity accelerometer fallback
    const handleDeviceMotion = (e: DeviceMotionEvent) => {
      if (document.hidden) return;
      const ag = e.accelerationIncludingGravity;
      if (!ag || typeof ag.x !== 'number' || typeof ag.y !== 'number') return;
      if (Math.abs(ag.x) < 0.01 && Math.abs(ag.y) < 0.01) return;
      if (!baselineAccelRef.current) {
        baselineAccelRef.current = { x: ag.x, y: ag.y };
      }
      const nx = clampUnit((ag.x - baselineAccelRef.current.x) / 4.2);
      const ny = clampUnit((ag.y - baselineAccelRef.current.y) / 4.2);
      lastSensorTsRef.current = performance.now();
      setParallaxSourceIfChanged('accelerometer');
      rawTiltX.set(nx);
      rawTiltY.set(ny);
    };

    // 3. DeviceOrientation fallback
    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (document.hidden) return;
      if (typeof e.gamma !== 'number' || typeof e.beta !== 'number') return;
      if (performance.now() - lastSensorTsRef.current < 400) return;
      const nx = clampUnit(e.gamma / 28);
      const ny = clampUnit((e.beta - 42) / 28);
      lastSensorTsRef.current = performance.now();
      setParallaxSourceIfChanged('orientation');
      rawTiltX.set(nx);
      rawTiltY.set(ny);
    };

    // 4. Desktop/pointer fallback when hardware accelerometer is idle (RAF-throttled)
    let latestPtrX = 0;
    let latestPtrY = 0;
    const flushPointerTilt = () => {
      pointerRafRef.current = null;
      if (document.hidden || performance.now() - lastSensorTsRef.current < 1500) return;
      setParallaxSourceIfChanged('pointer');
      const targetEl = containerRef?.current;
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          rawTiltX.set(clampUnit(((latestPtrX - rect.left) / rect.width - 0.5) * 2));
          rawTiltY.set(clampUnit(((latestPtrY - rect.top) / rect.height - 0.5) * 2));
          return;
        }
      }
      rawTiltX.set(clampUnit((latestPtrX / Math.max(1, window.innerWidth) - 0.5) * 2));
      rawTiltY.set(clampUnit((latestPtrY / Math.max(1, window.innerHeight) - 0.5) * 2));
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (performance.now() - lastSensorTsRef.current < 1500) return;
      latestPtrX = e.clientX;
      latestPtrY = e.clientY;
      if (pointerRafRef.current === null) {
        pointerRafRef.current = window.requestAnimationFrame(flushPointerTilt);
      }
    };

    const handlePointerLeave = () => {
      if (pointerRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRafRef.current);
        pointerRafRef.current = null;
      }
      if (performance.now() - lastSensorTsRef.current < 1500) return;
      rawTiltX.set(0);
      rawTiltY.set(0);
    };

    window.addEventListener('devicemotion', handleDeviceMotion, { passive: true });
    window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      if (pointerRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRafRef.current);
        pointerRafRef.current = null;
      }
      if (accelSensor && onAccelReading) {
        try {
          accelSensor.removeEventListener('reading', onAccelReading);
          accelSensor.stop();
        } catch {
          // Ignore sensor teardown errors
        }
      }
      window.removeEventListener('devicemotion', handleDeviceMotion);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [containerRef, parallaxDisabled, rawTiltX, rawTiltY]);

  useEffect(() => {
    if (!eventRipple || !qualityProfile.enableSvgDisplacement || prefersReducedMotion) {
      setIsDistorting(false);
      if (dispRef.current) dispRef.current.setAttribute('scale', '0');
      return;
    }

    setIsDistorting(true);
    const startTs = performance.now();
    const intensity = Math.max(0.85, Math.min(1.5, eventRipple.intensity ?? 1.15));
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - startTs;
      const progress = Math.min(1, elapsed / RIPPLE_DURATION_MS);

      const attack = Math.min(1, progress / 0.12);
      const decay = Math.pow(1 - progress, 1.3);
      const wavePulse = 0.72 + 0.28 * Math.sin(progress * Math.PI * 5.5);
      const scaleVal = attack * decay * wavePulse * 24 * intensity;

      const freqX = 0.014 + Math.sin(progress * Math.PI * 3.5) * 0.005 + progress * 0.006;
      const freqY = 0.022 + Math.cos(progress * Math.PI * 3.0) * 0.005 + progress * 0.01;

      if (turbRef.current) {
        turbRef.current.setAttribute(
          'baseFrequency',
          `${freqX.toFixed(4)} ${freqY.toFixed(4)}`
        );
      }
      if (dispRef.current) {
        dispRef.current.setAttribute('scale', scaleVal.toFixed(2));
      }

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        if (dispRef.current) dispRef.current.setAttribute('scale', '0');
        setIsDistorting(false);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (dispRef.current) dispRef.current.setAttribute('scale', '0');
    };
  }, [eventRipple, qualityProfile.enableSvgDisplacement, prefersReducedMotion]);

  const arenaVignette =
    ARENA_VIGNETTE_GRADIENTS[arena] || ARENA_VIGNETTE_GRADIENTS.brakebills_mahogany;

  const ripplePalette = eventRipple
    ? DISCIPLINE_RIPPLE_PALETTE[eventRipple.discipline] || DISCIPLINE_RIPPLE_PALETTE.knowledge
    : null;

  const ritualTierMeta = ritualPulse ? getDecayTierMeta(ritualPulse.decayTier) : null;
  const shouldMountTier = (tier: TableMaterialTier) =>
    renderedTierState.active === tier || renderedTierState.prev === tier;

  return (
    <div
      aria-hidden="true"
      data-parallax-enabled={prefersReducedMotion ? 'false' : 'true'}
      data-parallax-source={parallaxSource}
      className="absolute inset-0 z-[1] pointer-events-none overflow-hidden"
    >
      {/* Hidden SVG Turbulence + Displacement Filter mounted only during active 2-second wood distortion */}
      {isDistorting && (
        <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
          <defs>
            <filter
              id={rippleFilterId}
              x="-6%"
              y="-6%"
              width="112%"
              height="112%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                ref={turbRef}
                type="fractalNoise"
                baseFrequency="0.016 0.024"
                numOctaves={2}
                seed={11}
                result="woodRippleNoise"
              />
              <feDisplacementMap
                ref={dispRef}
                in="SourceGraphic"
                in2="woodRippleNoise"
                scale="0"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      {/* Plane 1: 3D Perspective Timber Material Stage Stack */}
      <motion.div
        data-parallax-plane="wood"
        className="absolute inset-0 will-change-transform"
        style={{
          filter: isDistorting ? `url(#${rippleFilterId})` : undefined,
          transformStyle: 'preserve-3d',
          transformPerspective: 1100,
          scale: prefersReducedMotion ? 1 : 1.045,
          x: prefersReducedMotion ? 0 : woodX,
          y: prefersReducedMotion ? 0 : woodY,
          rotateX: prefersReducedMotion ? 0 : woodRotateX,
          rotateY: prefersReducedMotion ? 0 : woodRotateY,
        }}
      >
        {/* Stage 0: Polished Academy Mahogany */}
        {shouldMountTier('mahogany') && (
          <div
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${
              materialTier === 'mahogany' ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: `url(${tableBgUrl})`,
            }}
          />
        )}

        {/* Stage 1: Weathered Walnut */}
        {shouldMountTier('weathered_walnut') && (
          <div
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              materialTier === 'weathered_walnut' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url(${tableBgUrl})`,
                filter: 'contrast(1.16) saturate(0.55) sepia(0.35) brightness(0.8)',
              }}
            />
            <div
              className="absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(180deg, rgba(16, 9, 5, 0.34) 0px, rgba(16, 9, 5, 0.34) 2px, transparent 2px, transparent 84px)',
              }}
            />
          </div>
        )}

        {/* Stage 2: Ashen Driftwood (lightweight CSS grain + clean SVG fiber lines, zero feTurbulence stall) */}
        {shouldMountTier('ash_driftwood') && (
          <div
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              materialTier === 'ash_driftwood' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url(${tableBgUrl})`,
                filter: 'contrast(1.28) saturate(0.18) brightness(0.76) sepia(0.18)',
              }}
            />
            <div
              className="absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  'linear-gradient(180deg, rgba(148,163,184,0.22) 0%, rgba(100,116,139,0.12) 50%, rgba(71,85,105,0.24) 100%), repeating-linear-gradient(180deg, rgba(226,232,240,0.08) 0px, rgba(226,232,240,0.08) 1px, transparent 1px, transparent 11px), repeating-linear-gradient(92deg, rgba(15,23,42,0.16) 0px, transparent 4px, transparent 28px)',
              }}
            />
            <svg viewBox="0 0 1200 720" preserveAspectRatio="none" className="absolute inset-0 w-full h-full opacity-55">
              <g stroke="rgba(203, 213, 225, 0.24)" strokeWidth="1.2" fill="none">
                <path d="M0 112 Q320 106 620 116 T1200 109" />
                <path d="M0 245 Q280 252 640 241 T1200 248" />
                <path d="M0 378 Q360 372 720 383 T1200 375" />
                <path d="M0 510 Q310 518 680 506 T1200 514" />
                <path d="M0 638 Q350 631 740 641 T1200 634" />
              </g>
            </svg>
          </div>
        )}

        {/* Stage 3: Charred Driftwood (crisp GPU-friendly scorched grain + ember fissures) */}
        {shouldMountTier('charred_driftwood') && (
          <div
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              materialTier === 'charred_driftwood' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url(${tableBgUrl})`,
                filter: 'contrast(1.52) saturate(0.1) grayscale(0.86) brightness(0.42)',
              }}
            />
            <div
              className="absolute inset-0 opacity-65"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(178deg, rgba(12, 8, 14, 0.42) 0px, rgba(12, 8, 14, 0.42) 2px, transparent 2px, transparent 14px), repeating-linear-gradient(88deg, rgba(234, 88, 12, 0.08) 0px, transparent 2px, transparent 42px)',
              }}
            />
            <svg viewBox="0 0 1200 720" preserveAspectRatio="none" className="absolute inset-0 w-full h-full opacity-75">
              <g
                stroke={isSurging ? 'rgba(192, 132, 252, 0.36)' : 'rgba(234, 88, 12, 0.26)'}
                strokeWidth="1.4"
                fill="none"
              >
                <path d="M0 108 Q300 101 600 112 T1200 106" />
                <path d="M0 236 Q340 245 700 232 T1200 240" />
                <path d="M0 364 Q260 356 620 368 T1200 361" />
                <path d="M0 492 Q320 501 660 488 T1200 496" />
                <path d="M0 622 Q340 614 700 625 T1200 618" />
              </g>
            </svg>
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 50%, rgba(15, 7, 18, 0.18) 25%, rgba(4, 2, 5, 0.68) 100%)',
              }}
            />
          </div>
        )}
      </motion.div>

      {/* Plane 2: Recessed Brass Astrolabe Inlay Depth Ring */}
      <motion.div
        data-parallax-plane="inlay"
        style={{
          x: prefersReducedMotion ? 0 : inlayX,
          y: prefersReducedMotion ? 0 : inlayY,
        }}
        className="absolute inset-0 flex items-center justify-center opacity-25 will-change-transform"
      >
        <svg viewBox="0 0 400 400" className="w-[340px] h-[340px] sm:w-[430px] sm:h-[430px]">
          <circle
            cx="200"
            cy="200"
            r="168"
            fill="none"
            stroke="rgba(245, 158, 11, 0.36)"
            strokeWidth="1.2"
            strokeDasharray="6 8"
          />
          <circle
            cx="200"
            cy="200"
            r="134"
            fill="none"
            stroke="rgba(251, 191, 36, 0.25)"
            strokeWidth="0.9"
          />
          <polygon
            points="200,52 328,274 72,274"
            fill="none"
            stroke="rgba(245, 158, 11, 0.18)"
            strokeWidth="0.9"
          />
        </svg>
      </motion.div>

      {/* Plane 3: Specular Candlelight Sheen Offset Layer */}
      <motion.div
        data-parallax-plane="sheen"
        style={{
          x: prefersReducedMotion ? 0 : sheenX,
          y: prefersReducedMotion ? 0 : sheenY,
          background:
            'radial-gradient(ellipse 46% 36% at 50% 38%, rgba(254, 243, 199, 0.08) 0%, rgba(245, 158, 11, 0.03) 48%, transparent 78%)',
          mixBlendMode: 'screen',
        }}
        className="absolute -inset-10 will-change-transform"
      />

      {/* Subtle Arcane Ripple SVG Circles propagating outward from successfully transmuted cards */}
      <AnimatePresence>
        {arcaneRipples.map((ripple) => {
          const palette =
            DISCIPLINE_RIPPLE_PALETTE[ripple.discipline] || DISCIPLINE_RIPPLE_PALETTE.knowledge;
          const glowGradId = `arcaneRippleGlow_${ripple.id}`;
          return (
            <svg
              key={ripple.id}
              data-arcane-ripple={ripple.discipline}
              viewBox={`0 0 ${ARCANE_RIPPLE_SVG_SIZE} ${ARCANE_RIPPLE_SVG_SIZE}`}
              style={{
                left: `${ripple.xPercent}%`,
                top: `${ripple.yPercent}%`,
                transform: 'translate(-50%, -50%)',
                mixBlendMode: 'screen',
              }}
              className="absolute w-[230px] h-[230px] sm:w-[290px] sm:h-[290px] pointer-events-none overflow-visible"
            >
              <defs>
                <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
                  <stop offset="56%" stopColor={palette.hex} stopOpacity="0" />
                  <stop offset="88%" stopColor={palette.hex} stopOpacity="0.16" />
                  <stop offset="100%" stopColor={palette.hex} stopOpacity="0" />
                </radialGradient>
              </defs>

              <motion.circle
                cx={ARCANE_RIPPLE_CENTER}
                cy={ARCANE_RIPPLE_CENTER}
                r={54}
                fill={`url(#${glowGradId})`}
                stroke={palette.hex}
                strokeWidth={1.65}
                variants={arcaneRipplePrimaryVariants}
                initial="initial"
                animate={prefersReducedMotion ? 'reduced' : 'propagate'}
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                }}
                className="will-change-transform"
              />

              {!prefersReducedMotion && (
                <motion.circle
                  cx={ARCANE_RIPPLE_CENTER}
                  cy={ARCANE_RIPPLE_CENTER}
                  r={54}
                  fill="none"
                  stroke="#fde68a"
                  strokeOpacity={0.78}
                  strokeWidth={0.95}
                  strokeDasharray="5 7"
                  variants={arcaneRippleSecondaryVariants}
                  initial="initial"
                  animate="propagate"
                  style={{
                    transformBox: 'fill-box',
                    transformOrigin: 'center',
                  }}
                  className="will-change-transform"
                />
              )}
            </svg>
          );
        })}
      </AnimatePresence>

      {/* Runic Ritual Completion Transient Pulse Scaled by Arcane Table Decay */}
      <AnimatePresence>
        {ritualPulse && ritualTierMeta && (
          <motion.div
            key={ritualPulse.id}
            data-ritual-pulse-tier={ritualPulse.decayTier}
            data-ritual-decay-level={ritualPulse.decayLevel.toFixed(2)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="absolute inset-0 pointer-events-none flex items-center justify-center"
          >
            {/* Expanding Arcane Radial Glow */}
            <motion.div
              initial={{ opacity: 0, scale: 0.45 }}
              animate={{
                opacity: [0, 0.62 + ritualPulse.decayTier * 0.1, 0.25, 0],
                scale: [0.45, 1.15 + ritualPulse.decayTier * 0.08, 1.55],
              }}
              transition={{ duration: 1.95, ease: [0.16, 1, 0.3, 1] }}
              style={{
                background: `radial-gradient(ellipse 68% 60% at 50% 50%, rgba(${ritualTierMeta.glowRgb}, ${
                  0.32 + ritualPulse.decayTier * 0.08
                }) 0%, rgba(${ritualTierMeta.glowRgb}, 0.12) 48%, transparent 78%)`,
                mixBlendMode: 'screen',
              }}
              className="absolute inset-0 will-change-transform"
            />

            {/* Primary Concentric Shockwave Ring */}
            <motion.div
              initial={{ opacity: 0.95, scale: 0.2 }}
              animate={{ opacity: [0.95, 0.68, 0], scale: [0.2, 1.25, 1.95] }}
              transition={{ duration: 1.85, ease: [0.16, 1, 0.3, 1] }}
              style={{
                borderColor: ritualTierMeta.accentHex,
                boxShadow: `0 0 ${24 + ritualPulse.decayTier * 8}px rgba(${ritualTierMeta.glowRgb}, 0.65)`,
              }}
              className="absolute w-[48%] aspect-square rounded-full border-2 will-change-transform"
            />

            {/* Secondary Decay Harmonic Seal SVG */}
            <motion.svg
              viewBox="0 0 240 240"
              initial={{ opacity: 0, scale: 0.55, rotate: 0 }}
              animate={{
                opacity: [0, 0.88, 0.45, 0],
                scale: [0.55, 1.08, 1.32],
                rotate: ritualPulse.decayTier >= 3 ? 90 : 45,
              }}
              transition={{ duration: 1.9, ease: 'easeOut' }}
              className="w-[240px] h-[240px] sm:w-[320px] sm:h-[320px] will-change-transform"
            >
              <circle
                cx="120"
                cy="120"
                r="96"
                fill="none"
                stroke={ritualTierMeta.accentHex}
                strokeWidth={1.6 + ritualPulse.decayTier * 0.4}
                strokeDasharray="8 6"
              />
              <circle
                cx="120"
                cy="120"
                r="68"
                fill="none"
                stroke={ritualTierMeta.accentHex}
                strokeWidth="1.2"
                opacity="0.78"
              />
              {ritualPulse.decayTier >= 2 && (
                <polygon
                  points="120,32 196,164 44,164"
                  fill="none"
                  stroke={ritualTierMeta.accentHex}
                  strokeWidth="1.4"
                  opacity="0.82"
                />
              )}
              {ritualPulse.decayTier >= 3 && (
                <polygon
                  points="120,208 44,76 196,76"
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="1.3"
                  opacity="0.85"
                />
              )}
            </motion.svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Discipline-Colored Wood Surface Ripple Wavefronts (2-second duration on high-value Event play) */}
      <AnimatePresence>
        {eventRipple && ripplePalette && (
          <motion.div
            key={eventRipple.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-0 pointer-events-none"
          >
            {/* Chromatic discipline wood-sheen refraction wash */}
            <motion.div
              initial={{ opacity: 0, scale: 0.35 }}
              animate={{ opacity: [0, 0.52, 0.22, 0], scale: [0.35, 1.15, 1.55] }}
              transition={{ duration: 2.0, ease: [0.16, 1, 0.3, 1] }}
              style={{
                background: `radial-gradient(ellipse 68% 60% at 50% 50%, rgba(${ripplePalette.rgb}, 0.34) 0%, rgba(${ripplePalette.rgb}, 0.14) 45%, transparent 78%)`,
                mixBlendMode: 'screen',
              }}
              className="absolute inset-0 will-change-transform"
            />

            {/* Primary shockwave ring across the tabletop */}
            <motion.div
              initial={{ opacity: 0.9, scale: 0.12 }}
              animate={{ opacity: [0.9, 0.65, 0], scale: [0.12, 1.35, 2.1] }}
              transition={{ duration: 1.95, ease: [0.14, 0.85, 0.28, 1] }}
              style={{
                borderColor: `rgba(${ripplePalette.rgb}, 0.85)`,
                boxShadow: `0 0 36px rgba(${ripplePalette.rgb}, 0.55), inset 0 0 28px rgba(${ripplePalette.rgb}, 0.35)`,
              }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[52%] aspect-[4/3] rounded-[50%] border-2 will-change-transform"
            />

            {/* Secondary trailing wood ripple */}
            <motion.div
              initial={{ opacity: 0, scale: 0.08 }}
              animate={{ opacity: [0, 0.75, 0], scale: [0.08, 1.1, 1.85] }}
              transition={{ duration: 1.85, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              style={{
                borderColor: `rgba(${ripplePalette.rgb}, 0.65)`,
                boxShadow: `0 0 24px rgba(${ripplePalette.rgb}, 0.42)`,
              }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[48%] aspect-[4/3] rounded-[50%] border will-change-transform"
            />

            {/* Outer harmonic echo ring */}
            <motion.div
              initial={{ opacity: 0, scale: 0.1 }}
              animate={{ opacity: [0, 0.55, 0], scale: [0.1, 0.95, 1.65] }}
              transition={{ duration: 1.7, delay: 0.32, ease: 'easeOut' }}
              style={{
                borderColor: `rgba(${ripplePalette.rgb}, 0.45)`,
              }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[44%] aspect-[4/3] rounded-[50%] border border-dashed will-change-transform"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Arena-specific color grading & vignette layered cleanly above wood texture */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{ backgroundImage: arenaVignette }}
      />
      {/* Subtle warm tabletop bevel depth rim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          boxShadow: 'inset 0 0 72px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(251, 191, 36, 0.14)',
        }}
      />
    </div>
  );
};

export const TableSurfaceMaterial = React.memo(TableSurfaceMaterialInner);
