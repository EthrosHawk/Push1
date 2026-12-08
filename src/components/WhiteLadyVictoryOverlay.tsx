import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../i18n/LanguageContext';
import { prefersReducedMotionMedia } from '../utils/perf';

export interface WhiteLadyVictoryTrigger {
  id: string;
  winnerName: string;
  scope: 'round' | 'match';
}

interface WhiteLadyVictoryOverlayProps {
  sequence: WhiteLadyVictoryTrigger | null;
}

interface PetalSpec {
  id: number;
  startX: number; // viewport %
  driftX: number; // px
  delay: number;
  duration: number;
  scale: number;
  rotateFrom: number;
  rotateTo: number;
  isEmerald: boolean;
}

const PETAL_SEEDS: PetalSpec[] = Array.from({ length: 18 }, (_, i) => {
  const frac = (i + 0.5) / 18;
  return {
    id: i,
    startX: 8 + frac * 84 + ((i * 19) % 7) - 3,
    driftX: ((i % 2 === 0 ? 1 : -1) * (24 + ((i * 13) % 38))),
    delay: (i % 6) * 0.11 + Math.floor(i / 6) * 0.08,
    duration: 1.75 + (i % 5) * 0.18,
    scale: 0.72 + (i % 4) * 0.22,
    rotateFrom: (i % 2 === 0 ? -28 : 24) + (i * 17) % 30,
    rotateTo: (i % 2 === 0 ? 64 : -58) + (i * 11) % 25,
    isEmerald: i % 3 === 0,
  };
});

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const WhiteLadyVictoryOverlay: React.FC<WhiteLadyVictoryOverlayProps> = React.memo(
  ({ sequence }) => {
    const { t } = useLanguage();
    const reducedMotion = useMemo(() => prefersReducedMotionMedia(), []);

    const isMatch = sequence?.scope === 'match';

    return (
      <AnimatePresence>
        {sequence && (
          <motion.div
            key={sequence.id}
            aria-live="polite"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: SMOOTH_EASE }}
            className="fixed inset-0 z-[47] pointer-events-none overflow-hidden select-none flex items-center justify-center p-6"
          >
            {/* 1. Moonlit Fillorian Glade Veil & Radial Sanctuary Illumination */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.78 }}
              animate={
                reducedMotion
                  ? { opacity: 0.72, scale: 1 }
                  : { opacity: [0, 0.88, 0.72, 0], scale: [0.78, 1.06, 1.18, 1.26] }
              }
              transition={{ duration: isMatch ? 2.65 : 2.1, ease: SMOOTH_EASE }}
              style={{
                background:
                  'radial-gradient(circle at 50% 48%, rgba(255, 253, 245, 0.28) 0%, rgba(167, 243, 208, 0.22) 26%, rgba(6, 78, 59, 0.36) 56%, rgba(4, 14, 12, 0.72) 100%)',
              }}
              className="absolute inset-0 will-change-transform"
            />

            {/* 2. Diagonal Silver-Emerald Forest Light Shafts */}
            {!reducedMotion && (
              <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
                {[0, 1, 2].map((beamIdx) => (
                  <motion.div
                    key={`beam_${beamIdx}`}
                    initial={{ opacity: 0, x: '-22%', scaleY: 0.92 }}
                    animate={{
                      opacity: [0, 0.34 - beamIdx * 0.06, 0.2, 0],
                      x: ['-18%', '10%', '26%'],
                      scaleY: [0.92, 1.04, 1],
                    }}
                    transition={{
                      duration: isMatch ? 2.45 : 1.95,
                      delay: beamIdx * 0.14,
                      ease: SMOOTH_EASE,
                    }}
                    style={{
                      left: `${16 + beamIdx * 24}%`,
                      background:
                        beamIdx === 1
                          ? 'linear-gradient(180deg, rgba(254,249,195,0.42) 0%, rgba(167,243,208,0.22) 48%, transparent 100%)'
                          : 'linear-gradient(180deg, rgba(241,245,249,0.34) 0%, rgba(52,211,153,0.16) 52%, transparent 100%)',
                    }}
                    className="absolute -top-12 bottom-0 w-[18%] -skew-x-[22deg] will-change-transform"
                  />
                ))}
              </div>
            )}

            {/* 3. Expanding Concentric Moon-Silver & Emerald Halo Rings */}
            {!reducedMotion && (
              <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  initial={{ scale: 0.24, opacity: 0.95, rotate: -14 }}
                  animate={{ scale: 1.9, opacity: 0, rotate: 28 }}
                  transition={{ duration: 1.7, ease: SMOOTH_EASE }}
                  className="w-60 h-60 sm:w-80 sm:h-80 rounded-full border border-emerald-200/75 shadow-[0_0_52px_rgba(167,243,208,0.65),inset_0_0_32px_rgba(255,253,245,0.45)] will-change-transform"
                />
                <motion.div
                  initial={{ scale: 0.18, opacity: 0.9, rotate: 18 }}
                  animate={{ scale: 1.48, opacity: 0, rotate: -26 }}
                  transition={{ duration: 1.45, delay: 0.18, ease: SMOOTH_EASE }}
                  className="absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full border border-amber-200/70 border-dashed shadow-[0_0_38px_rgba(253,230,138,0.5)] will-change-transform"
                />
              </div>
            )}

            {/* 4. Rising Moonlit Silver-Ivory Petals & Fillorian Starmotes */}
            {!reducedMotion && (
              <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
                {PETAL_SEEDS.map((petal) => (
                  <motion.div
                    key={petal.id}
                    initial={{
                      opacity: 0,
                      y: '105vh',
                      x: 0,
                      scale: petal.scale * 0.65,
                      rotate: petal.rotateFrom,
                    }}
                    animate={{
                      opacity: [0, 0.92, 0.78, 0],
                      y: '-12vh',
                      x: petal.driftX,
                      scale: [petal.scale * 0.7, petal.scale * 1.15, petal.scale * 0.85],
                      rotate: petal.rotateTo,
                    }}
                    transition={{
                      duration: petal.duration,
                      delay: petal.delay,
                      ease: SMOOTH_EASE,
                    }}
                    style={{ left: `${petal.startX}%` }}
                    className="absolute top-0 will-change-transform"
                  >
                    {petal.isEmerald ? (
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                        <path
                          d="M8 0.8 L9.8 6.2 L15.2 8 L9.8 9.8 L8 15.2 L6.2 9.8 L0.8 8 L6.2 6.2 Z"
                          fill="#A7F3D0"
                        />
                      </svg>
                    ) : (
                      <svg width="16" height="22" viewBox="0 0 16 22" fill="none">
                        <path
                          d="M8 1 C12.5 5.2 14.5 11.4 8 21 C1.5 11.4 3.5 5.2 8 1 Z"
                          fill="rgba(255, 253, 245, 0.92)"
                          stroke="rgba(253, 230, 138, 0.6)"
                          strokeWidth="0.7"
                        />
                      </svg>
                    )}
                  </motion.div>
                ))}
              </div>
            )}

            {/* 5. Centerpiece Sovereign White Stag Crest & Editorial Typography */}
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.52, ease: SMOOTH_EASE }}
              className="relative z-10 flex flex-col items-center text-center max-w-lg w-full px-7 py-6 rounded-2xl bg-gradient-to-b from-[#071814]/88 via-[#0a1b17]/92 to-[#0e1612]/90 border border-emerald-200/55 shadow-[0_0_65px_rgba(167,243,208,0.36),0_0_110px_rgba(253,230,138,0.22)] backdrop-blur-md"
            >
              {/* Hand-crafted White Lady Stag Antler & Crescent Sovereign Emblem */}
              <div className="relative w-36 h-32 sm:w-44 sm:h-36 flex items-center justify-center mb-1">
                <svg
                  viewBox="0 0 220 180"
                  className="w-full h-full overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="wlIvoryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="52%" stopColor="#E2F8EE" />
                      <stop offset="100%" stopColor="#FDE68A" />
                    </linearGradient>
                    <linearGradient id="wlGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#FEF3C7" />
                      <stop offset="100%" stopColor="#D97706" />
                    </linearGradient>
                    <radialGradient id="wlHaloGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="rgba(255,253,245,0.48)" />
                      <stop offset="52%" stopColor="rgba(110,231,183,0.22)" />
                      <stop offset="100%" stopColor="rgba(16,185,129,0)" />
                    </radialGradient>
                  </defs>

                  {/* Soft Sanctuary Glow Behind Emblem */}
                  <motion.circle
                    cx="110"
                    cy="92"
                    r="74"
                    fill="url(#wlHaloGrad)"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.7, ease: SMOOTH_EASE }}
                  />

                  {/* Outer Celestial Astrolabe Circle */}
                  <motion.g
                    style={{ originX: '110px', originY: '92px' }}
                    initial={{ rotate: -18, opacity: 0 }}
                    animate={{ rotate: reducedMotion ? 0 : 12, opacity: 0.78 }}
                    transition={{ duration: 2.2, ease: SMOOTH_EASE }}
                  >
                    <circle
                      cx="110"
                      cy="92"
                      r="68"
                      stroke="url(#wlGoldGrad)"
                      strokeWidth="1.15"
                      strokeDasharray="4 5"
                    />
                    <circle
                      cx="110"
                      cy="92"
                      r="58"
                      stroke="rgba(167,243,208,0.52)"
                      strokeWidth="0.9"
                    />
                  </motion.g>

                  {/* Left Sovereign Antler Crown */}
                  <motion.path
                    d="M96 106 C76 92 60 72 52 46 C49 36 51 24 58 16 M64 78 C46 72 34 62 28 48 M56 58 C42 46 38 32 41 20 M75 88 C66 72 67 56 75 44 M84 96 C78 82 81 68 88 58"
                    stroke="url(#wlIvoryGrad)"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: reducedMotion ? 1 : 0, opacity: 0.3 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.85, delay: 0.08, ease: SMOOTH_EASE }}
                  />

                  {/* Right Sovereign Antler Crown (Mirrored) */}
                  <motion.path
                    d="M124 106 C144 92 160 72 168 46 C171 36 169 24 162 16 M156 78 C174 72 186 62 192 48 M164 58 C178 46 182 32 179 20 M145 88 C154 72 153 56 145 44 M136 96 C142 82 139 68 132 58"
                    stroke="url(#wlIvoryGrad)"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: reducedMotion ? 1 : 0, opacity: 0.3 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.85, delay: 0.08, ease: SMOOTH_EASE }}
                  />

                  {/* Noble White Stag Silhouette Profile Crest */}
                  <motion.path
                    d="M110 88 L98 106 L94 128 L104 146 L110 156 L116 146 L126 128 L122 106 Z"
                    fill="rgba(255, 253, 245, 0.14)"
                    stroke="url(#wlIvoryGrad)"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                    initial={{ pathLength: reducedMotion ? 1 : 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.72, delay: 0.2, ease: SMOOTH_EASE }}
                  />

                  {/* Luminous Crescent Moon & Fillorian Star Between the Antlers */}
                  <motion.path
                    d="M118 40 A14 14 0 1 0 118 66 A10.5 10.5 0 1 1 118 40 Z"
                    fill="url(#wlGoldGrad)"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.65, delay: 0.34, ease: SMOOTH_EASE }}
                    style={{ originX: '110px', originY: '53px' }}
                  />
                  <motion.path
                    d="M110 24 L112.4 31.6 L120 34 L112.4 36.4 L110 44 L107.6 36.4 L100 34 L107.6 31.6 Z"
                    fill="#FFFDF5"
                    initial={{ opacity: 0, scale: 0.3 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.55, delay: 0.44, ease: SMOOTH_EASE }}
                    style={{ originX: '110px', originY: '34px' }}
                  />

                  {/* Subtle Fillorian Laurel Arc Beneath */}
                  <motion.path
                    d="M66 138 C82 154 96 160 110 162 C124 160 138 154 154 138"
                    stroke="rgba(110, 231, 183, 0.8)"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    initial={{ pathLength: reducedMotion ? 1 : 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.7, delay: 0.38, ease: SMOOTH_EASE }}
                  />
                </svg>
              </div>

              {/* Clean Unboxed Kicker with Typographic Separator */}
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.24, ease: SMOOTH_EASE }}
                className="text-xs font-cinzel font-semibold tracking-[0.2em] text-emerald-200/95"
              >
                {t('victory.whiteLadyKicker')}
              </motion.p>

              {/* Winner Display Headline */}
              <motion.h2
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.34, ease: SMOOTH_EASE }}
                className="mt-1 text-2xl sm:text-3xl font-decorative font-black text-amber-50 drop-shadow-[0_2px_18px_rgba(167,243,208,0.55)] text-balance"
              >
                {sequence.winnerName}
              </motion.h2>

              {/* Hairline Gold-Emerald Divider */}
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.42, ease: SMOOTH_EASE }}
                className="my-2.5 h-px w-40 bg-gradient-to-r from-transparent via-emerald-200/75 to-transparent"
              />

              {/* Poetic Subtitle */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.48, ease: SMOOTH_EASE }}
                className="text-xs sm:text-sm font-cinzel text-amber-100/90 tracking-wide"
              >
                {isMatch
                  ? t('victory.whiteLadyMatchSubtitle')
                  : t('victory.whiteLadyRoundSubtitle')}
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
);

WhiteLadyVictoryOverlay.displayName = 'WhiteLadyVictoryOverlay';
