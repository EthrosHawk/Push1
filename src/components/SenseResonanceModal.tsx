import React, { useState } from 'react';
import { Eye, Sparkles, X, CheckCircle2, XCircle, Zap } from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useLanguage } from '../i18n/LanguageContext';
import { D20Die } from './D20Die';

interface SenseResonanceModalProps {
  currentAmbient: number;
  maxAmbient?: number;
  cost?: number;
  unitLabelEn?: string;
  unitLabelFr?: string;
  onConfirmCast: (roll: number, isNat20: boolean, isSuccess: boolean) => void;
  onClose: () => void;
}

export const SenseResonanceModal: React.FC<SenseResonanceModalProps> = ({
  currentAmbient,
  maxAmbient = 3000,
  cost = 100,
  unitLabelEn = 'Magic',
  unitLabelFr = 'Magie',
  onConfirmCast,
  onClose,
}) => {
  const { t, language } = useLanguage();
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [rollResult, setRollResult] = useState<number | null>(null);
  const [hasResolved, setHasResolved] = useState<boolean>(false);

  const COST = cost;
  const unitLabel = language === 'fr' ? unitLabelFr : unitLabelEn;
  const canAfford = currentAmbient >= COST;

  const handleRollCheck = () => {
    if (isRolling || hasResolved || !canAfford) return;

    setIsRolling(true);
    soundEngine.playInsightCheck();

    let count = 0;
    const interval = setInterval(() => {
      setRollResult(Math.floor(Math.random() * 20) + 1);
      count++;
      if (count > 12) {
        clearInterval(interval);
        const finalRoll = Math.floor(Math.random() * 20) + 1;
        setRollResult(finalRoll);
        setIsRolling(false);
        setHasResolved(true);

        if (finalRoll === 20) {
          soundEngine.playVictory();
        } else if (finalRoll >= 6) {
          soundEngine.playMagicChime();
        } else {
          soundEngine.playSurgeFailure();
        }
      }
    }, 65);
  };

  const handleFinalize = () => {
    if (rollResult === null) return;
    const isNat20 = rollResult === 20;
    const isSuccess = rollResult >= 6;
    onConfirmCast(rollResult, isNat20, isSuccess);
  };

  const isNat20 = rollResult === 20;
  const isSuccess = (rollResult ?? 0) >= 6;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md my-auto bg-[#17100b] border border-sky-800/80 rounded-2xl p-5 sm:p-6 shadow-2xl text-amber-100 flex flex-col gap-4">
        {/* Close Button */}
        {!isRolling && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-sky-400/60 hover:text-sky-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Title */}
        <div className="flex items-center gap-2.5 border-b border-sky-900/40 pb-3">
          <Eye className="w-5 h-5 text-sky-400 shrink-0" />
          <div>
            <h2 className="text-base font-cinzel font-bold text-sky-200">
              {t('senseModal.title')}
            </h2>
            <p className="text-xs text-sky-400/70">
              {t('senseModal.subtitle')}
            </p>
          </div>
        </div>

        {/* Divination Rules & DC description */}
        {!hasResolved && !isRolling && (
          <div className="p-3 bg-black/50 rounded-xl border border-sky-900/40 space-y-2 text-xs">
            <div className="flex justify-between items-center text-amber-200 font-cinzel">
              <span>{language === 'fr' ? 'Coût d’Invocation :' : 'Divination Cost:'}</span>
              <span className="font-mono-numbers font-bold text-sky-300">
                {COST} {unitLabel}{' '}
                <span className="text-amber-500/60 font-normal">
                  ({currentAmbient} {language === 'fr' ? 'dans la chambre' : 'in chamber'})
                </span>
              </span>
            </div>

            <div className="flex justify-between items-center pt-1 border-t border-sky-900/30">
              <span className="text-amber-300/80 font-cinzel">
                {language === 'fr' ? 'DD de Perception :' : 'Perception DC:'}
              </span>
              <span className="font-mono-numbers font-bold text-sky-300 bg-sky-950/80 px-2 py-0.5 rounded border border-sky-700/50">
                {language === 'fr' ? 'Test DD 6 (D20)' : 'DC 6 Check (D20)'}
              </span>
            </div>

            <ul className="list-disc pl-4 space-y-1 text-amber-200/80 text-[11px] pt-1">
              <li>
                <strong>{language === 'fr' ? 'Jet 6 - 19 :' : 'Roll 6 - 19:'}</strong> {language === 'fr' ? 'Révèle avec succès la réserve exacte restante.' : 'Successfully reveals the exact ambient magic remaining for this reading.'}
              </li>
              <li>
                <strong>{language === 'fr' ? 'Jet 20 (20 Naturel) :' : 'Roll 20 (Natural 20):'}</strong> <em>{language === 'fr' ? 'Harmonisation Parfaite !' : 'Attuned Sight!'}</em> {language === 'fr' ? 'Permet d’observer la valeur exacte de la jauge jusqu’à la fin de la partie !' : 'You get to see the gauge’s exact value until the end of the game!'}
              </li>
              <li>
                <strong>{language === 'fr' ? 'Jet sous 6 :' : 'Roll under 6:'}</strong> {language === 'fr' ? 'En cas d’échec, le sens n’indique qu’une approximation floue à 50%.' : 'Failed perception will simply report 50%.'}
              </li>
            </ul>
          </div>
        )}

        {/* D20 Tumbling Visual */}
        {(isRolling || hasResolved) && (
          <div className="p-4 bg-black/60 rounded-xl border border-sky-900/50 flex flex-col items-center gap-3 text-center">
            <div className="text-[11px] font-cinzel uppercase tracking-widest text-sky-300/80">
              {t('senseModal.rollLabel')}
            </div>

            {/* D20 20-Sided Die Component */}
            <D20Die
              value={rollResult}
              isRolling={isRolling}
              isSuccess={isSuccess}
              isNat20={isNat20}
              theme="sky"
              size="md"
            />

            <div className="text-xs font-mono-numbers text-sky-300">
              {isRolling
                ? t('senseModal.rolling')
                : `${language === 'fr' ? 'Jet D-20 : ' : 'D-20 Roll: '}${rollResult} vs DC 6`}
            </div>

            {hasResolved && (
              <div
                className={`w-full p-3 rounded-xl border text-xs leading-relaxed ${
                  isNat20
                    ? 'border-yellow-500/80 bg-amber-950/60 text-amber-100 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                    : isSuccess
                    ? 'border-emerald-800/80 bg-emerald-950/40 text-emerald-200'
                    : 'border-amber-900/80 bg-black/60 text-amber-300'
                }`}
              >
                {isNat20 ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-1.5 font-cinzel font-bold text-amber-300">
                      <Zap className="w-4 h-4 text-yellow-300" />
                      <span>{t('senseModal.nat20.title')}</span>
                    </div>
                    <p className="italic">
                      {t('senseModal.nat20.desc')}
                    </p>
                  </div>
                ) : isSuccess ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-1.5 font-cinzel font-bold text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>{t('senseModal.success.title', { roll: rollResult ?? 0 })}</span>
                    </div>
                    <p className="italic">
                      {language === 'fr'
                        ? `Votre conscience s’ajuste au courant. Vous décelez précisément ${Math.max(0, currentAmbient - COST)} / ${maxAmbient} ${unitLabel} résiduel dans la pièce.`
                        : `Your mind syncs with the magical current. You perceive precisely ${Math.max(0, currentAmbient - COST)} / ${maxAmbient} ${unitLabel} remaining in the chamber.`}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-1.5 font-cinzel font-bold text-amber-400">
                      <XCircle className="w-4 h-4 text-amber-400" />
                      <span>{t('senseModal.failure.title', { roll: rollResult ?? 0 })}</span>
                    </div>
                    <p className="italic text-amber-200/80">
                      {language === 'fr'
                        ? `Des turbulences magiques troublent votre divination. Vous ne percevez qu’une résonance vague d’environ ~50% (~${Math.round(maxAmbient / 2)} ${unitLabel}).`
                        : `Atmospheric interference clouds your divination. You only sense an approximate resonance of ~50% (~${Math.round(maxAmbient / 2)} ${unitLabel}).`}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Action Button */}
        <div className="flex gap-2.5 justify-end pt-1">
          {!hasResolved ? (
            <>
              <button
                type="button"
                disabled={isRolling}
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-black/50 hover:bg-black/70 text-amber-400 transition-colors cursor-pointer"
              >
                {t('jokerModal.btn.cancel')}
              </button>
              <button
                type="button"
                disabled={isRolling || !canAfford}
                onClick={handleRollCheck}
                className="px-5 py-2 text-xs font-cinzel font-bold rounded-lg bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white shadow-lg shadow-sky-600/30 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {t('senseModal.btn.cast')}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleFinalize}
              className="w-full py-2.5 text-xs font-cinzel font-bold rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black shadow-lg shadow-amber-600/30 transition-all cursor-pointer"
            >
              {t('senseModal.btn.close')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
