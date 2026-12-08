import React from 'react';
import { Sparkles, Zap, Flame } from 'lucide-react';

export interface D20DieProps {
  value: number | null;
  isRolling: boolean;
  isSuccess?: boolean;
  isNat20?: boolean;
  theme?: 'crimson' | 'amber' | 'sky' | 'emerald';
  size?: 'sm' | 'md' | 'lg';
}

export const D20Die: React.FC<D20DieProps> = ({
  value,
  isRolling,
  isSuccess = false,
  isNat20 = false,
  theme = 'amber',
  size = 'md',
}) => {
  const displayVal = value ?? 20;

  const sizeClasses = {
    sm: 'w-20 h-20',
    md: 'w-28 h-28',
    lg: 'w-36 h-36',
  }[size];

  // Theme palettes for the D20 faceted die
  const palette = {
    crimson: {
      center: 'url(#grad-crimson-center)',
      facet1: 'url(#grad-crimson-top)',
      facet2: 'url(#grad-crimson-mid)',
      facet3: 'url(#grad-crimson-dark)',
      stroke: '#f87171',
      glow: 'shadow-[0_0_35px_rgba(239,68,68,0.7)]',
      text: 'text-amber-100',
    },
    amber: {
      center: 'url(#grad-amber-center)',
      facet1: 'url(#grad-amber-top)',
      facet2: 'url(#grad-amber-mid)',
      facet3: 'url(#grad-amber-dark)',
      stroke: '#fbbf24',
      glow: 'shadow-[0_0_35px_rgba(245,158,11,0.6)]',
      text: 'text-amber-100',
    },
    sky: {
      center: 'url(#grad-sky-center)',
      facet1: 'url(#grad-sky-top)',
      facet2: 'url(#grad-sky-mid)',
      facet3: 'url(#grad-sky-dark)',
      stroke: '#38bdf8',
      glow: 'shadow-[0_0_35px_rgba(56,189,248,0.6)]',
      text: 'text-sky-100',
    },
    emerald: {
      center: 'url(#grad-emerald-center)',
      facet1: 'url(#grad-emerald-top)',
      facet2: 'url(#grad-emerald-mid)',
      facet3: 'url(#grad-emerald-dark)',
      stroke: '#34d399',
      glow: 'shadow-[0_0_35px_rgba(52,211,153,0.6)]',
      text: 'text-emerald-100',
    },
  }[isNat20 ? 'amber' : isSuccess ? 'emerald' : theme];

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* 3D Tumbling & Pulsing Die Container */}
      <div
        className={`relative ${sizeClasses} transition-transform duration-500 ${
          isRolling
            ? 'animate-d20-tumble'
            : isNat20
            ? 'animate-bounce drop-shadow-[0_0_25px_#f59e0b]'
            : 'hover:scale-105'
        }`}
        style={{ perspective: 1000 }}
      >
        {/* Glow backdrop aura */}
        <div
          className={`absolute inset-0 rounded-full blur-xl opacity-40 transition-opacity ${
            isNat20
              ? 'bg-amber-400 opacity-90 animate-pulse'
              : isSuccess
              ? 'bg-emerald-500 opacity-70'
              : isRolling
              ? 'bg-amber-600 opacity-50'
              : 'bg-black opacity-30'
          }`}
        />

        {/* 20-SIDED DIE (ICOHAHEDRON) SVG */}
        <svg
          viewBox="0 0 100 100"
          className={`w-full h-full relative z-10 filter ${
            isNat20
              ? 'drop-shadow-[0_0_15px_#fbbf24]'
              : isSuccess
              ? 'drop-shadow-[0_0_12px_#34d399]'
              : 'drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]'
          }`}
        >
          <defs>
            {/* Crimson Gradients */}
            <linearGradient id="grad-crimson-center" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#450a0a" />
              <stop offset="50%" stopColor="#250505" />
              <stop offset="100%" stopColor="#170303" />
            </linearGradient>
            <linearGradient id="grad-crimson-top" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#7f1d1d" />
              <stop offset="100%" stopColor="#350606" />
            </linearGradient>
            <linearGradient id="grad-crimson-mid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#550c0c" />
              <stop offset="100%" stopColor="#220404" />
            </linearGradient>
            <linearGradient id="grad-crimson-dark" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1e0202" />
              <stop offset="100%" stopColor="#3d0808" />
            </linearGradient>

            {/* Amber / Gold Gradients */}
            <linearGradient id="grad-amber-center" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="50%" stopColor="#451a03" />
              <stop offset="100%" stopColor="#240c02" />
            </linearGradient>
            <linearGradient id="grad-amber-top" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
            <linearGradient id="grad-amber-mid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#92400e" />
              <stop offset="100%" stopColor="#341202" />
            </linearGradient>
            <linearGradient id="grad-amber-dark" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1f0a02" />
              <stop offset="100%" stopColor="#5a2305" />
            </linearGradient>

            {/* Sky / Cyan Gradients */}
            <linearGradient id="grad-sky-center" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0369a1" />
              <stop offset="50%" stopColor="#082f49" />
              <stop offset="100%" stopColor="#031624" />
            </linearGradient>
            <linearGradient id="grad-sky-top" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#0c4a6e" />
            </linearGradient>
            <linearGradient id="grad-sky-mid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#075985" />
              <stop offset="100%" stopColor="#042338" />
            </linearGradient>
            <linearGradient id="grad-sky-dark" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#031a29" />
              <stop offset="100%" stopColor="#0b486c" />
            </linearGradient>

            {/* Emerald Gradients */}
            <linearGradient id="grad-emerald-center" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#065f46" />
              <stop offset="50%" stopColor="#022c22" />
              <stop offset="100%" stopColor="#011812" />
            </linearGradient>
            <linearGradient id="grad-emerald-top" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
            <linearGradient id="grad-emerald-mid" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="100%" stopColor="#023327" />
            </linearGradient>
            <linearGradient id="grad-emerald-dark" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#011f17" />
              <stop offset="100%" stopColor="#075a43" />
            </linearGradient>
          </defs>

          {/* D20 FACETS (10 VISIBLE TRIANGULAR FACES IN ICOSAHEDRAL PROJECTION) */}
          {/* Outer Silhouette & Edge Wards */}
          <polygon
            points="50,4 90,27 90,73 50,96 10,73 10,27"
            fill="none"
            stroke={palette.stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* 1. Top Left Facet: (50,4) - (10,27) - (50,28) */}
          <polygon
            points="50,4 10,27 50,28"
            fill={palette.facet1}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* 2. Top Right Facet: (50,4) - (90,27) - (50,28) */}
          <polygon
            points="50,4 90,27 50,28"
            fill={palette.facet1}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* 3. Upper Right Facet: (50,28) - (90,27) - (72,66) */}
          <polygon
            points="50,28 90,27 72,66"
            fill={palette.facet2}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* 4. Lower Right Facet: (72,66) - (90,27) - (90,73) */}
          <polygon
            points="72,66 90,27 90,73"
            fill={palette.facet3}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* 5. Bottom Right Facet: (72,66) - (90,73) - (50,96) */}
          <polygon
            points="72,66 90,73 50,96"
            fill={palette.facet3}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* 6. Bottom Center-Left Facet: (28,66) - (72,66) - (50,96) */}
          <polygon
            points="28,66 72,66 50,96"
            fill={palette.facet2}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* 7. Bottom Left Facet: (28,66) - (50,96) - (10,73) */}
          <polygon
            points="28,66 50,96 10,73"
            fill={palette.facet3}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* 8. Lower Left Facet: (28,66) - (10,73) - (10,27) */}
          <polygon
            points="28,66 10,73 10,27"
            fill={palette.facet3}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* 9. Upper Left Facet: (50,28) - (28,66) - (10,27) */}
          <polygon
            points="50,28 28,66 10,27"
            fill={palette.facet2}
            stroke={palette.stroke}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* 10. MAIN CENTER FACE (Inscribed Number): (50,28) - (72,66) - (28,66) */}
          <polygon
            points="50,28 72,66 28,66"
            fill={palette.center}
            stroke={palette.stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Subtle Arcane Inner Trim */}
          <polygon
            points="50,33 68,64 32,64"
            fill="none"
            stroke={palette.stroke}
            strokeWidth="0.6"
            strokeDasharray="2,2"
            opacity="0.6"
          />

          {/* D20 ENGRAVED ROLLED NUMBER (CENTERED ON MAIN FACE) */}
          <text
            x="50"
            y="56"
            textAnchor="middle"
            dominantBaseline="central"
            fill={isNat20 ? '#fef08a' : isSuccess ? '#a7f3d0' : '#fef3c7'}
            fontSize={displayVal >= 10 ? '22' : '25'}
            fontWeight="900"
            fontFamily="'Cinzel', serif, system-ui"
            className="select-none filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
          >
            {displayVal}
          </text>
        </svg>

        {/* Nat 20 Sparkling Celestial Burst */}
        {isNat20 && (
          <div className="absolute -inset-2 pointer-events-none flex items-center justify-center">
            <span className="w-full h-full rounded-full border border-yellow-400/80 animate-ping" />
            <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-yellow-300 animate-spin" />
            <Zap className="absolute -bottom-1 -left-2 w-5 h-5 text-amber-300 animate-pulse" />
          </div>
        )}
      </div>

      {/* Die Label / Subtitle */}
      <span className="mt-2 text-[10px] font-cinzel uppercase tracking-widest text-amber-300/80 font-bold">
        {isRolling ? 'D-20 Tumbling...' : isNat20 ? 'Natural 20!' : `D-20: ${displayVal}`}
      </span>
    </div>
  );
};
