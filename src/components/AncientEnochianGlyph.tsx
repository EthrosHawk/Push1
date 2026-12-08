import React from 'react';
import { Card } from '../types/game';

interface AncientEnochianGlyphProps {
  card: Card;
  className?: string;
}

/**
 * Renders celestial watchtower & Sigillum Dei heptagonal engravings for
 * the "Ancient Enochian" card art style across all card types.
 */
export const AncientEnochianGlyph: React.FC<AncientEnochianGlyphProps> = ({
  card,
  className = 'w-6 h-6',
}) => {
  if (card.isSurgedPokerRule) {
    return (
      <svg
        viewBox="0 0 36 36"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="18,3 31,11 31,25 18,33 5,25 5,11" opacity="0.55" />
        <line x1="7" y1="29" x2="29" y2="7" strokeWidth="1.9" />
        <line x1="7" y1="7" x2="29" y2="29" opacity="0.6" />
        <circle cx="18" cy="18" r="4.5" />
      </svg>
    );
  }

  if (card.isJoker && card.jokerType === 'W') {
    const isQB = card.jokerVariant === 'questing_beast';
    return (
      <svg
        viewBox="0 0 36 36"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="18,2 30,9 33,22 25,33 11,33 3,22 6,9" opacity="0.45" />
        <polygon points="18,5 25,29 7,14 29,14 11,29" opacity="0.85" />
        <circle cx="18" cy="18" r="3.4" fill="currentColor" />
        {isQB && <circle cx="18" cy="18" r="10.5" strokeDasharray="2 2.5" />}
      </svg>
    );
  }

  if (card.isJoker && card.jokerType === 'L') {
    return (
      <svg
        viewBox="0 0 36 36"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="18" cy="18" r="13" opacity="0.4" />
        <polygon points="18,32 7,12 29,12" opacity="0.85" />
        <circle cx="18" cy="18" r="4.5" />
        <path d="M18 5 L18 11 M18 25 L18 31 M5 18 L11 18 M25 18 L31 18" opacity="0.7" />
      </svg>
    );
  }

  if (card.isJoker && card.jokerType === 'S') {
    return (
      <svg
        viewBox="0 0 36 36"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polygon points="18,3 33,18 18,33 3,18" opacity="0.4" />
        <line x1="18" y1="6" x2="18" y2="30" />
        <line x1="7" y1="12" x2="29" y2="12" />
        <circle cx="9.5" cy="20" r="3.5" />
        <circle cx="26.5" cy="20" r="3.5" />
        <line x1="9.5" y1="12" x2="9.5" y2="16.5" opacity="0.7" />
        <line x1="26.5" y1="12" x2="26.5" y2="16.5" opacity="0.7" />
      </svg>
    );
  }

  if (card.isEvent) {
    return (
      <svg
        viewBox="0 0 36 36"
        className={className}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="18" cy="18" r="13.5" opacity="0.45" />
        <polygon points="18,4 22,14 32,18 22,22 18,32 14,22 4,18 14,14" />
        <circle cx="18" cy="18" r="3" fill="currentColor" />
      </svg>
    );
  }

  switch (card.discipline) {
    case 'physical':
      return (
        <svg
          viewBox="0 0 36 36"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="6.5" y="6.5" width="23" height="23" opacity="0.4" />
          <polygon points="18,4 28,18 18,32 8,18" />
          <line x1="18" y1="4" x2="18" y2="32" opacity="0.65" />
          <line x1="8" y1="18" x2="28" y2="18" opacity="0.65" />
          <circle cx="18" cy="18" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'knowledge':
      return (
        <svg
          viewBox="0 0 36 36"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="13" opacity="0.45" />
          <polygon points="18,5 29,24 7,24" />
          <polygon points="18,31 29,12 7,12" opacity="0.7" />
          <circle cx="18" cy="18" r="2.4" fill="currentColor" />
        </svg>
      );
    case 'illusion':
      return (
        <svg
          viewBox="0 0 36 36"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="13" opacity="0.4" />
          <path d="M5 18 Q18 8 31 18 Q18 28 5 18 Z" />
          <circle cx="18" cy="18" r="4" />
          <line x1="18" y1="3" x2="18" y2="8" />
          <line x1="18" y1="28" x2="18" y2="33" />
        </svg>
      );
    case 'enchantment':
      return (
        <svg
          viewBox="0 0 36 36"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="13" opacity="0.4" />
          <circle cx="18" cy="12.5" r="6.5" opacity="0.85" />
          <circle cx="13" cy="21" r="6.5" opacity="0.85" />
          <circle cx="23" cy="21" r="6.5" opacity="0.85" />
          <circle cx="18" cy="18" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'natural':
    default:
      return (
        <svg
          viewBox="0 0 36 36"
          className={className}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="18,4 30,11 30,25 18,32 6,25 6,11" opacity="0.45" />
          <line x1="18" y1="6" x2="18" y2="30" />
          <path d="M18 22 C11 20 9 14 12 10" />
          <path d="M18 22 C25 20 27 14 24 10" />
          <circle cx="18" cy="11" r="2" fill="currentColor" />
        </svg>
      );
  }
};
