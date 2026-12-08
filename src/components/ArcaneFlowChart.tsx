import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Activity, Flame, Layers, Sparkles, X } from 'lucide-react';
import { TableMaterialTier } from '../types/game';
import { getTableMaterialInfo } from './TableSurfaceMaterial';
import { useLanguage } from '../i18n/LanguageContext';

export interface ArcaneStrainHistoryPoint {
  step: number;
  timestamp: number;
  round: number;
  strain: number;
  rawSurgeCount: number;
  totalMagicConsumed: number;
  ambientMagic: number;
  maxAmbient: number;
  materialTier: TableMaterialTier;
  eventLabelEn: string;
  eventLabelFr: string;
  isTierCross?: boolean;
}

export interface ArcaneFlowChartProps {
  history: ArcaneStrainHistoryPoint[];
  currentStrain: number;
  isFr: boolean;
  activePointIndex: number | null;
  onSelectPointIndex: (idx: number | null) => void;
}

interface DecayBandDef {
  tier: TableMaterialTier;
  min: number;
  max: number;
  labelEn: string;
  labelFr: string;
  fill: string;
  lineColor: string;
  textColor: string;
}

const DECAY_BANDS: DecayBandDef[] = [
  {
    tier: 'mahogany',
    min: 0,
    max: 2.0,
    labelEn: 'Mahogany',
    labelFr: 'Acajou',
    fill: 'rgba(180, 83, 9, 0.08)',
    lineColor: 'rgba(217, 119, 6, 0.35)',
    textColor: '#fbbf24',
  },
  {
    tier: 'weathered_walnut',
    min: 2.0,
    max: 4.5,
    labelEn: 'Weathered Walnut',
    labelFr: 'Noyer Patiné',
    fill: 'rgba(217, 119, 6, 0.1)',
    lineColor: 'rgba(245, 158, 11, 0.48)',
    textColor: '#f59e0b',
  },
  {
    tier: 'ash_driftwood',
    min: 4.5,
    max: 7.5,
    labelEn: 'Ashen Driftwood',
    labelFr: 'Bois Flotté Cendré',
    fill: 'rgba(139, 92, 246, 0.11)',
    lineColor: 'rgba(167, 139, 250, 0.52)',
    textColor: '#c084fc',
  },
  {
    tier: 'charred_driftwood',
    min: 7.5,
    max: 16,
    labelEn: 'Charred Driftwood',
    labelFr: 'Bois Carbonisé',
    fill: 'rgba(225, 29, 72, 0.13)',
    lineColor: 'rgba(251, 113, 133, 0.62)',
    textColor: '#fb7185',
  },
];

