import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Flame, RefreshCw, Layers } from 'lucide-react';
import { Card, DiscardHistoryEntry } from '../types/game';
import { getDisciplineMeta } from '../utils/cards';
import { useLanguage } from '../i18n/LanguageContext';
import { useCardArtStyle } from '../contexts/CardArtStyleContext';

interface DiscardPileZoneProps {
  entries: DiscardHistoryEntry[];
  isDimmed?: boolean;
}

interface AshParticle {
  id: string;
  startX: number;
  startY: number;
  midX: number;
  endX: number;
  midY: number;
  endY: number;
  width: number;
  height: number;
  startRotate: number;
  endRotate: number;
  duration: number;
  delay: number;
  peakOpacity: number;
  color: string;
  isEmber: boolean;
}

interface AshBurst {
  id: string;
  kind: DiscardHistoryEntry['kind'];
  particles: AshParticle[];
}

interface CardPose {
  x: number;
  y: number;
  rotateZ: number;
  rotateY: number;
  rotateX: number;
  scale: number;
  zIndex: number;
}

function getStackedPose(idx: number, total: number): CardPose {
  if (total <= 1) {
    return { x: 0, y: 0, rotateZ: -1.5, rotateY: 0, rotateX: 8, scale: 1, zIndex: 10 };
  }
  if (total === 2) {
    return idx === 0
      ? { x: -4, y: 3, rotateZ: -5.5, rotateY: 3, rotateX: 10, scale: 0.96, zIndex: 10 }
      : { x: 3, y: -1, rotateZ: 2.5, rotateY: -2, rotateX: 8, scale: 1, zIndex: 20 };
  }
  // 3-card tight physical stack
  if (idx === 0) {
    return { x: -6, y: 4, rotateZ: -7, rotateY: 5, rotateX: 12, scale: 0.93, zIndex: 10 };
  }
  if (idx === 1) {
    return { x: -1, y: 1.5, rotateZ: -2, rotateY: 2, rotateX: 10, scale: 0.965, zIndex: 20 };
  }
  return { x: 4, y: -1.5, rotateZ: 2.5, rotateY: -2, rotateX: 8, scale: 1, zIndex: 30 };
}

function getFannedPose(idx: number, total: number, reducedMotion: boolean): CardPose {
  if (reducedMotion) {
    if (total <= 1) {
      return { x: 0, y: -6, rotateZ: 0, rotateY: 0, rotateX: 0, scale: 1.05, zIndex: 20 };
    }
    if (total === 2) {
      return idx === 0
        ? { x: -26, y: -6, rotateZ: 0, rotateY: 0, rotateX: 0, scale: 1.03, zIndex: 10 }
        : { x: 26, y: -6, rotateZ: 0, rotateY: 0, rotateX: 0, scale: 1.06, zIndex: 20 };
    }
    const xMap = [-42, 0, 42];
    return {
      x: xMap[idx] ?? 0,
      y: -6,
      rotateZ: 0,
      rotateY: 0,
      rotateX: 0,
      scale: idx === 2 ? 1.06 : 1.03,
      zIndex: (idx + 1) * 10,
    };
  }

  if (total <= 1) {
    return { x: 0, y: -13, rotateZ: 0, rotateY: 0, rotateX: -10, scale: 1.1, zIndex: 20 };
  }
  if (total === 2) {
    return idx === 0
      ? { x: -26, y: -11, rotateZ: -12, rotateY: 15, rotateX: -8, scale: 1.05, zIndex: 10 }
      : { x: 26, y: -13, rotateZ: 12, rotateY: -15, rotateX: -8, scale: 1.09, zIndex: 20 };
  }
  // Smooth 3D fan-out arc for top 3 cards (left: 3rd newest, center: 2nd newest, right: top newest)
  if (idx === 0) {
    return { x: -42, y: -9, rotateZ: -18, rotateY: 20, rotateX: -6, scale: 1.04, zIndex: 10 };
  }
  if (idx === 1) {
    return { x: 0, y: -17, rotateZ: 0, rotateY: 0, rotateX: -11, scale: 1.08, zIndex: 20 };
  }
  return { x: 42, y: -9, rotateZ: 18, rotateY: -20, rotateX: -6, scale: 1.1, zIndex: 30 };
}

