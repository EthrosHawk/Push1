import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion';
import { CardArtStyle, MagicDiscipline } from '../types/game';
import { useCardArtStyle } from '../contexts/CardArtStyleContext';

export interface CardBurnTrigger {
  id: string;
  cardId?: string;
  artStyle?: CardArtStyle;
  reason: 'event_played' | 'card_transmuted';
  x: number;
  y: number;
  width: number;
  height: number;
  discipline: MagicDiscipline;
  value: number;
  newValue?: number;
  label: string;
  isEvent?: boolean;
  isJoker?: boolean;
}

interface CardBurnOverlayProps {
  burnEvent: CardBurnTrigger | null;
}

interface AshParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  rotation: number;
  spin: number;
  life: number;
  maxLife: number;
  swayFreq: number;
  swayAmp: number;
  phase: number;
  emberColor: string;
  ashColor: string;
  isEmber: boolean;
}

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
  color: string;
}

interface ActiveBurnInstance {
  trigger: CardBurnTrigger;
  startTime: number;
  duration: number;
  lastSpawnBand: number;
  seedOffset: number;
  ash: AshParticle[];
  smoke: SmokePuff[];
}

const DISCIPLINE_BURN_PALETTES: Record<
  MagicDiscipline,
  {
    ember: string;
    emberRgb: string;
    emberVec: [number, number, number];
    rimVec: [number, number, number];
    ash: string;
    rim: string;
    symbol: string;
  }
> = {
  physical: {
    ember: '#fbbf24',
    emberRgb: '245, 158, 11',
    emberVec: [0.98, 0.65, 0.08],
    rimVec: [1.0, 0.95, 0.78],
    ash: '214, 211, 209',
    rim: '#fef3c7',
    symbol: '⚔',
  },
  knowledge: {
    ember: '#60a5fa',
    emberRgb: '96, 165, 250',
    emberVec: [0.38, 0.65, 0.98],
    rimVec: [0.86, 0.95, 1.0],
    ash: '203, 213, 225',
    rim: '#dbeafe',
    symbol: '📜',
  },
  illusion: {
    ember: '#c084fc',
    emberRgb: '192, 132, 252',
    emberVec: [0.75, 0.52, 0.99],
    rimVec: [0.96, 0.91, 1.0],
    ash: '216, 180, 254',
    rim: '#f3e8ff',
    symbol: '👁',
  },
  enchantment: {
    ember: '#f472b6',
    emberRgb: '244, 114, 182',
    emberVec: [0.96, 0.45, 0.71],
    rimVec: [1.0, 0.9, 0.96],
    ash: '249, 168, 212',
    rim: '#fce7f3',
    symbol: '🔮',
  },
  natural: {
    ember: '#34d399',
    emberRgb: '52, 211, 153',
    emberVec: [0.2, 0.83, 0.6],
    rimVec: [0.82, 0.99, 0.9],
    ash: '167, 243, 208',
    rim: '#d1fae5',
    symbol: '🌿',
  },
};

