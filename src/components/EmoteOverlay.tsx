import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ActiveEmoteEvent, MagicalEmoteId } from '../types/game';
import { getEmoteById, MAGICAL_EMOTES } from '../utils/emotes';
import { User, X } from 'lucide-react';

interface EmoteGlyphProps {
  emoteId: MagicalEmoteId;
  className?: string;
}

export const EmoteGlyph: React.FC<EmoteGlyphProps> = ({ emoteId, className = 'w-4 h-4' }) => {
  switch (emoteId) {
    case 'spark_burst':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2L14.2 8.8L21 9.5L15.4 13.7L17.2 20.5L12 16.5L6.8 20.5L8.6 13.7L3 9.5L9.8 8.8L12 2Z"
            stroke="#fef08a"
            strokeWidth="1.6"
            fill="#f59e0b"
            fillOpacity="0.35"
          />
          <circle cx="12" cy="12" r="2.2" fill="#fef08a" />
        </svg>
      );
    case 'chilling_frost':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2V22M4.2 6.5L19.8 17.5M19.8 6.5L4.2 17.5"
            stroke="#bae6fd"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M9.5 4.2L12 6.5L14.5 4.2M9.5 19.8L12 17.5L14.5 19.8M5 9.5L7.6 10.6L6.4 13.2M19 9.5L16.4 10.6L17.6 13.2"
            stroke="#38bdf8"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'arcane_wink':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3L19.5 12L12 21L4.5 12L12 3Z"
            stroke="#e9d5ff"
            strokeWidth="1.6"
            fill="#c084fc"
            fillOpacity="0.28"
          />
          <path
            d="M8.5 12C9.8 10.5 14.2 10.5 15.5 12"
            stroke="#f5d0fe"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="17.5" cy="6.5" r="1.3" fill="#f5d0fe" />
        </svg>
      );
    case 'sovereign_salute':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M4 17L5.8 7.5L10 11.5L12 5.5L14 11.5L18.2 7.5L20 17H4Z"
            stroke="#fde68a"
            strokeWidth="1.6"
            strokeLinejoin="round"
            fill="#10b981"
            fillOpacity="0.32"
          />
          <path d="M5 20H19" stroke="#fde68a" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'shadow_moth':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 7C9.5 4.2 4.2 4.5 3.5 9.2C3 12.6 6.8 14.8 10.5 13.8C7.6 15.6 6.5 18.8 8.8 19.6C10.5 20.2 11.7 18.2 12 16.5C12.3 18.2 13.5 20.2 15.2 19.6C17.5 18.8 16.4 15.6 13.5 13.8C17.2 14.8 21 12.6 20.5 9.2C19.8 4.5 14.5 4.2 12 7Z"
            stroke="#fda4af"
            strokeWidth="1.5"
            fill="#f43f5e"
            fillOpacity="0.32"
          />
          <path d="M12 6V17.5" stroke="#ffe4e6" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'chronos_ripple':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="8.5"
            stroke="#a5f3fc"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <circle cx="12" cy="12" r="5" stroke="#22d3ee" strokeWidth="1.5" />
          <path
            d="M12 8.2V12.2L14.8 13.8"
            stroke="#ecfeff"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};

interface EmotePickerPopoverProps {
  isOpen: boolean;
  isFr: boolean;
  isCooldownActive: boolean;
  onSelectEmote: (emoteId: MagicalEmoteId) => void;
  onChangeAvatar?: () => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLDivElement | null>;
  align?: 'left' | 'right';
  echoTargetEmoteId?: MagicalEmoteId | null;
}

