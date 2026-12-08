import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CardBackId, OriginalCard, OriginalDeckId, PokerHandEval } from '../types/game';
import { OriginalPlayingCard } from './OriginalPlayingCard';
import {
  comparePokerHands,
  createStandard52Deck,
  evaluatePokerHand,
} from '../utils/originalMode';
import { soundEngine } from '../utils/audio';
import { useLanguage } from '../i18n/LanguageContext';
import { Crown, Shield, Sparkles, Target, RotateCcw } from 'lucide-react';

export interface HatTossCompletePayload {
  winner: 'p1' | 'p2';
  p1Eval: PokerHandEval;
  p2Eval: PokerHandEval;
  p1Sunken: OriginalCard[];
  p2Sunken: OriginalCard[];
}

interface HatTossMiniGameProps {
  player1Name: string;
  player2Name: string;
  isPlayer2AI: boolean;
  cardBackTheme: CardBackId;
  deckStyle?: OriginalDeckId;
  onComplete: (result: HatTossCompletePayload) => void;
}

interface FlightState {
  active: boolean;
  card: OriginalCard;
  actor: 'p1' | 'p2';
  startX: number; // -1..1 relative arena normalized
  startY: number; // 0..1 vertical
  targetX: number; // -1..1
  targetY: number; // 0..1
  progress: number; // 0..1
  spinDeg: number;
  willSink: boolean;
}

const HAT_CENTER_Y = 0.24; // Normalized vertical position in arena (0 top, 1 bottom)
const HAT_SINK_RADIUS_X = 0.20; // Generous top hat mouth width
const HAT_SINK_RADIUS_Y = 0.12;

