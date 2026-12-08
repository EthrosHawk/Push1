import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  GlowSpriteCache,
  getQualityProfile,
  onVisibilityChange,
  prefersReducedMotionMedia,
  subscribeGraphicsQuality,
} from '../utils/perf';

export interface VictorySequenceTrigger {
  id: string;
  winnerName: string;
  variant?: 'arcane' | 'white_lady';
}

export interface RoundWinSweepTrigger {
  id: string;
  winnerName: string;
  themeColor: string;
  winnerSide: 'player' | 'opponent';
}

interface AmbientCanvasProps {
  ambientMagic: number; // 0 to maxAmbient
  maxAmbient?: number;
  isSurging?: boolean;
  victorySequence?: VictorySequenceTrigger | null;
  roundWinSweep?: RoundWinSweepTrigger | null;
  particleOnlyMode?: boolean;
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  maxAlpha: number;
  pulseSpeed: number;
  hue: number;
  symbol?: string;
}

interface CanvasRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  isGain: boolean;
  speed: number;
  isVictory?: boolean;
  customRgb?: string;
}

interface VictoryParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  drag: number;
  gravity: number;
  hue: number;
  sat: number;
  light: number;
  symbol?: string;
  twinklePhase: number;
}

const RUNIC_SYMBOLS = ['ᚦ', 'ᚱ', 'ᚨ', 'ᛃ', 'ᛈ', 'ᛇ', 'ᛉ', 'ᛊ', 'ᛏ', 'ᛖ', 'ᛗ', 'ᛚ', 'ᛞ', 'ᛟ', '✧', '✦', '⚝'];
const SWEEP_RUNES = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᛉ', 'ᛟ', '✦', '✧'];

function hexToRgbComponents(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return [245, 158, 11];
  }
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function hexToHslHue(hex: string): number {
  const [rRaw, gRaw, bRaw] = hexToRgbComponents(hex);
  const r = rRaw / 255;
  const g = gRaw / 255;
  const b = bRaw / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return 42;
  let hue = 0;
  if (max === r) hue = ((g - b) / delta) % 6;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;
  return Math.round((hue * 60 + 360) % 360);
}

