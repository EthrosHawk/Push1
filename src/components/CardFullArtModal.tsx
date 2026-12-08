import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles, X, ZoomIn, ZoomOut } from 'lucide-react';
import { Card, CardArtStyle } from '../types/game';
import { getDisciplineMeta } from '../utils/cards';
import { getCardRunicLore } from '../utils/runicLore';
import { RunicCardArtCanvas } from './RunicCardArtCanvas';
import { useLanguage } from '../i18n/LanguageContext';

interface CardFullArtModalProps {
  card: Card;
  artStyle?: CardArtStyle;
  onClose: () => void;
}

export const CardFullArtModal: React.FC<CardFullArtModalProps> = ({ card, artStyle, onClose }) => {
  const { language, t } = useLanguage();
  const [isArtHovered, setIsArtHovered] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [hoverCoords, setHoverCoords] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.45 });

  const lore = useMemo(() => getCardRunicLore(card), [card]);
  const disciplineMeta = getDisciplineMeta(card.discipline);
  const localizedDiscipline =
    t(`discipline.${card.discipline}` as Parameters<typeof t>[0]) || disciplineMeta.name;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onClose();
      } else if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        e.stopPropagation();
        setIsZoomed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  if (typeof document === 'undefined') return null;

  const handleArtPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setHoverCoords({ x: nx, y: ny });
  };

  const panX = isZoomed ? (0.5 - hoverCoords.x) * 30 : 0;
  const panY = isZoomed ? (0.5 - hoverCoords.y) * 30 : 0;

  const shortLoreText =
    language === 'fr'
      ? lore.snippets[0]?.bodyFr || lore.artCaptionFr
      : lore.snippets[0]?.bodyEn || lore.artCaptionEn;

  const rankDisplay = card.isSurgedPokerRule
    ? '-5'
    : card.isJoker
    ? card.jokerType || 'J'
    : card.isEvent
    ? '0'
    : String(card.value);

  return createPortal(
    <div
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-label={language === 'fr' ? lore.cardTitleFr : lore.cardTitleEn}
      className="fixed inset-0 z-[90] h-[100dvh] bg-black/88 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-6 overflow-hidden"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[calc(100dvh-1.25rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col rounded-2xl border border-amber-700/60 bg-[#0d0806]/98 shadow-[0_28px_80px_rgba(0,0,0,0.95)] overflow-hidden text-amber-100"
        style={{
          boxShadow: `0 28px 80px rgba(0, 0, 0, 0.96), 0 0 42px rgba(${lore.glowRgb}, 0.22)`,
        }}
      >
        {/* Subtle discipline radial glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse 65% 55% at 28% 50%, rgba(${lore.glowRgb}, 0.14) 0%, transparent 72%)`,
          }}
        />

        {/* Pinned Top Bar */}
        <div className="relative z-10 shrink-0 flex items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-6 py-2.5 sm:py-3 border-b border-amber-900/45 bg-black/55">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 shrink-0" style={{ color: lore.primaryHex }} />
            <span className="text-xs sm:text-sm font-cinzel font-bold text-amber-200 truncate">
              {language === 'fr' ? 'Illustration Haute Résolution' : 'High-Resolution Card Art'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsZoomed((prev) => !prev)}
              className={`px-2 sm:px-2.5 py-1.5 rounded-lg border text-xs font-cinzel font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                isZoomed
                  ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                  : 'bg-black/60 border-amber-900/60 text-amber-300 hover:text-amber-100 hover:border-amber-700'
              }`}
              title={language === 'fr' ? 'Basculer le zoom (Z)' : 'Toggle 1.5× Zoom (Z)'}
            >
              {isZoomed ? (
                <ZoomOut className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <ZoomIn className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{isZoomed ? (language === 'fr' ? 'Réinitialiser' : 'Reset') : '1.5×'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={language === 'fr' ? 'Fermer' : 'Close'}
              className="px-2.5 py-1.5 rounded-lg bg-amber-950/75 border border-amber-600/70 text-amber-100 hover:text-white hover:border-amber-400 hover:bg-amber-900/80 text-xs font-cinzel font-semibold flex items-center gap-1 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <X className="w-4 h-4 shrink-0" />
              <span>{language === 'fr' ? 'Fermer' : 'Close'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content Grid: High-Res Art + Lore */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 p-3.5 sm:p-6 items-center">
          {/* Artwork Plate */}
          <div className="md:col-span-6 flex justify-center">
            <div
              onMouseEnter={() => setIsArtHovered(true)}
              onMouseLeave={() => {
                setIsArtHovered(false);
                setHoverCoords({ x: 0.5, y: 0.45 });
              }}
              onMouseMove={handleArtPointerMove}
              onClick={() => setIsZoomed((prev) => !prev)}
              className="relative w-full max-w-[235px] sm:max-w-[300px] md:max-w-[340px] aspect-[3/4] rounded-xl overflow-hidden border bg-[#080504] shadow-[0_18px_48px_rgba(0,0,0,0.9)] cursor-zoom-in"
              style={{
                borderColor: isArtHovered ? lore.primaryHex : 'rgba(180, 120, 45, 0.5)',
                boxShadow: isArtHovered
                  ? `0 20px 52px rgba(0,0,0,0.95), 0 0 30px rgba(${lore.glowRgb}, 0.28)`
                  : undefined,
              }}
            >
              <div
                className="w-full h-full transition-transform duration-200 ease-out will-change-transform"
                style={{
                  transform: isZoomed
                    ? `scale(1.5) translate(${panX}%, ${panY}%)`
                    : isArtHovered
                    ? 'scale(1.02)'
                    : 'scale(1)',
                }}
              >
                <RunicCardArtCanvas
                  card={card}
                  lore={lore}
                  isHovered={isArtHovered}
                  hoverCoords={hoverCoords}
                  artStyle={artStyle}
                />
              </div>
            </div>
          </div>

          {/* Lore Column */}
          <div className="md:col-span-6 space-y-3 sm:space-y-4">
            <div className="space-y-1.5 border-b border-amber-900/45 pb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-cinzel text-amber-300/80">
                <span style={{ color: lore.primaryHex }}>
                  {disciplineMeta.symbol} {localizedDiscipline}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-numbers tabular-nums">
                  {language === 'fr' ? 'Rang' : 'Rank'}: {rankDisplay}
                </span>
                {card.isTransmuted && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300">
                      {language === 'fr' ? 'Transmutée' : 'Transmuted'}
                    </span>
                  </>
                )}
              </div>

              <h3
                className="text-lg sm:text-2xl font-decorative font-black tracking-wide leading-tight"
                style={{ color: lore.accentHex }}
              >
                {language === 'fr' ? lore.cardTitleFr : lore.cardTitleEn}
              </h3>

              <p className="text-[11px] font-cinzel tracking-widest text-amber-400/80">
                {lore.latinMotto}
              </p>
            </div>

            <blockquote className="text-xs sm:text-sm font-serif italic text-amber-100/95 leading-snug border-l-2 border-amber-500/60 pl-3">
              {language === 'fr' ? lore.epigraphFr : lore.epigraphEn}
            </blockquote>

            <div className="rounded-xl border border-amber-900/45 bg-black/45 p-3 sm:p-3.5 space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-2 text-xs font-cinzel font-bold text-amber-300 uppercase tracking-wider">
                <BookOpen className="w-3.5 h-3.5 shrink-0" style={{ color: lore.primaryHex }} />
                <span>{language === 'fr' ? 'Archive de Brakebills' : 'Brakebills Lore'}</span>
              </div>
              <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">{shortLoreText}</p>
              <p className="text-[11px] sm:text-xs text-amber-300/75 leading-relaxed">
                {language === 'fr' ? lore.artCaptionFr : lore.artCaptionEn}
              </p>
            </div>
          </div>
        </div>

        {/* Pinned Bottom Bar so Back to Game is always immediately reachable */}
        <div className="relative z-10 shrink-0 flex items-center justify-between gap-3 px-3.5 sm:px-6 py-2.5 border-t border-amber-900/45 bg-black/65">
          <span className="text-[10px] sm:text-xs font-cinzel text-amber-300/70 truncate">
            {language === 'fr'
              ? 'Appuyez sur Échap ou cliquez ci-contre pour revenir'
              : 'Press Esc or click to return to the duel'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black text-xs font-cinzel font-bold transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            {language === 'fr' ? 'Retour au Duel' : 'Back to Game'}
          </button>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};
