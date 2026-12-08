import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Eye,
  HelpCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { ArcaneTableDecayState, DecayComplexityTier } from '../utils/tableDecay';
import {
  ASTRAL_ALIGNMENT_RITUAL,
  RunicRitualDefinition,
  SwipeDirection,
  classifySwipeDirection,
  getDecayTierMeta,
  isPointNearPathNode,
  pickRitualForDecayTier,
} from '../utils/runicRituals';
import { soundEngine } from '../utils/audio';
import { getCappedDpr } from '../utils/perf';

export interface RunicRitualCompletionPayload {
  ritual: RunicRitualDefinition;
  decayTier: DecayComplexityTier;
  decayLevel: number;
  magicGenerated: number;
}

interface RunicRitualsLayerProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  enabled: boolean;
  decayState: ArcaneTableDecayState;
  ritualsRemaining: number;
  language: 'en' | 'fr';
  onRitualComplete: (payload: RunicRitualCompletionPayload) => void;
  astralRevealedCount?: number;
  onViewAstralCards?: () => void;
}

interface TrailPoint {
  x: number;
  y: number;
  bornAt: number;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  bornAt: number;
  lifeMs: number;
  color: string;
}

const DIRECTION_ARROW_MAP: Record<SwipeDirection, React.ComponentType<{ className?: string }>> = {
  up: ArrowUp,
  down: ArrowDown,
  left: ArrowLeft,
  right: ArrowRight,
};

const INTERACTIVE_EXCLUDE_SELECTOR =
  '[data-card-interactive="true"], [data-drag-card="true"], [data-ritual-hud="true"], button, a, input, select, textarea';