function createAshBurst(kind: DiscardHistoryEntry['kind']): AshBurst {
  const burstId = `ash_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const ashPalette = ['#a8a29e', '#78716c', '#57534e', '#d6d3d1', '#44403c'];
  const emberPalette =
    kind === 'burned'
      ? ['#fb7185', '#f97316', '#fbbf24']
      : kind === 'transmuted'
      ? ['#c084fc', '#e879f9', '#fbbf24']
      : ['#d97706', '#a8a29e', '#f59e0b'];

  const count = kind === 'burned' ? 16 : 13;
  const particles: AshParticle[] = Array.from({ length: count }, (_, idx) => {
    const isEmber = idx < (kind === 'burned' ? 5 : 3);
    const startX = 22 + Math.random() * 56;
    const startY = 30 + Math.random() * 44;
    const swaySign = Math.random() < 0.5 ? -1 : 1;
    const midX = swaySign * (4 + Math.random() * 12);
    const endX = midX + (Math.random() - 0.45) * 20;
    const lift = 28 + Math.random() * 34;
    const midY = -(lift * (0.42 + Math.random() * 0.16));
    const endY = -lift;
    const width = isEmber ? 2 + Math.random() * 2 : 2.5 + Math.random() * 3.4;
    const height = isEmber ? width : 1.4 + Math.random() * 2.1;
    const startRotate = Math.random() * 180 - 90;
    const endRotate = startRotate + (Math.random() < 0.5 ? -1 : 1) * (50 + Math.random() * 110);
    const colorPool = isEmber ? emberPalette : ashPalette;

    return {
      id: `${burstId}_p${idx}`,
      startX,
      startY,
      midX,
      endX,
      midY,
      endY,
      width,
      height,
      startRotate,
      endRotate,
      duration: 1.05 + Math.random() * 0.72,
      delay: Math.random() * 0.24,
      peakOpacity: isEmber ? 0.82 : 0.48 + Math.random() * 0.28,
      color: colorPool[idx % colorPool.length],
      isEmber,
    };
  });

  return { id: burstId, kind, particles };
}

function formatCardName(card: Card, language: 'en' | 'fr'): string {
  if (card.isEvent) {
    return language === 'fr'
      ? card.eventTitleFr || card.eventTitle || 'Événement'
      : card.eventTitle || 'Arcane Event';
  }
  if (card.isJoker) {
    if (card.jokerVariant === 'questing_beast') {
      return language === 'fr' ? 'Bête Quêtante' : 'Questing Beast';
    }
    if (card.jokerVariant === 'ember_umber_scale' || card.jokerType === 'S') {
      return language === 'fr' ? "Balance d'Ember" : "Ember's Scale";
    }
    if (card.jokerType === 'W') {
      return language === 'fr' ? 'La Dame Blanche' : 'The White Lady';
    }
    return language === 'fr' ? 'Papillon du Chaos' : "Beast's Moth";
  }
  if (card.isSurgedPokerRule) {
    return language === 'fr' ? 'Règles du Poker' : 'Rules of Poker';
  }
  const disc = getDisciplineMeta(card.discipline);
  return `${disc.name} ${card.value}`;
}

function getCardMiniBadge(card: Card): string {
  if (card.isEvent) return '⚡';
  if (card.isJoker) {
    if (card.jokerVariant === 'questing_beast') return 'QB';
    if (card.jokerVariant === 'ember_umber_scale' || card.jokerType === 'S') return 'S';
    return card.jokerType === 'W' ? 'W' : 'L';
  }
  if (card.isSurgedPokerRule) return '-5';
  return String(card.value);
}

export const DiscardPileZone: React.FC<DiscardPileZoneProps> = ({
  entries,
  isDimmed = false,
}) => {
  const { t, language } = useLanguage();
  const { getCardArtStyle } = useCardArtStyle();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [hoveredEntryId, setHoveredEntryId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'arcane'>('all');
  const [ashBursts, setAshBursts] = useState<AshBurst[]>([]);
  const prevEntryCountRef = useRef<number>(entries.length);
  const prevLastEntryIdRef = useRef<string | null>(
    entries.length > 0 ? entries[entries.length - 1].id : null
  );
  const ashTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      ashTimersRef.current.forEach((id) => window.clearTimeout(id));
      ashTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    const latestEntry = entries.length > 0 ? entries[entries.length - 1] : null;
    const prevCount = prevEntryCountRef.current;
    const prevLastId = prevLastEntryIdRef.current;

    if (entries.length === 0) {
      ashTimersRef.current.forEach((id) => window.clearTimeout(id));
      ashTimersRef.current = [];
      setAshBursts([]);
    } else if (
      latestEntry &&
      (entries.length > prevCount || (latestEntry.id !== prevLastId && entries.length >= prevCount))
    ) {
      const burst = createAshBurst(latestEntry.kind);
      setAshBursts((prev) => [...prev.slice(-1), burst]);

      const clearTimer = window.setTimeout(
        () => {
          setAshBursts((prev) => prev.filter((b) => b.id !== burst.id));
        },
        prefersReducedMotion ? 550 : 2050
      );
      ashTimersRef.current.push(clearTimer);
    }

    prevEntryCountRef.current = entries.length;
    prevLastEntryIdRef.current = latestEntry ? latestEntry.id : null;
  }, [entries, prefersReducedMotion]);

  const topThree = useMemo(() => entries.slice(-3), [entries]);
  const hasDeeperStack = entries.length > 3;
  const burnedOrTransmutedCount = useMemo(
    () => entries.filter((e) => e.kind === 'burned' || e.kind === 'transmuted').length,
    [entries]
  );

  const historyList = useMemo(() => {
    const filtered =
      filterMode === 'arcane'
        ? entries.filter((e) => e.kind === 'burned' || e.kind === 'transmuted')
        : entries;
    return [...filtered].reverse();
  }, [entries, filterMode]);

  const activeHoveredEntry = useMemo(
    () =>
      hoveredEntryId
        ? entries.find((e) => e.id === hoveredEntryId) || null
        : topThree[topThree.length - 1] || null,
    [entries, hoveredEntryId, topThree]
  );

  const showPopover = isHovered && entries.length > 0;
  const isFannedOut = isHovered && topThree.length > 0;

  return (
    <div
      data-discard-pile="true"
      data-discard-fanned={isFannedOut ? 'true' : 'false'}
      className={`relative flex flex-col items-center gap-1 transition-all duration-700 ${
        showPopover ? 'z-50' : 'z-10'
      } ${
        isDimmed ? 'opacity-20 scale-95 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoveredEntryId(null);
      }}
      onFocus={() => setIsHovered(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsHovered(false);
          setHoveredEntryId(null);
        }
      }}
    >
      {/* Stacked Top-3 Discard Pile with Smooth 3D Fan-Out Hover Preview */}
      <div
        role="button"
        tabIndex={0}
        aria-label={t('table.discardPile', { count: entries.length })}
        aria-expanded={showPopover}
        onClick={() => {
          if (entries.length > 0) setIsHovered((prev) => !prev);
        }}
        className={`relative w-24 sm:w-28 md:w-32 h-20 sm:h-22 md:h-26 rounded-xl border border-amber-900/50 bg-black/35 backdrop-blur-sm shadow-xl flex items-center justify-center px-1.5 cursor-pointer transition-colors overflow-visible ${
          showPopover
            ? 'border-amber-400/75 bg-black/55 ring-1 ring-amber-400/40'
            : 'hover:border-amber-600/65'
        }`}
      >
        {topThree.length === 0 ? (
          <div className="w-14 h-16 sm:w-16 sm:h-18 rounded-lg border-2 border-dashed border-amber-900/40 flex flex-col items-center justify-center gap-0.5 text-center pointer-events-none">
            <Flame className="w-3.5 h-3.5 text-amber-700/60" />
            <span className="text-[8px] sm:text-[9px] font-cinzel text-amber-600/80 leading-tight px-1">
              {t('table.discardPile.empty')}
            </span>
          </div>
        ) : (
          <div
            style={{ perspective: '760px', transformStyle: 'preserve-3d' }}
            className="relative w-11 h-16 sm:w-12 sm:h-[68px] md:w-[54px] md:h-[76px] flex items-center justify-center overflow-visible"
          >
            {/* Subtle recessed physical thickness edges when more than 3 cards lie beneath */}
            {hasDeeperStack && (
              <>
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-lg border border-amber-950/80 bg-[#0d0806] shadow-md transition-all duration-300 pointer-events-none ${
                    isFannedOut ? 'opacity-45 translate-y-2 scale-[0.88]' : 'opacity-80 translate-y-1.5 -translate-x-1 scale-[0.9]'
                  }`}
                />
                {entries.length > 5 && (
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 rounded-lg border border-amber-950/70 bg-[#090605] transition-all duration-300 pointer-events-none ${
                      isFannedOut ? 'opacity-30 translate-y-2.5 scale-[0.84]' : 'opacity-65 translate-y-2.5 -translate-x-1.5 scale-[0.86]'
                    }`}
                  />
                )}
              </>
            )}

            <AnimatePresence initial={false}>
              {topThree.map((entry, idx) => {
                const disc = getDisciplineMeta(entry.card.discipline);
                const isCardHovered = isFannedOut && hoveredEntryId === entry.id;
                const isOtherCardFocused =
                  isFannedOut && hoveredEntryId !== null && hoveredEntryId !== entry.id;
                const isBurned = entry.kind === 'burned';
                const isTransmuted = entry.kind === 'transmuted';
                const entryArtStyle = getCardArtStyle(entry.card.id, entry.card.artStyle);

                const basePose = isFannedOut
                  ? getFannedPose(idx, topThree.length, prefersReducedMotion)
                  : getStackedPose(idx, topThree.length);

                const targetX = basePose.x;
                const targetY = isCardHovered ? basePose.y - 8 : basePose.y;
                const targetRotateZ = isCardHovered
                  ? basePose.rotateZ * 0.22
                  : basePose.rotateZ;
                const targetRotateY = isCardHovered ? 0 : basePose.rotateY;
                const targetRotateX = isCardHovered ? -2 : basePose.rotateX;
                const targetScale = isCardHovered ? basePose.scale + 0.09 : basePose.scale;
                const targetZIndex = isCardHovered ? 45 : basePose.zIndex;

                return (
                  <motion.div
                    key={entry.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.78, y: -14, rotateX: 22 }
                    }
                    animate={{
                      opacity: isOtherCardFocused ? 0.84 : 1,
                      x: targetX,
                      y: targetY,
                      rotateZ: targetRotateZ,
                      rotateY: targetRotateY,
                      rotateX: targetRotateX,
                      scale: targetScale,
                      zIndex: targetZIndex,
                    }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.72, y: 8 }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.08 }
                        : {
                            type: 'spring',
                            stiffness: 290,
                            damping: 23,
                            mass: 0.82,
                            delay: isFannedOut && !isCardHovered ? idx * 0.025 : 0,
                          }
                    }
                    onMouseEnter={() => setHoveredEntryId(entry.id)}
                    onMouseLeave={() =>
                      setHoveredEntryId((curr) => (curr === entry.id ? null : curr))
                    }
                    style={{
                      transformOrigin: '50% 88%',
                      transformStyle: 'preserve-3d',
                      boxShadow: isCardHovered
                        ? `0 16px 26px rgba(0, 0, 0, 0.82), 0 0 14px ${disc.color}44`
                        : isFannedOut
                        ? '0 10px 18px rgba(0, 0, 0, 0.72)'
                        : '0 4px 10px rgba(0, 0, 0, 0.65)',
                    }}
                    data-art-style={entryArtStyle}
                    data-discard-slot={idx}
                    className={`absolute inset-0 rounded-lg p-1 flex flex-col justify-between select-none border will-change-transform ${
                      isBurned
                        ? 'bg-gradient-to-b from-[#2b0f12] via-[#17090b] to-[#120707] border-rose-500/80'
                        : isTransmuted
                        ? 'bg-gradient-to-b from-[#231531] via-[#140d1d] to-[#191109] border-purple-400/85'
                        : entryArtStyle === 'ancient_enochian'
                        ? 'bg-gradient-to-b from-[#0b142a] via-[#070b18] to-[#1a1308] border-amber-300/75'
                        : entryArtStyle === 'filorian_mythic'
                        ? 'bg-gradient-to-b from-[#142d22] via-[#0e1f18] to-[#1e1a0d] border-emerald-300/65'
                        : entryArtStyle === 'beasts_grimoire'
                        ? 'bg-gradient-to-b from-[#1d0713] via-[#0c0409] to-[#1a050c] border-rose-400/70'
                        : entryArtStyle === 'minimalist_runic'
                        ? 'bg-[#07090d] border-sky-400/60'
                        : entryArtStyle === 'christmas_holiday'
                        ? 'bg-gradient-to-b from-[#440c16] via-[#180c10] to-[#08291d] border-amber-300/75'
                        : 'bg-gradient-to-b from-[#221913] via-[#140f0c] to-[#0d0907] border-amber-700/75'
                    } ${isCardHovered ? 'ring-1 ring-amber-300/80' : ''}`}
                  >
                    {/* Specular 3D tilt sheen visible as cards fan outward */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 rounded-lg transition-opacity duration-300 ${
                        isFannedOut ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{
                        background:
                          idx === 0
                            ? 'linear-gradient(125deg, rgba(255,248,220,0.16) 0%, transparent 52%)'
                            : idx === topThree.length - 1
                            ? 'linear-gradient(235deg, rgba(255,248,220,0.18) 0%, transparent 54%)'
                            : 'linear-gradient(180deg, rgba(255,248,220,0.16) 0%, transparent 48%)',
                      }}
                    />

                    <div className="relative flex items-center justify-between leading-none">
                      <span className="text-[10px] font-cinzel font-black text-amber-100 tabular-nums">
                        {getCardMiniBadge(entry.card)}
                      </span>
                      {isBurned ? (
                        <Flame className="w-2.5 h-2.5 text-rose-400 shrink-0" />
                      ) : isTransmuted ? (
                        <RefreshCw className="w-2.5 h-2.5 text-purple-300 shrink-0" />
                      ) : (
                        <Layers className="w-2.5 h-2.5 text-amber-400/70 shrink-0" />
                      )}
                    </div>

                    <div className="relative my-auto text-center leading-none">
                      <span
                        className="text-sm sm:text-base drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]"
                        aria-hidden="true"
                      >
                        {disc.symbol}
                      </span>
                    </div>

                    <div
                      className="relative text-[7px] sm:text-[8px] font-mono-numbers text-center truncate leading-none border-t border-white/10 pt-0.5"
                      style={{ color: disc.color }}
                    >
                      {isTransmuted && typeof entry.previousValue === 'number'
                        ? `${entry.previousValue}→${entry.newValue ?? entry.card.value}`
                        : `R${entry.round}`}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Fading Ash Particle & Smolder Puff Layer triggered whenever a card is added */}
        <div
          aria-hidden="true"
          data-ash-bursts={ashBursts.length}
          className="pointer-events-none absolute inset-0 overflow-visible z-40"
        >
          <AnimatePresence>
            {ashBursts.map((burst) => {
              const wispColor =
                burst.kind === 'burned'
                  ? 'rgba(244, 63, 94, 0.28)'
                  : burst.kind === 'transmuted'
                  ? 'rgba(192, 132, 252, 0.24)'
                  : 'rgba(168, 162, 158, 0.24)';

              return (
                <div key={burst.id} className="absolute inset-0 overflow-visible">
                  {/* Soft rising ash-smoke wisp */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.72, y: 4 }}
                    animate={
                      prefersReducedMotion
                        ? { opacity: [0, 0.26, 0], scale: 1, y: 0 }
                        : { opacity: [0, 0.44, 0.16, 0], scale: [0.72, 1.15, 1.38], y: [4, -10, -24] }
                    }
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.45 : 1.15,
                      ease: 'easeOut',
                    }}
                    style={{
                      background: `radial-gradient(ellipse at 50% 60%, ${wispColor} 0%, rgba(41, 37, 36, 0.22) 48%, transparent 78%)`,
                    }}
                    className="absolute -inset-2 rounded-full will-change-transform"
                  />

                  {/* Drifting & fading ash flakes + dying cinders */}
                  {!prefersReducedMotion &&
                    burst.particles.map((p) => (
                      <motion.span
                        key={p.id}
                        initial={{
                          opacity: 0,
                          x: 0,
                          y: 0,
                          scale: 0.55,
                          rotate: p.startRotate,
                        }}
                        animate={{
                          opacity: [0, p.peakOpacity, p.peakOpacity * 0.55, 0],
                          x: [0, p.midX, p.endX],
                          y: [0, p.midY, p.endY],
                          scale: [0.55, 1, 0.78, 0.3],
                          rotate: [p.startRotate, p.endRotate],
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: p.duration,
                          delay: p.delay,
                          ease: 'easeOut',
                        }}
                        style={{
                          left: `${p.startX}%`,
                          top: `${p.startY}%`,
                          width: `${p.width}px`,
                          height: `${p.height}px`,
                          backgroundColor: p.color,
                          borderRadius: p.isEmber ? '9999px' : '42% 58% 65% 35% / 55% 40% 60% 45%',
                          boxShadow: p.isEmber ? `0 0 6px ${p.color}` : undefined,
                        }}
                        className="absolute block will-change-transform"
                      />
                    ))}
                </div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Label underneath discard pile */}
      <span className="text-[9px] uppercase tracking-wider font-cinzel text-amber-300/75 whitespace-nowrap">
        {t('table.discardPile', { count: entries.length })}
      </span>

      {entries.length > 0 && (
        <span className="text-[8px] font-cinzel text-amber-300/60 tracking-wide whitespace-nowrap">
          {language === 'fr' ? 'Survoler · Aperçu 3D' : 'Hover · Fan Preview'}
        </span>
      )}

      {/* Hover Popover History of Burned / Transmuted / Discarded Cards (with hover-bridge padding above fanned cards) */}
      <AnimatePresence>
        {showPopover && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label={t('table.discardHistory.title')}
            className="absolute bottom-full right-0 sm:left-1/2 sm:-translate-x-1/2 pb-7 z-50"
          >
            <div className="w-72 sm:w-80 rounded-xl bg-[#120b09]/98 border border-amber-500/55 shadow-2xl p-3 text-left backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-900/50">
              <div>
                <h4 className="text-xs font-cinzel font-bold text-amber-100 leading-tight">
                  {t('table.discardHistory.title')}
                </h4>
                <p className="text-[10px] text-amber-300/70 mt-0.5">
                  {entries.length} {language === 'fr' ? 'cartes' : 'cards'}
                  <span aria-hidden="true"> · </span>
                  {burnedOrTransmutedCount}{' '}
                  {language === 'fr' ? 'brûlées / transmutées' : 'burned / transmuted'}
                </p>
              </div>
            </div>

            {/* Interactive Filter Tabs */}
            <div className="flex items-center gap-1 p-1 my-2 rounded-lg bg-black/55 border border-amber-900/40">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`flex-1 px-2 py-1 rounded-md text-[10px] font-cinzel font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-amber-600/35 text-amber-100 border border-amber-400/60'
                    : 'text-amber-300/70 hover:text-amber-100 border border-transparent'
                }`}
              >
                {t('table.discardHistory.filterAll', { count: entries.length })}
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('arcane')}
                className={`flex-1 px-2 py-1 rounded-md text-[10px] font-cinzel font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  filterMode === 'arcane'
                    ? 'bg-purple-600/35 text-purple-100 border border-purple-400/60'
                    : 'text-amber-300/70 hover:text-amber-100 border border-transparent'
                }`}
              >
                {t('table.discardHistory.filterBurnedTransmuted', {
                  count: burnedOrTransmutedCount,
                })}
              </button>
            </div>

            {/* Hovered Card Spotlight */}
            {activeHoveredEntry && (
              <div className="mb-2 px-2.5 py-1.5 rounded-lg bg-black/50 border border-amber-800/45 text-[11px] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm shrink-0" aria-hidden="true">
                    {getDisciplineMeta(activeHoveredEntry.card.discipline).symbol}
                  </span>
                  <div className="min-w-0">
                    <div className="font-cinzel font-bold text-amber-100 truncate">
                      {formatCardName(activeHoveredEntry.card, language)}
                    </div>
                    <div className="text-[10px] text-amber-300/75 truncate">
                      {activeHoveredEntry.kind === 'transmuted' &&
                      typeof activeHoveredEntry.previousValue === 'number'
                        ? `${t('table.discardHistory.transmuted')}: ${activeHoveredEntry.previousValue} → ${activeHoveredEntry.newValue ?? activeHoveredEntry.card.value}`
                        : activeHoveredEntry.kind === 'burned'
                        ? t('table.discardHistory.burned')
                        : t('table.discardHistory.discarded')}
                      <span aria-hidden="true"> · </span>
                      R{activeHoveredEntry.round}
                      <span aria-hidden="true"> · </span>
                      {activeHoveredEntry.actorName}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Chronological History List */}
            {historyList.length === 0 ? (
              <p className="text-[11px] text-amber-300/70 py-3 text-center">
                {t('table.discardHistory.empty')}
              </p>
            ) : (
              <ul className="max-h-44 overflow-y-auto space-y-1 pr-1">
                {historyList.map((entry) => {
                  const disc = getDisciplineMeta(entry.card.discipline);
                  const isFocused = hoveredEntryId === entry.id;
                  const fateLabel =
                    entry.kind === 'transmuted'
                      ? typeof entry.previousValue === 'number'
                        ? `${t('table.discardHistory.transmuted')} ${entry.previousValue}→${entry.newValue ?? entry.card.value}`
                        : t('table.discardHistory.transmuted')
                      : entry.kind === 'burned'
                      ? t('table.discardHistory.burned')
                      : t('table.discardHistory.discarded');

                  return (
                    <li
                      key={entry.id}
                      onMouseEnter={() => setHoveredEntryId(entry.id)}
                      className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-[11px] transition-colors ${
                        isFocused
                          ? 'bg-amber-900/40 border border-amber-400/50'
                          : 'bg-black/35 border border-amber-950/60 hover:bg-black/55'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        {entry.kind === 'burned' ? (
                          <Flame className="w-3 h-3 text-rose-400 shrink-0" />
                        ) : entry.kind === 'transmuted' ? (
                          <RefreshCw className="w-3 h-3 text-purple-300 shrink-0" />
                        ) : (
                          <Layers className="w-3 h-3 text-amber-400/75 shrink-0" />
                        )}
                        <span className="text-xs shrink-0" aria-hidden="true">
                          {disc.symbol}
                        </span>
                        <span className="font-cinzel font-semibold text-amber-100 truncate">
                          {formatCardName(entry.card, language)}
                        </span>
                      </div>

                      <div className="text-[10px] font-mono-numbers shrink-0 text-right">
                        <span
                          className={
                            entry.kind === 'burned'
                              ? 'text-rose-300 font-semibold'
                              : entry.kind === 'transmuted'
                              ? 'text-purple-300 font-semibold'
                              : 'text-amber-300/80'
                          }
                        >
                          {fateLabel}
                        </span>
                        <span className="text-amber-500/60">
                          {' '}
                          · R{entry.round} · {entry.actorName}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
