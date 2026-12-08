import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BattleScar, MagicDiscipline } from '../types/game';
import { useLanguage } from '../i18n/LanguageContext';

export const HIGH_SCAR_BREATHING_STRAIN_THRESHOLD = 3;
const OLD_SCAR_AGE_MS = 12000;
const INTERACTIVE_BLOCKER_SELECTOR =
  '[data-card-interactive="true"], [data-drag-card="true"], [data-ritual-hud="true"], [data-discard-pile="true"], [role="button"], button, a, input, select, textarea';

interface TableScarsOverlayProps {
  scars: BattleScar[];
  matchArcaneStrain?: number;
  currentRound?: number;
  highStrainThreshold?: number;
  containerRef?: React.RefObject<HTMLElement | null>;
}

const DISCIPLINE_SCAR_EMBER: Record<
  MagicDiscipline,
  { emberRgb: string; emberHex: string }
> = {
  physical: { emberRgb: '245, 158, 11', emberHex: '#f59e0b' },
  knowledge: { emberRgb: '96, 165, 250', emberHex: '#60a5fa' },
  illusion: { emberRgb: '192, 132, 252', emberHex: '#c084fc' },
  enchantment: { emberRgb: '244, 114, 182', emberHex: '#f472b6' },
  natural: { emberRgb: '52, 211, 153', emberHex: '#34d399' },
};

