import React from 'react';
import { CardBackId, OriginalCard, OriginalDeckId } from '../types/game';
import { getSuitSymbol } from '../utils/originalMode';
import { Crown, Sparkles, ArrowUpDown, Shield } from 'lucide-react';

interface OriginalPlayingCardProps {
  card?: OriginalCard | null;
  faceUp?: boolean;
  cardBackTheme?: CardBackId;
  deckStyle?: OriginalDeckId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isInvertedChaos?: boolean;
  isSelected?: boolean;
  highlight?: 'win' | 'loss' | 'war' | 'lock' | 'none';
  badgeText?: string;
  arcaneHoverGlow?: boolean;
  ambientMagicRatio?: number;
  onClick?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<OriginalPlayingCardProps['size']>, string> = {
  xs: 'w-12 h-[68px] text-[10px]',
  sm: 'w-16 h-[92px] sm:w-[74px] sm:h-[106px] text-xs',
  md: 'w-20 h-[116px] sm:w-24 sm:h-[138px] text-sm',
  lg: 'w-24 h-[140px] sm:w-28 sm:h-[162px] text-base',
};

function getBackGradientClass(theme: CardBackId): {
  bg: string;
  border: string;
  sigil: string;
  accent: string;
} {
  switch (theme) {
    case 'beasts_void':
      return {
        bg: 'from-[#1b0824] via-[#0c0412] to-[#240a29]',
        border: 'border-purple-400/75',
        sigil: '🦋',
        accent: 'text-purple-200',
      };
    case 'white_lady':
      return {
        bg: 'from-[#1e2f28] via-[#0f1d17] to-[#282b18]',
        border: 'border-emerald-200/80',
        sigil: '✨',
        accent: 'text-emerald-100',
      };
    case 'fillory':
      return {
        bg: 'from-[#133223] via-[#0a1d14] to-[#25210e]',
        border: 'border-emerald-400/75',
        sigil: '🦌',
        accent: 'text-emerald-200',
      };
    case 'library':
      return {
        bg: 'from-[#281b10] via-[#160f09] to-[#302010]',
        border: 'border-yellow-500/75',
        sigil: '📖',
        accent: 'text-yellow-200',
      };
    case 'jane_chatwin':
      return {
        bg: 'from-[#261a0a] via-[#13111c] to-[#2d1e0c]',
        border: 'border-amber-400/80',
        sigil: '⏱',
        accent: 'text-amber-200',
      };
    case 'glowing_brakebills':
      return {
        bg: 'from-[#362008] via-[#1c1004] to-[#42270a]',
        border: 'border-amber-300/90',
        sigil: '☀',
        accent: 'text-amber-100',
      };
    case 'niffin':
      return {
        bg: 'from-[#091d32] via-[#06111e] to-[#0f2942]',
        border: 'border-sky-300/80',
        sigil: '✦',
        accent: 'text-sky-200',
      };
    case 'solstice_hearth':
      return {
        bg: 'from-[#2e0c14] via-[#131f17] to-[#29170b]',
        border: 'border-amber-300/80',
        sigil: '❄',
        accent: 'text-amber-200',
      };
    case 'greek_gods':
      return {
        bg: 'from-[#241b0b] via-[#120d05] to-[#291910]',
        border: 'border-yellow-200/85',
        sigil: '⚡',
        accent: 'text-yellow-100',
      };
    case 'ember_umber':
      return {
        bg: 'from-[#1d1428] via-[#111524] to-[#2b1710]',
        border: 'border-indigo-300/75',
        sigil: '⚖',
        accent: 'text-amber-200',
      };
    default:
      return {
        bg: 'from-[#23140b] via-[#120905] to-[#29160a]',
        border: 'border-amber-500/75',
        sigil: '🗝',
        accent: 'text-amber-200',
      };
  }
}

function getDeckFaceTheme(deckStyle: OriginalDeckId, isRed: boolean): {
  surface: string;
  normalBorder: string;
  filigree: string;
  suitColor: string;
  courtIconColor: string;
  isDarkDeck: boolean;
  hasFlairShimmer?: boolean;
} {
  switch (deckStyle) {
    case 'fillory_crown':
      return {
        surface: 'from-[#eff7ef] via-[#e4efe3] to-[#d4e3cf]',
        normalBorder: 'border-emerald-700/85',
        filigree: 'border-emerald-800/30',
        suitColor: isRed ? 'text-rose-700' : 'text-emerald-950',
        courtIconColor: 'text-amber-600',
        isDarkDeck: false,
      };
    case 'obsidian_hedge':
      return {
        surface: 'from-[#1a1624] via-[#12101a] to-[#0b0a12]',
        normalBorder: 'border-purple-400/75',
        filigree: 'border-purple-300/25',
        suitColor: isRed ? 'text-rose-400' : 'text-amber-100',
        courtIconColor: 'text-cyan-300',
        isDarkDeck: true,
      };
    case 'niffin_prism':
      return {
        surface: 'from-[#09182e] via-[#061121] to-[#0f2644]',
        normalBorder: 'border-sky-300/85',
        filigree: 'border-cyan-300/30',
        suitColor: isRed ? 'text-rose-300' : 'text-sky-100',
        courtIconColor: 'text-cyan-200',
        isDarkDeck: true,
        hasFlairShimmer: true,
      };
    case 'solstice_velvet':
      return {
        surface: 'from-[#fff7f5] via-[#fae7e2] to-[#f1d1ca]',
        normalBorder: 'border-rose-700/85',
        filigree: 'border-amber-600/35',
        suitColor: isRed ? 'text-rose-700' : 'text-emerald-950',
        courtIconColor: 'text-amber-600',
        isDarkDeck: false,
        hasFlairShimmer: true,
      };
    case 'order_ledger':
      return {
        surface: 'from-[#f8f2e0] via-[#efe5c9] to-[#e2d3ad]',
        normalBorder: 'border-stone-700/90',
        filigree: 'border-stone-800/35',
        suitColor: isRed ? 'text-red-800' : 'text-stone-900',
        courtIconColor: 'text-amber-700',
        isDarkDeck: false,
      };
    case 'clockwork_brass':
      return {
        surface: 'from-[#faf0d9] via-[#f2e0ba] to-[#e4caa0]',
        normalBorder: 'border-amber-700/90',
        filigree: 'border-amber-900/30',
        suitColor: isRed ? 'text-rose-700' : 'text-slate-900',
        courtIconColor: 'text-amber-700',
        isDarkDeck: false,
      };
    case 'olympian_marble':
      return {
        surface: 'from-[#fdfcf8] via-[#f3efe5] to-[#e7dfcf]',
        normalBorder: 'border-yellow-600/85',
        filigree: 'border-yellow-700/35',
        suitColor: isRed ? 'text-rose-700' : 'text-stone-900',
        courtIconColor: 'text-yellow-600',
        isDarkDeck: false,
        hasFlairShimmer: true,
      };
    case 'brakebills_parlor':
    default:
      return {
        surface: 'from-[#fdf8ec] via-[#f7eed7] to-[#ebdcba]',
        normalBorder: 'border-amber-700/80',
        filigree: 'border-amber-900/20',
        suitColor: isRed ? 'text-rose-700' : 'text-slate-900',
        courtIconColor: 'text-amber-600',
        isDarkDeck: false,
      };
  }
}

function getOriginalCardGlowRgb(
  deckStyle: OriginalDeckId,
  card: OriginalCard | null | undefined,
  isInvertedChaos: boolean
): string {
  if (isInvertedChaos) return '192, 132, 252';
  switch (deckStyle) {
    case 'obsidian_hedge':
      return '192, 132, 252';
    case 'niffin_prism':
      return '56, 189, 248';
    case 'fillory_crown':
      return '52, 211, 153';
    case 'solstice_velvet':
      return '251, 113, 133';
    case 'olympian_marble':
      return '250, 204, 21';
    case 'order_ledger':
    case 'clockwork_brass':
    case 'brakebills_parlor':
    default:
      if (card && card.color === 'red' && card.rank >= 11) {
        return '244, 114, 182';
      }
      return '245, 158, 11';
  }
}

const OriginalPlayingCardInner: React.FC<OriginalPlayingCardProps> = ({
  card,
  faceUp = true,
  cardBackTheme = 'classic_brakebills',
  deckStyle = 'brakebills_parlor',
  size = 'md',
  isInvertedChaos = false,
  isSelected = false,
  highlight = 'none',
  badgeText,
  arcaneHoverGlow = false,
  ambientMagicRatio = 1,
  onClick,
  className = '',
}) => {
  const sizeClass = SIZE_CLASSES[size];
  const glowRgb = getOriginalCardGlowRgb(deckStyle, card, isInvertedChaos);
  const clampedAmbient = Math.max(0.2, Math.min(1, ambientMagicRatio));
  const glowStyle = arcaneHoverGlow
    ? ({ '--arcane-glow-rgb': glowRgb } as React.CSSProperties)
    : undefined;

  if (!card || !faceUp) {
    const back = getBackGradientClass(cardBackTheme);
    return (
      <div
        onClick={onClick}
        style={glowStyle}
        className={`group relative ${sizeClass} rounded-xl bg-gradient-to-br ${back.bg} border-2 ${back.border} shadow-xl flex flex-col items-center justify-center select-none overflow-hidden transition-transform duration-200 ease-out ${
          arcaneHoverGlow
            ? 'arcane-card-hover-pulse hover:-translate-y-1.5 hover:scale-[1.04]'
            : onClick
            ? 'cursor-pointer hover:-translate-y-1'
            : ''
        } ${onClick ? 'cursor-pointer' : ''} ${
          isSelected ? 'ring-2 ring-amber-300 scale-105' : ''
        } ${className}`}
      >
        {arcaneHoverGlow && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-[2]"
          >
            <div
              className="absolute inset-0 rounded-xl animate-arcane-hover-aura"
              style={{
                background: `radial-gradient(circle at 50% 48%, rgba(${glowRgb}, ${
                  0.18 + clampedAmbient * 0.16
                }) 0%, transparent 74%)`,
              }}
            />
            <div
              className="absolute inset-0 rounded-xl border-2 animate-arcane-hover-rim"
              style={{
                borderColor: `rgba(${glowRgb}, 0.85)`,
                boxShadow: `inset 0 0 12px rgba(${glowRgb}, 0.3)`,
              }}
            />
          </div>
        )}
        <div className="absolute inset-1.5 rounded-lg border border-amber-200/25 pointer-events-none" />
        <div className="relative z-10 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-black/50 border border-amber-300/40 flex items-center justify-center shadow-inner transition-transform duration-200 group-hover:scale-110">
          <span className={`text-sm sm:text-base ${back.accent}`}>{back.sigil}</span>
        </div>
        <span className="relative z-10 mt-1 text-[7px] sm:text-[8px] font-cinzel uppercase tracking-[0.18em] text-amber-300/80 font-bold">
          52
        </span>
      </div>
    );
  }

