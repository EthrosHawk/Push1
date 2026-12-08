import React, { useEffect, useState } from 'react';
import { Milestone, CARD_BACK_SKINS, ARENA_THEMES } from '../types/achievements';
import { Trophy, Sparkles, X, Star, Layers, Map } from 'lucide-react';
import { soundEngine } from '../utils/audio';

interface MilestoneCelebrationProps {
  milestone: Milestone | null;
  onDismiss: () => void;
}

export const MilestoneCelebration: React.FC<MilestoneCelebrationProps> = ({
  milestone,
  onDismiss,
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    if (milestone) {
      setIsVisible(true);
      soundEngine.playVictory();
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onDismiss, 400);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [milestone, onDismiss]);

  if (!milestone) return null;

  const unlockedSkin = milestone.rewardSkinId
    ? CARD_BACK_SKINS.find((s) => s.id === milestone.rewardSkinId)
    : undefined;
  const unlockedArena = milestone.rewardArenaId
    ? ARENA_THEMES.find((a) => a.id === milestone.rewardArenaId)
    : undefined;

  return (
    <div
      className={`fixed top-5 left-1/2 -translate-x-1/2 z-[100] w-[92vw] max-w-md transition-all duration-500 ease-out pointer-events-auto ${
        isVisible ? 'translate-y-0 opacity-100 scale-100' : '-translate-y-10 opacity-0 scale-95'
      }`}
    >
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#21140b] via-[#331e10] to-[#21140b] border-2 border-amber-400/90 shadow-[0_0_35px_rgba(245,158,11,0.5)] p-4 text-amber-100 backdrop-blur-xl">
        <div className="relative flex items-center gap-3.5">
          {/* Glowing Seal / Medallion */}
          <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 text-black shadow-lg shadow-amber-500/40 shrink-0 animate-bounce">
            <Trophy className="w-6 h-6 text-black" />
            <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-yellow-200 animate-spin" />
          </div>

          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-1.5 text-[10px] font-cinzel uppercase tracking-widest text-amber-400 font-bold">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>Milestone Unlocked!</span>
            </div>
            <h4 className="text-sm font-cinzel font-bold text-amber-100 truncate drop-shadow-sm">
              {milestone.title}
            </h4>
            <p className="text-[11px] text-amber-300/80 line-clamp-1 leading-snug">
              {milestone.description}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] font-cinzel text-amber-300">
              <span className="italic">Honor: &ldquo;{milestone.rewardTitle}&rdquo;</span>
              {unlockedSkin && (
                <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                  <Layers className="w-3 h-3" />
                  <span>Skin: {unlockedSkin.name}</span>
                </span>
              )}
              {unlockedArena && (
                <span className="inline-flex items-center gap-1 text-sky-300 font-bold">
                  <Map className="w-3 h-3" />
                  <span>Arena: {unlockedArena.name}</span>
                </span>
              )}
              {milestone.rewardJokerName && (
                <span className="inline-flex items-center gap-1 text-yellow-300 font-bold">
                  <Sparkles className="w-3 h-3" />
                  <span>{milestone.rewardJokerName}</span>
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsVisible(false);
              setTimeout(onDismiss, 300);
            }}
            className="text-amber-400/60 hover:text-amber-100 transition-colors p-1 cursor-pointer shrink-0"
            title="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