const AmbientCanvasInner: React.FC<AmbientCanvasProps> = ({
  ambientMagic,
  maxAmbient = 3000,
  isSurging = false,
  victorySequence = null,
  roundWinSweep = null,
  particleOnlyMode = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevMagicRef = useRef<number>(ambientMagic);
  const ripplesRef = useRef<CanvasRipple[]>([]);
  const victoryParticlesRef = useRef<VictoryParticle[]>([]);
  const victoryGlowRef = useRef<number>(0);

  const magicStateRef = useRef({ ambientMagic, maxAmbient, isSurging, particleOnlyMode });
  useEffect(() => {
    magicStateRef.current = { ambientMagic, maxAmbient, isSurging, particleOnlyMode };
  }, [ambientMagic, maxAmbient, isSurging, particleOnlyMode]);

  // Spawn canvas ripples on magic shifts
  useEffect(() => {
    const delta = ambientMagic - prevMagicRef.current;
    if (Math.abs(delta) >= 15) {
      const isGain = delta > 0;
      const width = window.innerWidth;
      const height = window.innerHeight;

      ripplesRef.current.push({
        x: width / 2,
        y: height * 0.46,
        radius: 10,
        maxRadius: Math.max(width, height) * 0.65,
        alpha: 0.85,
        isGain,
        speed: isGain ? 8 : 11,
      });

      ripplesRef.current.push({
        x: width / 2,
        y: height * 0.46,
        radius: 2,
        maxRadius: Math.max(width, height) * 0.55,
        alpha: 0.7,
        isGain,
        speed: isGain ? 6 : 9,
      });
    }
    prevMagicRef.current = ambientMagic;
  }, [ambientMagic]);

  // Trigger round-win ambient light burst & theme-colored runic particles on the canvas
  useEffect(() => {
    if (!roundWinSweep) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const cx = width * 0.5;
    const cy = roundWinSweep.winnerSide === 'player' ? height * 0.58 : height * 0.4;
    const [r, g, b] = hexToRgbComponents(roundWinSweep.themeColor);
    const customRgb = `${r}, ${g}, ${b}`;
    const baseHue = hexToHslHue(roundWinSweep.themeColor);

    ripplesRef.current.push({
      x: cx,
      y: cy,
      radius: 16,
      maxRadius: Math.max(width, height) * 0.78,
      alpha: 0.92,
      isGain: true,
      speed: 10.5,
      customRgb,
    });
    ripplesRef.current.push({
      x: cx,
      y: cy,
      radius: 4,
      maxRadius: Math.max(width, height) * 0.62,
      alpha: 0.8,
      isGain: true,
      speed: 8.0,
      customRgb,
    });

    for (let i = 0; i < 40; i++) {
      const angle = (Math.PI * 2 * i) / 40 + (Math.random() - 0.5) * 0.2;
      const speed = 2.0 + Math.random() * 5.8;
      const isRune = i % 3 === 0;
      const hue = i % 4 === 0 ? 45 : (baseHue + (Math.random() - 0.5) * 18 + 360) % 360;
      victoryParticlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 26,
        y: cy + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.4,
        radius: isRune ? Math.random() * 2.1 + 2.0 : Math.random() * 2.6 + 1.3,
        alpha: 0.98,
        decay: 0.011 + Math.random() * 0.008,
        drag: 0.968,
        gravity: 0.015,
        hue,
        sat: 90,
        light: 66 + Math.random() * 14,
        symbol: isRune ? RUNIC_SYMBOLS[Math.floor(Math.random() * RUNIC_SYMBOLS.length)] : undefined,
        twinklePhase: Math.random() * Math.PI * 2,
      });
    }
  }, [roundWinSweep]);

  // Trigger screen-wide Arcane Victory firework sequence utilizing the canvas particle & ripple system
  useEffect(() => {
    if (!victorySequence) {
      victoryParticlesRef.current = [];
      victoryGlowRef.current = 0;
      return;
    }

    const timers: number[] = [];
    const isWhiteLady = victorySequence.variant === 'white_lady';
    victoryGlowRef.current = isWhiteLady ? 1.15 : 1;

    const spawnBloom = (
      xRatio: number,
      yRatio: number,
      count: number,
      speedMult: number,
      withRipple: boolean
    ) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const cx = width * xRatio;
      const cy = height * yRatio;
      const hues = isWhiteLady
        ? [152, 160, 46, 170, 50, 145]
        : [44, 48, 276, 155, 38, 290];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = (2.4 + Math.random() * 6.8) * speedMult;
        const isRune = i % 4 === 0;
        const hue = hues[i % hues.length];
        const isIvoryPearl = isWhiteLady && i % 3 === 0;

        victoryParticlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 18,
          y: cy + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (isWhiteLady ? 1.35 : 0.9),
          radius: isRune ? Math.random() * 2.4 + 2.1 : Math.random() * 2.8 + 1.4,
          alpha: 1,
          decay: isWhiteLady ? 0.0046 + Math.random() * 0.0048 : 0.0055 + Math.random() * 0.0055,
          drag: isWhiteLady ? 0.979 : 0.976,
          gravity: isWhiteLady ? 0.016 : 0.032,
          hue: isIvoryPearl ? 48 : hue,
          sat: isIvoryPearl ? 32 : hue === 276 || hue === 290 ? 88 : isWhiteLady ? 78 : 94,
          light: isIvoryPearl ? 92 + Math.random() * 6 : 66 + Math.random() * 14,
          symbol: isRune ? RUNIC_SYMBOLS[Math.floor(Math.random() * RUNIC_SYMBOLS.length)] : undefined,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }

      if (withRipple) {
        ripplesRef.current.push({
          x: cx,
          y: cy,
          radius: 12,
          maxRadius: Math.max(width, height) * (isWhiteLady ? 0.9 : 0.82),
          alpha: 0.95,
          isGain: true,
          speed: isWhiteLady ? 8.8 : 9.5,
          isVictory: true,
          customRgb: isWhiteLady ? '167, 243, 208' : undefined,
        });
      }
    };

    spawnBloom(0.5, 0.48, isWhiteLady ? 82 : 72, 1.15, true);

    timers.push(
      window.setTimeout(() => {
        spawnBloom(0.24, 0.3, 46, 0.95, true);
        spawnBloom(0.76, 0.3, 46, 0.95, false);
      }, 280)
    );

    timers.push(
      window.setTimeout(() => {
        spawnBloom(0.18, 0.72, 38, 0.9, false);
        spawnBloom(0.82, 0.72, 38, 0.9, false);
        spawnBloom(0.5, 0.36, 56, 1.05, true);
      }, 620)
    );

    timers.push(
      window.setTimeout(() => {
        spawnBloom(0.36, 0.24, 44, 1.0, false);
        spawnBloom(0.64, 0.24, 44, 1.0, true);
      }, 1020)
    );

    timers.push(
      window.setTimeout(() => {
        spawnBloom(0.5, 0.5, isWhiteLady ? 70 : 60, 1.1, true);
      }, 1450)
    );

    if (isWhiteLady) {
      timers.push(
        window.setTimeout(() => {
          spawnBloom(0.3, 0.44, 42, 0.95, false);
          spawnBloom(0.7, 0.44, 42, 0.95, true);
        }, 1880)
      );
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [victorySequence]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = prefersReducedMotionMedia();
    const glowSprites = new GlowSpriteCache(96);
    let qualityProfile = getQualityProfile();
    const unsubscribeQuality = subscribeGraphicsQuality((_, resolved) => {
      qualityProfile = getQualityProfile(resolved);
    });

    // Offscreen room vignette cache so we don't recompute full-screen radial gradients every frame
    const bgCacheCanvas = document.createElement('canvas');
    const bgCacheCtx = bgCacheCanvas.getContext('2d');
    let cachedBgKey = '';

    let animationId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      cachedBgKey = '';
    };
    window.addEventListener('resize', handleResize);

    const particles: Particle[] = [];
    const maxParticles = 42;

    for (let i = 0; i < maxParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.5 + 1.2,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -Math.random() * 0.5 - 0.15,
        alpha: Math.random() * 0.6,
        maxAlpha: Math.random() * 0.5 + 0.35,
        pulseSpeed: Math.random() * 0.02 + 0.01,
        hue: 35 + Math.random() * 20,
        symbol: Math.random() > 0.62 ? RUNIC_SYMBOLS[Math.floor(Math.random() * RUNIC_SYMBOLS.length)] : undefined,
      });
    }

    let surgeAlpha = 0;
    let lastFrameTs = performance.now();
    let isDisposed = false;

    const render = (now: number) => {
      if (isDisposed || document.hidden) {
        animationId = 0;
        return;
      }

      const hasHighAction =
        ripplesRef.current.length > 0 ||
        victoryParticlesRef.current.length > 0 ||
        victoryGlowRef.current > 0.01 ||
        magicStateRef.current.isSurging;

      // Adaptive cadence tuned to current graphics tier
      const targetInterval = hasHighAction ? qualityProfile.activeFrameMs : qualityProfile.idleFrameMs;
      const rawDelta = now - lastFrameTs;
      if (rawDelta < targetInterval) {
        animationId = requestAnimationFrame(render);
        return;
      }
      const stepScale = Math.min(2.6, Math.max(0.5, rawDelta / 16.667));
      lastFrameTs = now;

      ctx.clearRect(0, 0, width, height);

      const {
        ambientMagic: curMagic,
        maxAmbient: curMax,
        isSurging: surging,
        particleOnlyMode: particleOnly,
      } = magicStateRef.current;

      const safeMax = Math.max(1, curMax);
      const magicRatio = Math.max(0, Math.min(safeMax, curMagic)) / safeMax;

      if (victoryGlowRef.current > 0.01 || victoryParticlesRef.current.length > 0) {
        if (victoryGlowRef.current > 0.01) {
          const glowAlpha = victoryGlowRef.current * 0.34;
          const vicGlow = ctx.createRadialGradient(
            width / 2,
            height * 0.46,
            20,
            width / 2,
            height * 0.46,
            Math.max(width, height) * 0.72
          );
          vicGlow.addColorStop(0, `rgba(253, 224, 71, ${glowAlpha})`);
          vicGlow.addColorStop(0.45, `rgba(168, 85, 247, ${glowAlpha * 0.58})`);
          vicGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = vicGlow;
          ctx.fillRect(0, 0, width, height);
          victoryGlowRef.current *= Math.pow(0.986, stepScale);
        }
      } else if (bgCacheCtx) {
        const quantizedRatio = Math.round(magicRatio * 20) / 20;
        const bgKey = `${width}x${height}_${quantizedRatio}`;
        if (cachedBgKey !== bgKey) {
          bgCacheCanvas.width = width;
          bgCacheCanvas.height = height;
          const roomGlow = bgCacheCtx.createRadialGradient(
            width / 2,
            height * 0.45,
            50,
            width / 2,
            height * 0.45,
            Math.max(width, height) * 0.75
          );
          const centerLightAlpha = 0.08 + quantizedRatio * 0.22;
          const vignetteDarkAlpha = 0.85 - quantizedRatio * 0.35;
          roomGlow.addColorStop(0, `rgba(245, 158, 11, ${centerLightAlpha})`);
          roomGlow.addColorStop(0.5, `rgba(40, 25, 15, ${centerLightAlpha * 0.5})`);
          roomGlow.addColorStop(1, `rgba(6, 4, 3, ${vignetteDarkAlpha})`);
          bgCacheCtx.clearRect(0, 0, width, height);
          bgCacheCtx.fillStyle = roomGlow;
          bgCacheCtx.fillRect(0, 0, width, height);
          cachedBgKey = bgKey;
        }
        ctx.drawImage(bgCacheCanvas, 0, 0);
      }

      if (surging || surgeAlpha > 0.01) {
        if (surging) surgeAlpha = Math.min(0.65, surgeAlpha + 0.15 * stepScale);
        else surgeAlpha *= Math.pow(0.85, stepScale);

        ctx.fillStyle = `rgba(220, 38, 38, ${surgeAlpha * 0.35})`;
        ctx.fillRect(0, 0, width, height);

        ctx.strokeStyle = `rgba(254, 202, 202, ${surgeAlpha * 0.7})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let curX = 0;
        let curY = height * 0.5 + (Math.random() - 0.5) * 80;
        ctx.moveTo(curX, curY);
        while (curX < width) {
          curX += Math.random() * 40 + 20;
          curY += (Math.random() - 0.5) * 60;
          ctx.lineTo(curX, curY);
        }
        ctx.stroke();
      }

      // Render Active Ambient & Victory Ripples without expensive shadowBlur
      const currentRipples = ripplesRef.current;
      for (let rIdx = currentRipples.length - 1; rIdx >= 0; rIdx--) {
        const rip = currentRipples[rIdx];
        rip.radius += rip.speed * stepScale;
        const progress = rip.radius / rip.maxRadius;
        rip.alpha = Math.max(0, 1 - progress);

        if (rip.alpha <= 0.01 || rip.radius >= rip.maxRadius) {
          currentRipples.splice(rIdx, 1);
          continue;
        }

        const rgb = rip.customRgb
          ? rip.customRgb
          : rip.isVictory
          ? '253, 224, 71'
          : rip.isGain
          ? '251, 191, 36'
          : '239, 68, 68';
        const baseW = rip.customRgb || !rip.isGain ? 3.2 : rip.isVictory ? 3 : 2.5;

        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        // Wide soft aura ring + crisp inner ring
        ctx.strokeStyle = `rgba(${rgb}, ${(rip.alpha * 0.24).toFixed(3)})`;
        ctx.lineWidth = baseW * 3.2;
        ctx.stroke();

        ctx.strokeStyle = `rgba(${rgb}, ${(rip.alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = baseW;
        ctx.stroke();
      }

      // Render floating ambient particles and luminous cached runes
      const scaledPool = Math.max(8, Math.round(maxParticles * qualityProfile.particleScale));
      const activeParticleLimit = particleOnly
        ? magicRatio <= 0
          ? 5
          : Math.min(maxParticles, Math.floor(8 + magicRatio * (scaledPool - 8)))
        : Math.min(maxParticles, Math.floor(8 + magicRatio * (scaledPool - 8)));

      for (let i = 0; i < activeParticleLimit; i++) {
        const p = particles[i];

        if (!reducedMotion) {
          const velocityFactor = (particleOnly ? 0.38 + magicRatio * 0.85 : 0.5 + magicRatio * 0.5) * stepScale;
          p.x += p.vx * velocityFactor;
          p.y += p.vy * velocityFactor;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          p.alpha += p.pulseSpeed * stepScale;
        }

        const baseAlpha = (Math.sin(p.alpha) * 0.5 + 0.5) * p.maxAlpha * (0.2 + magicRatio * 0.8);
        const currentAlpha = particleOnly ? Math.min(0.95, baseAlpha * 1.28) : baseAlpha;
        const hueBucket =
          particleOnly && magicRatio < 0.4
            ? magicRatio < 0.2
              ? 8
              : 16
            : Math.round(p.hue / 10) * 10;

        if (p.symbol) {
          const runeSprite = glowSprites.getRuneSprite(
            p.symbol,
            `hsla(${hueBucket}, 90%, 72%, 1)`,
            `hsla(${hueBucket}, 95%, 58%, 0.34)`,
            24
          );
          if (runeSprite) {
            const drawSize = p.radius * (particleOnly ? 13 : 11.5);
            ctx.globalAlpha = currentAlpha * 0.86;
            ctx.drawImage(runeSprite, p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);
          }
        } else {
          const r = p.radius * (particleOnly ? 1.15 : 1);
          const sprite = glowSprites.getSprite(
            `hsla(${hueBucket}, 92%, 74%, 1)`,
            `hsla(${hueBucket}, 95%, 56%, 0.42)`,
            28
          );
          if (sprite) {
            const drawSize = r * 4.8;
            ctx.globalAlpha = currentAlpha;
            ctx.drawImage(sprite, p.x - drawSize * 0.5, p.y - drawSize * 0.5, drawSize, drawSize);
          }
        }
      }
      ctx.globalAlpha = 1;

      // Render Screen-Wide Arcane Victory Celebratory Runes & Fireworks
      const vicParticles = victoryParticlesRef.current;
      for (let i = vicParticles.length - 1; i >= 0; i--) {
        const vp = vicParticles[i];
        const dragPow = Math.pow(vp.drag, stepScale);
        vp.vx *= dragPow;
        vp.vy = vp.vy * dragPow + vp.gravity * stepScale;
        vp.x += vp.vx * stepScale;
        vp.y += vp.vy * stepScale;
        vp.alpha -= vp.decay * stepScale;
        vp.twinklePhase += 0.14 * stepScale;

        if (vp.alpha <= 0.02) {
          vicParticles.splice(i, 1);
          continue;
        }

        const twinkle = 0.65 + 0.35 * Math.sin(vp.twinklePhase);
        const drawAlpha = Math.max(0, Math.min(1, vp.alpha * twinkle));
        const hueBucket = Math.round(vp.hue / 15) * 15;

        if (vp.symbol) {
          const runeSprite = glowSprites.getRuneSprite(
            vp.symbol,
            `hsla(${hueBucket}, ${vp.sat}%, ${Math.round(vp.light / 10) * 10}%, 1)`,
            `hsla(${hueBucket}, 95%, 58%, 0.42)`,
            24
          );
          if (runeSprite) {
            const drawSize = vp.radius * 12.5;
            ctx.globalAlpha = drawAlpha;
            ctx.drawImage(runeSprite, vp.x - drawSize * 0.5, vp.y - drawSize * 0.5, drawSize, drawSize);
          }
        } else {
          const sprite = glowSprites.getSprite(
            `hsla(${hueBucket}, ${vp.sat}%, ${Math.round(vp.light / 10) * 10}%, 1)`,
            `hsla(${hueBucket}, 95%, 58%, 0.48)`,
            28
          );
          if (sprite) {
            const drawSize = vp.radius * 5.2;
            ctx.globalAlpha = drawAlpha;
            ctx.drawImage(sprite, vp.x - drawSize * 0.5, vp.y - drawSize * 0.5, drawSize, drawSize);
          }
        }
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion) {
        animationId = requestAnimationFrame(render);
      }
    };

    const startIfVisible = () => {
      if (isDisposed || document.hidden || animationId) return;
      lastFrameTs = performance.now() - 32;
      animationId = requestAnimationFrame(render);
    };

    const stopVisibility = onVisibilityChange((hidden) => {
      if (hidden) {
        if (animationId) {
          cancelAnimationFrame(animationId);
          animationId = 0;
        }
      } else {
        startIfVisible();
      }
    });

    if (reducedMotion) {
      render(performance.now());
    } else if (!document.hidden) {
      startIfVisible();
    }

    return () => {
      isDisposed = true;
      stopVisibility();
      unsubscribeQuality();
      window.removeEventListener('resize', handleResize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className={`fixed inset-0 pointer-events-none transition-opacity duration-500 ${
          victorySequence ? 'z-[45]' : roundWinSweep ? 'z-[35]' : 'z-0'
        }`}
        style={{ opacity: 0.95 }}
      />

      {/* Framer Motion Round-Win Runic Energy Sweep & Theme Ambient Light Burst */}
      <AnimatePresence>
        {roundWinSweep && (
          <motion.div
            key={roundWinSweep.id}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[42] pointer-events-none overflow-hidden select-none"
          >
            {/* 1. Ambient Light Burst tinted with the winner's avatar themeColor */}
            <motion.div
              initial={{ opacity: 0, scale: 0.35 }}
              animate={{ opacity: [0, 0.78, 0.42, 0], scale: [0.35, 1.05, 1.35, 1.55] }}
              transition={{ duration: 1.45, ease: [0.16, 1, 0.3, 1] }}
              style={{
                background: `radial-gradient(circle at 50% ${
                  roundWinSweep.winnerSide === 'player' ? '60%' : '38%'
                }, ${roundWinSweep.themeColor}88 0%, ${roundWinSweep.themeColor}38 34%, transparent 70%)`,
              }}
              className="absolute inset-0 will-change-transform"
            />

            {/* 2. Sweeping Runic Energy Ribbon gliding across the duel table */}
            <motion.div
              initial={{ x: '-115%', opacity: 0 }}
              animate={{ x: '115%', opacity: [0, 0.95, 0.95, 0] }}
              transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${roundWinSweep.themeColor}33 25%, ${roundWinSweep.themeColor}bb 48%, #ffffffe6 50%, ${roundWinSweep.themeColor}bb 52%, ${roundWinSweep.themeColor}33 75%, transparent 100%)`,
                boxShadow: `0 0 48px ${roundWinSweep.themeColor}99`,
              }}
              className="absolute top-[18%] bottom-[18%] w-[44%] -skew-x-12 flex flex-col items-center justify-around py-8 will-change-transform"
            >
              {SWEEP_RUNES.slice(0, 6).map((rune, idx) => (
                <motion.span
                  key={`sweep_rune_${idx}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: [0, 1, 0.7, 0], scale: [0.7, 1.25, 0.95], rotate: idx % 2 === 0 ? 18 : -18 }}
                  transition={{ duration: 0.95, delay: idx * 0.04 }}
                  style={{
                    color: '#ffffff',
                    textShadow: `0 0 12px ${roundWinSweep.themeColor}, 0 0 26px ${roundWinSweep.themeColor}`,
                  }}
                  className="font-cinzel font-bold text-xl sm:text-2xl"
                >
                  {rune}
                </motion.span>
              ))}
            </motion.div>

            {/* 3. Expanding Runic Crest Ring & Radial Glyph Shatter */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                initial={{ scale: 0.25, opacity: 0.95, rotate: 0 }}
                animate={{ scale: 1.75, opacity: 0, rotate: 52 }}
                transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  borderColor: roundWinSweep.themeColor,
                  boxShadow: `0 0 36px ${roundWinSweep.themeColor}cc, inset 0 0 24px ${roundWinSweep.themeColor}77`,
                }}
                className="w-48 h-48 sm:w-64 sm:h-64 rounded-full border-2 border-dashed will-change-transform"
              />

              {SWEEP_RUNES.slice(0, 10).map((rune, idx) => {
                const angle = (Math.PI * 2 * idx) / 10;
                const dist = 155 + (idx % 2) * 45;
                return (
                  <motion.span
                    key={`radial_rune_${idx}`}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 0.5, rotate: 0 }}
                    animate={{
                      x: Math.cos(angle) * dist,
                      y: Math.sin(angle) * dist,
                      opacity: [0, 1, 0.85, 0],
                      scale: [0.6, 1.35, 0.6],
                      rotate: (idx % 2 === 0 ? 1 : -1) * 45,
                    }}
                    transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      color: idx % 3 === 0 ? '#fef3c7' : roundWinSweep.themeColor,
                      textShadow: `0 0 12px ${roundWinSweep.themeColor}, 0 0 22px ${roundWinSweep.themeColor}`,
                    }}
                    className="absolute font-cinzel font-bold text-lg sm:text-2xl will-change-transform"
                  >
                    {rune}
                  </motion.span>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export const AmbientCanvas = React.memo(AmbientCanvasInner);

