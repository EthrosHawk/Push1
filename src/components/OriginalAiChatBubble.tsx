import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { OriginalAiChatEvent } from '../utils/originalAiChat';
import { getOpponentAvatarForDifficulty } from '../utils/avatars';

interface OriginalAiChatBubbleProps {
  bubble: OriginalAiChatEvent | null;
  speakerName: string;
  onDismiss?: () => void;
}

export const OriginalAiChatBubble: React.FC<OriginalAiChatBubbleProps> = ({
  bubble,
  speakerName,
  onDismiss,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const avatar = bubble ? getOpponentAvatarForDifficulty(bubble.difficulty) : null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute top-2 right-2 sm:top-3 sm:right-3 z-30 flex justify-end max-w-[min(86vw,290px)] sm:max-w-[275px] md:max-w-[305px]"
    >
      <AnimatePresence mode="wait">
        {bubble && (
          <motion.button
            key={bubble.id}
            type="button"
            onClick={onDismiss}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.94 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.96 }
            }
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{
              borderColor: `${bubble.accentHex}88`,
              boxShadow: `0 12px 28px rgba(0, 0, 0, 0.78), 0 0 18px ${bubble.accentHex}2a`,
            }}
            className="pointer-events-auto relative text-left rounded-2xl rounded-tl-md border bg-[#110b08]/92 backdrop-blur-md px-3 py-2 cursor-pointer transition-opacity hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            title={speakerName}
          >
            {/* Subtle left-side speech tail pointing toward the opponent seat */}
            <span
              aria-hidden="true"
              style={{
                borderColor: `${bubble.accentHex}88`,
              }}
              className="hidden lg:block absolute top-4 -left-[6px] w-2.5 h-2.5 rotate-45 bg-[#110b08] border-l border-b"
            />

            <div className="flex items-start gap-2.5">
              {avatar && (
                <div
                  className="w-7 h-7 rounded-full overflow-hidden shrink-0 border mt-0.5 bg-black/60"
                  style={{ borderColor: `${bubble.accentHex}aa` }}
                >
                  <img
                    src={avatar.avatarUrl}
                    alt={speakerName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-1.5 text-[10px] leading-tight mb-0.5 min-w-0">
                  <span
                    className="font-cinzel font-bold truncate"
                    style={{ color: bubble.accentHex }}
                  >
                    {speakerName}
                  </span>
                  <span aria-hidden="true" className="text-amber-500/45">
                    ·
                  </span>
                  <span className="text-[9.5px] text-amber-200/65 truncate">
                    {bubble.toneTag}
                  </span>
                </div>
                <p className="text-[11.5px] sm:text-xs text-amber-50/95 leading-snug font-normal">
                  “{bubble.text}”
                </p>
              </div>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
