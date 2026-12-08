import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HarmonicResonanceEvent, MagicalEmoteId } from '../types/game';
import { getEmoteById, HARMONIC_RESONANCE_TITLES } from '../utils/emotes';
import { EmoteGlyph } from './EmoteOverlay';
import { useLanguage } from '../i18n/LanguageContext';

interface TableHarmonicResonanceOverlayProps {
  resonance: HarmonicResonanceEvent | null;
}

const renderMandalaMotif = (
  emoteId: MagicalEmoteId,
  accentHex: string,
  secondaryHex: string
) => {
  switch (emoteId) {
    case 'spark_burst':
      return (
        <>
          <polygon
            points="120,22 140,86 208,92 152,134 172,200 120,160 68,200 88,134 32,92 100,86"
            fill={accentHex}
            fillOpacity="0.16"
            stroke={secondaryHex}
            strokeWidth="1.8"
          />
          <path
            d="M120 12V48M120 192V228M12 120H48M192 120H228M44 44L70 70M170 170L196 196M196 44L170 70M70 170L44 196"
            stroke={secondaryHex}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      );
    case 'chilling_frost':
      return (
        <>
          <polygon
            points="120,18 208,69 208,171 120,222 32,171 32,69"
            fill={accentHex}
            fillOpacity="0.13"
            stroke={secondaryHex}
            strokeWidth="1.8"
          />
          <polygon
            points="120,42 187,81 187,159 120,198 53,159 53,81"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.4"
            strokeDasharray="6 4"
          />
          <path
            d="M120 22V218M35 71L205 169M205 71L35 169"
            stroke={secondaryHex}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      );
    case 'arcane_wink':
      return (
        <>
          <polygon
            points="120,18 222,120 120,222 18,120"
            fill={accentHex}
            fillOpacity="0.14"
            stroke={secondaryHex}
            strokeWidth="1.8"
          />
          <polygon
            points="48,48 192,48 192,192 48,192"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.4"
            strokeDasharray="8 5"
          />
          <circle cx="120" cy="120" r="34" fill="none" stroke={secondaryHex} strokeWidth="1.6" />
        </>
      );
    case 'sovereign_salute':
      return (
        <>
          <circle
            cx="120"
            cy="120"
            r="84"
            fill={accentHex}
            fillOpacity="0.12"
            stroke={secondaryHex}
            strokeWidth="1.8"
            strokeDasharray="10 5 3 5"
          />
          <polygon
            points="120,28 144,96 212,120 144,144 120,212 96,144 28,120 96,96"
            fill="none"
            stroke={secondaryHex}
            strokeWidth="1.6"
          />
        </>
      );
    case 'shadow_moth':
      return (
        <>
          <circle
            cx="120"
            cy="120"
            r="82"
            fill={accentHex}
            fillOpacity="0.14"
            stroke={secondaryHex}
            strokeWidth="1.6"
            strokeDasharray="5 5"
          />
          <path
            d="M120 74C92 40 42 48 36 96C32 132 72 150 104 138C74 158 64 190 90 198C106 204 116 184 120 164C124 184 134 204 150 198C176 190 166 158 136 138C168 150 208 132 204 96C198 48 148 40 120 74Z"
            fill={accentHex}
            fillOpacity="0.18"
            stroke={secondaryHex}
            strokeWidth="1.7"
          />
        </>
      );
    case 'chronos_ripple':
      return (
        <>
          <circle
            cx="120"
            cy="120"
            r="92"
            fill={accentHex}
            fillOpacity="0.1"
            stroke={secondaryHex}
            strokeWidth="1.8"
            strokeDasharray="12 6 3 6"
          />
          <circle
            cx="120"
            cy="120"
            r="64"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />
          <path
            d="M120 56V120L166 146"
            stroke={secondaryHex}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );
  }
};

