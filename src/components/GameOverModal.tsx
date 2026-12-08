import React, { useEffect } from 'react';
import { Wager, RoundResult } from '../types/game';
import { getRankForXp } from '../types/achievements';
import confetti from 'canvas-confetti';
import { Trophy, Skull, RotateCcw, Award, Sparkles } from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useLanguage } from '../i18n/LanguageContext';

export interface MatchXpReport {
  baseXp: number;
  victoryXp: number;
  roundsXp: number;
  bonusXp: number;
  totalXp: number;
  prevXp: number;
  newXp: number;
  rankedUp: boolean;
}

interface GameOverModalProps {
  winnerId: string;
  isPlayerWinner: boolean;
  playerName: string;
  opponentName: string;
  wager: Wager;
  roundResults: RoundResult[];
  xpReport?: MatchXpReport | null;
  skipMountVictoryAudio?: boolean;
  onRematch: () => void;
  onNewDuel: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isPlayerWinner,
  playerName,
  opponentName,
  wager,
  roundResults,
  xpReport,
  skipMountVictoryAudio = false,
  onRematch,
  onNewDuel,
}) => {
  const { language } = useLanguage();

  useEffect(() => {
    if (isPlayerWinner) {
      if (!skipMountVictoryAudio) {
        soundEngine.playVictory();
      }
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#fbbf24', '#d97706', '#ffffff'],
      });
    } else {
      soundEngine.playDefeat();
    }
  }, [isPlayerWinner, skipMountVictoryAudio]);

  const localizedWagerDesc = () => {
    if (language === 'fr') {
      if (wager.type === 'gold') return `${wager.amount} Souverains d’Or`;
      if (wager.type === 'secret') return 'Le Passage Secret de la Bibliothèque';
      if (wager.type === 'favor') return 'Une Faveur Inviolable des Physical Kids';
    }
    return wager.description;
  };

  const rankState = xpReport ? getRankForXp(xpReport.newXp) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-victory-modal-enter">
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[#18100b] border-2 border-amber-600/80 rounded-2xl p-5 sm:p-6 shadow-2xl text-amber-100 flex flex-col items-center gap-4 text-center parchment-scroll">
        {/* Banner Trophy / Skull */}
        <div
          className={`p-3.5 rounded-full border-2 ${
            isPlayerWinner
              ? 'border-amber-400 bg-amber-950/60 shadow-[0_0_30px_#f59e0b]'
              : 'border-purple-800 bg-purple-950/60 shadow-[0_0_30px_#7e22ce]'
          }`}
        >
          {isPlayerWinner ? (
            <Trophy className="w-9 h-9 text-amber-300 animate-bounce" />
          ) : (
            <Skull className="w-9 h-9 text-purple-400" />
          )}
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-widest font-cinzel text-amber-400 font-bold mb-1">
            {language === 'fr' ? 'Duel Ambiant de Brakebills Terminé' : 'Brakebills Ambient Duel Concluded'}
          </div>
          <h2 className="text-2xl font-decorative font-black text-amber-100">
            {isPlayerWinner
              ? language === 'fr'
                ? `${playerName} Triomphe !`
                : `${playerName} Victorious!`
              : language === 'fr'
              ? `${opponentName} Remporte la Victoire !`
              : `${opponentName} Claims Victory!`}
          </h2>
          <p className="text-xs text-amber-300/80 mt-1">
            {isPlayerWinner
              ? language === 'fr'
                ? 'Votre maîtrise de la magie ambiante et votre sang-froid psychologique ont triomphé.'
                : 'Your mastery of ambient magic and psychological focus reigned supreme.'
              : language === 'fr'
              ? 'Le déferlement atmosphérique a submergé votre concentration. Réorganisez vos sorts et retentez votre chance.'
              : 'The atmospheric surge overwhelmed your focus. Regroup and prepare anew.'}
          </p>
        </div>

        {/* XP & Rank Progression Summary */}
        {xpReport && rankState && (
          <div className="w-full p-3.5 rounded-xl bg-gradient-to-br from-amber-950/45 to-black/70 border border-amber-700/60 text-left space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-cinzel text-xs font-bold text-amber-200">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>
                  {language === 'fr'
                    ? `Rang ${rankState.current.level} · ${rankState.current.titleFr}`
                    : `Rank ${rankState.current.level} · ${rankState.current.title}`}
                </span>
              </div>
              <span className="font-mono-numbers tabular-nums text-xs font-black text-emerald-300">
                +{xpReport.totalXp} XP
              </span>
            </div>

            {xpReport.rankedUp && (
              <div className="text-[11px] font-cinzel font-bold text-yellow-300">
                {language === 'fr'
                  ? `Promotion de Rang ! Vous êtes désormais ${rankState.current.titleFr}.`
                  : `Rank Promoted! You are now ${rankState.current.title}.`}
              </div>
            )}

            <div className="w-full h-2 rounded-full bg-black/70 overflow-hidden border border-amber-900/50">
              <div
                className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 rounded-full transition-all duration-500"
                style={{ width: `${rankState.progressPercent}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-numbers tabular-nums text-amber-300/75">
              <span>
                {language === 'fr' ? 'Détail :' : 'Breakdown:'} +{xpReport.baseXp} Base · +{xpReport.roundsXp}{' '}
                {language === 'fr' ? 'Manches' : 'Rounds'}
                {xpReport.victoryXp > 0 ? ` · +${xpReport.victoryXp} Victory` : ''}
                {xpReport.bonusXp > 0 ? ` · +${xpReport.bonusXp} Bonus` : ''}
              </span>
              <span>
                {xpReport.newXp.toLocaleString()}
                {rankState.next ? ` / ${rankState.next.minXp.toLocaleString()} XP` : ' XP (MAX)'}
              </span>
            </div>
          </div>
        )}

        {/* Claimed Ante */}
        <div className="w-full p-3 rounded-xl bg-black/50 border border-amber-800/50 flex items-center justify-between text-left">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <div className="text-[10px] uppercase tracking-wider font-cinzel text-amber-400/80">
                {language === 'fr' ? 'Mise Remportée' : 'Claimed Ante'}
              </div>
              <div className="text-xs font-semibold text-amber-100">{localizedWagerDesc()}</div>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-amber-400/70 font-cinzel">
              {language === 'fr' ? 'Attribuée à' : 'Awarded to'}
            </span>
            <div className="text-xs font-bold text-amber-300">
              {isPlayerWinner ? playerName : opponentName}
            </div>
          </div>
        </div>

        {/* Round Summary List */}
        <div className="w-full space-y-1.5 text-xs">
          <div className="text-[10px] uppercase font-cinzel text-amber-400/70 tracking-wider text-left">
            {language === 'fr' ? 'Détail des Manches (Au meilleur des 3)' : 'Duel Breakdown (Best of 3)'}
          </div>
          {roundResults.map((res) => (
            <div
              key={res.round}
              className="p-2 rounded-lg bg-black/40 border border-amber-900/30 flex items-center justify-between font-mono-numbers text-[11px]"
            >
              <span>{language === 'fr' ? `Manche ${res.round}` : `Round ${res.round}`}</span>
              <span>
                {playerName}: {res.playerTotal} vs {opponentName}: {res.opponentTotal} ({language === 'fr' ? 'Cible :' : 'Target:'} {res.targetThreshold})
              </span>
              <span className="font-cinzel font-bold text-amber-300">
                {res.winnerId === 'tie'
                  ? language === 'fr' ? 'Égalité' : 'Tie'
                  : res.winnerId === 'player'
                  ? language === 'fr' ? `${playerName} Gagné` : `${playerName} Won`
                  : language === 'fr' ? `${opponentName} Gagné` : `${opponentName} Won`}
              </span>
            </div>
          ))}
        </div>

        {/* Action CTAs */}
        <div className="w-full flex gap-3 pt-1">
          <button
            type="button"
            onClick={onNewDuel}
            className="flex-1 py-2.5 text-xs font-cinzel font-bold rounded-xl border border-amber-800 hover:bg-amber-950/40 text-amber-200 transition-colors cursor-pointer"
          >
            {language === 'fr' ? 'Changer de Mode / Paramètres' : 'Change Mode / Setup'}
          </button>
          <button
            type="button"
            onClick={onRematch}
            className="flex-1 py-2.5 text-xs font-cinzel font-black rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black shadow-lg shadow-amber-600/30 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'fr' ? 'Revanche' : 'Rematch Duel'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
