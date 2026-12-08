import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Card, CardArtStyle, CardBackId, DeckRarityTier, MagicDiscipline } from '../types/game';
import { getDisciplineMeta } from '../utils/cards';
import { Sparkles, Skull, Flame, Crown, Clock, BookOpen, Scale, Zap, Maximize2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useCardArtStyle } from '../contexts/CardArtStyleContext';
import { CardFullArtModal } from './CardFullArtModal';
import { MinimalistRunicGlyph } from './MinimalistRunicGlyph';
import { ChristmasCardGlyph } from './ChristmasCardGlyph';
import { AncientEnochianGlyph } from './AncientEnochianGlyph';

const DISCIPLINE_GLOW_RGB: Record<MagicDiscipline, string> = {
  physical: '245, 158, 11',    // Amber gold
  knowledge: '96, 165, 250',   // Arcane sapphire blue
  illusion: '192, 132, 252',   // Phantom amethyst violet
  enchantment: '244, 114, 182', // Rose quartz magenta
  natural: '52, 211, 153',     // Fillory emerald green
};

interface CardViewProps {
  card: Card;
  isSelectable?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg' | 'fill';
  hideFace?: boolean;
  isRoomSurging?: boolean;
  cardBackTheme?: CardBackId;
  deckRarity?: DeckRarityTier;
  isShowcaseSelected?: boolean;
  enableParallax?: boolean;
  expandOnHover?: boolean;
  isSpellChainReady?: boolean;
  showFullArtOption?: boolean;
  ambientMagicRatio?: number;
  artStyle?: CardArtStyle;
}

const CARD_BACK_SRC = '/src/assets/images/card_back_brakebills_1794354401889.jpg';