export const TableHarmonicResonanceOverlay: React.FC<TableHarmonicResonanceOverlayProps> = ({
  resonance,
}) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const prefersReducedMotion = Boolean(useReducedMotion());

  const meta = resonance ? getEmoteById(resonance.emoteId) : null;
  const motifLabel = resonance
    ? isFr
      ? HARMONIC_RESONANCE_TITLES[resonance.emoteId].fr
      : HARMONIC_RESONANCE_TITLES[resonance.emoteId].en
    : '';

  return (
    <div
      aria-hidden="true"
      data-harmonic-resonance={resonance ? resonance.emoteId : undefined}
      className="pointer-events-none absolute inset-0 z-[18] overflow-hidden rounded-2xl md:rounded-3xl"
    >
      <AnimatePresence>
        {resonance && meta && (
          <motion.div
            key={resonance.id}
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            {/* 1. Ambient Tabletop Harmonic Wash */}
            <motion.div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(ellipse at center, ${meta.glowRgba} 0%, ${meta.accentHex}22 45%, transparent 78%)`,
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.85, 0.65, 0] }}
              transition={{ duration: 2.5, ease: 'easeInOut' }}
            />

            {/* 2. Converging Opposing Energy Streams (Top Opponent Edge <-> Bottom Player Edge) */}
            {!prefersReducedMotion && (
              <>
                <motion.div
                  className="absolute left-1/2 -translate-x-1/2 w-1.5 rounded-full"
                  style={{
                    top: '4%',
                    height: '42%',
                    background: `linear-gradient(180deg, transparent 0%, ${meta.accentHex} 55%, ${meta.secondaryHex} 100%)`,
                  }}
                  initial={{ scaleY: 0, opacity: 0, originY: 0 }}
                  animate={{ scaleY: [0, 1, 0.2], opacity: [0, 0.95, 0] }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.div
                  className="absolute left-1/2 -translate-x-1/2 w-1.5 rounded-full"
                  style={{
                    bottom: '4%',
                    height: '42%',
                    background: `linear-gradient(0deg, transparent 0%, ${meta.accentHex} 55%, ${meta.secondaryHex} 100%)`,
                  }}
                  initial={{ scaleY: 0, opacity: 0, originY: 1 }}
                  animate={{ scaleY: [0, 1, 0.2], opacity: [0, 0.95, 0] }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                />
              </>
            )}

            {/* 3. Twin Expanding Harmonic Interference Rings */}
            {!prefersReducedMotion && (
              <>
                <motion.div
                  className="absolute w-44 h-44 sm:w-64 sm:h-64 rounded-full border-2"
                  style={{
                    borderColor: meta.secondaryHex,
                    boxShadow: `0 0 20px ${meta.glowRgba}`,
                  }}
                  initial={{ scale: 0.25, opacity: 0 }}
                  animate={{ scale: [0.25, 2.35], opacity: [0, 0.9, 0] }}
                  transition={{ duration: 1.55, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.div
                  className="absolute w-44 h-44 sm:w-64 sm:h-64 rounded-full border"
                  style={{
                    borderColor: meta.accentHex,
                  }}
                  initial={{ scale: 0.2, opacity: 0 }}
                  animate={{ scale: [0.2, 2.7], opacity: [0, 0.75, 0] }}
                  transition={{ duration: 1.85, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                />
              </>
            )}

            {/* 4. Central Sacred Brakebills Interference Mandala (SVG) */}
            <motion.svg
              viewBox="0 0 240 240"
              className="w-56 h-56 sm:w-72 sm:h-72"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { scale: 0.45, opacity: 0, rotate: -35 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: [0, 0.85, 0] }
                  : { scale: [0.45, 1.06, 1.15], opacity: [0, 0.95, 0], rotate: 55 }
              }
              transition={{ duration: 2.35, ease: 'easeOut' }}
            >
              <circle
                cx="120"
                cy="120"
                r="104"
                fill="none"
                stroke={meta.accentHex}
                strokeWidth="1.5"
                strokeDasharray="6 6"
                strokeOpacity="0.8"
              />
              <circle
                cx="120"
                cy="120"
                r="18"
                fill={meta.secondaryHex}
                fillOpacity="0.22"
                stroke={meta.secondaryHex}
                strokeWidth="1.6"
              />
              {renderMandalaMotif(resonance.emoteId, meta.accentHex, meta.secondaryHex)}
            </motion.svg>

            {/* 5. Four Corner Table Perimeter Sigil Brackets */}
            <motion.div
              className="absolute inset-3 sm:inset-4 rounded-xl border"
              style={{
                borderColor: `${meta.accentHex}88`,
                boxShadow: `inset 0 0 26px ${meta.accentHex}33`,
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.9, 0.4, 0] }}
              transition={{ duration: 2.2, ease: 'easeInOut' }}
            />

            {/* 6. Crisp Centered Harmonic Resonance Plaque */}
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.86, y: 8 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: [0, 1, 1, 0] }
                  : { opacity: [0, 1, 1, 0], scale: [0.88, 1.03, 1, 0.97], y: [8, 0, 0, -4] }
              }
              transition={{ duration: 2.45, times: [0, 0.16, 0.82, 1], ease: 'easeOut' }}
              style={{
                borderColor: meta.accentHex,
                boxShadow: `0 12px 32px rgba(0,0,0,0.86), 0 0 22px ${meta.glowRgba}`,
              }}
              className="absolute flex items-center gap-2.5 px-4 py-2 rounded-xl border bg-[#120b08]/92 backdrop-blur-md"
            >
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: `${meta.accentHex}28`,
                  borderColor: `${meta.secondaryHex}88`,
                }}
              >
                <EmoteGlyph emoteId={resonance.emoteId} className="w-5 h-5" />
              </span>
              <div className="flex flex-col leading-tight">
                <span
                  className="text-[10px] font-cinzel font-bold uppercase tracking-[0.18em] whitespace-nowrap"
                  style={{ color: meta.accentHex }}
                >
                  {isFr ? 'Résonance Harmonique' : 'Harmonic Resonance'}
                </span>
                <span
                  className="text-xs sm:text-sm font-cinzel font-black whitespace-nowrap"
                  style={{ color: meta.secondaryHex }}
                >
                  {motifLabel}
                </span>
                {(typeof resonance.resonanceSurgeGain === 'number' &&
                  resonance.resonanceSurgeGain > 0) ||
                resonance.resonanceSurgeRefreshed ? (
                  <span className="mt-0.5 text-[10px] font-cinzel font-bold text-emerald-300 whitespace-nowrap">
                    {resonance.resonanceSurgeRefreshed
                      ? isFr
                        ? '✦ Sursaut de Résonance prolongé'
                        : '✦ Resonance Surge Refreshed'
                      : isFr
                      ? `✦ Sursaut de Résonance (+${resonance.resonanceSurgeGain} Magie)`
                      : `✦ Resonance Surge (+${resonance.resonanceSurgeGain} Magic)`}
                  </span>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