export const EmotePickerPopover: React.FC<EmotePickerPopoverProps> = ({
  isOpen,
  isFr,
  isCooldownActive,
  onSelectEmote,
  onChangeAvatar,
  onClose,
  anchorRef,
  align = 'left',
  echoTargetEmoteId = null,
}) => {
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, onClose, anchorRef]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={popoverRef}
          role="dialog"
          aria-label={isFr ? 'Gestes magiques Brakebills' : 'Brakebills Magical Emotes'}
          initial={{ opacity: 0, y: -6, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.96 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className={`absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } top-full mt-1.5 z-50 w-[min(92vw,320px)] rounded-xl border border-amber-500/55 bg-[#120b08]/95 backdrop-blur-md shadow-[0_18px_42px_rgba(0,0,0,0.88)] p-2.5`}
        >
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-amber-900/50">
            <div className="min-w-0">
              <div className="text-[11px] font-cinzel font-bold uppercase tracking-wider text-amber-200 truncate">
                {isFr ? 'Gestes Magiques' : 'Magical Gestures'}
              </div>
              <div className="text-[10px] text-amber-400/70 truncate">
                {isCooldownActive
                  ? isFr
                    ? 'Recharge du sort...'
                    : 'Recharging gesture...'
                  : echoTargetEmoteId
                  ? isFr
                    ? 'Faites écho pour la Résonance !'
                    : 'Echo rival for Harmonic Resonance!'
                  : isFr
                  ? 'Envoyer à votre adversaire · Raccourcis F1–F4'
                  : 'Cast toward your rival · F1–F4 quick keys'}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={isFr ? 'Fermer les émotes' : 'Close emotes'}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-amber-300/75 hover:text-amber-100 hover:bg-amber-900/40 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {MAGICAL_EMOTES.map((emote) => {
              const isEchoMatch = echoTargetEmoteId === emote.id;
              return (
                <button
                  key={emote.id}
                  type="button"
                  disabled={isCooldownActive}
                  onClick={() => {
                    onSelectEmote(emote.id);
                    onClose();
                  }}
                  title={isFr ? emote.taglineFr : emote.tagline}
                  style={{
                    borderColor: isEchoMatch ? emote.secondaryHex : `${emote.accentHex}55`,
                    boxShadow: isEchoMatch ? `0 0 12px ${emote.glowRgba}` : undefined,
                  }}
                  className={`group relative min-h-[44px] flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-all active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed ${
                    isEchoMatch ? 'bg-black/85' : 'bg-black/55 hover:bg-black/80'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                    style={{
                      backgroundColor: `${emote.accentHex}22`,
                      border: `1px solid ${emote.accentHex}66`,
                    }}
                  >
                    <EmoteGlyph emoteId={emote.id} className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1 flex flex-col">
                    <span className="text-[11px] font-cinzel font-bold text-amber-100 whitespace-nowrap truncate">
                      {isFr ? emote.nameFr : emote.name}
                    </span>
                    {isEchoMatch ? (
                      <span
                        className="text-[9px] font-cinzel font-bold uppercase tracking-wider whitespace-nowrap"
                        style={{ color: emote.secondaryHex }}
                      >
                        {isFr ? '✦ Résonance' : '✦ Resonate'}
                      </span>
                    ) : emote.hotkey ? (
                      <span className="text-[9px] font-mono tabular-nums text-amber-300/70 whitespace-nowrap truncate">
                        {emote.hotkey} · {isFr ? emote.moodFr : emote.moodEn}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>

          {onChangeAvatar && (
            <div className="mt-2 pt-2 border-t border-amber-900/45 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onChangeAvatar();
                }}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-amber-700/50 bg-amber-950/40 hover:bg-amber-900/55 text-[11px] font-cinzel font-semibold text-amber-200 whitespace-nowrap transition-colors"
              >
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span>{isFr ? 'Changer de portrait' : 'Switch Avatar'}</span>
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface EmoteTravelLayerProps {
  activeEmotes: ActiveEmoteEvent[];
  prefersReducedMotion: boolean;
}

/**
 * Renders lightweight streaking projectiles across the TurnHeader bridge
 * from sender portrait side toward the target combatant's portrait.
 */
export const EmoteTravelLayer: React.FC<EmoteTravelLayerProps> = ({
  activeEmotes,
  prefersReducedMotion,
}) => {
  if (activeEmotes.length === 0 || prefersReducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-20 rounded-xl"
    >
      <AnimatePresence>
        {activeEmotes.map((evt) => {
          const meta = getEmoteById(evt.emoteId);
          const fromLeft = evt.sender === 'player';

          return (
            <motion.div
              key={`travel-${evt.id}`}
              initial={{
                left: fromLeft ? '7%' : '93%',
                opacity: 0,
                scale: 0.7,
              }}
              animate={{
                left: fromLeft ? ['7%', '50%', '92%'] : ['93%', '50%', '8%'],
                opacity: [0, 1, 0.95, 0],
                scale: [0.75, 1.2, 0.85],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
              style={{
                top: '50%',
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute flex items-center"
            >
              {/* Luminous Trail */}
              <div
                className="w-14 sm:w-20 h-1.5 rounded-full"
                style={{
                  background: fromLeft
                    ? `linear-gradient(90deg, transparent 0%, ${meta.accentHex} 60%, ${meta.secondaryHex} 100%)`
                    : `linear-gradient(270deg, transparent 0%, ${meta.accentHex} 60%, ${meta.secondaryHex} 100%)`,
                }}
              />
              <div
                className="w-6 h-6 -mx-3 rounded-full flex items-center justify-center border"
                style={{
                  backgroundColor: `${meta.accentHex}35`,
                  borderColor: meta.secondaryHex,
                  boxShadow: `0 0 12px ${meta.glowRgba}`,
                }}
              >
                <EmoteGlyph emoteId={evt.emoteId} className="w-3.5 h-3.5" />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

interface EmotePortraitEffectProps {
  incomingEmote: ActiveEmoteEvent | undefined;
  align: 'left' | 'right';
  senderName: string;
  isFr: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Renders the bespoke elemental visual burst directly on the target portrait
 * and a crisp floating gesture caption next to the target avatar tile.
 */
export const EmotePortraitEffect: React.FC<EmotePortraitEffectProps> = ({
  incomingEmote,
  align,
  senderName,
  isFr,
  prefersReducedMotion,
}) => {
  const meta = incomingEmote ? getEmoteById(incomingEmote.emoteId) : null;
  const label = meta ? (isFr ? meta.nameFr : meta.name) : '';

  return (
    <AnimatePresence>
      {incomingEmote && meta && (
        <motion.div
          key={`impact-${incomingEmote.id}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          {/* Expanding Elemental Aura Ring centered on the Portrait */}
          <motion.div
            className="absolute -inset-2 rounded-full border-2"
            style={{
              borderColor: meta.secondaryHex,
              boxShadow: `0 0 16px ${meta.glowRgba}`,
            }}
            initial={prefersReducedMotion ? { opacity: 0.9 } : { scale: 0.72, opacity: 0 }}
            animate={
              prefersReducedMotion
                ? { opacity: [0.9, 0.7, 0] }
                : { scale: [0.75, 1.38, 1.62], opacity: [0, 0.95, 0] }
            }
            transition={{ duration: 0.85, delay: prefersReducedMotion ? 0 : 0.28, ease: 'easeOut' }}
          />

          {/* Gesture-Specific Vector Burst */}
          {!prefersReducedMotion && (
            <motion.div
              className="absolute -inset-3 flex items-center justify-center"
              initial={{ scale: 0.5, opacity: 0, rotate: -15 }}
              animate={{
                scale: [0.5, 1.18, 1.05, 1.25],
                opacity: [0, 1, 0.9, 0],
                rotate:
                  incomingEmote.emoteId === 'chilling_frost'
                    ? [0, 90, 160]
                    : incomingEmote.emoteId === 'chronos_ripple'
                    ? [0, -140, -240]
                    : [-12, 8, 18],
              }}
              transition={{ duration: 1.15, delay: 0.24, ease: 'easeOut' }}
            >
              {incomingEmote.emoteId === 'spark_burst' && (
                <svg viewBox="0 0 64 64" className="w-full h-full">
                  <path
                    d="M32 3L35 16M32 48L32 61M3 32L16 32M48 32L61 32M11 11L20 20M44 44L53 53M53 11L44 20M20 44L11 53"
                    stroke="#fef08a"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <circle cx="19" cy="14" r="2" fill="#f59e0b" />
                  <circle cx="48" cy="18" r="2.2" fill="#fef08a" />
                  <circle cx="15" cy="46" r="1.8" fill="#fef08a" />
                </svg>
              )}
              {incomingEmote.emoteId === 'chilling_frost' && (
                <svg viewBox="0 0 64 64" className="w-full h-full">
                  <polygon
                    points="32,4 56,18 56,46 32,60 8,46 8,18"
                    fill="none"
                    stroke="#7dd3fc"
                    strokeWidth="2"
                  />
                  <path
                    d="M32 6V58M9.5 19L54.5 45M54.5 19L9.5 45"
                    stroke="#e0f2fe"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              )}
              {incomingEmote.emoteId === 'arcane_wink' && (
                <svg viewBox="0 0 64 64" className="w-full h-full">
                  <polygon
                    points="32,4 58,32 32,60 6,32"
                    fill="none"
                    stroke="#e9d5ff"
                    strokeWidth="2"
                  />
                  <circle cx="14" cy="14" r="2.2" fill="#f5d0fe" />
                  <circle cx="50" cy="14" r="2" fill="#c084fc" />
                  <circle cx="50" cy="50" r="2.2" fill="#f5d0fe" />
                </svg>
              )}
              {incomingEmote.emoteId === 'sovereign_salute' && (
                <svg viewBox="0 0 64 64" className="w-full h-full">
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="#fde68a"
                    strokeWidth="1.8"
                    strokeDasharray="6 5"
                  />
                  <path
                    d="M21 20L24 11L32 16L40 11L43 20H21Z"
                    fill="#10b981"
                    fillOpacity="0.65"
                    stroke="#fde68a"
                    strokeWidth="1.6"
                  />
                </svg>
              )}
              {incomingEmote.emoteId === 'shadow_moth' && (
                <svg viewBox="0 0 64 64" className="w-full h-full">
                  <path
                    d="M18 18C12 13 8 17 11 22C14 25 18 22 18 18ZM46 18C52 13 56 17 53 22C50 25 46 22 46 18Z"
                    fill="#f43f5e"
                    fillOpacity="0.7"
                    stroke="#fda4af"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="25"
                    fill="none"
                    stroke="#fb7185"
                    strokeWidth="1.6"
                    strokeDasharray="4 4"
                  />
                </svg>
              )}
              {incomingEmote.emoteId === 'chronos_ripple' && (
                <svg viewBox="0 0 64 64" className="w-full h-full">
                  <circle
                    cx="32"
                    cy="32"
                    r="27"
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2"
                    strokeDasharray="8 4 2 4"
                  />
                  <circle cx="32" cy="5" r="2.3" fill="#a5f3fc" />
                  <circle cx="32" cy="59" r="2.3" fill="#a5f3fc" />
                </svg>
              )}
            </motion.div>
          )}

          {/* Crisp Floating Gesture Reaction Caption under Target Portrait */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.9 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, delay: prefersReducedMotion ? 0 : 0.25 }}
            style={{
              borderColor: meta.accentHex,
              boxShadow: `0 6px 20px rgba(0,0,0,0.85), 0 0 12px ${meta.glowRgba}`,
            }}
            className={`absolute top-full mt-2 ${
              align === 'right' ? 'right-0' : 'left-0'
            } flex items-center gap-1.5 px-2.5 py-1 rounded-lg border bg-[#120b08]/95 backdrop-blur-md whitespace-nowrap shadow-xl`}
          >
            <EmoteGlyph emoteId={incomingEmote.emoteId} className="w-3.5 h-3.5 shrink-0" />
            <span
              className="text-[11px] font-cinzel font-bold tracking-wide"
              style={{ color: meta.secondaryHex }}
            >
              {label}
            </span>
            <span className="text-[9px] text-amber-200/65 hidden sm:inline">
              · {senderName.split(' ')[0]}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