const CardViewInner: React.FC<CardViewProps> = ({
  card,
  isSelectable = false,
  isSelected = false,
  onClick,
  size = 'md',
  hideFace = false,
  isRoomSurging = false,
  cardBackTheme = 'classic_brakebills',
  deckRarity = 'standard',
  isShowcaseSelected = false,
  enableParallax = true,
  expandOnHover = false,
  isSpellChainReady = false,
  showFullArtOption = true,
  ambientMagicRatio = 1,
  artStyle,
}) => {
  const { t, language } = useLanguage();
  const { getCardArtStyle } = useCardArtStyle();
  const resolvedArtStyle = getCardArtStyle(card.id, artStyle || card.artStyle);
  const isMinimalist = resolvedArtStyle === 'minimalist_runic';
  const isFilorian = resolvedArtStyle === 'filorian_mythic';
  const isEnochian = resolvedArtStyle === 'ancient_enochian';
  const isGrimoire = resolvedArtStyle === 'beasts_grimoire';
  const isChristmas = resolvedArtStyle === 'christmas_holiday';
  const disciplineMeta = getDisciplineMeta(card.discipline);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isCardHovered, setIsCardHovered] = useState<boolean>(false);
  const [isFullArtOpen, setIsFullArtOpen] = useState<boolean>(false);

  const handleOpenFullArt = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setIsFullArtOpen(true);
  };

  const renderShowFullArtButton = () => {
    if (!showFullArtOption) return null;
    const label = language === 'fr' ? 'Plein Art' : 'Show Full Art';
    return (
      <button
        type="button"
        onClick={handleOpenFullArt}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        aria-label={label}
        title={label}
        className="absolute top-1 left-1/2 -translate-x-1/2 md:top-auto md:bottom-1 md:inset-x-1 md:translate-x-0 z-20 flex items-center justify-center gap-1 w-5 h-5 md:w-auto md:h-auto md:px-1.5 md:py-0.5 rounded-full md:rounded-md bg-[#0b0705]/90 hover:bg-amber-950 border border-amber-500/65 hover:border-amber-300 text-amber-100 hover:text-white text-[8px] sm:text-[9px] font-cinzel font-semibold tracking-tight shadow-md opacity-90 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        <Maximize2 className="w-2.5 h-2.5 text-amber-300 shrink-0" />
        <span className="sr-only md:not-sr-only md:inline truncate">{label}</span>
      </button>
    );
  };

  const renderFullArtModal = () =>
    isFullArtOpen ? (
      <CardFullArtModal
        card={card}
        artStyle={resolvedArtStyle}
        onClose={() => setIsFullArtOpen(false)}
      />
    ) : null;

  const renderArtStyleBackdrop = (accentRgb: string) => {
    if (isMinimalist) {
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-[3px] rounded-[9px] border pointer-events-none z-[1]"
            style={{ borderColor: `rgba(${accentRgb}, 0.24)` }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-25 z-[1]"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(${accentRgb}, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(${accentRgb}, 0.14) 1px, transparent 1px)`,
              backgroundSize: '50% 50%',
              backgroundPosition: 'center center',
            }}
          />
        </>
      );
    }

    if (isFilorian) {
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-[1]"
            style={{
              background: `radial-gradient(ellipse 90% 72% at 50% 35%, rgba(251, 191, 36, 0.14) 0%, rgba(${accentRgb}, 0.14) 48%, rgba(8, 22, 16, 0.55) 100%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-[3px] rounded-[9px] border border-amber-200/35 pointer-events-none z-[1]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-[6px] rounded-t-[26px] rounded-b-[7px] border border-emerald-300/25 pointer-events-none z-[1]"
          />
        </>
      );
    }

    if (isEnochian) {
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-[1]"
            style={{
              background: `radial-gradient(ellipse 88% 72% at 50% 44%, rgba(234, 179, 8, 0.16) 0%, rgba(59, 130, 246, 0.12) 48%, rgba(4, 6, 14, 0.7) 100%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-22 z-[1]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(234, 179, 8, 0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(234, 179, 8, 0.16) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
              backgroundPosition: 'center center',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-[3px] rounded-[9px] border border-amber-300/45 pointer-events-none z-[1]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-[6px] rounded-[6px] border border-sky-300/25 pointer-events-none z-[1]"
          />
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 text-[7px] leading-none text-amber-300/65 pointer-events-none z-[1]"
          >
            ✦
          </span>
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 left-1.5 text-[7px] leading-none text-amber-300/65 pointer-events-none z-[1]"
          >
            ✦
          </span>
        </>
      );
    }

    if (isGrimoire) {
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-[1]"
            style={{
              background: `radial-gradient(ellipse 85% 70% at 50% 45%, rgba(225, 29, 72, 0.15) 0%, rgba(88, 28, 135, 0.14) 48%, rgba(5, 2, 7, 0.65) 100%)`,
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-20 z-[1]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, rgba(244, 63, 94, 0.16) 0px, rgba(244, 63, 94, 0.16) 1px, transparent 1px, transparent 14px), repeating-linear-gradient(-45deg, rgba(168, 85, 247, 0.14) 0px, rgba(168, 85, 247, 0.14) 1px, transparent 1px, transparent 14px)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-[3px] rounded-[9px] border border-rose-400/25 pointer-events-none z-[1]"
          />
        </>
      );
    }

    if (isChristmas) {
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-[1]"
            style={{
              background:
                'radial-gradient(ellipse 88% 72% at 50% 40%, rgba(220, 38, 38, 0.2) 0%, rgba(6, 78, 59, 0.24) 55%, rgba(7, 16, 14, 0.6) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-[3px] rounded-[9px] border border-amber-300/45 pointer-events-none z-[1]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-[6px] rounded-[7px] border border-dashed border-emerald-300/30 pointer-events-none z-[1]"
          />
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-400/80 shadow-[0_0_6px_rgba(244,63,94,0.8)] pointer-events-none z-[1]"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-emerald-300/80 shadow-[0_0_6px_rgba(52,211,153,0.8)] pointer-events-none z-[1]"
          />
        </>
      );
    }

    return (
      <>
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            background: `radial-gradient(ellipse 85% 65% at 50% 42%, rgba(${accentRgb}, 0.16) 0%, rgba(12, 8, 6, 0.25) 65%, rgba(0, 0, 0, 0.45) 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-[3px] rounded-[9px] border border-amber-300/15 pointer-events-none z-[1]"
        />
      </>
    );
  };
  const [parallax, setParallax] = useState<{
    rx: number;
    ry: number;
    px: number;
    py: number;
    gx: number;
    gy: number;
    hovered: boolean;
  }>({ rx: 0, ry: 0, px: 0, py: 0, gx: 50, gy: 35, hovered: false });

  const pendingParallaxRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pendingParallaxRef.current !== null) {
        window.cancelAnimationFrame(pendingParallaxRef.current);
        pendingParallaxRef.current = null;
      }
    };
  }, []);

  const handleParallaxMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableParallax) return;
    const el = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (pendingParallaxRef.current !== null) return;
    pendingParallaxRef.current = window.requestAnimationFrame(() => {
      pendingParallaxRef.current = null;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (clientX - rect.left) / rect.width - 0.5;
      const ny = (clientY - rect.top) / rect.height - 0.5;
      setParallax({
        rx: -ny * 18,
        ry: nx * 18,
        px: nx * 2,
        py: ny * 2,
        gx: Math.round((nx + 0.5) * 100),
        gy: Math.round((ny + 0.5) * 100),
        hovered: true,
      });
    });
  };

  const handleParallaxLeave = () => {
    if (!enableParallax) return;
    if (pendingParallaxRef.current !== null) {
      window.cancelAnimationFrame(pendingParallaxRef.current);
      pendingParallaxRef.current = null;
    }
    setParallax({ rx: 0, ry: 0, px: 0, py: 0, gx: 50, gy: 35, hovered: false });
  };

  // Trigger a temporary subtle gold/purple border pulse animation when a card becomes transmuted or shifts value
  const [justTransmuted, setJustTransmuted] = useState<boolean>(false);
  const prevStateRef = useRef<{ isTransmuted?: boolean; value: number; jokerType?: string }>({
    isTransmuted: card.isTransmuted,
    value: card.value,
    jokerType: card.jokerType,
  });

  useEffect(() => {
    const prev = prevStateRef.current;
    const newlyTransmuted =
      Boolean(card.isTransmuted) &&
      (!prev.isTransmuted || prev.value !== card.value || prev.jokerType !== card.jokerType);

    prevStateRef.current = {
      isTransmuted: card.isTransmuted,
      value: card.value,
      jokerType: card.jokerType,
    };

    if (newlyTransmuted) {
      setJustTransmuted(true);
      const timer = setTimeout(() => setJustTransmuted(false), 3800);
      return () => clearTimeout(timer);
    }
  }, [card.isTransmuted, card.value, card.jokerType]);

  const sizeClasses = {
    sm: 'w-14 h-20 sm:w-16 sm:h-22 md:w-18 md:h-26 text-[10px]',
    md: 'w-16 h-24 sm:w-20 sm:h-28 md:w-22 md:h-32 lg:w-24 lg:h-36 text-xs',
    lg: 'w-22 h-32 md:w-26 md:h-38 text-sm',
    fill: 'w-full h-full text-sm',
  }[size];

  const transmutedBorderClass = justTransmuted
    ? isRoomSurging
      ? 'border-2 border-purple-400 animate-transmute-surge-pulse'
      : 'border-2 border-amber-400 animate-transmute-pulse'
    : card.isTransmuted
    ? 'border border-amber-400/80 animate-card-glow'
    : 'border border-amber-900/60';

  const canPulseHoverGlow = expandOnHover || isSelectable;
  const hoverGlowActive = isCardHovered && canPulseHoverGlow;

  const getHoverGlowRgb = (): string => {
    if (card.isSurgedPokerRule) return '239, 68, 68';
    if (card.isJoker && card.jokerType === 'L') return '168, 85, 247';
    if (card.isJoker && (card.jokerType === 'W' || card.jokerType === 'S')) {
      return '251, 191, 36';
    }
    if (card.isEvent) return DISCIPLINE_GLOW_RGB[card.discipline] || '34, 211, 238';
    return DISCIPLINE_GLOW_RGB[card.discipline] || '245, 158, 11';
  };

  const activeGlowRgb = getHoverGlowRgb();
  const arcaneGlowCssVar = canPulseHoverGlow
    ? ({ '--arcane-glow-rgb': activeGlowRgb } as React.CSSProperties)
    : undefined;
  const hoverPulseClass = canPulseHoverGlow ? 'arcane-card-hover-pulse' : '';

  const renderArcaneHoverLayer = () => (
    <AnimatePresence>
      {hoverGlowActive && (
        <motion.div
          key="arcane-hover-aura"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="absolute inset-0 pointer-events-none rounded-xl overflow-hidden z-[3]"
        >
          {/* Breathing Discipline Radial Halo behind Card Art */}
          <motion.div
            initial={{ opacity: 0.28, scale: 0.96 }}
            animate={
              prefersReducedMotion
                ? { opacity: 0.45, scale: 1 }
                : {
                    opacity: [0.24, Math.min(0.76, 0.44 + ambientMagicRatio * 0.3), 0.24],
                    scale: [0.95, 1.07, 0.95],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.18 }
                : {
                    duration: 1.75,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
            style={{
              background: `radial-gradient(circle at 50% 45%, rgba(${activeGlowRgb}, 0.36) 0%, rgba(${activeGlowRgb}, 0.13) 48%, transparent 78%)`,
            }}
            className="absolute inset-0 rounded-xl will-change-transform"
          />

          {/* Subtle Diagonal Arcane Foil Shimmer Sweep across Card Art */}
          {!prefersReducedMotion && (
            <div
              className="absolute inset-y-0 -left-1/3 w-2/3 animate-arcane-hover-shimmer"
              style={{
                background: `linear-gradient(90deg, transparent 0%, rgba(255, 251, 235, 0.26) 44%, rgba(${activeGlowRgb}, 0.34) 56%, transparent 100%)`,
              }}
            />
          )}

          {/* Subtle Breathing Corner Arcane Glints */}
          <div
            className={`absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full blur-[2px] ${
              prefersReducedMotion ? 'opacity-60' : 'animate-arcane-hover-rim'
            }`}
            style={{
              background: `radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(${activeGlowRgb}, 0.7) 55%, transparent 100%)`,
            }}
          />
          <div
            className={`absolute bottom-1.5 left-1.5 w-2 h-2 rounded-full blur-[2px] ${
              prefersReducedMotion ? 'opacity-50' : 'animate-arcane-hover-rim'
            }`}
            style={{
              background: `radial-gradient(circle, rgba(255,255,255,0.85) 0%, rgba(${activeGlowRgb}, 0.65) 55%, transparent 100%)`,
            }}
          />

          {/* Pulsing Arcane Rim Glow */}
          <motion.div
            initial={{ opacity: 0.45 }}
            animate={prefersReducedMotion ? { opacity: 0.72 } : { opacity: [0.42, 0.96, 0.42] }}
            transition={
              prefersReducedMotion
                ? { duration: 0.18 }
                : {
                    duration: 1.75,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
            style={{
              borderColor: `rgba(${activeGlowRgb}, 0.92)`,
              boxShadow: `inset 0 0 15px rgba(${activeGlowRgb}, 0.38)`,
            }}
            className="absolute inset-0 rounded-xl border-2"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );

  const renderDeckRarityAura = () => {
    if (deckRarity === 'standard') return null;
    const sparkColor =
      deckRarity === 'eldritch'
        ? 'bg-fuchsia-300 shadow-[0_0_8px_rgba(217,70,239,0.95)]'
        : deckRarity === 'mythic'
        ? 'bg-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.95)]'
        : 'bg-emerald-300 shadow-[0_0_7px_rgba(52,211,153,0.9)]';

    return (
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none rounded-xl z-[2] overflow-hidden">
        <div
          className="absolute inset-0 mix-blend-screen animate-rarity-aurora"
          style={{
            backgroundImage:
              deckRarity === 'eldritch'
                ? 'linear-gradient(135deg, rgba(168,85,247,0.22) 0%, rgba(244,63,94,0.14) 48%, rgba(250,204,21,0.16) 100%)'
                : deckRarity === 'mythic'
                ? 'linear-gradient(135deg, rgba(34,211,238,0.18) 0%, rgba(251,191,36,0.16) 52%, rgba(167,139,250,0.18) 100%)'
                : 'linear-gradient(135deg, rgba(52,211,153,0.16) 0%, rgba(245,158,11,0.14) 100%)',
          }}
        />
        <div
          className={`absolute inset-0 rounded-xl ${
            deckRarity === 'eldritch'
              ? 'ring-1 ring-inset ring-fuchsia-300/50 shadow-[inset_0_0_14px_rgba(217,70,239,0.28)]'
              : deckRarity === 'mythic'
              ? 'ring-1 ring-inset ring-cyan-200/45 shadow-[inset_0_0_12px_rgba(34,211,238,0.22)]'
              : 'ring-1 ring-inset ring-emerald-200/40 shadow-[inset_0_0_10px_rgba(52,211,153,0.18)]'
          }`}
        />
        <motion.span
          animate={{ opacity: [0.25, 0.95, 0.25], y: [0, -5, 0], scale: [0.8, 1.25, 0.8] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          className={`absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full ${sparkColor}`}
        />
        <motion.span
          animate={{ opacity: [0.2, 0.9, 0.2], y: [0, -6, 0], scale: [0.75, 1.2, 0.75] }}
          transition={{ duration: 2.5, delay: 0.7, repeat: Infinity, ease: 'easeInOut' }}
          className={`absolute bottom-3 left-2.5 w-1 h-1 rounded-full ${sparkColor}`}
        />
        {deckRarity !== 'arcane' && (
          <motion.span
            animate={{ opacity: [0.3, 0.95, 0.3], scale: [0.7, 1.3, 0.7] }}
            transition={{ duration: 1.8, delay: 0.35, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/2 left-2 w-1 h-1 rounded-full bg-amber-200 shadow-[0_0_6px_rgba(253,224,71,0.9)]"
          />
        )}
      </div>
    );
  };

  // Hidden face down (supports all 10 Deck Skins / Card Back Themes)
  if (hideFace || (!card.faceUp && hideFace !== false)) {
    const backBorderStyle = isSelected
      ? 'ring-2 ring-amber-400 scale-105'
      : justTransmuted
      ? isRoomSurging
        ? 'border-2 border-purple-400 animate-transmute-surge-pulse'
        : 'border-2 border-amber-400 animate-transmute-pulse'
      : cardBackTheme === 'glowing_brakebills'
      ? 'border-2 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.55)] animate-card-glow'
      : cardBackTheme === 'niffin'
      ? 'border-2 border-sky-300/90 shadow-[0_0_20px_rgba(56,189,248,0.6)]'
      : cardBackTheme === 'beasts_void'
      ? 'border-2 border-purple-500/80 shadow-[0_0_16px_rgba(168,85,247,0.4)]'
      : cardBackTheme === 'white_lady'
      ? 'border-2 border-emerald-300/80 shadow-[0_0_16px_rgba(52,211,153,0.35)]'
      : cardBackTheme === 'fillory'
      ? 'border-2 border-emerald-400/85 shadow-[0_0_16px_rgba(16,185,129,0.35)]'
      : cardBackTheme === 'library'
      ? 'border-2 border-amber-500/80 shadow-[0_0_14px_rgba(180,83,9,0.4)]'
      : cardBackTheme === 'jane_chatwin'
      ? 'border-2 border-amber-400/75 shadow-[0_0_15px_rgba(217,119,6,0.4)]'
      : cardBackTheme === 'greek_gods'
      ? 'border-2 border-yellow-200/85 shadow-[0_0_18px_rgba(253,224,71,0.35)]'
      : cardBackTheme === 'ember_umber'
      ? 'border-2 border-amber-300/90 shadow-[0_0_18px_rgba(245,158,11,0.5)]'
      : cardBackTheme === 'solstice_hearth'
      ? 'border-2 border-amber-300/90 shadow-[0_0_20px_rgba(220,38,38,0.45),0_0_12px_rgba(16,185,129,0.35)]'
      : 'border border-amber-900/60';

    const medallionParallaxStyle: React.CSSProperties = {
      transform: `translate3d(${parallax.px * 4.5}px, ${parallax.py * 4.5}px, 0) scale(${
        parallax.hovered ? 1.07 : 1
      })`,
      transition: parallax.hovered ? 'transform 120ms ease-out' : 'transform 380ms ease-out',
    };

    const frameParallaxStyle: React.CSSProperties = {
      transform: `translate3d(${parallax.px * -1.8}px, ${parallax.py * -1.8}px, 0)`,
      transition: parallax.hovered ? 'transform 120ms ease-out' : 'transform 380ms ease-out',
    };

    const renderCardBackArtwork = () => {
      switch (cardBackTheme) {
        case 'beasts_void':
          return (
            <div className="w-full h-full bg-gradient-to-br from-[#1b0824] via-[#0c0412] to-[#240a29] flex flex-col items-center justify-center p-1.5 relative">
              <div style={frameParallaxStyle} className="absolute inset-1.5 rounded-lg border border-purple-500/40 pointer-events-none" />
              <div style={frameParallaxStyle} className="absolute inset-2.5 rounded border border-fuchsia-400/20 border-dashed pointer-events-none" />
              <div
                style={medallionParallaxStyle}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-purple-950/90 border border-purple-400/60 flex items-center justify-center shadow-[0_0_15px_rgba(192,132,252,0.5)]"
              >
                <span className="text-base sm:text-xl">🦋</span>
              </div>
              <span
                style={medallionParallaxStyle}
                className="mt-1 text-[7px] sm:text-[8px] font-cinzel tracking-widest uppercase text-purple-300/85 font-bold"
              >
                Void
              </span>
            </div>
          );

        case 'white_lady':
          return (
            <div className="w-full h-full bg-gradient-to-br from-[#1f2e24] via-[#131d18] to-[#2b2615] flex flex-col items-center justify-center p-1.5 relative">
              <div style={frameParallaxStyle} className="absolute inset-1.5 rounded-lg border border-emerald-300/45 pointer-events-none" />
              <div style={frameParallaxStyle} className="absolute inset-2.5 rounded border border-amber-200/30 border-dashed pointer-events-none" />
              <div
                style={medallionParallaxStyle}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-emerald-950/80 border border-amber-200/70 flex items-center justify-center shadow-[0_0_16px_rgba(110,231,183,0.55)]"
              >
                <span className="text-base sm:text-xl">🦌</span>
              </div>
              <span
                style={medallionParallaxStyle}
                className="mt-1 text-[7px] sm:text-[8px] font-cinzel tracking-widest uppercase text-emerald-200/90 font-bold"
              >
                Lady
              </span>
            </div>
          );

        case 'fillory':
          return (
            <div className="w-full h-full bg-gradient-to-br from-[#064e3b] via-[#022c22] to-[#3f2c0b] flex flex-col items-center justify-center p-1.5 relative">
              <div style={frameParallaxStyle} className="absolute inset-1.5 rounded-lg border border-amber-400/65 pointer-events-none" />
              <div style={frameParallaxStyle} className="absolute inset-2.5 rounded border border-emerald-300/30 pointer-events-none" />
              <Crown
                style={medallionParallaxStyle}
                className="w-3.5 h-3.5 text-amber-300 mb-0.5 drop-shadow-[0_0_6px_rgba(251,191,36,0.8)]"
              />
              <div
                style={medallionParallaxStyle}
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-emerald-900/80 border border-amber-300/75 flex items-center justify-center shadow-[0_0_14px_rgba(251,191,36,0.4)]"
              >
                <span className="text-sm sm:text-lg">🐇</span>
              </div>
              <span
                style={medallionParallaxStyle}
                className="mt-0.5 text-[7px] sm:text-[8px] font-cinzel tracking-widest uppercase text-amber-200 font-bold"
              >
                Fillory
              </span>
            </div>
          );

        case 'library':
          return (
            <div className="w-full h-full bg-gradient-to-br from-[#3b1214] via-[#1f0a0b] to-[#2c1d0d] flex flex-col items-center justify-center p-1.5 relative">
              <div style={frameParallaxStyle} className="absolute inset-1.5 rounded-lg border-2 border-amber-500/55 pointer-events-none" />
              <div style={frameParallaxStyle} className="absolute inset-3 rounded border border-amber-300/25 pointer-events-none" />
              <div
                style={medallionParallaxStyle}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#240d0e] border border-amber-400/70 flex items-center justify-center shadow-[inset_0_0_10px_rgba(245,158,11,0.25)]"
              >
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
              </div>
              <span
                style={medallionParallaxStyle}
                className="mt-1 text-[7px] sm:text-[8px] font-cinzel tracking-widest uppercase text-amber-300/90 font-bold"
              >
                Order
              </span>
            </div>
          );

        case 'jane_chatwin':
          return (
            <div className="w-full h-full bg-gradient-to-br from-[#23190c] via-[#0e0b08] to-[#1b222c] flex flex-col items-center justify-center p-1.5 relative">
              <div style={frameParallaxStyle} className="absolute inset-1.5 rounded-lg border border-amber-500/50 pointer-events-none" />
              <div
                style={frameParallaxStyle}
                className={`absolute inset-2.5 rounded-full border border-amber-300/30 border-dashed pointer-events-none ${
                  isShowcaseSelected || parallax.hovered ? 'animate-clockwork-slow' : ''
                }`}
              />
              <div
                style={medallionParallaxStyle}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-950/75 border-2 border-amber-300/70 flex items-center justify-center shadow-[0_0_14px_rgba(245,158,11,0.45)]"
              >
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" />
              </div>
              <span
                style={medallionParallaxStyle}
                className="mt-1 text-[7px] sm:text-[8px] font-cinzel tracking-widest uppercase text-amber-200/85 font-bold"
              >
                Clockwork
              </span>
            </div>
          );

        case 'niffin':
          return (
            <div className="w-full h-full bg-gradient-to-br from-[#020617] via-[#082f49] to-[#020617] flex flex-col items-center justify-center p-1.5 relative">
              <div
                style={frameParallaxStyle}
                className="absolute inset-1.5 rounded-lg border border-sky-300/70 shadow-[inset_0_0_14px_rgba(56,189,248,0.4)] pointer-events-none"
              />
              <div
                style={medallionParallaxStyle}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-sky-950/90 border border-cyan-200/80 flex items-center justify-center shadow-[0_0_18px_rgba(125,211,252,0.85)]"
              >
                <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-sky-200 animate-pulse" />
              </div>
              <span
                style={medallionParallaxStyle}
                className="mt-1 text-[7px] sm:text-[8px] font-cinzel tracking-widest uppercase text-sky-200 font-bold"
              >
                Niffin
              </span>
            </div>
          );

        case 'greek_gods':
          return (
            <div className="w-full h-full bg-gradient-to-br from-[#f3efe6] via-[#d6cbb5] to-[#b59d6b] flex flex-col items-center justify-center p-1.5 relative text-amber-950">
              <div style={frameParallaxStyle} className="absolute inset-1.5 rounded-lg border-2 border-amber-700/70 pointer-events-none" />
              <div style={frameParallaxStyle} className="absolute inset-2.5 rounded border border-amber-800/35 pointer-events-none" />
              <div
                style={medallionParallaxStyle}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-100/90 border border-amber-700 flex items-center justify-center shadow-md"
              >
                <span className="text-base sm:text-xl">🏛️</span>
              </div>
              <span
                style={medallionParallaxStyle}
                className="mt-1 text-[7px] sm:text-[8px] font-cinzel tracking-widest uppercase text-amber-950 font-black"
              >
                Olympus
              </span>
            </div>
          );

        case 'ember_umber':
          return (
            <div className="w-full h-full bg-gradient-to-br from-[#17120b] via-[#09080a] to-[#2e2009] flex flex-col items-center justify-center p-1.5 relative">
              <div style={frameParallaxStyle} className="absolute inset-1.5 rounded-lg border border-amber-400/70 pointer-events-none" />
              <div style={medallionParallaxStyle} className="flex items-center justify-center gap-1">
                <span className="w-3 h-3 rounded-full bg-amber-200 border border-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                <Scale className="w-4 h-4 text-amber-300" />
                <span className="w-3 h-3 rounded-full bg-neutral-900 border border-amber-400/80 shadow-[0_0_8px_rgba(168,85,247,0.6)]" />
              </div>
              <span
                style={medallionParallaxStyle}
                className="mt-1.5 text-[7px] sm:text-[8px] font-cinzel tracking-wider uppercase text-amber-200 font-bold text-center leading-none"
              >
                Ember·Umber
              </span>
            </div>
          );

        case 'solstice_hearth':
          return (
            <div className="w-full h-full bg-gradient-to-br from-[#4c0d14] via-[#1b070a] to-[#082c1f] flex flex-col items-center justify-center p-1.5 relative overflow-hidden">
              <div
                style={frameParallaxStyle}
                className="absolute inset-1.5 rounded-lg border border-amber-300/65 pointer-events-none"
              />
              <div
                style={frameParallaxStyle}
                className="absolute inset-2.5 rounded border border-emerald-400/35 border-dashed pointer-events-none"
              />
              {/* Corner winter starlight accents */}
              <div
                style={frameParallaxStyle}
                className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-amber-200/80 shadow-[0_0_6px_rgba(253,224,71,0.9)] pointer-events-none"
              />
              <div
                style={frameParallaxStyle}
                className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-emerald-300/80 shadow-[0_0_6px_rgba(52,211,153,0.9)] pointer-events-none"
              />
              <div
                style={medallionParallaxStyle}
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-rose-950/90 via-[#2a090d] to-emerald-950/90 border border-amber-300/80 flex items-center justify-center shadow-[0_0_18px_rgba(251,191,36,0.42)]"
              >
                <svg
                  viewBox="0 0 36 36"
                  className="w-6 h-6 sm:w-7 sm:h-7 drop-shadow-[0_0_6px_rgba(251,191,36,0.65)]"
                  aria-hidden="true"
                >
                  {/* Holly wreath ring */}
                  <circle
                    cx="18"
                    cy="18"
                    r="13"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="2.1"
                    strokeDasharray="4 2.5"
                    strokeLinecap="round"
                  />
                  {/* Crimson holly berries */}
                  <circle cx="18" cy="4.8" r="1.7" fill="#f43f5e" />
                  <circle cx="18" cy="31.2" r="1.7" fill="#f43f5e" />
                  <circle cx="4.8" cy="18" r="1.7" fill="#f43f5e" />
                  <circle cx="31.2" cy="18" r="1.7" fill="#f43f5e" />
                  {/* Golden Solstice Star */}
                  <path
                    d="M18 8 L20.2 15.8 L28 18 L20.2 20.2 L18 28 L15.8 20.2 L8 18 L15.8 15.8 Z"
                    fill="#fde68a"
                    stroke="#f59e0b"
                    strokeWidth="0.9"
                  />
                  <circle cx="18" cy="18" r="2" fill="#fffbeb" />
                </svg>
              </div>
              <span
                style={medallionParallaxStyle}
                className="mt-1 text-[7px] sm:text-[8px] font-cinzel tracking-widest uppercase text-amber-200 font-bold"
              >
                Solstice
              </span>
            </div>
          );

        case 'glowing_brakebills':
        case 'classic_brakebills':
        default:
          return (
            <>
              <img
                src={CARD_BACK_SRC}
                alt="Brakebills Card Back"
                decoding="async"
                referrerPolicy="no-referrer"
                style={{
                  transform: `scale(${parallax.hovered ? 1.08 : 1.02}) translate3d(${parallax.px * -2.2}px, ${parallax.py * -2.2}px, 0)`,
                  transition: parallax.hovered ? 'transform 120ms ease-out' : 'transform 380ms ease-out',
                }}
                className={`w-full h-full object-cover ${
                  cardBackTheme === 'glowing_brakebills' ? 'brightness-115 contrast-110 saturate-125' : ''
                }`}
              />
              {cardBackTheme === 'glowing_brakebills' ? (
                <>
                  <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 via-transparent to-yellow-200/25 pointer-events-none" />
                  <div
                    style={frameParallaxStyle}
                    className="absolute inset-1 rounded-lg border border-amber-300/70 shadow-[inset_0_0_12px_rgba(251,191,36,0.45)] pointer-events-none"
                  />
                  <Sparkles
                    style={medallionParallaxStyle}
                    className="absolute top-1.5 right-1.5 w-3 h-3 text-yellow-200 animate-pulse pointer-events-none"
                  />
                </>
              ) : (
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-amber-950/20 pointer-events-none" />
              )}
            </>
          );
      }
    };

    const outerTransform = enableParallax && parallax.hovered
      ? `perspective(800px) rotateX(${parallax.rx}deg) rotateY(${parallax.ry}deg) scale(1.04)`
      : undefined;

    return (
      <div
        data-deck-rarity={deckRarity}
        onClick={isSelectable ? onClick : undefined}
        onMouseMove={handleParallaxMove}
        onMouseLeave={handleParallaxLeave}
        style={{
          transform: outerTransform,
          transition: parallax.hovered ? 'transform 120ms ease-out, box-shadow 250ms ease' : 'transform 420ms ease-out, box-shadow 300ms ease',
        }}
        className={`relative ${sizeClasses} rounded-xl overflow-hidden shadow-2xl select-none will-change-transform ${
          isSelectable ? 'cursor-pointer hover:-translate-y-1.5 hover:shadow-amber-500/30' : ''
        } ${isShowcaseSelected && !parallax.hovered ? 'animate-card-back-alive shadow-[0_10px_28px_rgba(245,158,11,0.3)]' : ''} ${backBorderStyle}`}
      >
        {renderCardBackArtwork()}

        {/* Deck Composition / Joker Rarity Aurora & Shifting Runic Filigree */}
        {deckRarity !== 'standard' && (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none mix-blend-screen animate-rarity-aurora"
              style={{
                backgroundImage:
                  deckRarity === 'eldritch'
                    ? 'linear-gradient(135deg, rgba(168,85,247,0.34) 0%, rgba(239,68,68,0.22) 38%, rgba(251,191,36,0.24) 68%, rgba(192,132,252,0.36) 100%)'
                    : deckRarity === 'mythic'
                    ? 'linear-gradient(135deg, rgba(34,211,238,0.28) 0%, rgba(251,191,36,0.28) 50%, rgba(167,139,250,0.28) 100%)'
                    : 'linear-gradient(135deg, rgba(52,211,153,0.24) 0%, rgba(245,158,11,0.20) 50%, rgba(16,185,129,0.24) 100%)',
              }}
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 100 140"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              <g
                className="animate-rarity-runes"
                style={{ transformOrigin: '50px 70px' }}
              >
                <circle
                  cx="50"
                  cy="70"
                  r="34"
                  fill="none"
                  stroke={
                    deckRarity === 'eldritch'
                      ? 'rgba(232,121,249,0.48)'
                      : deckRarity === 'mythic'
                      ? 'rgba(103,232,249,0.44)'
                      : 'rgba(110,231,183,0.36)'
                  }
                  strokeWidth="0.9"
                  strokeDasharray="3 5 1 4"
                />
                {deckRarity !== 'arcane' && (
                  <>
                    <circle cx="50" cy="36" r="1.4" fill="rgba(253,224,71,0.75)" />
                    <circle cx="84" cy="70" r="1.4" fill="rgba(253,224,71,0.75)" />
                    <circle cx="50" cy="104" r="1.4" fill="rgba(253,224,71,0.75)" />
                    <circle cx="16" cy="70" r="1.4" fill="rgba(253,224,71,0.75)" />
                  </>
                )}
              </g>
              {deckRarity === 'eldritch' && (
                <g
                  className="animate-rarity-runes-reverse"
                  style={{ transformOrigin: '50px 70px' }}
                >
                  <circle
                    cx="50"
                    cy="70"
                    r="23"
                    fill="none"
                    stroke="rgba(251,113,133,0.42)"
                    strokeWidth="0.85"
                    strokeDasharray="2 6"
                  />
                  <polygon
                    points="50,49 69,82 31,82"
                    fill="none"
                    stroke="rgba(251,191,36,0.35)"
                    strokeWidth="0.7"
                  />
                </g>
              )}
            </svg>
            <div
              aria-hidden="true"
              className={`absolute inset-0 rounded-xl pointer-events-none ${
                deckRarity === 'eldritch'
                  ? 'ring-1 ring-inset ring-fuchsia-300/45 shadow-[inset_0_0_16px_rgba(192,132,252,0.35)]'
                  : deckRarity === 'mythic'
                  ? 'ring-1 ring-inset ring-cyan-200/40 shadow-[inset_0_0_12px_rgba(34,211,238,0.25)]'
                  : 'ring-1 ring-inset ring-emerald-200/35 shadow-[inset_0_0_10px_rgba(52,211,153,0.2)]'
              }`}
            />
          </>
        )}

        {/* Interactive radial specular glint following cursor */}
        {enableParallax && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-200"
            style={{
              opacity: parallax.hovered ? 0.9 : isShowcaseSelected ? 0.28 : 0,
              background: `radial-gradient(circle at ${parallax.gx}% ${parallax.gy}%, rgba(255, 245, 210, 0.28) 0%, rgba(251, 191, 36, 0.08) 38%, transparent 70%)`,
            }}
          />
        )}

        {/* Continuous subtle holographic shimmer sweep on active / selected card backs */}
        {(isShowcaseSelected || parallax.hovered) && (
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-amber-200/20 to-transparent animate-card-sheen" />
        )}

        {justTransmuted && (
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-purple-400/30 to-transparent animate-transmute-sweep" />
        )}
      </div>
    );
  }

  // Surged into "The Rules of Poker" penalty condition
  if (card.isSurgedPokerRule) {
    return (
      <motion.div
        data-art-style={resolvedArtStyle}
        data-deck-rarity={deckRarity}
        onClick={isSelectable ? onClick : undefined}
        onMouseEnter={() => setIsCardHovered(true)}
        onMouseLeave={() => setIsCardHovered(false)}
        style={arcaneGlowCssVar}
        className={`group relative ${sizeClasses} rounded-xl overflow-hidden shadow-2xl p-1.5 sm:p-2 flex flex-col justify-between ${hoverPulseClass} ${
          isMinimalist
            ? 'bg-[#09070b] border border-red-500/75'
            : isFilorian
            ? 'bg-gradient-to-b from-[#231518] via-[#131915] to-[#1a0a0c] border-2 border-amber-400/75'
            : isEnochian
            ? 'bg-gradient-to-b from-[#11152b] via-[#090b16] to-[#1f0b11] border-2 border-amber-300/80'
            : isGrimoire
            ? 'bg-gradient-to-b from-[#2c0512] via-[#0e0308] to-[#24040e] border-2 border-rose-500/90'
            : isChristmas
            ? 'bg-gradient-to-b from-[#4a0b16] via-[#1c090e] to-[#0b2a1e] border-2 border-amber-300/85'
            : 'bg-[#1f0a0a] border-2 border-red-600/80'
        } animate-surge-glitch transition-colors duration-300 ${
          isSelectable ? `cursor-pointer ${expandOnHover ? '' : 'hover:-translate-y-1.5'}` : ''
        } ${isSelected ? 'ring-2 ring-red-400' : ''}`}
      >
        {renderArtStyleBackdrop('239, 68, 68')}
        {renderDeckRarityAura()}
        {renderArcaneHoverLayer()}
        <div className="flex items-center justify-between text-red-400 relative z-10">
          <Flame className="w-3.5 h-3.5 animate-bounce text-red-500" />
          <span className="font-mono-numbers text-[10px] sm:text-xs font-bold">
            {isMinimalist ? '-5' : language === 'fr' ? '-5 PÉNALITÉ' : '-5 PENALTY'}
          </span>
        </div>

        <div className="my-auto text-center px-0.5 relative z-10 flex flex-col items-center">
          {isMinimalist ? (
            <>
              <MinimalistRunicGlyph card={card} className="w-6 h-6 sm:w-8 sm:h-8 text-red-400 mb-1" />
              <div className="font-cinzel text-[9px] sm:text-[10px] font-bold tracking-wider uppercase text-red-200 leading-tight">
                {t('joker.pokerRule')}
              </div>
            </>
          ) : isEnochian ? (
            <>
              <AncientEnochianGlyph card={card} className="w-7 h-7 sm:w-9 sm:h-9 text-amber-300 mb-1" />
              <div className="font-cinzel text-[9px] sm:text-[10px] font-bold tracking-wider uppercase text-red-200 leading-tight">
                {t('joker.pokerRule')}
              </div>
            </>
          ) : isChristmas ? (
            <>
              <ChristmasCardGlyph card={card} className="w-8 h-8 sm:w-10 sm:h-10 mb-0.5 drop-shadow-[0_0_8px_rgba(244,63,94,0.45)]" />
              <div className="font-decorative text-[10px] sm:text-xs font-black text-amber-100 leading-tight">
                {t('joker.pokerRule')}
              </div>
            </>
          ) : (
            <>
              <div className="text-[9px] uppercase tracking-wider font-cinzel text-red-400 font-bold mb-0.5">
                {language === 'fr' ? 'Déferlement Volatile' : 'Volatile Surge'}
              </div>
              <div className="font-decorative text-[11px] sm:text-xs font-black text-red-200 leading-tight">
                {t('joker.pokerRule')}
              </div>
              <div className="text-[8px] text-red-300/70 mt-0.5 italic leading-tight hidden sm:block">
                {language === 'fr' ? 'Les lois profanes perturbent la magie.' : 'Mundane laws disrupt magic.'}
              </div>
            </>
          )}
        </div>

        <div className="text-[8px] font-mono-numbers text-red-400/80 text-center border-t border-red-900/50 pt-0.5 relative z-10">
          {language === 'fr' ? 'CORRUPTION DU CHAOS' : 'CHAOS CORRUPTION'}
        </div>
        {renderShowFullArtButton()}
        {renderFullArtModal()}
      </motion.div>
    );
  }

  // Special Unlocked Scale Joker ('S' - Ember & Umber's Scale)
  if (card.isJoker && card.jokerType === 'S') {
    return (
      <motion.div
        data-art-style={resolvedArtStyle}
        data-deck-rarity={deckRarity}
        onClick={isSelectable ? onClick : undefined}
        onMouseEnter={() => setIsCardHovered(true)}
        onMouseLeave={() => setIsCardHovered(false)}
        style={arcaneGlowCssVar}
        className={`group relative ${sizeClasses} rounded-xl overflow-hidden shadow-2xl p-1.5 sm:p-2 flex flex-col justify-between ${hoverPulseClass} ${
          isMinimalist
            ? 'bg-[#07090d] border border-amber-400/75'
            : isFilorian
            ? 'bg-gradient-to-b from-[#173628] via-[#0e2119] to-[#231d0c] border-2 border-amber-300/85'
            : isEnochian
            ? 'bg-gradient-to-b from-[#0d162c] via-[#080c18] to-[#1c1509] border-2 border-amber-300/90'
            : isGrimoire
            ? 'bg-gradient-to-b from-[#230916] via-[#0f040b] to-[#1e0610] border-2 border-rose-500/80'
            : isChristmas
            ? 'bg-gradient-to-b from-[#450b15] via-[#131e18] to-[#082d20] border-2 border-amber-300/90'
            : 'bg-gradient-to-b from-[#231b0e] via-[#13100d] to-[#1a1308] border-2 border-amber-400/90'
        } transition-colors duration-300 select-none ${
          isSelectable ? `cursor-pointer ${expandOnHover ? '' : 'hover:-translate-y-1.5'}` : ''
        } ${isSelected ? 'ring-2 ring-amber-300 scale-105' : ''}`}
      >
        {renderArtStyleBackdrop('251, 191, 36')}
        {renderDeckRarityAura()}
        {renderArcaneHoverLayer()}
        <div className="flex items-center justify-between text-amber-300 relative z-10">
          <Scale className="w-3.5 h-3.5 text-amber-300" />
          <span className={`${isMinimalist ? 'font-mono-numbers' : 'font-decorative'} font-bold text-xs sm:text-sm text-amber-200`}>S</span>
        </div>

        <div className="my-auto text-center px-0.5 relative z-10 flex flex-col items-center">
          <div className="text-[9px] uppercase tracking-widest font-cinzel text-amber-300 font-bold mb-0.5">
            {language === 'fr' ? "Balance d'Ember" : "Ember's Scale"}
          </div>
          {isMinimalist ? (
            <MinimalistRunicGlyph card={card} className="w-6 h-6 sm:w-8 sm:h-8 text-amber-300 my-0.5" />
          ) : isEnochian ? (
            <AncientEnochianGlyph card={card} className="w-7 h-7 sm:w-9 sm:h-9 text-amber-300 my-0.5" />
          ) : isChristmas ? (
            <ChristmasCardGlyph card={card} className="w-8 h-8 sm:w-10 sm:h-10 my-0.5 drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]" />
          ) : (
            <div className="text-xl sm:text-2xl mb-0.5">⚖️</div>
          )}
          {!isMinimalist && (
            <div className="text-[8px] text-amber-200/85 italic leading-tight">
              {language === 'fr' ? 'Annule Malus L (+8)' : 'Nullifies Loss L (+8)'}
            </div>
          )}
        </div>

        <div className="text-[8px] font-mono-numbers text-amber-300/80 text-center border-t border-amber-800/50 pt-0.5 relative z-10">
          {language === 'fr' ? 'JOKER SPÉCIAL' : 'SPECIAL JOKER'}
        </div>
        {renderShowFullArtButton()}
        {renderFullArtModal()}
      </motion.div>
    );
  }

  // Loss Joker ('L')
  if (card.isJoker && card.jokerType === 'L') {
    return (
      <motion.div
        data-art-style={resolvedArtStyle}
        data-deck-rarity={deckRarity}
        onClick={isSelectable ? onClick : undefined}
        onMouseEnter={() => setIsCardHovered(true)}
        onMouseLeave={() => setIsCardHovered(false)}
        style={arcaneGlowCssVar}
        className={`group relative ${sizeClasses} rounded-xl overflow-hidden shadow-2xl p-1.5 sm:p-2 flex flex-col justify-between ${hoverPulseClass} ${
          isMinimalist
            ? 'bg-[#07070d] border border-purple-500/75'
            : isFilorian
            ? 'bg-gradient-to-b from-[#192822] via-[#11191d] to-[#1c1020] border-2 border-emerald-400/70'
            : isEnochian
            ? 'bg-gradient-to-b from-[#0d1229] via-[#090a16] to-[#1c1124] border-2 border-amber-300/75'
            : isGrimoire
            ? 'bg-gradient-to-b from-[#260614] via-[#0b0309] to-[#21040f] border-2 border-rose-500/85 shadow-[inset_0_0_16px_rgba(225,29,72,0.28)]'
            : isChristmas
            ? 'bg-gradient-to-b from-[#170b1e] via-[#0f1620] to-[#0a231c] border-2 border-amber-300/75'
            : 'bg-[#150a18] border-2 border-purple-800'
        } transition-colors duration-300 ${
          isSelectable ? `cursor-pointer ${expandOnHover ? '' : 'hover:-translate-y-1.5'}` : ''
        } ${isSelected ? 'ring-2 ring-purple-400' : ''}`}
      >
        {renderArtStyleBackdrop('168, 85, 247')}
        {renderDeckRarityAura()}
        {renderArcaneHoverLayer()}
        <div className="flex items-center justify-between text-purple-400 relative z-10">
          <Skull className="w-3.5 h-3.5 text-purple-400" />
          <span className={`${isMinimalist ? 'font-mono-numbers' : 'font-decorative'} font-bold text-xs sm:text-sm text-purple-300`}>L</span>
        </div>

        <div className="my-auto text-center px-0.5 relative z-10 flex flex-col items-center">
          <div className="text-[9px] uppercase tracking-widest font-cinzel text-purple-400 font-bold mb-0.5">
            {language === 'fr' ? 'Vide de la Bête' : "Beast's Void"}
          </div>
          {isMinimalist ? (
            <MinimalistRunicGlyph card={card} className="w-6 h-6 sm:w-8 sm:h-8 text-purple-300 my-0.5" />
          ) : isEnochian ? (
            <AncientEnochianGlyph card={card} className="w-7 h-7 sm:w-9 sm:h-9 text-amber-200 my-0.5" />
          ) : isChristmas ? (
            <ChristmasCardGlyph card={card} className="w-8 h-8 sm:w-10 sm:h-10 my-0.5 drop-shadow-[0_0_8px_rgba(16,185,129,0.45)]" />
          ) : (
            <div className="text-xl sm:text-2xl mb-0.5">🦋</div>
          )}
          {!isMinimalist && (
            <div className="text-[8px] text-purple-300/80 italic leading-tight">
              {language === 'fr' ? 'Joker de Perte · Défaite' : 'Loss Joker · Defeat'}
            </div>
          )}
        </div>

        <div className="text-[8px] font-mono-numbers text-purple-400/70 text-center border-t border-purple-900/50 pt-0.5 relative z-10">
          {language === 'fr' ? 'PERTE DE MANCHE' : 'ROUND LOSS'}
        </div>
        {renderShowFullArtButton()}
        {renderFullArtModal()}
      </motion.div>
    );
  }

  // Win Joker ('W' - The White Lady or Unlockable Questing Beast)
  if (card.isJoker && card.jokerType === 'W') {
    const isQuestingBeast = card.jokerVariant === 'questing_beast';
    return (
      <motion.div
        data-art-style={resolvedArtStyle}
        data-deck-rarity={deckRarity}
        onClick={isSelectable ? onClick : undefined}
        onMouseEnter={() => setIsCardHovered(true)}
        onMouseLeave={() => setIsCardHovered(false)}
        style={arcaneGlowCssVar}
        className={`group relative ${sizeClasses} rounded-xl overflow-hidden shadow-2xl p-1.5 sm:p-2 flex flex-col justify-between ${hoverPulseClass} ${
          isMinimalist
            ? 'bg-[#070a09]'
            : isFilorian
            ? 'bg-gradient-to-b from-[#163a2a] via-[#0e261c] to-[#26200d]'
            : isEnochian
            ? 'bg-gradient-to-b from-[#0d1833] via-[#080e1c] to-[#1e170a]'
            : isGrimoire
            ? 'bg-gradient-to-b from-[#240a1a] via-[#11050c] to-[#210711]'
            : isChristmas
            ? 'bg-gradient-to-b from-[#4c0d16] via-[#1c0c10] to-[#082e20]'
            : isQuestingBeast
            ? 'bg-gradient-to-b from-[#2e1518] via-[#1c0f12] to-[#120b0d]'
            : 'bg-gradient-to-b from-[#2b2210] via-[#1c160a] to-[#0f1712]'
        } ${
          justTransmuted
            ? isRoomSurging
              ? 'border-2 border-purple-400 animate-transmute-surge-pulse'
              : 'border-2 border-amber-300 animate-transmute-pulse'
            : isMinimalist
            ? 'border border-amber-400/80'
            : isEnochian
            ? 'border-2 border-amber-300/95 animate-card-glow'
            : isGrimoire
            ? 'border-2 border-rose-400/85 animate-card-glow'
            : isChristmas
            ? 'border-2 border-amber-300/95 animate-card-glow'
            : 'border-2 border-amber-400/90 animate-card-glow'
        } transition-colors duration-300 select-none ${
          isSelectable ? `cursor-pointer ${expandOnHover ? '' : 'hover:-translate-y-1.5'}` : ''
        } ${isSelected ? 'ring-2 ring-amber-300 scale-105' : ''}`}
      >
        {renderArtStyleBackdrop(isQuestingBeast ? '251, 191, 36' : '52, 211, 153')}
        {renderDeckRarityAura()}
        {renderArcaneHoverLayer()}
        {justTransmuted && (
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-amber-300/35 to-transparent animate-transmute-sweep" />
        )}

        <div className="flex items-center justify-between text-amber-300 relative z-10">
          <Crown className="w-3.5 h-3.5 text-yellow-300" />
          <span className={`${isMinimalist ? 'font-mono-numbers' : 'font-decorative'} font-bold text-xs sm:text-sm text-emerald-300`}>W</span>
        </div>

        <div className="my-auto text-center px-0.5 relative z-10 flex flex-col items-center">
          <div className="text-[9px] uppercase tracking-widest font-cinzel text-amber-300 font-bold mb-0.5">
            {isChristmas
              ? language === 'fr'
                ? 'Rodolphe · Nez Rouge'
                : 'Rudolph · Red Nose'
              : isQuestingBeast
              ? language === 'fr'
                ? 'Bête de Quête'
                : 'Questing Beast'
              : t('joker.whiteLady')}
          </div>
          {isMinimalist ? (
            <MinimalistRunicGlyph
              card={card}
              className={`w-6 h-6 sm:w-8 sm:h-8 my-0.5 ${
                isQuestingBeast ? 'text-amber-300' : 'text-emerald-300'
              }`}
            />
          ) : isEnochian ? (
            <AncientEnochianGlyph
              card={card}
              className="w-7 h-7 sm:w-9 sm:h-9 my-0.5 text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]"
            />
          ) : isChristmas ? (
            <ChristmasCardGlyph
              card={card}
              className="w-8 h-8 sm:w-10 sm:h-10 my-0.5 transition-transform duration-300 md:group-hover:scale-110 drop-shadow-[0_0_10px_rgba(239,68,68,0.55)]"
            />
          ) : (
            <div className="text-xl sm:text-2xl mb-0.5 transition-transform duration-300 md:group-hover:scale-110">
              {isQuestingBeast ? '🦁' : '🦌'}
            </div>
          )}
          {!isMinimalist && (
            <div className="text-[8px] text-emerald-300/90 italic leading-tight font-semibold">
              {isQuestingBeast
                ? language === 'fr'
                  ? 'Victoire + 75 XP Bonus'
                  : 'Instant Win + 75 XP'
                : t('joker.whiteLady.desc')}
            </div>
          )}
        </div>

        <div className="text-[8px] font-mono-numbers text-amber-300/80 text-center border-t border-amber-700/50 pt-0.5 flex items-center justify-center gap-0.5 relative z-10">
          <Sparkles className="w-2.5 h-2.5 text-yellow-300" />
          <span>{language === 'fr' ? 'JOKER VICTOIRE' : 'WIN JOKER'}</span>
        </div>
        {renderShowFullArtButton()}
        {renderFullArtModal()}
      </motion.div>
    );
  }

  // Arcane Event Card (Fluctuates Ambient Magic or Target Threshold mid-round)
  if (card.isEvent) {
    const titleText =
      language === 'fr' ? card.eventTitleFr || card.eventTitle : card.eventTitle;
    const summaryText =
      language === 'fr' ? card.eventSummaryFr || card.eventSummary : card.eventSummary;

    return (
      <motion.div
        data-art-style={resolvedArtStyle}
        data-deck-rarity={deckRarity}
        onClick={isSelectable ? onClick : undefined}
        onMouseEnter={() => setIsCardHovered(true)}
        onMouseLeave={() => setIsCardHovered(false)}
        style={arcaneGlowCssVar}
        className={`group relative ${sizeClasses} rounded-xl overflow-hidden shadow-2xl p-1.5 sm:p-2 flex flex-col justify-between ${hoverPulseClass} ${
          isMinimalist
            ? 'bg-[#06090e] border'
            : isFilorian
            ? 'bg-gradient-to-b from-[#123328] via-[#0c201b] to-[#1c1c0f] border-2'
            : isEnochian
            ? 'bg-gradient-to-b from-[#0b1736] via-[#090d1f] to-[#1c1509] border-2'
            : isGrimoire
            ? 'bg-gradient-to-b from-[#210714] via-[#0e040c] to-[#1a0510] border-2'
            : isChristmas
            ? 'bg-gradient-to-b from-[#0b2533] via-[#101c28] to-[#082b20] border-2'
            : 'bg-gradient-to-b from-[#0b1f2e] via-[#13122a] to-[#090c16] border-2'
        } ${
          isSpellChainReady
            ? 'border-amber-300 shadow-[0_0_22px_rgba(34,211,238,0.55)] ring-1 ring-cyan-300/70'
            : isFilorian
            ? 'border-emerald-300/80'
            : isEnochian
            ? 'border-amber-300/85'
            : isGrimoire
            ? 'border-rose-400/80'
            : isChristmas
            ? 'border-sky-300/85'
            : 'border-cyan-400/85'
        } transition-colors duration-300 select-none ${
          isSelectable ? `cursor-pointer ${expandOnHover ? '' : 'hover:-translate-y-1.5'}` : ''
        } ${isSelected ? 'ring-2 ring-cyan-300 scale-105' : ''}`}
      >
        {renderArtStyleBackdrop('34, 211, 238')}
        {renderDeckRarityAura()}
        {isSpellChainReady && (
          <div
            className="absolute inset-0 pointer-events-none opacity-65"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(34, 211, 238, 0.24), rgba(251, 191, 36, 0.08) 55%, transparent 78%)',
            }}
          />
        )}
        {renderArcaneHoverLayer()}

        <div className="flex items-center justify-between text-cyan-300 relative z-10 leading-none">
          <Zap className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
          <span className="font-mono-numbers font-black text-xs sm:text-sm text-cyan-200">
            0
          </span>
        </div>

        <div className="my-auto text-center px-0.5 relative z-10 flex flex-col items-center">
          {isMinimalist ? (
            <MinimalistRunicGlyph card={card} className="w-6 h-6 sm:w-8 sm:h-8 text-cyan-300 mb-1" />
          ) : isEnochian ? (
            <AncientEnochianGlyph card={card} className="w-7 h-7 sm:w-9 sm:h-9 text-amber-200 mb-1" />
          ) : isChristmas ? (
            <ChristmasCardGlyph
              card={card}
              className="w-8 h-8 sm:w-9 sm:h-9 mb-0.5 transition-transform duration-300 md:group-hover:scale-110 drop-shadow-[0_0_8px_rgba(125,211,252,0.55)]"
            />
          ) : (
            <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-cyan-500/15 border border-cyan-400/50 flex items-center justify-center mb-1 transition-transform duration-300 md:group-hover:scale-110">
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-300" />
            </div>
          )}
          <div className="text-[9px] sm:text-[10px] font-cinzel font-bold text-cyan-100 leading-tight">
            {titleText || (language === 'fr' ? 'Événement Arcanique' : 'Arcane Event')}
          </div>
          {summaryText && (
            <div className="text-[8px] sm:text-[9px] text-amber-300/95 font-mono-numbers font-semibold mt-0.5 leading-tight">
              {summaryText}
            </div>
          )}
        </div>

        <div className="text-[8px] font-cinzel font-bold tracking-wider text-cyan-300/85 text-center border-t border-cyan-800/60 pt-0.5 relative z-10">
          {language === 'fr' ? 'ÉVÉNEMENT' : 'EVENT'}
        </div>
        {renderShowFullArtButton()}
        {renderFullArtModal()}
      </motion.div>
    );
  }

  const localizedDisciplineName = t(`discipline.${card.discipline}` as any) || disciplineMeta.name;
  const disciplineRgb = DISCIPLINE_GLOW_RGB[card.discipline] || '245, 158, 11';

  // Standard or Transmuted card
  return (
    <motion.div
      data-art-style={resolvedArtStyle}
      data-deck-rarity={deckRarity}
      onClick={isSelectable ? onClick : undefined}
      onMouseEnter={() => setIsCardHovered(true)}
      onMouseLeave={() => setIsCardHovered(false)}
      style={{
        ...(arcaneGlowCssVar || {}),
        ...(!justTransmuted && !card.isTransmuted
          ? isMinimalist
            ? { borderColor: `rgba(${disciplineRgb}, 0.45)` }
            : isFilorian
            ? { borderColor: 'rgba(110, 231, 183, 0.58)' }
            : isEnochian
            ? { borderColor: 'rgba(234, 179, 8, 0.68)' }
            : isGrimoire
            ? { borderColor: 'rgba(244, 63, 94, 0.58)' }
            : isChristmas
            ? { borderColor: 'rgba(252, 211, 77, 0.65)' }
            : {}
          : {}),
      }}
      className={`group relative ${sizeClasses} rounded-xl overflow-hidden shadow-2xl p-1.5 sm:p-2 flex flex-col justify-between ${hoverPulseClass} ${
        isMinimalist
          ? 'bg-[#07090d]'
          : isFilorian
          ? 'bg-gradient-to-b from-[#142d22] via-[#0e1f18] to-[#1e1a0d]'
          : isEnochian
          ? 'bg-gradient-to-b from-[#0b142a] via-[#070b18] to-[#1a1308]'
          : isGrimoire
          ? 'bg-gradient-to-b from-[#1d0713] via-[#0c0409] to-[#1a050c]'
          : isChristmas
          ? 'bg-gradient-to-b from-[#440c16] via-[#180c10] to-[#08291d]'
          : 'bg-gradient-to-b from-[#241a13] via-[#1a120d] to-[#110c09]'
      } ${transmutedBorderClass} transition-colors duration-300 select-none ${
        isSelectable ? `cursor-pointer ${expandOnHover ? '' : 'hover:-translate-y-1.5'}` : ''
      } ${isSelected ? 'ring-2 ring-amber-300 scale-105' : ''}`}
    >
      {renderArtStyleBackdrop(disciplineRgb)}
      {renderDeckRarityAura()}

      {/* Framer Motion Pulsing Discipline Arcane Glow Overlay */}
      {renderArcaneHoverLayer()}

      {/* Temporary Arcane Gold/Purple Shimmer Overlay when freshly Transmuted */}
      {justTransmuted && (
        <div
          className={`absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent ${
            isRoomSurging ? 'via-purple-400/35' : 'via-amber-300/30'
          } to-transparent animate-transmute-sweep`}
        />
      )}

      {/* Corner indicators */}
      <div className="flex items-center justify-between leading-none relative z-10">
        <span
          className={`font-mono-numbers font-black text-sm sm:text-base ${
            isMinimalist
              ? 'text-slate-100'
              : isFilorian
              ? 'text-amber-100'
              : isEnochian
              ? 'text-amber-200'
              : isGrimoire
              ? 'text-rose-200'
              : isChristmas
              ? 'text-amber-100'
              : 'text-amber-200'
          }`}
        >
          {card.value}
        </span>
        {isMinimalist ? (
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: disciplineMeta.color }}
            title={localizedDisciplineName}
          />
        ) : isEnochian ? (
          <span
            className="text-[10px] sm:text-xs font-cinzel text-amber-300/90 transition-transform duration-300 md:group-hover:scale-115"
            title={localizedDisciplineName}
          >
            {disciplineMeta.symbol}
          </span>
        ) : isChristmas ? (
          <ChristmasCardGlyph
            card={card}
            className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 md:group-hover:scale-115 shrink-0"
          />
        ) : (
          <span
            className="text-xs sm:text-sm transition-transform duration-300 md:group-hover:scale-115"
            title={localizedDisciplineName}
          >
            {disciplineMeta.symbol}
          </span>
        )}
      </div>

      {/* Center artwork / Runic seal */}
      <div className="my-auto text-center flex flex-col items-center justify-center relative z-10">
        {isMinimalist ? (
          <div
            className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 flex items-center justify-center mb-0.5 transition-transform duration-300 md:group-hover:scale-110"
            style={{ color: disciplineMeta.color }}
          >
            <MinimalistRunicGlyph card={card} className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
        ) : isEnochian ? (
          <div
            className="w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full border border-amber-300/65 bg-[#0a1228]/80 ring-1 ring-sky-400/35 flex items-center justify-center mb-0.5 transition-all duration-300 md:group-hover:scale-110 shadow-[0_0_12px_rgba(234,179,8,0.28)]"
            style={{
              color: '#fde68a',
              boxShadow: hoverGlowActive ? `0 0 16px rgba(${activeGlowRgb}, 0.55)` : undefined,
            }}
          >
            <AncientEnochianGlyph card={card} className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
        ) : isChristmas ? (
          <div
            className="w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full border border-amber-300/60 bg-black/30 ring-1 ring-emerald-400/30 flex items-center justify-center mb-0.5 transition-all duration-300 md:group-hover:scale-110 shadow-[0_0_12px_rgba(251,191,36,0.25)]"
            style={{
              boxShadow: hoverGlowActive ? `0 0 16px rgba(${activeGlowRgb}, 0.55)` : undefined,
            }}
          >
            <ChristmasCardGlyph card={card} className="w-6 h-6 sm:w-8 sm:h-8" />
          </div>
        ) : (
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 flex items-center justify-center border mb-0.5 transition-all duration-300 md:group-hover:scale-110 ${
              isFilorian
                ? 'rounded-full border-amber-300/65 ring-2 ring-emerald-400/25'
                : isGrimoire
                ? 'rounded-lg rotate-45 border-rose-400/60 ring-1 ring-purple-400/35'
                : 'rounded-full border-amber-800/40'
            }`}
            style={{
              backgroundColor: isGrimoire
                ? 'rgba(42, 8, 22, 0.85)'
                : isFilorian
                ? 'rgba(16, 48, 34, 0.72)'
                : disciplineMeta.accentBg,
              boxShadow: hoverGlowActive ? `0 0 16px rgba(${activeGlowRgb}, 0.55)` : undefined,
              borderColor: hoverGlowActive ? `rgba(${activeGlowRgb}, 0.78)` : undefined,
            }}
          >
            <span className={`text-sm sm:text-base ${isGrimoire ? '-rotate-45' : ''}`}>
              {disciplineMeta.symbol}
            </span>
          </div>
        )}

        <div
          className={`text-[9px] sm:text-[10px] md:text-[11px] font-cinzel font-bold truncate max-w-full ${
            isMinimalist ? 'tracking-widest uppercase text-[8px] sm:text-[9px]' : 'tracking-wide'
          }`}
          style={{ color: isChristmas || isEnochian ? '#fef3c7' : disciplineMeta.color }}
        >
          {localizedDisciplineName}
        </div>

        {card.isTransmuted && (
          <div className="flex items-center gap-0.5 mt-0.5 text-[8px] sm:text-[9px] text-amber-300 font-sans tracking-tight">
            <Sparkles className={`w-2.5 h-2.5 ${justTransmuted ? 'text-purple-300 animate-spin' : 'text-amber-300'}`} />
            <span>{language === 'fr' ? 'Transmutée' : 'Transmuted'}</span>
          </div>
        )}
      </div>

      {/* Bottom corner */}
      <div
        className={`flex items-center justify-between border-t pt-0.5 leading-none relative z-10 ${
          isMinimalist
            ? 'border-slate-800/80'
            : isFilorian
            ? 'border-emerald-800/75'
            : isEnochian
            ? 'border-amber-500/40'
            : isGrimoire
            ? 'border-rose-900/75'
            : isChristmas
            ? 'border-emerald-700/75'
            : 'border-amber-950/80'
        }`}
      >
        <span
          className={`text-[8px] sm:text-[9px] uppercase tracking-wider font-cinzel ${
            isMinimalist
              ? 'text-slate-400/75'
              : isFilorian
              ? 'text-emerald-200/75'
              : isEnochian
              ? 'text-amber-300/85'
              : isGrimoire
              ? 'text-rose-300/75'
              : isChristmas
              ? 'text-emerald-200/85'
              : 'text-amber-400/60'
          }`}
        >
          {isMinimalist
            ? 'RUNE'
            : isFilorian
            ? 'Filory'
            : isEnochian
            ? language === 'fr'
              ? 'Énochien'
              : 'Enochian'
            : isGrimoire
            ? 'Grimoire'
            : isChristmas
            ? language === 'fr'
              ? 'Noël'
              : 'Yuletide'
            : 'Base 10'}
        </span>
        <span
          className={`font-mono-numbers font-black text-xs sm:text-sm ${
            isMinimalist
              ? 'text-slate-200/90'
              : isFilorian
              ? 'text-amber-100/90'
              : isEnochian
              ? 'text-amber-200/95'
              : isGrimoire
              ? 'text-rose-200/90'
              : isChristmas
              ? 'text-amber-100/95'
              : 'text-amber-200/90'
          }`}
        >
          {card.value}
        </span>
      </div>
      {renderShowFullArtButton()}
      {renderFullArtModal()}
    </motion.div>
  );
};

export const CardView = React.memo(CardViewInner);
