import React, { useState } from 'react';
import {
  UserStats,
  MILESTONES,
  Milestone,
  CARD_BACK_SKINS,
  ARENA_THEMES,
  RANK_LADDER,
  getRankForXp,
  getMilestoneProgressValue,
} from '../types/achievements';
import {
  Trophy,
  X,
  Sparkles,
  Flame,
  Award,
  Crown,
  Zap,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Eye,
  CheckCircle2,
  Lock,
  Layers,
  BookOpen,
  Compass,
  Map,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface AchievementsModalProps {
  stats: UserStats;
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ stats, onClose }) => {
  const { language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'rank' | 'special' | 'wins' | 'magic' | 'transmute' | 'joker'
  >('all');

  const unlockedCount = stats.unlockedMilestoneIds.length;
  const totalCount = MILESTONES.length;
  const completionPercent = Math.round((unlockedCount / totalCount) * 100);
  const rankInfo = getRankForXp(stats.xp);

  const filteredMilestones = MILESTONES.filter((m) => {
    if (selectedCategory === 'all') return true;
    return m.category === selectedCategory;
  });

  const getProgress = (milestone: Milestone): { current: number; percent: number; isUnlocked: boolean } => {
    const isUnlocked = stats.unlockedMilestoneIds.includes(milestone.id);
    const current = getMilestoneProgressValue(milestone, stats);
    const percent = Math.min(100, Math.round((current / milestone.target) * 100));
    return { current, percent, isUnlocked };
  };

  const getIcon = (name: string, isUnlocked: boolean) => {
    const cls = `w-5 h-5 ${isUnlocked ? 'text-amber-400' : 'text-amber-600/50'}`;
    switch (name) {
      case 'Sparkles':
        return <Sparkles className={cls} />;
      case 'Flame':
        return <Flame className={cls} />;
      case 'Zap':
        return <Zap className={cls} />;
      case 'Trophy':
        return <Trophy className={cls} />;
      case 'Award':
        return <Award className={cls} />;
      case 'Crown':
        return <Crown className={cls} />;
      case 'RefreshCw':
        return <RefreshCw className={cls} />;
      case 'ShieldAlert':
        return <ShieldAlert className={cls} />;
      case 'ShieldCheck':
        return <ShieldCheck className={cls} />;
      case 'Eye':
        return <Eye className={cls} />;
      case 'BookOpen':
        return <BookOpen className={cls} />;
      case 'Compass':
        return <Compass className={cls} />;
      default:
        return <Trophy className={cls} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-2xl max-h-[92vh] bg-[#17100b] border border-amber-800/80 rounded-2xl p-4 sm:p-6 shadow-2xl text-amber-100 flex flex-col gap-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-amber-900/40 pb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-amber-950/60 border border-amber-600/50">
              <Trophy className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-cinzel font-bold text-amber-200">
                {language === 'fr' ? 'Galerie des Honneurs & Rangs' : 'Brakebills Hall of Honors & Ranks'}
              </h2>
              <p className="text-xs text-amber-400/70">
                {language === 'fr'
                  ? 'Progression de Sorcière Indépendante à Bibliothécaire'
                  : 'Progression from Hedge Witch to Master Librarian'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-amber-400/60 hover:text-amber-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 parchment-scroll">
          {/* Active Rank Progression Card */}
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-amber-950/50 via-[#1b120c] to-black/70 border border-amber-700/60 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[10px] uppercase tracking-wider font-cinzel text-amber-400/80">
                  {language === 'fr'
                    ? `Rang ${rankInfo.current.level} sur ${RANK_LADDER.length}`
                    : `Rank ${rankInfo.current.level} of ${RANK_LADDER.length}`}
                </div>
                <div className="text-base sm:text-lg font-decorative font-black text-amber-200">
                  {language === 'fr' ? rankInfo.current.titleFr : rankInfo.current.title}
                </div>
              </div>
              <div className="text-right font-mono-numbers tabular-nums">
                <div className="text-sm font-bold text-amber-300">
                  {stats.xp.toLocaleString()} XP
                </div>
                <div className="text-[10px] text-amber-400/75">
                  {rankInfo.next
                    ? language === 'fr'
                      ? `Prochain : ${rankInfo.next.titleFr} (${rankInfo.next.minXp.toLocaleString()} XP)`
                      : `Next: ${rankInfo.next.title} (${rankInfo.next.minXp.toLocaleString()} XP)`
                    : language === 'fr'
                    ? 'Rang Suprême Atteint'
                    : 'Pinnacle Rank Reached'}
                </div>
              </div>
            </div>

            <div className="w-full h-2.5 rounded-full bg-black/70 overflow-hidden border border-amber-900/50">
              <div
                className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 rounded-full transition-all duration-500"
                style={{ width: `${rankInfo.progressPercent}%` }}
              />
            </div>

            {/* 8-Tier Rank Ladder Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
              {RANK_LADDER.map((tier) => {
                const reached = stats.xp >= tier.minXp;
                const isCurrent = rankInfo.current.id === tier.id;
                return (
                  <div
                    key={tier.id}
                    className={`p-2 rounded-lg border text-[10px] transition-colors ${
                      isCurrent
                        ? 'border-amber-400 bg-amber-950/60 text-amber-100'
                        : reached
                        ? 'border-emerald-700/50 bg-emerald-950/20 text-emerald-200/90'
                        : 'border-amber-900/30 bg-black/40 text-amber-400/50'
                    }`}
                  >
                    <div className="font-cinzel font-bold truncate">
                      {tier.level}. {language === 'fr' ? tier.titleFr : tier.title}
                    </div>
                    <div className="font-mono-numbers tabular-nums text-[9px] opacity-80">
                      {tier.minXp.toLocaleString()} XP
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cumulative Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="p-2.5 rounded-xl bg-black/45 border border-amber-900/40 flex flex-col">
              <span className="text-[10px] uppercase font-cinzel text-amber-400/70 tracking-wider">
                Magic Channeled
              </span>
              <span className="text-base sm:text-lg font-mono-numbers font-extrabold text-amber-300 mt-0.5 tabular-nums">
                {stats.totalMagicChanneled.toLocaleString()}
              </span>
              <span className="text-[9px] text-amber-500/60">Ambient expended</span>
            </div>

            <div className="p-2.5 rounded-xl bg-black/45 border border-amber-900/40 flex flex-col">
              <span className="text-[10px] uppercase font-cinzel text-amber-400/70 tracking-wider">
                Matches Won
              </span>
              <span className="text-base sm:text-lg font-mono-numbers font-extrabold text-amber-300 mt-0.5 tabular-nums">
                {stats.totalWins}
              </span>
              <span className="text-[9px] text-amber-500/60">Out of {stats.totalMatchesPlayed} duels</span>
            </div>

            <div className="p-2.5 rounded-xl bg-black/45 border border-amber-900/40 flex flex-col">
              <span className="text-[10px] uppercase font-cinzel text-amber-400/70 tracking-wider">
                Transmutations
              </span>
              <span className="text-base sm:text-lg font-mono-numbers font-extrabold text-amber-300 mt-0.5 tabular-nums">
                {stats.totalTransmutations}
              </span>
              <span className="text-[9px] text-amber-500/60">Cards transformed</span>
            </div>

            <div className="p-2.5 rounded-xl bg-black/45 border border-amber-900/40 flex flex-col">
              <span className="text-[10px] uppercase font-cinzel text-amber-400/70 tracking-wider">
                Jokers Exorcised
              </span>
              <span className="text-base sm:text-lg font-mono-numbers font-extrabold text-amber-300 mt-0.5 tabular-nums">
                {stats.totalJokersExorcised}
              </span>
              <span className="text-[9px] text-amber-500/60">DC 18 Banished</span>
            </div>
          </div>

          {/* Overall Completion Bar */}
          <div className="p-2.5 rounded-xl bg-black/35 border border-amber-900/30 flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="font-cinzel text-amber-300 font-semibold">
                Scholastic Mastery: {unlockedCount} of {totalCount} Milestones
              </span>
              <span className="font-mono-numbers font-bold text-amber-400 tabular-nums">
                {completionPercent}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/70 overflow-hidden border border-amber-950/80">
              <div
                className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 rounded-full transition-all duration-500"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
            {[
              { id: 'all', label: language === 'fr' ? 'Tous' : 'All Honors' },
              { id: 'rank', label: language === 'fr' ? 'Rangs & XP' : 'Ranks & Unlocks' },
              { id: 'special', label: language === 'fr' ? 'Rivaux & Boss' : 'AI Rivals' },
              { id: 'wins', label: language === 'fr' ? 'Victoires' : 'Duel Wins' },
              { id: 'magic', label: language === 'fr' ? 'Magie' : 'Magic Channeled' },
              { id: 'transmute', label: language === 'fr' ? 'Transmutations' : 'Transmutations' },
              { id: 'joker', label: language === 'fr' ? 'Exorcismes' : 'Joker Exorcisms' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id as typeof selectedCategory)}
                className={`px-3 py-1.5 rounded-lg font-cinzel text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-600/30'
                    : 'bg-black/40 text-amber-300/70 hover:bg-amber-950/50 hover:text-amber-200 border border-amber-900/30'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Milestone Cards List */}
          <div className="space-y-2">
            {filteredMilestones.map((m) => {
              const { current, percent, isUnlocked } = getProgress(m);
              const skinName = m.rewardSkinId
                ? CARD_BACK_SKINS.find((s) => s.id === m.rewardSkinId)?.name
                : null;
              const arenaName = m.rewardArenaId
                ? ARENA_THEMES.find((a) => a.id === m.rewardArenaId)?.name
                : null;

              return (
                <div
                  key={m.id}
                  className={`p-3 rounded-xl border transition-all flex items-start gap-3 ${
                    isUnlocked
                      ? 'bg-gradient-to-r from-amber-950/40 to-black/60 border-amber-700/60 shadow-md shadow-amber-950/20'
                      : 'bg-black/40 border-amber-900/30 opacity-80'
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg shrink-0 border ${
                      isUnlocked
                        ? 'bg-amber-500/20 border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                        : 'bg-black/50 border-amber-900/30'
                    }`}
                  >
                    {getIcon(m.iconName, isUnlocked)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4
                        className={`text-xs sm:text-sm font-cinzel font-bold truncate ${
                          isUnlocked ? 'text-amber-100' : 'text-amber-300/75'
                        }`}
                      >
                        {m.title}
                      </h4>
                      {isUnlocked ? (
                        <span className="flex items-center gap-1 text-[10px] font-cinzel font-bold text-emerald-400 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Achieved</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] font-cinzel text-amber-500/65 shrink-0">
                          <Lock className="w-3 h-3" />
                          <span>Locked</span>
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-amber-300/80 leading-snug mt-0.5">
                      {m.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-mono-numbers text-amber-400/80">
                      <span className="tabular-nums">
                        Progress: {current.toLocaleString()} / {m.target.toLocaleString()}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {skinName && (
                          <span className="inline-flex items-center gap-1 text-purple-200 font-cinzel text-[10px]">
                            <Layers className="w-3 h-3 text-purple-300" />
                            <span>Skin: {skinName}</span>
                          </span>
                        )}
                        {arenaName && (
                          <span className="inline-flex items-center gap-1 text-emerald-200 font-cinzel text-[10px]">
                            <Map className="w-3 h-3 text-emerald-300" />
                            <span>Arena: {arenaName}</span>
                          </span>
                        )}
                        {m.rewardJokerName && (
                          <span className="inline-flex items-center gap-1 text-amber-200 font-cinzel text-[10px]">
                            <Sparkles className="w-3 h-3 text-amber-300" />
                            <span>Joker: {m.rewardJokerName}</span>
                          </span>
                        )}
                        <span className="font-cinzel text-amber-300/90 italic">
                          Title: &ldquo;{m.rewardTitle}&rdquo;
                        </span>
                      </div>
                    </div>

                    <div className="mt-1 w-full h-1.5 rounded-full bg-black/60 overflow-hidden border border-amber-950/60">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isUnlocked
                            ? 'bg-emerald-400'
                            : 'bg-gradient-to-r from-amber-600 to-amber-400'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-amber-900/40 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-black font-cinzel font-bold text-xs transition-colors cursor-pointer"
          >
            {language === 'fr' ? 'Fermer les Honneurs' : 'Close Hall of Records'}
          </button>
        </div>
      </div>
    </div>
  );
};