function getBurnPalette(trigger: CardBurnTrigger) {
  if (trigger.reason === 'event_played' || trigger.isEvent) {
    return {
      ember: '#22d3ee',
      emberRgb: '34, 211, 238',
      emberVec: [0.13, 0.83, 0.93] as [number, number, number],
      rimVec: [0.92, 0.99, 1.0] as [number, number, number],
      ash: '186, 230, 253',
      rim: '#ecfeff',
      symbol: '⚡',
    };
  }
  return DISCIPLINE_BURN_PALETTES[trigger.discipline] || DISCIPLINE_BURN_PALETTES.physical;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
attribute vec2 a_uv;

uniform float u_progress;
uniform float u_seed;
uniform vec2 u_padUv;

varying vec2 v_uv;
varying float v_depth;

void main() {
  vec2 cardUv = (a_uv - u_padUv) / max(vec2(0.001), 1.0 - 2.0 * u_padUv);
  float clampedY = clamp(cardUv.y, 0.0, 1.0);
  float clampedX = clamp(cardUv.x, 0.0, 1.0);

  // 3D spatial curl and rippling peel synchronized with the dissolve progress
  float curl = sin(clampedY * 4.5 - u_progress * 6.2 + u_seed) * 0.085 * u_progress;
  float twist = (clampedX - 0.5) * cos(clampedY * 3.14159 + u_progress * 4.2) * 0.11 * u_progress;
  float lift = sin(u_progress * 3.14159) * 0.06;
  float z = clamp(curl + twist + lift, -0.35, 0.35);

  // Apply gentle 3D perspective projection inside clip space
  float persp = 1.0 / (1.0 - z * 0.48);
  vec2 warpedPos = a_pos * persp;
  warpedPos.y += z * 0.14;

  v_uv = cardUv;
  v_depth = z;
  gl_Position = vec4(warpedPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision mediump float;

uniform sampler2D u_cardTex;
uniform float u_progress;
uniform float u_seed;
uniform vec3 u_emberColor;
uniform vec3 u_rimColor;

varying vec2 v_uv;
varying float v_depth;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float val = 0.0;
  float amp = 0.52;
  for (int i = 0; i < 4; i++) {
    val += amp * valueNoise(p);
    p = p * 2.07 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return val;
}

float sdRoundedRect(vec2 uv, float radius) {
  vec2 q = abs(uv - 0.5) - vec2(0.5 - radius);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

void main() {
  float sdf = sdRoundedRect(v_uv, 0.09);
  float n = fbm(v_uv * vec2(5.4, 7.6) + vec2(u_seed * 3.1, u_seed * 1.9));

  // Diagonal + radial burn front across the card face
  float sweepBias = (1.0 - v_uv.y) * 0.24 + (1.0 - abs(v_uv.x - 0.5) * 2.0) * 0.14;
  float field = n * 0.72 + sweepBias;
  float cutoff = mix(-0.14, 1.18, u_progress);

  // Outer volumetric aura outside the rounded card boundary
  if (sdf > 0.0) {
    float auraDist = exp(-sdf * 19.0);
    float activeBand = 1.0 - smoothstep(0.0, 0.22, abs(field - cutoff));
    float auraPulse = sin(clamp(u_progress, 0.0, 1.0) * 3.14159);
    float auraAlpha = auraDist * (0.28 + activeBand * 0.65) * auraPulse;
    vec3 auraCol = mix(u_emberColor, u_rimColor, activeBand * 0.65);
    gl_FragColor = vec4(auraCol * auraAlpha, auraAlpha);
    return;
  }

  // Edge feathering on the card silhouette
  float mask = smoothstep(0.004, -0.014, sdf);
  float edgeWidth = 0.145;

  if (field < cutoff) {
    // Subtle shimmering vapor inside dissolved voids early in the transition
    float vapor = exp(-(cutoff - field) * 18.0) * (1.0 - u_progress) * 0.36;
    gl_FragColor = vec4(u_emberColor * vapor, vapor * mask);
    return;
  }

  vec2 clampedUv = clamp(v_uv, 0.0, 1.0);
  vec4 cardSample = texture2D(u_cardTex, vec2(clampedUv.x, 1.0 - clampedUv.y));

  // Subtle 3D specular highlight coupled to vertex curl depth
  float spec = max(0.0, v_depth * 3.2) * 0.28;
  vec3 litCard = cardSample.rgb + u_rimColor * spec;

  float edgeDist = field - cutoff;
  float burnFactor = 1.0 - smoothstep(0.0, edgeWidth, edgeDist);
  float hotCore = 1.0 - smoothstep(0.0, edgeWidth * 0.36, edgeDist);

  // Charred dark band directly behind the incandescent rim
  float charFactor = (1.0 - smoothstep(edgeWidth * 0.65, edgeWidth * 1.45, edgeDist)) * (1.0 - burnFactor);
  vec3 bodyColor = mix(litCard, vec3(0.04, 0.025, 0.02), charFactor * 0.72);
  vec3 glowColor = mix(u_emberColor * 1.35, u_rimColor * 1.65, hotCore);
  vec3 finalRgb = mix(bodyColor, glowColor, burnFactor);

  float fadeOut = 1.0 - smoothstep(0.84, 1.0, u_progress);
  float finalAlpha = mask * cardSample.a * fadeOut;
  gl_FragColor = vec4(finalRgb * finalAlpha, finalAlpha);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createCardTextureCanvas(
  trigger: CardBurnTrigger,
  artStyle: CardArtStyle
): HTMLCanvasElement {
  const texCanvas = document.createElement('canvas');
  texCanvas.width = 180;
  texCanvas.height = 256;
  const ctx = texCanvas.getContext('2d');
  if (!ctx) return texCanvas;

  const palette = getBurnPalette(trigger);
  const w = texCanvas.width;
  const h = texCanvas.height;

  // Art-style synchronized card texture backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (artStyle === 'ancient_enochian') {
    bg.addColorStop(0, '#0b142a');
    bg.addColorStop(0.5, '#070b18');
    bg.addColorStop(1, '#1a1308');
  } else if (artStyle === 'filorian_mythic') {
    bg.addColorStop(0, '#142d22');
    bg.addColorStop(0.5, '#0e1f18');
    bg.addColorStop(1, '#1e1a0d');
  } else if (artStyle === 'beasts_grimoire') {
    bg.addColorStop(0, '#1d0713');
    bg.addColorStop(0.5, '#0c0409');
    bg.addColorStop(1, '#1a050c');
  } else if (artStyle === 'minimalist_runic') {
    bg.addColorStop(0, '#07090d');
    bg.addColorStop(0.5, '#090c12');
    bg.addColorStop(1, '#07090d');
  } else if (artStyle === 'christmas_holiday') {
    bg.addColorStop(0, '#440c16');
    bg.addColorStop(0.5, '#180c10');
    bg.addColorStop(1, '#08291d');
  } else {
    bg.addColorStop(0, '#1e1510');
    bg.addColorStop(0.5, '#120c09');
    bg.addColorStop(1, '#1d1218');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Inner radial arcane glow
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.45, 8, w * 0.5, h * 0.45, w * 0.65);
  rad.addColorStop(0, `rgba(${palette.emberRgb}, 0.36)`);
  rad.addColorStop(0.65, `rgba(${palette.emberRgb}, 0.1)`);
  rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  // Geometric runic rings
  ctx.strokeStyle = `rgba(${palette.emberRgb}, 0.45)`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.48, 46, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `rgba(${palette.emberRgb}, 0.25)`;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.48, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Ornate border frame
  ctx.strokeStyle = `rgba(${palette.emberRgb}, 0.85)`;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.strokeStyle = 'rgba(254, 243, 199, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(15, 15, w - 30, h - 30);

  // Corner rank text
  const rankText = trigger.isEvent
    ? '⚡'
    : trigger.isJoker
    ? trigger.label
    : String(trigger.value);

  ctx.fillStyle = palette.rim;
  ctx.font = 'bold 20px Cinzel, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(rankText, 22, 20);

  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(rankText, w - 22, h - 20);

  // Center rank / glyph
  ctx.fillStyle = '#fffbeb';
  ctx.font = 'bold 54px Cinzel, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(rankText, w * 0.5, h * 0.46);

  // Discipline emblem beneath center numeral
  ctx.font = '24px serif';
  ctx.fillText(palette.symbol, w * 0.5, h * 0.66);

  // Transmutation footer imprint
  ctx.fillStyle = `rgba(${palette.emberRgb}, 0.9)`;
  ctx.font = 'bold 11px Cinzel, serif';
  ctx.fillText(
    typeof trigger.newValue === 'number'
      ? `➔ ${trigger.newValue}`
      : 'TRANSMUTE',
    w * 0.5,
    h * 0.82
  );

  return texCanvas;
}

const PAD_PX = 28;

const TransmuteDissolveCard3D: React.FC<{
  item: CardBurnTrigger;
  artStyle: CardArtStyle;
  prefersReducedMotion: boolean;
  onComplete: (id: string) => void;
}> = ({ item, artStyle, prefersReducedMotion, onComplete }) => {
  const shaderCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressMv = useMotionValue(0);
  const completedRef = useRef(false);

  const canvasW = Math.max(80, Math.round(item.width + PAD_PX * 2));
  const canvasH = Math.max(110, Math.round(item.height + PAD_PX * 2));
  const durationSec = prefersReducedMotion ? 0.5 : 1.32;

  useEffect(() => {
    const canvas = shaderCanvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvasW * dpr);
    canvas.height = Math.floor(canvasH * dpr);

    const palette = getBurnPalette(item);
    const seed = ((item.x * 0.13 + item.y * 0.07 + item.value * 1.37) % 10) + 1.0;
    const cardTexCanvas = createCardTextureCanvas(item, artStyle);

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
    });

    let cleanupGl: (() => void) | null = null;
    let drawShaderFrame: ((p: number) => void) | null = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
      const program = vs && fs ? gl.createProgram() : null;

      if (vs && fs && program) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);

          // Subdivided 16 x 24 3D mesh grid
          const cols = 16;
          const rows = 24;
          const verts: number[] = [];
          const indices: number[] = [];

          for (let r = 0; r <= rows; r++) {
            const v = r / rows;
            const py = 1.0 - 2.0 * v;
            for (let c = 0; c <= cols; c++) {
              const u = c / cols;
              const px = -1.0 + 2.0 * u;
              verts.push(px, py, u, 1.0 - v);
            }
          }

          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const tl = r * (cols + 1) + c;
              const tr = tl + 1;
              const bl = (r + 1) * (cols + 1) + c;
              const br = bl + 1;
              indices.push(tl, bl, tr, tr, bl, br);
            }
          }

          const vbo = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

          const ibo = gl.createBuffer();
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

          const aPos = gl.getAttribLocation(program, 'a_pos');
          const aUv = gl.getAttribLocation(program, 'a_uv');
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
          gl.enableVertexAttribArray(aUv);
          gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

          const tex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cardTexCanvas);

          const uCardTex = gl.getUniformLocation(program, 'u_cardTex');
          const uProgress = gl.getUniformLocation(program, 'u_progress');
          const uSeed = gl.getUniformLocation(program, 'u_seed');
          const uPadUv = gl.getUniformLocation(program, 'u_padUv');
          const uEmberColor = gl.getUniformLocation(program, 'u_emberColor');
          const uRimColor = gl.getUniformLocation(program, 'u_rimColor');

          gl.uniform1i(uCardTex, 0);
          gl.uniform1f(uSeed, seed);
          gl.uniform2f(uPadUv, PAD_PX / canvasW, PAD_PX / canvasH);
          gl.uniform3f(uEmberColor, ...palette.emberVec);
          gl.uniform3f(uRimColor, ...palette.rimVec);

          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

          const indexCount = indices.length;
          drawShaderFrame = (progress: number) => {
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.uniform1f(uProgress, progress);
            gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
          };

          cleanupGl = () => {
            gl.deleteTexture(tex);
            gl.deleteBuffer(vbo);
            gl.deleteBuffer(ibo);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
          };
        } else {
          gl.deleteProgram(program);
          gl.deleteShader(vs);
          gl.deleteShader(fs);
        }
      }
    }

    // 2D procedural fallback if WebGL is unavailable
    if (!drawShaderFrame) {
      const ctx2d = canvas.getContext('2d');
      drawShaderFrame = (progress: number) => {
        if (!ctx2d) return;
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.clearRect(0, 0, canvasW, canvasH);
        const cardLeft = PAD_PX;
        const cardTop = PAD_PX;
        const remainFrac = Math.max(0, 1 - progress);
        ctx2d.save();
        ctx2d.globalAlpha = remainFrac;
        ctx2d.drawImage(cardTexCanvas, cardLeft, cardTop, item.width, item.height);
        ctx2d.globalCompositeOperation = 'source-atop';
        const lineY = cardTop + item.height * remainFrac;
        const grad = ctx2d.createLinearGradient(0, lineY - 14, 0, lineY + 14);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.5, palette.ember);
        grad.addColorStop(1, 'rgba(0,0,0,1)');
        ctx2d.fillStyle = grad;
        ctx2d.fillRect(cardLeft, cardTop, item.width, item.height);
        ctx2d.restore();
      };
    }

    drawShaderFrame(0);
    const unsub = progressMv.on('change', (latest) => {
      drawShaderFrame?.(latest);
    });
    const controls = animate(progressMv, 1, {
      duration: durationSec,
      ease: [0.22, 1, 0.36, 1],
    });

    return () => {
      controls.stop();
      unsub();
      cleanupGl?.();
    };
  }, [item, artStyle, canvasW, canvasH, durationSec, progressMv]);

  return (
    <div
      style={{
        left: `${item.x}px`,
        top: `${item.y}px`,
        width: `${canvasW}px`,
        height: `${canvasH}px`,
        marginLeft: `${-canvasW / 2}px`,
        marginTop: `${-canvasH / 2}px`,
        perspective: '1050px',
      }}
      className="absolute pointer-events-none"
    >
      <motion.div
        style={{ transformStyle: 'preserve-3d' }}
        initial={{
          opacity: 1,
          scale: 1,
          rotateX: 0,
          rotateY: 0,
          rotateZ: 0,
          y: 0,
        }}
        animate={
          prefersReducedMotion
            ? {
                opacity: [1, 0.6, 0],
                scale: [1, 1.04, 0.96],
              }
            : {
                opacity: [1, 1, 0.96, 0],
                scale: [1, 1.13, 1.08, 0.9],
                rotateX: [0, 16, -12, 24],
                rotateY: [0, -28, 22, -36],
                rotateZ: [0, -3, 4, -5],
                y: [0, -10, -18, -26],
              }
        }
        transition={{
          duration: durationSec,
          ease: [0.22, 1, 0.36, 1],
          times: prefersReducedMotion ? [0, 0.5, 1] : [0, 0.25, 0.7, 1],
        }}
        onAnimationComplete={() => {
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete(item.id);
          }
        }}
        className="w-full h-full will-change-transform"
      >
        <canvas
          ref={shaderCanvasRef}
          className="w-full h-full block"
          aria-hidden="true"
        />
      </motion.div>
    </div>
  );
};

