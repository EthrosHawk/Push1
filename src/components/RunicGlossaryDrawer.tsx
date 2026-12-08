import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  X,
  Sparkles,
  Scale,
  BarChart3,
  Zap,
} from 'lucide-react';
import { AmbientMode, Card, GameMode, GamePhase, MagicDiscipline } from '../types/game';
import { useLanguage } from '../i18n/LanguageContext';

interface RunicGlossaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  includeJokers: boolean;
  hasWhiteLady?: boolean;
  lossJokerCount?: 0 | 1 | 2;
  hasQuestingBeast?: boolean;
  hasEmberUmberScale?: boolean;
  ambientMode: AmbientMode;
  gameMode: GameMode;
  remainingDeck: Card[];
  phase: GamePhase;
}

interface DisciplineInfo {
  discipline: MagicDiscipline;
  name: string;
  tagline: string;
  colorBg: string;
  borderColor: string;
  textColor: string;
  accentBg: string;
  barColor: string;
  sigil: string;
  properties: string;
  symbolism: string;
  resolutionEffect: string;
  cardExamples: string;
}

const DISCIPLINES_EN: DisciplineInfo[] = [
  {
    discipline: 'physical',
    name: 'Physical Magic',
    tagline: 'Matter, Telekinesis, Force & Inertia',
    colorBg: 'from-amber-950/70 to-orange-950/40',
    borderColor: 'border-amber-700/60',
    textColor: 'text-amber-300',
    accentBg: 'bg-amber-500/20 text-amber-300 border-amber-600/50',
    barColor: 'bg-amber-500',
    sigil: 'Φ',
    properties:
      'Governs mass, thermodynamic energy, velocity, telekinetic displacement, and structural density. Practiced extensively by the Physical Kids in the Brakebills South Cottage.',
    symbolism:
      'The foundational bedrock of reality. Symbolized by the heavy stone, the tempered hammer, and the unbroken geometric prism.',
    resolutionEffect:
      'Provides high baseline hand stability. Physical cards anchor your hand total with predictable arithmetic, creating a sturdy foundation to build toward the Chamber Target Threshold.',
    cardExamples: 'Force Anchor (1-3), Kinetic Burst (4-7), Titan’s Thrust (8-10)',
  },
  {
    discipline: 'knowledge',
    name: 'Knowledge Magic',
    tagline: 'Logic, Arithmancy, Ancient Glyphs & Prediction',
    colorBg: 'from-sky-950/70 to-blue-950/40',
    borderColor: 'border-sky-700/60',
    textColor: 'text-sky-300',
    accentBg: 'bg-sky-500/20 text-sky-300 border-sky-600/50',
    barColor: 'bg-sky-500',
    sigil: 'Ψ',
    properties:
      'Focuses on hyper-speed mental computation, multi-lingual wards, dimensional geometry, and Welters library codex arithmancy.',
    symbolism:
      'The crystalline eye and the unwritten manuscript. Represents the pursuit of absolute cosmic symmetry and structural foresight.',
    resolutionEffect:
      'Directly aligns with Insight checks and exact distance evaluation. Duelists heavy in Knowledge cards excel at calculating optimal card cutoffs and spotting opponent calibration traps.',
    cardExamples: 'Syllabic Rune (1-3), Arithmantic Matrix (4-7), Grand Axiom (8-10)',
  },
  {
    discipline: 'illusion',
    name: 'Illusion Magic',
    tagline: 'Light Refraction, Mirages & Phantom Doubles',
    colorBg: 'from-purple-950/70 to-fuchsia-950/40',
    borderColor: 'border-purple-700/60',
    textColor: 'text-purple-300',
    accentBg: 'bg-purple-500/20 text-purple-300 border-purple-600/50',
    barColor: 'bg-purple-500',
    sigil: 'Ω',
    properties:
      'Bends photonic wavelengths, mirrors sensory signals, projects auditory phantoms, and creates plausible perceptual duplicates.',
    symbolism:
      'The two-way mirror and the shimmering veil. Represents the fluidity between truth and belief.',
    resolutionEffect:
      'The quintessential discipline for Transmutation. Illusion cards are especially malleable during Phase 2 Manipulation, yielding flexible shifts when attempting to bend cards away from rival hands.',
    cardExamples: 'Flicker Mirage (1-3), Phantom Double (4-7), Spectral Reality (8-10)',
  },
  {
    discipline: 'enchantment',
    name: 'Enchantment Magic',
    tagline: 'Charm, Emotional Resonance & Will Compulsion',
    colorBg: 'from-rose-950/70 to-red-950/40',
    borderColor: 'border-rose-700/60',
    textColor: 'text-rose-300',
    accentBg: 'bg-rose-500/20 text-rose-300 border-rose-600/50',
    barColor: 'bg-rose-500',
    sigil: 'Ξ',
    properties:
      'Directly weaves spells into the conscious will, modulating emotional state, psychic gravitation, and suggestive telepathy.',
    symbolism:
      'The interlocking gold ring and the burning heart sigil. Represents the irresistible pull of focused desire.',
    resolutionEffect:
      'Amplifies ambient magic wagers. Magicians channeling Enchantment resonance excel at driving down DC thresholds, bending ambient resistance to force impossible transmutations.',
    cardExamples: 'Siren Whisper (1-3), Heart Binding (4-7), Sovereign Compulsion (8-10)',
  },
  {
    discipline: 'natural',
    name: 'Natural Magic',
    tagline: 'Herbalism, Elemental Currents & Primal Earth',
    colorBg: 'from-emerald-950/70 to-teal-950/40',
    borderColor: 'border-emerald-700/60',
    textColor: 'text-emerald-300',
    accentBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-600/50',
    barColor: 'bg-emerald-500',
    sigil: 'Θ',
    properties:
      'Draws vitality directly from atmospheric pressure, ancient forest roots, seasonal shifts, and the living flora of the Brakebills grounds.',
    symbolism:
      'The sprouting seed and the coiling vine. Represents organic adaptation, regeneration, and relentless growth.',
    resolutionEffect:
      'Directly harmonic with room ambient levels (Strong, Fine, Weak). Natural cards thrive when ambient magic is abundant, but remain surprisingly resilient when the chamber dims into depletion.',
    cardExamples: 'Root Tendril (1-3), Thorn Bloom (4-7), Primal Canopy (8-10)',
  },
];

