import type React from 'react';
import { ArenaId, RoomResonancePaletteId } from '../types/game';

export interface RoomResonancePalette {
  id: RoomResonancePaletteId;
  name: string;
  nameFr: string;
  tagline: string;
  taglineFr: string;
  swatchClass: string;
  dotColor: string;
  chromeBg: string;
  panelBg: string;
  border: string;
  borderStrong: string;
  accent: string;
  accentStrong: string;
  text: string;
  muted: string;
  glow: string;
  ctaFrom: string;
  ctaTo: string;
  ctaText: string;
}

export const ROOM_RESONANCE_PALETTES: Record<RoomResonancePaletteId, RoomResonancePalette> = {
  volatile_violet: {
    id: 'volatile_violet',
    name: 'Volatile Violet',
    nameFr: 'Violet Volatil',
    tagline: 'Charged aether & unstable Niffin-touched brass',
    taglineFr: 'Éther survolté & laiton effleuré par le Niffin',
    swatchClass: 'from-fuchsia-500 via-purple-700 to-indigo-950',
    dotColor: '#c084fc',
    chromeBg: 'rgba(18, 9, 29, 0.94)',
    panelBg: 'rgba(23, 12, 38, 0.90)',
    border: 'rgba(168, 85, 247, 0.52)',
    borderStrong: 'rgba(216, 180, 254, 0.80)',
    accent: '#d8b4fe',
    accentStrong: '#a855f7',
    text: '#f3e8ff',
    muted: 'rgba(216, 180, 254, 0.78)',
    glow: 'rgba(168, 85, 247, 0.34)',
    ctaFrom: '#9333ea',
    ctaTo: '#c084fc',
    ctaText: '#ffffff',
  },
  deep_ember: {
    id: 'deep_ember',
    name: 'Deep Ember',
    nameFr: 'Braise Profonde',
    tagline: 'Smoldering hearth-fire & blackened copper wards',
    taglineFr: 'Braise incandescente & sceaux de cuivre noirci',
    swatchClass: 'from-orange-500 via-red-800 to-stone-950',
    dotColor: '#fb923c',
    chromeBg: 'rgba(25, 9, 6, 0.94)',
    panelBg: 'rgba(30, 12, 8, 0.90)',
    border: 'rgba(249, 115, 22, 0.54)',
    borderStrong: 'rgba(253, 186, 116, 0.80)',
    accent: '#fdba74',
    accentStrong: '#ea580c',
    text: '#ffedd5',
    muted: 'rgba(253, 186, 116, 0.78)',
    glow: 'rgba(234, 88, 12, 0.36)',
    ctaFrom: '#ea580c',
    ctaTo: '#fb923c',
    ctaText: '#0b0503',
  },
  celestial_cobalt: {
    id: 'celestial_cobalt',
    name: 'Celestial Cobalt',
    nameFr: 'Cobalt Céleste',
    tagline: 'Kinetic Welters sapphire & frost-silver filigree',
    taglineFr: 'Saphir cinétique de Welters & filigrane d’argent',
    swatchClass: 'from-sky-400 via-blue-800 to-slate-950',
    dotColor: '#38bdf8',
    chromeBg: 'rgba(7, 16, 30, 0.94)',
    panelBg: 'rgba(10, 22, 40, 0.90)',
    border: 'rgba(56, 189, 248, 0.52)',
    borderStrong: 'rgba(125, 211, 252, 0.80)',
    accent: '#7dd3fc',
    accentStrong: '#0284c7',
    text: '#e0f2fe',
    muted: 'rgba(125, 211, 252, 0.78)',
    glow: 'rgba(14, 165, 233, 0.32)',
    ctaFrom: '#0284c7',
    ctaTo: '#38bdf8',
    ctaText: '#04111d',
  },
  sylvan_emerald: {
    id: 'sylvan_emerald',
    name: 'Sylvan Emerald',
    nameFr: 'Émeraude Sylvaine',
    tagline: 'Living Fillorian moss & sun-filtered canopy gold',
    taglineFr: 'Mousse vivante de Fillory & reflets de canopée',
    swatchClass: 'from-emerald-400 via-emerald-800 to-stone-950',
    dotColor: '#34d399',
    chromeBg: 'rgba(6, 22, 15, 0.94)',
    panelBg: 'rgba(8, 29, 20, 0.90)',
    border: 'rgba(52, 211, 153, 0.50)',
    borderStrong: 'rgba(110, 231, 183, 0.78)',
    accent: '#6ee7b7',
    accentStrong: '#059669',
    text: '#d1fae5',
    muted: 'rgba(167, 243, 208, 0.78)',
    glow: 'rgba(16, 185, 129, 0.30)',
    ctaFrom: '#059669',
    ctaTo: '#34d399',
    ctaText: '#03130c',
  },
  astral_indigo: {
    id: 'astral_indigo',
    name: 'Astral Indigo',
    nameFr: 'Indigo Astral',
    tagline: 'Fountain-lit Neitherlands marble & starlight',
    taglineFr: 'Marbre des Neitherlands & lueur stellaire',
    swatchClass: 'from-indigo-400 via-indigo-900 to-slate-950',
    dotColor: '#818cf8',
    chromeBg: 'rgba(10, 11, 30, 0.94)',
    panelBg: 'rgba(15, 17, 42, 0.90)',
    border: 'rgba(129, 140, 248, 0.52)',
    borderStrong: 'rgba(165, 180, 252, 0.80)',
    accent: '#a5b4fc',
    accentStrong: '#4f46e5',
    text: '#e0e7ff',
    muted: 'rgba(165, 180, 252, 0.78)',
    glow: 'rgba(99, 102, 241, 0.32)',
    ctaFrom: '#4f46e5',
    ctaTo: '#818cf8',
    ctaText: '#ffffff',
  },
  crimson_sovereign: {
    id: 'crimson_sovereign',
    name: 'Crimson Sovereign',
    nameFr: 'Pourpre Souverain',
    tagline: 'Whitespire velvet banners & royal carmine seal',
    taglineFr: 'Bannières de Whitespire & sceau carmin royal',
    swatchClass: 'from-rose-500 via-rose-900 to-stone-950',
    dotColor: '#fb7185',
    chromeBg: 'rgba(26, 8, 15, 0.94)',
    panelBg: 'rgba(34, 11, 20, 0.90)',
    border: 'rgba(244, 63, 94, 0.52)',
    borderStrong: 'rgba(253, 164, 175, 0.78)',
    accent: '#fda4af',
    accentStrong: '#e11d48',
    text: '#ffe4e6',
    muted: 'rgba(253, 164, 175, 0.78)',
    glow: 'rgba(244, 63, 94, 0.32)',
    ctaFrom: '#e11d48',
    ctaTo: '#fb7185',
    ctaText: '#ffffff',
  },
  gilded_archive: {
    id: 'gilded_archive',
    name: 'Gilded Archive',
    nameFr: 'Archives Dorées',
    tagline: 'Order-bound vellum & illuminated gold leaf',
    taglineFr: 'Vélin relié de l’Ordre & feuille d’or illuminée',
    swatchClass: 'from-yellow-400 via-amber-800 to-stone-950',
    dotColor: '#facc15',
    chromeBg: 'rgba(22, 16, 7, 0.94)',
    panelBg: 'rgba(29, 21, 9, 0.90)',
    border: 'rgba(234, 179, 8, 0.54)',
    borderStrong: 'rgba(253, 224, 71, 0.80)',
    accent: '#fde047',
    accentStrong: '#ca8a04',
    text: '#fef9c3',
    muted: 'rgba(254, 240, 138, 0.78)',
    glow: 'rgba(234, 179, 8, 0.32)',
    ctaFrom: '#ca8a04',
    ctaTo: '#facc15',
    ctaText: '#140f03',
  },
};

