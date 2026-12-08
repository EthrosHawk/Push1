import React, { useState } from 'react';
import { Card } from '../types/game';
import { CardView } from './CardView';
import { Sparkles, X, Swords, Shield, CheckCircle2, XCircle, Eye, Flame, Plus, Minus, Zap, AlertTriangle } from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useLanguage } from '../i18n/LanguageContext';
import { D20Die } from './D20Die';

interface ChannelModalProps {
  ownHand: Card[];
  opponentHand: Card[];
  opponentName: string;
  hasInsightOnOpponent: boolean;
  currentAmbient: number;
  transmuteDcBuff?: number;
  arcaneFatiguePenalty?: number;
  matchManipulationCount?: number;
  initialTargetCardId?: string;
  onConfirm: (
    targetCardId: string,
    isOpponentCard: boolean,
    targetValue: number,
    success: boolean,
    roll: number,
    diff: number,
    totalCost: number,
    dcBonus: number
  ) => void;
  onClose: () => void;
}

export const ChannelModal: React.FC<ChannelModalProps> = ({
  ownHand,
  opponentHand,
  opponentName,
  hasInsightOnOpponent,
  currentAmbient,
  transmuteDcBuff = 0,
  arcaneFatiguePenalty = 0,
  matchManipulationCount = 0,
  initialTargetCardId,
  onConfirm,
  onClose,
}) => {
  const { language } = useLanguage();
  const eligibleOpponentCards = opponentHand.filter((c) => !c.isJoker && !c.isSurgedPokerRule && !c.isEvent);
  const eligibleOwnCards = ownHand.filter((c) => !c.isJoker && !c.isSurgedPokerRule && !c.isEvent);
  const startsOwn = Boolean(
    initialTargetCardId && eligibleOwnCards.some((c) => c.id === initialTargetCardId)
  );
  const [targetSide, setTargetSide] = useState<'opponent' | 'own'>(
    startsOwn ? 'own' : 'opponent'
  );

  const currentList = targetSide === 'opponent' ? eligibleOpponentCards : eligibleOwnCards;
  const [selectedCardId, setSelectedCardId] = useState<string>(
    startsOwn && initialTargetCardId ? initialTargetCardId : currentList[0]?.id || ''
  );
  const [targetValue, setTargetValue] = useState<number>(5);

  // Wager Mechanics: Base 150 magic; every 50 additional magic decreases DC by 1
  const BASE_MAGIC = 150;
  const maxAdditionalWager = Math.max(0, currentAmbient - BASE_MAGIC);
  const [extraWager, setExtraWager] = useState<number>(0);

  // Ensure extraWager stays within valid range (steps of 50)
  const validExtraWager = Math.min(extraWager, maxAdditionalWager);
  const dcBonus = Math.floor(validExtraWager / 50) + transmuteDcBuff;
  const totalMagicCost = BASE_MAGIC + validExtraWager;
  const canAfford = currentAmbient >= BASE_MAGIC;
  const willExhaustChamber = totalMagicCost >= currentAmbient;

  // D20 Casting Roll States
  const [isCasting, setIsCasting] = useState<boolean>(false);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [rollResult, setRollResult] = useState<number | null>(null);
  const [hasResolved, setHasResolved] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [outcomeDiff, setOutcomeDiff] = useState<number>(0);

  const selectedCard = currentList.find((c) => c.id === selectedCardId) || currentList[0];

  const handleStartCast = () => {
    if (!selectedCard || isRolling || hasResolved || !canAfford) return;

    setIsRolling(true);
    soundEngine.playInsightCheck();

    const diff = Math.abs(selectedCard.value - targetValue);
    setOutcomeDiff(diff);

    // Rule: diff <= 3 => DC 10, diff >= 4 => DC 15, plus Arcane Fatigue (+2 DC after >3 manipulations)
    const baseDC = diff <= 3 ? 10 : 15;
    const effectiveDC = Math.max(2, baseDC + arcaneFatiguePenalty - dcBonus);

    // Simulate tumbling D20 animation
    let count = 0;
    const interval = setInterval(() => {
      setRollResult(Math.floor(Math.random() * 20) + 1);
      count++;
      if (count > 11) {
        clearInterval(interval);
        const finalRoll = Math.floor(Math.random() * 20) + 1;
        setRollResult(finalRoll);
        setIsRolling(false);
        setHasResolved(true);

        const passed = finalRoll >= effectiveDC;
        setIsSuccess(passed);

        if (passed) {
          soundEngine.playMagicChime();
          soundEngine.playTransmutationSpectralEcho(targetValue);
        } else {
          soundEngine.playSurgeFailure();
        }
      }
    }, 65);
  };

  const handleFinalize = () => {
    if (!selectedCard || rollResult === null) return;
    onConfirm(
      selectedCard.id,
      targetSide === 'opponent',
      targetValue,
      isSuccess,
      rollResult,
      outcomeDiff,
      totalMagicCost,
      dcBonus
    );
  };

  const adjustWager = (delta: number) => {
    setExtraWager((prev) => {
      const next = prev + delta;
      return Math.max(0, Math.min(maxAdditionalWager, Math.round(next / 50) * 50));
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg my-auto bg-[#1a120d] border border-amber-800/80 rounded-2xl p-5 sm:p-6 shadow-2xl text-amber-100 flex flex-col gap-4 max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        {!isRolling && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-amber-400/60 hover:text-amber-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Title */}
        <div className="flex items-center justify-between gap-2.5 border-b border-amber-900/40 pb-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h2 className="text-base font-cinzel font-bold text-amber-200">
                {language === 'fr' ? 'Transmutation Arcanique' : 'Arcane Transmutation'}
              </h2>
              <p className="text-xs text-amber-400/70">
                {language === 'fr'
                  ? 'Courbez la magie atmosphérique pour altérer la valeur d’une carte'
                  : 'Bend atmospheric magic to alter a card value on the field'}
              </p>
            </div>
          </div>

          {arcaneFatiguePenalty > 0 && (
            <div
              tabIndex={0}
              aria-describedby="channel-fatigue-tooltip"
              title={
                language === 'fr'
                  ? `Fatigue Arcanique (+${arcaneFatiguePenalty} DD) : Vous avez lancé ${matchManipulationCount} manipulations ce duel (> 3).`
                  : `Arcane Fatigue (+${arcaneFatiguePenalty} DC): You have performed ${matchManipulationCount} manipulations this match (>3).`
              }
              className="group/cfatigue relative shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-950/85 border border-rose-500/75 text-rose-200 text-[10px] font-cinzel font-bold cursor-help mr-6 focus:outline-none focus-visible:ring-1 focus-visible:ring-rose-300"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              <span>
                {language === 'fr' ? `+${arcaneFatiguePenalty} DD` : `+${arcaneFatiguePenalty} DC`}
              </span>
              <div
                id="channel-fatigue-tooltip"
                role="tooltip"
                className="pointer-events-none opacity-0 group-hover/cfatigue:opacity-100 group-focus-within/cfatigue:opacity-100 transition-opacity duration-150 absolute top-full right-0 mt-1.5 w-60 p-2.5 rounded-xl bg-[#160b0c]/98 border border-rose-500/80 shadow-2xl text-[11px] font-sans font-normal text-rose-100 leading-snug z-50"
              >
                <div className="font-cinzel font-bold text-rose-300 flex items-center gap-1 mb-0.5">
                  <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                  <span>
                    {language === 'fr'
                      ? `Fatigue Arcanique (+${arcaneFatiguePenalty} DD)`
                      : `Arcane Fatigue (+${arcaneFatiguePenalty} DC)`}
                  </span>
                </div>
                <p>
                  {language === 'fr'
                    ? `Plus de 3 manipulations effectuées (${matchManipulationCount}) dans ce duel. Le DD de transmutation augmente de +${arcaneFatiguePenalty}.`
                    : `More than 3 manipulations performed (${matchManipulationCount}) in this match. Transmutation DC is increased by +${arcaneFatiguePenalty}.`}
                </p>
              </div>
            </div>
          )}
        </div>

        {arcaneFatiguePenalty > 0 && !hasResolved && (
          <div className="p-2.5 rounded-xl bg-rose-950/45 border border-rose-600/65 text-rose-200 text-[11px] leading-snug flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-cinzel text-rose-300">
                {language === 'fr'
                  ? `Fatigue Arcanique Active (+${arcaneFatiguePenalty} DD)`
                  : `Arcane Fatigue Active (+${arcaneFatiguePenalty} DC)`}
              </strong>
              <p className="text-rose-200/85 mt-0.5">
                {language === 'fr'
                  ? `Vous avez dépassé 3 manipulations ce duel (${matchManipulationCount} lancées). Chaque transmutation subit +${arcaneFatiguePenalty} au DD caché.`
                  : `You have performed ${matchManipulationCount} manipulations this match (>3). All subsequent transmutation attempts suffer +${arcaneFatiguePenalty} hidden DC.`}
              </p>
            </div>
          </div>
        )}

        {/* Target Side Toggle: Opponent Card (Default) vs Own Card */}
        {!hasResolved && !isRolling && (
          <div className="flex rounded-xl bg-black/50 p-1 border border-amber-900/50">
            <button
              type="button"
              onClick={() => {
                setTargetSide('opponent');
                setSelectedCardId(eligibleOpponentCards[0]?.id || '');
              }}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                targetSide === 'opponent'
                  ? 'bg-gradient-to-r from-red-950 to-amber-950 text-amber-200 border border-amber-600/60 shadow-md'
                  : 'text-amber-400/60 hover:text-amber-200'
              }`}
            >
              <Swords className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {language === 'fr' ? `Cibler l'Adversaire (${opponentName})` : `Target Opponent (${opponentName})`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTargetSide('own');
                setSelectedCardId(eligibleOwnCards[0]?.id || '');
              }}
              className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                targetSide === 'own'
                  ? 'bg-gradient-to-r from-emerald-950 to-amber-950 text-amber-200 border border-amber-600/60 shadow-md'
                  : 'text-amber-400/60 hover:text-amber-200'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'fr' ? 'Cibler Votre Main' : 'Target Own Hand'}</span>
            </button>
          </div>
        )}

        {/* 1. Pick card */}
        {!hasResolved && !isRolling && (
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[11px] uppercase font-cinzel font-semibold text-amber-300/80">
                {language === 'fr'
                  ? `1. Choisir la Carte Cible ${targetSide === 'opponent' ? `de ${opponentName}` : 'de Votre Main'} :`
                  : `1. Select Target Card ${targetSide === 'opponent' ? `in ${opponentName}'s Hand` : 'in Your Hand'}:`}
              </label>
              {targetSide === 'opponent' && !hasInsightOnOpponent && (
                <span className="text-[10px] text-amber-400/70 italic flex items-center gap-1">
                  <Eye className="w-3 h-3 text-sky-400" />
                  <span>
                    {language === 'fr' ? 'Valeurs voilées (Pénétration révèle)' : 'Values veiled (Insight reveals)'}
                  </span>
                </span>
              )}
            </div>

            <div className="flex gap-2 justify-center flex-wrap py-1">
              {currentList.map((card, idx) => {
                const showRealFace = targetSide === 'own' || hasInsightOnOpponent;
                return (
                  <div
                    key={card.id}
                    onClick={() => setSelectedCardId(card.id)}
                    className="cursor-pointer transition-transform hover:-translate-y-1 text-center"
                  >
                    <CardView
                      card={{ ...card, faceUp: showRealFace }}
                      size="sm"
                      isSelectable
                      isSelected={card.id === (selectedCard?.id || '')}
                      hideFace={!showRealFace}
                    />
                    <span className="text-[9px] font-cinzel text-amber-400/80 mt-1 block">
                      {targetSide === 'opponent'
                        ? language === 'fr' ? `Carte ${idx + 1}` : `Card ${idx + 1}`
                        : language === 'fr' ? `Main ${idx + 1}` : `Mine ${idx + 1}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Choose Desired Target Value (1 to 10) */}
        {!hasResolved && !isRolling && selectedCard && (
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[11px] uppercase font-cinzel font-semibold text-amber-300/80">
                {language === 'fr' ? '2. Nouvelle Valeur Désirée (1 - 10) :' : '2. Desired New Value (1 - 10):'}
              </label>
              <span className="font-mono-numbers font-bold text-amber-300 text-xs">
                {targetSide === 'opponent' && !hasInsightOnOpponent ? (
                  <>{language === 'fr' ? 'Valeur Inconnue ➔ Désirée : ' : 'Unknown Value ➔ Desired: '}{targetValue}</>
                ) : (
                  <>{language === 'fr' ? 'Actuelle : ' : 'Current: '}{selectedCard.value} ➔ {language === 'fr' ? 'Désirée : ' : 'Desired: '}{targetValue}</>
                )}
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTargetValue(val)}
                  className={`py-1.5 rounded text-xs font-mono-numbers font-bold transition-all cursor-pointer ${
                    targetValue === val
                      ? 'bg-amber-500 text-black shadow-[0_0_10px_#f59e0b] scale-105'
                      : 'bg-amber-950/40 text-amber-300 hover:bg-amber-900/60'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3. Ambient Magic Wager & DC Modifier */}
        {!hasResolved && !isRolling && (
          <div className="p-3 bg-black/55 rounded-xl border border-amber-900/60 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-400" />
                <span className="font-cinzel font-bold text-amber-200">
                  {language === 'fr' ? '3. Mise de Magie Ambiante' : '3. Ambient Magic Wager'}
                </span>
              </div>
              <span className="font-mono-numbers font-bold text-amber-300">
                {language === 'fr' ? `Réserve : ${currentAmbient} Magie` : `Chamber Pool: ${currentAmbient} Magic`}
              </span>
            </div>

            <p className="text-[11px] text-amber-400/80 leading-relaxed">
              {language === 'fr'
                ? 'Injectez de la magie ambiante pour briser la résistance : Chaque tranche de 50 magie réduit le DD caché de 1.'
                : 'Pour extra ambient magic into the casting to overpower atmospheric resistance: Every 50 magic reduces the hidden DC by 1.'}
            </p>

            {/* Stepper & Slider */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={validExtraWager <= 0}
                    onClick={() => adjustWager(-50)}
                    className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800/50 text-amber-300 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    title="Decrease wager"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-numbers font-bold text-sm text-amber-200 min-w-[70px] text-center">
                    +{validExtraWager}
                  </span>
                  <button
                    type="button"
                    disabled={validExtraWager + 50 > maxAdditionalWager}
                    onClick={() => adjustWager(50)}
                    className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-800/50 text-amber-300 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    title="Increase wager"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-cinzel text-amber-400/70 block">
                    {language === 'fr' ? 'Modificateur DD' : 'DC Modifier'}
                  </span>
                  <span
                    className={`font-mono-numbers font-extrabold text-sm ${
                      arcaneFatiguePenalty - dcBonus > 0
                        ? 'text-rose-400'
                        : dcBonus > arcaneFatiguePenalty
                        ? 'text-emerald-400'
                        : 'text-amber-200'
                    }`}
                  >
                    {arcaneFatiguePenalty > 0 || dcBonus > 0
                      ? `${arcaneFatiguePenalty - dcBonus >= 0 ? '+' : ''}${arcaneFatiguePenalty - dcBonus} ${
                          language === 'fr' ? 'DD Net' : 'Net DC'
                        }`
                      : language === 'fr'
                      ? '0 DD (Base)'
                      : '0 DC (Base)'}
                  </span>
                  {arcaneFatiguePenalty > 0 && (
                    <span className="block text-[9px] font-cinzel text-rose-300">
                      {language === 'fr'
                        ? `(inclut +${arcaneFatiguePenalty} Fatigue Arcanique)`
                        : `(incl. +${arcaneFatiguePenalty} Arcane Fatigue)`}
                    </span>
                  )}
                  {transmuteDcBuff > 0 && (
                    <span className="block text-[9px] font-cinzel text-cyan-300">
                      {language === 'fr'
                        ? `(inclut -${transmuteDcBuff} Chaîne de Sorts)`
                        : `(incl. -${transmuteDcBuff} Spell Chain)`}
                    </span>
                  )}
                </div>
              </div>

              {/* Range Slider */}
              <input
                type="range"
                min="0"
                max={maxAdditionalWager}
                step="50"
                value={validExtraWager}
                onChange={(e) => setExtraWager(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-black/60 rounded-lg"
              />

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => setExtraWager(0)}
                  className={`px-2 py-1 rounded text-[10px] font-mono-numbers font-bold transition-all cursor-pointer ${
                    validExtraWager === 0
                      ? 'bg-amber-500 text-black'
                      : 'bg-black/40 text-amber-400 hover:bg-amber-950/60 border border-amber-900/40'
                  }`}
                >
                  +0 (Base)
                </button>
                {maxAdditionalWager >= 100 && (
                  <button
                    type="button"
                    onClick={() => setExtraWager(100)}
                    className={`px-2 py-1 rounded text-[10px] font-mono-numbers font-bold transition-all cursor-pointer ${
                      validExtraWager === 100
                        ? 'bg-amber-500 text-black'
                        : 'bg-black/40 text-amber-400 hover:bg-amber-950/60 border border-amber-900/40'
                    }`}
                  >
                    +100 (-2 DD)
                  </button>
                )}
                {maxAdditionalWager >= 250 && (
                  <button
                    type="button"
                    onClick={() => setExtraWager(250)}
                    className={`px-2 py-1 rounded text-[10px] font-mono-numbers font-bold transition-all cursor-pointer ${
                      validExtraWager === 250
                        ? 'bg-amber-500 text-black'
                        : 'bg-black/40 text-amber-400 hover:bg-amber-950/60 border border-amber-900/40'
                    }`}
                  >
                    +250 (-5 DD)
                  </button>
                )}
                {maxAdditionalWager >= 500 && (
                  <button
                    type="button"
                    onClick={() => setExtraWager(500)}
                    className={`px-2 py-1 rounded text-[10px] font-mono-numbers font-bold transition-all cursor-pointer ${
                      validExtraWager === 500
                        ? 'bg-amber-500 text-black'
                        : 'bg-black/40 text-amber-400 hover:bg-amber-950/60 border border-amber-900/40'
                    }`}
                  >
                    +500 (-10 DD)
                  </button>
                )}
              </div>
            </div>

            {/* Total Cost & Depletion Notice */}
            <div className="pt-2 border-t border-amber-900/40 flex justify-between items-center text-[11px]">
              <span className="text-amber-300 font-cinzel">
                {language === 'fr' ? 'Prélèvement Total de la Chambre :' : 'Total Chamber Drain:'}
              </span>
              <span className="font-mono-numbers font-bold text-amber-200">
                {totalMagicCost} Magic{' '}
                <span className="text-amber-500/70 font-normal">
                  ({150} Base + {validExtraWager} {language === 'fr' ? 'Mise' : 'Wager'})
                </span>
              </span>
            </div>

            {willExhaustChamber && (
              <div className="p-2 rounded-lg bg-red-950/50 border border-red-800/60 text-red-200 text-[10px] leading-tight flex items-start gap-1.5">
                <Zap className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                <span>
                  <strong>{language === 'fr' ? 'Avertissement de Tarissement :' : 'Chamber Depletion Warning:'}</strong>{' '}
                  {language === 'fr'
                    ? 'Dépenser toute la magie restante videra la pièce à 0 et déclenchera immédiatement la révélation des cartes !'
                    : 'Expending all remaining ambient magic will drop the room to 0 and immediately trigger the final card reveal!'}
                </span>
              </div>
            )}
          </div>
        )}

        {/* 4. D20 Roll Visual & Outcome Display */}
        {(isRolling || hasResolved) && (
          <div className="my-2 p-4 bg-black/60 rounded-xl border border-amber-900/60 flex flex-col items-center gap-3 text-center">
            <div className="text-[11px] font-cinzel uppercase tracking-widest text-amber-400/80">
              {language === 'fr' ? 'Test de Jet D-20 Atmosphérique' : 'Atmospheric D-20 Roll Check'}
            </div>

            {/* D20 20-Sided Die Display */}
            <D20Die
              value={rollResult}
              isRolling={isRolling}
              isSuccess={isSuccess}
              isNat20={rollResult === 20}
              theme="amber"
              size="md"
            />

            <div className="text-xs font-mono-numbers text-amber-300">
              {isRolling
                ? (language === 'fr' ? 'Canalisation du sort et jet de D-20...' : 'Channeling magic and rolling D-20...')
                : `D-20: ${rollResult} vs Hidden DC (${
                    arcaneFatiguePenalty > 0 ? `+${arcaneFatiguePenalty} Fatigue` : 'Base'
                  }${dcBonus > 0 ? `, -${dcBonus} Bonus` : ''})`}
            </div>

            {hasResolved && (
              <div
                className={`w-full p-3 rounded-xl border text-xs leading-relaxed ${
                  isSuccess
                    ? 'border-emerald-800/80 bg-emerald-950/40 text-emerald-200'
                    : 'border-red-900/80 bg-red-950/40 text-red-200'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 font-cinzel font-bold mb-1">
                  {isSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>{language === 'fr' ? 'Transmutation Réussie !' : 'Transmutation Succeeded!'}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-red-400" />
                      <span>{language === 'fr' ? 'Sort Repoussé par le Voile' : 'Spell Resisted by Weave'}</span>
                    </>
                  )}
                </div>
                <p className="italic">
                  {isSuccess
                    ? (language === 'fr'
                        ? `Les flux arcaniques ont plié sous votre volonté ! La valeur de la carte a muté en ${targetValue}.`
                        : `The arcane currents bent to your command! The card value was transmuted into ${targetValue}.`)
                    : (language === 'fr'
                        ? 'La résistance atmosphérique a rejeté l’altération. La carte reste inchangée.'
                        : 'The atmospheric resistance repelled the alteration. The card remains unchanged.')}
                </p>
                {dcBonus > 0 && (
                  <p className="text-[10px] text-amber-400/80 mt-1">
                    {language === 'fr'
                      ? `Votre mise de +${validExtraWager} magie a abaissé le DD de -${dcBonus}.`
                      : `Your +${validExtraWager} magic wager decreased the DC by -${dcBonus}.`}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2.5 justify-end pt-1">
          {!hasResolved ? (
            <>
              <button
                type="button"
                disabled={isRolling}
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-black/50 hover:bg-black/70 text-amber-400 transition-colors cursor-pointer"
              >
                {language === 'fr' ? 'Annuler' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={!selectedCard || !canAfford || isRolling}
                onClick={handleStartCast}
                className={`px-5 py-2 text-xs font-cinzel font-bold rounded-lg transition-all ${
                  canAfford && selectedCard && !isRolling
                    ? 'bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-400 text-black shadow-lg shadow-amber-600/30 cursor-pointer scale-100 hover:scale-102'
                    : 'bg-black/40 text-amber-200/30 border border-transparent cursor-not-allowed'
                }`}
              >
                {canAfford
                  ? (language === 'fr' ? `Lancer la Transmutation (${totalMagicCost} Magie)` : `Cast Transmutation (${totalMagicCost} Magic)`)
                  : (language === 'fr' ? 'Magie Ambiante Insuffisante' : 'Insufficient Ambient Magic')}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleFinalize}
              className="w-full py-2.5 text-xs font-cinzel font-bold rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black shadow-lg shadow-amber-600/30 transition-all cursor-pointer"
            >
              {language === 'fr' ? 'Terminer le Tour de Manipulation' : 'Conclude Manipulation Turn'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