export const HatTossMiniGame: React.FC<HatTossMiniGameProps> = ({
  player1Name,
  player2Name,
  isPlayer2AI,
  cardBackTheme,
  deckStyle = 'brakebills_parlor',
  onComplete,
}) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';

  // Deal 5 cards each from a fresh 52-card deck (+ reserve cards if sudden death needed)
  const initialHands = useMemo(() => {
    const deck = createStandard52Deck();
    return {
      p1: deck.slice(0, 5),
      p2: deck.slice(5, 10),
      reserve: deck.slice(10),
    };
  }, []);

  const [p1Queue, setP1Queue] = useState<OriginalCard[]>(initialHands.p1);
  const [p2Queue, setP2Queue] = useState<OriginalCard[]>(initialHands.p2);
  const [reserveDeck, setReserveDeck] = useState<OriginalCard[]>(initialHands.reserve);

  const [p1Sunken, setP1Sunken] = useState<OriginalCard[]>([]);
  const [p2Sunken, setP2Sunken] = useState<OriginalCard[]>([]);
  const [p1MissedCount, setP1MissedCount] = useState<number>(0);
  const [p2MissedCount, setP2MissedCount] = useState<number>(0);

  const [activeTurn, setActiveTurn] = useState<'p1' | 'p2'>('p1');
  const [passAndPlayShield, setPassAndPlayShield] = useState<boolean>(false);
  const [hatX, setHatX] = useState<number>(0); // -0.28..+0.28 gentle lateral drift

  // Aim controls (angle -36..+36 deg, power 30..100%)
  const [aimAngleDeg, setAimAngleDeg] = useState<number>(0);
  const [aimPower, setAimPower] = useState<number>(68);
  const [flight, setFlight] = useState<FlightState | null>(null);
  const [lastOutcomeBanner, setLastOutcomeBanner] = useState<{
    text: string;
    sunk: boolean;
  } | null>(null);
  const [suddenDeathTieMsg, setSuddenDeathTieMsg] = useState<boolean>(false);
  const [finalResult, setFinalResult] = useState<HatTossCompletePayload | null>(null);

  // Drag-flick tracking on launch pad
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const [isDraggingFlick, setIsDraggingFlick] = useState<boolean>(false);
  const arenaRef = useRef<HTMLDivElement | null>(null);

  const p1Eval = useMemo(() => evaluatePokerHand(p1Sunken), [p1Sunken]);
  const p2Eval = useMemo(() => evaluatePokerHand(p2Sunken), [p2Sunken]);

  // Subtle oscillating hat sway
  useEffect(() => {
    if (finalResult) return;
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      setHatX(Math.sin(elapsed * 1.15) * 0.22);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [finalResult]);

  // Compute landing target coordinates from aim angle + power + light wind variance
  const computeLandingPoint = useCallback((angleDeg: number, power: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    // Ideal power ~ 68..74 lands cleanly at HAT_CENTER_Y (0.24)
    const reachY = 0.88 - (power / 100) * 0.90; // power=70 -> 0.25, power=95 -> 0.025 (overshoots)
    const jitterX = (Math.random() - 0.5) * 0.05;
    const jitterY = (Math.random() - 0.5) * 0.03;
    const targetX = Math.max(-0.85, Math.min(0.85, Math.sin(rad) * (power / 80) * 0.72 + jitterX));
    const targetY = Math.max(0.06, Math.min(0.75, reachY + jitterY));
    return { targetX, targetY };
  }, []);

  const launchCardThrow = useCallback(
    (actor: 'p1' | 'p2', angleDeg: number, power: number) => {
      if (flight?.active || finalResult) return;
      const queue = actor === 'p1' ? p1Queue : p2Queue;
      if (queue.length === 0) return;

      const cardToThrow = queue[0];
      if (actor === 'p1') {
        setP1Queue((prev) => prev.slice(1));
      } else {
        setP2Queue((prev) => prev.slice(1));
      }

      const { targetX, targetY } = computeLandingPoint(angleDeg, power);
      const dx = targetX - hatX;
      const dy = targetY - HAT_CENTER_Y;
      const normalizedDist = Math.sqrt(
        (dx / HAT_SINK_RADIUS_X) ** 2 + (dy / HAT_SINK_RADIUS_Y) ** 2
      );
      const willSink = normalizedDist <= 1.05;

      soundEngine.playCardSnap();
      setFlight({
        active: true,
        card: cardToThrow,
        actor,
        startX: 0,
        startY: 0.82,
        targetX,
        targetY,
        progress: 0,
        spinDeg: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 180),
        willSink,
      });
    },
    [flight?.active, finalResult, p1Queue, p2Queue, computeLandingPoint, hatX]
  );

  // Animate card flight
  useEffect(() => {
    if (!flight || !flight.active) return;
    let rafId = 0;
    const durationMs = 540;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      if (t < 1) {
        setFlight((curr) => (curr ? { ...curr, progress: eased } : null));
        rafId = window.requestAnimationFrame(step);
      } else {
        // Resolve landing
        if (flight.willSink) {
          soundEngine.playMagicChime();
          if (flight.actor === 'p1') {
            setP1Sunken((prev) => [...prev, flight.card]);
          } else {
            setP2Sunken((prev) => [...prev, flight.card]);
          }
          setLastOutcomeBanner({
            text: isFr
              ? `${flight.card.rankLabel} dans le chapeau !`
              : `${flight.card.rankLabel} Sunk in the Hat!`,
            sunk: true,
          });
        } else {
          soundEngine.playCardCut();
          if (flight.actor === 'p1') {
            setP1MissedCount((c) => c + 1);
          } else {
            setP2MissedCount((c) => c + 1);
          }
          setLastOutcomeBanner({
            text: isFr ? 'Manqué — Rebond sur le bord !' : 'Missed — Ricocheted off the brim!',
            sunk: false,
          });
        }
        setFlight(null);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [flight?.active, flight?.card, flight?.actor, flight?.willSink, isFr]);

  // Turn transition & match resolution once queues empty
  useEffect(() => {
    if (flight?.active || finalResult) return;

    if (activeTurn === 'p1' && p1Queue.length === 0) {
      if (p2Queue.length > 0) {
        if (!isPlayer2AI) {
          setPassAndPlayShield(true);
        }
        setActiveTurn('p2');
        return;
      }
    }

    if (p1Queue.length === 0 && p2Queue.length === 0) {
      const eval1 = evaluatePokerHand(p1Sunken);
      const eval2 = evaluatePokerHand(p2Sunken);
      const cmp = comparePokerHands(eval1, eval2);
      if (cmp === 0) {
        // Exact tie after 5 throws (e.g. both sunk 0 cards or identical hand) -> Sudden Death 1-card toss each
        if (reserveDeck.length >= 2) {
          setSuddenDeathTieMsg(true);
          setP1Queue([reserveDeck[0]]);
          setP2Queue([reserveDeck[1]]);
          setReserveDeck((prev) => prev.slice(2));
          setActiveTurn('p1');
          return;
        }
        // Fallback deterministic tiebreaker if somehow exhausted
        setFinalResult({
          winner: 'p1',
          p1Eval: eval1,
          p2Eval: eval2,
          p1Sunken,
          p2Sunken,
        });
        return;
      }

      const winner: 'p1' | 'p2' = cmp > 0 ? 'p1' : 'p2';
      if (winner === 'p1') soundEngine.playVictory();
      else soundEngine.playDefeat();
      setFinalResult({
        winner,
        p1Eval: eval1,
        p2Eval: eval2,
        p1Sunken,
        p2Sunken,
      });
    }
  }, [
    flight?.active,
    finalResult,
    activeTurn,
    p1Queue.length,
    p2Queue.length,
    p1Sunken,
    p2Sunken,
    reserveDeck,
    isPlayer2AI,
  ]);

  // AI automated throws when activeTurn === 'p2' && isPlayer2AI
  useEffect(() => {
    if (
      activeTurn !== 'p2' ||
      !isPlayer2AI ||
      p2Queue.length === 0 ||
      flight?.active ||
      finalResult
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      // AI aims smoothly near the hat center with realistic human-like spread
      const idealAngle = Math.asin(Math.max(-0.5, Math.min(0.5, hatX / 0.62))) * (180 / Math.PI);
      const aiAngle = idealAngle + (Math.random() - 0.5) * 14;
      const aiPower = 68 + (Math.random() - 0.5) * 16;
      launchCardThrow('p2', aiAngle, aiPower);
    }, 800);

    return () => window.clearTimeout(timer);
  }, [activeTurn, isPlayer2AI, p2Queue.length, flight?.active, finalResult, hatX, launchCardThrow]);

  // Drag-flick pointer handlers on the staged card
  const handleFlickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      flight?.active ||
      finalResult ||
      passAndPlayShield ||
      (activeTurn === 'p2' && isPlayer2AI)
    ) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    setIsDraggingFlick(true);
  };

  const handleFlickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingFlick || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    // Allow either pulling back like a slingshot (dy > 0) or swiping upward toward hat (dy < 0)
    const dirX = dy > 10 ? -dx : dx;
    const mag = Math.min(180, Math.hypot(dx, dy));
    const angle = Math.max(-36, Math.min(36, (dirX / 120) * 32));
    const power = Math.max(32, Math.min(98, Math.round(35 + (mag / 150) * 60)));
    setAimAngleDeg(Math.round(angle));
    setAimPower(power);
  };

  const handleFlickPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingFlick || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setIsDraggingFlick(false);
    dragStartRef.current = null;
    // Require a clear swipe/flick (> 24px), otherwise keep updated aim for button press
    if (Math.hypot(dx, dy) >= 24) {
      launchCardThrow(activeTurn, aimAngleDeg, aimPower);
    }
  };

  const activeQueue = activeTurn === 'p1' ? p1Queue : p2Queue;
  const activeName = activeTurn === 'p1' ? player1Name : player2Name;
  const isHumanTurn = activeTurn === 'p1' || !isPlayer2AI;

  // Trajectory preview coordinates
  const previewSpot = computeLandingPoint(aimAngleDeg, aimPower);

  // Compute animated flight coordinates in %
  const flightStyle = useMemo(() => {
    if (!flight) return undefined;
    const p = flight.progress;
    const curX = flight.startX + (flight.targetX - flight.startX) * p;
    // Arc lift in the middle
    const arcLift = Math.sin(p * Math.PI) * 0.14;
    const curY = flight.startY + (flight.targetY - flight.startY) * p - arcLift;
    const scale = 1 - p * 0.54;
    const leftPct = 50 + curX * 42;
    const topPct = curY * 100;
    return {
      left: `${leftPct}%`,
      top: `${topPct}%`,
      transform: `translate(-50%, -50%) scale(${scale}) rotate(${flight.spinDeg * p}deg)`,
      opacity: flight.willSink && p > 0.86 ? 1 - (p - 0.86) * 5 : 1,
    } as React.CSSProperties;
  }, [flight]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#150d08] border-2 border-amber-600/80 rounded-2xl p-4 sm:p-5 shadow-[0_0_60px_rgba(245,158,11,0.3)] text-amber-100 flex flex-col gap-3 max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-amber-900/50 pb-2.5">
          <div>
            <div className="text-[10px] uppercase tracking-widest font-cinzel font-bold text-amber-400">
              {isFr ? 'Égalité des Levées · Départage' : 'Tied Tricks · Tie-Breaker'}
            </div>
            <h2 className="text-base sm:text-xl font-cinzel font-black text-amber-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <span>{isFr ? 'Le Lancer au Chapeau (5 Cartes)' : 'The Hat Toss (5-Card Poker Duel)'}</span>
            </h2>
          </div>
          <div className="text-right text-[11px] font-cinzel text-amber-300/80">
            {suddenDeathTieMsg ? (
              <span className="text-rose-300 font-bold">
                {isFr ? 'Mort Subite · +1 Carte' : 'Sudden Death Toss'}
              </span>
            ) : (
              <span>
                {isFr
                  ? 'Les cartes réussies forment une main de Poker'
                  : 'Sunken cards build your 5-card poker hand'}
              </span>
            )}
          </div>
        </div>

        {/* Live Sunken Poker Hand Scoreboard */}
        <div className="grid grid-cols-2 gap-2.5">
          <div
            className={`p-2.5 rounded-xl border transition-colors ${
              activeTurn === 'p1' && !finalResult
                ? 'bg-amber-950/55 border-amber-400/80'
                : 'bg-black/45 border-amber-900/50'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-xs font-cinzel font-bold text-amber-200">
              <span className="truncate">{player1Name}</span>
              <span className="font-mono-numbers text-amber-300 shrink-0">
                {p1Sunken.length} / {p1Sunken.length + p1Queue.length + p1MissedCount}
              </span>
            </div>
            <div className="text-[11px] font-cinzel font-semibold text-emerald-300 mt-0.5 truncate">
              {isFr ? p1Eval.categoryNameFr : p1Eval.categoryName}
            </div>
            <div className="flex items-center gap-1 mt-1.5 min-h-[30px] flex-wrap">
              {p1Sunken.map((c) => (
                <OriginalPlayingCard key={c.id} card={c} deckStyle={deckStyle} cardBackTheme={cardBackTheme} size="xs" />
              ))}
              {p1Sunken.length === 0 && (
                <span className="text-[10px] text-amber-500/60 italic">
                  {isFr ? 'Aucune carte encore' : 'No cards sunk yet'}
                </span>
              )}
            </div>
          </div>

          <div
            className={`p-2.5 rounded-xl border transition-colors ${
              activeTurn === 'p2' && !finalResult
                ? 'bg-amber-950/55 border-amber-400/80'
                : 'bg-black/45 border-amber-900/50'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-xs font-cinzel font-bold text-amber-200">
              <span className="truncate">{player2Name}</span>
              <span className="font-mono-numbers text-amber-300 shrink-0">
                {p2Sunken.length} / {p2Sunken.length + p2Queue.length + p2MissedCount}
              </span>
            </div>
            <div className="text-[11px] font-cinzel font-semibold text-sky-300 mt-0.5 truncate">
              {isFr ? p2Eval.categoryNameFr : p2Eval.categoryName}
            </div>
            <div className="flex items-center gap-1 mt-1.5 min-h-[30px] flex-wrap">
              {p2Sunken.map((c) => (
                <OriginalPlayingCard key={c.id} card={c} deckStyle={deckStyle} cardBackTheme={cardBackTheme} size="xs" />
              ))}
              {p2Sunken.length === 0 && (
                <span className="text-[10px] text-amber-500/60 italic">
                  {isFr ? 'Aucune carte encore' : 'No cards sunk yet'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Hat Toss Table Arena */}
        <div
          ref={arenaRef}
          className="relative w-full h-64 sm:h-72 rounded-2xl bg-gradient-to-b from-[#0b1713] via-[#13261d] to-[#1d120a] border border-amber-800/60 overflow-hidden shadow-inner select-none"
        >
          {/* Felt rings */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(ellipse_at_50%_25%,rgba(251,191,36,0.12),transparent_70%)] pointer-events-none"
          />

          {/* Top Hat Target (oscillating gently left/right) */}
          <div
            style={{
              left: `${50 + hatX * 42}%`,
              top: `${HAT_CENTER_Y * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-10 flex flex-col items-center pointer-events-none"
          >
            {/* Outer Brim */}
            <div className="w-28 h-16 sm:w-32 sm:h-[74px] rounded-[50%] bg-gradient-to-b from-slate-800 via-slate-950 to-black border-2 border-amber-400/75 shadow-[0_12px_28px_rgba(0,0,0,0.85),0_0_24px_rgba(251,191,36,0.28)] flex items-center justify-center relative">
              {/* Crimson-gold hat ribbon ring */}
              <div className="w-22 h-12 sm:w-26 sm:h-14 rounded-[50%] border-2 border-rose-700/80 flex items-center justify-center bg-[#060609]">
                {/* Hollow opening */}
                <div className="w-16 h-9 sm:w-20 sm:h-10 rounded-[50%] bg-black shadow-[inset_0_6px_14px_rgba(251,191,36,0.22)] border border-amber-300/30 flex items-center justify-center">
                  <Target className="w-4 h-4 text-amber-400/60" />
                </div>
              </div>
            </div>
            <span className="mt-0.5 text-[9px] font-cinzel uppercase tracking-widest text-amber-300/75">
              {isFr ? 'Chapeau Enchanté' : 'Magician’s Hat'}
            </span>
          </div>

          {/* Aim Trajectory Preview Dot (while human is aiming) */}
          {isHumanTurn && !flight?.active && !finalResult && !passAndPlayShield && (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
              >
                <line
                  x1="50"
                  y1="82"
                  x2={50 + previewSpot.targetX * 42}
                  y2={previewSpot.targetY * 100}
                  stroke="rgba(251, 191, 36, 0.35)"
                  strokeWidth="0.6"
                  strokeDasharray="1.8 1.8"
                />
              </svg>
              <div
                aria-hidden="true"
                style={{
                  left: `${50 + previewSpot.targetX * 42}%`,
                  top: `${previewSpot.targetY * 100}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-10 w-4 h-4 rounded-full border-2 border-amber-300/80 bg-amber-400/20 pointer-events-none"
              />
            </>
          )}

          {/* Last throw outcome badge */}
          {lastOutcomeBanner && !finalResult && (
            <div
              className={`absolute top-2 left-3 z-20 px-2.5 py-1 rounded-lg border text-[10px] font-cinzel font-bold shadow ${
                lastOutcomeBanner.sunk
                  ? 'bg-emerald-950/85 border-emerald-400 text-emerald-100'
                  : 'bg-rose-950/85 border-rose-400 text-rose-100'
              }`}
            >
              {lastOutcomeBanner.text}
            </div>
          )}

          {/* Flying Card */}
          {flight?.active && (
            <div style={flightStyle} className="absolute z-30 pointer-events-none">
              <OriginalPlayingCard card={flight.card} size="sm" deckStyle={deckStyle} cardBackTheme={cardBackTheme} />
            </div>
          )}

          {/* Staged Launch Card at Bottom */}
          {!flight?.active && !finalResult && activeQueue.length > 0 && (
            <div
              onPointerDown={handleFlickPointerDown}
              onPointerMove={handleFlickPointerMove}
              onPointerUp={handleFlickPointerUp}
              style={{ touchAction: 'none' }}
              className={`absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center ${
                isHumanTurn ? 'cursor-grab active:cursor-grabbing' : 'opacity-80'
              }`}
            >
              <div
                style={{
                  transform: `rotate(${aimAngleDeg * 0.45}deg) scale(${isDraggingFlick ? 1.08 : 1})`,
                }}
                className="transition-transform duration-100"
              >
                <OriginalPlayingCard
                  card={activeQueue[0]}
                  size="sm"
                  deckStyle={deckStyle}
                  cardBackTheme={cardBackTheme}
                />
              </div>
              <span className="mt-1 text-[9px] font-cinzel uppercase tracking-wider text-amber-200/85 bg-black/70 px-2 py-0.5 rounded">
                {isHumanTurn
                  ? isFr
                    ? `Glisser ou Viser (${activeQueue.length} rest.)`
                    : `Flick Up or Aim (${activeQueue.length} left)`
                  : isFr
                  ? `${player2Name} vise...`
                  : `${player2Name} taking aim...`}
              </span>
            </div>
          )}

          {/* Pass & Play Turn Shield inside Hat Toss */}
          {passAndPlayShield && !finalResult && (
            <div className="absolute inset-0 z-40 bg-[#0d0806]/95 flex flex-col items-center justify-center p-4 text-center gap-3">
              <Shield className="w-8 h-8 text-amber-400 animate-pulse" />
              <div className="text-sm font-cinzel font-bold text-amber-100">
                {isFr
                  ? `Passez l’appareil à ${player2Name}`
                  : `Hand Device to ${player2Name}`}
              </div>
              <button
                type="button"
                onClick={() => setPassAndPlayShield(false)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-cinzel font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                {isFr ? `Commencer les 5 Lancers` : `Start ${player2Name}'s 5 Tosses`}
              </button>
            </div>
          )}
        </div>

        {/* Aim Controls OR Match Result Footer */}
        {finalResult ? (
          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/80 via-[#24160b] to-amber-950/80 border border-amber-400/70 text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-amber-300 font-cinzel font-black text-base sm:text-lg">
              <Crown className="w-5 h-5 text-amber-400" />
              <span>
                {finalResult.winner === 'p1' ? player1Name : player2Name}{' '}
                {isFr ? 'Remporte le Lancer au Chapeau !' : 'Wins The Hat Toss Tie-Breaker!'}
              </span>
            </div>
            <div className="text-xs text-amber-200/85">
              {player1Name}: <strong>{isFr ? p1Eval.categoryNameFr : p1Eval.categoryName}</strong> ·{' '}
              {player2Name}: <strong>{isFr ? p2Eval.categoryNameFr : p2Eval.categoryName}</strong>
            </div>
            <button
              type="button"
              onClick={() => onComplete(finalResult)}
              className="mt-1 px-6 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-cinzel font-black text-xs uppercase tracking-wider shadow-lg cursor-pointer"
            >
              {isFr ? 'Finaliser le Match' : 'Claim Victory & Settle Match'}
            </button>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-black/50 border border-amber-900/50 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-cinzel font-bold text-amber-200">
                {isFr ? `Tour de ${activeName}` : `${activeName}’s Toss`}
              </span>
              <span className="text-[11px] font-mono-numbers text-amber-300/85">
                {isFr ? 'Angle' : 'Angle'}: {aimAngleDeg > 0 ? `+${aimAngleDeg}°` : `${aimAngleDeg}°`} ·{' '}
                {isFr ? 'Force' : 'Power'}: {aimPower}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-cinzel text-amber-300/80 block">
                  {isFr ? 'Direction (Gauche ↔ Droite)' : 'Aim Direction (Left ↔ Right)'}
                </label>
                <input
                  type="range"
                  min={-34}
                  max={34}
                  value={aimAngleDeg}
                  disabled={!isHumanTurn || Boolean(flight?.active)}
                  onChange={(e) => setAimAngleDeg(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-cinzel text-amber-300/80 block">
                  {isFr ? 'Puissance du Lancer (Cible ~70%)' : 'Toss Power (Hat Sweet Spot ~70%)'}
                </label>
                <input
                  type="range"
                  min={35}
                  max={96}
                  value={aimPower}
                  disabled={!isHumanTurn || Boolean(flight?.active)}
                  onChange={(e) => setAimPower(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={!isHumanTurn || Boolean(flight?.active)}
                onClick={() => {
                  setAimAngleDeg(0);
                  setAimPower(70);
                }}
                className="px-3 py-1.5 rounded-lg border border-amber-800/60 bg-black/50 hover:bg-amber-950/50 text-amber-300 text-[11px] font-cinzel flex items-center gap-1 cursor-pointer disabled:opacity-45"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isFr ? 'Recentrer' : 'Center Aim'}</span>
              </button>

              <button
                type="button"
                disabled={!isHumanTurn || Boolean(flight?.active) || activeQueue.length === 0}
                onClick={() => launchCardThrow(activeTurn, aimAngleDeg, aimPower)}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-cinzel font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 cursor-pointer disabled:opacity-45 whitespace-nowrap"
              >
                {isFr
                  ? `Lancer (${activeQueue.length} restante${activeQueue.length > 1 ? 's' : ''})`
                  : `Toss Card (${activeQueue.length} left)`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
