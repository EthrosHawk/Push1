import React, { useEffect, useState } from 'react';
import { Sparkles, Flame } from 'lucide-react';

export interface RippleEvent {
  id: string;
  type: 'gain' | 'loss';
  delta: number;
  label: string;
  xPercent: number; // e.g. 50%
  yPercent: number; // e.g. 45%
}

interface AmbientRippleOverlayProps {
  ambientMagic: number;
  triggerRipple?: RippleEvent | null;
}

export const AmbientRippleOverlay: React.FC<AmbientRippleOverlayProps> = ({
  ambientMagic,
  triggerRipple,
}) => {
  const [ripples, setRipples] = useState<RippleEvent[]>([]);
  const [prevMagic, setPrevMagic] = useState<number>(ambientMagic);

  // Detect natural shifts in ambientMagic
  useEffect(() => {
    if (prevMagic !== ambientMagic) {
      const delta = ambientMagic - prevMagic;
      if (Math.abs(delta) >= 15) {
        const isGain = delta > 0;
        const newRipple: RippleEvent = {
          id: 'rip_' + Math.random().toString(36).substring(2, 9),
          type: isGain ? 'gain' : 'loss',
          delta,
          label: isGain
            ? `+${delta} Ambience Restored`
            : `${delta} Ambience Siphoned`,
          xPercent: 50,
          yPercent: 46,
        };

        setRipples((prev) => [...prev, newRipple]);

        // Auto remove ripple after animation finishes (1.5s)
        const timer = setTimeout(() => {
          setRipples((r) => r.filter((item) => item.id !== newRipple.id));
        }, 1500);

        setPrevMagic(ambientMagic);
        return () => clearTimeout(timer);
      }
      setPrevMagic(ambientMagic);
    }
  }, [ambientMagic, prevMagic]);

  // Handle external forced ripple events (e.g. from surge, focus, or card transmutation)
  useEffect(() => {
    if (triggerRipple) {
      setRipples((prev) => [...prev, triggerRipple]);
      const timer = setTimeout(() => {
        setRipples((r) => r.filter((item) => item.id !== triggerRipple.id));
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [triggerRipple]);

  if (ripples.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-20 overflow-hidden">
      {ripples.map((ripple) => {
        const isGain = ripple.type === 'gain';

        return (
          <div key={ripple.id} className="absolute inset-0">
            {/* Atmospheric Screen Flash / Tint */}
            <div
              className={`absolute inset-0 ${
                isGain ? 'animate-ambient-gain-flash' : 'animate-ambient-loss-flash'
              }`}
            />

            {/* Origin Anchor */}
            <div
              className="absolute"
              style={{
                left: `${ripple.xPercent}%`,
                top: `${ripple.yPercent}%`,
              }}
            >
              {/* Primary Expanding Ripple Ring */}
              <div
                className={`absolute w-72 h-72 rounded-full border-2 ${
                  isGain
                    ? 'border-amber-400 animate-ripple-gain-1'
                    : 'border-red-500 animate-ripple-loss-1'
                }`}
              />

              {/* Secondary Trailing Harmonic Ring */}
              <div
                className={`absolute w-72 h-72 rounded-full border ${
                  isGain
                    ? 'border-emerald-400 animate-ripple-gain-2'
                    : 'border-purple-600 animate-ripple-loss-1'
                }`}
                style={{ animationDelay: '0.18s' }}
              />

              {/* Runic Circular Waveform */}
              <svg
                className="absolute w-80 h-80 -translate-x-1/2 -translate-y-1/2 animate-rune-wave"
                viewBox="0 0 200 200"
                fill="none"
              >
                <circle
                  cx="100"
                  cy="100"
                  r="78"
                  stroke={isGain ? '#f59e0b' : '#ef4444'}
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="62"
                  stroke={isGain ? '#34d399' : '#a855f7'}
                  strokeWidth="1"
                  strokeDasharray="3 7"
                />
              </svg>

              {/* Floating Energy Delta Badge */}
              <div className="absolute -translate-x-1/2 -translate-y-1/2 mt-12 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-amber-900/60 shadow-2xl animate-float-delta">
                {isGain ? (
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                ) : (
                  <Flame className="w-3.5 h-3.5 text-red-400" />
                )}
                <span
                  className={`text-xs font-mono-numbers font-black tracking-wider ${
                    isGain ? 'text-amber-300' : 'text-red-400'
                  }`}
                >
                  {ripple.label}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
