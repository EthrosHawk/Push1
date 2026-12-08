import React, { useEffect, useRef } from 'react';
import { ArenaId } from '../types/game';
import {
  GlowSpriteCache,
  getCappedDpr,
  getQualityProfile,
  isDocumentHidden,
  onVisibilityChange,
  prefersReducedMotionMedia,
  subscribeGraphicsQuality,
} from '../utils/perf';

export interface TableParticleBurst {
  id: string;
  type: 'deal' | 'draw' | 'cut' | 'transmute_success' | 'transmute_fail' | 'arcane_victory';
  targetSide?: 'top' | 'bottom' | 'center';
}

interface TableParticleOverlayProps {
  ambientMagic: number;
  maxAmbient: number;
  isSurging?: boolean;
  arena?: ArenaId;
  burstEvent?: TableParticleBurst | null;
  particleOnlyMode?: boolean;
}

interface AmbientEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  pulseSpeed: number;
  hueOffset: number;
  kind: 'ember' | 'dust';
}

interface BurstSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  drag: number;
  color: string;
  glow: string;
  gravity: number;
}

function getArenaHueRange(arena: ArenaId): [number, number] {
  switch (arena) {
    case 'welters_arena':
      return [195, 42]; // Cobalt spark + gold ember
    case 'fillory_clearing':
      return [125, 46]; // Emerald pollen + golden sunlight
    case 'dean_foggs_office':
      return [28, 42]; // Cognac amber + warm brass
    case 'neitherlands_plaza':
      return [215, 265]; // Starlit cyan + planar indigo
    case 'castle_whitespire':
      return [348, 44]; // Crimson ruby + royal gold
    case 'order_library':
      return [40, 48]; // Candlelit antique gold
    case 'brakebills_mahogany':
    default:
      return [26, 46]; // Warm mahogany embers & gold dust
  }
}