const DISCIPLINES_FR: DisciplineInfo[] = [
  {
    discipline: 'physical',
    name: 'Magie Physique',
    tagline: 'Matière, Télékinésie, Force & Inertie',
    colorBg: 'from-amber-950/70 to-orange-950/40',
    borderColor: 'border-amber-700/60',
    textColor: 'text-amber-300',
    accentBg: 'bg-amber-500/20 text-amber-300 border-amber-600/50',
    barColor: 'bg-amber-500',
    sigil: 'Φ',
    properties:
      'Régit la masse, l’énergie thermodynamique, la vélocité, le déplacement télékinétique et la densité structurelle. Pratiquée avec ferveur par les Physical Kids au cottage sud de Brakebills.',
    symbolism:
      'Le socle fondateur de la réalité. Symbolisée par la pierre pesante, le marteau trempé et le prisme géométrique indestructible.',
    resolutionEffect:
      'Offre une stabilité de main exemplaire. Les cartes physiques ancrent le total de votre main avec une arithmétique prévisible face au Seuil Cible.',
    cardExamples: 'Ancre de Force (1-3), Déflagration Cinétique (4-7), Poussée du Titan (8-10)',
  },
  {
    discipline: 'knowledge',
    name: 'Magie de la Connaissance',
    tagline: 'Logique, Arithmancie, Glyphes Antiques & Prédiction',
    colorBg: 'from-sky-950/70 to-blue-950/40',
    borderColor: 'border-sky-700/60',
    textColor: 'text-sky-300',
    accentBg: 'bg-sky-500/20 text-sky-300 border-sky-600/50',
    barColor: 'bg-sky-500',
    sigil: 'Ψ',
    properties:
      'Se concentre sur le calcul mental hyper-rapide, les protections polyglottes, la géométrie dimensionnelle et l’arithmancie des codex de Welters.',
    symbolism:
      'L’œil cristallin et le manuscrit vierge. Incarne la quête de la symétrie cosmique absolue et de la prescience structurelle.',
    resolutionEffect:
      'S’aligne directement sur les tests de Pénétration d’Esprit et le calcul des distances. Les duellistes riches en cartes de Connaissance excellent à anticiper les pièges adverses.',
    cardExamples: 'Rune Syllabique (1-3), Matrice Arithmantique (4-7), Grand Axiome (8-10)',
  },
  {
    discipline: 'illusion',
    name: 'Magie de l’Illusion',
    tagline: 'Réfraction Photique, Mirages & Doubles Spectraux',
    colorBg: 'from-purple-950/70 to-fuchsia-950/40',
    borderColor: 'border-purple-700/60',
    textColor: 'text-purple-300',
    accentBg: 'bg-purple-500/20 text-purple-300 border-purple-600/50',
    barColor: 'bg-purple-500',
    sigil: 'Ω',
    properties:
      'Courbe les longueurs d’onde lumineuses, réfléchit les signaux sensoriels, projette des fantômes sonores et tisse des doubles perceptifs troublants.',
    symbolism:
      'Le miroir sans tain et le voile chatoyant. Représente la frontière perméable entre vérité et croyance.',
    resolutionEffect:
      'La discipline maîtresse de la Transmutation. Les cartes d’Illusion sont particulièrement malléables durant la Phase 2 pour modifier la trajectoire des cartes rivales.',
    cardExamples: 'Mirage Vacillant (1-3), Double Spectral (4-7), Réalité Simulée (8-10)',
  },
  {
    discipline: 'enchantment',
    name: 'Magie de l’Enchantement',
    tagline: 'Charme, Résonance Émotionnelle & Compulsion de Volonté',
    colorBg: 'from-rose-950/70 to-red-950/40',
    borderColor: 'border-rose-700/60',
    textColor: 'text-rose-300',
    accentBg: 'bg-rose-500/20 text-rose-300 border-rose-600/50',
    barColor: 'bg-rose-500',
    sigil: 'Ξ',
    properties:
      'Tisse des sorts directement au cœur de la volonté consciente, modulant les émotions, l’attraction psychique et la télépathie suggestive.',
    symbolism:
      'L’anneau d’or entrelacé et le glyphe du cœur ardent. Représente l’attraction irrépressible du désir focalisé.',
    resolutionEffect:
      'Amplifie l’efficacité des mises de magie ambiante. Les magiciens de l’Enchantement brisent la résistance ambiante pour faire chuter les seuils de difficulté (DD).',
    cardExamples: 'Murmure de Sirène (1-3), Lien du Cœur (4-7), Compulsion Souveraine (8-10)',
  },
  {
    discipline: 'natural',
    name: 'Magie Naturelle',
    tagline: 'Herboristerie, Courants Élémentaires & Terre Primordiale',
    colorBg: 'from-emerald-950/70 to-teal-950/40',
    borderColor: 'border-emerald-700/60',
    textColor: 'text-emerald-300',
    accentBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-600/50',
    barColor: 'bg-emerald-500',
    sigil: 'Θ',
    properties:
      'Puise sa vitalité dans la pression atmosphérique, les racines sylvestres ancestrales, les cycles saisonniers et la flore vivante du domaine de Brakebills.',
    symbolism:
      'La graine qui germe et la liane enroulée. Représente l’adaptation organique, la régénération et la croissance perpétuelle.',
    resolutionEffect:
      'Directement en harmonie avec les niveaux ambiants de la chambre (Forte, Stable, Faible). Les cartes naturelles prospèrent quand l’ambiance est abondante et résistent au tarissement.',
    cardExamples: 'Racine Vrille (1-3), Éclosion d’Épines (4-7), Canopée Primordiale (8-10)',
  },
];

