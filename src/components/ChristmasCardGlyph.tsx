import React, { useId } from 'react';
import { Card } from '../types/game';

export type ChristmasMotif = 'santa_hat' | 'snowflake' | 'christmas_tree' | 'rudolph';

export function resolveChristmasMotif(card: Card): ChristmasMotif {
  if (card.isSurgedPokerRule) return 'santa_hat';
  if (card.isJoker && card.jokerType === 'W') return 'rudolph';
  if (card.isJoker && card.jokerType === 'L') return 'christmas_tree';
  if (card.isJoker && card.jokerType === 'S') return 'christmas_tree';
  if (card.isEvent) return 'snowflake';

  switch (card.discipline) {
    case 'physical':
      return 'santa_hat';
    case 'knowledge':
      return 'snowflake';
    case 'natural':
      return 'christmas_tree';
    case 'illusion':
      return 'rudolph';
    case 'enchantment': {
      const v = Math.abs(card.value || 1) % 3;
      if (v === 1) return 'santa_hat';
      if (v === 2) return 'snowflake';
      return 'christmas_tree';
    }
    default:
      return 'snowflake';
  }
}

interface ChristmasCardGlyphProps {
  card: Card;
  className?: string;
}

/**
 * Crisp bespoke vector artwork for the Christmas-themed card art set:
 * Santa Hat, Snowflake, Christmas Tree, and Rudolph with his glowing red nose.
 */
