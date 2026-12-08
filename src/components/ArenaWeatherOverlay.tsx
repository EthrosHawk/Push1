import React, { useEffect, useRef } from 'react';
import { ArenaId, ArenaWeatherChoice, BurnRoomWeather } from '../types/game';
import {
  GlowSpriteCache,
  getCappedDpr,
  getQualityProfile,
  isDocumentHidden,
  onVisibilityChange,
  prefersReducedMotionMedia,
  subscribeGraphicsQuality,
} from '../utils/perf';
import { soundEngine } from '../utils/audio';

interface ArenaWeatherOverlayProps {
  arena: ArenaId;
  weatherChoice?: ArenaWeatherChoice;
  overrideWeather?: BurnRoomWeather | null;
  ambientMagic: number;
  maxAmbient: number;
  isSurging?: boolean;
  arcaneStrainIntensity?: number;
  enabled?: boolean;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  hue: number;
  rot: number;
  rotSpeed: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  thickness: number;
}

interface RainRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  speed: number;
}

interface SmokeWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

interface WindArc {
  points: Array<{ x: number; y: number }>;
  alpha: number;
  decay: number;
  isGold: boolean;
}

const ArenaWeatherOverlayInner: React.FC<ArenaWeatherOverlayProps> = ({
  arena,
  weatherChoice = 'auto',
  overrideWeather = null,
  ambientMagic,
  maxAmbient,
  isSurging = false,
  arcaneStrainIntensity = 0,
  enabled = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const triggerWeatherOnsetRef = useRef<((weather: BurnRoomWeather | null) => void) | null>(null);
  const stateRef = useRef<{
    arena: ArenaId;
    weatherChoice: ArenaWeatherChoice;
    overrideWeather: BurnRoomWeather | null;
    ambientMagic: number;
    maxAmbient: number;
    isSurging: boolean;
    arcaneStrainIntensity: number;
  }>({
    arena,
    weatherChoice,
    overrideWeather,
    ambientMagic,
    maxAmbient,
    isSurging,
    arcaneStrainIntensity,
  });

  useEffect(() => {
    const prevOverride = stateRef.current.overrideWeather;
    stateRef.current = {
      arena,
      weatherChoice,
      overrideWeather,
      ambientMagic,
      maxAmbient,
      isSurging,
      arcaneStrainIntensity,
    };
    if (overrideWeather !== prevOverride) {
      triggerWeatherOnsetRef.current?.(overrideWeather);
    }
  }, [arena, weatherChoice, overrideWeather, ambientMagic, maxAmbient, isSurging, arcaneStrainIntensity]);

  // Low-frequency barometric pressure rumble when arcaneStrainIntensity exceeds 0.7
  useEffect(() => {
    const active = enabled && !isDocumentHidden();
    soundEngine.updateWeatherPressureRumble(arcaneStrainIntensity, active);
  }, [arcaneStrainIntensity, enabled]);

  useEffect(() => {
    return () => {
      soundEngine.stopWeatherPressureRumble(0.4);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (!enabled) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    const parent = canvas.parentElement;
    if (!parent) return;

    const sizeRef = { width: 800, height: 500 };
    const spriteCache = new GlowSpriteCache(48);
    let qualityProfile = getQualityProfile();
    let cachedHeatGrad: CanvasGradient | null = null;
    let cachedHeatH = 0;

    // Pre-allocated pools for smooth transitions across arena changes & arcane strain surges
    const MAX_MOTES = 140;
    const motes: DustMote[] = Array.from({ length: MAX_MOTES }, () => ({
      x: Math.random() * sizeRef.width,
      y: Math.random() * sizeRef.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.35 - 0.12,
      size: Math.random() * 2.2 + 0.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.012 + Math.random() * 0.022,
      hue: Math.random() * 60,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.03,
    }));

    const MAX_DROPS = 190;
    const drops: RainDrop[] = Array.from({ length: MAX_DROPS }, () => ({
      x: Math.random() * sizeRef.width,
      y: Math.random() * sizeRef.height,
      len: 12 + Math.random() * 18,
      speed: 5.5 + Math.random() * 4.5,
      alpha: 0.16 + Math.random() * 0.32,
      thickness: Math.random() > 0.7 ? 1.4 : 0.9,
    }));

    const ripples: RainRipple[] = [];

    const wisps: SmokeWisp[] = Array.from({ length: 12 }, (_, i) => ({
      x: (i / 12) * sizeRef.width + Math.random() * 60,
      y: Math.random() * sizeRef.height,
      vx: 0.22 + Math.random() * 0.25,
      vy: -0.14 - Math.random() * 0.14,
      radius: 55 + Math.random() * 75,
      alpha: 0.03 + Math.random() * 0.04,
      phase: Math.random() * Math.PI * 2,
    }));

    const arcs: WindArc[] = [];

    const scatterParticlesToBounds = (w: number, h: number) => {
      for (let i = 0; i < motes.length; i++) {
        motes[i].x = Math.random() * w;
        motes[i].y = Math.random() * h;
      }
      for (let i = 0; i < drops.length; i++) {
        drops[i].x = Math.random() * w;
        drops[i].y = Math.random() * h;
      }
      for (let i = 0; i < wisps.length; i++) {
        wisps[i].x = (i / wisps.length) * w + Math.random() * 60;
        wisps[i].y = Math.random() * h;
      }
    };

    let redrawOnResize: (() => void) | null = null;

    const updateSize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = getCappedDpr(qualityProfile.dprCap);
      const prevW = sizeRef.width;
      const prevH = sizeRef.height;
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      sizeRef.width = w;
      sizeRef.height = h;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cachedHeatGrad = null;
      cachedHeatH = 0;
      if ((prevW <= 16 || prevH <= 16) && w > 40 && h > 40) {
        scatterParticlesToBounds(w, h);
      }
      redrawOnResize?.();
    };

    const unsubscribeQuality = subscribeGraphicsQuality((_, resolved) => {
      qualityProfile = getQualityProfile(resolved);
      updateSize();
    });

    updateSize();
    scatterParticlesToBounds(sizeRef.width, sizeRef.height);
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(parent);

    let smoothSurge = 0;
    let smoothStrain = Math.max(
      0,
      Math.min(1, Number.isFinite(stateRef.current.arcaneStrainIntensity) ? stateRef.current.arcaneStrainIntensity : 0)
    );
    let lightningFlash = 0;
    let time = 0;
    let rafId = 0;
    let lastFrameMs = 0;
    const prefersReducedMotion = prefersReducedMotionMedia();

    const rayGradCache = new Map<string, CanvasGradient>();
    const drawDiagonalRays = (
      w: number,
      h: number,
      rayCount: number,
      baseAlpha: number,
      colorA: string,
      colorB: string,
      swaySpeed: number
    ) => {
      const effectiveRays = Math.max(2, Math.round(rayCount * Math.max(0.55, qualityProfile.particleScale)));
      const gradKey = `${h}|${colorA}|${colorB}`;
      let sharedRayGrad = rayGradCache.get(gradKey);
      if (!sharedRayGrad) {
        if (rayGradCache.size > 16) rayGradCache.clear();
        sharedRayGrad = ctx.createLinearGradient(0, 0, 0, h);
        sharedRayGrad.addColorStop(0, colorA.replace('ALPHA', '1'));
        sharedRayGrad.addColorStop(0.55, colorB.replace('ALPHA', '0.55'));
        sharedRayGrad.addColorStop(1, 'rgba(0,0,0,0)');
        rayGradCache.set(gradKey, sharedRayGrad);
      }

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = sharedRayGrad;
      for (let i = 0; i < effectiveRays; i++) {
        const originRatio = 0.08 + (i / Math.max(1, effectiveRays - 1)) * 0.72;
        const sway = Math.sin(time * swaySpeed + i * 1.7) * (w * 0.045);
        const topX = w * originRatio + sway;
        const topW = w * (0.055 + (i % 2) * 0.028);
        const bottomX = topX + w * (0.16 + smoothSurge * 0.06);
        const bottomW = topW * 2.35;

        const pulse = 0.72 + 0.28 * Math.sin(time * (swaySpeed * 1.4) + i * 2.1);
        ctx.globalAlpha = Math.min(0.42, baseAlpha * pulse * (1 + smoothSurge * 0.85));
        ctx.beginPath();
        ctx.moveTo(topX - topW * 0.5, 0);
        ctx.lineTo(topX + topW * 0.5, 0);
        ctx.lineTo(bottomX + bottomW * 0.5, h);
        ctx.lineTo(bottomX - bottomW * 0.5, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };

    const drawGlowMote = (
      x: number,
      y: number,
      r: number,
      alpha: number,
      coreColor: string,
      glowColor: string,
      glowMult: number = 3.2
    ) => {
      if (alpha <= 0.01) return;
      const sprite = spriteCache.getSprite(coreColor, glowColor, 32);
      if (sprite) {
        const size = r * glowMult * 2.25;
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.drawImage(sprite, x - size * 0.5, y - size * 0.5, size, size);
        return;
      }
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const render = (now: number) => {
      if (isDocumentHidden()) {
        rafId = 0;
        return;
      }

      const isHighActivity =
        smoothSurge >= 0.22 ||
        smoothStrain >= 0.35 ||
        ripples.length > 0 ||
        arcs.length > 0 ||
        lightningFlash > 0.005 ||
        Boolean(stateRef.current.overrideWeather);
      const minIntervalMs = isHighActivity ? qualityProfile.activeFrameMs : qualityProfile.idleFrameMs;
      if (lastFrameMs !== 0 && now - lastFrameMs < minIntervalMs) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const rawDt = lastFrameMs === 0 ? 16.667 : now - lastFrameMs;
      lastFrameMs = now;
      const dtScale = prefersReducedMotion ? 0 : Math.min(2.6, Math.max(0.5, rawDt / 16.667));

      const { width: w, height: h } = sizeRef;
      const {
        arena: activeArena,
        weatherChoice: chosenWeather,
        overrideWeather: burnWeather,
        ambientMagic: curMagic,
        maxAmbient: curMax,
        isSurging: surging,
        arcaneStrainIntensity: rawStrain,
      } = stateRef.current;

      const resolvedWeather:
        | 'snowing'
        | 'christmas'
        | 'fire'
        | 'lightning'
        | 'order_library'
        | 'fillory_clearing'
        | 'neitherlands_plaza'
        | 'welters_arena'
        | 'dean_foggs_office'
        | 'castle_whitespire'
        | 'brakebills_mahogany' =
        burnWeather === 'snow'
          ? 'snowing'
          : burnWeather === 'rain'
          ? 'neitherlands_plaza'
          : burnWeather === 'fire'
          ? 'fire'
          : burnWeather === 'lightning'
          ? 'lightning'
          : chosenWeather === 'snowing'
          ? 'snowing'
          : chosenWeather === 'christmas'
          ? 'christmas'
          : chosenWeather === 'library_dust'
          ? 'order_library'
          : chosenWeather === 'fillory_rays'
          ? 'fillory_clearing'
          : chosenWeather === 'neitherlands_rain'
          ? 'neitherlands_plaza'
          : chosenWeather === 'candlelight'
          ? 'brakebills_mahogany'
          : activeArena;

      const safeMax = Math.max(1, curMax);
      const magicRatio = Math.max(0, Math.min(1, curMagic / safeMax));
      const highMagicBoost = magicRatio >= 0.72 ? (magicRatio - 0.72) / 0.28 : 0;
      const targetSurge = burnWeather ? 0.85 : surging ? 1 : highMagicBoost * 0.65;
      const clampedStrain = Math.max(0, Math.min(1, Number.isFinite(rawStrain) ? rawStrain : 0));
      smoothSurge += (targetSurge - smoothSurge) * Math.min(1, 0.08 * Math.max(1, dtScale));
      smoothStrain = prefersReducedMotion
        ? clampedStrain
        : smoothStrain + (clampedStrain - smoothStrain) * Math.min(1, 0.08 * Math.max(1, dtScale));
      const strainDensityMult = 1 + smoothStrain * 0.75;
      const strainChaos = smoothStrain;
      time += (0.016 + smoothSurge * 0.016 + strainChaos * 0.014) * dtScale;

      ctx.clearRect(0, 0, w, h);

      const pScale = qualityProfile.particleScale;

      if (resolvedWeather === 'snowing') {
        const flakeCount = Math.min(
          MAX_MOTES,
          Math.max(16, Math.floor((50 + smoothSurge * 28) * strainDensityMult * pScale))
        );
        const windDrift =
          Math.sin(time * 0.45) * (0.4 + smoothSurge * 1.15 + strainChaos * 1.65) +
          Math.cos(time * 1.9) * strainChaos * 0.95;

        ctx.save();
        for (let i = 0; i < flakeCount; i++) {
          const m = motes[i];
          m.phase += m.speed * (1 + smoothSurge * 0.6 + strainChaos * 0.85) * dtScale;
          m.rot += m.rotSpeed * (0.6 + strainChaos * 1.1) * dtScale;
          m.x += (windDrift + Math.sin(m.phase * (0.9 + strainChaos * 0.5)) * (0.42 + strainChaos * 0.6)) * dtScale;
          m.y += (0.55 + (i % 4) * 0.28) * (1 + smoothSurge * 0.9 + strainChaos * 0.75) * dtScale;

          if (m.y > h + 14) {
            m.y = -12;
            m.x = Math.random() * w;
          }
          if (m.x > w + 14) m.x = -12;
          if (m.x < -14) m.x = w + 12;

          const alpha =
            (0.35 + (i % 3) * 0.14 + smoothSurge * 0.22 + strainChaos * 0.16) *
            (0.65 + 0.35 * Math.sin(m.phase));
          const r = m.size * (0.95 + (i % 3) * 0.32);

          drawGlowMote(
            m.x,
            m.y,
            r,
            Math.min(0.92, alpha),
            'rgba(226, 244, 255, 1)',
            'rgba(186, 230, 253, 0.45)',
            i % 5 === 0 ? 3.4 : 2.2
          );

          if (i % 6 === 0) {
            ctx.save();
            ctx.globalAlpha = Math.min(0.84, alpha * 0.9);
            ctx.translate(m.x, m.y);
            ctx.rotate(m.rot);
            ctx.strokeStyle = 'rgba(240, 249, 255, 1)';
            ctx.lineWidth = 0.85;
            const arm = r * 2.1;
            ctx.beginPath();
            for (let a = 0; a < 3; a++) {
              const ang = (a * Math.PI) / 3;
              const cos = Math.cos(ang) * arm;
              const sin = Math.sin(ang) * arm;
              ctx.moveTo(-cos, -sin);
              ctx.lineTo(cos, sin);
            }
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
      } else if (resolvedWeather === 'fire') {
        // Hellfire / Burn the Room Embers: cached hearth heat haze + rising additive embers
        ctx.save();
        if (!cachedHeatGrad || cachedHeatH !== h) {
          cachedHeatGrad = ctx.createLinearGradient(0, h * 0.48, 0, h);
          cachedHeatGrad.addColorStop(0, 'rgba(0,0,0,0)');
          cachedHeatGrad.addColorStop(0.65, 'rgba(234, 88, 12, 0.085)');
          cachedHeatGrad.addColorStop(1, 'rgba(220, 38, 38, 0.18)');
          cachedHeatH = h;
        }
        const heatPulse = Math.min(1, (0.78 + 0.22 * Math.sin(time * (2.4 + strainChaos * 1.4))) * (1 + strainChaos * 0.22));
        ctx.globalAlpha = heatPulse;
        ctx.fillStyle = cachedHeatGrad;
        ctx.fillRect(0, h * 0.48, w, h * 0.52);
        ctx.globalAlpha = 1;

        const wispLimit = Math.min(wisps.length, Math.max(4, Math.round((7 + strainChaos * 5) * pScale)));
        for (let i = 0; i < wispLimit; i++) {
          const wp = wisps[i];
          wp.phase += (0.018 + smoothSurge * 0.015 + strainChaos * 0.016) * dtScale;
          wp.x += Math.sin(wp.phase * 1.1) * (0.45 + strainChaos * 0.55) * dtScale;
          wp.y -= (0.45 + (i % 3) * 0.16) * (1 + strainChaos * 0.65) * dtScale;
          if (wp.y + wp.radius < 0) {
            wp.y = h + wp.radius * 0.6;
            wp.x = Math.random() * w;
          }
          const wispSprite = spriteCache.getSprite(
            i % 2 === 0 ? 'rgba(251, 146, 60, 1)' : 'rgba(239, 68, 68, 1)',
            'rgba(234, 88, 12, 0.45)',
            64
          );
          if (wispSprite) {
            ctx.globalAlpha = Math.min(0.22, wp.alpha * (1.8 + smoothSurge + strainChaos * 0.7));
            ctx.drawImage(
              wispSprite,
              wp.x - wp.radius,
              wp.y - wp.radius,
              wp.radius * 2,
              wp.radius * 2
            );
          }
        }

        const emberCount = Math.min(
          MAX_MOTES,
          Math.max(20, Math.floor((56 + smoothSurge * 24) * strainDensityMult * pScale))
        );
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (let i = 0; i < emberCount; i++) {
          const m = motes[i];
          m.phase += m.speed * (1.55 + strainChaos * 0.9) * dtScale;
          const sway =
            Math.sin(m.phase * 1.3 + m.y * 0.018) *
            (0.55 + (i % 3) * 0.2) *
            (1 + strainChaos * 0.85);
          const riseSpeed = (0.95 + (i % 5) * 0.36) * (1 + smoothSurge * 0.65 + strainChaos * 0.85);
          m.x += sway * dtScale;
          m.y -= riseSpeed * dtScale;
          if (m.y < -16) {
            m.y = h + 12 + Math.random() * 24;
            m.x = Math.random() * w;
          }
          if (m.x < -14) m.x = w + 12;
          if (m.x > w + 14) m.x = -12;

          const flicker = 0.45 + 0.55 * Math.abs(Math.sin(m.phase * 1.8));
          const fadeTop = Math.max(0.15, Math.min(1, m.y / (h * 0.35)));
          const alpha = flicker * fadeTop * (0.58 + smoothSurge * 0.28 + strainChaos * 0.16);
          const isHotCore = i % 5 === 0;
          const core = isHotCore
            ? 'rgba(254, 240, 138, 1)'
            : i % 3 === 0
            ? 'rgba(251, 146, 60, 1)'
            : 'rgba(248, 113, 113, 1)';
          const glow = isHotCore
            ? 'rgba(251, 191, 36, 0.7)'
            : 'rgba(234, 88, 12, 0.58)';

          drawGlowMote(
            m.x,
            m.y,
            m.size * (isHotCore ? 1.15 : 0.9),
            Math.min(0.95, alpha),
            core,
            glow,
            isHotCore ? 3.8 : 2.8
          );

          if (i % 7 === 0) {
            ctx.globalAlpha = Math.min(0.85, alpha * 0.85);
            ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(m.x, m.y);
            ctx.lineTo(m.x - sway * 3.5, m.y + riseSpeed * 6.5);
            ctx.stroke();
          }
        }
        ctx.restore();
      } else if (resolvedWeather === 'lightning') {
        // Storm Lightning: kinetic wind streaks, forked cyan-violet lightning bolts & subtle sky flash
        ctx.save();
        if (lightningFlash > 0.005) {
          ctx.fillStyle = `rgba(186, 230, 253, ${Math.min(0.18, lightningFlash).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
          lightningFlash = Math.max(0, lightningFlash - 0.018 * Math.max(1, dtScale));
        }

        const streakCount = Math.min(
          MAX_MOTES,
          Math.max(16, Math.floor((30 + smoothSurge * 20) * strainDensityMult * pScale))
        );
        ctx.lineCap = 'round';
        for (let i = 0; i < streakCount; i++) {
          const m = motes[i];
          m.phase += m.speed * (1.6 + strainChaos * 0.9) * dtScale;
          const vx = (2.2 + smoothSurge * 2.4 + strainChaos * 2.2) * (0.75 + (i % 3) * 0.25);
          const vy = (0.65 + (i % 2) * 0.35) * (1 + strainChaos * 0.5);
          m.x += vx * dtScale;
          m.y += vy * dtScale;
          if (m.x > w + 36) {
            m.x = -28;
            m.y = Math.random() * h;
          }
          if (m.y > h + 16) m.y = -12;

          const len = 16 + (i % 4) * 7 + strainChaos * 10;
          const alpha = (0.16 + smoothSurge * 0.22 + strainChaos * 0.16) * (0.55 + 0.45 * Math.sin(m.phase));
          ctx.strokeStyle =
            i % 4 === 0
              ? `rgba(196, 181, 253, ${Math.min(0.85, alpha).toFixed(2)})`
              : `rgba(125, 211, 252, ${Math.min(0.85, alpha).toFixed(2)})`;
          ctx.lineWidth = i % 5 === 0 ? 1.4 : 0.95;
          ctx.beginPath();
          ctx.moveTo(m.x - len, m.y - len * 0.28);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }

        const maxStormArcs = Math.min(8, 5 + Math.round(strainChaos * 3));
        if (
          !prefersReducedMotion &&
          Math.random() < (0.042 + smoothSurge * 0.04 + strainChaos * 0.055) * dtScale &&
          arcs.length < maxStormArcs
        ) {
          const startX = w * (0.1 + Math.random() * 0.8);
          const startY = Math.random() * (h * 0.35);
          const pts = [{ x: startX, y: startY }];
          let cx = startX;
          let cy = startY;
          const segs = 6 + Math.floor(Math.random() * (4 + Math.round(strainChaos * 2)));
          for (let s = 0; s < segs; s++) {
            cx += (Math.random() - 0.48) * (58 + strainChaos * 26);
            cy += 22 + Math.random() * 34;
            pts.push({ x: cx, y: cy });
          }
          arcs.push({
            points: pts,
            alpha: 0.92,
            decay: 0.045,
            isGold: Math.random() > 0.78 - strainChaos * 0.14,
          });
          lightningFlash = Math.min(0.17, 0.12 + strainChaos * 0.05);
        }

        for (let i = arcs.length - 1; i >= 0; i--) {
          const arc = arcs[i];
          arc.alpha -= arc.decay * dtScale;
          if (arc.alpha <= 0.02) {
            arcs.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          arc.points.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.strokeStyle = arc.isGold
            ? `rgba(192, 132, 252, ${(arc.alpha * 0.42).toFixed(2)})`
            : `rgba(56, 189, 248, ${(arc.alpha * 0.45).toFixed(2)})`;
          ctx.lineWidth = 6;
          ctx.stroke();

          ctx.strokeStyle = arc.isGold
            ? `rgba(243, 232, 255, ${arc.alpha.toFixed(2)})`
            : `rgba(224, 242, 254, ${arc.alpha.toFixed(2)})`;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }
        ctx.restore();
      } else if (resolvedWeather === 'christmas') {
        drawDiagonalRays(
          w,
          h,
          4,
          0.075,
          'rgba(253, 230, 138, ALPHA)',
          smoothSurge > 0.45 || strainChaos > 0.55 ? 'rgba(248, 113, 113, ALPHA)' : 'rgba(52, 211, 153, ALPHA)',
          0.32 + strainChaos * 0.18
        );

        const particleCount = Math.min(
          MAX_MOTES,
          Math.max(18, Math.floor((54 + smoothSurge * 22) * strainDensityMult * pScale))
        );
        ctx.save();
        for (let i = 0; i < particleCount; i++) {
          const m = motes[i];
          m.phase += m.speed * (1.05 + smoothSurge * 0.75 + strainChaos * 0.75) * dtScale;
          m.rot += m.rotSpeed * (1 + strainChaos * 0.9) * dtScale;
          m.x += (Math.sin(m.phase * 0.8 + i * 0.3) * (0.48 + strainChaos * 0.65) + 0.14 + strainChaos * 0.45) * dtScale;
          m.y += (0.48 + (i % 3) * 0.24) * (1 + smoothSurge * 0.7 + strainChaos * 0.65) * dtScale;

          if (m.y > h + 14) {
            m.y = -12;
            m.x = Math.random() * w;
          }
          if (m.x > w + 14) m.x = -12;
          if (m.x < -14) m.x = w + 12;

          const twinkle = 0.45 + 0.55 * (Math.sin(m.phase * 1.4) * 0.5 + 0.5);
          const alpha = twinkle * (0.42 + smoothSurge * 0.3 + strainChaos * 0.18);

          if (i % 5 === 0) {
            drawGlowMote(m.x, m.y, m.size * 1.1, alpha, 'rgba(248, 113, 113, 1)', 'rgba(239, 68, 68, 0.55)', 3.2);
          } else if (i % 5 === 1) {
            drawGlowMote(m.x, m.y, m.size * 1.1, alpha, 'rgba(52, 211, 153, 1)', 'rgba(16, 185, 129, 0.55)', 3.2);
          } else if (i % 5 === 2) {
            drawGlowMote(m.x, m.y, m.size * 1.1, alpha, 'rgba(253, 224, 71, 1)', 'rgba(251, 191, 36, 0.58)', 3.4);
          } else {
            drawGlowMote(
              m.x,
              m.y,
              m.size * 0.95,
              Math.min(0.88, alpha * 1.05),
              'rgba(241, 245, 249, 1)',
              'rgba(224, 242, 254, 0.42)',
              2.5
            );
          }
        }
        ctx.restore();
      } else if (resolvedWeather === 'order_library') {
        drawDiagonalRays(
          w,
          h,
          4,
          0.075,
          'rgba(253, 230, 138, ALPHA)',
          smoothSurge > 0.45 || strainChaos > 0.55 ? 'rgba(192, 132, 252, ALPHA)' : 'rgba(245, 158, 11, ALPHA)',
          0.35 + strainChaos * 0.2
        );

        const count = Math.min(
          MAX_MOTES,
          Math.max(18, Math.floor((42 + smoothSurge * 32) * strainDensityMult * pScale))
        );
        ctx.save();
        for (let i = 0; i < count; i++) {
          const m = motes[i];
          m.phase += m.speed * (1 + smoothSurge * 0.9 + strainChaos * 0.9) * dtScale;
          const swirlX = Math.cos(m.phase * 0.8 + m.y * 0.01) * (0.28 + smoothSurge * 0.55 + strainChaos * 0.72);
          const swirlY =
            Math.sin(m.phase * 0.6 + m.x * 0.01) * (0.18 + smoothSurge * 0.4 + strainChaos * 0.52) -
            0.08 -
            smoothSurge * 0.22 -
            strainChaos * 0.28;
          m.x += (m.vx + swirlX) * dtScale;
          m.y += (m.vy + swirlY) * dtScale;
          if (m.x < -10) m.x = w + 8;
          if (m.x > w + 10) m.x = -8;
          if (m.y < -10) m.y = h + 8;
          if (m.y > h + 10) m.y = -8;

          const twinkle = 0.35 + 0.65 * (Math.sin(m.phase) * 0.5 + 0.5);
          const alpha = twinkle * (0.24 + smoothSurge * 0.34 + strainChaos * 0.24);
          const isSurgeViolet = (smoothSurge > 0.4 || strainChaos > 0.55) && i % 4 === 0;
          const core = isSurgeViolet ? 'rgba(216, 180, 254, 1)' : 'rgba(253, 224, 128, 1)';
          if (smoothSurge > 0.3 || strainChaos > 0.4) {
            drawGlowMote(
              m.x,
              m.y,
              m.size * (0.85 + smoothSurge * 0.28 + strainChaos * 0.22),
              alpha,
              core,
              isSurgeViolet ? 'rgba(168, 85, 247, 0.48)' : 'rgba(245, 158, 11, 0.48)',
              2.8 + smoothSurge + strainChaos * 0.6
            );
          } else {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = core;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size * 0.85, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      } else if (resolvedWeather === 'fillory_clearing') {
        // Fillory starlight rays: celestial silver-gold shafts tinted with emerald glade light
        drawDiagonalRays(
          w,
          h,
          5,
          0.095,
          'rgba(241, 245, 249, ALPHA)',
          smoothSurge > 0.4 || strainChaos > 0.5 ? 'rgba(52, 211, 153, ALPHA)' : 'rgba(253, 230, 138, ALPHA)',
          0.42 + strainChaos * 0.22
        );
        drawDiagonalRays(
          w,
          h,
          3,
          0.055,
          'rgba(167, 243, 208, ALPHA)',
          'rgba(253, 224, 71, ALPHA)',
          0.26 + strainChaos * 0.16
        );

        const count = Math.min(
          MAX_MOTES,
          Math.max(18, Math.floor((42 + smoothSurge * 34) * strainDensityMult * pScale))
        );
        ctx.save();
        for (let i = 0; i < count; i++) {
          const m = motes[i];
          m.phase += m.speed * (1.1 + smoothSurge * 1.1 + strainChaos * 0.95) * dtScale;
          m.rot += m.rotSpeed * (0.45 + strainChaos * 0.8) * dtScale;
          const breeze =
            Math.sin(time * (0.85 + strainChaos * 0.65) + m.y * 0.012) *
            (0.32 + smoothSurge * 0.65 + strainChaos * 0.8);
          m.x += (m.vx + breeze) * dtScale;
          m.y += (-Math.abs(m.vy) - 0.14 - smoothSurge * 0.38 - strainChaos * 0.42) * dtScale;
          if (m.y < -14) {
            m.y = h + 12;
            m.x = Math.random() * w;
          }
          if (m.x < -14) m.x = w + 12;
          if (m.x > w + 14) m.x = -12;

          const shimmer = 0.35 + 0.65 * (Math.sin(m.phase * 1.35) * 0.5 + 0.5);
          const alpha = shimmer * (0.34 + smoothSurge * 0.42 + strainChaos * 0.2);
          const core =
            i % 4 === 0
              ? 'rgba(248, 250, 252, 1)'
              : i % 4 === 1
              ? 'rgba(253, 224, 71, 1)'
              : i % 4 === 2
              ? 'rgba(110, 231, 183, 1)'
              : 'rgba(190, 242, 100, 1)';
          const glow =
            i % 4 === 0
              ? 'rgba(226, 232, 240, 0.55)'
              : i % 4 === 1
              ? 'rgba(250, 204, 21, 0.5)'
              : 'rgba(16, 185, 129, 0.5)';

          drawGlowMote(
            m.x,
            m.y,
            m.size * (0.85 + smoothSurge * 0.32 + strainChaos * 0.18),
            alpha,
            core,
            glow,
            i % 5 === 0 ? 3.5 + smoothSurge + strainChaos * 0.5 : 2.6 + smoothSurge + strainChaos * 0.4
          );

          // Crisp 4-point starlight glint on periodic celestial motes
          if (i % 5 === 0 && shimmer > 0.52) {
            const flareLen = m.size * (2.6 + shimmer * 1.4 + smoothSurge * 1.2 + strainChaos * 0.8);
            ctx.save();
            ctx.globalAlpha = Math.min(0.92, alpha * 1.15);
            ctx.translate(m.x, m.y);
            ctx.rotate(m.rot * 0.35);
            ctx.strokeStyle = i % 2 === 0 ? 'rgba(254, 249, 195, 1)' : 'rgba(226, 252, 239, 1)';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(-flareLen, 0);
            ctx.lineTo(flareLen, 0);
            ctx.moveTo(0, -flareLen);
            ctx.lineTo(0, flareLen);
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
      } else if (resolvedWeather === 'neitherlands_plaza') {
        const activeDrops = Math.min(
          MAX_DROPS,
          Math.max(24, Math.floor((54 + smoothSurge * 48) * strainDensityMult * pScale))
        );
        const windDx =
          -(1.4 + smoothSurge * 2.2 + strainChaos * 2.8) +
          Math.sin(time * 2.3) * strainChaos * 0.85;
        const speedMult = 1 + smoothSurge * 0.85 + strainChaos * 0.65;
        const maxRipples = Math.min(36, Math.round((24 + strainChaos * 12) * Math.max(0.6, pScale)));

        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < activeDrops; i++) {
          const d = drops[i];
          const dx = windDx * dtScale;
          const dy = d.speed * speedMult * dtScale;
          d.x += dx;
          d.y += dy;

          if (d.y > h + 20 || d.x < -20) {
            if (ripples.length < maxRipples && Math.random() < 0.14 + smoothSurge * 0.2 + strainChaos * 0.22) {
              ripples.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: 2,
                maxR: 16 + Math.random() * (22 + smoothSurge * 18 + strainChaos * 14),
                alpha: 0.28 + smoothSurge * 0.26 + strainChaos * 0.16,
                speed: 0.42 + smoothSurge * 0.35 + strainChaos * 0.28,
              });
            }
            d.y = -Math.random() * 40 - 10;
            d.x = Math.random() * (w + 180);
          }

          const lenScale = 1 + smoothSurge * 0.55 + strainChaos * 0.45;
          const tailX = d.x - windDx * (d.len * 0.22 * lenScale);
          const tailY = d.y - d.len * lenScale;
          const alpha = d.alpha * (0.65 + smoothSurge * 0.7 + strainChaos * 0.45);

          ctx.strokeStyle =
            (smoothSurge > 0.35 || strainChaos > 0.5) && i % 5 === 0
              ? `rgba(165, 243, 252, ${Math.min(0.88, alpha).toFixed(2)})`
              : `rgba(125, 211, 252, ${Math.min(0.75, alpha).toFixed(2)})`;
          ctx.lineWidth = d.thickness;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(d.x, d.y);
          ctx.stroke();
        }

        ctx.lineWidth = 1.1;
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += rp.speed * dtScale;
          const fade = Math.max(0, 1 - rp.r / rp.maxR);
          if (fade <= 0.02) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(103, 232, 249, ${(rp.alpha * fade).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.55, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (resolvedWeather === 'welters_arena') {
        const streakCount = Math.min(
          MAX_MOTES,
          Math.max(14, Math.floor((24 + smoothSurge * 24) * strainDensityMult * pScale))
        );
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < streakCount; i++) {
          const m = motes[i];
          m.phase += m.speed * (1.4 + strainChaos * 0.9) * dtScale;
          const vx = (1.6 + smoothSurge * 2.8 + strainChaos * 2.4) * (0.7 + (i % 3) * 0.3);
          const vy = Math.sin(time * (1.4 + strainChaos * 1.1) + i) * (0.35 + strainChaos * 0.45) - 0.15;
          m.x += vx * dtScale;
          m.y += vy * dtScale;
          if (m.x > w + 40) {
            m.x = -30;
            m.y = Math.random() * h;
          }
          if (m.y < -10) m.y = h + 10;
          if (m.y > h + 10) m.y = -10;

          const len = 14 + (i % 4) * 6 + smoothSurge * 18 + strainChaos * 14;
          const alpha = (0.16 + smoothSurge * 0.3 + strainChaos * 0.2) * (0.6 + 0.4 * Math.sin(m.phase));
          ctx.strokeStyle =
            i % 3 === 0
              ? `rgba(251, 191, 36, ${Math.min(0.88, alpha).toFixed(2)})`
              : `rgba(56, 189, 248, ${Math.min(0.88, alpha).toFixed(2)})`;
          ctx.lineWidth = i % 4 === 0 ? 1.5 : 1;
          ctx.beginPath();
          ctx.moveTo(m.x - len, m.y - vy * 4);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }

        const maxWeltersArcs = Math.min(6, 4 + Math.round(strainChaos * 2));
        if (
          !prefersReducedMotion &&
          (smoothSurge > 0.25 || strainChaos > 0.35) &&
          Math.random() < (0.04 + smoothSurge * 0.12 + strainChaos * 0.1) * dtScale &&
          arcs.length < maxWeltersArcs
        ) {
          const startX = Math.random() * w;
          const startY = Math.random() * h;
          const pts = [{ x: startX, y: startY }];
          let cx = startX;
          let cy = startY;
          const segs = 5 + Math.floor(Math.random() * 4);
          for (let s = 0; s < segs; s++) {
            cx += (Math.random() - 0.35) * (44 + strainChaos * 20);
            cy += (Math.random() - 0.5) * (32 + strainChaos * 18);
            pts.push({ x: cx, y: cy });
          }
          arcs.push({
            points: pts,
            alpha: Math.min(0.95, 0.45 + smoothSurge * 0.36 + strainChaos * 0.25),
            decay: 0.035,
            isGold: Math.random() > 0.65,
          });
        }

        for (let i = arcs.length - 1; i >= 0; i--) {
          const arc = arcs[i];
          arc.alpha -= arc.decay * dtScale;
          if (arc.alpha <= 0.02) {
            arcs.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          arc.points.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          // Dual-pass vector glow (much faster than canvas shadowBlur)
          ctx.strokeStyle = arc.isGold
            ? `rgba(245, 158, 11, ${(arc.alpha * 0.32).toFixed(2)})`
            : `rgba(56, 189, 248, ${(arc.alpha * 0.32).toFixed(2)})`;
          ctx.lineWidth = 5;
          ctx.stroke();

          ctx.strokeStyle = arc.isGold
            ? `rgba(253, 224, 71, ${arc.alpha.toFixed(2)})`
            : `rgba(125, 211, 252, ${arc.alpha.toFixed(2)})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        ctx.restore();
      } else if (resolvedWeather === 'dean_foggs_office') {
        ctx.save();
        const officeWispLimit = Math.min(wisps.length, Math.max(4, Math.round((8 + strainChaos * 4) * pScale)));
        for (let i = 0; i < officeWispLimit; i++) {
          const wp = wisps[i];
          wp.phase += (0.012 + smoothSurge * 0.014 + strainChaos * 0.016) * dtScale;
          wp.x += wp.vx * (1 + smoothSurge * 0.8 + strainChaos * 0.85) * dtScale;
          wp.y += (wp.vy * (1 + strainChaos * 0.5) + Math.sin(wp.phase) * (0.25 + strainChaos * 0.3)) * dtScale;
          if (wp.x - wp.radius > w) wp.x = -wp.radius;
          if (wp.y + wp.radius < 0) wp.y = h + wp.radius;

          const a = Math.min(1, wp.alpha * (1 + smoothSurge * 0.95 + strainChaos * 0.65));
          const wispColor =
            (smoothSurge > 0.45 || strainChaos > 0.55) && i % 2 === 0
              ? 'rgba(245, 158, 11, 1)'
              : 'rgba(214, 198, 178, 1)';
          const wispSprite = spriteCache.getSprite(wispColor, 'rgba(214, 198, 178, 0.45)', 64);
          if (wispSprite) {
            ctx.globalAlpha = a;
            ctx.drawImage(
              wispSprite,
              wp.x - wp.radius,
              wp.y - wp.radius,
              wp.radius * 2,
              wp.radius * 2
            );
          }
        }

        const ashCount = Math.min(
          MAX_MOTES,
          Math.max(16, Math.floor((26 + smoothSurge * 28) * strainDensityMult * pScale))
        );
        for (let i = 0; i < ashCount; i++) {
          const m = motes[i];
          m.phase += m.speed * (1 + strainChaos * 0.8) * dtScale;
          m.x += (Math.sin(m.phase * 0.8) * (0.35 + strainChaos * 0.55) + 0.15 + strainChaos * 0.3) * dtScale;
          m.y -= (0.32 + smoothSurge * 0.55 + strainChaos * 0.6) * dtScale;
          if (m.y < -10) {
            m.y = h + 10;
            m.x = Math.random() * w;
          }
          if (m.x > w + 10) m.x = -10;
          const alpha = (0.22 + smoothSurge * 0.38 + strainChaos * 0.22) * (0.5 + 0.5 * Math.sin(m.phase));
          ctx.globalAlpha = Math.min(0.92, alpha);
          ctx.fillStyle =
            (smoothSurge > 0.4 || strainChaos > 0.5) && i % 3 === 0 ? 'rgba(248, 113, 113, 1)' : 'rgba(251, 191, 36, 1)';
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.size * 0.95, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (resolvedWeather === 'castle_whitespire') {
        drawDiagonalRays(
          w,
          h,
          3,
          0.055,
          'rgba(254, 205, 211, ALPHA)',
          'rgba(253, 230, 138, ALPHA)',
          0.28 + strainChaos * 0.18
        );

        const petalCount = Math.min(
          MAX_MOTES,
          Math.max(14, Math.floor((22 + smoothSurge * 24) * strainDensityMult * pScale))
        );
        ctx.save();
        for (let i = 0; i < petalCount; i++) {
          const m = motes[i];
          m.phase += m.speed * (0.9 + strainChaos * 0.85) * dtScale;
          m.rot += m.rotSpeed * (1 + smoothSurge * 0.9 + strainChaos * 1.1) * dtScale;
          m.x +=
            (Math.sin(time * (0.8 + strainChaos * 0.7) + i) * (0.45 + smoothSurge * 0.55 + strainChaos * 0.85) +
              0.25 +
              strainChaos * 0.55) *
            dtScale;
          m.y += (0.38 + smoothSurge * 0.48 + strainChaos * 0.52) * dtScale;
          if (m.y > h + 12) {
            m.y = -12;
            m.x = Math.random() * w;
          }
          if (m.x > w + 12) m.x = -10;
          if (m.x < -12) m.x = w + 10;

          const tumble = 0.45 + 0.55 * Math.abs(Math.cos(m.phase));
          const alpha = (0.24 + smoothSurge * 0.3 + strainChaos * 0.18) * (0.65 + 0.35 * Math.sin(m.phase));

          ctx.save();
          ctx.globalAlpha = Math.min(0.9, alpha);
          ctx.translate(m.x, m.y);
          ctx.rotate(m.rot);
          ctx.scale(1, tumble);
          ctx.fillStyle = i % 4 === 0 ? 'rgba(253, 224, 71, 1)' : 'rgba(251, 113, 133, 1)';
          ctx.beginPath();
          ctx.ellipse(0, 0, m.size * 2.1, m.size * 1.15, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      } else {
        // Default: brakebills_mahogany — candlelight haze wisps & nocturnal dust drift
        ctx.save();
        const candleWispLimit = Math.min(wisps.length, Math.max(4, Math.round((6 + strainChaos * 5) * pScale)));
        for (let i = 0; i < candleWispLimit; i++) {
          const wp = wisps[i];
          wp.phase += (0.01 + smoothSurge * 0.012 + strainChaos * 0.014) * dtScale;
          wp.x += wp.vx * 0.65 * (1 + smoothSurge * 0.7 + strainChaos * 0.85) * dtScale;
          wp.y += Math.sin(wp.phase) * (0.18 + strainChaos * 0.3) * dtScale;
          if (wp.x - wp.radius > w) wp.x = -wp.radius;
          const a = Math.min(1, wp.alpha * (0.75 + smoothSurge * 0.9 + strainChaos * 0.6));
          const isStrainedViolet = smoothSurge > 0.4 || strainChaos > 0.55;
          const wispSprite = spriteCache.getSprite(
            isStrainedViolet ? 'rgba(192, 132, 252, 1)' : 'rgba(245, 158, 11, 1)',
            isStrainedViolet ? 'rgba(192, 132, 252, 0.4)' : 'rgba(245, 158, 11, 0.4)',
            64
          );
          if (wispSprite) {
            ctx.globalAlpha = a;
            ctx.drawImage(
              wispSprite,
              wp.x - wp.radius,
              wp.y - wp.radius,
              wp.radius * 2,
              wp.radius * 2
            );
          }
        }

        const count = Math.min(
          MAX_MOTES,
          Math.max(16, Math.floor((30 + smoothSurge * 30) * strainDensityMult * pScale))
        );
        for (let i = 0; i < count; i++) {
          const m = motes[i];
          m.phase += m.speed * (1 + strainChaos * 0.85) * dtScale;
          m.x += Math.sin(m.phase * (0.7 + strainChaos * 0.5)) * (0.25 + strainChaos * 0.55) * dtScale;
          m.y -= (0.16 + smoothSurge * 0.38 + strainChaos * 0.48) * dtScale;
          if (m.y < -8) {
            m.y = h + 8;
            m.x = Math.random() * w;
          }
          if (m.x < -8) m.x = w + 8;
          if (m.x > w + 8) m.x = -8;
          const alpha =
            (0.2 + smoothSurge * 0.32 + strainChaos * 0.24) *
            (0.4 + 0.6 * (Math.sin(m.phase) * 0.5 + 0.5));
          ctx.globalAlpha = Math.min(0.92, alpha);
          ctx.fillStyle =
            (smoothSurge > 0.45 || strainChaos > 0.55) && i % 4 === 0
              ? 'rgba(216, 180, 254, 1)'
              : 'rgba(251, 191, 36, 1)';
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Weather-based magical overload (> 0.7 strain): subtle pulsing pressure-edge aura + periodic sub-rumble surge
      if (smoothStrain > 0.7) {
        const overload = Math.min(1, (smoothStrain - 0.7) / 0.3);
        if (!prefersReducedMotion && !isDocumentHidden()) {
          soundEngine.playWeatherPressurePulse(smoothStrain);
        }
        const pulse = 0.5 + 0.5 * Math.sin(time * (2.6 + overload * 2.4));
        const edgeAlpha = (0.045 + overload * 0.095) * (0.65 + 0.35 * pulse);
        const edgeGrad = ctx.createRadialGradient(
          w * 0.5,
          h * 0.5,
          Math.min(w, h) * 0.28,
          w * 0.5,
          h * 0.5,
          Math.max(w, h) * 0.72
        );
        edgeGrad.addColorStop(0, 'rgba(0,0,0,0)');
        edgeGrad.addColorStop(
          1,
          resolvedWeather === 'fire'
            ? `rgba(239, 68, 68, ${edgeAlpha.toFixed(3)})`
            : resolvedWeather === 'snowing' || resolvedWeather === 'neitherlands_plaza'
            ? `rgba(56, 189, 248, ${edgeAlpha.toFixed(3)})`
            : `rgba(168, 85, 247, ${edgeAlpha.toFixed(3)})`
        );
        ctx.save();
        ctx.fillStyle = edgeGrad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    const spawnImmediateBolt = () => {
      const w = sizeRef.width;
      const h = sizeRef.height;
      const startX = w * (0.18 + Math.random() * 0.64);
      const startY = Math.random() * (h * 0.22);
      const pts = [{ x: startX, y: startY }];
      let cx = startX;
      let cy = startY;
      const segs = 6 + Math.floor(Math.random() * 3);
      for (let s = 0; s < segs; s++) {
        cx += (Math.random() - 0.48) * 58;
        cy += 22 + Math.random() * 34;
        pts.push({ x: cx, y: cy });
      }
      arcs.push({
        points: pts,
        alpha: 0.96,
        decay: 0.04,
        isGold: Math.random() > 0.7,
      });
      lightningFlash = 0.15;
    };

    const startLoop = () => {
      if (!rafId && !isDocumentHidden()) {
        lastFrameMs = 0;
        rafId = requestAnimationFrame(render);
      }
    };

    const triggerWeatherOnset = (weather: BurnRoomWeather | null) => {
      if (!weather) {
        startLoop();
        return;
      }
      smoothSurge = Math.max(smoothSurge, 0.9);
      lastFrameMs = 0;
      if (weather === 'lightning') {
        spawnImmediateBolt();
      } else if (weather === 'rain') {
        const w = sizeRef.width;
        const h = sizeRef.height;
        for (let r = 0; r < 6; r++) {
          ripples.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 3 + Math.random() * 6,
            maxR: 22 + Math.random() * 24,
            alpha: 0.45,
            speed: 0.55,
          });
        }
      }
      startLoop();
    };

    triggerWeatherOnsetRef.current = triggerWeatherOnset;
    redrawOnResize = () => {
      if (prefersReducedMotion) {
        startLoop();
      }
    };

    // If mounted with an active Burn Room weather override (e.g. normal Arena Weather was OFF),
    // trigger immediate dramatic onset right away.
    if (stateRef.current.overrideWeather) {
      triggerWeatherOnset(stateRef.current.overrideWeather);
    }

    const stopVisibilityWatch = onVisibilityChange((hidden) => {
      if (hidden) {
        soundEngine.stopWeatherPressureRumble(0.25);
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        soundEngine.updateWeatherPressureRumble(stateRef.current.arcaneStrainIntensity, true);
        startLoop();
      }
    });

    startLoop();

    return () => {
      triggerWeatherOnsetRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      stopVisibilityWatch();
      unsubscribeQuality();
      resizeObserver.disconnect();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-[6]"
      aria-hidden="true"
    />
  );
};

export const ArenaWeatherOverlay = React.memo(ArenaWeatherOverlayInner);