function seededUnit(seed: number, offset: number): number {
  const x = Math.sin(seed * 12.9898 + offset * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const ScarGraphic: React.FC<{ scar: BattleScar }> = ({ scar }) => {
  const { emberRgb, emberHex } =
    DISCIPLINE_SCAR_EMBER[scar.discipline] || DISCIPLINE_SCAR_EMBER.knowledge;
  const uid = scar.id.replace(/[^a-zA-Z0-9_]/g, '_');

  const u1 = seededUnit(scar.seed, 1);
  const u2 = seededUnit(scar.seed, 2);
  const u3 = seededUnit(scar.seed, 3);
  const emberOpacity = Math.min(0.42, 0.16 + scar.intensity * 0.24);
  const charOpacity = Math.min(0.76, 0.44 + scar.intensity * 0.28);

  if (scar.variant === 'claw_scratches') {
    const slashCount = u1 > 0.45 ? 4 : 3;
    const baseSpread = 12 + u2 * 5;
    return (
      <svg
        viewBox="0 0 120 84"
        className="w-[102px] h-[72px] sm:w-[126px] sm:h-[88px] overflow-visible"
      >
        <defs>
          <radialGradient id={`scratchSoot_${uid}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="rgba(8, 3, 1, 0.42)" />
            <stop offset="62%" stopColor="rgba(18, 8, 4, 0.18)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
        </defs>
        {/* Subtle scorched scuff around gouge marks */}
        <ellipse cx="60" cy="42" rx="48" ry="26" fill={`url(#scratchSoot_${uid})`} />

        {Array.from({ length: slashCount }).map((_, idx) => {
          const offsetY = (idx - (slashCount - 1) / 2) * baseSpread;
          const xStart = 12 + idx * 4 + u3 * 6;
          const xEnd = 104 - idx * 3 + (u1 - 0.5) * 10;
          const yStart = 46 + offsetY + (u2 - 0.5) * 5;
          const yEnd = 34 + offsetY - (u3 - 0.5) * 6;
          const ctrlX = (xStart + xEnd) * 0.5 + (u1 - 0.5) * 12;
          const ctrlY = (yStart + yEnd) * 0.5 - 4 + (idx % 2 === 0 ? 2 : -2);
          const d = `M ${xStart.toFixed(1)} ${yStart.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${xEnd.toFixed(1)} ${yEnd.toFixed(1)}`;
          const strokeW = idx === 1 || idx === 2 ? 2.6 : 1.9;
          return (
            <g key={idx}>
              {/* Outer charred edge */}
              <path
                d={d}
                fill="none"
                stroke={`rgba(12, 5, 2, ${(charOpacity * 0.72).toFixed(2)})`}
                strokeWidth={strokeW + 2.4}
                strokeLinecap="round"
              />
              {/* Exposed pale splinter highlight rim so wood scratches remain tactile on dark arenas */}
              <path
                d={d}
                transform="translate(0, 1.3)"
                fill="none"
                stroke="rgba(245, 222, 179, 0.18)"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
              {/* Deep dark wood gouge */}
              <path
                d={d}
                fill="none"
                stroke={`rgba(5, 2, 1, ${charOpacity.toFixed(2)})`}
                strokeWidth={strokeW}
                strokeLinecap="round"
              />
              {/* Faint discipline ember residue inside deep cut */}
              <path
                d={d}
                fill="none"
                stroke={`rgba(${emberRgb}, ${(emberOpacity * 0.65).toFixed(2)})`}
                strokeWidth="0.7"
                strokeDasharray="9 7"
                strokeLinecap="round"
              />
            </g>
          );
        })}
      </svg>
    );
  }

  if (scar.variant === 'sigil_brand') {
    const outerR = 32 + u1 * 5;
    const innerR = 20 + u2 * 3;
    return (
      <svg
        viewBox="0 0 110 110"
        className="w-[92px] h-[92px] sm:w-[114px] sm:h-[114px] overflow-visible"
      >
        <defs>
          <radialGradient id={`brandSoot_${uid}`} cx="50%" cy="50%" r="52%">
            <stop offset="0%" stopColor="rgba(6, 2, 1, 0.56)" />
            <stop offset="58%" stopColor={`rgba(${emberRgb}, ${(emberOpacity * 0.42).toFixed(2)})`} />
            <stop offset="82%" stopColor="rgba(16, 7, 3, 0.24)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
        </defs>
        <circle cx="55" cy="55" r="48" fill={`url(#brandSoot_${uid})`} />

        {/* Seared circular rune imprint */}
        <circle
          cx="55"
          cy="55"
          r={outerR}
          fill="none"
          stroke={`rgba(8, 3, 1, ${charOpacity.toFixed(2)})`}
          strokeWidth="4.2"
          strokeDasharray="16 5 8 4"
        />
        <circle
          cx="55"
          cy="55"
          r={outerR}
          fill="none"
          stroke={`rgba(${emberRgb}, ${(emberOpacity * 0.92).toFixed(2)})`}
          strokeWidth="1.25"
          strokeDasharray="16 5 8 4"
        />
        <circle
          cx="55"
          cy="55"
          r={innerR}
          fill="none"
          stroke={`rgba(10, 4, 2, ${(charOpacity * 0.85).toFixed(2)})`}
          strokeWidth="2.4"
        />

        {/* Branded inner arcane triangle + crosshatch glyphs */}
        <polygon
          points="55,26 80,71 30,71"
          fill="none"
          stroke={`rgba(8, 3, 1, ${(charOpacity * 0.85).toFixed(2)})`}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <polygon
          points="55,26 80,71 30,71"
          fill="none"
          stroke={`rgba(${emberRgb}, ${(emberOpacity * 0.78).toFixed(2)})`}
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        <line
          x1="36"
          y1="44"
          x2="74"
          y2="44"
          stroke={`rgba(8, 3, 1, ${(charOpacity * 0.7).toFixed(2)})`}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="55" cy="55" r="3.2" fill={emberHex} opacity={emberOpacity * 0.85} />
      </svg>
    );
  }

  if (scar.variant === 'ember_slash') {
    const midY = 38 + (u1 - 0.5) * 10;
    const slashD = `M 10 56 Q 34 ${midY - 8}, 58 ${midY} T 112 24`;
    const subD = `M 24 62 Q 52 ${midY + 6}, 96 36`;
    return (
      <svg
        viewBox="0 0 124 84"
        className="w-[106px] h-[72px] sm:w-[132px] sm:h-[88px] overflow-visible"
      >
        <defs>
          <radialGradient id={`slashBurn_${uid}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="rgba(7, 3, 1, 0.55)" />
            <stop offset="45%" stopColor={`rgba(${emberRgb}, ${(emberOpacity * 0.45).toFixed(2)})`} />
            <stop offset="80%" stopColor="rgba(18, 7, 3, 0.22)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
        </defs>
        <ellipse
          cx="62"
          cy="42"
          rx="52"
          ry="24"
          transform="rotate(-16 62 42)"
          fill={`url(#slashBurn_${uid})`}
        />
        <path
          d={slashD}
          fill="none"
          stroke={`rgba(7, 2, 1, ${(charOpacity * 0.92).toFixed(2)})`}
          strokeWidth="5.2"
          strokeLinecap="round"
        />
        <path
          d={slashD}
          fill="none"
          stroke={`rgba(${emberRgb}, ${emberOpacity.toFixed(2)})`}
          strokeWidth="1.4"
          strokeDasharray="12 6 5 7"
          strokeLinecap="round"
        />
        <path
          d={subD}
          fill="none"
          stroke={`rgba(10, 4, 2, ${(charOpacity * 0.7).toFixed(2)})`}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d={subD}
          transform="translate(0, 1.2)"
          fill="none"
          stroke="rgba(245, 222, 179, 0.14)"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Default: 'scorch_mark' — feathered rectangular card-corner burn mark + soot blister
  return (
    <svg
      viewBox="0 0 112 132"
      className="w-[88px] h-[104px] sm:w-[108px] sm:h-[126px] overflow-visible"
    >
      <defs>
        <radialGradient id={`scorchOuter_${uid}`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor="rgba(6, 2, 1, 0.54)" />
          <stop offset="48%" stopColor="rgba(14, 6, 3, 0.42)" />
          <stop offset="74%" stopColor={`rgba(${emberRgb}, ${(emberOpacity * 0.44).toFixed(2)})`} />
          <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
        </radialGradient>
        <linearGradient id={`scorchRim_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={`rgba(5, 2, 1, ${(charOpacity * 0.9).toFixed(2)})`} />
          <stop offset="55%" stopColor={`rgba(${emberRgb}, ${emberOpacity.toFixed(2)})`} />
          <stop offset="100%" stopColor={`rgba(10, 4, 2, ${(charOpacity * 0.85).toFixed(2)})`} />
        </linearGradient>
      </defs>

      {/* Feathered dark soot burn blister */}
      <ellipse
        cx="56"
        cy="66"
        rx={42 + u1 * 6}
        ry={50 + u2 * 6}
        fill={`url(#scorchOuter_${uid})`}
      />

      {/* Singed card silhouette halo burned into the wood lacquer */}
      <rect
        x="23"
        y="21"
        width="66"
        height="90"
        rx="8"
        fill="none"
        stroke={`url(#scorchRim_${uid})`}
        strokeWidth="3.6"
        strokeDasharray="24 6 14 5"
        opacity="0.88"
      />
      <rect
        x="27"
        y="25"
        width="58"
        height="82"
        rx="6"
        fill="none"
        stroke={`rgba(7, 3, 1, ${(charOpacity * 0.72).toFixed(2)})`}
        strokeWidth="1.5"
      />

      {/* Soot flecks */}
      <circle cx={26 + u1 * 14} cy={30 + u2 * 10} r="2.2" fill="rgba(6, 2, 1, 0.65)" />
      <circle cx={82 - u2 * 12} cy={96 - u3 * 12} r="2.6" fill="rgba(6, 2, 1, 0.58)" />
      <circle cx={72 + u3 * 10} cy={38 + u1 * 12} r="1.5" fill={emberHex} opacity={emberOpacity} />
    </svg>
  );
};

export const TableScarsOverlay: React.FC<TableScarsOverlayProps> = ({
  scars,
  matchArcaneStrain = 0,
  currentRound,
  highStrainThreshold = HIGH_SCAR_BREATHING_STRAIN_THRESHOLD,
  containerRef,
}) => {
  const { language } = useLanguage();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isHighStrain = matchArcaneStrain > highStrainThreshold;
  const breathingIntensity = isHighStrain
    ? Math.max(0.25, Math.min(1, (matchArcaneStrain - highStrainThreshold) / 4))
    : 0;

  const [hoveredScarId, setHoveredScarId] = useState<string | null>(null);

  // Clear hover state if the hovered scar is pruned or cleared
  useEffect(() => {
    if (!hoveredScarId) return;
    if (!scars.some((s) => s.id === hoveredScarId)) {
      setHoveredScarId(null);
    }
  }, [hoveredScarId, scars]);

  // Pointer hit-testing on the tabletop surface so exposed scars beneath transparent z-10 flex wrappers
  // respond smoothly to hover while interactive cards, piles, and buttons always take priority.
  useEffect(() => {
    const containerEl = containerRef?.current;
    if (!containerEl || scars.length === 0) {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.buttons !== 0) {
        setHoveredScarId((prev) => (prev === null ? prev : null));
        return;
      }

      if (
        event.target instanceof Element &&
        event.target.closest(INTERACTIVE_BLOCKER_SELECTOR)
      ) {
        setHoveredScarId((prev) => (prev === null ? prev : null));
        return;
      }

      const rect = containerEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;

      let matchedId: string | null = null;
      let bestScore = Infinity;

      // Prefer most recently etched scar on ties while prioritizing proximity to scar center
      for (let i = scars.length - 1; i >= 0; i--) {
        const scar = scars[i];
        const cx = (scar.xPct / 100) * rect.width;
        const cy = (scar.yPct / 100) * rect.height;
        const rx = Math.max(36, Math.min(68, 48 * scar.scale));
        const ry = Math.max(34, Math.min(64, 44 * scar.scale));
        const nx = (px - cx) / rx;
        const ny = (py - cy) / ry;
        const normDistSq = nx * nx + ny * ny;

        if (normDistSq <= 1 && normDistSq < bestScore) {
          bestScore = normDistSq;
          matchedId = scar.id;
        }
      }

      setHoveredScarId((prev) => (prev === matchedId ? prev : matchedId));
    };

    const handlePointerLeave = () => {
      setHoveredScarId((prev) => (prev === null ? prev : null));
    };

    containerEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    containerEl.addEventListener('pointerleave', handlePointerLeave);
    containerEl.addEventListener('pointercancel', handlePointerLeave);

    return () => {
      containerEl.removeEventListener('pointermove', handlePointerMove);
      containerEl.removeEventListener('pointerleave', handlePointerLeave);
      containerEl.removeEventListener('pointercancel', handlePointerLeave);
    };
  }, [containerRef, scars]);

  // One-shot timer to promote lingering scars once they pass OLD_SCAR_AGE_MS while strain is high
  const [ageTickNow, setAgeTickNow] = useState<number>(() => Date.now());
  useEffect(() => {
    if (!isHighStrain || scars.length === 0) return;
    const now = Date.now();
    setAgeTickNow(now);

    let nextPromoteDelay = Infinity;
    for (const scar of scars) {
      const remaining = OLD_SCAR_AGE_MS - (now - scar.createdAt);
      if (remaining > 0 && remaining < nextPromoteDelay) {
        nextPromoteDelay = remaining;
      }
    }

    if (!Number.isFinite(nextPromoteDelay)) return;
    const timerId = window.setTimeout(() => {
      setAgeTickNow(Date.now());
    }, nextPromoteDelay + 60);
    return () => window.clearTimeout(timerId);
  }, [isHighStrain, scars]);

  if (scars.length === 0) return null;

  const recentCutIndex = Math.max(1, scars.length - Math.max(1, Math.floor(scars.length * 0.25)));
  const hoveredScar = hoveredScarId ? scars.find((s) => s.id === hoveredScarId) ?? null : null;

  const formatScarTooltip = (scar: BattleScar): string => {
    const cause =
      language === 'fr'
        ? scar.causeFr || scar.causeEn || 'Déferlement Arcanique'
        : scar.causeEn || scar.causeFr || 'Arcane Surge';
    return language === 'fr'
      ? `Causé par ${cause}, Manche ${scar.round}`
      : `Caused by ${cause}, Round ${scar.round}`;
  };

  return (
    <>
      <div
        aria-hidden="true"
        data-battle-scars-count={scars.length}
        data-scars-breathing={isHighStrain ? 'true' : 'false'}
        className="absolute inset-0 z-[5] pointer-events-none overflow-hidden"
      >
        {scars.map((scar, idx) => {
          const restingOpacity = Math.min(0.68, 0.42 + scar.intensity * 0.24);
          const { emberRgb } =
            DISCIPLINE_SCAR_EMBER[scar.discipline] || DISCIPLINE_SCAR_EMBER.knowledge;
          const isHovered = hoveredScarId === scar.id;

          const isOlderScar =
            (currentRound !== undefined && scar.round < currentRound) ||
            (scars.length >= 2 && idx < recentCutIndex) ||
            ageTickNow - scar.createdAt >= OLD_SCAR_AGE_MS;

          const isBreathingWound = isHighStrain && isOlderScar;
          // Organic, unsynchronized slow respiration rhythm seeded per scar (4.4s - 6.4s)
          const breathDuration = 4.4 + seededUnit(scar.seed, 11) * 2.0;
          const breathDelay = seededUnit(scar.seed, 13) * 2.4;
          const breathScalePeak = 1.032 + breathingIntensity * 0.032;
          const breathGlowPeak = Math.min(0.68, 0.28 + breathingIntensity * 0.34);

          const targetOpacity = isHovered
            ? 0.96
            : isBreathingWound && prefersReducedMotion
            ? Math.min(0.84, restingOpacity + 0.14)
            : restingOpacity;

          const targetScale = isHovered ? scar.scale * 1.05 : scar.scale;

          return (
            <div
              key={scar.id}
              data-scar-variant={scar.variant}
              data-scar-round={scar.round}
              data-scar-breathing={isBreathingWound ? 'true' : 'false'}
              data-scar-hovered={isHovered ? 'true' : 'false'}
              onMouseEnter={!containerRef ? () => setHoveredScarId(scar.id) : undefined}
              onMouseLeave={
                !containerRef
                  ? () => setHoveredScarId((curr) => (curr === scar.id ? null : curr))
                  : undefined
              }
              style={{
                left: `${scar.xPct}%`,
                top: `${scar.yPct}%`,
                transform: `translate(-50%, -50%) rotate(${scar.rotationDeg}deg)`,
              }}
              className={`absolute ${containerRef ? 'pointer-events-none' : 'pointer-events-auto cursor-help'}`}
            >
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: restingOpacity, scale: scar.scale }
                    : { opacity: 0.92, scale: scar.scale * 1.16 }
                }
                animate={{
                  opacity: targetOpacity,
                  scale: targetScale,
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : isHovered
                    ? { duration: 0.18, ease: [0.16, 1, 0.3, 1] }
                    : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
                }
                className="relative will-change-transform"
              >
                {/* Warm discipline highlight glow when the scar is hovered */}
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    opacity: isHovered ? 0.56 : 0,
                    scale: isHovered ? 1.08 : 0.92,
                  }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.2, ease: 'easeOut' }
                  }
                  style={{
                    background: `radial-gradient(ellipse at center, rgba(${emberRgb}, 0.52) 0%, rgba(245, 158, 11, 0.24) 48%, transparent 78%)`,
                    mixBlendMode: 'screen',
                  }}
                  className="absolute -inset-2 rounded-full pointer-events-none will-change-transform"
                />

                {/* Brief fresh sear ember halo when the scar is newly etched */}
                {!prefersReducedMotion && (
                  <motion.div
                    initial={{ opacity: 0.78, scale: 0.7 }}
                    animate={{ opacity: 0, scale: 1.45 }}
                    transition={{ duration: 0.85, ease: 'easeOut' }}
                    style={{
                      background: `radial-gradient(circle at center, rgba(${emberRgb}, 0.55) 0%, rgba(234, 88, 12, 0.22) 45%, transparent 72%)`,
                      mixBlendMode: 'screen',
                    }}
                    className="absolute inset-0 rounded-full pointer-events-none"
                  />
                )}

                {/* Slow breathing wound respiration & smoldering ember under-glow for older scars under high strain */}
                {isBreathingWound ? (
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1, scale: 1 }
                        : {
                            scale: [1, breathScalePeak, 1],
                            opacity: [0.88, 1, 0.88],
                          }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : {
                            duration: breathDuration,
                            delay: breathDelay,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }
                    }
                    className="relative will-change-transform"
                  >
                    {/* Smoldering living-coal wound aura breathing beneath the charred wood */}
                    <motion.div
                      animate={
                        prefersReducedMotion
                          ? { opacity: breathGlowPeak * 0.6, scale: 1 }
                          : {
                              opacity: [0.1, breathGlowPeak, 0.1],
                              scale: [0.86, 1.14 + breathingIntensity * 0.08, 0.86],
                            }
                      }
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : {
                              duration: breathDuration,
                              delay: breathDelay,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                      }
                      style={{
                        background: `radial-gradient(ellipse at center, rgba(${emberRgb}, 0.62) 0%, rgba(220, 38, 38, 0.34) 44%, rgba(124, 45, 18, 0.14) 68%, transparent 86%)`,
                        mixBlendMode: 'screen',
                      }}
                      className="absolute -inset-2 rounded-full pointer-events-none will-change-transform"
                    />
                    <ScarGraphic scar={scar} />
                  </motion.div>
                ) : (
                  <ScarGraphic scar={scar} />
                )}
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Elevated, non-rotated tooltip layer so hovered Battle Scar causes stay legible above tabletop layers */}
      <div
        aria-live="polite"
        className="absolute inset-0 z-[45] pointer-events-none overflow-hidden"
      >
        <AnimatePresence>
          {hoveredScar && (() => {
            const { emberHex, emberRgb } =
              DISCIPLINE_SCAR_EMBER[hoveredScar.discipline] || DISCIPLINE_SCAR_EMBER.knowledge;
            const showBelow = hoveredScar.yPct < 24;
            const translateX =
              hoveredScar.xPct < 22
                ? '-14%'
                : hoveredScar.xPct > 78
                ? '-86%'
                : '-50%';
            const translateY = showBelow ? '24px' : 'calc(-100% - 24px)';

            return (
              <div
                key={hoveredScar.id}
                style={{
                  left: `${hoveredScar.xPct}%`,
                  top: `${hoveredScar.yPct}%`,
                  transform: `translate(${translateX}, ${translateY})`,
                }}
                className="absolute pointer-events-none"
              >
                <motion.div
                  role="tooltip"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: showBelow ? -4 : 4, scale: 0.96 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: showBelow ? -3 : 3, scale: 0.97 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.16, ease: [0.16, 1, 0.3, 1] }
                  }
                  style={{
                    borderColor: `rgba(${emberRgb}, 0.42)`,
                    boxShadow: `0 10px 26px rgba(0, 0, 0, 0.78), 0 0 16px rgba(${emberRgb}, 0.16)`,
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#100907]/95 backdrop-blur-md border whitespace-nowrap will-change-transform"
                >
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: emberHex,
                      boxShadow: `0 0 8px rgba(${emberRgb}, 0.85)`,
                    }}
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                  />
                  <span className="text-[11px] sm:text-xs font-medium tracking-wide text-amber-100/95">
                    {formatScarTooltip(hoveredScar)}
                  </span>
                </motion.div>
              </div>
            );
          })()}
        </AnimatePresence>
      </div>
    </>
  );
};
