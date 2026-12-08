import React, { useState } from 'react';
import { Card } from '../types/game';
import { CardView } from './CardView';
import { ShieldAlert, Sparkles, X, CheckCircle2, XCircle, ShieldCheck, Zap, Flame, Plus, Minus, AlertTriangle } from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useLanguage } from '../i18n/LanguageContext';
import { D20Die } from './D20Die';

interface ReplaceJokerModalProps {
  jokerCard: Card;
  opponentName?: string;
  currentAmbient?: number;
  arcaneFatiguePenalty?: number;
  matchManipulationCount?: number;
  onConfirmExorcism: (
    roll: number,
    success: boolean,
    isNat20: boolean,
    magicSpent: number,
    nat20Choice?: 'give_opponent' | 'win_joker'
  ) => void;
  onClose: () => void;
}

export const ReplaceJokerModal: React.FC<ReplaceJokerModalProps> = ({
  jokerCard,
  opponentName = 'Opponent',
  currentAmbient = 3000,
  arcaneFatiguePenalty = 0,
  matchManipulationCount = 0,
  onConfirmExorcism,
  onClose,
}) => {
  const { t, language } = useLanguage();
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [rollResult, setRollResult] = useState<number | null>(null);
  const [hasResolved, setHasResolved] = useState<boolean>(false);

  // Wager up to 300 ambient magic to lower DC (50 magic per -1 DC)
  const MAX_WAGER_CAP = 300;
  const maxWager = Math.min(MAX_WAGER_CAP, Math.max(0, currentAmbient));
  const [magicWager, setMagicWager] = useState<number>(0);

  const validWager = Math.min(magicWager, maxWager);
  const dcBonus = Math.floor(validWager / 50);
  const baseDC = 18 + arcaneFatiguePenalty;
  const effectiveDC = Math.max(2, baseDC - dcBonus);

  const handleStartRoll = () => {
    if (isRolling || hasResolved) return;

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

        if (finalRoll >= effectiveDC) {
          soundEngine.playVictory();
        } else {
          soundEngine.playSurgeFailure();
        }
      }
    }, 65);
  };

  const isNat20 = rollResult === 20;
  const isSuccess = (rollResult ?? 0) >= effectiveDC;

  const handleFinalize = (nat20Choice?: 'give_opponent' | 'win_joker') => {
    if (rollResult === null) return;
    onConfirmExorcism(rollResult, isSuccess, isNat20, validWager, nat20Choice);
  };

  const adjustWager = (delta: number) => {
    setMagicWager((prev) => {
      const next = prev + delta;
      return Math.max(0, Math.min(maxWager, Math.round(next / 50) * 50));
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md my-auto bg-[#17100b] border border-red-800/80 rounded-2xl p-5 sm:p-6 shadow-2xl text-amber-100 flex flex-col gap-4 max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        {!isRolling && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-red-400/60 hover:text-red-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Title */}
        <div className="flex items-center gap-2.5 border-b border-red-900/40 pb-3">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
          <div>
            <h2 className="text-base font-cinzel font-bold text-red-200">
              {t('jokerModal.title')}
            </h2>
            <p className="text-xs text-red-400/70">
              {t('jokerModal.subtitle')}
            </p>
          </div>
        </div>

        {/* Card Preview & DC rule */}
        {!hasResolved && !isRolling && (
          <div className="flex flex-col items-center gap-2 py-1">
            <CardView card={{ ...jokerCard, faceUp: true }} size="md" />
            <div className="text-center space-y-1">
              <span className="text-xs font-cinzel font-bold text-red-300">
                {jokerCard.jokerType === 'L' ? t('jokerModal.lossAnomaly') : t('jokerModal.chaoticAnomaly')}
              </span>
              <p className="text-[11px] text-amber-300/80 max-w-xs">
                {t('jokerModal.desc')}
              </p>
            </div>
            {arcaneFatiguePenalty > 0 && (
              <div
                title={
                  language === 'fr'
                    ? `Fatigue Arcanique (+${arcaneFatiguePenalty} DD) : ${matchManipulationCount} manipulations ce duel (> 3).`
                    : `Arcane Fatigue (+${arcaneFatiguePenalty} DC): ${matchManipulationCount} manipulations this match (>3).`
                }
                className="w-full p-2 rounded-lg bg-rose-950/55 border border-rose-500/70 text-rose-200 text-[10px] leading-snug flex items-center gap-1.5"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>
                  <strong>
                    {language === 'fr'
                      ? `Fatigue Arcanique (+${arcaneFatiguePenalty} DD) :`
                      : `Arcane Fatigue (+${arcaneFatiguePenalty} DC):`}
                  </strong>{' '}
                  {language === 'fr'
                    ? `${matchManipulationCount} manipulations lancées ce duel (> 3). DD de base augmenté à ${baseDC}.`
                    : `${matchManipulationCount} manipulations performed this match (>3). Base DC raised to ${baseDC}.`}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Magic Wager Section: Spend up to 300 magic to reduce DC */}
        {!hasResolved && !isRolling && (
          <div className="p-3 bg-black/60 rounded-xl border border-amber-900/60 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-400" />
                <span className="font-cinzel font-bold text-amber-200">
                  {t('jokerModal.wagerTitle')}
                </span>
              </div>
              <span className="font-mono-numbers font-bold text-amber-300">
                {t('jokerModal.chamber', { current: currentAmbient })}
              </span>
            </div>

            <p className="text-[11px] text-amber-300/80 leading-relaxed">
              {t('jokerModal.wagerDesc')}
            </p>

            {/* Stepper & Effective DC */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={validWager <= 0}
                  onClick={() => adjustWager(-50)}
                  className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800/50 text-amber-300 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  title="Decrease magic by 50"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono-numbers font-bold text-sm text-amber-200 min-w-[75px] text-center">
                  {t('jokerModal.magicSpent', { amount: validWager })}
                </span>
                <button
                  type="button"
                  disabled={validWager + 50 > maxWager}
                  onClick={() => adjustWager(50)}
                  className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800/50 text-amber-300 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  title="Increase magic by 50"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="text-right">
                <span className="text-[10px] uppercase font-cinzel text-amber-400/70 block">
                  {t('jokerModal.effectiveDc')}
                </span>
                <span className="font-mono-numbers font-extrabold text-sm text-amber-200 bg-red-950/80 px-2 py-0.5 rounded border border-red-600/50">
                  DC {effectiveDC} {dcBonus > 0 && <span className="text-emerald-400 text-xs">(-{dcBonus})</span>}
                </span>
              </div>
            </div>

            {/* Range Slider */}
            {maxWager > 0 && (
              <input
                type="range"
                min="0"
                max={maxWager}
                step="50"
                value={validWager}
                onChange={(e) => setMagicWager(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-black/60 rounded-lg"
              />
            )}

            {/* Presets */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => setMagicWager(0)}
                className={`px-2 py-1 rounded text-[10px] font-mono-numbers font-bold transition-all cursor-pointer ${
                  validWager === 0
                    ? 'bg-amber-500 text-black'
                    : 'bg-black/40 text-amber-400 hover:bg-amber-950/60 border border-amber-900/40'
                }`}
              >
                +0 (DC {Math.max(2, baseDC)})
              </button>
              {maxWager >= 100 && (
                <button
                  type="button"
                  onClick={() => setMagicWager(100)}
                  className={`px-2 py-1 rounded text-[10px] font-mono-numbers font-bold transition-all cursor-pointer ${
                    validWager === 100
                      ? 'bg-amber-500 text-black'
                      : 'bg-black/40 text-amber-400 hover:bg-amber-950/60 border border-amber-900/40'
                  }`}
                >
                  +100 (DC {Math.max(2, baseDC - 2)})
                </button>
              )}
              {maxWager >= 200 && (
                <button
                  type="button"
                  onClick={() => setMagicWager(200)}
                  className={`px-2 py-1 rounded text-[10px] font-mono-numbers font-bold transition-all cursor-pointer ${
                    validWager === 200
                      ? 'bg-amber-500 text-black'
                      : 'bg-black/40 text-amber-400 hover:bg-amber-950/60 border border-amber-900/40'
                  }`}
                >
                  +200 (DC {Math.max(2, baseDC - 4)})
                </button>
              )}
              {maxWager >= 300 && (
                <button
                  type="button"
                  onClick={() => setMagicWager(300)}
                  className={`px-2 py-1 rounded text-[10px] font-mono-numbers font-bold transition-all cursor-pointer ${
                    validWager === 300
                      ? 'bg-amber-500 text-black'
                      : 'bg-black/40 text-amber-400 hover:bg-amber-950/60 border border-amber-900/40'
                  }`}
                >
                  +300 (DC {Math.max(2, baseDC - 6)})
                </button>
              )}
            </div>

            {/* High Stakes Failure Notice */}
            <div className="p-2 rounded-lg bg-red-950/60 border border-red-800/60 text-red-200 text-[10px] leading-tight flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
              <span>
                {t('jokerModal.warning')}
              </span>
            </div>
          </div>
        )}

        {/* D20 Visual */}
        {(isRolling || hasResolved) && (
          <div className="p-4 bg-black/60 rounded-xl border border-red-900/50 flex flex-col items-center gap-3 text-center">
            <div className="text-[11px] font-cinzel uppercase tracking-widest text-red-300/80">
              {t('jokerModal.rollVs', { dc: effectiveDC })}
            </div>

            <D20Die
              value={rollResult}
              isRolling={isRolling}
              isSuccess={isSuccess}
              isNat20={isNat20}
              theme="crimson"
              size="md"
            />

            <div className="text-xs font-mono-numbers text-amber-300">
              {isRolling
                ? t('jokerModal.rolling')
                : `${t('jokerModal.rollResult', { roll: rollResult ?? 0, dc: effectiveDC })} ${dcBonus > 0 ? t('jokerModal.wagerBonus', { bonus: dcBonus }) : ''}`}
            </div>

            {hasResolved && (
              <div
                className={`w-full p-3 rounded-xl border text-xs leading-relaxed ${
                  isNat20
                    ? 'border-yellow-500/80 bg-amber-950/70 text-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.4)]'
                    : isSuccess
                    ? 'border-emerald-800/80 bg-emerald-950/40 text-emerald-200'
                    : 'border-red-900/80 bg-red-950/40 text-red-200'
                }`}
              >
                {isNat20 ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-1.5 font-cinzel font-bold text-amber-300">
                      <Zap className="w-4 h-4 text-yellow-300" />
                      <span>
                        {language === 'fr'
                          ? '20 NATUREL · MAÎTRISE DU CHAOS !'
                          : 'NATURAL 20 · SOVEREIGN OVER CHAOS!'}
                      </span>
                    </div>
                    <p className="italic">
                      {language === 'fr'
                        ? `Un triomphe arcanique absolu ! Choisissez votre sort : renvoyez le mauvais Joker sur une carte aléatoire de ${opponentName}, ou transmutez-le en Joker de Victoire (Dame Blanche) !`
                        : `An unprecedented arcane triumph! Choose your fate: hurl this bad Joker onto a random card in ${opponentName}'s hand, or transmute it into The White Lady Win Joker!`}
                    </p>
                  </div>
                ) : isSuccess ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-1.5 font-cinzel font-bold text-emerald-400">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>{t('jokerModal.success.title', { roll: rollResult ?? 0, dc: effectiveDC })}</span>
                    </div>
                    <p className="italic">
                      {t('jokerModal.success.desc')}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-1.5 font-cinzel font-bold text-red-400">
                      <XCircle className="w-4 h-4 text-red-400" />
                      <span>{t('jokerModal.failure.title', { roll: rollResult ?? 0, dc: effectiveDC })}</span>
                    </div>
                    <p className="italic text-red-200/80">
                      {t('jokerModal.failure.desc')}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5 justify-end pt-1">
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
                disabled={isRolling}
                onClick={handleStartRoll}
                className="px-5 py-2 text-xs font-cinzel font-bold rounded-lg bg-gradient-to-r from-red-600 via-rose-600 to-red-500 hover:from-red-500 hover:to-rose-500 text-white shadow-lg shadow-red-600/30 transition-all cursor-pointer"
              >
                {t('jokerModal.btn.attempt', { dc: effectiveDC })}
              </button>
            </>
          ) : isNat20 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
              <button
                type="button"
                onClick={() => handleFinalize('give_opponent')}
                className="py-2.5 px-3 text-xs font-cinzel font-bold rounded-lg bg-gradient-to-r from-purple-700 via-fuchsia-600 to-red-600 hover:brightness-110 text-white border border-purple-400/70 shadow-lg shadow-purple-900/40 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 text-yellow-200 shrink-0" />
                <span>
                  {language === 'fr'
                    ? `Donner le Mauvais Joker à ${opponentName}`
                    : `Give Bad Joker to ${opponentName}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleFinalize('win_joker')}
                className="py-2.5 px-3 text-xs font-cinzel font-bold rounded-lg bg-gradient-to-r from-yellow-500 via-amber-400 to-emerald-400 hover:brightness-110 text-black border border-yellow-200 shadow-lg shadow-amber-600/40 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-black shrink-0" />
                <span>
                  {language === 'fr'
                    ? 'Remplacer par Joker Victoire'
                    : 'Replace with Win Joker'}
                </span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleFinalize()}
              className={`w-full py-2.5 text-xs font-cinzel font-bold rounded-lg transition-all cursor-pointer ${
                isSuccess
                  ? 'bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black shadow-lg shadow-amber-600/30'
                  : 'bg-red-700 hover:bg-red-600 text-white shadow-lg shadow-red-900/40'
              }`}
            >
              {isSuccess ? t('jokerModal.btn.confirm') : t('jokerModal.btn.conclude')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