export const ChristmasCardGlyph: React.FC<ChristmasCardGlyphProps> = ({
  card,
  className = 'w-8 h-8',
}) => {
  const uid = useId().replace(/:/g, '_');
  const motif = resolveChristmasMotif(card);

  if (motif === 'santa_hat') {
    const hatGradId = `santaVelvet_${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={hatGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="55%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#991b1b" />
          </linearGradient>
        </defs>
        {/* Drooping crimson velvet cap */}
        <path
          d="M8 27 C9 14, 17 7, 26 9 C31 10, 34 15, 33 21 L29 20 C27 16, 23 15, 22 18 L27 27 Z"
          fill={`url(#${hatGradId})`}
          stroke="#7f1d1d"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Golden trim piping */}
        <path
          d="M9 26.5 Q18 24.5 27 26.5"
          fill="none"
          stroke="#fbbf24"
          strokeWidth="1.1"
        />
        {/* Fluffy white fur brim */}
        <rect
          x="6"
          y="26"
          width="23"
          height="6.5"
          rx="3.2"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeWidth="1"
        />
        {/* Soft snow-fur scallop detail */}
        <circle cx="10.5" cy="29.2" r="2.2" fill="#ffffff" />
        <circle cx="17.5" cy="29.4" r="2.3" fill="#ffffff" />
        <circle cx="24.5" cy="29.2" r="2.2" fill="#ffffff" />
        {/* Pom-pom */}
        <circle cx="32.5" cy="21.5" r="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
        {/* Holly leaf & berry accent on brim */}
        <path d="M9 26 L6 23 L10 22.5 Z" fill="#10b981" />
        <circle cx="10.5" cy="24.5" r="1.4" fill="#ef4444" />
      </svg>
    );
  }

  if (motif === 'snowflake') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <g
          stroke="#e0f2fe"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          {[0, 60, 120].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 20 20)`}>
              <line x1="20" y1="4.5" x2="20" y2="35.5" />
              {/* Top crystal branches */}
              <polyline points="15.8,9.2 20,12.8 24.2,9.2" stroke="#7dd3fc" strokeWidth="1.4" />
              {/* Bottom crystal branches */}
              <polyline points="15.8,30.8 20,27.2 24.2,30.8" stroke="#7dd3fc" strokeWidth="1.4" />
              {/* Tip crystal */}
              <circle cx="20" cy="4.5" r="1.2" fill="#ffffff" stroke="none" />
              <circle cx="20" cy="35.5" r="1.2" fill="#ffffff" stroke="none" />
            </g>
          ))}
        </g>
        {/* Central hexagonal star */}
        <polygon
          points="20,15.5 23.9,17.75 23.9,22.25 20,24.5 16.1,22.25 16.1,17.75"
          fill="rgba(186, 230, 253, 0.35)"
          stroke="#ffffff"
          strokeWidth="1.2"
        />
        <circle cx="20" cy="20" r="1.8" fill="#ffffff" />
      </svg>
    );
  }

  if (motif === 'christmas_tree') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        {/* Trunk */}
        <rect x="17.5" y="31.5" width="5" height="5" rx="1" fill="#78350f" stroke="#451a03" strokeWidth="0.8" />
        {/* Layered evergreen pine boughs */}
        <polygon points="20,19 32.5,32 7.5,32" fill="#047857" stroke="#064e3b" strokeWidth="1" strokeLinejoin="round" />
        <polygon points="20,13 30,24.5 10,24.5" fill="#059669" stroke="#065f46" strokeWidth="1" strokeLinejoin="round" />
        <polygon points="20,7.5 26.8,17.5 13.2,17.5" fill="#10b981" stroke="#047857" strokeWidth="1" strokeLinejoin="round" />
        {/* Golden tinsel garland */}
        <path d="M14.5 16.5 Q20 19.5 25.5 16" fill="none" stroke="#fde68a" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M11 24 Q20 28 29 23.2" fill="none" stroke="#fde68a" strokeWidth="1.1" strokeLinecap="round" />
        {/* Ornaments */}
        <circle cx="17.5" cy="14.5" r="1.4" fill="#f43f5e" />
        <circle cx="22.8" cy="21" r="1.5" fill="#fbbf24" />
        <circle cx="15" cy="28" r="1.6" fill="#ef4444" />
        <circle cx="25" cy="29" r="1.5" fill="#38bdf8" />
        <circle cx="20" cy="26" r="1.4" fill="#fde047" />
        {/* Golden Star Topper */}
        <path
          d="M20 2.5 L21.4 5.5 L24.6 5.9 L22.2 8.1 L22.8 11.3 L20 9.7 L17.2 11.3 L17.8 8.1 L15.4 5.9 L18.6 5.5 Z"
          fill="#fde047"
          stroke="#d97706"
          strokeWidth="0.7"
        />
      </svg>
    );
  }

  // 'rudolph' — Rudolph with branching antlers and his glowing ruby-red nose
  const noseGlowId = `rudolphNoseGlow_${uid}`;
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={noseGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(239, 68, 68, 0.85)" />
          <stop offset="55%" stopColor="rgba(239, 68, 68, 0.32)" />
          <stop offset="100%" stopColor="rgba(239, 68, 68, 0)" />
        </radialGradient>
      </defs>
      {/* Branching golden-cream antlers */}
      <g stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M14 14 C12 9, 8 6.5, 6 4" />
        <path d="M10.5 9 L7 10.5" />
        <path d="M12.5 11 L12.5 5.5" />
        <path d="M26 14 C28 9, 32 6.5, 34 4" />
        <path d="M29.5 9 L33 10.5" />
        <path d="M27.5 11 L27.5 5.5" />
      </g>
      {/* Ears */}
      <ellipse cx="10.5" cy="17.5" rx="3.4" ry="1.9" transform="rotate(-22 10.5 17.5)" fill="#92400e" stroke="#fde68a" strokeWidth="0.7" />
      <ellipse cx="29.5" cy="17.5" rx="3.4" ry="1.9" transform="rotate(22 29.5 17.5)" fill="#92400e" stroke="#fde68a" strokeWidth="0.7" />
      {/* Reindeer head */}
      <path
        d="M12.5 16.5 C12.5 12.2, 27.5 12.2, 27.5 16.5 C28.5 23, 26.5 32, 20 33 C13.5 32, 11.5 23, 12.5 16.5 Z"
        fill="#b45309"
        stroke="#78350f"
        strokeWidth="1"
      />
      {/* Warm tan muzzle */}
      <ellipse cx="20" cy="27.2" rx="6.2" ry="4.8" fill="#fef3c7" opacity="0.92" />
      {/* Expressive eyes */}
      <circle cx="16.2" cy="19.5" r="1.45" fill="#1c1917" />
      <circle cx="23.8" cy="19.5" r="1.45" fill="#1c1917" />
      <circle cx="16.6" cy="19.1" r="0.45" fill="#ffffff" />
      <circle cx="24.2" cy="19.1" r="0.45" fill="#ffffff" />
      {/* Festive green holly collar ribbon */}
      <path d="M14.5 32.2 Q20 35 25.5 32.2" fill="none" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="20" cy="34.2" r="1.6" fill="#fbbf24" />
      {/* Glowing Ruby Red Nose */}
      <circle cx="20" cy="26.5" r="7.5" fill={`url(#${noseGlowId})`} />
      <circle cx="20" cy="26.2" r="3.4" fill="#ef4444" stroke="#991b1b" strokeWidth="0.8" />
      <circle cx="18.9" cy="25.1" r="1.1" fill="#fecaca" />
    </svg>
  );
};