export const ArcaneFlowChart: React.FC<ArcaneFlowChartProps> = ({
  history,
  currentStrain,
  isFr,
  activePointIndex,
  onSelectPointIndex,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [chartWidth, setChartWidth] = useState<number>(360);

  const normalizedData = useMemo<ArcaneStrainHistoryPoint[]>(() => {
    if (history.length > 0) return history;
    return [
      {
        step: 0,
        timestamp: Date.now(),
        round: 1,
        strain: currentStrain,
        rawSurgeCount: 0,
        totalMagicConsumed: 0,
        ambientMagic: 3000,
        maxAmbient: 3000,
        materialTier: getTableMaterialInfo(currentStrain).tier,
        eventLabelEn: 'Opening deal — table pristine',
        eventLabelFr: 'Donne initiale — table intacte',
      },
    ];
  }, [history, currentStrain]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = Math.max(260, Math.floor(el.getBoundingClientRect().width));
      setChartWidth(next);
    };
    updateWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => updateWidth());
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const width = chartWidth;
    const height = 248;
    const margin = { top: 18, right: 16, bottom: 30, left: 36 };
    const innerW = Math.max(120, width - margin.left - margin.right);
    const innerH = Math.max(100, height - margin.top - margin.bottom);

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('width', width).attr('height', height);

    const maxStep = Math.max(1, normalizedData[normalizedData.length - 1]?.step ?? 1);
    const peakStrain = d3.max(normalizedData, (d) => d.strain) ?? 0;
    const yMax = Math.max(8.5, Math.ceil((peakStrain + 1.2) * 2) / 2);

    const xScale = d3.scaleLinear().domain([0, maxStep]).range([0, innerW]);
    const yScale = d3.scaleLinear().domain([0, yMax]).range([innerH, 0]);

    const defs = svg.append('defs');

    // Vertical chromatic area gradient reflecting Mahogany -> Walnut -> Driftwood -> Charred strain
    const areaGrad = defs
      .append('linearGradient')
      .attr('id', 'arcane-flow-area-grad')
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', 0)
      .attr('y1', yScale(yMax))
      .attr('x2', 0)
      .attr('y2', yScale(0));

    areaGrad.append('stop').attr('offset', '0%').attr('stop-color', '#fb7185').attr('stop-opacity', 0.44);
    areaGrad.append('stop').attr('offset', '36%').attr('stop-color', '#c084fc').attr('stop-opacity', 0.3);
    areaGrad.append('stop').attr('offset', '70%').attr('stop-color', '#f59e0b').attr('stop-opacity', 0.18);
    areaGrad.append('stop').attr('offset', '100%').attr('stop-color', '#78350f').attr('stop-opacity', 0.03);

    // Line stroke gradient matching the material decay spectrum
    const strokeGrad = defs
      .append('linearGradient')
      .attr('id', 'arcane-flow-stroke-grad')
      .attr('gradientUnits', 'userSpaceOnUse')
      .attr('x1', 0)
      .attr('y1', yScale(yMax))
      .attr('x2', 0)
      .attr('y2', yScale(0));

    strokeGrad.append('stop').attr('offset', '0%').attr('stop-color', '#fda4af');
    strokeGrad.append('stop').attr('offset', '32%').attr('stop-color', '#e879f9');
    strokeGrad.append('stop').attr('offset', '65%').attr('stop-color', '#fbbf24');
    strokeGrad.append('stop').attr('offset', '100%').attr('stop-color', '#d97706');

    // Soft glow filter for the strain flow line
    const glowFilter = defs
      .append('filter')
      .attr('id', 'arcane-flow-glow')
      .attr('x', '-15%')
      .attr('y', '-15%')
      .attr('width', '130%')
      .attr('height', '130%');
    glowFilter.append('feGaussianBlur').attr('stdDeviation', '2.4').attr('result', 'blur');
    const feMerge = glowFilter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'blur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    const root = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // 1. Decay Tier Horizontal Bands & Threshold Hairlines
    const bandsGroup = root.append('g').attr('class', 'decay-bands');
    DECAY_BANDS.forEach((band) => {
      const clampedMin = Math.max(0, Math.min(yMax, band.min));
      const clampedMax = Math.max(0, Math.min(yMax, band.max));
      if (clampedMax <= clampedMin) return;

      const yTop = yScale(clampedMax);
      const yBottom = yScale(clampedMin);

      bandsGroup
        .append('rect')
        .attr('x', 0)
        .attr('y', yTop)
        .attr('width', innerW)
        .attr('height', Math.max(0, yBottom - yTop))
        .attr('fill', band.fill);

      if (band.min > 0 && band.min <= yMax) {
        bandsGroup
          .append('line')
          .attr('x1', 0)
          .attr('x2', innerW)
          .attr('y1', yScale(band.min))
          .attr('y2', yScale(band.min))
          .attr('stroke', band.lineColor)
          .attr('stroke-width', 1)
          .attr('stroke-dasharray', '4 4');

        bandsGroup
          .append('text')
          .attr('x', innerW - 4)
          .attr('y', yScale(band.min) - 4)
          .attr('text-anchor', 'end')
          .attr('fill', band.textColor)
          .attr('font-size', 9.5)
          .attr('font-weight', 600)
          .attr('opacity', 0.85)
          .text(`${isFr ? band.labelFr : band.labelEn} (${band.min.toFixed(1)})`);
      }
    });

    // 2. Round transition vertical guides
    const roundGroup = root.append('g').attr('class', 'round-markers');
    let prevRound = normalizedData[0]?.round ?? 1;
    normalizedData.forEach((pt, idx) => {
      if (idx > 0 && pt.round > prevRound) {
        const rx = xScale(pt.step);
        roundGroup
          .append('line')
          .attr('x1', rx)
          .attr('x2', rx)
          .attr('y1', 0)
          .attr('y2', innerH)
          .attr('stroke', 'rgba(251, 191, 36, 0.28)')
          .attr('stroke-width', 1)
          .attr('stroke-dasharray', '2 3');

        roundGroup
          .append('text')
          .attr('x', Math.min(innerW - 14, rx + 4))
          .attr('y', 10)
          .attr('fill', 'rgba(253, 230, 138, 0.75)')
          .attr('font-size', 9)
          .attr('font-weight', 700)
          .text(`R${pt.round}`);
        prevRound = pt.round;
      }
    });

    // 3. Axes (clean minimal dark-surface typography)
    const xTickCount = Math.min(6, Math.max(2, maxStep));
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(xTickCount)
      .tickFormat((d) => `#${Math.round(Number(d))}`)
      .tickSize(4);

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(5)
      .tickFormat((d) => Number(d).toFixed(1))
      .tickSize(-innerW);

    const yAxisG = root.append('g').call(yAxis);
    yAxisG.select('.domain').remove();
    yAxisG
      .selectAll('.tick line')
      .attr('stroke', 'rgba(245, 158, 11, 0.08)')
      .attr('stroke-dasharray', '2 4');
    yAxisG
      .selectAll('.tick text')
      .attr('fill', 'rgba(253, 230, 138, 0.65)')
      .attr('font-size', 10)
      .style('font-variant-numeric', 'tabular-nums');

    const xAxisG = root.append('g').attr('transform', `translate(0,${innerH})`).call(xAxis);
    xAxisG.select('.domain').attr('stroke', 'rgba(245, 158, 11, 0.22)');
    xAxisG.selectAll('.tick line').attr('stroke', 'rgba(245, 158, 11, 0.25)');
    xAxisG
      .selectAll('.tick text')
      .attr('fill', 'rgba(253, 230, 138, 0.65)')
      .attr('font-size', 10)
      .style('font-variant-numeric', 'tabular-nums');

    // 4. Strain Flow Area & Line
    const areaGen = d3
      .area<ArcaneStrainHistoryPoint>()
      .x((d) => xScale(d.step))
      .y0(innerH)
      .y1((d) => yScale(d.strain))
      .curve(d3.curveMonotoneX);

    const lineGen = d3
      .line<ArcaneStrainHistoryPoint>()
      .x((d) => xScale(d.step))
      .y((d) => yScale(d.strain))
      .curve(d3.curveMonotoneX);

    if (normalizedData.length > 1) {
      root
        .append('path')
        .datum(normalizedData)
        .attr('d', areaGen)
        .attr('fill', 'url(#arcane-flow-area-grad)');

      root
        .append('path')
        .datum(normalizedData)
        .attr('d', lineGen)
        .attr('fill', 'none')
        .attr('stroke', 'url(#arcane-flow-stroke-grad)')
        .attr('stroke-width', 2.4)
        .attr('stroke-linecap', 'round')
        .attr('filter', 'url(#arcane-flow-glow)');
    }

    // 5. Data point markers (emphasizing tier crossings and active hover point)
    const pointsGroup = root.append('g').attr('class', 'strain-points');
    normalizedData.forEach((pt, idx) => {
      const cx = xScale(pt.step);
      const cy = yScale(pt.strain);
      const isSelected = activePointIndex === idx;
      const isLatest = idx === normalizedData.length - 1;
      const tierColor =
        pt.materialTier === 'charred_driftwood'
          ? '#fb7185'
          : pt.materialTier === 'ash_driftwood'
          ? '#c084fc'
          : pt.materialTier === 'weathered_walnut'
          ? '#fbbf24'
          : '#f59e0b';

      if (isSelected) {
        pointsGroup
          .append('line')
          .attr('x1', cx)
          .attr('x2', cx)
          .attr('y1', 0)
          .attr('y2', innerH)
          .attr('stroke', 'rgba(253, 230, 138, 0.45)')
          .attr('stroke-width', 1)
          .attr('stroke-dasharray', '3 3');
      }

      if (pt.isTierCross || isSelected || isLatest || normalizedData.length <= 14) {
        pointsGroup
          .append('circle')
          .attr('cx', cx)
          .attr('cy', cy)
          .attr('r', isSelected ? 5.5 : pt.isTierCross ? 4.4 : isLatest ? 4.2 : 2.6)
          .attr('fill', isSelected ? '#fffbeb' : tierColor)
          .attr('stroke', isSelected ? tierColor : '#120b07')
          .attr('stroke-width', isSelected ? 2 : 1.5);
      }
    });

    // 6. Interactive D3 pointer overlay for smooth scrubbing across match history
    const bisectStep = d3.bisector<ArcaneStrainHistoryPoint, number>((d) => d.step).center;
    root
      .append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', innerW)
      .attr('height', innerH)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair')
      .on('pointermove', (event: PointerEvent) => {
        const [mx] = d3.pointer(event);
        const hoveredStep = xScale.invert(mx);
        const nearestIdx = bisectStep(normalizedData, hoveredStep);
        const safeIdx = Math.max(0, Math.min(normalizedData.length - 1, nearestIdx));
        onSelectPointIndex(safeIdx);
      })
      .on('pointerleave', () => {
        onSelectPointIndex(null);
      });
  }, [normalizedData, chartWidth, isFr, activePointIndex, onSelectPointIndex]);

  return (
    <div ref={containerRef} className="w-full">
      <svg
        ref={svgRef}
        role="img"
        aria-label={
          isFr
            ? 'Graphique de flux arcanique montrant l’historique de tension arcanique accumulée'
            : 'Arcane Flow Chart mapping accumulated arcane strain over the match'
        }
        className="w-full h-auto block select-none overflow-visible"
      />
    </div>
  );
};