  const symbol = getSuitSymbol(card.suit);
  const isRed = card.color === 'red';
  const face = getDeckFaceTheme(deckStyle, isRed);
  const isCourt = card.rank >= 11;

  const highlightClass =
    highlight === 'win'
      ? 'ring-2 ring-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.55)]'
      : highlight === 'loss'
      ? 'ring-2 ring-rose-500/80 opacity-85 shadow-[0_0_18px_rgba(244,63,94,0.4)]'
      : highlight === 'war'
      ? 'ring-2 ring-amber-400 shadow-[0_0_22px_rgba(251,191,36,0.55)]'
      : highlight === 'lock'
      ? 'ring-2 ring-sky-400 shadow-[0_0_22px_rgba(56,189,248,0.5)]'
      : isSelected
      ? 'ring-2 ring-amber-400 scale-[1.03]'
      : 'ring-1 ring-amber-900/35';

  return (
    <div
      onClick={onClick}
      style={glowStyle}
      className={`group relative ${sizeClass} rounded-xl bg-gradient-to-br ${face.surface} border-2 ${
        isInvertedChaos ? 'border-purple-500' : face.normalBorder
      } ${highlightClass} shadow-2xl flex flex-col justify-between p-1.5 sm:p-2 select-none overflow-hidden transition-transform duration-200 ease-out ${
        arcaneHoverGlow
          ? 'arcane-card-hover-pulse hover:-translate-y-1.5 hover:scale-[1.045]'
          : onClick
          ? 'hover:-translate-y-1 hover:shadow-amber-500/20'
          : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Deck parchment filigree border + subtle static specular bevel */}
      <div
        aria-hidden="true"
        className={`absolute inset-1 rounded-lg border pointer-events-none ${
          isInvertedChaos ? 'border-purple-500/35' : face.filigree
        }`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{
          boxShadow: face.isDarkDeck
            ? 'inset 0 1px 0 rgba(255,255,255,0.16), inset 0 -1px 0 rgba(0,0,0,0.45)'
            : 'inset 0 1px 0 rgba(255,255,255,0.65), inset 0 -1px 0 rgba(120,80,30,0.18)',
        }}
      />

      {/* Rare collector deck sheen */}
      {face.hasFlairShimmer && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-amber-200/10 pointer-events-none"
        />
      )}

      {/* Reality Snap 80%+ subtle tint */}
      {isInvertedChaos && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-purple-500/12 via-transparent to-cyan-500/12 pointer-events-none"
        />
      )}

      {/* Subtle Arcane Glow Hover Pulse Layer */}
      {arcaneHoverGlow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-[3]"
        >
          {/* Breathing Radial Arcane Luminescence behind Card Art */}
          <div
            className="absolute inset-0 rounded-xl animate-arcane-hover-aura"
            style={{
              background: `radial-gradient(circle at 50% 48%, rgba(${glowRgb}, ${
                (face.isDarkDeck ? 0.24 : 0.18) + clampedAmbient * 0.14
              }) 0%, rgba(${glowRgb}, 0.08) 52%, transparent 80%)`,
            }}
          />
          {/* Delicate Luminous Foil Sweep across Card Art */}
          <div
            className="absolute inset-y-0 -left-1/3 w-2/3 animate-arcane-hover-shimmer"
            style={{
              background: face.isDarkDeck
                ? `linear-gradient(90deg, transparent 0%, rgba(${glowRgb}, 0.36) 50%, transparent 100%)`
                : `linear-gradient(90deg, transparent 0%, rgba(255, 251, 235, 0.55) 45%, rgba(${glowRgb}, 0.3) 60%, transparent 100%)`,
            }}
          />
          {/* Pulsing Arcane Rim Glow */}
          <div
            className="absolute inset-0 rounded-xl border-2 animate-arcane-hover-rim"
            style={{
              borderColor: `rgba(${glowRgb}, ${face.isDarkDeck ? 0.92 : 0.78})`,
              boxShadow: `inset 0 0 14px rgba(${glowRgb}, ${face.isDarkDeck ? 0.38 : 0.24})`,
            }}
          />
        </div>
      )}

      {/* Top-left rank & suit */}
      <div className={`relative z-10 flex flex-col items-center leading-none w-fit ${face.suitColor}`}>
        <span className="font-mono-numbers font-black tracking-tight text-sm sm:text-base leading-none">
          {card.rankLabel}
        </span>
        <span className="text-xs sm:text-sm leading-none mt-0.5">{symbol}</span>
      </div>

      {/* Center Suit / Court Emblem */}
      <div
        className={`relative z-10 flex flex-col items-center justify-center my-auto ${face.suitColor} ${
          arcaneHoverGlow ? 'transition-transform duration-200 ease-out group-hover:scale-110' : ''
        }`}
      >
        {card.rank === 14 ? (
          <div className="relative flex items-center justify-center">
            <span className="text-2xl sm:text-3xl leading-none drop-shadow-sm">{symbol}</span>
            <Sparkles className={`w-3 h-3 ${face.courtIconColor} absolute -top-1.5 -right-2`} />
          </div>
        ) : isCourt ? (
          <div className="flex flex-col items-center">
            <Crown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${face.courtIconColor} mb-0.5`} />
            <span className="text-lg sm:text-2xl font-cinzel font-black leading-none">
              {card.rankLabel}
              {symbol}
            </span>
          </div>
        ) : (
          <span className="text-2xl sm:text-3xl leading-none">{symbol}</span>
        )}
      </div>

      {/* Bottom-right inverted rank & suit */}
      <div
        className={`relative z-10 flex flex-col items-center leading-none w-fit self-end rotate-180 ${face.suitColor}`}
      >
        <span className="font-mono-numbers font-black tracking-tight text-sm sm:text-base leading-none">
          {card.rankLabel}
        </span>
        <span className="text-xs sm:text-sm leading-none mt-0.5">{symbol}</span>
      </div>

      {/* Nudge modification indicator */}
      {typeof card.nudgedDelta === 'number' && card.nudgedDelta !== 0 && (
        <div
          className={`absolute top-1 right-1 z-20 px-1 py-0.5 rounded text-[9px] font-mono-numbers font-black shadow-sm border ${
            card.nudgedDelta > 0
              ? 'bg-emerald-700 text-emerald-50 border-emerald-300'
              : 'bg-rose-700 text-rose-50 border-rose-300'
          }`}
        >
          {card.nudgedDelta > 0 ? `+${card.nudgedDelta}` : card.nudgedDelta}
        </div>
      )}

      {/* Reality Snap inverted rank badge */}
      {isInvertedChaos && (
        <div
          title="Reality Snap (2 > A)"
          className="absolute bottom-1 left-1 z-20 px-1 py-0.5 rounded bg-purple-950/90 border border-purple-400/70 text-[8px] font-mono-numbers font-bold text-purple-100 flex items-center gap-0.5"
        >
          <ArrowUpDown className="w-2.5 h-2.5 text-cyan-300" />
          <span>2&gt;A</span>
        </div>
      )}

      {/* Optional corner status tag (Lock / War / Forced Win) */}
      {badgeText && (
        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-20 px-1.5 py-0.5 rounded bg-amber-950/95 border border-amber-400/70 text-[8px] font-cinzel font-bold uppercase tracking-wider text-amber-200 whitespace-nowrap flex items-center gap-0.5 shadow">
          <Shield className="w-2.5 h-2.5 text-amber-300 shrink-0" />
          <span>{badgeText}</span>
        </div>
      )}
    </div>
  );
};

export const OriginalPlayingCard = React.memo(OriginalPlayingCardInner);

