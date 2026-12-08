import React from 'react';
import { Card } from '../types/game';

interface MinimalistRunicGlyphProps {
  card: Card;
  className?: string;
}

/**
 * Renders crisp architectural monoline sacred geometry sigils for the
 * "Minimalist Runic" deck art style across all card types.
 */
export const MinimalistRunicGlyph: React.FC<MinimalistRunicGlyphProps> = ({
  card,
  className = 'w-6 h-6',
}) => {
  if (card.isSurgedPokerRule) {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="16,3 27,16 16,29 5,16" opacity="0.45" />
        <line x1="7" y1="25" x2="25" y2="7" strokeWidth="1.9" />
        <polyline points="12,7 16,13 21,11" />
        <polyline points="11,21 16,19 20,25" />
      </svg>
    );
  }

  if (card.isJoker && card.jokerType === 'W') {
    const isQB = card.jokerVariant === 'questing_beast';
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="16" cy="18" r="7.5" opacity="0.55" />
        <polyline points="9,12 16,4 23,12" />
        <line x1="16" y1="4" x2="16" y2="27" />
        {isQB ? (
          <>
            <polyline points="5,7 10,12" />
            <polyline points="27,7 22,12" />
          </>
        ) : (
          <>
            <path d="M9 7 Q12 12 16 12 Q20 12 23 7" />
          </>
        )}
      </svg>
    );
  }

  if (card.isJoker && card.jokerType === 'L') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="16" cy="16" r="6" />
        <path d="M16 10 C8 5 4 12 9 18 C5 22 10 26 16 21" />
        <path d="M16 10 C24 5 28 12 23 18 C27 22 22 26 16 21" />
        <line x1="16" y1="4" x2="16" y2="28" opacity="0.6" />
      </svg>
    );
  }

  if (card.isJoker && card.jokerType === 'S') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="16" y1="4" x2="16" y2="27" />
        <line x1="10" y1="27" x2="22" y2="27" />
        <line x1="5" y1="9" x2="27" y2="9" />
        <path d="M4 18 A4 4 0 0 0 12 18 Z" />
        <path d="M20 18 A4 4 0 0 0 28 18 Z" />
        <line x1="8" y1="9" x2="8" y2="18" opacity="0.65" />
        <line x1="24" y1="9" x2="24" y2="18" opacity="0.65" />
      </svg>
    );
  }

  if (card.isEvent) {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polygon points="16,3 29,16 16,29 3,16" opacity="0.45" />
        <circle cx="16" cy="16" r="6" />
        <line x1="16" y1="1" x2="16" y2="31" opacity="0.5" />
        <line x1="1" y1="16" x2="31" y2="16" opacity="0.5" />
        <circle cx="16" cy="16" r="1.8" fill="currentColor" />
      </svg>
    );
  }

  switch (card.discipline) {
    case 'physical':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="16,3 26,16 16,29 6,16" />
          <line x1="16" y1="3" x2="16" y2="29" opacity="0.6" />
          <line x1="6" y1="16" x2="26" y2="16" opacity="0.6" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'knowledge':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="16" cy="16" r="11" opacity="0.45" />
          <path d="M5 16 Q16 7 27 16 Q16 25 5 16 Z" />
          <circle cx="16" cy="16" r="3" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="16" y1="26" x2="16" y2="30" />
        </svg>
      );
    case 'illusion':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <ellipse cx="16" cy="16" rx="7" ry="11.5" />
          <line x1="10" y1="9" x2="22" y2="23" opacity="0.7" />
          <path d="M12 6 C8 10 8 22 12 26" opacity="0.45" />
          <path d="M20 6 C24 10 24 22 20 26" opacity="0.45" />
        </svg>
      );
    case 'enchantment':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12.5" cy="16" r="7.5" opacity="0.75" />
          <circle cx="19.5" cy="16" r="7.5" opacity="0.75" />
          <polygon points="16,10.5 20,16 16,21.5 12,16" />
        </svg>
      );
    case 'natural':
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="16,4 26.5,23 5.5,23" opacity="0.55" />
          <line x1="16" y1="4" x2="16" y2="28" />
          <path d="M16 18 C11 16 9 11 11 8" />
          <path d="M16 18 C21 16 23 11 21 8" />
          <circle cx="16" cy="23" r="2.2" fill="currentColor" />
        </svg>
      );
  }
};
