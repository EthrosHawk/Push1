// Performance, adaptive graphics quality, & GPU-friendly sprite caching helpers

export type GraphicsQualityPreset = 'auto' | 'high' | 'balanced' | 'lite';
export type ResolvedGraphicsQuality = 'high' | 'balanced' | 'lite';

export interface GraphicsQualityProfile {
  quality: ResolvedGraphicsQuality;
  dprCap: number;
  particleScale: number;
  dustMoteScale: number;
  idleFrameMs: number;
  activeFrameMs: number;
  enableParallax: boolean;
  enableSvgDisplacement: boolean;
  cardArtScale: number;
}

const GRAPHICS_STORAGE_KEY = 'brakebills_graphics_quality';
const qualityListeners = new Set<(preset: GraphicsQualityPreset, resolved: ResolvedGraphicsQuality) => void>();

export function prefersReducedMotionMedia(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function detectHardwareGraphicsQuality(): ResolvedGraphicsQuality {
  if (prefersReducedMotionMedia()) return 'lite';
  if (typeof navigator === 'undefined') return 'balanced';

  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 4;
  const deviceMemory =
    typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory!
      : 4;
  const isSmallScreen = typeof window !== 'undefined' && window.innerWidth < 768;

  if (cores <= 4 || deviceMemory <= 4) {
    return isSmallScreen ? 'lite' : 'balanced';
  }
  if (cores >= 8 && deviceMemory >= 8 && !isSmallScreen) {
    return 'high';
  }
  return 'balanced';
}

export function getGraphicsPreset(): GraphicsQualityPreset {
  if (typeof window === 'undefined') return 'auto';
  try {
    const raw = localStorage.getItem(GRAPHICS_STORAGE_KEY);
    if (raw === 'auto' || raw === 'high' || raw === 'balanced' || raw === 'lite') {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'auto';
}

export function getResolvedGraphicsQuality(preset?: GraphicsQualityPreset): ResolvedGraphicsQuality {
  const effectivePreset = preset ?? getGraphicsPreset();
  if (effectivePreset === 'auto') {
    return detectHardwareGraphicsQuality();
  }
  return effectivePreset;
}

export function setGraphicsPreset(preset: GraphicsQualityPreset): ResolvedGraphicsQuality {
  try {
    localStorage.setItem(GRAPHICS_STORAGE_KEY, preset);
  } catch {
    // Ignore storage write errors
  }
  const resolved = getResolvedGraphicsQuality(preset);
  qualityListeners.forEach((listener) => listener(preset, resolved));
  return resolved;
}

export function subscribeGraphicsQuality(
  listener: (preset: GraphicsQualityPreset, resolved: ResolvedGraphicsQuality) => void
): () => void {
  qualityListeners.add(listener);
  return () => {
    qualityListeners.delete(listener);
  };
}

export function getQualityProfile(quality?: ResolvedGraphicsQuality): GraphicsQualityProfile {
  const q = quality ?? getResolvedGraphicsQuality();
  if (q === 'high') {
    return {
      quality: 'high',
      dprCap: 1.5,
      particleScale: 1,
      dustMoteScale: 0.65,
      idleFrameMs: 32,
      activeFrameMs: 16,
      enableParallax: true,
      enableSvgDisplacement: true,
      cardArtScale: 1,
    };
  }
  if (q === 'lite') {
    return {
      quality: 'lite',
      dprCap: 1,
      particleScale: 0.42,
      dustMoteScale: 0.25,
      idleFrameMs: 56,
      activeFrameMs: 32,
      enableParallax: false,
      enableSvgDisplacement: false,
      cardArtScale: 0.5,
    };
  }
  return {
    quality: 'balanced',
    dprCap: 1.25,
    particleScale: 0.72,
    dustMoteScale: 0.45,
    idleFrameMs: 40,
    activeFrameMs: 20,
    enableParallax: true,
    enableSvgDisplacement: false,
    cardArtScale: 0.66,
  };
}

export function getCappedDpr(maxDpr?: number): number {
  if (typeof window === 'undefined') return 1;
  const cap = maxDpr ?? getQualityProfile().dprCap;
  return Math.max(1, Math.min(window.devicePixelRatio || 1, cap));
}

export function isDocumentHidden(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(document.hidden);
}

export function onVisibilityChange(handler: (hidden: boolean) => void): () => void {
  if (typeof document === 'undefined') return () => {};
  const listener = () => handler(Boolean(document.hidden));
  document.addEventListener('visibilitychange', listener);
  return () => document.removeEventListener('visibilitychange', listener);
}

/**
 * Lightweight cache of pre-rendered multi-stop radial glow sprites and runic glyph sprites
 * to eliminate expensive per-particle `ctx.shadowBlur`, `ctx.font`, and gradient allocations
 * inside 2D canvas animation loops while delivering crisp incandescent bloom.
 */
export class GlowSpriteCache {
  private cache = new Map<string, HTMLCanvasElement>();
  private maxEntries: number;

  constructor(maxEntries: number = 72) {
    this.maxEntries = maxEntries;
  }

  private evictIfNeeded() {
    if (this.cache.size >= this.maxEntries) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }
  }

  public getSprite(coreColor: string, glowColor: string, sizePx: number = 32): HTMLCanvasElement | null {
    if (typeof document === 'undefined') return null;
    const key = `glow|${coreColor}|${glowColor}|${sizePx}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    this.evictIfNeeded();

    const canvas = document.createElement('canvas');
    canvas.width = sizePx;
    canvas.height = sizePx;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const half = sizePx / 2;
    // Multi-stop incandescent falloff: crisp white-hot center -> rich core -> smooth corona -> zero edge
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, coreColor);
    grad.addColorStop(0.18, coreColor);
    grad.addColorStop(0.42, glowColor);
    grad.addColorStop(0.75, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, sizePx, sizePx);

    this.cache.set(key, canvas);
    return canvas;
  }

  public getRuneSprite(
    glyph: string,
    fillColor: string,
    glowColor: string,
    sizeBucketPx: number = 28
  ): HTMLCanvasElement | null {
    if (typeof document === 'undefined') return null;
    const key = `rune|${glyph}|${fillColor}|${glowColor}|${sizeBucketPx}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    this.evictIfNeeded();

    const pad = Math.ceil(sizeBucketPx * 0.55);
    const dim = sizeBucketPx + pad * 2;
    const canvas = document.createElement('canvas');
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const half = dim / 2;
    // Subtle luminous halo baked once into the rune sprite
    const halo = ctx.createRadialGradient(half, half, 0, half, half, half);
    halo.addColorStop(0, glowColor);
    halo.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, dim, dim);

    ctx.font = `600 ${sizeBucketPx}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = fillColor;
    ctx.fillText(glyph, half, half + 1);

    this.cache.set(key, canvas);
    return canvas;
  }
}
