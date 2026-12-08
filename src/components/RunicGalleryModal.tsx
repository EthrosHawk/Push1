import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Eye,
  Flame,
  History,
  Paintbrush,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Skull,
  Snowflake,
  Sparkles,
  Star,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  Card,
  CardArtStyle,
  CardBackId,
  CardTransmutationRecord,
  DeckRarityTier,
  DiscardHistoryEntry,
  GamePhase,
} from '../types/game';
import { getDisciplineMeta } from '../utils/cards';
import { getCardRunicLore } from '../utils/runicLore';
import { RunicCardArtCanvas } from './RunicCardArtCanvas';
import { CardView } from './CardView';
import { useLanguage } from '../i18n/LanguageContext';
import { useCardArtStyle } from '../contexts/CardArtStyleContext';

interface RunicGalleryModalProps {
  hand: Card[];
  initialCardId: string;
  playerName: string;
  phase: GamePhase;
  cardBackTheme?: CardBackId;
  deckRarity?: DeckRarityTier;
  discardHistory?: DiscardHistoryEntry[];
  canTransmuteCard?: boolean;
  canInvokeEvent?: boolean;
  canExorciseJoker?: boolean;
  onTransmuteCard?: (card: Card) => void;
  onInvokeEvent?: (card: Card) => void;
  onExorciseJoker?: () => void;
  onClose: () => void;
}

const STYLE_ICON_MAP: Record<CardArtStyle, React.ComponentType<{ className?: string }>> = {
  classical_oil: Paintbrush,
  filorian_mythic: Crown,
  ancient_enochian: Star,
  beasts_grimoire: Skull,
  minimalist_runic: Compass,
  christmas_holiday: Snowflake,
};

function normalizeDeg(deg: number): number {
  let d = ((deg + 180) % 360 + 360) % 360 - 180;
  if (d === -180) d = 180;
  return Math.round(d);
}