export interface ArcaneFlowDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: ArcaneStrainHistoryPoint[];
  currentStrain: number;
  matchArcaneStrain: number;
  totalMagicConsumed: number;
  currentRound: number;
}

export const ArcaneFlowDrawer: React.FC<ArcaneFlowDrawerProps> = ({
  isOpen,
  onClose,
  history,
  currentStrain,
  matchArcaneStrain,
  totalMagicConsumed,
  currentRound,
}) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) setHoveredIdx(null);
  }, [isOpen]);

  const materialMeta = useMemo(() => getTableMaterialInfo(currentStrain), [currentStrain]);

  const inspectedPoint = useMemo(() => {
    if (history.length === 0) return null;
    if (hoveredIdx !== null && history[hoveredIdx]) return history[hoveredIdx];
    return history[history.length - 1];
  }, [history, hoveredIdx]);

  const playstyleAnalysis = useMemo(() => {
    const peakStrain = history.reduce((acc, p) => Math.max(acc, p.strain), currentStrain);
    if (peakStrain >= 7.5) {
      return {
        titleEn: 'Cataclysmic Weaver',
        titleFr: 'Tisseur Cataclysmique',
        summaryEn:
          'Relentless spellwork and high-voltage surges scorched the mahogany all the way into Charred Driftwood.',
        summaryFr:
          'Des sortilèges incessants et des surtensions répétées ont calciné l’acajou jusqu’au Bois Carbonisé.',
        accent: 'text-rose-300',
      };
    }
    if (peakStrain >= 4.5) {
      return {
        titleEn: 'Volatile Arcanist',
        titleFr: 'Arcaniste Volatil',
        summaryEn:
          'Aggressive manipulation and heavy ambient draw bleached the tabletop into silvered Ashen Driftwood.',
        summaryFr:
          'Des manipulations agressives et une forte dépense ambiante ont blanchi la table en Bois Flotté Cendré.',
        accent: 'text-purple-300',
      };
    }
    if (peakStrain >= 2.0) {
      return {
        titleEn: 'Deliberate Channeler',
        titleFr: 'Canaliseur Méthodique',
        summaryEn:
          'Measured bursts of magic dulled the lacquer into Weathered Walnut while keeping extreme backlash at bay.',
        summaryFr:
          'Des élans magiques dosés ont patiné le vernis en Noyer tout en évitant une fracture extrême.',
        accent: 'text-amber-300',
      };
    }
    return {
      titleEn: 'Restrained Tactician',
      titleFr: 'Tacticien Mesuré',
      summaryEn:
        'Disciplined casting preserved the parlor mahogany with minimal arcane strain across the table.',
      summaryFr:
        'Une pratique disciplinée a préservé l’acajou du salon avec une tension arcanique minimale.',
      accent: 'text-emerald-300',
    };
  }, [history, currentStrain]);

  const milestoneEntries = useMemo(() => {
    return [...history]
      .filter((pt, idx) => idx === 0 || pt.isTierCross || idx === history.length - 1 || pt.strain >= 2)
      .slice(-8)
      .reverse();
  }, [history]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={isFr ? 'Flux Arcanique et Déclin de la Table' : 'Arcane Flow & Table Decay'}
        >
          {/* Scrim backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-xs"
          />

          {/* Slide-out Drawer Panel */}
          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md h-full bg-[#120b08]/98 border-l border-amber-800/60 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-amber-900/50 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-400 shrink-0" />
                  <h2 className="font-cinzel font-bold text-base text-amber-100 truncate">
                    {isFr ? 'Flux Arcanique' : 'Arcane Flow'}
                  </h2>
                </div>
                <p className="text-xs text-amber-200/65 mt-0.5 truncate">
                  {isFr
                    ? `Historique de tension · Manche ${currentRound}`
                    : `Strain history · Round ${currentRound}`}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isFr ? 'Fermer le Flux Arcanique' : 'Close Arcane Flow'}
                className="p-2 rounded-lg text-amber-300/80 hover:text-amber-100 hover:bg-amber-950/60 transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Key Metrics Row (clean unboxed typography with tabular numerals) */}
              <div className="grid grid-cols-3 gap-3 pb-4 border-b border-amber-900/40">
                <div>
                  <div className="text-[11px] text-amber-200/60">
                    {isFr ? 'Tension Actuelle' : 'Current Strain'}
                  </div>
                  <div className="text-xl font-mono font-bold tabular-nums text-purple-200 mt-0.5">
                    {currentStrain.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-amber-200/60">
                    {isFr ? 'Surtensions' : 'Room Surges'}
                  </div>
                  <div className="text-xl font-mono font-bold tabular-nums text-amber-200 mt-0.5">
                    {matchArcaneStrain}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-amber-200/60">
                    {isFr ? 'Magie Dépensée' : 'Magic Spent'}
                  </div>
                  <div className="text-xl font-mono font-bold tabular-nums text-sky-200 mt-0.5">
                    {totalMagicConsumed.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Active Point Readout + D3 Chart */}
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-cinzel font-semibold text-amber-100 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>
                      {isFr ? 'Courbe de Tension & Déclin' : 'Strain & Table Decay Curve'}
                    </span>
                  </span>
                  {inspectedPoint && (
                    <span className="font-mono text-[11px] tabular-nums text-purple-300 shrink-0">
                      #{inspectedPoint.step} · {inspectedPoint.strain.toFixed(2)}
                    </span>
                  )}
                </div>

                <div className="rounded-xl bg-black/45 border border-amber-900/40 px-2.5 pt-2.5 pb-1.5">
                  <ArcaneFlowChart
                    history={history}
                    currentStrain={currentStrain}
                    isFr={isFr}
                    activePointIndex={hoveredIdx}
                    onSelectPointIndex={setHoveredIdx}
                  />
                </div>

                {/* Live Hover / Latest Point Detail */}
                {inspectedPoint && (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-amber-200/75 px-0.5">
                    <span className="font-mono tabular-nums text-amber-300">
                      {isFr ? `Manche ${inspectedPoint.round}` : `Round ${inspectedPoint.round}`}
                    </span>
                    <span aria-hidden="true" className="text-amber-600/60">
                      ·
                    </span>
                    <span className="text-amber-100/90">
                      {isFr
                        ? getTableMaterialInfo(inspectedPoint.strain).nameFr
                        : getTableMaterialInfo(inspectedPoint.strain).nameEn}
                    </span>
                    <span aria-hidden="true" className="text-amber-600/60">
                      ·
                    </span>
                    <span className="truncate">
                      {isFr ? inspectedPoint.eventLabelFr : inspectedPoint.eventLabelEn}
                    </span>
                  </div>
                )}
              </div>

              {/* Playstyle Impact Summary */}
              <div className="pt-4 border-t border-amber-900/40 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-amber-200/60 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{isFr ? 'Impact du Style de Jeu' : 'Playstyle Impact'}</span>
                  </span>
                  <span className={`font-cinzel font-bold ${playstyleAnalysis.accent}`}>
                    {isFr ? playstyleAnalysis.titleFr : playstyleAnalysis.titleEn}
                  </span>
                </div>
                <p className="text-xs text-amber-100/80 leading-relaxed">
                  {isFr ? playstyleAnalysis.summaryFr : playstyleAnalysis.summaryEn}
                </p>
                <div className="flex items-center gap-2 text-[11px] text-amber-300/70 pt-1">
                  <Layers className="w-3 h-3 text-purple-400 shrink-0" />
                  <span>
                    {isFr ? 'Surface actuelle :' : 'Current Surface:'}{' '}
                    <strong className="text-amber-100 font-semibold">
                      {isFr ? materialMeta.nameFr : materialMeta.nameEn}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Recent Strain Inflection Log */}
              <div className="pt-4 border-t border-amber-900/40 space-y-2">
                <h3 className="font-cinzel font-semibold text-xs text-amber-200/80">
                  {isFr ? 'Moments Clés de Déclin' : 'Key Decay Inflections'}
                </h3>
                <div className="divide-y divide-amber-900/30">
                  {milestoneEntries.map((pt) => {
                    const meta = getTableMaterialInfo(pt.strain);
                    return (
                      <div
                        key={`ms_${pt.step}_${pt.timestamp}`}
                        className="py-2 flex items-baseline justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="text-amber-100/90 truncate">
                            {isFr ? pt.eventLabelFr : pt.eventLabelEn}
                          </div>
                          <div className="text-[11px] text-amber-300/60 flex items-center gap-1.5">
                            <span className="font-mono tabular-nums">R{pt.round}</span>
                            <span aria-hidden="true">·</span>
                            <span>{isFr ? meta.nameFr : meta.nameEn}</span>
                          </div>
                        </div>
                        <span className="font-mono text-xs tabular-nums font-semibold text-purple-300 shrink-0">
                          {pt.strain.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