export const CardBurnOverlay: React.FC<CardBurnOverlayProps> = ({ burnEvent }) => {
  const { getCardArtStyle } = useCardArtStyle();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burnsRef = useRef<ActiveBurnInstance[]>([]);
  const sizeRef = useRef<{ width: number; height: number }>({ width: 900, height: 540 });
  const loopRunningRef = useRef<boolean>(false);
  const startLoopRef = useRef<() => void>(() => {});
  const [transmuteQueue, setTransmuteQueue] = useState<CardBurnTrigger[]>([]);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (!burnEvent) return;

    // Transmuted cards use the Framer Motion 3D dissolve shader instead of simple 2D ash particles
    if (burnEvent.reason === 'card_transmuted') {
      setTransmuteQueue((prev) => [...prev.slice(-3), burnEvent]);
      return;
    }

    const instance: ActiveBurnInstance = {
      trigger: burnEvent,
      startTime: performance.now(),
      duration: prefersReducedMotion ? 520 : 1550,
      lastSpawnBand: 0,
      seedOffset: Math.random() * Math.PI * 2,
      ash: [],
      smoke: [],
    };

    burnsRef.current.push(instance);
    if (burnsRef.current.length > 6) {
      burnsRef.current.shift();
    }

    if (!loopRunningRef.current) {
      startLoopRef.current();
    }
  }, [burnEvent, prefersReducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const syncSize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      sizeRef.current = { width: w, height: h };
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(parent);

    let rafId = 0;

    const burnCurveOffset = (nx: number, burnProgress: number, seed: number) => {
      return (
        Math.sin(nx * Math.PI * 3.1 + seed + burnProgress * 5.0) * 5.5 +
        Math.cos(nx * Math.PI * 6.5 - seed * 1.4) * 2.8
      );
    };

    const drawRoundedCardPath = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(x, y, w, h, r);
      } else {
        ctx.rect(x, y, w, h);
      }
    };

    const step = (now: number) => {
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      const activeBurns = burnsRef.current;

      for (let bIdx = activeBurns.length - 1; bIdx >= 0; bIdx--) {
        const burn = activeBurns[bIdx];
        const { trigger } = burn;
        const elapsed = now - burn.startTime;
        const rawProgress = Math.max(0, Math.min(1, elapsed / burn.duration));
        const burnPhase = Math.min(1, rawProgress / 0.72);
        const burnSweep = easeOutCubic(burnPhase);
        const palette = getBurnPalette(trigger);

        const cardX = trigger.x;
        const cardY = trigger.y;
        const cardW = trigger.width;
        const cardH = trigger.height;
        const cornerR = Math.min(12, cardW * 0.14);

        const sweepBaseY = cardY + cardH * (1 - burnSweep);

        if (burnPhase < 0.99 && !prefersReducedMotion) {
          const cardAlpha = (1 - Math.pow(burnPhase, 1.8)) * 0.92;
          ctx.save();
          drawRoundedCardPath(cardX, cardY, cardW, cardH, cornerR);
          ctx.clip();

          ctx.beginPath();
          ctx.moveTo(cardX - 4, cardY - 4);
          ctx.lineTo(cardX + cardW + 4, cardY - 4);
          const steps = 16;
          for (let s = steps; s >= 0; s--) {
            const nx = s / steps;
            const px = cardX + nx * cardW;
            const py = sweepBaseY + burnCurveOffset(nx, burnSweep, burn.seedOffset);
            ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.clip();

          const bodyGrad = ctx.createLinearGradient(cardX, cardY, cardX, sweepBaseY + 12);
          bodyGrad.addColorStop(0, `rgba(28, 20, 16, ${cardAlpha * 0.92})`);
          bodyGrad.addColorStop(0.65, `rgba(${palette.emberRgb}, ${cardAlpha * 0.34})`);
          bodyGrad.addColorStop(1, `rgba(12, 8, 6, ${cardAlpha * 0.96})`);
          ctx.fillStyle = bodyGrad;
          ctx.fillRect(cardX, cardY, cardW, cardH);

          ctx.strokeStyle = `rgba(${palette.emberRgb}, ${cardAlpha * 0.75})`;
          ctx.lineWidth = 2;
          drawRoundedCardPath(cardX + 1, cardY + 1, cardW - 2, cardH - 2, Math.max(4, cornerR - 1));
          ctx.stroke();

          ctx.fillStyle = `rgba(254, 243, 199, ${cardAlpha * 0.72})`;
          ctx.font = `bold ${Math.max(10, Math.round(cardW * 0.19))}px Cinzel, serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(
            trigger.isEvent ? '⚡' : trigger.isJoker ? '✦' : String(trigger.value),
            cardX + cardW * 0.5,
            cardY + cardH * 0.44
          );

          ctx.restore();

          ctx.save();
          drawRoundedCardPath(cardX, cardY, cardW, cardH, cornerR);
          ctx.clip();

          ctx.beginPath();
          for (let s = 0; s <= steps; s++) {
            const nx = s / steps;
            const px = cardX + nx * cardW;
            const py = sweepBaseY + burnCurveOffset(nx, burnSweep, burn.seedOffset);
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = `rgba(15, 9, 6, ${(1 - burnPhase) * 0.92})`;
          ctx.lineWidth = 6.5;
          ctx.stroke();

          ctx.strokeStyle = palette.ember;
          ctx.lineWidth = 2.6;
          ctx.stroke();

          ctx.strokeStyle = palette.rim;
          ctx.lineWidth = 1.0;
          ctx.stroke();
          ctx.restore();
        } else if (prefersReducedMotion && rawProgress < 1) {
          const calmAlpha = (1 - rawProgress) * 0.55;
          ctx.save();
          drawRoundedCardPath(cardX, cardY, cardW, cardH, cornerR);
          ctx.fillStyle = `rgba(${palette.emberRgb}, ${calmAlpha * 0.35})`;
          ctx.strokeStyle = `rgba(${palette.emberRgb}, ${calmAlpha})`;
          ctx.lineWidth = 2;
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        if (!prefersReducedMotion && burnPhase < 0.96) {
          const spawnCount = burnPhase < 0.18 ? 10 : 7;
          for (let i = 0; i < spawnCount; i++) {
            const nx = Math.random();
            const px = cardX + nx * cardW + (Math.random() - 0.5) * 6;
            const py =
              sweepBaseY +
              burnCurveOffset(nx, burnSweep, burn.seedOffset) +
              (Math.random() - 0.5) * 6;
            const isEmber = Math.random() < 0.42;

            burn.ash.push({
              x: px,
              y: py,
              vx: (Math.random() - 0.5) * 1.15,
              vy: -(0.55 + Math.random() * 1.45),
              size: isEmber ? 1.4 + Math.random() * 2.1 : 1.8 + Math.random() * 3.1,
              aspect: 0.45 + Math.random() * 0.55,
              rotation: Math.random() * Math.PI * 2,
              spin: (Math.random() - 0.5) * 0.14,
              life: 0,
              maxLife: isEmber ? 38 + Math.random() * 26 : 54 + Math.random() * 36,
              swayFreq: 0.06 + Math.random() * 0.08,
              swayAmp: 0.35 + Math.random() * 0.65,
              phase: Math.random() * Math.PI * 2,
              emberColor: palette.emberRgb,
              ashColor: palette.ash,
              isEmber,
            });
          }

          if (Math.random() < 0.58) {
            const nx = 0.15 + Math.random() * 0.7;
            burn.smoke.push({
              x: cardX + nx * cardW,
              y: sweepBaseY + burnCurveOffset(nx, burnSweep, burn.seedOffset),
              vx: (Math.random() - 0.5) * 0.45,
              vy: -(0.45 + Math.random() * 0.7),
              radius: 9 + Math.random() * 12,
              alpha: 0.22,
              decay: 0.006 + Math.random() * 0.004,
              color: palette.emberRgb,
            });
          }
        }

        for (let sIdx = burn.smoke.length - 1; sIdx >= 0; sIdx--) {
          const sm = burn.smoke[sIdx];
          sm.x += sm.vx;
          sm.y += sm.vy;
          sm.radius += 0.26;
          sm.alpha -= sm.decay;

          if (sm.alpha <= 0.01) {
            burn.smoke.splice(sIdx, 1);
            continue;
          }

          const g = ctx.createRadialGradient(sm.x, sm.y, 1, sm.x, sm.y, sm.radius);
          g.addColorStop(0, `rgba(${sm.color}, ${sm.alpha * 0.45})`);
          g.addColorStop(0.5, `rgba(100, 116, 139, ${sm.alpha * 0.3})`);
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sm.x, sm.y, sm.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        for (let aIdx = burn.ash.length - 1; aIdx >= 0; aIdx--) {
          const p = burn.ash[aIdx];
          p.life += 1;
          if (p.life >= p.maxLife) {
            burn.ash.splice(aIdx, 1);
            continue;
          }

          const t = p.life / p.maxLife;
          p.phase += p.swayFreq;
          p.x += p.vx + Math.sin(p.phase) * p.swayAmp;
          p.y += p.vy;
          p.vy *= 0.992;
          p.vx *= 0.985;
          p.rotation += p.spin;

          const alpha =
            t < 0.15 ? (t / 0.15) * 0.95 : Math.max(0, (1 - t) / 0.85) * 0.92;
          const isHot = p.isEmber && t < 0.42;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);

          if (isHot) {
            ctx.fillStyle = `rgba(${p.emberColor}, ${alpha * 0.32})`;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 1.45, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(${p.emberColor}, ${alpha})`;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const w = p.size;
            const h = p.size * p.aspect;
            ctx.fillStyle =
              t < 0.6
                ? `rgba(${p.ashColor}, ${alpha * 0.82})`
                : `rgba(148, 163, 184, ${alpha * 0.7})`;
            ctx.beginPath();
            ctx.moveTo(-w * 0.6, 0);
            ctx.lineTo(0, -h * 0.65);
            ctx.lineTo(w * 0.65, h * 0.15);
            ctx.lineTo(-w * 0.1, h * 0.65);
            ctx.closePath();
            ctx.fill();
          }

          ctx.restore();
        }

        if (rawProgress >= 1 && burn.ash.length === 0 && burn.smoke.length === 0) {
          activeBurns.splice(bIdx, 1);
        }
      }

      if (activeBurns.length > 0) {
        rafId = requestAnimationFrame(step);
      } else {
        loopRunningRef.current = false;
      }
    };

    startLoopRef.current = () => {
      if (loopRunningRef.current) return;
      loopRunningRef.current = true;
      rafId = requestAnimationFrame(step);
    };

    if (burnsRef.current.length > 0) {
      startLoopRef.current();
    }

    return () => {
      loopRunningRef.current = false;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-[38] overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
      <AnimatePresence>
        {transmuteQueue.map((item) => (
          <TransmuteDissolveCard3D
            key={item.id}
            item={item}
            artStyle={getCardArtStyle(item.cardId, item.artStyle)}
            prefersReducedMotion={prefersReducedMotion}
            onComplete={(completedId) => {
              setTransmuteQueue((prev) => prev.filter((q) => q.id !== completedId));
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
