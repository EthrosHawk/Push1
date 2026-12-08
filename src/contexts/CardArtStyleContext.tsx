import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CardArtStyle } from '../types/game';
import { TranslationKey } from '../i18n/translations';

const STORAGE_KEY = 'brakebills_card_art_style';

export interface CardArtStyleDescriptor {
  id: CardArtStyle;
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  accentHex: string;
  secondaryHex: string;
  glowRgb: string;
  badgeEn: string;
  badgeFr: string;
}

export const CARD_ART_STYLE_CATALOG: Record<CardArtStyle, CardArtStyleDescriptor> = {
  classical_oil: {
    id: 'classical_oil',
    titleKey: 'setup.cardArtStyle.oil',
    descriptionKey: 'setup.cardArtStyle.oilDesc',
    accentHex: '#fbbf24',
    secondaryHex: '#b45309',
    glowRgb: '245, 158, 11',
    badgeEn: 'Base 10',
    badgeFr: 'Base 10',
  },
  filorian_mythic: {
    id: 'filorian_mythic',
    titleKey: 'setup.cardArtStyle.filorian',
    descriptionKey: 'setup.cardArtStyle.filorianDesc',
    accentHex: '#6ee7b7',
    secondaryHex: '#fde68a',
    glowRgb: '52, 211, 153',
    badgeEn: 'Fillory',
    badgeFr: 'Fillory',
  },
  ancient_enochian: {
    id: 'ancient_enochian',
    titleKey: 'setup.cardArtStyle.enochian',
    descriptionKey: 'setup.cardArtStyle.enochianDesc',
    accentHex: '#f5d061',
    secondaryHex: '#60a5fa',
    glowRgb: '234, 179, 8',
    badgeEn: 'Enochian',
    badgeFr: 'Énochien',
  },
  beasts_grimoire: {
    id: 'beasts_grimoire',
    titleKey: 'setup.cardArtStyle.grimoire',
    descriptionKey: 'setup.cardArtStyle.grimoireDesc',
    accentHex: '#fb7185',
    secondaryHex: '#c084fc',
    glowRgb: '244, 63, 94',
    badgeEn: 'Grimoire',
    badgeFr: 'Grimoire',
  },
  minimalist_runic: {
    id: 'minimalist_runic',
    titleKey: 'setup.cardArtStyle.runic',
    descriptionKey: 'setup.cardArtStyle.runicDesc',
    accentHex: '#7dd3fc',
    secondaryHex: '#94a3b8',
    glowRgb: '56, 189, 248',
    badgeEn: 'RUNE',
    badgeFr: 'RUNE',
  },
  christmas_holiday: {
    id: 'christmas_holiday',
    titleKey: 'setup.cardArtStyle.christmas',
    descriptionKey: 'setup.cardArtStyle.christmasDesc',
    accentHex: '#fde68a',
    secondaryHex: '#f43f5e',
    glowRgb: '244, 63, 94',
    badgeEn: 'Yuletide',
    badgeFr: 'Noël',
  },
};

export const CARD_ART_STYLE_ORDER: CardArtStyle[] = [
  'classical_oil',
  'filorian_mythic',
  'ancient_enochian',
  'beasts_grimoire',
  'minimalist_runic',
  'christmas_holiday',
];

export const AVAILABLE_CARD_ART_STYLES: CardArtStyleDescriptor[] = CARD_ART_STYLE_ORDER.map(
  (id) => CARD_ART_STYLE_CATALOG[id]
);

interface CardArtStyleContextValue {
  cardArtStyle: CardArtStyle;
  activeStyleMeta: CardArtStyleDescriptor;
  availableStyles: CardArtStyleDescriptor[];
  cardArtOverrides: Record<string, CardArtStyle>;
  setCardArtStyle: (style: CardArtStyle) => void;
  toggleCardArtStyle: () => void;
  cycleCardArtStyle: (direction?: 1 | -1) => void;
  getCardArtStyle: (cardId?: string, explicitStyle?: CardArtStyle) => CardArtStyle;
  hasCardArtOverride: (cardId: string) => boolean;
  setCardArtStyleForCard: (cardId: string, style: CardArtStyle | null) => void;
  cycleCardArtStyleForCard: (cardId: string, direction?: 1 | -1) => void;
  clearCardArtOverrides: () => void;
}

const CardArtStyleContext = createContext<CardArtStyleContextValue>({
  cardArtStyle: 'classical_oil',
  activeStyleMeta: CARD_ART_STYLE_CATALOG.classical_oil,
  availableStyles: AVAILABLE_CARD_ART_STYLES,
  cardArtOverrides: {},
  setCardArtStyle: () => {},
  toggleCardArtStyle: () => {},
  cycleCardArtStyle: () => {},
  getCardArtStyle: (_cardId, explicitStyle) => explicitStyle || 'classical_oil',
  hasCardArtOverride: () => false,
  setCardArtStyleForCard: () => {},
  cycleCardArtStyleForCard: () => {},
  clearCardArtOverrides: () => {},
});

