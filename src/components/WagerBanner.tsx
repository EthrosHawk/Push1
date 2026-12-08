import React from 'react';
import { Wager, GamePhase } from '../types/game';
import { Coins, Key, ShieldCheck, Target } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface WagerBannerProps {
  wager: Wager;
  currentRound: number;
  playerRoundsWon: number;
  opponentRoundsWon: number;
  playerName: string;
  opponentName: string;
  targetThreshold: number;
  phase: GamePhase;
  hasJokers: boolean;
}

export const WagerBanner: React.FC<WagerBannerProps> = ({
  wager,
  currentRound,
  playerRoundsWon,
  opponentRoundsWon,
  playerName,
  opponentName,
  targetThreshold,
  phase,
  hasJokers,
}) => {
  const { t, language } = useLanguage();

  const getWagerIcon = () => {
    switch (wager.type) {
      case 'gold':
        return <Coins className="w-4 h-4 text-amber-400" />;
      case 'secret':
        return <Key className="w-4 h-4 text-purple-400" />;
      case 'favor':
        return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
    }
  };

  const localizedWagerDesc = () => {
    if (language === 'fr') {
      if (wager.type === 'gold') return `${wager.amount} Souverains d’Or`;
      if (wager.type === 'secret') return 'Un Secret Profond de Brakebills';
      if (wager.type === 'favor') return 'Une Faveur Arcane Majeure';
    }
    return wager.description;
  };

  return (
    <div className="resonance-panel w-full max-w-4xl mx-auto flex items-center justify-between gap-2 px-3 py-1.5 bg-[#140e0b]/90 border border-amber-900/40 rounded-xl backdrop-blur-md shadow-xl text-xs transition-colors duration-700">
      {/* Ante & Wager Info */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="resonance-chip p-1 rounded-md bg-amber-950/60 border border-amber-800/40 shrink-0 transition-colors duration-700">
          {getWagerIcon()}
        </div>
        <div className="truncate">
          <div className="resonance-accent-text text-[9px] uppercase tracking-wider text-amber-400/70 font-cinzel leading-none">
            {language === 'fr' ? 'Mise Engagée' : 'Staked Ante'}
          </div>
          <div className="font-semibold text-amber-100 flex items-center gap-1 truncate text-[11px] leading-tight">
            <span className="truncate">{localizedWagerDesc()}</span>
          </div>
        </div>
      </div>

      {/* Target Ambient Threshold */}
      <div className="resonance-chip flex items-center gap-1.5 px-2.5 py-0.5 bg-amber-950/40 rounded-lg border border-amber-900/30 shrink-0 transition-colors duration-700">
        <Target className="w-3.5 h-3.5 text-amber-400 resonance-accent-text shrink-0" />
        <div className="text-center">
          <div className="resonance-accent-text text-[9px] uppercase tracking-wider text-amber-300/70 font-cinzel leading-none hidden sm:block">
            {language === 'fr' ? 'Cible' : 'Target'}
          </div>
          <div className="font-mono-numbers font-black text-amber-200 text-xs sm:text-sm leading-none">
            {targetThreshold}
          </div>
        </div>
      </div>

      {/* Best of 3 Round Tracker */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Player score */}
        <div className="text-right hidden sm:block">
          <div className="text-[9px] text-amber-300/80 font-cinzel font-semibold truncate max-w-[70px]">
            {playerName}
          </div>
          <div className="flex items-center gap-1 mt-0.5 justify-end">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className={`w-2 h-2 rounded-full border border-amber-500/60 transition-all ${
                  playerRoundsWon > idx
                    ? 'bg-amber-400 shadow-[0_0_6px_#f59e0b]'
                    : 'bg-black/50'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="resonance-chip px-1.5 py-0.5 bg-black/60 rounded text-[10px] font-mono-numbers text-amber-400/90 font-bold border border-amber-900/40 transition-colors duration-700">
          {language === 'fr' ? `M${currentRound}/3` : `R${currentRound}/3`}
        </div>

        {/* Opponent score */}
        <div className="text-left hidden sm:block">
          <div className="text-[9px] text-amber-300/80 font-cinzel font-semibold truncate max-w-[70px]">
            {opponentName}
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className={`w-2 h-2 rounded-full border border-amber-500/60 transition-all ${
                  opponentRoundsWon > idx
                    ? 'bg-amber-400 shadow-[0_0_6px_#f59e0b]'
                    : 'bg-black/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
