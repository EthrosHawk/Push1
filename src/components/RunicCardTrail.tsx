import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardBackId, DeckRarityTier } from '../types/game';
import { CardView } from './CardView';

export type RunicTrailSource = 'deck' | 'cut';

export interface RunicTrailParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  glyph: string;
  source: RunicTrailSource;
  size: number;
  rotationStart: number;
  rotationEnd: number;
  isSpark: boolean;
  color: string;
  glowColor: string;
  duration: number;
}

export interface FlyingCardFlight {
  id: string;
  source: RunicTrailSource;
  card: Card;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  hideFace: boolean;
}

const RUNIC_GLYPHS = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᛉ', 'ᛟ', 'ᛊ', 'ᛏ', '✦', '✧'];

const DECK_PALETTE = [
  { color: '#fef3c7', glow: 'rgba(251, 191, 36, 0.95)' },
  { color: '#fde68a', glow: 'rgba(245, 158, 11, 0.95)' },
  { color: '#fbbf24', glow: 'rgba(217, 119, 6, 0.9)' },
  { color: '#e9d5ff', glow: 'rgba(192, 132, 252, 0.85)' },
];

const CUT_PALETTE = [
  { color: '#d1fae5', glow: 'rgba(52, 211, 153, 0.95)' },
  { color: '#6ee7b7', glow: 'rgba(16, 185, 129, 0.95)' },
  { color: '#a7f3d0', glow: 'rgba(45, 212, 191, 0.9)' },
  { color: '#fef3c7', glow: 'rgba(251, 191, 36, 0.85)' },
];

const RARITY_DECK_PALETTES: Record<
  Exclude<DeckRarityTier, 'standard'>,
  { color: string; glow: string }[]
> = {
  arcane: [
    { color: '#a7f3d0', glow: 'rgba(52, 211, 153, 0.95)' },
    { color: '#fde68a', glow: 'rgba(245, 158, 11, 0.92)' },
    { color: '#6ee7b7', glow: 'rgba(16, 185, 129, 0.95)' },
  ],
  mythic: [
    { color: '#a5f3fc', glow: 'rgba(34, 211, 238, 0.95)' },
    { color: '#fef08a', glow: 'rgba(251, 191, 36, 0.95)' },
    { color: '#ddd6fe', glow: 'rgba(167, 139, 250, 0.9)' },
  ],
  eldritch: [
    { color: '#f0abfc', glow: 'rgba(217, 70, 239, 0.98)' },
    { color: '#fda4af', glow: 'rgba(244, 63, 94, 0.95)' },
    { color: '#fde047', glow: 'rgba(250, 204, 21, 0.9)' },
    { color: '#c4b5fd', glow: 'rgba(139, 92, 246, 0.95)' },
  ],
};

const RARITY_FLIGHT_SHADOW: Record<DeckRarityTier, string | null> = {
  standard: null,
  arcane: '0 18px 36px rgba(0,0,0,0.88), 0 0 28px rgba(52, 211, 153, 0.65)',
  mythic: '0 18px 40px rgba(0,0,0,0.9), 0 0 34px rgba(34, 211, 238, 0.72), 0 0 18px rgba(251, 191, 36, 0.45)',
  eldritch: '0 20px 44px rgba(0,0,0,0.92), 0 0 38px rgba(217, 70, 239, 0.78), 0 0 22px rgba(244, 63, 94, 0.5)',
};

