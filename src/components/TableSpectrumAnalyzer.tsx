import React, { useEffect, useRef, useState } from 'react';
import { SoundscapePresetId } from '../types/game';
import { soundEngine } from '../utils/audio';
import {
  getCappedDpr,
  getQualityProfile,
  isDocumentHidden,
  onVisibilityChange,
  prefersReducedMotionMedia,
  subscribeGraphicsQuality,
} from '../utils/perf';

interface TableSpectrumAnalyzerProps {
  soundscapePreset: SoundscapePresetId;
  ambientMagic: number;
  maxAmbient?: number;
  isSurging?: boolean;
  isMuted?: boolean;
  isMusicMuted?: boolean;
}

interface PresetPalette {
  primary: [number, number, number];
  secondary: [number, number, number];
  highlight: [number, number, number];
  hexGlow: string;
}

const PRESET_PALETTES: Record<SoundscapePresetId, PresetPalette> = {
  brakebills_library: {
    primary: [245, 158, 11],
    secondary: [217, 119, 6],
    highlight: [254, 243, 199],
    hexGlow: '#f59e0b',
  },
  neitherlands: {
    primary: [56, 189, 248],
    secondary: [99, 102, 241],
    highlight: [224, 242, 254],
    hexGlow: '#38bdf8',
  },
  physical_cottage: {
    primary: [251, 146, 60],
    secondary: [220, 38, 38],
    highlight: [255, 237, 213],
    hexGlow: '#fb923c',
  },
  fillory_glade: {
    primary: [52, 211, 153],
    secondary: [132, 204, 22],
    highlight: [209, 250, 229],
    hexGlow: '#34d399',
  },
  festive_cheer: {
    primary: [244, 63, 94],
    secondary: [16, 185, 129],
    highlight: [253, 224, 71],
    hexGlow: '#fb7185',
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(
  out: [number, number, number],
  target: [number, number, number],
  t: number
) {
  out[0] = lerp(out[0], target[0], t);
  out[1] = lerp(out[1], target[1], t);
  out[2] = lerp(out[2], target[2], t);
}

const TableSpectrumAnalyzerInner: React.FC<TableSpectrumAnalyzerProps> = ({
  soundscapePreset,
  ambientMagic,
  maxAmbient = 3000,
  isSurging = false,
  isMuted = false,
  isMusicMuted = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [livePreset, setLivePreset] = useState<SoundscapePresetId>(soundscapePreset);

  useEffect(() => {
    setLivePreset(soundscapePreset);
  }, [soundscapePreset]);

  useEffect(() => {
    return soundEngine.registerSoundscapeListener((nextPreset) => {
      setLivePreset(nextPreset);
    });
  }, []);

  const stateRef = useRef({
    preset: livePreset,
    ambientMagic,
    maxAmbient,
    isSurging,
    isMuted,
    isMusicMuted,
  });

  useEffect(() => {
    stateRef.current = {
      preset: livePreset,
      ambientMagic,
      maxAmbient,
      isSurging,
      isMuted,
      isMusicMuted,
    };
  }, [livePreset, ambientMagic, maxAmbient, isSurging, isMuted, isMusicMuted]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = prefersReducedMotionMedia();
    let qualityProfile = getQualityProfile();

    let width = Math.max(320, container.clientWidth);
    let height = Math.max(48, container.clientHeight);
    let dpr = getCappedDpr(qualityProfile.dprCap);
    let cachedGradKey = '';
    let cachedBarGrad: CanvasGradient | null = null;
    let cachedWaveGrad: CanvasGradient | null = null;
    let cachedFloorGrad: CanvasGradient | null = null;

    const syncCanvasSize = () => {
      if (!canvas || !container) return;
      width = Math.max(320, container.clientWidth);
      height = Math.max(48, container.clientHeight);
      dpr = getCappedDpr(qualityProfile.dprCap);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      cachedGradKey = '';
    };
    syncCanvasSize();

    const unsubscribeQuality = subscribeGraphicsQuality((_, resolved) => {
      qualityProfile = getQualityProfile(resolved);
      syncCanvasSize();
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncCanvasSize())
        : null;
    resizeObserver?.observe(container);

    const HALF_BARS = 22;
    const TOTAL_BARS = HALF_BARS * 2;
    const rawBands = new Float32Array(HALF_BARS);
    const smoothedBars = new Float32Array(TOTAL_BARS);
    const peakCaps = new Float32Array(TOTAL_BARS);
    const rawWave = new Float32Array(64);
    const smoothedWave = new Float32Array(64);

    const initialPalette = PRESET_PALETTES[stateRef.current.preset] || PRESET_PALETTES.brakebills_library;
    const curPrimary: [number, number, number] = [...initialPalette.primary];
    const curSecondary: [number, number, number] = [...initialPalette.secondary];
    const curHighlight: [number, number, number] = [...initialPalette.highlight];

    let rafId = 0;
    let phase = 0;
    let lastFrameMs = 0;
    let lastSignalFlag = false;

    const renderFrame = (now: number) => {
      if (isDocumentHidden()) {
        rafId = 0;
        return;
      }

      const {
        preset,
        ambientMagic: magic,
        maxAmbient: maxMag,
        isSurging: surging,
        isMuted: muted,
        isMusicMuted: musicMuted,
      } = stateRef.current;

      const isActiveTempo = surging || lastSignalFlag;
      const minIntervalMs = isActiveTempo ? qualityProfile.activeFrameMs : qualityProfile.idleFrameMs;
      if (lastFrameMs !== 0 && now - lastFrameMs < minIntervalMs) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const rawDt = lastFrameMs === 0 ? 16.667 : now - lastFrameMs;
      lastFrameMs = now;
      const dtScale = prefersReducedMotion ? 1 : Math.min(2.6, Math.max(0.5, rawDt / 16.667));

      const targetPalette = PRESET_PALETTES[preset] || PRESET_PALETTES.brakebills_library;
      const colorStep = Math.min(1, 0.08 * dtScale);
      lerpRgb(curPrimary, targetPalette.primary, colorStep);
      lerpRgb(curSecondary, targetPalette.secondary, colorStep);
      lerpRgb(curHighlight, targetPalette.highlight, colorStep);

      const pr = Math.round(curPrimary[0]);
      const pg = Math.round(curPrimary[1]);
      const pb = Math.round(curPrimary[2]);

      const sr = Math.round(curSecondary[0]);
      const sg = Math.round(curSecondary[1]);
      const sb = Math.round(curSecondary[2]);

      const hr = Math.round(curHighlight[0]);
      const hg = Math.round(curHighlight[1]);
      const hb = Math.round(curHighlight[2]);

      const magicRatio = Math.max(0.12, Math.min(1, magic / Math.max(1, maxMag)));
      const { isLiveAudio, rms, peak } = soundEngine.sampleAudioSpectrum(rawBands, rawWave);
      const hasActiveSignal = isLiveAudio && !muted && (rms > 0.002 || peak > 0.015);
      lastSignalFlag = hasActiveSignal;

      phase += (prefersReducedMotion ? 0.006 : surging ? 0.068 : 0.032) * dtScale;

      for (let i = 0; i < TOTAL_BARS; i++) {
        const distFromCenter = Math.abs(i - (TOTAL_BARS - 1) / 2) / ((TOTAL_BARS - 1) / 2);
        const bandIdx = Math.min(HALF_BARS - 1, Math.floor(distFromCenter * HALF_BARS));

        const idleBreath =
          0.08 +
          0.09 * Math.sin(phase * 1.15 + i * 0.31) * Math.cos(phase * 0.52 - i * 0.17) +
          (surging ? 0.09 * Math.abs(Math.sin(phase * 2.4 + i * 0.5)) : 0);

        const edgeTaper = 1 - Math.pow(distFromCenter, 2.2) * 0.58;
        let targetAmp: number;

        if (prefersReducedMotion) {
          targetAmp = 0.14 * edgeTaper * magicRatio;
        } else if (hasActiveSignal) {
          const liveBand = rawBands[bandIdx];
          const musicPresence = musicMuted ? 0.04 : 0.12 * magicRatio;
          targetAmp = Math.min(1, (liveBand * 0.92 + musicPresence + idleBreath * 0.25) * edgeTaper);
        } else {
          const idleScale = muted || musicMuted ? 0.38 : 0.72 * magicRatio;
          targetAmp = Math.max(0.04, idleBreath * idleScale * edgeTaper);
        }

        const prev = smoothedBars[i];
        const smoothing = Math.min(1, (targetAmp > prev ? 0.34 : 0.12) * dtScale);
        smoothedBars[i] = prev + (targetAmp - prev) * smoothing;

        if (smoothedBars[i] > peakCaps[i]) {
          peakCaps[i] = smoothedBars[i];
        } else {
          peakCaps[i] = Math.max(smoothedBars[i], peakCaps[i] - 0.0065 * dtScale);
        }
      }

      const waveLen = smoothedWave.length;
      for (let i = 0; i < waveLen; i++) {
        const u = i / Math.max(1, waveLen - 1);
        const edgeFade = Math.sin(u * Math.PI);
        const harmonicIdle =
          (Math.sin(u * Math.PI * 5 + phase * 1.5) * 0.45 +
            Math.sin(u * Math.PI * 9 - phase * 0.9) * 0.28 +
            Math.cos(u * Math.PI * 3 + phase * 0.65) * 0.27) *
          (surging ? 0.42 : 0.22) *
          magicRatio;

        let targetSample = 0;
        if (prefersReducedMotion) {
          targetSample = Math.sin(u * Math.PI * 4) * 0.08 * edgeFade;
        } else if (hasActiveSignal) {
          targetSample = (rawWave[i] * 0.85 + harmonicIdle * 0.35) * edgeFade;
        } else {
          const quietScale = muted || musicMuted ? 0.28 : 0.68;
          targetSample = harmonicIdle * quietScale * edgeFade;
        }

        smoothedWave[i] =
          smoothedWave[i] + (targetSample - smoothedWave[i]) * Math.min(1, 0.28 * dtScale);
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const overallAlpha = muted ? 0.38 : musicMuted ? 0.62 : 0.92;
      const baseFloorY = height - 2;
      const maxBarH = height * 0.66;

      // Quantize color buckets so gradients are rebuilt only when dimensions or palette shift
      const qPr = pr & ~7;
      const qPg = pg & ~7;
      const qPb = pb & ~7;
      const qSr = sr & ~7;
      const qSg = sg & ~7;
      const qSb = sb & ~7;
      const qHr = hr & ~7;
      const qHg = hg & ~7;
      const qHb = hb & ~7;
      const gradKey = `${width}|${height}|${qPr},${qPg},${qPb}|${qSr},${qSg},${qSb}|${qHr},${qHg},${qHb}|${surging ? 1 : 0}`;
      if (cachedGradKey !== gradKey || !cachedBarGrad || !cachedWaveGrad || !cachedFloorGrad) {
        cachedFloorGrad = ctx.createLinearGradient(0, baseFloorY - maxBarH * 0.75, 0, height);
        cachedFloorGrad.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, 0)`);
        cachedFloorGrad.addColorStop(1, `rgba(${pr}, ${pg}, ${pb}, 1)`);

        cachedBarGrad = ctx.createLinearGradient(0, baseFloorY, 0, baseFloorY - maxBarH);
        cachedBarGrad.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, 0.16)`);
        cachedBarGrad.addColorStop(0.55, `rgba(${pr}, ${pg}, ${pb}, 0.72)`);
        cachedBarGrad.addColorStop(
          1,
          surging ? 'rgba(244, 114, 182, 0.95)' : `rgba(${hr}, ${hg}, ${hb}, 0.95)`
        );

        cachedWaveGrad = ctx.createLinearGradient(0, 0, width, 0);
        cachedWaveGrad.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, 0)`);
        cachedWaveGrad.addColorStop(0.12, `rgba(${pr}, ${pg}, ${pb}, 0.72)`);
        cachedWaveGrad.addColorStop(0.5, `rgba(${hr}, ${hg}, ${hb}, 0.95)`);
        cachedWaveGrad.addColorStop(0.88, `rgba(${pr}, ${pg}, ${pb}, 0.72)`);
        cachedWaveGrad.addColorStop(1, `rgba(${pr}, ${pg}, ${pb}, 0)`);
        cachedGradKey = gradKey;
      }

      // 1. Subtle ground ambient aura gradient anchored at bottom rim
      const reactiveLift = Math.min(0.24, (hasActiveSignal ? rms * 0.28 : 0.08) + (surging ? 0.08 : 0));
      ctx.globalAlpha = reactiveLift * overallAlpha;
      ctx.fillStyle = cachedFloorGrad;
      ctx.fillRect(0, baseFloorY - maxBarH * 0.75, width, height);

      // 2. Spectrum Analyzer Bars sharing a cached vertical gradient
      const sidePad = Math.max(16, width * 0.055);
      const usableW = Math.max(120, width - sidePad * 2);
      const slotW = usableW / TOTAL_BARS;
      const barW = Math.max(2, Math.min(7, slotW * 0.48));
      const radius = Math.min(barW / 2, 2.5);
      const capColor = `rgba(${hr}, ${hg}, ${hb}, 0.88)`;

      for (let i = 0; i < TOTAL_BARS; i++) {
        const amp = smoothedBars[i];
        const barH = Math.max(2, amp * maxBarH);
        const cx = sidePad + slotW * (i + 0.5);
        const x = cx - barW / 2;
        const y = baseFloorY - barH;
        const distFromCenter = Math.abs(i - (TOTAL_BARS - 1) / 2) / ((TOTAL_BARS - 1) / 2);
        const edgeAlpha = (1 - Math.pow(distFromCenter, 2.4) * 0.72) * overallAlpha;

        ctx.globalAlpha = edgeAlpha * (0.72 + amp * 0.28);
        ctx.fillStyle = cachedBarGrad;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, barW, barH, [radius, radius, 0, 0]);
        } else {
          ctx.rect(x, y, barW, barH);
        }
        ctx.fill();

        const capH = Math.max(2, peakCaps[i] * maxBarH);
        const capY = baseFloorY - capH - 2.5;
        if (capH > 3) {
          ctx.globalAlpha = (0.35 + amp * 0.55) * edgeAlpha;
          ctx.fillStyle = capColor;
          ctx.fillRect(x, capY, barW, 1.5);
        }
      }
      ctx.globalAlpha = 1;

      // 3. Harmonic Waveform Ribbon with fast dual-pass vector glow
      const waveBaseY = height * 0.64;
      const waveAmpY = height * 0.32;

      const buildWavePath = (scaleY: number) => {
        ctx.beginPath();
        for (let i = 0; i < waveLen; i++) {
          const x = (i / Math.max(1, waveLen - 1)) * width;
          const y = waveBaseY + smoothedWave[i] * waveAmpY * scaleY;
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            const prevX = ((i - 1) / Math.max(1, waveLen - 1)) * width;
            const prevY = waveBaseY + smoothedWave[i - 1] * waveAmpY * scaleY;
            ctx.quadraticCurveTo(prevX, prevY, (prevX + x) * 0.5, (prevY + y) * 0.5);
          }
        }
        ctx.lineTo(width, waveBaseY);
      };

      buildWavePath(-0.68);
      ctx.strokeStyle = `rgba(${sr}, ${sg}, ${sb}, ${(0.16 * overallAlpha).toFixed(3)})`;
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.strokeStyle = `rgba(${sr}, ${sg}, ${sb}, ${(0.36 * overallAlpha).toFixed(3)})`;
      ctx.lineWidth = 1.15;
      ctx.stroke();

      buildWavePath(1.0);
      ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, ${(0.22 * overallAlpha).toFixed(3)})`;
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.globalAlpha = overallAlpha;
      ctx.strokeStyle = cachedWaveGrad;
      ctx.lineWidth = 1.75;
      ctx.stroke();

      ctx.restore();

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && !isDocumentHidden()) {
        lastFrameMs = 0;
        rafId = requestAnimationFrame(renderFrame);
      }
    };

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
      if (rafId) cancelAnimationFrame(rafId);
      stopVisibilityWatch();
      unsubscribeQuality();
      resizeObserver?.disconnect();
    };
  }, []);

  const activePalette = PRESET_PALETTES[livePreset] || PRESET_PALETTES.brakebills_library;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-soundscape-preset={livePreset}
      className="absolute inset-x-0 bottom-0 z-[5] h-14 sm:h-18 pointer-events-none select-none overflow-hidden"
      style={{
        maskImage:
          'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.9) 10%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.9) 90%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.9) 10%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.9) 90%, transparent 100%)',
      }}
    >
      {/* Subtle preset-tinted bottom luminescence (pure CSS transition, zero JS frame cost) */}
      <div
        className="absolute inset-x-0 bottom-0 h-full transition-opacity duration-500"
        style={{
          opacity: isMuted ? 0.14 : isSurging ? 0.52 : 0.3,
          background: `radial-gradient(ellipse 68% 85% at 50% 100%, ${activePalette.hexGlow}36 0%, ${activePalette.hexGlow}12 52%, transparent 82%)`,
        }}
      />

      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

export const TableSpectrumAnalyzer = React.memo(TableSpectrumAnalyzerInner);
