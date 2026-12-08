import React, { useEffect, useRef } from 'react';
import { Card, CardArtStyle } from '../types/game';
import { CardRunicLoreProfile } from '../utils/runicLore';
import { useCardArtStyle } from '../contexts/CardArtStyleContext';
import { resolveChristmasMotif } from './ChristmasCardGlyph';
import { getQualityProfile, subscribeGraphicsQuality } from '../utils/perf';

interface RunicCardArtCanvasProps {
  card: Card;
  lore: CardRunicLoreProfile;
  isHovered?: boolean;
  hoverCoords?: { x: number; y: number };
  artStyle?: CardArtStyle;
}

const CARD_ART_CACHE = new Map<string, HTMLCanvasElement>();
const MAX_CARD_ART_CACHE = 48;

function getCachedArtCanvas(key: string): HTMLCanvasElement | undefined {
  const hit = CARD_ART_CACHE.get(key);
  if (hit) {
    // Refresh LRU order
    CARD_ART_CACHE.delete(key);
    CARD_ART_CACHE.set(key, hit);
  }
  return hit;
}

function setCachedArtCanvas(key: string, canvas: HTMLCanvasElement): void {
  if (CARD_ART_CACHE.size >= MAX_CARD_ART_CACHE) {
    const oldest = CARD_ART_CACHE.keys().next().value;
    if (oldest !== undefined) {
      CARD_ART_CACHE.delete(oldest);
    }
  }
  CARD_ART_CACHE.set(key, canvas);
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRand(seed: number): () => number {
  let s = seed || 123456789;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Renders ultra-crisp procedural Brakebills tarot plates with LRU offscreen caching
 * and hardware-adaptive backing resolution so hand cards stay razor-sharp yet ultra-light.
 */
const RunicCardArtCanvasInner: React.FC<RunicCardArtCanvasProps> = ({
  card,
  lore,
  isHovered = false,
  hoverCoords = { x: 0.5, y: 0.45 },
  artStyle,
}) => {
  const { getCardArtStyle } = useCardArtStyle();
  const resolvedArtStyle = getCardArtStyle(card.id, artStyle || card.artStyle);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [artScale, setArtScale] = React.useState<number>(() => getQualityProfile().cardArtScale);

  useEffect(() => {
    return subscribeGraphicsQuality((_, resolved) => {
      setArtScale(getQualityProfile(resolved).cardArtScale);
    });
  }, []);

  useEffect(() => {
    const displayCanvas = canvasRef.current;
    if (!displayCanvas) return;
    const displayCtx = displayCanvas.getContext('2d');
    if (!displayCtx) return;

    const W = 720;
    const H = 960;
    const backingW = Math.max(320, Math.round(W * artScale));
    const backingH = Math.max(426, Math.round(H * artScale));
    displayCanvas.width = backingW;
    displayCanvas.height = backingH;

    const cacheKey = `${card.id}|${card.discipline}|${card.value}|${card.jokerType || ''}|${card.jokerVariant || ''}|${card.eventKey || ''}|${card.isTransmuted ? 1 : 0}|${card.isSurgedPokerRule ? 1 : 0}|${resolvedArtStyle}|${backingW}`;
    const cached = getCachedArtCanvas(cacheKey);
    if (cached) {
      displayCtx.clearRect(0, 0, backingW, backingH);
      displayCtx.drawImage(cached, 0, 0, backingW, backingH);
      return;
    }

    const offscreen = document.createElement('canvas');
    offscreen.width = backingW;
    offscreen.height = backingH;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;
    ctx.scale(backingW / W, backingH / H);

    const rand = hashSeed(
      `${card.id}_${card.discipline}_${card.value}_${card.jokerType || ''}_${card.jokerVariant || ''}_${card.eventKey || ''}`
    );
    const rng = seededRand(rand);

    const cx = W / 2;
    const cy = H * 0.48;

    const badgeLabel = card.isJoker
      ? card.jokerType || 'J'
      : card.isEvent
      ? '0'
      : card.isSurgedPokerRule
      ? '-5'
      : String(card.value);

    // MINIMALIST RUNIC RENDERER
    if (resolvedArtStyle === 'minimalist_runic') {
      // 1. Deep Matte Obsidian Slate Base
      ctx.fillStyle = '#07090e';
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural 48px micro-grid & center crosshairs
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.045)';
      ctx.lineWidth = 1;
      for (let gx = 48; gx < W; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 48; gy < H; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }
      // Axial & diagonal precision guidelines
      ctx.strokeStyle = `rgba(${lore.glowRgb}, 0.12)`;
      ctx.beginPath();
      ctx.moveTo(cx, 64);
      ctx.lineTo(cx, H - 64);
      ctx.moveTo(64, cy);
      ctx.lineTo(W - 64, cy);
      ctx.stroke();
      ctx.restore();

      // 2. Single Precision Orbital Ring + Cardinal Ticks
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = `rgba(${lore.glowRgb}, 0.34)`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 232, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 250, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        ctx.strokeStyle = lore.primaryHex;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 218, Math.sin(a) * 218);
        ctx.lineTo(Math.cos(a) * 258, Math.sin(a) * 258);
        ctx.stroke();
      }

      // 3. Monoline Sacred Sigil Motif
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (card.isSurgedPokerRule) {
        ctx.strokeStyle = '#fca5a5';
        ctx.beginPath();
        ctx.moveTo(0, -165);
        ctx.lineTo(135, 0);
        ctx.lineTo(0, 165);
        ctx.lineTo(-135, 0);
        ctx.closePath();
        ctx.stroke();

        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-110, 110);
        ctx.lineTo(110, -110);
        ctx.stroke();
      } else if (card.isJoker && card.jokerType === 'L') {
        ctx.strokeStyle = '#e9d5ff';
        ctx.beginPath();
        ctx.arc(0, 0, 74, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#c084fc';
        ctx.beginPath();
        ctx.moveTo(0, -172);
        ctx.lineTo(0, 172);
        ctx.moveTo(0, -74);
        ctx.bezierCurveTo(-150, -135, -185, 10, -82, 55);
        ctx.bezierCurveTo(-140, 110, -75, 165, 0, 74);
        ctx.moveTo(0, -74);
        ctx.bezierCurveTo(150, -135, 185, 10, 82, 55);
        ctx.bezierCurveTo(140, 110, 75, 165, 0, 74);
        ctx.stroke();
      } else if (card.isJoker && card.jokerType === 'W') {
        const isQB = card.jokerVariant === 'questing_beast';
        ctx.strokeStyle = isQB ? '#fde68a' : '#a7f3d0';
        ctx.beginPath();
        ctx.arc(0, 26, 98, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-88, -56);
        ctx.lineTo(0, -168);
        ctx.lineTo(88, -56);
        ctx.moveTo(0, -168);
        ctx.lineTo(0, 162);
        ctx.stroke();
        ctx.strokeStyle = lore.primaryHex;
        ctx.beginPath();
        ctx.moveTo(-132, -108);
        ctx.lineTo(-56, -56);
        ctx.moveTo(132, -108);
        ctx.lineTo(56, -56);
        ctx.stroke();
      } else if (card.isJoker && card.jokerType === 'S') {
        ctx.strokeStyle = '#fde68a';
        ctx.beginPath();
        ctx.moveTo(0, -155);
        ctx.lineTo(0, 155);
        ctx.moveTo(-66, 155);
        ctx.lineTo(66, 155);
        ctx.moveTo(-146, -86);
        ctx.lineTo(146, -86);
        ctx.stroke();
        ctx.strokeStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(-146, 26, 46, 0, Math.PI);
        ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(146, 26, 46, 0, Math.PI);
        ctx.closePath();
        ctx.stroke();
      } else if (card.isEvent) {
        ctx.strokeStyle = '#a5f3fc';
        ctx.beginPath();
        ctx.moveTo(0, -172);
        ctx.lineTo(172, 0);
        ctx.lineTo(0, 172);
        ctx.lineTo(-172, 0);
        ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(0, 0, 72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#a5f3fc';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const rank = Math.max(1, Math.min(10, card.value || 1));
        if (card.discipline === 'physical') {
          ctx.strokeStyle = '#fde68a';
          ctx.beginPath();
          ctx.moveTo(0, -142);
          ctx.lineTo(106, 0);
          ctx.lineTo(0, 142);
          ctx.lineTo(-106, 0);
          ctx.closePath();
          ctx.stroke();
          ctx.strokeStyle = lore.primaryHex;
          ctx.beginPath();
          ctx.moveTo(0, -142);
          ctx.lineTo(0, 142);
          ctx.moveTo(-106, 0);
          ctx.lineTo(106, 0);
          ctx.stroke();
        } else if (card.discipline === 'knowledge') {
          const sides = Math.min(10, Math.max(3, rank + 2));
          ctx.strokeStyle = `rgba(${lore.glowRgb}, 0.55)`;
          ctx.beginPath();
          for (let i = 0; i < sides; i++) {
            const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
            const px = Math.cos(a) * 165;
            const py = Math.sin(a) * 165;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          ctx.strokeStyle = '#eff6ff';
          ctx.beginPath();
          ctx.moveTo(-112, 0);
          ctx.quadraticCurveTo(0, -80, 112, 0);
          ctx.quadraticCurveTo(0, 80, -112, 0);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, 34, 0, Math.PI * 2);
          ctx.stroke();
        } else if (card.discipline === 'illusion') {
          ctx.strokeStyle = '#f3e8ff';
          ctx.beginPath();
          ctx.ellipse(0, 0, 74, 142, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = lore.primaryHex;
          ctx.beginPath();
          ctx.moveTo(-64, -96);
          ctx.lineTo(64, 96);
          ctx.moveTo(-48, 86);
          ctx.lineTo(48, -86);
          ctx.stroke();
        } else if (card.discipline === 'enchantment') {
          ctx.strokeStyle = '#fce7f3';
          ctx.beginPath();
          ctx.arc(-44, 0, 92, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = lore.primaryHex;
          ctx.beginPath();
          ctx.arc(44, 0, 92, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#fde68a';
          ctx.beginPath();
          ctx.moveTo(0, -48);
          ctx.lineTo(36, 0);
          ctx.lineTo(0, 48);
          ctx.lineTo(-36, 0);
          ctx.closePath();
          ctx.stroke();
        } else {
          ctx.strokeStyle = '#d1fae5';
          ctx.beginPath();
          ctx.moveTo(0, -148);
          ctx.lineTo(132, 86);
          ctx.lineTo(-132, 86);
          ctx.closePath();
          ctx.stroke();
          ctx.strokeStyle = lore.primaryHex;
          ctx.beginPath();
          ctx.moveTo(0, -148);
          ctx.lineTo(0, 146);
          ctx.arc(0, 86, 48, Math.PI, 0, true);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 4. Clean Architectural Hairline Frame & Corner Brackets
      ctx.save();
      ctx.strokeStyle = `rgba(${lore.glowRgb}, 0.42)`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(28, 28, W - 56, H - 56);

      // Corner bracket ticks
      const bLen = 28;
      const pad = 18;
      ctx.strokeStyle = lore.primaryHex;
      ctx.lineWidth = 2.4;
      const brackets = [
        [pad, pad + bLen, pad, pad, pad + bLen, pad],
        [W - pad - bLen, pad, W - pad, pad, W - pad, pad + bLen],
        [pad, H - pad - bLen, pad, H - pad, pad + bLen, H - pad],
        [W - pad - bLen, H - pad, W - pad, H - pad, W - pad, H - pad - bLen],
      ];
      brackets.forEach(([x1, y1, x2, y2, x3, y3]) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.stroke();
      });

      // Top Minimalist Latin Motto & Clean Corner Numerals
      ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      ctx.font = '500 16px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(lore.latinMotto, cx, 72);

      ctx.fillStyle = lore.accentHex;
      ctx.font = 'bold 28px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeLabel, 52, 72);
      ctx.textAlign = 'right';
      ctx.fillText(badgeLabel, W - 52, 72);
      ctx.restore();
      return;
    }

    // WINTER SOLSTICE CHRISTMAS RENDERER
    if (resolvedArtStyle === 'christmas_holiday') {
      // 1. Deep Festive Pine & Mulled Crimson Backdrop
      const bgGrad = ctx.createRadialGradient(cx, cy * 0.9, 45, cx, cy, H * 0.74);
      bgGrad.addColorStop(0, '#4f0f1a');
      bgGrad.addColorStop(0.5, '#13281f');
      bgGrad.addColorStop(1, '#040a08');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      const washGrad = ctx.createLinearGradient(0, 0, W, H);
      washGrad.addColorStop(0, 'rgba(220, 38, 38, 0.2)');
      washGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.08)');
      washGrad.addColorStop(1, 'rgba(16, 185, 129, 0.2)');
      ctx.fillStyle = washGrad;
      ctx.fillRect(0, 0, W, H);

      // 2. Softly Falling Snowflakes & Warm Golden Fairy-Light Bokeh
      for (let i = 0; i < 110; i++) {
        const sx = 32 + rng() * (W - 64);
        const sy = 32 + rng() * (H - 64);
        const sr = 1 + rng() * 3.2;
        const a = 0.22 + rng() * 0.65;
        ctx.fillStyle =
          i % 4 === 0
            ? `rgba(253, 224, 71, ${a})`
            : i % 5 === 0
            ? `rgba(251, 113, 133, ${a * 0.85})`
            : `rgba(240, 249, 255, ${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Holly Wreath Halo Ring Behind Motif
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, 255, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let b = 0; b < 12; b++) {
        const ang = (b / 12) * Math.PI * 2;
        const bx = Math.cos(ang) * 255;
        const by = Math.sin(ang) * 255;
        ctx.fillStyle = b % 2 === 0 ? '#ef4444' : '#fde047';
        ctx.beginPath();
        ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      const motifGlow = ctx.createRadialGradient(0, 0, 14, 0, 0, 230);
      motifGlow.addColorStop(0, 'rgba(254, 243, 199, 0.24)');
      motifGlow.addColorStop(0.55, 'rgba(220, 38, 38, 0.1)');
      motifGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = motifGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 230, 0, Math.PI * 2);
      ctx.fill();

      // 4. High-Res Bespoke Christmas Artwork Motif
      const motif = resolveChristmasMotif(card);

      if (motif === 'santa_hat') {
        // Crimson Velvet Santa Hat with Plush White Fur Trim & Holly
        const velvet = ctx.createLinearGradient(-150, -170, 150, 120);
        velvet.addColorStop(0, '#fb7185');
        velvet.addColorStop(0.45, '#dc2626');
        velvet.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = velvet;
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-132, 74);
        ctx.bezierCurveTo(-120, -108, -20, -196, 98, -166);
        ctx.bezierCurveTo(164, -148, 192, -82, 176, -12);
        ctx.lineTo(132, -26);
        ctx.bezierCurveTo(108, -74, 56, -86, 40, -40);
        ctx.lineTo(106, 74);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Gold piping seam along cuff
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-124, 68);
        ctx.quadraticCurveTo(-12, 46, 102, 68);
        ctx.stroke();

        // Fluffy scalloped white faux-fur cuff
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        const puffs = [-116, -68, -20, 28, 76, 114];
        puffs.forEach((px) => {
          ctx.beginPath();
          ctx.arc(px, 84, 34, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillRect(-130, 62, 256, 46);
        ctx.strokeRect(-130, 62, 256, 46);

        // Pom-pom
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(166, 0, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Holly leaves & twin berries
        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.ellipse(-98, 42, 28, 13, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-66, 46, 26, 12, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(-84, 52, 11, 0, Math.PI * 2);
        ctx.arc(-70, 56, 9, 0, Math.PI * 2);
        ctx.fill();
      } else if (motif === 'snowflake') {
        // Intricate 6-Fold Crystalline Snowflake
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 3);
          ctx.lineWidth = 7;
          ctx.strokeStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -186);
          ctx.stroke();

          ctx.lineWidth = 4.5;
          ctx.strokeStyle = '#7dd3fc';
          ctx.beginPath();
          ctx.moveTo(-48, -124);
          ctx.lineTo(0, -82);
          ctx.lineTo(48, -124);
          ctx.moveTo(-34, -158);
          ctx.lineTo(0, -130);
          ctx.lineTo(34, -158);
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, -188, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Hexagonal frost crystal center
        ctx.fillStyle = 'rgba(186, 230, 253, 0.38)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const px = Math.cos(a) * 52;
          const py = Math.sin(a) * 52;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (motif === 'christmas_tree') {
        // Layered Evergreen Christmas Tree with Garland, Ornaments & Star
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-26, 134, 52, 58);

        const tiers = [
          { topY: -20, baseY: 140, halfW: 156, fill: '#047857' },
          { topY: -94, baseY: 54, halfW: 126, fill: '#059669' },
          { topY: -162, baseY: -22, halfW: 88, fill: '#10b981' },
        ];
        tiers.forEach((tier) => {
          ctx.fillStyle = tier.fill;
          ctx.strokeStyle = '#064e3b';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, tier.topY);
          ctx.lineTo(tier.halfW, tier.baseY);
          ctx.lineTo(-tier.halfW, tier.baseY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        // Golden garlands
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(-68, -32);
        ctx.quadraticCurveTo(0, 6, 74, -36);
        ctx.moveTo(-104, 46);
        ctx.quadraticCurveTo(0, 92, 110, 42);
        ctx.moveTo(-136, 122);
        ctx.quadraticCurveTo(0, 168, 140, 116);
        ctx.stroke();

        // Sparkling baubles
        const ornaments = [
          [-26, -78, '#f43f5e'],
          [32, -52, '#fbbf24'],
          [-54, 14, '#38bdf8'],
          [48, 22, '#ef4444'],
          [-8, 66, '#fde047'],
          [-82, 102, '#f43f5e'],
          [78, 106, '#38bdf8'],
          [16, 118, '#fbbf24'],
        ] as const;
        ornaments.forEach(([ox, oy, color]) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(ox, oy, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.beginPath();
          ctx.arc(ox - 4, oy - 4, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });

        // Radiant Golden Star Topper
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 44 : 18;
          const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
          const sx = Math.cos(a) * r;
          const sy = -182 + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // 'rudolph': Crowned Antlered Rudolph with Glowing Ruby-Red Nose
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(48 * dir, -54);
          ctx.quadraticCurveTo(90 * dir, -138, 148 * dir, -184);
          ctx.moveTo(88 * dir, -118);
          ctx.lineTo(136 * dir, -104);
          ctx.moveTo(68 * dir, -96);
          ctx.lineTo(74 * dir, -162);
          ctx.stroke();
        }

        // Ears
        ctx.fillStyle = '#92400e';
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 3;
        for (const dir of [-1, 1]) {
          ctx.save();
          ctx.translate(106 * dir, -28);
          ctx.rotate(-0.35 * dir);
          ctx.beginPath();
          ctx.ellipse(0, 0, 34, 18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Sculpted Reindeer Head
        ctx.fillStyle = '#b45309';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-88, -36);
        ctx.bezierCurveTo(-88, -118, 88, -118, 88, -36);
        ctx.bezierCurveTo(96, 56, 72, 152, 0, 162);
        ctx.bezierCurveTo(-72, 152, -96, 56, -88, -36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm cream snout
        ctx.fillStyle = 'rgba(254, 243, 199, 0.92)';
        ctx.beginPath();
        ctx.ellipse(0, 92, 68, 52, 0, 0, Math.PI * 2);
        ctx.fill();

        // Expressive eyes
        for (const ex of [-44, 44]) {
          ctx.fillStyle = '#1c1917';
          ctx.beginPath();
          ctx.arc(ex, -8, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex + 4, -12, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Holly collar ribbon & gold sleigh bell
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(-64, 148);
        ctx.quadraticCurveTo(0, 182, 64, 148);
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(0, 174, 16, 0, Math.PI * 2);
        ctx.fill();

        // Radiant Glowing Ruby-Red Nose
        const noseHalo = ctx.createRadialGradient(0, 82, 8, 0, 82, 92);
        noseHalo.addColorStop(0, 'rgba(239, 68, 68, 0.92)');
        noseHalo.addColorStop(0.5, 'rgba(239, 68, 68, 0.36)');
        noseHalo.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = noseHalo;
        ctx.beginPath();
        ctx.arc(0, 82, 92, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 80, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(254, 202, 202, 0.88)';
        ctx.beginPath();
        ctx.arc(-11, 68, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5. Festive Tarot Frame & Corner Ornament Medallions
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.62)';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([10, 6]);
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(254, 243, 199, 0.86)';
      ctx.font = '600 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(lore.latinMotto, cx, 74);

      const xmasBadge = card.isJoker
        ? card.jokerType || 'J'
        : card.isEvent
        ? '❄'
        : card.isSurgedPokerRule
        ? '-5'
        : String(card.value);

      for (const mx of [64, W - 64]) {
        ctx.fillStyle = 'rgba(76, 13, 22, 0.92)';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(mx, 64, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 24px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(xmasBadge, mx, 65);
      }
      ctx.restore();
      return;
    }

    // ANCIENT ENOCHIAN RENDERER (Sigillum Dei Aemeth & Watchtower Celestial Tablets)
    if (resolvedArtStyle === 'ancient_enochian') {
      // 1. Nocturnal Lapis-Obsidian & Celestial Bronze Gradient
      const bgGrad = ctx.createRadialGradient(cx, cy * 0.9, 36, cx, cy, H * 0.74);
      bgGrad.addColorStop(0, '#142246');
      bgGrad.addColorStop(0.5, '#080e20');
      bgGrad.addColorStop(1, '#03050c');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      const washGrad = ctx.createLinearGradient(0, 0, W, H);
      washGrad.addColorStop(0, 'rgba(234, 179, 8, 0.14)');
      washGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.08)');
      washGrad.addColorStop(1, 'rgba(217, 119, 6, 0.16)');
      ctx.fillStyle = washGrad;
      ctx.fillRect(0, 0, W, H);

      // Watchtower Enochian Tablet 12x16 Grid
      ctx.save();
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.075)';
      ctx.lineWidth = 1;
      for (let gx = 48; gx < W; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 32);
        ctx.lineTo(gx, H - 32);
        ctx.stroke();
      }
      for (let gy = 32; gy < H; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(32, gy);
        ctx.lineTo(W - 32, gy);
        ctx.stroke();
      }
      ctx.restore();

      // Starfield & Gold-Leaf Dust
      for (let i = 0; i < 110; i++) {
        const sx = 32 + rng() * (W - 64);
        const sy = 32 + rng() * (H - 64);
        const sr = 0.7 + rng() * 2.2;
        const a = 0.2 + rng() * 0.65;
        ctx.fillStyle =
          i % 3 === 0 ? `rgba(147, 197, 253, ${a})` : `rgba(253, 224, 71, ${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Sigillum Dei Aemeth: Concentric Heptagon & Seven-Pointed Angelic Star
      ctx.save();
      ctx.translate(cx, cy);

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 266, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(147, 197, 253, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 240, 0, Math.PI * 2);
      ctx.stroke();

      // Inscribed Heptagon & {7/2} Heptagram
      const heptPts: [number, number][] = [];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
        heptPts.push([Math.cos(a) * 238, Math.sin(a) * 238]);
      }
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      heptPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(253, 230, 138, 0.32)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const [px, py] = heptPts[(i * 2) % 7];
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      // 7 Outer Planetary Angelic Nodes
      heptPts.forEach(([px, py], i) => {
        ctx.fillStyle = i % 2 === 0 ? '#0b142c' : '#1b1407';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Focal Celestial Gold Halo
      const focalGlow = ctx.createRadialGradient(0, 0, 14, 0, 0, 210);
      focalGlow.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
      focalGlow.addColorStop(0.55, 'rgba(96, 165, 250, 0.14)');
      focalGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = focalGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 210, 0, Math.PI * 2);
      ctx.fill();

      // 3. Burnished Gold Enochian Seal Motif
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (card.isSurgedPokerRule) {
        ctx.strokeStyle = '#fca5a5';
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
          const px = Math.cos(a) * 145;
          const py = Math.sin(a) * 145;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-112, 112);
        ctx.lineTo(112, -112);
        ctx.moveTo(-112, -112);
        ctx.lineTo(112, 112);
        ctx.stroke();
      } else if (card.isJoker) {
        const isWin = card.jokerType === 'W';
        const isScale = card.jokerType === 'S';
        ctx.strokeStyle = isWin ? '#fef08a' : isScale ? '#fde68a' : '#d8b4fe';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const [px, py] = [
            Math.cos((i * 2 * 2 * Math.PI) / 5 - Math.PI / 2) * 142,
            Math.sin((i * 2 * 2 * Math.PI) / 5 - Math.PI / 2) * 142,
          ];
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = isWin
          ? 'rgba(253, 224, 71, 0.22)'
          : isScale
          ? 'rgba(251, 191, 36, 0.18)'
          : 'rgba(168, 85, 247, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 0, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (card.isEvent) {
        ctx.strokeStyle = '#93c5fd';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? 155 : 54;
          const a = (i / 8) * Math.PI * 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const rank = Math.max(1, Math.min(10, card.value || 1));
        const innerSides = Math.min(9, Math.max(3, (rank % 7) + 3));
        ctx.strokeStyle = '#fde68a';
        ctx.beginPath();
        for (let i = 0; i < innerSides; i++) {
          const a = (i / innerSides) * Math.PI * 2 - Math.PI / 2;
          const px = Math.cos(a) * 142;
          const py = Math.sin(a) * 142;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        ctx.strokeStyle = `rgba(${lore.glowRgb}, 0.8)`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 92, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#93c5fd';
        ctx.beginPath();
        ctx.moveTo(0, -142);
        ctx.lineTo(0, 142);
        ctx.moveTo(-142, 0);
        ctx.lineTo(142, 0);
        ctx.stroke();

        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. Engraved Double Tablet Frame & Octagonal Rank Medallions
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      ctx.strokeStyle = 'rgba(147, 197, 253, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(36, 36, W - 72, H - 72);

      ctx.fillStyle = 'rgba(254, 243, 199, 0.88)';
      ctx.font = '600 18px "Cinzel", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(lore.latinMotto, cx, 74);

      for (const mx of [64, W - 64]) {
        ctx.fillStyle = 'rgba(8, 14, 32, 0.94)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          const px = mx + Math.cos(a) * 28;
          const py = 64 + Math.sin(a) * 28;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 24px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeLabel, mx, 65);
      }
      ctx.restore();
      return;
    }

    const isFilorian = resolvedArtStyle === 'filorian_mythic';
    const isGrimoire = resolvedArtStyle === 'beasts_grimoire';

    // PAINTERLY / ILLUMINATED / GRIMOIRE RENDERERS
    // 1. Chiaroscuro Painterly Canvas Base
    const bgGrad = ctx.createRadialGradient(cx, cy * 0.92, 40, cx, cy, H * 0.72);
    if (isFilorian) {
      bgGrad.addColorStop(0, '#133829');
      bgGrad.addColorStop(0.52, '#0a1c15');
      bgGrad.addColorStop(1, '#040907');
    } else if (isGrimoire) {
      bgGrad.addColorStop(0, '#260717');
      bgGrad.addColorStop(0.52, '#10040c');
      bgGrad.addColorStop(1, '#040104');
    } else {
      bgGrad.addColorStop(0, lore.secondaryHex);
      bgGrad.addColorStop(0.55, '#120b09');
      bgGrad.addColorStop(1, '#050303');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle secondary diagonal luminance wash
    const washGrad = ctx.createLinearGradient(0, 0, W, H);
    if (isFilorian) {
      washGrad.addColorStop(0, 'rgba(52, 211, 153, 0.16)');
      washGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.06)');
      washGrad.addColorStop(1, 'rgba(16, 185, 129, 0.14)');
    } else if (isGrimoire) {
      washGrad.addColorStop(0, 'rgba(225, 29, 72, 0.18)');
      washGrad.addColorStop(0.5, 'rgba(107, 33, 168, 0.08)');
      washGrad.addColorStop(1, 'rgba(244, 63, 94, 0.14)');
    } else {
      washGrad.addColorStop(0, `rgba(${lore.glowRgb}, 0.16)`);
      washGrad.addColorStop(0.45, 'rgba(0,0,0,0)');
      washGrad.addColorStop(1, `rgba(${lore.glowRgb}, 0.12)`);
    }
    ctx.fillStyle = washGrad;
    ctx.fillRect(0, 0, W, H);

    // Painterly nebula / ink / forest brush dabs
    for (let i = 0; i < 36; i++) {
      const bx = rng() * W;
      const by = rng() * H;
      const br = 45 + rng() * 165;
      const dab = ctx.createRadialGradient(bx, by, 2, bx, by, br);
      const alpha = 0.03 + rng() * 0.06;
      const dabRgb = isFilorian
        ? i % 2 === 0
          ? '52, 211, 153'
          : '251, 191, 36'
        : isGrimoire
        ? i % 2 === 0
          ? '244, 63, 94'
          : '168, 85, 247'
        : lore.glowRgb;
      dab.addColorStop(0, `rgba(${dabRgb}, ${alpha})`);
      dab.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = dab;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine vellum / crosshatch / oil weave lines
    ctx.save();
    ctx.strokeStyle = isGrimoire
      ? 'rgba(244, 63, 94, 0.032)'
      : isFilorian
      ? 'rgba(167, 243, 208, 0.028)'
      : 'rgba(255, 236, 195, 0.024)';
    ctx.lineWidth = 1;
    for (let y = 0; y < H; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Celestial Starfield / Spore-Glow / Grimoire Ash Speckles
    for (let i = 0; i < 120; i++) {
      const sx = 34 + rng() * (W - 68);
      const sy = 34 + rng() * (H - 68);
      const sr = 0.6 + rng() * 2.1;
      const a = 0.15 + rng() * 0.65;
      if (isFilorian) {
        ctx.fillStyle = rng() > 0.4 ? `rgba(167, 243, 208, ${a})` : `rgba(253, 230, 138, ${a})`;
      } else if (isGrimoire) {
        ctx.fillStyle = rng() > 0.35 ? `rgba(251, 113, 133, ${a})` : `rgba(216, 180, 254, ${a})`;
      } else {
        ctx.fillStyle = rng() > 0.35 ? `rgba(253, 230, 138, ${a})` : `rgba(${lore.glowRgb}, ${a})`;
      }
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Concentric Sacred Geometry Outer Compass / Filorian Storybook Arch / Grimoire Hexagram
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = isFilorian
      ? 'rgba(110, 231, 183, 0.36)'
      : isGrimoire
      ? 'rgba(244, 63, 94, 0.38)'
      : `rgba(${lore.glowRgb}, 0.24)`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 265, 0, Math.PI * 2);
    ctx.stroke();

    if (isFilorian) {
      // Twin-Moon Storybook Arch Halo
      ctx.strokeStyle = 'rgba(253, 230, 138, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -18, 222, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = 'rgba(253, 230, 138, 0.24)';
      ctx.beginPath();
      ctx.arc(-155, -172, 16, 0, Math.PI * 2);
      ctx.arc(155, -172, 11, 0, Math.PI * 2);
      ctx.fill();
    } else if (isGrimoire) {
      // Twin Occult Binding Triangles
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.28)';
      ctx.lineWidth = 1.4;
      for (const rot of [0, Math.PI]) {
        ctx.save();
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(0, -250);
        ctx.lineTo(216, 125);
        ctx.lineTo(-216, 125);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.setLineDash([4, 8]);
    ctx.strokeStyle = isFilorian
      ? 'rgba(253, 230, 138, 0.28)'
      : isGrimoire
      ? 'rgba(192, 132, 252, 0.26)'
      : 'rgba(253, 224, 71, 0.22)';
    ctx.beginPath();
    ctx.arc(0, 0, 245, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Degree tick marks around the sacred astrolabe ring
    const tickCount = 72;
    for (let i = 0; i < tickCount; i++) {
      const ang = (i / tickCount) * Math.PI * 2;
      const major = i % 6 === 0;
      const r1 = major ? 248 : 256;
      const r2 = 265;
      ctx.strokeStyle = isFilorian
        ? major
          ? 'rgba(110, 231, 183, 0.6)'
          : 'rgba(253, 224, 71, 0.28)'
        : isGrimoire
        ? major
          ? 'rgba(251, 113, 133, 0.65)'
          : 'rgba(192, 132, 252, 0.26)'
        : major
        ? `rgba(${lore.glowRgb}, 0.55)`
        : 'rgba(253, 224, 71, 0.22)';
      ctx.lineWidth = major ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
      ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Focal Halo Behind Motif
    const focalGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 250);
    focalGlow.addColorStop(0, `rgba(${lore.glowRgb}, 0.36)`);
    focalGlow.addColorStop(0.55, `rgba(${lore.glowRgb}, 0.1)`);
    focalGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = focalGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, 250, 0, Math.PI * 2);
    ctx.fill();

    // 5. Card-Specific Bespoke Artwork Motif
    ctx.save();
    ctx.translate(cx, cy);

    if (card.isSurgedPokerRule) {
      // Torn crimson chaotic playing card & fractured lightning
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
      ctx.lineWidth = 3;
      ctx.save();
      ctx.rotate(-0.14);
      ctx.fillStyle = 'rgba(30, 8, 8, 0.85)';
      ctx.fillRect(-105, -145, 210, 290);
      ctx.strokeRect(-105, -145, 210, 290);
      ctx.restore();

      // Chaos lightning cracks
      for (let b = 0; b < 7; b++) {
        ctx.beginPath();
        let lx = (rng() - 0.5) * 60;
        let ly = -210 + b * 24;
        ctx.moveTo(lx, ly);
        for (let s = 0; s < 6; s++) {
          lx += (rng() - 0.5) * 90;
          ly += 52;
          ctx.lineTo(lx, ly);
        }
        ctx.strokeStyle = b % 2 === 0 ? 'rgba(252, 165, 165, 0.88)' : 'rgba(239, 68, 68, 0.65)';
        ctx.lineWidth = b % 2 === 0 ? 2.6 : 1.5;
        ctx.stroke();
      }
      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 110px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♠', -46, -24);
      ctx.fillText('♦', 48, 30);
    } else if (card.isJoker && card.jokerType === 'L') {
      // Obsidian Eclipse & Spectral Violet Moth Swarm
      ctx.fillStyle = '#07030c';
      ctx.beginPath();
      ctx.arc(0, -10, 102, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.88)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Six-ticked fractured outer halo
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        ctx.strokeStyle = 'rgba(232, 121, 249, 0.6)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 116, Math.sin(a) * 116 - 10);
        ctx.lineTo(Math.cos(a) * 168, Math.sin(a) * 168 - 10);
        ctx.stroke();
      }

      // Stylized Void Moth Wings
      const drawMoth = (mx: number, my: number, scale: number, rot: number) => {
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(rot);
        ctx.scale(scale, scale);
        ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
        ctx.strokeStyle = 'rgba(233, 213, 255, 0.9)';
        ctx.lineWidth = 2;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.bezierCurveTo(46 * dir, -54, 72 * dir, -12, 52 * dir, 14);
          ctx.bezierCurveTo(64 * dir, 36, 36 * dir, 54, 0, 18);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#f3e8ff';
        ctx.fillRect(-3, -24, 6, 48);
        ctx.restore();
      };
      drawMoth(0, -12, 1.45, 0);
      drawMoth(-118, -95, 0.55, -0.4);
      drawMoth(124, 82, 0.5, 0.45);
      drawMoth(-104, 118, 0.42, 0.3);
    } else if (card.isJoker && card.jokerType === 'W') {
      const isQB = card.jokerVariant === 'questing_beast';
      // Twin Moons / Fillorian Arch + Crowned Stag Silhouette
      ctx.strokeStyle = isQB ? 'rgba(251, 191, 36, 0.85)' : 'rgba(110, 231, 183, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 18, 178, Math.PI, 0);
      ctx.lineTo(178, 195);
      ctx.lineTo(-178, 195);
      ctx.closePath();
      ctx.stroke();

      // Twin Crescents / Solar Disks
      ctx.fillStyle = isQB ? 'rgba(251, 191, 36, 0.25)' : 'rgba(209, 250, 229, 0.22)';
      ctx.beginPath();
      ctx.arc(-84, -108, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(92, -92, 22, 0, Math.PI * 2);
      ctx.fill();

      // Celestial Antlered Crown & Crest Silhouette
      ctx.strokeStyle = isQB ? '#fde68a' : '#ecfdf5';
      ctx.lineWidth = 3.2;
      ctx.fillStyle = isQB ? 'rgba(245, 158, 11, 0.24)' : 'rgba(52, 211, 153, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(-28, 38);
      ctx.lineTo(-42, 132);
      ctx.lineTo(42, 132);
      ctx.lineTo(28, 38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Branching Antlers / Royal Crown Rays
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(8 * dir, -34);
        ctx.quadraticCurveTo(54 * dir, -96, 110 * dir, -142);
        ctx.moveTo(38 * dir, -74);
        ctx.lineTo(30 * dir, -138);
        ctx.moveTo(68 * dir, -102);
        ctx.lineTo(94 * dir, -162);
        ctx.stroke();
      }
      // Crown jewel star above brow
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, -68, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (card.isJoker && card.jokerType === 'S') {
      // Ember & Umber's Cosmic Scales
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 3.2;
      // Central fulcrum pillar
      ctx.beginPath();
      ctx.moveTo(0, -155);
      ctx.lineTo(0, 145);
      ctx.moveTo(-64, 145);
      ctx.lineTo(64, 145);
      ctx.stroke();
      // Crossbeam
      ctx.beginPath();
      ctx.moveTo(-148, -96);
      ctx.lineTo(148, -96);
      ctx.stroke();
      // Left Alabaster Pan (Ember)
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-148, -96);
      ctx.lineTo(-190, 26);
      ctx.moveTo(-148, -96);
      ctx.lineTo(-106, 26);
      ctx.stroke();
      ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
      ctx.beginPath();
      ctx.arc(-148, 28, 44, 0, Math.PI);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-148, -2, 22, 0, Math.PI * 2);
      ctx.fill();

      // Right Obsidian Pan (Umber)
      ctx.beginPath();
      ctx.moveTo(148, -96);
      ctx.lineTo(106, 26);
      ctx.moveTo(148, -96);
      ctx.lineTo(190, 26);
      ctx.stroke();
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(148, 28, 44, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(148, -2, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (card.isEvent) {
      // Arcane Event Cosmic Convergence Rings & Ripples
      for (let r = 1; r <= 5; r++) {
        ctx.strokeStyle =
          r % 2 === 0 ? 'rgba(253, 224, 71, 0.58)' : 'rgba(34, 211, 238, 0.65)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          36 + r * 32,
          18 + r * 14,
          (r * Math.PI) / 7,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      // Central Event Prism Star
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? 74 : 24;
        const a = (i / 8) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      // Standard & Transmuted Discipline Plates scaled in complexity by card.value (1-10)
      const rank = Math.max(1, Math.min(10, card.value || 1));

      if (card.discipline === 'physical') {
        // Levitating faceted basalt & brass polyhedra + harmonic telekinetic threads
        const shardCount = Math.min(10, Math.max(3, rank + 1));
        for (let i = 0; i < shardCount; i++) {
          const ang = (i / shardCount) * Math.PI * 2 - Math.PI / 2;
          const dist = 115 + (i % 2) * 44;
          const sx = Math.cos(ang) * dist;
          const sy = Math.sin(ang) * dist;
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(sx, sy);
          ctx.stroke();

          ctx.fillStyle = i % 2 === 0 ? 'rgba(245, 158, 11, 0.25)' : 'rgba(120, 53, 15, 0.55)';
          ctx.strokeStyle = '#fcd34d';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(sx, sy - 20);
          ctx.lineTo(sx + 16, sy);
          ctx.lineTo(sx, sy + 22);
          ctx.lineTo(sx - 16, sy);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        // Central Geometric Monolith Octahedron
        ctx.fillStyle = 'rgba(245, 158, 11, 0.26)';
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(0, -108);
        ctx.lineTo(74, 0);
        ctx.lineTo(0, 108);
        ctx.lineTo(-74, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -108);
        ctx.lineTo(0, 108);
        ctx.moveTo(-74, 0);
        ctx.lineTo(74, 0);
        ctx.stroke();
      } else if (card.discipline === 'knowledge') {
        // Orbiting Celestial Astrolabe & Arithmantic Polygon
        const sides = Math.min(10, Math.max(3, rank + 2));
        for (let ring = 1; ring <= 3; ring++) {
          ctx.strokeStyle = ring === 2 ? '#93c5fd' : 'rgba(96, 165, 250, 0.65)';
          ctx.lineWidth = ring === 2 ? 2.6 : 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, 52 * ring, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Inscribed Sacred Polygon + Diagonals
        const pts: [number, number][] = [];
        for (let i = 0; i < sides; i++) {
          const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
          pts.push([Math.cos(a) * 145, Math.sin(a) * 145]);
        }
        ctx.strokeStyle = 'rgba(219, 234, 254, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(96, 165, 250, 0.35)';
        ctx.lineWidth = 1;
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 2; j < pts.length; j++) {
            ctx.beginPath();
            ctx.moveTo(pts[i][0], pts[i][1]);
            ctx.lineTo(pts[j][0], pts[j][1]);
            ctx.stroke();
          }
        }
        // Central All-Seeing Astrolabe Eye
        ctx.fillStyle = 'rgba(59, 130, 246, 0.25)';
        ctx.strokeStyle = '#dbeafe';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-64, 0);
        ctx.quadraticCurveTo(0, -48, 64, 0);
        ctx.quadraticCurveTo(0, 48, -64, 0);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#eff6ff';
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
      } else if (card.discipline === 'illusion') {
        // Shattered Amethyst Hand-Mirrors & Spectral Double Veil
        const mirrorCount = Math.min(8, Math.max(3, Math.ceil(rank / 2) + 2));
        for (let m = 0; m < mirrorCount; m++) {
          const a = (m / mirrorCount) * Math.PI * 2;
          ctx.save();
          ctx.rotate(a);
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
          ctx.fillStyle = 'rgba(107, 33, 168, 0.16)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(0, -78, 44, 92, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        // Central Phantom Mirror Frame
        ctx.fillStyle = 'rgba(192, 132, 252, 0.24)';
        ctx.strokeStyle = '#f3e8ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, 62, 108, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(216, 180, 254, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-36, -64);
        ctx.lineTo(38, 64);
        ctx.moveTo(-42, 42);
        ctx.lineTo(44, -46);
        ctx.stroke();
      } else if (card.discipline === 'enchantment') {
        // Interlocking Rose-Gold Rings & Harmonic Chalice
        const ringCount = Math.min(7, Math.max(2, Math.ceil(rank / 2) + 1));
        for (let i = 0; i < ringCount; i++) {
          const off = (i - (ringCount - 1) / 2) * 26;
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(244, 114, 182, 0.72)' : 'rgba(253, 224, 71, 0.58)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(off, Math.sin(i * 1.4) * 18, 92, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Central Faceted Heart/Chalice Gem
        ctx.fillStyle = 'rgba(244, 114, 182, 0.34)';
        ctx.strokeStyle = '#fce7f3';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(0, -74);
        ctx.lineTo(58, -16);
        ctx.lineTo(0, 88);
        ctx.lineTo(-58, -16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Natural Magic: Botanical Vine Spirals & Luminous Germination Core
        const branchCount = Math.min(10, Math.max(4, rank + 1));
        for (let b = 0; b < branchCount; b++) {
          const a = (b / branchCount) * Math.PI * 2;
          ctx.save();
          ctx.rotate(a);
          ctx.strokeStyle = b % 2 === 0 ? 'rgba(52, 211, 153, 0.78)' : 'rgba(253, 224, 71, 0.52)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(42, -55, -28, -118, 18, -172);
          ctx.stroke();

          // Glowing leaf node
          ctx.fillStyle = 'rgba(110, 231, 183, 0.5)';
          ctx.beginPath();
          ctx.ellipse(18, -172, 10, 5, 0.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Central Golden Seed
        ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
        ctx.strokeStyle = '#d1fae5';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();

    // 6. Alchemical Transmutation Overlay if Card was Transmuted
    if (card.isTransmuted) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 218, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 7. Framed Tarot / Filorian Storybook / Beast's Grimoire Border & Corner Medallions
    ctx.save();
    ctx.strokeStyle = isFilorian
      ? 'rgba(110, 231, 183, 0.58)'
      : isGrimoire
      ? 'rgba(244, 63, 94, 0.62)'
      : `rgba(${lore.glowRgb}, 0.52)`;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    ctx.strokeStyle = isFilorian
      ? 'rgba(253, 230, 138, 0.45)'
      : isGrimoire
      ? 'rgba(192, 132, 252, 0.36)'
      : 'rgba(253, 224, 71, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    // Top Latin Motto Engraving
    ctx.fillStyle = isFilorian
      ? 'rgba(236, 253, 245, 0.85)'
      : isGrimoire
      ? 'rgba(254, 205, 211, 0.82)'
      : 'rgba(253, 230, 138, 0.78)';
    ctx.font = '600 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(lore.latinMotto, cx, 74);

    // Corner Rank / Badge Medallions
    const classicBadgeLabel = card.isJoker
      ? card.jokerType || 'J'
      : card.isEvent
      ? '⚡'
      : card.isSurgedPokerRule
      ? '-5'
      : String(card.value);

    const drawCornerMedallion = (mx: number, my: number) => {
      ctx.fillStyle = isFilorian
        ? 'rgba(12, 34, 24, 0.92)'
        : isGrimoire
        ? 'rgba(26, 6, 16, 0.94)'
        : 'rgba(12, 8, 6, 0.9)';
      ctx.strokeStyle = isFilorian
        ? '#6ee7b7'
        : isGrimoire
        ? '#fb7185'
        : lore.primaryHex;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      if (isGrimoire) {
        ctx.moveTo(mx, my - 28);
        ctx.lineTo(mx + 26, my);
        ctx.lineTo(mx, my + 28);
        ctx.lineTo(mx - 26, my);
        ctx.closePath();
      } else {
        ctx.arc(mx, my, 28, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isFilorian ? '#fef3c7' : isGrimoire ? '#fecdd3' : lore.accentHex;
      ctx.font = 'bold 24px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(classicBadgeLabel, mx, my + 1);
    };
    drawCornerMedallion(64, 64);
    drawCornerMedallion(W - 64, 64);
    ctx.restore();

    // Subtle rich museum vignette glaze around inner plate edges
    const edgeVignette = ctx.createRadialGradient(cx, H * 0.5, W * 0.34, cx, H * 0.5, H * 0.62);
    edgeVignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    edgeVignette.addColorStop(1, 'rgba(4, 2, 1, 0.34)');
    ctx.fillStyle = edgeVignette;
    ctx.fillRect(0, 0, W, H);

    setCachedArtCanvas(cacheKey, offscreen);
    displayCtx.clearRect(0, 0, backingW, backingH);
    displayCtx.drawImage(offscreen, 0, 0, backingW, backingH);
  }, [card, lore, resolvedArtStyle, artScale]);

  // Interactive cursor-reactive candlelight gleam when hovered
  const lightX = Math.round(hoverCoords.x * 100);
  const lightY = Math.round(hoverCoords.y * 100);

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-[#080504]">
      <canvas
        ref={canvasRef}
        aria-label={lore.cardTitleEn}
        className="w-full h-full object-cover block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          opacity: isHovered ? 0.95 : 0.35,
          background: `radial-gradient(circle 280px at ${lightX}% ${lightY}%, rgba(${lore.glowRgb}, 0.24) 0%, rgba(255, 240, 200, 0.08) 38%, transparent 72%)`,
        }}
      />
    </div>
  );
};

export const RunicCardArtCanvas = React.memo(RunicCardArtCanvasInner);