// Arena -> Harmonious Room Resonance Palette pools (matching each arena's aesthetics)
export const ARENA_RESONANCE_POOLS: Record<ArenaId, RoomResonancePaletteId[]> = {
  brakebills_mahogany: ['deep_ember', 'volatile_violet', 'gilded_archive'],
  welters_arena: ['celestial_cobalt', 'volatile_violet', 'deep_ember'],
  fillory_clearing: ['sylvan_emerald', 'deep_ember', 'volatile_violet'],
  dean_foggs_office: ['deep_ember', 'gilded_archive', 'volatile_violet'],
  neitherlands_plaza: ['astral_indigo', 'celestial_cobalt', 'volatile_violet'],
  castle_whitespire: ['crimson_sovereign', 'deep_ember', 'volatile_violet'],
  order_library: ['gilded_archive', 'volatile_violet', 'deep_ember'],
};

export function pickRandomResonancePalette(
  arena: ArenaId,
  excludeId?: RoomResonancePaletteId | null
): RoomResonancePaletteId {
  const pool = ARENA_RESONANCE_POOLS[arena] || ARENA_RESONANCE_POOLS.brakebills_mahogany;
  const candidates = excludeId && pool.length > 1 ? pool.filter((id) => id !== excludeId) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)] || 'volatile_violet';
}

export function getResonanceCssVars(
  enabled: boolean,
  paletteId: RoomResonancePaletteId
): React.CSSProperties | undefined {
  if (!enabled) return undefined;
  const p = ROOM_RESONANCE_PALETTES[paletteId] || ROOM_RESONANCE_PALETTES.volatile_violet;
  return {
    '--res-chrome-bg': p.chromeBg,
    '--res-panel-bg': p.panelBg,
    '--res-border': p.border,
    '--res-border-strong': p.borderStrong,
    '--res-accent': p.accent,
    '--res-accent-strong': p.accentStrong,
    '--res-text': p.text,
    '--res-muted': p.muted,
    '--res-glow': p.glow,
    '--res-cta-from': p.ctaFrom,
    '--res-cta-to': p.ctaTo,
    '--res-cta-text': p.ctaText,
  } as React.CSSProperties;
}

const ROOM_RESONANCE_PREFS_KEY = 'push_magicians_room_resonance_v1';

export function loadRoomResonancePrefs(arena: ArenaId): {
  enabled: boolean;
  paletteId: RoomResonancePaletteId;
} {
  try {
    const raw = localStorage.getItem(ROOM_RESONANCE_PREFS_KEY);
    if (!raw) {
      return { enabled: false, paletteId: pickRandomResonancePalette(arena) };
    }
    const parsed = JSON.parse(raw) as {
      enabled?: boolean;
      paletteId?: RoomResonancePaletteId;
    };
    const validPalette =
      parsed.paletteId && parsed.paletteId in ROOM_RESONANCE_PALETTES
        ? parsed.paletteId
        : pickRandomResonancePalette(arena);
    return {
      enabled: Boolean(parsed.enabled),
      paletteId: validPalette,
    };
  } catch {
    return { enabled: false, paletteId: pickRandomResonancePalette(arena) };
  }
}

export function saveRoomResonancePrefs(
  enabled: boolean,
  paletteId: RoomResonancePaletteId
): void {
  try {
    localStorage.setItem(ROOM_RESONANCE_PREFS_KEY, JSON.stringify({ enabled, paletteId }));
  } catch {
    // ignore storage errors
  }
}