export function createRunicParticlesAt(
  x: number,
  y: number,
  source: RunicTrailSource,
  count: number = 3,
  biasVx: number = 0,
  biasVy: number = 0,
  spread: number = 22,
  deckRarity: DeckRarityTier = 'standard'
): RunicTrailParticle[] {
  const basePalette = source === 'cut' ? CUT_PALETTE : DECK_PALETTE;
  const palette =
    deckRarity !== 'standard'
      ? [...basePalette, ...RARITY_DECK_PALETTES[deckRarity]]
      : basePalette;
  const rarityMultiplier =
    deckRarity === 'eldritch' ? 1.85 : deckRarity === 'mythic' ? 1.55 : deckRarity === 'arcane' ? 1.3 : 1;
  const totalCount = Math.max(count, Math.round(count * rarityMultiplier));
  const particles: RunicTrailParticle[] = [];

  for (let i = 0; i < totalCount; i++) {
    const swatch = palette[Math.floor(Math.random() * palette.length)];
    const isSpark = i > 0 && Math.random() > (deckRarity === 'standard' ? 0.52 : 0.42);
    const angle = Math.random() * Math.PI * 2;
    const radialDist = Math.random() * (isSpark ? 16 : 12) * (deckRarity === 'standard' ? 1 : 1.2);
    const driftSpeed = (0.35 + Math.random() * 0.75) * spread * (deckRarity === 'standard' ? 1 : 1.15);
    const rotationStart = (Math.random() - 0.5) * 34;

    particles.push({
      id: `rt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      x: x + Math.cos(angle) * radialDist,
      y: y + Math.sin(angle) * radialDist,
      vx: biasVx + (Math.random() - 0.5) * driftSpeed,
      vy: biasVy + (Math.random() - 0.5) * driftSpeed - (8 + Math.random() * 14),
      glyph: RUNIC_GLYPHS[Math.floor(Math.random() * RUNIC_GLYPHS.length)],
      source,
      size:
        (isSpark ? 4 + Math.random() * 4 : 11 + Math.random() * 8) *
        (deckRarity === 'eldritch' ? 1.16 : deckRarity === 'mythic' ? 1.1 : 1),
      rotationStart,
      rotationEnd: rotationStart + (Math.random() - 0.5) * 65,
      isSpark,
      color: swatch.color,
      glowColor: swatch.glow,
      duration:
        (isSpark ? 0.45 + Math.random() * 0.2 : 0.62 + Math.random() * 0.24) *
        (deckRarity === 'standard' ? 1 : 1.22),
    });
  }

  return particles;
}

interface RunicCardTrailOverlayProps {
  particles: RunicTrailParticle[];
  flyingCard: FlyingCardFlight | null;
  cardBackTheme: CardBackId;
  deckRarity: DeckRarityTier;
  onEmitTrailSample: (x: number, y: number, source: RunicTrailSource, dx: number, dy: number) => void;
  onFlightComplete: (flightId: string) => void;
}

export const RunicCardTrailOverlay: React.FC<RunicCardTrailOverlayProps> = ({
  particles,
  flyingCard,
  cardBackTheme,
  deckRarity,
  onEmitTrailSample,
  onFlightComplete,
}) => {
  const lastFlightSampleRef = useRef<{ x: number; y: number; ts: number } | null>(null);
  const flightShadow =
    RARITY_FLIGHT_SHADOW[deckRarity] ||
    (flyingCard?.source === 'cut'
      ? '0 16px 32px rgba(0,0,0,0.85), 0 0 24px rgba(52, 211, 153, 0.55)'
      : '0 16px 32px rgba(0,0,0,0.85), 0 0 24px rgba(251, 191, 36, 0.55)');

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-40 pointer-events-none overflow-hidden select-none"
    >
      {/* Runic Glyph & Luminous Ember Trail Particles */}
      <AnimatePresence initial={false}>
        {particles.map((p) =>
          p.isSpark ? (
            <motion.span
              key={p.id}
              initial={{
                x: p.x,
                y: p.y,
                opacity: 0.95,
                scale: 0.55,
              }}
              animate={{
                x: p.x + p.vx,
                y: p.y + p.vy,
                opacity: 0,
                scale: [0.7, 1.35, 0.15],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: p.duration,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                width: `${p.size}px`,
                height: `${p.size}px`,
                marginLeft: `${-p.size / 2}px`,
                marginTop: `${-p.size / 2}px`,
                backgroundColor: p.color,
                boxShadow: `0 0 10px ${p.glowColor}, 0 0 18px ${p.glowColor}`,
              }}
              className="absolute top-0 left-0 rounded-full will-change-transform"
            />
          ) : (
            <motion.span
              key={p.id}
              initial={{
                x: p.x,
                y: p.y,
                opacity: 0.98,
                scale: 0.55,
                rotate: p.rotationStart,
              }}
              animate={{
                x: p.x + p.vx,
                y: p.y + p.vy,
                opacity: [0.98, 0.85, 0],
                scale: [0.65, 1.18, 0.45],
                rotate: p.rotationEnd,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: p.duration,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                fontSize: `${p.size}px`,
                lineHeight: 1,
                marginLeft: `${-p.size / 2}px`,
                marginTop: `${-p.size / 2}px`,
                color: p.color,
                textShadow: `0 0 8px ${p.glowColor}, 0 0 18px ${p.glowColor}`,
              }}
              className="absolute top-0 left-0 font-cinzel font-bold will-change-transform"
            >
              {p.glyph}
            </motion.span>
          )
        )}
      </AnimatePresence>

      {/* Automated Click/Button Draw Card Comet Flight with Live Framer Motion Trail */}
      <AnimatePresence>
        {flyingCard && (
          <motion.div
            key={flyingCard.id}
            data-deck-rarity={deckRarity}
            initial={{
              x: flyingCard.fromX,
              y: flyingCard.fromY,
              scale: 0.92,
              rotate: flyingCard.source === 'cut' ? 7 : -7,
              opacity: 0.98,
            }}
            animate={{
              x: flyingCard.toX,
              y: flyingCard.toY,
              scale: [0.95, 1.1, 0.98],
              rotate: 0,
              opacity: [0.98, 1, 0.88],
            }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{
              duration: 0.38,
              ease: [0.22, 1, 0.36, 1],
            }}
            onUpdate={(latest) => {
              const cx = Number(latest.x);
              const cy = Number(latest.y);
              if (Number.isNaN(cx) || Number.isNaN(cy)) return;
              const now = performance.now();
              const prev = lastFlightSampleRef.current;
              if (!prev || now - prev.ts >= 20 || Math.hypot(cx - prev.x, cy - prev.y) >= 12) {
                const dx = prev ? cx - prev.x : 0;
                const dy = prev ? cy - prev.y : 8;
                lastFlightSampleRef.current = { x: cx, y: cy, ts: now };
                onEmitTrailSample(cx, cy, flyingCard.source, dx, dy);
              }
            }}
            onAnimationComplete={() => {
              lastFlightSampleRef.current = null;
              onFlightComplete(flyingCard.id);
            }}
            style={{
              marginLeft: '-30px',
              marginTop: '-44px',
              boxShadow: flightShadow,
            }}
            className="absolute top-0 left-0 rounded-xl will-change-transform"
          >
            {deckRarity !== 'standard' && (
              <span
                aria-hidden="true"
                className={`absolute -inset-2 rounded-2xl pointer-events-none animate-pulse ${
                  deckRarity === 'eldritch'
                    ? 'bg-fuchsia-500/25 ring-2 ring-fuchsia-300/60'
                    : deckRarity === 'mythic'
                    ? 'bg-cyan-400/20 ring-2 ring-cyan-300/55'
                    : 'bg-emerald-400/20 ring-1 ring-emerald-300/50'
                }`}
              />
            )}
            <CardView
              card={flyingCard.card}
              size="sm"
              hideFace={flyingCard.hideFace}
              cardBackTheme={cardBackTheme}
              deckRarity={deckRarity}
              enableParallax={false}
              showFullArtOption={false}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