export const RunicGalleryModal: React.FC<RunicGalleryModalProps> = ({
  hand,
  initialCardId,
  playerName,
  phase,
  cardBackTheme = 'classic_brakebills',
  deckRarity = 'standard',
  discardHistory = [],
  canTransmuteCard = false,
  canInvokeEvent = false,
  canExorciseJoker = false,
  onTransmuteCard,
  onInvokeEvent,
  onExorciseJoker,
  onClose,
}) => {
  const { language, t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const {
    cardArtStyle: globalCardArtStyle,
    availableStyles,
    getCardArtStyle,
    hasCardArtOverride,
    setCardArtStyleForCard,
    setCardArtStyle,
  } = useCardArtStyle();

  const [activeCardId, setActiveCardId] = useState<string>(initialCardId);
  const [isArtHovered, setIsArtHovered] = useState<boolean>(false);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [hoverCoords, setHoverCoords] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.45 });
  const [hoveredSnippetId, setHoveredSnippetId] = useState<string | null>(null);
  const [pinnedSnippetId, setPinnedSnippetId] = useState<string | null>(null);
  const [angleTelemetry, setAngleTelemetry] = useState<{ yaw: number; pitch: number }>({
    yaw: 0,
    pitch: 0,
  });

  // 3D Rotation Physics (Framer Motion Springs)
  const rawRotX = useMotionValue(0);
  const rawRotY = useMotionValue(0);
  const springRotX = useSpring(rawRotX, { stiffness: 185, damping: 24, mass: 0.72 });
  const springRotY = useSpring(rawRotY, { stiffness: 185, damping: 24, mass: 0.72 });

  const glareX = useMotionValue(50);
  const glareY = useMotionValue(42);
  const springGlareX = useSpring(glareX, { stiffness: 160, damping: 24 });
  const springGlareY = useSpring(glareY, { stiffness: 160, damping: 24 });
  const specularGlareBg = useMotionTemplate`radial-gradient(circle 220px at ${springGlareX}% ${springGlareY}%, rgba(254, 243, 199, 0.24) 0%, rgba(251, 191, 36, 0.08) 42%, transparent 74%)`;

  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    baseRotX: number;
    baseRotY: number;
  }>({
    active: false,
    moved: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    baseRotX: 0,
    baseRotY: 0,
  });
  const [isDragging3D, setIsDragging3D] = useState<boolean>(false);
  const [hasCustomDragAngle, setHasCustomDragAngle] = useState<boolean>(false);

  useEffect(() => {
    setActiveCardId(initialCardId);
  }, [initialCardId]);

  const activeIndex = useMemo(() => {
    const idx = hand.findIndex((c) => c.id === activeCardId);
    return idx >= 0 ? idx : 0;
  }, [hand, activeCardId]);

  const activeCard = hand[activeIndex];
  const lore = useMemo(
    () => (activeCard ? getCardRunicLore(activeCard) : null),
    [activeCard]
  );

  const reset3DAngle = (keepZoom = false) => {
    rawRotX.set(0);
    rawRotY.set(0);
    glareX.set(50);
    glareY.set(42);
    setIsFlipped(false);
    setHasCustomDragAngle(false);
    setAngleTelemetry({ yaw: 0, pitch: 0 });
    if (!keepZoom) setIsZoomed(false);
  };

  const handleStep = (delta: number) => {
    if (hand.length <= 1) return;
    const nextIdx = (activeIndex + delta + hand.length) % hand.length;
    setActiveCardId(hand[nextIdx].id);
    setHoveredSnippetId(null);
    setPinnedSnippetId(null);
    reset3DAngle(false);
  };

  const handleFlipCard = () => {
    const nextFlipped = !isFlipped;
    setIsFlipped(nextFlipped);
    setIsZoomed(false);
    if (prefersReducedMotion) return;
    const currentY = rawRotY.get();
    const baseTurns = Math.round(currentY / 360) * 360;
    const targetY = nextFlipped ? baseTurns + 180 : baseTurns;
    rawRotX.set(0);
    rawRotY.set(targetY);
    setHasCustomDragAngle(nextFlipped);
    setAngleTelemetry({ yaw: normalizeDeg(targetY), pitch: 0 });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(1);
      } else if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        setIsZoomed((prev) => !prev);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleFlipCard();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        reset3DAngle(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  });

  const transmutationTimeline = useMemo<CardTransmutationRecord[]>(() => {
    if (!activeCard) return [];
    if (activeCard.transmutationHistory && activeCard.transmutationHistory.length > 0) {
      return activeCard.transmutationHistory;
    }

    const fromDiscard = discardHistory
      .filter((entry) => entry.card.id === activeCard.id && entry.kind === 'transmuted')
      .map((entry, idx) => ({
        id: entry.id || `dh_tr_${idx}`,
        previousValue: entry.previousValue ?? activeCard.originalValue ?? activeCard.value,
        newValue: entry.newValue ?? entry.card.value,
        actorName: entry.actorName,
        round: entry.round,
        timestamp: entry.timestamp,
      }));
    if (fromDiscard.length > 0) {
      return fromDiscard;
    }

    if (activeCard.isTransmuted) {
      return [
        {
          id: `synth_${activeCard.id}`,
          previousValue: activeCard.originalValue ?? activeCard.value,
          newValue: activeCard.value,
          actorName: playerName,
          round: 1,
          timestamp: Date.now(),
        },
      ];
    }

    return [];
  }, [activeCard, discardHistory, playerName]);

  if (!activeCard || !lore) return null;

  const resolvedCardStyle = getCardArtStyle(activeCard.id, activeCard.artStyle);
  const isCardStyleOverridden = hasCardArtOverride(activeCard.id);
  const deckDefaultMeta = availableStyles.find((s) => s.id === globalCardArtStyle) || availableStyles[0];

  const disciplineMeta = getDisciplineMeta(activeCard.discipline);
  const localizedDiscipline =
    t(`discipline.${activeCard.discipline}` as Parameters<typeof t>[0]) || disciplineMeta.name;

  const originalRank =
    transmutationTimeline.length > 0
      ? transmutationTimeline[0].previousValue
      : activeCard.originalValue ?? (activeCard.isSurgedPokerRule ? -5 : activeCard.value);
  const currentRank = activeCard.isSurgedPokerRule ? -5 : activeCard.value;
  const netShift = currentRank - originalRank;

  const isEventEligible = Boolean(
    activeCard.isEvent && canInvokeEvent && phase === 'PHASE_MANIPULATE'
  );
  const isJokerLossEligible = Boolean(
    activeCard.isJoker &&
      activeCard.jokerType === 'L' &&
      canExorciseJoker &&
      phase === 'PHASE_MANIPULATE'
  );
  const isTransmuteEligible = Boolean(
    !activeCard.isEvent &&
      !activeCard.isJoker &&
      !activeCard.isSurgedPokerRule &&
      canTransmuteCard &&
      phase === 'PHASE_MANIPULATE'
  );

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isZoomed || prefersReducedMotion) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragStateRef.current = {
      active: true,
      moved: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseRotX: rawRotX.get(),
      baseRotY: rawRotY.get(),
    };
    setIsDragging3D(true);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      setHoverCoords({ x: nx, y: ny });
      glareX.set(nx * 100);
      glareY.set(ny * 100);

      if (dragStateRef.current.active && !prefersReducedMotion) {
        const dx = e.clientX - dragStateRef.current.startX;
        const dy = e.clientY - dragStateRef.current.startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          dragStateRef.current.moved = true;
        }
        const nextYaw = dragStateRef.current.baseRotY + dx * 0.62;
        const nextPitch = Math.max(-42, Math.min(42, dragStateRef.current.baseRotX - dy * 0.45));
        rawRotY.set(nextYaw);
        rawRotX.set(nextPitch);
        setHasCustomDragAngle(true);
        const normYaw = normalizeDeg(nextYaw);
        setIsFlipped(Math.abs(normYaw) > 90);
        setAngleTelemetry({ yaw: normYaw, pitch: Math.round(nextPitch) });
        return;
      }

      if (!isZoomed && !prefersReducedMotion && !hasCustomDragAngle) {
        const baseYaw = isFlipped ? 180 : 0;
        const tiltPitch = (0.5 - ny) * 24;
        const tiltYaw = baseYaw + (nx - 0.5) * 30;
        rawRotX.set(tiltPitch);
        rawRotY.set(tiltYaw);
        setAngleTelemetry({
          yaw: normalizeDeg(tiltYaw),
          pitch: Math.round(tiltPitch),
        });
      }
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current.pointerId === e.pointerId) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
    const wasMoved = dragStateRef.current.moved;
    dragStateRef.current.active = false;
    dragStateRef.current.pointerId = null;
    setIsDragging3D(false);

    if (!wasMoved) {
      if (isZoomed) {
        setIsZoomed(false);
      } else if (!isFlipped) {
        setIsArtHovered((prev) => !prev);
      }
    }
  };

  const handleStageMouseLeave = () => {
    if (dragStateRef.current.active) return;
    setIsArtHovered(false);
    setHoverCoords({ x: 0.5, y: 0.45 });
    glareX.set(50);
    glareY.set(42);
    if (!hasCustomDragAngle && !prefersReducedMotion) {
      const targetYaw = isFlipped ? 180 : 0;
      rawRotX.set(0);
      rawRotY.set(targetYaw);
      setAngleTelemetry({ yaw: targetYaw, pitch: 0 });
    }
  };

  const panX = isZoomed ? (0.5 - hoverCoords.x) * 32 : 0;
  const panY = isZoomed ? (0.5 - hoverCoords.y) * 32 : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      role="dialog"
      aria-modal="true"
      aria-label={t('gallery.title')}
      className="fixed inset-0 z-[60] h-[100dvh] bg-[#070403]/96 backdrop-blur-xl flex flex-col text-amber-100 overflow-hidden"
    >
      {/* Subtle Ambient Radial Backlight Matching Card Palette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-all duration-500"
        style={{
          background: `radial-gradient(ellipse 68% 58% at 38% 48%, rgba(${lore.glowRgb}, 0.14) 0%, rgba(7, 4, 3, 0.92) 72%)`,
        }}
      />

      {/* Top Archive Header */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-8 py-2.5 sm:py-3.5 border-b border-amber-900/40 bg-[#0d0806]/85 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <h2 className="text-base sm:text-xl font-cinzel font-bold text-amber-100 truncate">
              {t('gallery.title')}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300/75 mt-0.5 tabular-nums">
            <span>{playerName}</span>
            <span aria-hidden="true">·</span>
            <span>
              {t('gallery.cardOf', {
                current: activeIndex + 1,
                total: hand.length,
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span style={{ color: lore.primaryHex }}>{localizedDiscipline}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleFlipCard}
            className={`px-3 py-2 rounded-lg border text-xs font-cinzel font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isFlipped
                ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                : 'bg-black/50 border-amber-900/60 text-amber-300 hover:text-amber-100 hover:border-amber-700'
            }`}
            title={isFlipped ? `${t('gallery.flipBack')} (F)` : `${t('gallery.flip')} (F)`}
          >
            <RotateCw className="w-3.5 h-3.5 shrink-0" />
            <span>{isFlipped ? t('gallery.flipBack') : t('gallery.flip')}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsZoomed((prev) => !prev)}
            className={`px-3 py-2 rounded-lg border text-xs font-cinzel font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isZoomed
                ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                : 'bg-black/50 border-amber-900/60 text-amber-300 hover:text-amber-100 hover:border-amber-700'
            }`}
            title={language === 'fr' ? 'Basculer le zoom (Z)' : 'Toggle High-Res Zoom (Z)'}
          >
            {isZoomed ? (
              <ZoomOut className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ZoomIn className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {isZoomed
                ? language === 'fr'
                  ? 'Réinitialiser Zoom'
                  : 'Reset Zoom'
                : language === 'fr'
                ? 'Loupe 1.5×'
                : 'Inspect 1.5×'}
            </span>
          </button>

          {isTransmuteEligible && onTransmuteCard && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onTransmuteCard(activeCard);
              }}
              className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-cinzel font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'fr' ? 'Transmuter' : 'Transmute Card'}</span>
            </button>
          )}

          {isEventEligible && onInvokeEvent && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onInvokeEvent(activeCard);
              }}
              className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-cinzel font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'fr' ? 'Invoquer' : 'Invoke Event'}</span>
            </button>
          )}

          {isJokerLossEligible && onExorciseJoker && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onExorciseJoker();
              }}
              className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-cinzel font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'fr' ? 'Exorciser' : 'Exorcise Void'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'fr' ? 'Fermer la galerie' : 'Close gallery'}
            className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-amber-950/75 border border-amber-600/70 text-amber-100 hover:text-white hover:border-amber-400 hover:bg-amber-900/80 text-xs font-cinzel font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <X className="w-4 h-4 shrink-0" />
            <span>{language === 'fr' ? 'Fermer' : 'Close'}</span>
          </button>
        </div>
      </header>

      {/* Main Editorial Exhibition Stage */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 py-5 sm:py-7">
        <div className="max-w-6xl mx-auto h-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left / Focal Anchor: Interactive 3D Rotating Card Inspection Stage */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center gap-4 lg:sticky lg:top-2">
            <div className="w-full flex items-center justify-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                disabled={hand.length <= 1}
                aria-label={language === 'fr' ? 'Carte précédente' : 'Previous card'}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/70 border border-amber-800/60 hover:border-amber-400 text-amber-200 hover:text-white disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* 3D Perspective Viewport */}
              <div
                className="relative w-full max-w-[310px] sm:max-w-[350px] aspect-[3/4] select-none touch-none"
                style={{ perspective: '1200px' }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCard.id}
                    data-testid="runic-gallery-3d-stage"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    tabIndex={0}
                    onMouseEnter={() => setIsArtHovered(true)}
                    onMouseLeave={handleStageMouseLeave}
                    onFocus={() => setIsArtHovered(true)}
                    onBlur={() => setIsArtHovered(false)}
                    onPointerDown={handleStagePointerDown}
                    onPointerMove={handleStagePointerMove}
                    onPointerUp={handleStagePointerUp}
                    onPointerCancel={handleStagePointerUp}
                    style={{
                      rotateX: prefersReducedMotion ? 0 : springRotX,
                      rotateY: prefersReducedMotion ? (isFlipped ? 180 : 0) : springRotY,
                      transformStyle: 'preserve-3d',
                    }}
                    className={`relative w-full h-full will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-2xl ${
                      isZoomed
                        ? 'cursor-zoom-out'
                        : isDragging3D
                        ? 'cursor-grabbing'
                        : 'cursor-grab'
                    }`}
                  >
                    {/* FRONT FACE (Illuminated Card Artwork in Active Per-Card Art Style) */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        borderColor: isArtHovered ? lore.primaryHex : 'rgba(180, 120, 45, 0.5)',
                        boxShadow: isArtHovered
                          ? `0 26px 65px rgba(0, 0, 0, 0.95), 0 0 40px rgba(${lore.glowRgb}, 0.3)`
                          : '0 24px 60px rgba(0, 0, 0, 0.92)',
                      }}
                      className="absolute inset-0 rounded-2xl overflow-hidden border bg-[#090605]"
                    >
                      <div
                        className="w-full h-full transition-transform duration-200 ease-out will-change-transform"
                        style={{
                          transform: isZoomed
                            ? `scale(1.55) translate(${panX}%, ${panY}%)`
                            : isArtHovered && !isDragging3D
                            ? 'scale(1.02)'
                            : 'scale(1)',
                        }}
                      >
                        <RunicCardArtCanvas
                          card={activeCard}
                          lore={lore}
                          isHovered={isArtHovered || isDragging3D}
                          hoverCoords={hoverCoords}
                          artStyle={resolvedCardStyle}
                        />
                      </div>

                      {/* 3D Tilt Specular Foil Glare */}
                      {!prefersReducedMotion && (
                        <motion.div
                          aria-hidden="true"
                          style={{
                            background: specularGlareBg,
                            mixBlendMode: 'screen',
                          }}
                          className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                        />
                      )}

                      {/* Hover Hint Banner (fades out cleanly once artwork is hovered or rotated) */}
                      <div
                        className={`absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-md bg-black/75 border border-amber-800/50 text-[11px] font-cinzel text-amber-200/90 flex items-center gap-1.5 pointer-events-none transition-opacity duration-200 whitespace-nowrap ${
                          isArtHovered || isDragging3D ? 'opacity-0' : 'opacity-90'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{t('gallery.rotateHint')}</span>
                      </div>

                      {/* Measured Contrast Scrim + Hover-Revealed Epigraph & Field Note */}
                      <div
                        className={`absolute inset-x-0 bottom-0 p-5 pt-16 bg-gradient-to-t from-black/95 via-black/80 to-transparent pointer-events-none transition-all duration-200 ${
                          isArtHovered && !isDragging3D && !isZoomed
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-2'
                        }`}
                      >
                        <div className="text-[11px] font-cinzel text-amber-400/90 tracking-wider mb-1">
                          {lore.latinMotto}
                        </div>
                        <p className="text-sm font-serif italic text-amber-100 leading-snug mb-2">
                          {language === 'fr' ? lore.epigraphFr : lore.epigraphEn}
                        </p>
                        <p className="text-xs text-amber-200/85 leading-relaxed">
                          {language === 'fr' ? lore.artCaptionFr : lore.artCaptionEn}
                        </p>
                      </div>
                    </div>

                    {/* BACK FACE (Full-Scale Card Back for 180-degree 3D Inspection) */}
                    <div
                      style={{
                        transform: 'rotateY(180deg)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className="absolute inset-0 rounded-2xl overflow-hidden border border-amber-600/60 bg-[#0b0705] shadow-[0_24px_65px_rgba(0,0,0,0.94)]"
                    >
                      <CardView
                        card={{ ...activeCard, faceUp: false }}
                        hideFace={true}
                        size="fill"
                        cardBackTheme={cardBackTheme}
                        deckRarity={deckRarity}
                        enableParallax={false}
                        showFullArtOption={false}
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => handleStep(1)}
                disabled={hand.length <= 1}
                aria-label={language === 'fr' ? 'Carte suivante' : 'Next card'}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/70 border border-amber-800/60 hover:border-amber-400 text-amber-200 hover:text-white disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* 3D Angle Telemetry & Quick Reset Bar */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-amber-300/80 font-mono-numbers tabular-nums">
              <span>
                Yaw {angleTelemetry.yaw >= 0 ? `+${angleTelemetry.yaw}` : angleTelemetry.yaw}°
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Pitch{' '}
                {angleTelemetry.pitch >= 0
                  ? `+${angleTelemetry.pitch}`
                  : angleTelemetry.pitch}
                °
              </span>
              {(hasCustomDragAngle ||
                isFlipped ||
                angleTelemetry.yaw !== 0 ||
                angleTelemetry.pitch !== 0) && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => reset3DAngle(false)}
                    className="inline-flex items-center gap-1 text-amber-200 hover:text-white font-cinzel font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{t('gallery.resetAngle')}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Curator Column: Card Identity, Per-Card Art Style Switcher, Transmutation History & Lore */}
          <div className="lg:col-span-7 space-y-5">
            {/* Identity Header */}
            <div className="space-y-2 border-b border-amber-900/40 pb-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300/80 font-cinzel">
                <span>{language === 'fr' ? lore.archetypeFr : lore.archetypeEn}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-numbers tabular-nums">
                  {language === 'fr' ? 'Valeur' : 'Rank'}: {currentRank}
                </span>
                {activeCard.isTransmuted && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300">
                      {language === 'fr'
                        ? `Transmutée (orig. ${originalRank})`
                        : `Transmuted (orig. ${originalRank})`}
                    </span>
                  </>
                )}
              </div>

              <h3
                className="text-2xl sm:text-3xl font-decorative font-black tracking-wide leading-tight"
                style={{ color: lore.accentHex }}
              >
                {language === 'fr' ? lore.cardTitleFr : lore.cardTitleEn}
              </h3>

              <p className="text-sm text-amber-200/80 leading-relaxed">
                {language === 'fr'
                  ? 'Pivotez la carte en 3D, personnalisez son style visuel ou consultez son registre complet des transmutations.'
                  : 'Rotate the illuminated plate in 3D, tailor this card’s visual Art Style, or inspect its full transmutation lineage.'}
              </p>
            </div>

            {/* Per-Card Visual Art Style Toggle Panel */}
            <section
              aria-label={t('gallery.perCardStyleTitle')}
              className="rounded-xl border border-amber-900/45 bg-[#110b08]/85 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Paintbrush className="w-4 h-4 text-amber-400 shrink-0" />
                  <h4 className="font-cinzel font-bold text-xs sm:text-sm text-amber-100">
                    {t('gallery.perCardStyleTitle')}
                  </h4>
                </div>
                <div className="flex items-center gap-2.5 text-[11px] font-cinzel text-amber-300/75">
                  <span>
                    {isCardStyleOverridden
                      ? t('gallery.customOverride')
                      : `${t('gallery.deckDefaultActive')} · ${t(deckDefaultMeta.titleKey)}`}
                  </span>
                  {isCardStyleOverridden && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => setCardArtStyleForCard(activeCard.id, null)}
                        className="text-amber-200 hover:text-white underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {t('gallery.resetToDefault')}
                      </button>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setCardArtStyle(resolvedCardStyle)}
                    className="text-amber-300/90 hover:text-amber-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t('gallery.applyToDeck')}
                  </button>
                </div>
              </div>

              <div
                role="radiogroup"
                aria-label={t('gallery.perCardStyleTitle')}
                className="grid grid-cols-2 sm:grid-cols-3 gap-2"
              >
                {availableStyles.map((styleOpt) => {
                  const Icon = STYLE_ICON_MAP[styleOpt.id] || Paintbrush;
                  const isSelected = resolvedCardStyle === styleOpt.id;
                  return (
                    <button
                      key={styleOpt.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      data-card-art-option={styleOpt.id}
                      onClick={() => setCardArtStyleForCard(activeCard.id, styleOpt.id)}
                      style={
                        isSelected
                          ? {
                              borderColor: styleOpt.accentHex,
                              boxShadow: `0 0 14px rgba(${styleOpt.glowRgb}, 0.25)`,
                            }
                          : undefined
                      }
                      className={`px-3 py-2 rounded-lg border text-xs font-cinzel font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[#1c130d] text-amber-50'
                          : 'border-amber-900/45 bg-black/45 text-amber-200/75 hover:border-amber-700 hover:text-amber-100'
                      }`}
                    >
                      <Icon
                        className="w-3.5 h-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{t(styleOpt.titleKey)}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Historical Transmuted Values Ledger */}
            <section
              aria-label={t('gallery.historyTitle')}
              className="rounded-xl border border-amber-900/45 bg-[#110b08]/85 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-900/35 pb-2.5">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-purple-300 shrink-0" />
                  <h4 className="font-cinzel font-bold text-xs sm:text-sm text-amber-100">
                    {t('gallery.historyTitle')}
                  </h4>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-numbers tabular-nums text-amber-300/85">
                  <span>
                    {t('gallery.originalRank')}: {originalRank}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t('gallery.currentRank')}: {currentRank}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      netShift > 0
                        ? 'text-emerald-300'
                        : netShift < 0
                        ? 'text-rose-300'
                        : 'text-amber-300/75'
                    }
                  >
                    {t('gallery.netShift')}: {netShift > 0 ? `+${netShift}` : netShift}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t('gallery.alterations')}: {transmutationTimeline.length}
                  </span>
                </div>
              </div>

              {transmutationTimeline.length === 0 ? (
                <p className="text-xs italic text-amber-300/65">
                  {t('gallery.noHistory')}
                </p>
              ) : (
                <ol className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {transmutationTimeline.map((entry, idx) => {
                    const stepDelta = entry.newValue - entry.previousValue;
                    return (
                      <li
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs py-1.5 border-b border-amber-950/60 last:border-b-0"
                      >
                        <div className="flex flex-wrap items-center gap-2 tabular-nums">
                          <span className="font-cinzel font-bold text-amber-400">
                            #{idx + 1}
                          </span>
                          <span className="font-mono-numbers font-bold text-amber-100">
                            {entry.previousValue} → {entry.newValue}
                          </span>
                          <span
                            className={`font-mono-numbers ${
                              stepDelta > 0
                                ? 'text-emerald-300'
                                : stepDelta < 0
                                ? 'text-rose-300'
                                : 'text-amber-300/75'
                            }`}
                          >
                            ({stepDelta > 0 ? `+${stepDelta}` : stepDelta})
                          </span>
                          {(entry.noteEn || entry.noteFr) && (
                            <>
                              <span aria-hidden="true" className="text-amber-500/40">
                                ·
                              </span>
                              <span className="text-amber-200/85">
                                {language === 'fr' ? entry.noteFr : entry.noteEn}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-amber-300/75 tabular-nums">
                          <span>{t('gallery.roundShort', { round: entry.round })}</span>
                          <span aria-hidden="true">·</span>
                          <span>{entry.actorName}</span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            {/* Interactive Hover-to-Reveal Lore Snippet Plaques */}
            <div className="space-y-3">
              {lore.snippets.map((snippet) => {
                const isRevealed =
                  hoveredSnippetId === snippet.id || pinnedSnippetId === snippet.id;

                return (
                  <div
                    key={snippet.id}
                    tabIndex={0}
                    role="button"
                    aria-expanded={isRevealed}
                    onMouseEnter={() => setHoveredSnippetId(snippet.id)}
                    onMouseLeave={() =>
                      setHoveredSnippetId((curr) => (curr === snippet.id ? null : curr))
                    }
                    onFocus={() => setHoveredSnippetId(snippet.id)}
                    onBlur={() =>
                      setHoveredSnippetId((curr) => (curr === snippet.id ? null : curr))
                    }
                    onClick={() =>
                      setPinnedSnippetId((curr) =>
                        curr === snippet.id ? null : snippet.id
                      )
                    }
                    className={`rounded-xl border p-4 transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isRevealed
                        ? 'bg-[#1a110c]/95 border-amber-500/60 shadow-[0_10px_28px_rgba(0,0,0,0.5)]'
                        : 'bg-[#110b08]/80 border-amber-900/40 hover:border-amber-700/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2.5 min-w-0">
                        <span
                          className="font-cinzel font-bold text-xs shrink-0"
                          style={{ color: lore.primaryHex }}
                        >
                          {snippet.numeral}.
                        </span>
                        <h4 className="font-cinzel font-bold text-sm text-amber-100 truncate">
                          {language === 'fr' ? snippet.titleFr : snippet.titleEn}
                        </h4>
                      </div>
                      <span className="text-[11px] font-cinzel text-amber-400/75 whitespace-nowrap shrink-0">
                        {isRevealed
                          ? language === 'fr'
                            ? 'Révélé'
                            : 'Unveiled'
                          : language === 'fr'
                          ? 'Survoler'
                          : 'Hover'}
                      </span>
                    </div>

                    {!isRevealed ? (
                      <p className="mt-1.5 text-xs text-amber-300/60 italic">
                        {language === 'fr' ? snippet.teaserFr : snippet.teaserEn}
                      </p>
                    ) : (
                      <motion.p
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                        className="mt-2 text-sm text-amber-100/90 leading-relaxed"
                      >
                        {language === 'fr' ? snippet.bodyFr : snippet.bodyEn}
                      </motion.p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Hand Thumbnail Carousel */}
      <footer className="relative z-10 border-t border-amber-900/40 bg-[#0d0806]/90 px-4 sm:px-8 py-3 shrink-0">
        <div className="max-w-5xl mx-auto flex items-center justify-center gap-2.5 sm:gap-3.5 overflow-x-auto py-1">
          {hand.map((card, idx) => {
            const isSelected = card.id === activeCard.id;
            const thumbArtStyle = getCardArtStyle(card.id, card.artStyle);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  setActiveCardId(card.id);
                  setHoveredSnippetId(null);
                  setPinnedSnippetId(null);
                  reset3DAngle(false);
                }}
                className={`relative rounded-xl transition-transform duration-200 shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isSelected
                    ? 'scale-105 ring-2 ring-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.35)]'
                    : 'opacity-65 hover:opacity-100 hover:-translate-y-0.5'
                }`}
                aria-label={`${language === 'fr' ? 'Inspecter carte' : 'Inspect card'} ${idx + 1}`}
              >
                <div className="pointer-events-none">
                  <CardView
                    card={{ ...card, faceUp: true }}
                    size="sm"
                    enableParallax={false}
                    showFullArtOption={false}
                    artStyle={thumbArtStyle}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </footer>
    </motion.div>
  );
};