function loadInitialCardArtStyle(): CardArtStyle {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as CardArtStyle | null;
    if (saved && CARD_ART_STYLE_ORDER.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage read failures
  }
  return 'classical_oil';
}

export const CardArtStyleProvider: React.FC<{
  children: React.ReactNode;
  initialStyle?: CardArtStyle;
}> = ({ children, initialStyle }) => {
  const [cardArtStyle, setCardArtStyleState] = useState<CardArtStyle>(() =>
    initialStyle && CARD_ART_STYLE_ORDER.includes(initialStyle)
      ? initialStyle
      : loadInitialCardArtStyle()
  );
  const [cardArtOverrides, setCardArtOverrides] = useState<Record<string, CardArtStyle>>({});

  const setCardArtStyle = useCallback((style: CardArtStyle) => {
    if (!CARD_ART_STYLE_ORDER.includes(style)) return;
    setCardArtStyleState(style);
    try {
      localStorage.setItem(STORAGE_KEY, style);
    } catch {
      // Ignore storage write failures
    }
  }, []);

  const cycleCardArtStyle = useCallback((direction: 1 | -1 = 1) => {
    setCardArtStyleState((prev) => {
      const idx = CARD_ART_STYLE_ORDER.indexOf(prev);
      const len = CARD_ART_STYLE_ORDER.length;
      const nextIndex = (((idx >= 0 ? idx : 0) + direction) % len + len) % len;
      const next: CardArtStyle = CARD_ART_STYLE_ORDER[nextIndex];
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write failures
      }
      return next;
    });
  }, []);

  const toggleCardArtStyle = useCallback(() => {
    cycleCardArtStyle(1);
  }, [cycleCardArtStyle]);

  const getCardArtStyle = useCallback(
    (cardId?: string, explicitStyle?: CardArtStyle): CardArtStyle => {
      if (explicitStyle && CARD_ART_STYLE_ORDER.includes(explicitStyle)) {
        return explicitStyle;
      }
      if (cardId && cardArtOverrides[cardId]) {
        return cardArtOverrides[cardId];
      }
      return cardArtStyle;
    },
    [cardArtOverrides, cardArtStyle]
  );

  const hasCardArtOverride = useCallback(
    (cardId: string) => Boolean(cardArtOverrides[cardId]),
    [cardArtOverrides]
  );

  const setCardArtStyleForCard = useCallback((cardId: string, style: CardArtStyle | null) => {
    if (!cardId) return;
    setCardArtOverrides((prev) => {
      if (style === null) {
        if (!(cardId in prev)) return prev;
        const next = { ...prev };
        delete next[cardId];
        return next;
      }
      if (!CARD_ART_STYLE_ORDER.includes(style)) return prev;
      return {
        ...prev,
        [cardId]: style,
      };
    });
  }, []);

  const cycleCardArtStyleForCard = useCallback(
    (cardId: string, direction: 1 | -1 = 1) => {
      if (!cardId) return;
      setCardArtOverrides((prev) => {
        const current = prev[cardId] ?? cardArtStyle;
        const idx = CARD_ART_STYLE_ORDER.indexOf(current);
        const len = CARD_ART_STYLE_ORDER.length;
        const nextIndex = (((idx >= 0 ? idx : 0) + direction) % len + len) % len;
        return {
          ...prev,
          [cardId]: CARD_ART_STYLE_ORDER[nextIndex],
        };
      });
    },
    [cardArtStyle]
  );

  const clearCardArtOverrides = useCallback(() => {
    setCardArtOverrides({});
  }, []);

  const activeStyleMeta = useMemo(
    () => CARD_ART_STYLE_CATALOG[cardArtStyle] || CARD_ART_STYLE_CATALOG.classical_oil,
    [cardArtStyle]
  );

  const value = useMemo<CardArtStyleContextValue>(
    () => ({
      cardArtStyle,
      activeStyleMeta,
      availableStyles: AVAILABLE_CARD_ART_STYLES,
      cardArtOverrides,
      setCardArtStyle,
      toggleCardArtStyle,
      cycleCardArtStyle,
      getCardArtStyle,
      hasCardArtOverride,
      setCardArtStyleForCard,
      cycleCardArtStyleForCard,
      clearCardArtOverrides,
    }),
    [
      cardArtStyle,
      activeStyleMeta,
      cardArtOverrides,
      setCardArtStyle,
      toggleCardArtStyle,
      cycleCardArtStyle,
      getCardArtStyle,
      hasCardArtOverride,
      setCardArtStyleForCard,
      cycleCardArtStyleForCard,
      clearCardArtOverrides,
    ]
  );

  return (
    <CardArtStyleContext.Provider value={value}>
      {children}
    </CardArtStyleContext.Provider>
  );
};

export function useCardArtStyle(): CardArtStyleContextValue {
  return useContext(CardArtStyleContext);
}
