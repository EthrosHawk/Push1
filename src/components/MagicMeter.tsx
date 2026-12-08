import React from 'react';
import { Flame, Sparkles, AlertTriangle, Eye, Zap, Compass, Moon } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface MagicMeterProps {
  ambientMagic: number; // 0 to maxAmbient
  maxAmbient?: number;
  hasPermanentSense?: boolean;
  onOpenSenseModal?: () => void;
  canSense?: boolean;
  resonanceSurgeBoost?: number;
}

export const MagicMeter: React.FC<MagicMeterProps> = ({
  ambientMagic,
  maxAmbient = 3000,
  hasPermanentSense = false,
  onOpenSenseModal,
  canSense = false,
  resonanceSurgeBoost = 0,
}) => {
  const { language } = useLanguage();
  const safeMax = Math.max(1, maxAmbient);
  const percentage = Math.max(0, Math.min(100, (ambientMagic / safeMax) * 100));
  const [meterPulse, setMeterPulse] = React.useState<'gain' | 'loss' | null>(null);
  const prevRef = React.useRef<number>(ambientMagic);
  const prevBoostRef = React.useRef<number>(resonanceSurgeBoost);

  React.useEffect(() => {
    const diff = ambientMagic - prevRef.current;
    const boostDropped = resonanceSurgeBoost < prevBoostRef.current;
    prevBoostRef.current = resonanceSurgeBoost;

    if (Math.abs(diff) >= 15 && !(diff < 0 && boostDropped)) {
      setMeterPulse(diff > 0 ? 'gain' : 'loss');
      const timer = setTimeout(() => setMeterPulse(null), 1200);
      prevRef.current = ambientMagic;
      return () => clearTimeout(timer);
    }
    prevRef.current = ambientMagic;
  }, [ambientMagic, resonanceSurgeBoost]);

  // Dynamic qualitative boundaries scaled to user-set maxAmbient
  const weakCeiling = Math.max(1, Math.floor(safeMax * 0.4) - 1);
  const fineFloor = Math.floor(safeMax * 0.4);
  const fineCeiling = Math.max(fineFloor, Math.floor(safeMax * 0.6) - 1);

  // Qualitative Atmospheric Tiers:
  // Strong: 60% to 100%
  // Fine: 40% to 59%
  // Weak: 1% to 39%
  // Dissipated: 0%
  let tierLabel = language === 'fr' ? 'Forte' : 'Strong';
  let tierIcon = <Sparkles className="w-3.5 h-3.5 text-amber-300" />;
  let barGradient = 'from-amber-600 via-amber-400 to-yellow-300';
  let glowColor = 'rgba(245, 158, 11, 0.45)';
  let tierColor = 'text-amber-200';
  let tierBg = 'bg-amber-950/60 border-amber-500/40';

  if (percentage <= 0) {
    tierLabel = language === 'fr' ? 'Dissipée' : 'Dissipated';
    tierIcon = <Moon className="w-3.5 h-3.5 text-slate-400" />;
    barGradient = 'from-neutral-800 to-neutral-700';
    glowColor = 'rgba(100, 116, 139, 0.2)';
    tierColor = 'text-slate-400';
    tierBg = 'bg-black/60 border-neutral-700/40';
  } else if (percentage < 40) {
    tierLabel = language === 'fr' ? 'Faible' : 'Weak';
    tierIcon = <AlertTriangle className="w-3.5 h-3.5 text-red-400 animate-pulse" />;
    barGradient = 'from-red-700 via-rose-600 to-amber-500';
    glowColor = 'rgba(220, 38, 38, 0.6)';
    tierColor = 'text-red-300';
    tierBg = 'bg-red-950/60 border-red-600/50';
  } else if (percentage < 60) {
    tierLabel = language === 'fr' ? 'Stable' : 'Fine';
    tierIcon = <Flame className="w-3.5 h-3.5 text-amber-400" />;
    barGradient = 'from-amber-700 via-amber-500 to-orange-400';
    glowColor = 'rgba(217, 119, 6, 0.45)';
    tierColor = 'text-amber-300';
    tierBg = 'bg-amber-950/50 border-amber-700/50';
  } else {
    // 60% to 100%
    tierLabel = language === 'fr' ? 'Forte' : 'Strong';
    tierIcon = <Zap className="w-3.5 h-3.5 text-yellow-300" />;
    barGradient = 'from-amber-600 via-amber-400 to-yellow-200';
    glowColor = 'rgba(245, 158, 11, 0.55)';
    tierColor = 'text-amber-100';
    tierBg = 'bg-amber-950/70 border-amber-400/50';
  }

  let rippleClass =
    resonanceSurgeBoost > 0
      ? 'border-emerald-400/75 shadow-[0_0_20px_rgba(16,185,129,0.28)]'
      : 'border-amber-900/40';
  if (meterPulse === 'gain') {
    rippleClass = 'border-amber-400 ring-2 ring-amber-400/80 shadow-[0_0_25px_rgba(245,158,11,0.6)]';
  } else if (meterPulse === 'loss') {
    rippleClass = 'border-red-500 ring-2 ring-red-500/80 shadow-[0_0_25px_rgba(220,38,38,0.7)] animate-surge-glitch';
  }

  return (
    <div
      data-resonance-surge={resonanceSurgeBoost > 0 ? String(resonanceSurgeBoost) : undefined}
      className={`resonance-panel relative w-full max-w-xl mx-auto px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl border bg-[#16100d]/90 backdrop-blur-md shadow-2xl transition-all duration-500 ${rippleClass}`}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <div className="flex items-center gap-1.5 min-w-0">
          {tierIcon}
          <span className="resonance-accent-text text-[11px] uppercase tracking-wider font-cinzel font-semibold text-amber-200/90 whitespace-nowrap">
            {language === 'fr' ? 'Magie Ambiante' : 'Ambient Magic'}
          </span>
          {resonanceSurgeBoost > 0 && (
            <span
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-400/65 text-[10px] font-cinzel font-bold text-emerald-200 whitespace-nowrap shrink-0"
              title={
                language === 'fr'
                  ? `Sursaut de Résonance temporaire (+${resonanceSurgeBoost} Magie)`
                  : `Temporary Resonance Surge (+${resonanceSurgeBoost} Magic)`
              }
            >
              <Zap className="w-2.5 h-2.5 text-emerald-300" />
              <span>
                +{resonanceSurgeBoost} {language === 'fr' ? 'Sursaut' : 'Surge'}
              </span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Qualitative Tier Badge or Attuned Exact Value */}
          {hasPermanentSense ? (
            <div className="resonance-chip flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/60 shadow-[0_0_10px_rgba(245,158,11,0.3)]">
              <Eye className="w-3 h-3 text-amber-300 resonance-accent-text" />
              <span className="text-xs font-mono-numbers font-bold text-amber-200 tracking-wider">
                {ambientMagic}
                <span className="text-amber-400/60 font-normal text-[10px]">
                  {' '}/ {maxAmbient} ({language === 'fr' ? 'Harmonisé' : 'Attuned'})
                </span>
              </span>
            </div>
          ) : (
            <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border ${tierBg}`}>
              <span className={`text-xs font-cinzel font-extrabold tracking-wider ${tierColor}`}>
                {tierLabel}
              </span>
            </div>
          )}

          {/* Quick Divination Trigger Button */}
          {canSense && !hasPermanentSense && onOpenSenseModal && (
            <button
              type="button"
              onClick={onOpenSenseModal}
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-sky-950/60 hover:bg-sky-900/60 border border-sky-600/50 text-[10px] font-cinzel font-bold text-sky-200 transition-colors cursor-pointer"
              title={
                language === 'fr'
                  ? 'Utiliser 100 magie pour sonder la quantité restante (DD 6, 20 naturel révèle la jauge jusqu’à la fin)'
                  : 'Use 100 ambient magic to sense exact amount left (DC 6, Nat 20 reveals gauge until end of match)'
              }
            >
              <Eye className="w-3 h-3 text-sky-400" />
              <span>{language === 'fr' ? 'Sonder' : 'Sense'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress Track */}
      <div className="relative w-full h-2.5 bg-black/70 rounded-full overflow-hidden border border-amber-950/60 shadow-inner">
        <div
          className={`h-full bg-gradient-to-r ${barGradient} ${
            percentage >= 60 ? 'resonance-progress-fill' : ''
          } transition-all duration-700 ease-out`}
          style={{
            width: `${percentage}%`,
            boxShadow: `0 0 14px ${glowColor}`,
          }}
        />
        {/* Subtle graduation hash marks (at 40% and 60%) */}
        <div className="absolute top-0 bottom-0 left-[40%] w-[1px] bg-black/40 pointer-events-none" />
        <div className="absolute top-0 bottom-0 left-[60%] w-[1px] bg-black/40 pointer-events-none" />
      </div>

      {/* Range Markers adapted to maxAmbient */}
      <div className="hidden sm:flex items-center justify-between text-[9px] font-cinzel text-amber-400/60 mt-1 select-none">
        <span className="flex items-center gap-1">
          <Moon className="w-2.5 h-2.5" />
          <span>0</span>
        </span>
        <span className="text-amber-500/40">·</span>
        <span>{language === 'fr' ? `Faible (1-${weakCeiling})` : `Weak (1-${weakCeiling})`}</span>
        <span className="text-amber-500/40">·</span>
        <span>{language === 'fr' ? `Stable (${fineFloor}-${fineCeiling})` : `Fine (${fineFloor}-${fineCeiling})`}</span>
        <span className="text-amber-500/40">·</span>
        <span className="flex items-center gap-1 text-amber-300 resonance-accent-text font-bold">
          <Sparkles className="w-2.5 h-2.5 text-amber-400 resonance-accent-text" />
          <span>{maxAmbient} Max</span>
        </span>
      </div>
    </div>
  );
};