export const RunicRitualsLayer: React.FC<RunicRitualsLayerProps> = ({
  containerRef,
  enabled,
  decayState,
  ritualsRemaining,
  language,
  onRitualComplete,
  astralRevealedCount = 0,
  onViewAstralCards,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailPointsRef = useRef<TrailPoint[]>([]);
  const sparksRef = useRef<TrailSpark[]>([]);
  const swipeOriginRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
  } | null>(null);
  const astralDragRef = useRef<{
    pointerId: number;
    x: number;
    y: number;
  } | null>(null);
  const astralNodeProgressRef = useRef<number>(0);
  const wakeLoopRef = useRef<(() => void) | null>(null);

  const [ritualMode, setRitualMode] = useState<'decay' | 'astral'>('decay');
  const [isAstralTracing, setIsAstralTracing] = useState<boolean>(false);
  const [astralProgress, setAstralProgress] = useState<number>(0);
  const [patternSeed, setPatternSeed] = useState<number>(0);
  const [stepProgress, setStepProgress] = useState<number>(0);
  const [feedbackState, setFeedbackState] = useState<'idle' | 'charging' | 'success' | 'mismatch'>(
    'idle'
  );
  const [feedbackNote, setFeedbackNote] = useState<string | null>(null);
  const [showInstructions, setShowInstructions] = useState<boolean>(false);

  const feedbackTimerRef = useRef<number | null>(null);

  const tierMeta = useMemo(
    () => getDecayTierMeta(decayState.decayTier),
    [decayState.decayTier]
  );

  const decayRitual = useMemo(
    () => pickRitualForDecayTier(decayState.decayTier, patternSeed),
    [decayState.decayTier, patternSeed]
  );

  const activeRitual = ritualMode === 'astral' ? ASTRAL_ALIGNMENT_RITUAL : decayRitual;
  const activeGlowRgb = activeRitual.glowRgb ?? tierMeta.glowRgb;
  const activeAccentHex = activeRitual.accentHex ?? tierMeta.accentHex;
  const astralNodes = ASTRAL_ALIGNMENT_RITUAL.pathNodes ?? [];

  const prevRitualsRemainingRef = useRef<number>(ritualsRemaining);

  // Reset step progress when a new round restores ritual charges
  useEffect(() => {
    const prevRem = prevRitualsRemainingRef.current;
    prevRitualsRemainingRef.current = ritualsRemaining;
    if (ritualsRemaining > prevRem) {
      setStepProgress(0);
      setAstralProgress(0);
      astralNodeProgressRef.current = 0;
      setFeedbackState('idle');
      setFeedbackNote(null);
    }
  }, [ritualsRemaining]);

  useEffect(() => {
    setStepProgress(0);
    setFeedbackState('idle');
    setFeedbackNote(null);
  }, [decayState.decayTier]);

  // Auto-exit astral tracing if table disables or charges run out
  useEffect(() => {
    if (!enabled || ritualsRemaining <= 0) {
      setIsAstralTracing(false);
      astralDragRef.current = null;
      astralNodeProgressRef.current = 0;
      setAstralProgress(0);
    }
  }, [enabled, ritualsRemaining]);

  // Escape key cancels active Astral Alignment tracing
  useEffect(() => {
    if (!isAstralTracing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAstralTracing(false);
        astralDragRef.current = null;
        astralNodeProgressRef.current = 0;
        setAstralProgress(0);
        setFeedbackState('idle');
        setFeedbackNote(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAstralTracing]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const scheduleFeedbackReset = useCallback((ms: number) => {
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackState('idle');
      setFeedbackNote(null);
      feedbackTimerRef.current = null;
    }, ms);
  }, []);

  const spawnSparks = useCallback((x: number, y: number, count: number, colorTemplate: string) => {
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.6 + Math.random() * 2.4;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.5 + Math.random() * 2.6,
        bornAt: now,
        lifeMs: 300 + Math.random() * 320,
        color: colorTemplate,
      });
    }
    wakeLoopRef.current?.();
  }, []);

  // Keep canvas crisp & synced to container size; runs RAF while strokes, sparks, or Astral path are active
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dprRef = { value: getCappedDpr(1.5) };
    const sizeRef = { width: 800, height: 500 };

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = getCappedDpr(1.5);
      dprRef.value = dpr;
      sizeRef.width = Math.max(1, rect.width);
      sizeRef.height = Math.max(1, rect.height);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    syncCanvasSize();
    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(container);

    let rafId = 0;
    let isRunning = false;

    const drawAstralConstellation = (
      ctx: CanvasRenderingContext2D,
      now: number,
      w: number,
      h: number
    ) => {
      if (!isAstralTracing || astralNodes.length === 0) return;

      const pts = astralNodes.map((n) => ({
        x: n.x * w,
        y: n.y * h,
        label: n.label,
      }));
      const alignedCount = astralNodeProgressRef.current;
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.006);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // 1. Dashed guide constellation line connecting all 5 star waypoints
      ctx.setLineDash([7, 7]);
      ctx.lineDashOffset = -(now * 0.022);
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Completed luminous starlight beams connecting aligned nodes
      if (alignedCount > 1) {
        ctx.beginPath();
        for (let i = 0; i < Math.min(alignedCount, pts.length); i++) {
          if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
          else ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 10;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(224, 242, 254, 0.95)';
        ctx.lineWidth = 2.8;
        ctx.stroke();
      }

      // 3. Active tether beam from last aligned star to current pointer
      const drag = astralDragRef.current;
      if (drag && alignedCount > 0 && alignedCount < pts.length) {
        const lastStar = pts[alignedCount - 1];
        ctx.beginPath();
        ctx.moveTo(lastStar.x, lastStar.y);
        ctx.lineTo(drag.x, drag.y);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.34)';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(254, 249, 195, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // 4. Star waypoints (I -> V)
      const hitRadius = Math.max(26, Math.min(42, Math.min(w, h) * 0.064));
      pts.forEach((pt, idx) => {
        const isAligned = idx < alignedCount;
        const isNext = idx === alignedCount;

        // Outer target beacon ring for next star
        if (isNext) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, hitRadius * (0.72 + pulse * 0.24), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(56, 189, 248, ${(0.35 + pulse * 0.45).toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Star disc
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isAligned ? 14 : isNext ? 15 : 11, 0, Math.PI * 2);
        ctx.fillStyle = isAligned
          ? 'rgba(14, 165, 233, 0.92)'
          : isNext
          ? 'rgba(12, 74, 110, 0.92)'
          : 'rgba(15, 23, 42, 0.82)';
        ctx.fill();
        ctx.strokeStyle = isAligned
          ? 'rgba(254, 240, 138, 0.95)'
          : isNext
          ? 'rgba(125, 211, 252, 0.95)'
          : 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = isAligned || isNext ? 2.2 : 1.4;
        ctx.stroke();

        // 4-point star glint behind aligned/next stars
        if (isAligned || isNext) {
          const arm = isAligned ? 22 : 18 + pulse * 5;
          ctx.strokeStyle = isAligned
            ? 'rgba(254, 240, 138, 0.65)'
            : 'rgba(125, 211, 252, 0.5)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(pt.x - arm, pt.y);
          ctx.lineTo(pt.x + arm, pt.y);
          ctx.moveTo(pt.x, pt.y - arm);
          ctx.lineTo(pt.x, pt.y + arm);
          ctx.stroke();
        }

        // Roman numeral label
        ctx.fillStyle = isAligned
          ? '#082f49'
          : isNext
          ? '#e0f2fe'
          : 'rgba(203, 213, 225, 0.85)';
        ctx.font = '700 11px Cinzel, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pt.label, pt.x, pt.y + 0.5);
      });

      ctx.restore();
    };

    const renderLoop = (now: number) => {
      rafId = 0;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(dprRef.value, 0, 0, dprRef.value, 0, 0);

        drawAstralConstellation(ctx, now, sizeRef.width, sizeRef.height);

        const trailAgeLimit = isAstralTracing ? 640 : 460;
        const pts = trailPointsRef.current;
        let firstValid = 0;
        while (firstValid < pts.length && now - pts[firstValid].bornAt >= trailAgeLimit) {
          firstValid++;
        }
        if (firstValid > 0) {
          pts.splice(0, firstValid);
        }

        if (pts.length > 1) {
          ctx.lineCap = 'round';
          for (let i = 1; i < pts.length; i++) {
            const p0 = pts[i - 1];
            const p1 = pts[i];
            const age = (now - p1.bornAt) / trailAgeLimit;
            const alpha = Math.max(0, 1 - age);
            const coreW = Math.max(1.5, (1 - age) * 6);

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = `rgba(${activeGlowRgb}, ${(alpha * 0.28).toFixed(2)})`;
            ctx.lineWidth = coreW * 2.4;
            ctx.stroke();

            ctx.strokeStyle = `rgba(${activeGlowRgb}, ${(alpha * 0.92).toFixed(2)})`;
            ctx.lineWidth = coreW;
            ctx.stroke();
          }
        }

        const sparks = sparksRef.current;
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          const age = now - s.bornAt;
          if (age >= s.lifeMs) {
            sparks.splice(i, 1);
            continue;
          }
          const progress = age / s.lifeMs;
          const alpha = 1 - progress;
          const px = s.x + s.vx * (age / 16);
          const py = s.y + s.vy * (age / 16);

          ctx.beginPath();
          ctx.arc(px, py, s.size * (1 - progress * 0.5), 0, Math.PI * 2);
          ctx.fillStyle = s.color.replace('ALPHA', alpha.toFixed(2));
          ctx.fill();
        }
      }

      const hasWork =
        isAstralTracing ||
        swipeOriginRef.current !== null ||
        astralDragRef.current !== null ||
        trailPointsRef.current.length > 0 ||
        sparksRef.current.length > 0;

      if (hasWork && !document.hidden) {
        rafId = window.requestAnimationFrame(renderLoop);
      } else {
        isRunning = false;
      }
    };

    const wakeLoop = () => {
      if (isRunning || document.hidden) return;
      isRunning = true;
      rafId = window.requestAnimationFrame(renderLoop);
    };
    wakeLoopRef.current = wakeLoop;

    if (isAstralTracing) {
      wakeLoop();
    }

    return () => {
      wakeLoopRef.current = null;
      ro.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [containerRef, activeGlowRgb, isAstralTracing, astralNodes]);

  // Standard Decay Seal swipe listener on open tabletop wood (active only when NOT in Astral tracing mode)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !enabled || ritualsRemaining <= 0 || ritualMode !== 'decay' || isAstralTracing) {
      swipeOriginRef.current = null;
      return;
    }

    const toLocalCoords = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest(INTERACTIVE_EXCLUDE_SELECTOR)) {
        return;
      }

      const local = toLocalCoords(e.clientX, e.clientY);
      swipeOriginRef.current = {
        pointerId: e.pointerId,
        startX: local.x,
        startY: local.y,
        lastX: local.x,
        lastY: local.y,
      };
      trailPointsRef.current.push({
        x: local.x,
        y: local.y,
        bornAt: performance.now(),
      });
      wakeLoopRef.current?.();
    };

    const handlePointerMove = (e: PointerEvent) => {
      const origin = swipeOriginRef.current;
      if (!origin || origin.pointerId !== e.pointerId) return;
      const local = toLocalCoords(e.clientX, e.clientY);
      origin.lastX = local.x;
      origin.lastY = local.y;

      trailPointsRef.current.push({
        x: local.x,
        y: local.y,
        bornAt: performance.now(),
      });
      if (Math.random() < 0.45) {
        spawnSparks(local.x, local.y, 2, `rgba(${tierMeta.glowRgb}, ALPHA)`);
      } else {
        wakeLoopRef.current?.();
      }
    };

    const finalizeSwipe = (e: PointerEvent, cancelled: boolean) => {
      const origin = swipeOriginRef.current;
      if (!origin || origin.pointerId !== e.pointerId) return;
      swipeOriginRef.current = null;
      if (cancelled) return;

      const local = toLocalCoords(e.clientX, e.clientY);
      const dx = local.x - origin.startX;
      const dy = local.y - origin.startY;
      const dir = classifySwipeDirection(dx, dy, 24);
      if (!dir) return;

      const expectedDir = decayRitual.steps[stepProgress];
      if (dir === expectedDir) {
        spawnSparks(local.x, local.y, 10, `rgba(${tierMeta.glowRgb}, ALPHA)`);
        if (stepProgress === 0) {
          soundEngine.playRitualStart(decayState.decayTier);
        } else {
          soundEngine.playRitualStep(stepProgress);
        }

        const nextStep = stepProgress + 1;
        if (nextStep >= decayRitual.steps.length) {
          soundEngine.playRitualSuccess(decayState.decayTier);
          setStepProgress(0);
          setFeedbackState('success');
          setFeedbackNote(null);
          scheduleFeedbackReset(1150);
          setPatternSeed((prev) => prev + 1);
          onRitualComplete({
            ritual: decayRitual,
            decayTier: decayState.decayTier,
            decayLevel: decayState.decayLevel,
            magicGenerated: decayRitual.magicGain,
          });
        } else {
          setStepProgress(nextStep);
          setFeedbackState('charging');
          setFeedbackNote(null);
        }
      } else {
        spawnSparks(local.x, local.y, 8, 'rgba(248, 113, 113, ALPHA)');
        soundEngine.playRitualFail();
        setStepProgress(0);
        setFeedbackState('mismatch');
        setFeedbackNote(null);
        scheduleFeedbackReset(950);
      }
    };

    const handlePointerUp = (e: PointerEvent) => finalizeSwipe(e, false);
    const handlePointerCancel = (e: PointerEvent) => finalizeSwipe(e, true);

    container.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);

    return () => {
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
    };
  }, [
    containerRef,
    decayRitual,
    decayState.decayLevel,
    decayState.decayTier,
    enabled,
    isAstralTracing,
    onRitualComplete,
    ritualMode,
    ritualsRemaining,
    scheduleFeedbackReset,
    spawnSparks,
    stepProgress,
    tierMeta.glowRgb,
  ]);

  // Astral Alignment continuous path evaluation handlers
  const evaluateAstralPoint = useCallback(
    (localX: number, localY: number, width: number, height: number) => {
      if (astralNodes.length === 0) return;
      const hitRadius = Math.max(28, Math.min(46, Math.min(width, height) * 0.068));
      const nextIdx = astralNodeProgressRef.current;
      if (nextIdx >= astralNodes.length) return;

      const targetNode = astralNodes[nextIdx];
      const tx = targetNode.x * width;
      const ty = targetNode.y * height;

      if (isPointNearPathNode(localX, localY, tx, ty, hitRadius)) {
        const updatedCount = nextIdx + 1;
        astralNodeProgressRef.current = updatedCount;
        setAstralProgress(updatedCount);
        spawnSparks(tx, ty, 14, 'rgba(125, 211, 252, ALPHA)');
        spawnSparks(tx, ty, 6, 'rgba(254, 240, 138, ALPHA)');

        if (nextIdx === 0) {
          soundEngine.playRitualStart(3);
          setFeedbackState('charging');
          setFeedbackNote(null);
        } else if (updatedCount < astralNodes.length) {
          soundEngine.playRitualStep(nextIdx);
          setFeedbackState('charging');
        } else {
          // All 5 stars aligned — complete Astral Alignment!
          astralNodes.forEach((n) => {
            spawnSparks(n.x * width, n.y * height, 10, 'rgba(254, 240, 138, ALPHA)');
          });
          soundEngine.playRitualSuccess(3);
          astralDragRef.current = null;
          astralNodeProgressRef.current = 0;
          setAstralProgress(0);
          setIsAstralTracing(false);
          setFeedbackState('success');
          setFeedbackNote(
            language === 'fr'
              ? '+250 Magie · 2 cartes révélées'
              : '+250 Magic · Top 2 cards unveiled'
          );
          scheduleFeedbackReset(1800);
          onRitualComplete({
            ritual: ASTRAL_ALIGNMENT_RITUAL,
            decayTier: decayState.decayTier,
            decayLevel: decayState.decayLevel,
            magicGenerated: ASTRAL_ALIGNMENT_RITUAL.magicGain,
          });
        }
        return;
      }

      // If the player has already started tracing and cuts across a later star out of order, fail cleanly
      if (nextIdx > 0) {
        for (let futureIdx = nextIdx + 1; futureIdx < astralNodes.length; futureIdx++) {
          const fn = astralNodes[futureIdx];
          if (isPointNearPathNode(localX, localY, fn.x * width, fn.y * height, hitRadius * 0.72)) {
            spawnSparks(localX, localY, 10, 'rgba(248, 113, 113, ALPHA)');
            soundEngine.playRitualFail();
            astralDragRef.current = null;
            astralNodeProgressRef.current = 0;
            setAstralProgress(0);
            setFeedbackState('mismatch');
            setFeedbackNote(
              language === 'fr'
                ? 'Ordre rompu — reliez I à V dans l’ordre'
                : 'Out of order — connect I through V in sequence'
            );
            scheduleFeedbackReset(1200);
            return;
          }
        }
      }
    },
    [
      astralNodes,
      decayState.decayLevel,
      decayState.decayTier,
      language,
      onRitualComplete,
      scheduleFeedbackReset,
      spawnSparks,
    ]
  );

  const handleAstralPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const container = containerRef.current;
    if (!container) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = container.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    astralNodeProgressRef.current = 0;
    setAstralProgress(0);
    astralDragRef.current = { pointerId: e.pointerId, x: localX, y: localY };
    trailPointsRef.current.push({ x: localX, y: localY, bornAt: performance.now() });
    wakeLoopRef.current?.();
    evaluateAstralPoint(localX, localY, rect.width, rect.height);
  };

  const handleAstralPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = astralDragRef.current;
    const container = containerRef.current;
    if (!drag || drag.pointerId !== e.pointerId || !container) return;
    const rect = container.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    drag.x = localX;
    drag.y = localY;
    trailPointsRef.current.push({ x: localX, y: localY, bornAt: performance.now() });
    if (Math.random() < 0.5) {
      spawnSparks(localX, localY, 2, 'rgba(56, 189, 248, ALPHA)');
    } else {
      wakeLoopRef.current?.();
    }
    evaluateAstralPoint(localX, localY, rect.width, rect.height);
  };

  const handleAstralPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = astralDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    astralDragRef.current = null;
    if (astralNodeProgressRef.current > 0 && astralNodeProgressRef.current < astralNodes.length) {
      soundEngine.playRitualFail();
      astralNodeProgressRef.current = 0;
      setAstralProgress(0);
      setFeedbackState('mismatch');
      setFeedbackNote(
        language === 'fr'
          ? 'Tracé interrompu — tracez I → V d’un seul trait'
          : 'Stroke lifted — trace I → V in one unbroken path'
      );
      scheduleFeedbackReset(1150);
    }
  };

  const ritualName = language === 'fr' ? activeRitual.nameFr : activeRitual.nameEn;

  return (
    <div className="absolute inset-0 z-[12] pointer-events-none">
      {/* Interactive Astral Alignment Constellation Tracing Surface */}
      {isAstralTracing && enabled && ritualsRemaining > 0 && (
        <div
          data-astral-tracing-surface="true"
          onPointerDown={handleAstralPointerDown}
          onPointerMove={handleAstralPointerMove}
          onPointerUp={handleAstralPointerEnd}
          onPointerCancel={handleAstralPointerEnd}
          className="absolute inset-0 z-[26] pointer-events-auto cursor-crosshair touch-none bg-slate-950/48 backdrop-blur-[1.5px] transition-opacity duration-200"
        >
          {/* Top guidance bar */}
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-950/90 border border-sky-400/45 shadow-xl text-xs text-sky-100 whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-sky-300 shrink-0" />
            <span className="font-cinzel font-semibold tracking-wide">
              {language === 'fr'
                ? 'Alignement Astral : reliez I → V d’un trait continu'
                : 'Astral Alignment: trace I → V in one continuous path'}
            </span>
            <span className="text-sky-300/80 font-mono tabular-nums">
              {astralProgress}/{astralNodes.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsAstralTracing(false);
                astralDragRef.current = null;
                astralNodeProgressRef.current = 0;
                setAstralProgress(0);
                setFeedbackState('idle');
                setFeedbackNote(null);
              }}
              className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-medium transition-colors cursor-pointer"
            >
              {language === 'fr' ? 'Annuler' : 'Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Live Runic Swipe Ink Trail, Astral Constellation & Spark Canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full pointer-events-none touch-none ${
          isAstralTracing ? 'z-[27]' : ''
        }`}
      />

      {/* Compact Tabletop Runic Ritual HUD (upper-left flank on portrait; bottom-left corner on sm+) */}
      <div
        data-ritual-hud="true"
        data-decay-tier={decayState.decayTier}
        data-ritual-id={activeRitual.id}
        data-ritual-steps={activeRitual.steps.join(',')}
        data-feedback-state={feedbackState}
        className={`pointer-events-auto absolute top-9 left-1.5 sm:top-auto sm:left-3.5 sm:bottom-3.5 ${
          showInstructions ? 'max-w-[244px] z-30' : 'max-w-[144px]'
        } sm:max-w-[252px] rounded-xl border backdrop-blur-md px-2 py-1.5 sm:px-2.5 sm:py-2 transition-all duration-300 shadow-lg z-[28] ${
          feedbackState === 'success'
            ? 'bg-emerald-950/85 border-emerald-400/75 shadow-[0_0_20px_rgba(16,185,129,0.45)]'
            : feedbackState === 'mismatch'
            ? 'bg-rose-950/85 border-rose-400/75 shadow-[0_0_18px_rgba(244,63,94,0.42)]'
            : ritualMode === 'astral'
            ? 'bg-slate-950/80 border-sky-400/45 hover:border-sky-300/70'
            : 'bg-black/68 border-amber-500/30 hover:border-amber-400/55'
        }`}
      >
        {/* Interactive Mode Tabs: Decay Seal vs Astral Alignment */}
        <div className="flex items-center gap-1 p-0.5 mb-1.5 rounded-lg bg-black/50 border border-white/10">
          <button
            type="button"
            onClick={() => {
              setRitualMode('decay');
              setIsAstralTracing(false);
              astralDragRef.current = null;
              astralNodeProgressRef.current = 0;
              setAstralProgress(0);
              setFeedbackNote(null);
            }}
            className={`flex-1 py-1 px-1.5 rounded-md text-[9px] sm:text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              ritualMode === 'decay'
                ? 'bg-amber-500/25 text-amber-100'
                : 'text-slate-300/75 hover:text-amber-100'
            }`}
          >
            {language === 'fr' ? 'Sceau' : 'Seal'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRitualMode('astral');
              setStepProgress(0);
              setFeedbackNote(null);
            }}
            className={`flex-1 py-1 px-1.5 rounded-md text-[9px] sm:text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              ritualMode === 'astral'
                ? 'bg-sky-500/30 text-sky-100'
                : 'text-slate-300/75 hover:text-sky-100'
            }`}
          >
            {language === 'fr' ? 'Astral' : 'Astral'}
          </button>
        </div>

        {/* Title & Yield Metadata */}
        <div className="flex items-center justify-between gap-1 mb-1">
          <div className="hidden sm:flex items-center gap-1 min-w-0">
            {ritualMode === 'astral' ? (
              <Compass className="w-3 h-3 text-sky-300 shrink-0" />
            ) : (
              <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
            )}
            <span
              className={`font-cinzel text-[10px] font-bold tracking-wide truncate ${
                ritualMode === 'astral' ? 'text-sky-100' : 'text-amber-200'
              }`}
            >
              {ritualName}
            </span>
          </div>
          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-1.5 shrink-0">
            <span
              className="text-[9px] font-mono tabular-nums font-semibold"
              style={{ color: activeAccentHex }}
            >
              {ritualMode === 'astral'
                ? '+250 · 2 Cards'
                : `T${decayState.decayTier} · +${decayRitual.magicGain}`}
            </span>
            <button
              type="button"
              onClick={() => setShowInstructions((prev) => !prev)}
              aria-label={language === 'fr' ? 'Aide rituels runiques' : 'Runic Ritual instructions'}
              className="p-0.5 rounded text-amber-300/70 hover:text-amber-100 hover:bg-amber-500/15 transition-colors cursor-pointer"
            >
              {showInstructions ? (
                <X className="w-3 h-3" />
              ) : (
                <HelpCircle className="w-3 h-3" />
              )}
            </button>
          </div>
        </div>

        {ritualMode === 'decay' ? (
          /* Directional Swipe Sequence Indicators */
          <div className="flex items-center justify-between gap-1">
            <div className="flex flex-wrap items-center gap-1">
              {decayRitual.steps.map((stepDir, idx) => {
                const ArrowIcon = DIRECTION_ARROW_MAP[stepDir];
                const isCompleted = idx < stepProgress;
                const isNext = idx === stepProgress && enabled && ritualsRemaining > 0;
                return (
                  <span
                    key={`${decayRitual.id}_${idx}_${stepDir}`}
                    data-step-direction={stepDir}
                    data-step-state={isCompleted ? 'done' : isNext ? 'active' : 'pending'}
                    className={`inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-md border text-[10px] transition-all ${
                      isCompleted
                        ? 'bg-emerald-500/30 border-emerald-400 text-emerald-100 shadow-[0_0_8px_rgba(16,185,129,0.45)]'
                        : isNext
                        ? 'bg-amber-500/25 border-amber-300 text-amber-100 ring-1 ring-amber-400/50'
                        : 'bg-white/5 border-white/15 text-amber-200/45'
                    }`}
                  >
                    <ArrowIcon className="w-3 h-3" />
                  </span>
                );
              })}
            </div>
            <span className="text-[8px] sm:text-[9px] font-mono tabular-nums text-amber-200/75 shrink-0">
              {ritualsRemaining}/2
            </span>
          </div>
        ) : (
          /* Astral Alignment Path Controls & Constellation Node Progress */
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1">
                {astralNodes.map((node, idx) => {
                  const isAligned = idx < astralProgress;
                  const isNext = isAstralTracing && idx === astralProgress;
                  return (
                    <span
                      key={node.id}
                      data-astral-node={node.label}
                      data-step-state={isAligned ? 'done' : isNext ? 'active' : 'pending'}
                      className={`inline-flex items-center justify-center w-5 h-5 rounded-md border font-cinzel text-[9px] font-bold transition-all ${
                        isAligned
                          ? 'bg-sky-400/35 border-sky-300 text-sky-50'
                          : isNext
                          ? 'bg-sky-900/70 border-sky-400 text-sky-100 ring-1 ring-sky-400/60'
                          : 'bg-white/5 border-white/15 text-sky-200/55'
                      }`}
                    >
                      {node.label}
                    </span>
                  );
                })}
              </div>
              <span className="text-[8px] sm:text-[9px] font-mono tabular-nums text-sky-200/75 shrink-0">
                {ritualsRemaining}/2
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!enabled || ritualsRemaining <= 0}
                onClick={() => {
                  setIsAstralTracing((prev) => {
                    const next = !prev;
                    if (!next) {
                      astralDragRef.current = null;
                      astralNodeProgressRef.current = 0;
                      setAstralProgress(0);
                    } else {
                      setFeedbackState('idle');
                      setFeedbackNote(null);
                    }
                    return next;
                  });
                }}
                className={`flex-1 py-1.5 px-2.5 rounded-lg text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                  isAstralTracing
                    ? 'bg-slate-800 hover:bg-slate-700 text-sky-100 border border-sky-400/40'
                    : 'bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-sm shadow-sky-500/25'
                }`}
              >
                {isAstralTracing
                  ? language === 'fr'
                    ? 'Annuler le tracé'
                    : 'Cancel Trace'
                  : language === 'fr'
                  ? 'Tracer le chemin'
                  : 'Trace Path'}
              </button>

              {astralRevealedCount > 0 && onViewAstralCards && (
                <button
                  type="button"
                  onClick={onViewAstralCards}
                  title={
                    language === 'fr'
                      ? 'Revoir les cartes révélées de la pioche'
                      : 'View revealed top deck cards'
                  }
                  className="p-1.5 rounded-lg bg-sky-950/90 hover:bg-sky-900/90 border border-sky-400/40 text-sky-200 transition-colors cursor-pointer shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Status / Feedback line */}
        <div className="mt-1 text-[8px] sm:text-[9px] font-inter text-amber-100/70 leading-tight">
          {ritualsRemaining <= 0 ? (
            <span className="text-amber-300/60">
              {language === 'fr' ? 'Rituels épuisés ce tour' : 'Round rituals spent'}
            </span>
          ) : feedbackState === 'success' ? (
            <span className="text-emerald-300 font-semibold">
              {feedbackNote ||
                (language === 'fr' ? 'Sceau tissé ! Magie générée' : 'Seal woven! Magic infused')}
            </span>
          ) : feedbackState === 'mismatch' ? (
            <span className="text-rose-300 font-semibold">
              {feedbackNote ||
                (language === 'fr' ? 'Geste rompu — réessayez' : 'Stroke slipped — retry')}
            </span>
          ) : !enabled ? (
            <span className="text-amber-200/50">
              {language === 'fr' ? 'Table verrouillée' : 'Table inactive'}
            </span>
          ) : ritualMode === 'astral' ? (
            <span className="text-sky-200/80">
              {isAstralTracing
                ? language === 'fr'
                  ? `Reliez les étoiles (${astralProgress}/${astralNodes.length})`
                  : `Connect stars (${astralProgress}/${astralNodes.length})`
                : language === 'fr'
                ? 'Tracez la constellation I → V sur la table'
                : 'Draw constellation I → V on the table'}
            </span>
          ) : (
            <span>
              {language === 'fr'
                ? `Glissez sur le bois (${stepProgress}/${decayRitual.steps.length})`
                : `Swipe open table (${stepProgress}/${decayRitual.steps.length})`}
            </span>
          )}
        </div>

        {showInstructions && (
          <div className="mt-1.5 pt-1.5 border-t border-amber-500/25 text-[9px] leading-snug text-amber-100/85 font-inter">
            {ritualMode === 'astral'
              ? language === 'fr'
                ? 'Alignement Astral : cliquez sur « Tracer le chemin » et reliez les 5 étoiles (I → V) d’un trait continu sur la table pour obtenir +250 magie ambiante et révéler les 2 cartes du dessus de la pioche.'
                : 'Astral Alignment: click "Trace Path" and draw an unbroken line through stars I → V on the table surface to gain +250 ambient magic and reveal the top 2 cards of the draw deck.'
              : language === 'fr'
              ? 'Tracez la séquence de flèches sur le bois libre de la table pour tisser de la magie ambiante. La complexité et le gain augmentent avec le Déclin Arcanique (max 2/manche).'
              : 'Swipe the shown arrow sequence across open table wood to weave ambient magic. Complexity & yield scale with Arcane Table Decay (max 2/round).'}
          </div>
        )}
      </div>
    </div>
  );
};