export const RunicGlossaryDrawer: React.FC<RunicGlossaryDrawerProps> = ({
  isOpen,
  onClose,
  includeJokers,
  hasWhiteLady = true,
  lossJokerCount = 2,
  hasQuestingBeast = false,
  hasEmberUmberScale = false,
  ambientMode,
  gameMode,
  remainingDeck,
  phase,
}) => {
  const { language, t } = useLanguage();
  const hasLiveDeck = phase !== 'SETUP' && remainingDeck.length > 0;
  const [oddsScope, setOddsScope] = useState<'live' | 'baseline'>('live');

  const activeScope = hasLiveDeck ? oddsScope : 'baseline';

  const effectiveWhiteLady = includeJokers && hasWhiteLady;
  const effectiveLossCount = includeJokers ? lossJokerCount : 0;
  const effectiveQuesting = includeJokers && hasQuestingBeast;
  const effectiveScale = includeJokers && hasEmberUmberScale;
  const activeJokerCount =
    (effectiveWhiteLady ? 1 : 0) +
    effectiveLossCount +
    (effectiveQuesting ? 1 : 0) +
    (effectiveScale ? 1 : 0);

  const baselineDeckSize = 50 + activeJokerCount;

  const probabilityStats = useMemo(() => {
    const counts: Record<
      MagicDiscipline,
      { standard: number; lossJoker: number; winJoker: number; scaleJoker: number; total: number }
    > = {
      physical: { standard: 0, lossJoker: 0, winJoker: 0, scaleJoker: 0, total: 0 },
      knowledge: { standard: 0, lossJoker: 0, winJoker: 0, scaleJoker: 0, total: 0 },
      illusion: { standard: 0, lossJoker: 0, winJoker: 0, scaleJoker: 0, total: 0 },
      enchantment: { standard: 0, lossJoker: 0, winJoker: 0, scaleJoker: 0, total: 0 },
      natural: { standard: 0, lossJoker: 0, winJoker: 0, scaleJoker: 0, total: 0 },
    };

    let totalCards = 0;
    let totalLossJokers = 0;
    let totalWinJokers = 0;
    let totalScaleJokers = 0;
    let totalEventCards = 0;

    if (activeScope === 'live' && remainingDeck.length > 0) {
      totalCards = remainingDeck.length;
      for (const card of remainingDeck) {
        const entry = counts[card.discipline];
        if (!entry) continue;
        if (card.isEvent) {
          totalEventCards += 1;
        } else if (card.isJoker) {
          if (card.jokerType === 'W') {
            entry.winJoker += 1;
            totalWinJokers += 1;
          } else if (card.jokerType === 'S') {
            entry.scaleJoker += 1;
            totalScaleJokers += 1;
          } else if (card.jokerType === 'L') {
            entry.lossJoker += 1;
            totalLossJokers += 1;
          }
        } else {
          entry.standard += 1;
        }
        entry.total += 1;
      }
    } else {
      const disciplines: MagicDiscipline[] = ['physical', 'knowledge', 'illusion', 'enchantment', 'natural'];
      for (const d of disciplines) {
        counts[d].standard = 10;
        counts[d].total = 10;
      }
      if (includeJokers) {
        totalCards = 50;
        if (effectiveLossCount >= 1) {
          counts.illusion.lossJoker = 1;
          counts.illusion.total += 1;
          totalLossJokers += 1;
          totalCards += 1;
        }
        if (effectiveLossCount >= 2) {
          counts.enchantment.lossJoker = 1;
          counts.enchantment.total += 1;
          totalLossJokers += 1;
          totalCards += 1;
        }
        if (effectiveWhiteLady) {
          counts.natural.winJoker = 1;
          counts.natural.total += 1;
          totalWinJokers += 1;
          totalCards += 1;
        }
        if (effectiveQuesting) {
          counts.physical.winJoker += 1;
          counts.physical.total += 1;
          totalWinJokers += 1;
          totalCards += 1;
        }
        if (effectiveScale) {
          counts.knowledge.scaleJoker += 1;
          counts.knowledge.total += 1;
          totalScaleJokers += 1;
          totalCards += 1;
        }
      } else {
        totalCards = 50;
      }
    }

    return {
      counts,
      totalCards,
      totalLossJokers,
      totalWinJokers,
      totalScaleJokers,
      totalEventCards,
    };
  }, [activeScope, remainingDeck, includeJokers, effectiveWhiteLady, effectiveLossCount, effectiveQuesting, effectiveScale]);

  if (!isOpen) return null;

  const disciplines = language === 'fr' ? DISCIPLINES_FR : DISCIPLINES_EN;

  const gameModeLabel =
    gameMode === 'single_player'
      ? language === 'fr'
        ? 'Solo vs IA'
        : 'Single Player vs AI'
      : language === 'fr'
      ? 'Passe & Joue'
      : 'Pass & Play';

  const ambientLabel =
    ambientMode === 'arcade'
      ? language === 'fr'
        ? 'Arcade (1000/Manche)'
        : 'Arcade (1000/Rd)'
      : language === 'fr'
      ? 'Brakebills Déchaîné'
      : 'Brakebills Unleashed';

  const jokerRuleLabel = includeJokers
    ? language === 'fr'
      ? `Jokers Actifs (${baselineDeckSize} cartes)`
      : `Jokers Active (${baselineDeckSize}-Card Deck)`
    : language === 'fr'
    ? 'Sans Jokers · D-20 (50 cartes)'
    : 'Omit Jokers · D-20 (50-Card Deck)';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/75 backdrop-blur-sm flex justify-end transition-opacity duration-300">
      <div className="relative w-full max-w-xl h-full bg-[#140c08] border-l border-amber-800/80 shadow-2xl flex flex-col text-amber-100 overflow-hidden animate-slide-left">
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-amber-900/50 bg-[#1c120c]/90 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-600/40">
              <BookOpen className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-cinzel font-bold text-amber-200">
                {t('glossary.title')}
              </h2>
              <p className="text-xs text-amber-400/70">
                {t('glossary.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-amber-400/70 hover:text-amber-100 hover:bg-black/40 transition-colors cursor-pointer"
            title="Close Glossary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 parchment-scroll">
          {/* NEW VISUAL CARD: Active Mode Draw Probabilities */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-[#1d130d] to-black/80 border border-amber-700/60 space-y-3.5 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-amber-900/40 pb-2.5">
              <div>
                <div className="flex items-center gap-2 text-amber-200 font-cinzel font-bold text-sm">
                  <BarChart3 className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    {language === 'fr'
                      ? 'Probabilités de Pioche par Discipline'
                      : 'Discipline Draw Probabilities'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-amber-300/75 mt-1">
                  <span>{gameModeLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ambientLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className={includeJokers ? 'text-purple-300' : 'text-amber-300'}>
                    {jokerRuleLabel}
                  </span>
                </div>
              </div>

              {hasLiveDeck && (
                <div className="flex items-center gap-1 p-1 bg-black/60 border border-amber-900/50 rounded-lg self-start shrink-0">
                  <button
                    type="button"
                    onClick={() => setOddsScope('live')}
                    className={`px-2.5 py-1 text-[10px] font-cinzel font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activeScope === 'live'
                        ? 'bg-amber-500 text-black font-bold'
                        : 'text-amber-300/75 hover:text-amber-100'
                    }`}
                  >
                    {language === 'fr'
                      ? `Paquet Actuel (${remainingDeck.length})`
                      : `Live Deck (${remainingDeck.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOddsScope('baseline')}
                    className={`px-2.5 py-1 text-[10px] font-cinzel font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activeScope === 'baseline'
                        ? 'bg-amber-500 text-black font-bold'
                        : 'text-amber-300/75 hover:text-amber-100'
                    }`}
                  >
                    {language === 'fr'
                      ? `Base (${baselineDeckSize})`
                      : `Mode Base (${baselineDeckSize})`}
                  </button>
                </div>
              )}
            </div>

            {/* Stacked Proportional Visual Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-amber-400/80 font-cinzel">
                <span>
                  {language === 'fr'
                    ? 'Répartition du Paquet Actif'
                    : 'Active Pool Distribution'}
                </span>
                <span className="font-mono-numbers tabular-nums">
                  {probabilityStats.totalCards}{' '}
                  {language === 'fr' ? 'cartes au total' : 'total cards'}
                </span>
              </div>
              <div className="h-3.5 w-full rounded-lg overflow-hidden flex bg-black/70 border border-amber-900/50">
                {disciplines.map((disc) => {
                  const count = probabilityStats.counts[disc.discipline].total;
                  const pct =
                    probabilityStats.totalCards > 0
                      ? (count / probabilityStats.totalCards) * 100
                      : 0;
                  if (pct <= 0) return null;
                  return (
                    <div
                      key={disc.discipline}
                      className={`${disc.barColor} h-full transition-all duration-300 border-r border-black/40 last:border-r-0`}
                      style={{ width: `${pct}%` }}
                      title={`${disc.name}: ${pct.toFixed(1)}% (${count}/${probabilityStats.totalCards})`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Per-Discipline Probability Rows */}
            <div className="space-y-2.5">
              {disciplines.map((disc) => {
                const stat = probabilityStats.counts[disc.discipline];
                const pct =
                  probabilityStats.totalCards > 0
                    ? (stat.total / probabilityStats.totalCards) * 100
                    : 0;

                const jokerNote =
                  stat.winJoker > 0
                    ? language === 'fr'
                      ? `inclut +${stat.winJoker} Victoire (W)`
                      : `includes +${stat.winJoker} Win Joker (W)`
                    : stat.scaleJoker > 0
                    ? language === 'fr'
                      ? `inclut +${stat.scaleJoker} Balance Divine (S)`
                      : `includes +${stat.scaleJoker} Godly Scale (S)`
                    : stat.lossJoker > 0
                    ? language === 'fr'
                      ? `inclut +${stat.lossJoker} Papillon (L)`
                      : `includes +${stat.lossJoker} Beast's Moth (L)`
                    : null;

                return (
                  <div key={disc.discipline} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-5 h-5 rounded flex items-center justify-center font-cinzel font-black text-[11px] border shrink-0 ${disc.accentBg}`}
                        >
                          {disc.sigil}
                        </span>
                        <span className={`font-cinzel font-bold truncate ${disc.textColor}`}>
                          {disc.name}
                        </span>
                        {jokerNote && (
                          <span className="text-[10px] text-amber-300/70 hidden sm:inline truncate">
                            ({jokerNote})
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0 font-mono-numbers tabular-nums">
                        <span className="text-[11px] text-amber-300/70">
                          {stat.total}/{probabilityStats.totalCards}
                        </span>
                        <span className="text-xs font-bold text-amber-100 w-12 text-right">
                          {pct.toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    <div className="h-2 w-full rounded-full bg-black/70 border border-white/5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${disc.barColor}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>

                    {jokerNote && (
                      <div className="text-[10px] text-amber-300/70 sm:hidden">
                        {jokerNote}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Anomalous Joker Odds Summary */}
            <div className="pt-2.5 border-t border-amber-900/40 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              {includeJokers ? (
                <>
                  <div className="flex items-center gap-1.5 text-rose-300/90">
                    <span className="font-cinzel font-semibold">
                      {language === 'fr' ? 'Papillon de la Bête (L) :' : "Beast's Moth (L):"}
                    </span>
                    <span className="font-mono-numbers tabular-nums font-bold">
                      {probabilityStats.totalLossJokers}/{probabilityStats.totalCards} (
                      {probabilityStats.totalCards > 0
                        ? ((probabilityStats.totalLossJokers / probabilityStats.totalCards) * 100).toFixed(1)
                        : '0.0'}
                      %)
                    </span>
                  </div>
                  <span className="text-amber-500/40 hidden sm:inline" aria-hidden="true">
                    ·
                  </span>
                  <div className="flex items-center gap-1.5 text-emerald-300/90">
                    <span className="font-cinzel font-semibold">
                      {language === 'fr' ? 'Jokers Victoire (W) :' : 'Win Jokers (W):'}
                    </span>
                    <span className="font-mono-numbers tabular-nums font-bold">
                      {probabilityStats.totalWinJokers}/{probabilityStats.totalCards} (
                      {probabilityStats.totalCards > 0
                        ? ((probabilityStats.totalWinJokers / probabilityStats.totalCards) * 100).toFixed(1)
                        : '0.0'}
                      %)
                    </span>
                  </div>
                  {probabilityStats.totalScaleJokers > 0 && (
                    <>
                      <span className="text-amber-500/40 hidden sm:inline" aria-hidden="true">
                        ·
                      </span>
                      <div className="flex items-center gap-1.5 text-amber-300/90">
                        <span className="font-cinzel font-semibold">
                          {language === 'fr' ? 'Balance Divine (S) :' : 'Cosmic Scale (S):'}
                        </span>
                        <span className="font-mono-numbers tabular-nums font-bold">
                          {probabilityStats.totalScaleJokers}/{probabilityStats.totalCards} (
                          {probabilityStats.totalCards > 0
                            ? ((probabilityStats.totalScaleJokers / probabilityStats.totalCards) * 100).toFixed(1)
                            : '0.0'}
                          %)
                        </span>
                      </div>
                    </>
                  )}
                  {probabilityStats.totalEventCards > 0 && (
                    <>
                      <span className="text-amber-500/40 hidden sm:inline" aria-hidden="true">
                        ·
                      </span>
                      <div className="flex items-center gap-1.5 text-cyan-300/95">
                        <span className="font-cinzel font-semibold">
                          {language === 'fr' ? 'Cartes Événement :' : 'Event Cards:'}
                        </span>
                        <span className="font-mono-numbers tabular-nums font-bold">
                          {probabilityStats.totalEventCards}/{probabilityStats.totalCards} (
                          {probabilityStats.totalCards > 0
                            ? ((probabilityStats.totalEventCards / probabilityStats.totalCards) * 100).toFixed(1)
                            : '0.0'}
                          %)
                        </span>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="text-amber-300/75 flex flex-wrap items-center gap-2">
                  <span>
                    {language === 'fr'
                      ? 'Jokers désactivés en mode D-20 : 0.0% de chance de piocher un Joker (20.0% exact par discipline).'
                      : 'Jokers omitted in D-20 mode: 0.0% Joker draw rate (exact 20.0% per discipline).'}
                  </span>
                  {probabilityStats.totalEventCards > 0 && (
                    <span className="text-cyan-300 font-mono-numbers font-bold">
                      · {language === 'fr' ? 'Événements' : 'Events'}: {probabilityStats.totalEventCards}/{probabilityStats.totalCards}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Section 1: Foundational Lore */}
          <div className="p-4 rounded-xl bg-black/50 border border-amber-900/40 space-y-2 text-xs leading-relaxed">
            <div className="flex items-center gap-2 text-amber-300 font-cinzel font-bold text-sm">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{t('glossary.lore.title')}</span>
            </div>
            <p className="text-amber-200/90">
              {t('glossary.lore.desc')}
            </p>
          </div>

          {/* Section 2: Detailed Discipline Cards */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-cinzel font-bold tracking-wider text-amber-400/80 flex items-center gap-2">
              <span>{t('glossary.section.disciplines')}</span>
              <div className="flex-1 h-[1px] bg-amber-900/40" />
            </h3>

            {disciplines.map((disc) => (
              <div
                key={disc.discipline}
                className={`p-4 rounded-xl bg-gradient-to-br ${disc.colorBg} border ${disc.borderColor} space-y-2.5 shadow-lg shadow-black/40`}
              >
                {/* Discipline Header */}
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center font-cinzel font-black text-sm border ${disc.accentBg}`}
                    >
                      {disc.sigil}
                    </span>
                    <div>
                      <h4 className={`text-sm font-cinzel font-bold ${disc.textColor}`}>
                        {disc.name}
                      </h4>
                      <p className="text-[10px] text-amber-300/70 font-sans">
                        {disc.tagline}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Properties */}
                <div className="text-[11px] space-y-1.5 leading-relaxed text-amber-100/90">
                  <p>
                    <strong className="text-amber-200">
                      {language === 'fr' ? 'Propriétés Magiques : ' : 'Magical Properties: '}
                    </strong>
                    {disc.properties}
                  </p>
                  <p>
                    <strong className="text-amber-200">
                      {language === 'fr' ? 'Sens Symbolique : ' : 'Symbolic Meaning: '}
                    </strong>
                    {disc.symbolism}
                  </p>
                  <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 mt-1">
                    <span className="text-[10px] uppercase font-cinzel font-bold text-amber-300 block mb-0.5">
                      {language === 'fr' ? 'Influence sur la Résolution Runique :' : 'Influence on Runic Resolution:'}
                    </span>
                    <span className="text-[11px] text-amber-200/80">
                      {disc.resolutionEffect}
                    </span>
                  </div>
                  <div className="text-[10px] text-amber-400/70 italic pt-0.5">
                    {language === 'fr' ? 'Cartes Représentatives : ' : 'Representative Cards: '}{disc.cardExamples}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Section 3: Runic Resolution Deep-Dive */}
          <div className="p-4 rounded-xl bg-black/60 border border-amber-800/50 space-y-3 text-xs leading-relaxed">
            <div className="flex items-center gap-2 text-amber-300 font-cinzel font-bold text-sm">
              <Scale className="w-4 h-4 text-amber-400" />
              <span>{t('glossary.section.resolution')}</span>
            </div>

            <p className="text-amber-200/90">
              {t('glossary.resolution.intro')}
            </p>

            <div className="space-y-2 text-[11px] text-amber-200/80">
              <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/30">
                <strong className="text-amber-200 font-cinzel block mb-0.5">
                  {t('glossary.resolution.rule1.title')}
                </strong>
                {t('glossary.resolution.rule1.desc')}
              </div>

              <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/30">
                <strong className="text-amber-200 font-cinzel block mb-0.5">
                  {t('glossary.resolution.rule2.title')}
                </strong>
                {t('glossary.resolution.rule2.desc')}
              </div>

              <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/30">
                <strong className="text-amber-200 font-cinzel block mb-0.5">
                  {t('glossary.resolution.rule3.title')}
                </strong>
                {t('glossary.resolution.rule3.desc')}
              </div>

              <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/30">
                <strong className="text-amber-200 font-cinzel block mb-0.5">
                  {t('glossary.resolution.rule4.title')}
                </strong>
                {t('glossary.resolution.rule4.desc')}
              </div>

              <div className="p-2.5 rounded-lg bg-cyan-950/35 border border-cyan-700/45">
                <strong className="text-cyan-200 font-cinzel flex items-center gap-1.5 mb-0.5">
                  <Zap className="w-3.5 h-3.5 text-cyan-300" />
                  <span>
                    {language === 'fr'
                      ? '5. Cartes Événement & Chaînes de Sorts'
                      : '5. Arcane Event Cards & Spell Chains'}
                  </span>
                </strong>
                {language === 'fr'
                  ? 'Chaque manche insère des cartes Événement dans le paquet. En main, elles valent 0 mais peuvent être invoquées durant la Manipulation : associer deux Événements complémentaires (ex. Crue de la Source + Solstice de Fillory) déclenche une Chaîne de Sorts qui double le prochain gain de magie (2×) ou courbe les lois de la chambre !'
                  : 'Each round seeds paired Event cards into the deck. Event cards contribute 0 to hand total and can be invoked from your hand during Manipulation: playing two specific complementary Events in a single Manipulation Phase triggers a Spell Chain combo (such as doubling the next magic gain 2×, +300 bonus magic, or −3 Transmutation DC).'}
              </div>
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-4 border-t border-amber-900/40 bg-[#170f0a] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-black font-cinzel font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
          >
            {t('glossary.btn.return')}
          </button>
        </div>
      </div>
    </div>
  );
};