const TableParticleOverlayInner: React.FC<TableParticleOverlayProps> = ({
  ambientMagic,
  maxAmbient,
  isSurging = false,
  arena = 'brakebills_mahogany',
  burstEvent,
  particleOnlyMode = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const magicRef = useRef<{ current: number; max: number }>({ current: ambientMagic, max: maxAmbient });
  const surgingRef = useRef<boolean>(isSurging);
  const arenaRef = useRef<ArenaId>(arena);
  const particleOnlyRef = useRef<boolean>(particleOnlyMode);
  const burstSparksRef = useRef<BurstSpark[]>([]);
  const sizeRef = useRef<{ width: number; height: number }>({ width: 800, height: 500 });
  const wakeBurstRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    magicRef.current = { current: ambientMagic, max: maxAmbient };
  }, [ambientMagic, maxAmbient]);

  useEffect(() => {
    surgingRef.current = isSurging;
  }, [isSurging]);

  useEffect(() => {
    arenaRef.current = arena;
  }, [arena]);

  useEffect(() => {
    particleOnlyRef.current = particleOnlyMode;
  }, [particleOnlyMode]);

  // Spawn reactive burst sparks on card draws, cuts, deals, transmutations, and arcane victory
  useEffect(() => {
    if (!burstEvent || isDocumentHidden()) return;
    const { width, height } = sizeRef.current;
    if (width <= 0 || height <= 0) return;

    const sparks = burstSparksRef.current;
    const deckX = width * 0.34;
    const cutX = width * 0.66;
    const centerY = height * 0.5;
    const targetY =
      burstEvent.targetSide === 'top'
        ? height * 0.17
        : burstEvent.targetSide === 'bottom'
        ? height * 0.83
        : centerY;

    if (burstEvent.type === 'deal') {
      for (let i = 0; i < 30; i++) {
        const toTop = i % 2 === 0;
        const destY = toTop ? height * 0.18 : height * 0.82;
        const destX = width * (0.42 + Math.random() * 0.16);
        const dx = destX - deckX;
        const dy = destY - centerY;
        const speed = 0.04 + Math.random() * 0.04;
        sparks.push({
          x: deckX + (Math.random() - 0.5) * 24,
          y: centerY + (Math.random() - 0.5) * 24,
          vx: dx * speed + (Math.random() - 0.5) * 1.4,
          vy: dy * speed + (Math.random() - 0.5) * 1.4,
          radius: Math.random() * 2.4 + 1.1,
          alpha: 0.95,
          decay: 0.015 + Math.random() * 0.01,
          drag: 0.97,
          color: Math.random() > 0.35 ? 'rgba(251, 191, 36, 1)' : 'rgba(254, 240, 138, 1)',
          glow: 'rgba(245, 158, 11, 0.72)',
          gravity: 0,
        });
      }
    } else if (burstEvent.type === 'draw' || burstEvent.type === 'cut') {
      const originX = burstEvent.type === 'cut' ? cutX : deckX;
      const isCut = burstEvent.type === 'cut';
      for (let i = 0; i < 22; i++) {
        const destX = width * (0.44 + Math.random() * 0.12);
        const dx = destX - originX;
        const dy = targetY - centerY;
        const speed = 0.045 + Math.random() * 0.045;
        sparks.push({
          x: originX + (Math.random() - 0.5) * 18,
          y: centerY + (Math.random() - 0.5) * 18,
          vx: dx * speed + (Math.random() - 0.5) * 1.8,
          vy: dy * speed + (Math.random() - 0.5) * 1.8,
          radius: Math.random() * 2.5 + 1.0,
          alpha: 0.95,
          decay: 0.02 + Math.random() * 0.012,
          drag: 0.96,
          color: isCut
            ? Math.random() > 0.4
              ? 'rgba(52, 211, 153, 1)'
              : 'rgba(251, 191, 36, 1)'
            : Math.random() > 0.35
            ? 'rgba(252, 211, 77, 1)'
            : 'rgba(245, 158, 11, 1)',
          glow: isCut ? 'rgba(16, 185, 129, 0.72)' : 'rgba(245, 158, 11, 0.72)',
          gravity: -0.02,
        });
      }
    } else if (burstEvent.type === 'transmute_success') {
      const originX = width * 0.5 + (Math.random() - 0.5) * 60;
      for (let i = 0; i < 40; i++) {
        const angle = (Math.PI * 2 * i) / 40 + (Math.random() - 0.5) * 0.3;
        const speed = 1.6 + Math.random() * 4.2;
        const isViolet = Math.random() > 0.45;
        sparks.push({
          x: originX + (Math.random() - 0.5) * 28,
          y: targetY + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          radius: Math.random() * 3.0 + 1.2,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.012,
          drag: 0.96,
          color: isViolet ? 'rgba(192, 132, 252, 1)' : 'rgba(251, 191, 36, 1)',
          glow: isViolet ? 'rgba(168, 85, 247, 0.75)' : 'rgba(245, 158, 11, 0.75)',
          gravity: -0.035,
        });
      }
    } else if (burstEvent.type === 'transmute_fail') {
      const originX = width * 0.5;
      for (let i = 0; i < 30; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.0 + Math.random() * 4.5;
        const isCrimson = Math.random() > 0.35;
        sparks.push({
          x: originX + (Math.random() - 0.5) * 32,
          y: targetY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: Math.random() * 2.6 + 1.0,
          alpha: 0.95,
          decay: 0.02 + Math.random() * 0.015,
          drag: 0.94,
          color: isCrimson ? 'rgba(248, 113, 113, 1)' : 'rgba(192, 132, 252, 1)',
          glow: isCrimson ? 'rgba(239, 68, 68, 0.75)' : 'rgba(147, 51, 234, 0.72)',
          gravity: 0.04,
        });
      }
    } else if (burstEvent.type === 'arcane_victory') {
      const victoryPalette = [
        { color: 'rgba(253, 224, 71, 1)', glow: 'rgba(245, 158, 11, 0.75)' },
        { color: 'rgba(251, 191, 36, 1)', glow: 'rgba(217, 119, 6, 0.75)' },
        { color: 'rgba(192, 132, 252, 1)', glow: 'rgba(168, 85, 247, 0.75)' },
        { color: 'rgba(110, 231, 183, 1)', glow: 'rgba(16, 185, 129, 0.72)' },
        { color: 'rgba(255, 251, 235, 1)', glow: 'rgba(253, 224, 71, 0.75)' },
      ];

      const centerX = width * 0.5;
      for (let i = 0; i < 60; i++) {
        const angle = (Math.PI * 2 * i) / 60 + (Math.random() - 0.5) * 0.25;
        const speed = 2.2 + Math.random() * 6.2;
        const sw = victoryPalette[i % victoryPalette.length];
        sparks.push({
          x: centerX + (Math.random() - 0.5) * 24,
          y: centerY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.1,
          radius: Math.random() * 3.4 + 1.5,
          alpha: 1,
          decay: 0.009 + Math.random() * 0.008,
          drag: 0.972,
          color: sw.color,
          glow: sw.glow,
          gravity: 0.025,
        });
      }

      [width * 0.22, width * 0.78].forEach((fx, sideIdx) => {
        for (let i = 0; i < 22; i++) {
          const inward = sideIdx === 0 ? 1 : -1;
          const sw = victoryPalette[(i + sideIdx) % victoryPalette.length];
          sparks.push({
            x: fx + (Math.random() - 0.5) * 20,
            y: height * 0.82,
            vx: inward * (0.6 + Math.random() * 2.8) + (Math.random() - 0.5) * 1.6,
            vy: -(4.2 + Math.random() * 4.5),
            radius: Math.random() * 2.8 + 1.4,
            alpha: 1,
            decay: 0.009 + Math.random() * 0.007,
            drag: 0.98,
            color: sw.color,
            glow: sw.glow,
            gravity: 0.06,
          });
        }
      });
    }

    const maxCap = burstEvent.type === 'arcane_victory' ? 240 : 160;
    if (sparks.length > maxCap) {
      sparks.splice(0, sparks.length - maxCap);
    }
    wakeBurstRef.current?.();
  }, [burstEvent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const spriteCache = new GlowSpriteCache(48);
    const prefersReducedMotion = prefersReducedMotionMedia();
    let qualityProfile = getQualityProfile();

    const updateCanvasSize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = getCappedDpr(qualityProfile.dprCap);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      sizeRef.current = { width: w, height: h };
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const unsubscribeQuality = subscribeGraphicsQuality((_, resolved) => {
      qualityProfile = getQualityProfile(resolved);
      updateCanvasSize();
    });

    updateCanvasSize();
    const resizeObserver = new ResizeObserver(updateCanvasSize);
    resizeObserver.observe(parent);

    // Persistent pool of 68 magical dust motes & glowing embers
    const MAX_POOL = 68;
    const embers: AmbientEmber[] = Array.from({ length: MAX_POOL }, (_, idx) => ({
      x: Math.random() * sizeRef.current.width,
      y: Math.random() * sizeRef.current.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(Math.random() * 0.55 + 0.14),
      radius: idx % 3 === 0 ? Math.random() * 2.1 + 1.3 : Math.random() * 1.4 + 0.6,
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.015 + Math.random() * 0.025,
      hueOffset: idx % 2,
      kind: idx % 3 === 0 ? 'ember' : 'dust',
    }));

    let rafId = 0;
    let lastFrameMs = 0;

    const render = (now: number) => {
      if (isDocumentHidden()) {
        rafId = 0;
        return;
      }

      const sparks = burstSparksRef.current;
      const isBurstOrSurge = sparks.length > 0 || surgingRef.current;
      const minIntervalMs = isBurstOrSurge ? qualityProfile.activeFrameMs : qualityProfile.idleFrameMs;
      if (lastFrameMs !== 0 && now - lastFrameMs < minIntervalMs) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const rawDt = lastFrameMs === 0 ? 16.667 : now - lastFrameMs;
      lastFrameMs = now;
      const dtScale = prefersReducedMotion ? 0 : Math.min(2.6, Math.max(0.5, rawDt / 16.667));

      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      const safeMax = Math.max(1, magicRef.current.max);
      const ratio = Math.max(0, Math.min(1, magicRef.current.current / safeMax));
      const surging = surgingRef.current;
      const particleOnly = particleOnlyRef.current;
      const [hueA, hueB] = getArenaHueRange(arenaRef.current);

      const scaledPool = Math.max(16, Math.round(MAX_POOL * qualityProfile.particleScale));
      const activeCount = particleOnly
        ? ratio <= 0
          ? 6
          : Math.min(MAX_POOL, Math.floor(10 + ratio * (scaledPool - 10)))
        : Math.min(MAX_POOL, Math.floor(10 + ratio * (scaledPool - 10)));
      const speedScale = (0.45 + ratio * 0.95 + (surging ? 0.5 : 0)) * dtScale;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < activeCount; i++) {
        const p = embers[i];
        p.phase += p.pulseSpeed * (0.8 + ratio * 0.6) * dtScale;

        const sway = Math.sin(p.phase * 0.7) * 0.18;
        p.x += (p.vx + sway) * speedScale;
        p.y += p.vy * speedScale;

        if (p.y < -8) {
          p.y = height + 6;
          p.x = Math.random() * width;
        }
        if (p.x < -8) p.x = width + 6;
        if (p.x > width + 8) p.x = -6;

        const shimmer = 0.45 + 0.55 * (Math.sin(p.phase) * 0.5 + 0.5);
        const clarityMult = particleOnly ? 1.18 : 1;
        const alpha = Math.min(
          0.95,
          shimmer * (0.16 + ratio * 0.62) * (p.kind === 'ember' ? 1 : 0.78) * clarityMult
        );

        let hue = p.hueOffset === 0 ? hueA : hueB;
        if (surging && i % 3 === 0) {
          hue = 285;
        } else if ((particleOnly ? ratio < 0.4 : ratio < 0.25) && p.kind === 'ember') {
          hue = ratio < 0.2 ? 6 : 16;
        } else if (particleOnly && ratio >= 0.6 && i % 4 === 0) {
          hue = 46;
        }

        const radius = p.radius * (0.8 + ratio * 0.45) * (particleOnly ? 1.12 : 1);
        const sat = p.kind === 'ember' ? 92 : 78;
        const light = p.kind === 'ember' ? Math.round((64 + ratio * 12) / 4) * 4 : 74;
        const coreColor = `hsla(${hue}, ${sat}%, ${light}%, 1)`;

        if (p.kind === 'ember' && ratio > 0.12) {
          const glowColor = `hsla(${hue}, 95%, 58%, 0.58)`;
          const sprite = spriteCache.getSprite(coreColor, glowColor, 32);
          if (sprite) {
            const glowSize = radius * (particleOnly ? 7.6 : 6.4);
            ctx.globalAlpha = alpha;
            ctx.drawImage(sprite, p.x - glowSize * 0.5, p.y - glowSize * 0.5, glowSize, glowSize);
            continue;
          }
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = coreColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render reactive burst sparks with luminous additive glow sprites (single draw call per spark)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        const dragStep = dtScale === 1 ? s.drag : Math.pow(s.drag, dtScale);
        s.vx *= dragStep;
        s.vy = s.vy * dragStep + s.gravity * dtScale;
        s.x += s.vx * dtScale;
        s.y += s.vy * dtScale;
        s.alpha -= s.decay * dtScale;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const clampedAlpha = Math.max(0, Math.min(1, s.alpha));
        const sprite = spriteCache.getSprite(s.color, s.glow, 32);
        if (sprite) {
          const size = s.radius * 7.6;
          ctx.globalAlpha = clampedAlpha;
          ctx.drawImage(sprite, s.x - size * 0.5, s.y - size * 0.5, size, size);
        } else {
          ctx.globalAlpha = clampedAlpha;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      if (!prefersReducedMotion || sparks.length > 0) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && !isDocumentHidden()) {
        lastFrameMs = 0;
        rafId = requestAnimationFrame(render);
      }
    };

    wakeBurstRef.current = startLoop;

    const stopVisibilityWatch = onVisibilityChange((hidden) => {
      if (hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    });

    startLoop();

    return () => {
      wakeBurstRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      stopVisibilityWatch();
      unsubscribeQuality();
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-[5]"
      aria-hidden="true"
    />
  );
};

export const TableParticleOverlay = React.memo(TableParticleOverlayInner);
