import React, { useState } from 'react';
import {
  Sparkles,
  Layers,
  Flame,
  Eye,
  Shield,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Target,
  Zap,
  Skull,
  Compass,
  Keyboard,
  Volume2,
  BookOpen,
} from 'lucide-react';
import { CardView } from './CardView';
import { Card, PushRuleset } from '../types/game';
import { useLanguage } from '../i18n/LanguageContext';

interface TutorialModalProps {
  onClose: () => void;
  onStartDuel?: () => void;
  initialTab?: PushRuleset;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  onClose,
  onStartDuel,
  initialTab = 'brakebills',
}) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const [tutorialMode, setTutorialMode] = useState<PushRuleset>(initialTab);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [originalStep, setOriginalStep] = useState<number>(0);

  // Interactive Transmute demo state
  const [demoWagerExtra, setDemoWagerExtra] = useState<number>(0);
  const [demoTargetValue, setDemoTargetValue] = useState<number>(8);
  const [demoCardValue] = useState<number>(3);
  const [hasTransmuted, setHasTransmuted] = useState<boolean>(false);

  // Interactive D-20 roll demo state
  const [isRollingD20, setIsRollingD20] = useState<boolean>(false);
  const [d20Result, setD20Result] = useState<number | null>(null);

  const demoDiff = Math.abs(demoTargetValue - demoCardValue);
  const demoBaseDc = demoDiff <= 3 ? 10 : 15;
  const demoReduction = Math.floor(demoWagerExtra / 50);
  const demoEffectiveDc = Math.max(2, demoBaseDc - demoReduction);
  const demoTotalCost = 150 + demoWagerExtra;

  const sampleDemoCard: Card = {
    id: 'demo_card_1',
    discipline: 'physical',
    value: hasTransmuted ? demoTargetValue : demoCardValue,
    faceUp: true,
    isTransmuted: hasTransmuted,
  };

  const handleSimulateTransmute = () => {
    setHasTransmuted(true);
  };

  const handleSimulateD20 = () => {
    setIsRollingD20(true);
    setD20Result(null);
    window.setTimeout(() => {
      const roll = Math.floor(Math.random() * 20) + 1;
      setD20Result(roll);
      setIsRollingD20(false);
    }, 650);
  };

  const steps = [
    {
      title: isFr ? 'Bienvenue à Brakebills' : 'Welcome to Brakebills',
      subtitle: isFr ? 'Le Duel de Cartes Ambiant' : 'The Ambient Card Duel',
      icon: <Sparkles className="w-6 h-6 text-amber-400" />,
      content: (
        <div className="space-y-3 text-xs text-amber-200/90 leading-relaxed">
          <p>
            {isFr ? (
              <>
                Dans les salons feutrés de Brakebills, les magiciens règlent leurs différends par le{' '}
                <strong className="text-amber-300 font-cinzel">Push</strong> — un duel tactique d’arithmétique arcanique, de maîtrise de la magie ambiante et de bluff psychologique.
              </>
            ) : (
              <>
                In the secluded parlors of Brakebills, magicians settle wagers through{' '}
                <strong className="text-amber-300 font-cinzel">Push</strong>—a high-stakes duel of arcane arithmetic, ambient energy control, and psychological bluffs.
              </>
            )}
          </p>

          <div className="p-3 rounded-xl bg-black/50 border border-amber-900/50 space-y-1.5">
            <div className="flex items-center gap-2 text-amber-300 font-cinzel font-bold text-xs">
              <Target className="w-4 h-4 text-amber-400" />
              <span>{isFr ? 'Objectif Principal' : 'Core Objective'}</span>
            </div>
            <p className="text-amber-300/85">
              {isFr ? (
                <>
                  Remportez <strong className="text-amber-100">2 manches sur 3</strong> en approchant le total de votre main au plus près du{' '}
                  <strong className="text-amber-100">Seuil Cible de la Chambre</strong> sans déclencher de déferlement chaotique.
                </>
              ) : (
                <>
                  Win <strong className="text-amber-100">2 out of 3 rounds</strong> by shaping your hand total strictly closest to the{' '}
                  <strong className="text-amber-100">Chamber Target Balance</strong> without succumbing to chaos corruption.
                </>
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/30">
              <span className="font-cinzel font-bold text-amber-300 block mb-0.5">
                {isFr ? '5 Disciplines' : '5 Disciplines'}
              </span>
              {isFr
                ? 'Physique, Savoir, Illusion, Enchantement et Nature.'
                : 'Physical, Knowledge, Illusion, Enchantment, Natural.'}
            </div>
            <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/30">
              <span className="font-cinzel font-bold text-amber-300 block mb-0.5">
                {isFr ? 'Valeurs Base 10' : 'Base-10 Deck'}
              </span>
              {isFr
                ? 'Cartes numérotées de 1 à 10, plus Événements et Jokers.'
                : 'Cards numbered 1–10, plus Event cards & Jokers.'}
            </div>
            <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-900/30">
              <span className="font-cinzel font-bold text-amber-300 block mb-0.5">
                {isFr ? 'Mise Engagée' : 'Staked Ante'}
              </span>
              {isFr
                ? 'Or, Secrets de la Bibliothèque ou Faveurs inviolables.'
                : 'Gold Sovereigns, Library Secrets, or Unbreakable Favors.'}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: isFr ? 'Phase 1 : Piocher, Couper & Modes' : 'Phase 1: Draw, Cut & Ambient Modes',
      subtitle: isFr ? 'Construire Votre Main & Gérer la Réserve' : 'Building Hands & Chamber Reserves',
      icon: <Layers className="w-6 h-6 text-amber-400" />,
      content: (
        <div className="space-y-3 text-xs text-amber-200/90 leading-relaxed">
          <p>
            {isFr
              ? 'Chaque manche commence avec 3 cartes distribuées. Comparez votre total au Seuil Cible et choisissez une action d’ouverture :'
              : 'Each round begins with 3 dealt cards. Compare your sum against the Target Balance and choose one opening move:'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-black/60 border border-amber-800/60">
              <div className="text-xs font-cinzel font-bold text-amber-300 mb-1">
                {isFr ? 'Piocher (Raccourci D)' : 'Draw Top Card (Key D)'}
              </div>
              <p className="text-[11px] text-amber-300/75">
                {isFr
                  ? 'Prenez la carte face cachée au sommet du paquet. Garde votre progression secrète.'
                  : 'Draw the hidden top deck card, keeping your new hand strength concealed.'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-black/60 border border-amber-800/60">
              <div className="text-xs font-cinzel font-bold text-amber-300 mb-1">
                {isFr ? 'Couper la Défausse (Raccourci C)' : 'Take Cut Card (Key C)'}
              </div>
              <p className="text-[11px] text-amber-300/75">
                {isFr
                  ? 'Prenez la carte révélée de la défausse si sa valeur exacte complète votre calcul.'
                  : 'Claim the exposed cut pile card whenever its known value fits your target.'}
              </p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-800/50 space-y-1.5">
            <div className="text-xs font-cinzel font-bold text-amber-200">
              {isFr ? 'Modes d’Énergie Ambiante' : 'Chamber Ambient Modes'}
            </div>
            <ul className="list-disc pl-4 space-y-1 text-[11px] text-amber-200/80">
              <li>
                <strong>{isFr ? 'Mode Arcade :' : 'Arcade Mode:'}</strong>{' '}
                {isFr
                  ? '1 000 magie par manche, entièrement reconstituée à chaque tour.'
                  : '1,000 chamber magic per round, freshly replenished each round.'}
              </li>
              <li>
                <strong>{isFr ? 'Brakebills Déchaîné :' : 'Brakebills Unleashed:'}</strong>{' '}
                {isFr
                  ? 'Réserve partagée (500 à 3 000) pour tout le match sans recharge. Si elle tombe à 0, révélation immédiate !'
                  : 'Shared match pool (500–3,000) with zero replenishment across rounds. Reaching 0 triggers an immediate showdown!'}
              </li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      title: isFr ? 'Phase 2 : Transmutation & DD Caché' : 'Phase 2: Transmutation & Hidden DC',
      subtitle: isFr ? 'Atelier Interactif de Canalisation' : 'Interactive Channeling & Wager Lab',
      icon: <Flame className="w-6 h-6 text-amber-400" />,
      content: (
        <div className="space-y-3 text-xs text-amber-200/90 leading-relaxed">
          <p>
            {isFr
              ? 'Pendant la Phase de Manipulation (T), ciblez l’une de vos cartes ou une carte adverse pour modifier sa valeur :'
              : 'During Phase 2 (Key T), target one of your own cards—or an opponent’s card—to alter its numerical value:'}
          </p>

          <ul className="list-disc pl-4 space-y-1 text-[11px] text-amber-200/80">
            <li>
              <strong>{isFr ? 'Écart ≤ 3 :' : 'Shift Δ ≤ 3:'}</strong>{' '}
              {isFr ? 'Test de DD 10 de base (Coût : 150 Magie).' : 'Base DC 10 test (150 Base Cost).'}
            </li>
            <li>
              <strong>{isFr ? 'Écart ≥ 4 :' : 'Shift Δ ≥ 4:'}</strong>{' '}
              {isFr ? 'Test majeur de DD 15 de base (DD caché au duel).' : 'Major shift tests Base DC 15 (hidden in real duels).'}
            </li>
            <li>
              <strong>{isFr ? 'Surenchère (+50 Magie) :' : 'Extra Magic Wager (+50):'}</strong>{' '}
              {isFr
                ? 'Chaque tranche de +50 réduit le DD de 1. Un 20 Naturel réussit toujours sans alourdir la corruption.'
                : 'Every +50 extra magic lowers the DC by 1. Natural 20s guarantee critical success!'}
            </li>
          </ul>

          {/* Interactive Mini Transmute Demo */}
          <div className="p-3 rounded-xl bg-black/60 border border-amber-800/70 flex flex-col sm:flex-row items-center gap-3">
            <div className="shrink-0">
              <CardView card={sampleDemoCard} size="sm" enableParallax={false} />
            </div>
            <div className="flex-1 w-full space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-cinzel font-bold text-amber-300">
                  {isFr ? 'Cible :' : 'Target Value:'} <span className="font-mono-numbers">{demoTargetValue}</span>
                </span>
                <span className="font-mono-numbers text-amber-400">
                  {isFr ? `DD Effectif : ${demoEffectiveDc}` : `Effective DC: ${demoEffectiveDc}`}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={demoTargetValue}
                onChange={(e) => {
                  setDemoTargetValue(Number(e.target.value));
                  setHasTransmuted(false);
                }}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex items-center justify-between gap-2 text-[10px] text-amber-300/80">
                <span>
                  {isFr ? `Mise bonus : +${demoWagerExtra}` : `Bonus Wager: +${demoWagerExtra}`}
                </span>
                <div className="flex items-center gap-1">
                  {[0, 150, 300].map((extra) => (
                    <button
                      key={extra}
                      type="button"
                      onClick={() => {
                        setDemoWagerExtra(extra);
                        setHasTransmuted(false);
                      }}
                      className={`px-2 py-0.5 rounded border cursor-pointer font-mono-numbers ${
                        demoWagerExtra === extra
                          ? 'bg-amber-500 text-black border-amber-300 font-bold'
                          : 'bg-black/50 text-amber-300 border-amber-800/60'
                      }`}
                    >
                      +{extra}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] font-mono-numbers text-amber-400">
                  {isFr ? `Coût total : ${demoTotalCost}` : `Total Cost: ${demoTotalCost}`}
                </span>
                <button
                  type="button"
                  onClick={handleSimulateTransmute}
                  className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-cinzel font-bold text-[11px] cursor-pointer"
                >
                  {hasTransmuted
                    ? isFr
                      ? 'Transmutée !'
                      : 'Transmuted!'
                    : isFr
                    ? 'Simuler Canalisation'
                    : 'Test Transmute'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: isFr ? 'Sorts Arcaniques : Esprit, Murmures & Clignotement' : 'Spells: Insight, Whispers & Blink',
      subtitle: isFr ? 'Renseignement & Manipulation du Paquet' : 'Divination & Hand Pivoting',
      icon: <Eye className="w-6 h-6 text-sky-400" />,
      content: (
        <div className="space-y-2.5 text-xs text-amber-200/90 leading-relaxed">
          <div className="p-3 rounded-xl bg-black/60 border border-sky-900/60 space-y-1">
            <div className="flex items-center justify-between text-sky-300 font-cinzel font-bold">
              <span>{isFr ? 'Pénétration d’Esprit (Raccourci I)' : 'Insight (Key I)'}</span>
              <span className="font-mono-numbers text-[11px]">150 {isFr ? 'Magie' : 'Magic'}</span>
            </div>
            <p className="text-[11px] text-sky-200/80">
              {isFr
                ? 'Dévoile instantanément les cartes et le score total de votre adversaire pour cibler précisément ses valeurs.'
                : 'Reveals your opponent’s hidden hand cards and exact total score so you can sabotage their ideal card.'}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-black/60 border border-amber-800/60 space-y-1">
            <div className="flex items-center justify-between text-amber-300 font-cinzel font-bold">
              <span>{isFr ? 'Murmures Runiques (Raccourci W)' : 'Runic Whispers (Key W)'}</span>
              <span className="font-mono-numbers text-[11px]">50 {isFr ? 'Magie' : 'Magic'}</span>
            </div>
            <p className="text-[11px] text-amber-200/80">
              {isFr
                ? 'Scrutez la carte située sous la pioche sans l’exposer. Anticipez le prochain tirage ou préparez un échange.'
                : 'Scry the concealed bottom card of the deck discreetly to plan future draws or deck swaps.'}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-black/60 border border-purple-800/60 space-y-1">
            <div className="flex items-center justify-between text-purple-300 font-cinzel font-bold">
              <span>{isFr ? 'Pivot de Clignotement (Raccourci K)' : 'Blink Pivot (Key K)'}</span>
              <span className="font-mono-numbers text-[11px]">500 · {isFr ? 'Déchaîné' : 'Unleashed'}</span>
            </div>
            <p className="text-[11px] text-purple-200/85">
              {isFr
                ? 'Disponible en mode Déchaîné : échangez une carte de votre main avec une carte du paquet pour briser une mauvaise main.'
                : 'Available in Unleashed mode: swap any card from your hand directly with one from the deck to rescue a round.'}
            </p>
          </div>
        </div>
      ),
    },
    {
      title: isFr ? 'Cartes Événements & Chaînes de Sorts' : 'Event Cards & Spell Chains',
      subtitle: isFr ? 'Ondes de Chambre & Combos Mystiques' : 'Chamber Shifts & Resonance Combos',
      icon: <Zap className="w-6 h-6 text-cyan-300" />,
      content: (
        <div className="space-y-3 text-xs text-amber-200/90 leading-relaxed">
          <p>
            {isFr ? (
              <>
                Les <strong className="text-cyan-300">6 Cartes Événements</strong> (ex. <em>Crue de la Source</em>, <em>Siphon du Vide</em>, <em>Convergence Astrale</em>) modifient la magie ambiante ou déplacent le Seuil Cible en pleine manche (Raccourci <strong className="text-amber-200">E</strong>).
              </>
            ) : (
              <>
                <strong className="text-cyan-300">6 Event Cards</strong> (e.g., <em>Wellspring Surge</em>, <em>Hollow Drain</em>, <em>Astral Convergence</em>) dynamically shift chamber magic or nudge the Target Balance mid-round (Key <strong className="text-amber-200">E</strong>).
              </>
            )}
          </p>

          <div className="p-3 rounded-xl bg-black/60 border border-cyan-800/60 space-y-1.5">
            <div className="font-cinzel font-bold text-cyan-300 text-xs">
              {isFr ? 'Combos de Chaîne de Sorts (4 Synergies)' : 'Spell Chain Combos (4 Synergies)'}
            </div>
            <p className="text-[11px] text-cyan-100/80">
              {isFr
                ? 'Lorsque deux Événements compatibles se suivent (les cartes prêtes respirent d’une lueur cyan en main), vous déclenchez une Chaîne : +150 Magie Bonus, Prochain Gain Doublé (2×) ou Réduction de DD (-2 DD) !'
                : 'Playing a matching Event pair triggers a Spell Chain (ready cards glow & breathe in cyan in your hand): unlocking +150 Bonus Magic, Doubled Next Magic Gain (2×), or -2 DC buffs!'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[10px] text-amber-200/80">
            <div className="p-2 rounded-lg bg-black/40 border border-amber-900/40">
              <strong className="text-amber-300 block font-cinzel">
                {isFr ? 'Déluge Lumineux' : 'Luminous Flood'}
              </strong>
              {isFr ? 'Crue + Solstice · Gain ×2' : 'Wellspring + Solstice · 2× Gain'}
            </div>
            <div className="p-2 rounded-lg bg-black/40 border border-amber-900/40">
              <strong className="text-amber-300 block font-cinzel">
                {isFr ? 'Alignement Temporel' : 'Time-Tide Alignment'}
              </strong>
              {isFr ? 'Convergence + Contraction · -2 DD' : 'Convergence + Contraction · -2 DC'}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: isFr ? 'Jokers, Corruption & Exorcisme DD 18' : 'Jokers, Corruption & DC 18 Exorcism',
      subtitle: isFr ? 'Reliques de Fillory & Dé du Destin' : 'Fillory Relics & Interactive D-20 Lab',
      icon: <Skull className="w-6 h-6 text-rose-400" />,
      content: (
        <div className="space-y-2.5 text-xs text-amber-200/90 leading-relaxed">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-emerald-950/35 border border-emerald-800/50">
              <strong className="text-emerald-300 block font-cinzel">
                {isFr ? 'Dame Blanche / Bête (W)' : 'White Lady / Questing Beast (W)'}
              </strong>
              {isFr
                ? 'Victoire automatique de la manche (+75 XP pour la Bête).'
                : 'Instant round victory (+75 bonus match XP for Questing Beast).'}
            </div>
            <div className="p-2.5 rounded-lg bg-amber-950/35 border border-amber-700/50">
              <strong className="text-amber-300 block font-cinzel">
                {isFr ? 'Balance d’Ember & Umber (S)' : 'Ember & Umber’s Scale (S)'}
              </strong>
              {isFr
                ? 'Ajoute +8 et neutralise toute Phalène (L) en main.'
                : 'Adds +8 to hand total and neutralizes any Beast’s Moth (L).'}
            </div>
            <div className="p-2.5 rounded-lg bg-rose-950/35 border border-rose-800/50">
              <strong className="text-rose-300 block font-cinzel">
                {isFr ? 'Phalène de la Bête (L)' : 'The Beast’s Moth (L)'}
              </strong>
              {isFr
                ? 'Défaite automatique sauf exorcisme réussi.'
                : 'Automatic round forfeit unless banished in time.'}
            </div>
            <div className="p-2.5 rounded-lg bg-red-950/35 border border-red-800/50">
              <strong className="text-red-300 block font-cinzel">
                {isFr ? 'Règles du Poker (-5)' : 'The Rules of Poker (-5)'}
              </strong>
              {isFr
                ? 'Corruption lors d’un déferlement : retire 5 points à la carte.'
                : 'Chaotic surge corruption that mutates a card into -5 penalty.'}
            </div>
          </div>

          {/* Interactive D-20 Exorcism Roll Demo */}
          <div className="p-3 rounded-xl bg-black/60 border border-amber-800/70 flex items-center justify-between gap-3">
            <div className="space-y-0.5 text-[11px]">
              <div className="font-cinzel font-bold text-amber-200">
                {isFr ? 'Bannir le Joker (Raccourci B · DD 18)' : 'Exorcise Loss Joker (Key B · DC 18)'}
              </div>
              <p className="text-amber-300/75">
                {isFr
                  ? 'Lancez un D-20 pour bannir la Phalène. Un 20 Naturel permet une Ascension (W) ou un Renversement !'
                  : 'Roll a D-20 against DC 18 to banish the Moth. Natural 20 grants Ascension (W) or Reversal!'}
              </p>
              {d20Result !== null && (
                <div
                  className={`font-mono-numbers font-bold ${
                    d20Result === 20
                      ? 'text-yellow-300'
                      : d20Result >= 18
                      ? 'text-emerald-300'
                      : 'text-rose-400'
                  }`}
                >
                  {d20Result === 20
                    ? isFr
                      ? `Résultat : 20 NATUREL ! Miracle arcanique !`
                      : `Rolled: NATURAL 20! Critical Exorcism!`
                    : d20Result >= 18
                    ? isFr
                      ? `Résultat : ${d20Result} ≥ 18 — Phalène bannie !`
                      : `Rolled: ${d20Result} ≥ 18 — Moth Exorcised!`
                    : isFr
                    ? `Résultat : ${d20Result} < 18 — Mise de magie requise pour réduire le DD.`
                    : `Rolled: ${d20Result} < 18 — Wager extra magic to lower DC.`}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleSimulateD20}
              disabled={isRollingD20}
              className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-cinzel font-black text-xs shrink-0 cursor-pointer disabled:opacity-60"
            >
              {isRollingD20
                ? isFr
                  ? 'Lancer...'
                  : 'Rolling...'
                : isFr
                ? 'Lancer D-20'
                : 'Roll D-20'}
            </button>
          </div>
        </div>
      ),
    },
    {
      title: isFr ? 'Résonance, Météo, Paysages Sonores & IA' : 'Chamber Senses, Presets & Greek Gods AI',
      subtitle: isFr ? 'Immersion Totale & Adversaires' : 'Table Phenomena & Customization',
      icon: <Compass className="w-6 h-6 text-purple-300" />,
      content: (
        <div className="space-y-2.5 text-xs text-amber-200/90 leading-relaxed">
          <ul className="space-y-1.5 text-[11px] bg-black/55 border border-amber-900/50 rounded-xl p-3">
            <li>
              <strong className="text-amber-300">
                {isFr ? 'Sentir la Résonance (R · 100 Magie) :' : 'Sense Room Resonance (R · 100 Magic):'}
              </strong>{' '}
              {isFr
                ? 'Test DD 6 révélant la magie exacte. Un 20 Naturel débloque la Vision Harmonisée permanente !'
                : 'DC 6 check revealing exact chamber magic. Natural 20 unlocks permanent Attuned Sight!'}
            </li>
            <li>
              <strong className="text-amber-300">
                {isFr ? 'Jauge par Particules (H) & Choix Météo :' : 'Particle-Only Gauge (H) & Weather Choice:'}
              </strong>{' '}
              {isFr
                ? 'Masquez la barre chiffrée pour lire la magie aux particules seules, et choisissez la météo (Auto, Neige, Noël, Poussière, Rayons de Fillory, Pluie).'
                : 'Hide the numeric bar to gauge magic purely by particles, and pick your weather atmosphere (Auto, Snowing, Christmas, Library Dust, Fillory Rays, Rain).'}
            </li>
            <li>
              <strong className="text-amber-300">
                {isFr ? 'Préréglages Sonores & Contrôle des Murmures :' : 'Soundscape Presets & Whisper Control:'}
              </strong>{' '}
              {isFr
                ? 'Choisissez l’acoustique (Bibliothèque, Neitherlands, Cottage, Clairière, Joie des Fêtes avec la météo Noël) et réglez le volume ainsi que la hauteur des murmures fantomatiques dans les réglages.'
                : 'Pick your acoustic environment (Library, Neitherlands, Cottage, Glade, or Festive Cheer with Christmas weather) and fine-tune ghostly whisper volume & pitch via Whisper Control.'}
            </li>
            <li>
              <strong className="text-amber-300">
                {isFr ? 'Usure du Bois, Fissures & IA Dieux Grecs :' : 'Wood Strain, Cracks & Greek Gods AI:'}
              </strong>{' '}
              {isFr
                ? 'Sous la tension arcanique, la table évolue de l’Acajou au Bois Flotté Carbonisé avec des fissures uniques. Plus le deck contient de Jokers, plus l’aurore des cartes s’intensifie. Affrontez 9 IA jusqu’aux Dieux Grecs !'
                : 'Accumulated Arcane Strain morphs the table from Mahogany to Charred Driftwood alongside unique fissures. Card back auroras intensify with Joker density. Challenge 9 AI tiers up to the Greek Gods!'}
            </li>
          </ul>
        </div>
      ),
    },
    {
      title: isFr ? 'Phase 3 : Révélation & Raccourcis Clavier' : 'Phase 3: Showdown & Veteran Shortcuts',
      subtitle: isFr ? 'Résolution, Progression & Commandes Rapides' : 'Resolution, Ranks & Keyboard Controls',
      icon: <Keyboard className="w-6 h-6 text-amber-400" />,
      content: (
        <div className="space-y-3 text-xs text-amber-200/90 leading-relaxed">
          <p>
            {isFr
              ? 'Quand les deux duellistes restent (S), les mains sont dévoilées. Le plus proche du Seuil Cible gagne la manche (égalités départagées à la carte la plus haute ou moins de corruption). Gagnez de l’XP pour débloquer dos (dont Foyer du Solstice sous la météo Noël), arènes et Jokers !'
              : 'When both duelists Stand (S), hands unveil simultaneously. Strictly closest to Target Balance wins the round. Earn Match XP to unlock 11 card backs (including Solstice Hearth in Christmas weather), 7 arenas, and custom deck loadouts!'}
          </p>

          <div className="p-3 rounded-xl bg-black/65 border border-amber-800/60 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-amber-300">
              <span>{isFr ? 'Raccourcis Clavier de Duel' : 'Duelist Hotkey Reference'}</span>
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-1 text-[10px] text-amber-200/85">
              <div><strong className="font-mono-numbers text-amber-300">D</strong> · {isFr ? 'Piocher' : 'Draw'}</div>
              <div><strong className="font-mono-numbers text-amber-300">C</strong> · {isFr ? 'Couper' : 'Cut Pile'}</div>
              <div><strong className="font-mono-numbers text-amber-300">T</strong> · {isFr ? 'Transmuter' : 'Transmute'}</div>
              <div><strong className="font-mono-numbers text-amber-300">I</strong> · {isFr ? 'Esprit' : 'Insight'}</div>
              <div><strong className="font-mono-numbers text-amber-300">W</strong> · {isFr ? 'Murmures' : 'Whispers'}</div>
              <div><strong className="font-mono-numbers text-amber-300">E</strong> · {isFr ? 'Événement' : 'Event/Chain'}</div>
              <div><strong className="font-mono-numbers text-amber-300">K</strong> · {isFr ? 'Clignoter' : 'Blink Pivot'}</div>
              <div><strong className="font-mono-numbers text-amber-300">R</strong> · {isFr ? 'Résonance' : 'Sense Room'}</div>
              <div><strong className="font-mono-numbers text-amber-300">B</strong> · {isFr ? 'Bannir Joker' : 'Banish Moth'}</div>
              <div><strong className="font-mono-numbers text-amber-300">S</strong> · {isFr ? 'Rester' : 'Stand / Bluff'}</div>
              <div><strong className="font-mono-numbers text-amber-300">H</strong> · {isFr ? 'Particules' : 'Hide Gauge'}</div>
              <div><strong className="font-mono-numbers text-amber-300">G / L</strong> · {isFr ? 'Glossaire/Journal' : 'Glossary/Log'}</div>
              <div><strong className="font-mono-numbers text-amber-300">M / V</strong> · {isFr ? 'Musique/SFX' : 'Music/SFX'}</div>
              <div><strong className="font-mono-numbers text-amber-300">N / ?</strong> · {isFr ? 'Suivant/Règles' : 'Next/Rules'}</div>
              <div><strong className="font-mono-numbers text-amber-300">Esc</strong> · {isFr ? 'Fermer' : 'Close Modal'}</div>
            </div>
          </div>

          <div className="p-2 rounded-lg bg-amber-950/35 border border-amber-900/40 flex items-center gap-2 text-[11px] text-amber-300/85">
            <Volume2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {isFr
                ? 'Activez le son pour profiter des chuchotements spectraux et de l’Harmonie Arcanique !'
                : 'Keep audio enabled to hear ghostly Brakebills whispers and dynamic Arcane Harmony!'}
            </span>
          </div>
        </div>
      ),
    },
  ];

  const originalSteps = [
    {
      title: isFr ? 'Réserve Partagée (20 Mana) & Jeu Honnête' : 'Shared 20-Mana Pool & Honest Game',
      subtitle: isFr ? 'Sabot de 52 Cartes · 26 Mains' : '52-Card Central Shoe · 26 Hands',
      icon: <Sparkles className="w-6 h-6 text-cyan-300" />,
      content: (
        <div className="space-y-3 text-xs text-amber-200/90 leading-relaxed">
          <p>
            {isFr
              ? 'Les deux joueurs commencent à 0 levée et partagent une jauge unique de 20 Mana. Chaque sort dépense cette réserve commune qui ne se régénère jamais.'
              : 'Both duelists start at 0 Tricks using a standard 52-card shoe (2 low to Ace high) and draw from one shared 20-Mana Ambient Magic pool.'}
          </p>
          <div className="p-3 rounded-xl bg-black/55 border border-cyan-700/50 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-cyan-300">
              <span>{isFr ? 'Magie Ambiante Partagée' : 'Shared Room Pool'}</span>
              <span className="font-mono-numbers">20 → 0 Mana</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden border border-cyan-900/60">
              <div className="h-full w-3/5 bg-gradient-to-r from-sky-500 to-cyan-300" />
            </div>
            <p className="text-[11px] text-amber-300 font-semibold">
              {isFr
                ? 'À 0 Mana : tous les boutons de sort se verrouillent (« Magie Épuisée — Jeu Honnête »).'
                : 'At 0 Mana: all spell buttons lock and show "Ambient Magic Depleted — Honest Game" for the remaining hands.'}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-950/35 border border-amber-600/50 text-[11px] text-amber-200/90 leading-snug">
            <strong className="text-amber-300 font-cinzel">
              {isFr ? 'Escamotage (d20 · Jeu Honnête) : ' : 'Sleight of Hand (d20 · Honest Game Only): '}
            </strong>
            {isFr
              ? 'Quand la magie est épuisée, tentez un Escamotage (d20 · DD 14/+3) sans augmenter le Chaos. Vous tolérez 2 avertissements si vous êtes repéré — mais la 3e prise (ou tout 1 Naturel critique) entraîne la défaite immédiate !'
              : 'When magic runs dry, attempt a Sleight of Hand (d20) swap without raising Chaos. Up to 2 catches are warnings, but your 3rd catch—or any Natural 1 critical failure—loses the match on the spot!'}
          </div>
        </div>
      ),
    },
    {
      title: isFr ? 'Les 4 Sorts & Ordre de Priorité' : 'The 4 Spells & Resolution Priority',
      subtitle: isFr ? '1 Sort par Main Avant Révélation' : '1 Spell Per Hand Before Reveal',
      icon: <Layers className="w-6 h-6 text-amber-400" />,
      content: (
        <div className="space-y-2.5 text-xs text-amber-200/90 leading-relaxed">
          <div className="p-2.5 rounded-xl bg-sky-950/40 border border-sky-700/50 text-center font-cinzel font-bold text-[11px] text-sky-200">
            {isFr
              ? '1. Verrou Probabiliste → 2. Échange de Nuée → 3. Impulsion'
              : 'Priority: 1. Probability Lock → 2. Cloud Swap → 3. Nudge'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-xl bg-black/55 border border-emerald-800/50">
              <strong className="text-emerald-300 font-cinzel block">
                {isFr ? 'Impulsion · 2 Mana' : 'Nudge · 2 Mana'}
              </strong>
              {isFr
                ? 'Votre carte +2 (max As) ou carte adverse -2 (min 2).'
                : 'Shift your card +2 (cap Ace) OR opponent’s -2 (floor 2).'}
            </div>
            <div className="p-2.5 rounded-xl bg-black/55 border border-amber-700/50">
              <strong className="text-amber-300 font-cinzel block">
                {isFr ? 'Échange de Nuée · 3 Mana' : 'Cloud Swap · 3 Mana'}
              </strong>
              {isFr
                ? 'Voyez les 2 prochaines cartes et assignez secrètement les tirages.'
                : 'Preview next 2 shoe cards & secretly assign who gets which.'}
            </div>
            <div className="p-2.5 rounded-xl bg-black/55 border border-sky-700/50">
              <strong className="text-sky-300 font-cinzel block">
                {isFr ? 'Verrou Probabiliste · 4 Mana' : 'Probability Lock · 4 Mana'}
              </strong>
              {isFr
                ? 'Annule les sorts adverses sur la main pour une résolution naturelle.'
                : 'Cancels all opponent probability spells on this hand.'}
            </div>
            <div className="p-2.5 rounded-xl bg-black/55 border border-purple-700/50">
              <strong className="text-purple-300 font-cinzel block">
                {isFr ? 'Brûler la Salle · 5+ Mana' : 'Burn the Room · 5+ Mana'}
              </strong>
              {isFr
                ? 'Dépense tout le Mana pour gagner la main et déchaîner Neige, Foudre, Feu ou Pluie (désactivable manuellement).'
                : 'Spend all Mana (min 5) to force-win, lock Honest Game, and summon Snow, Lightning, Fire, or Rain (toggleable).'}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: isFr ? 'Seuils de la Jauge de Chaos' : 'Chaos Gauge Thresholds',
      subtitle: isFr ? '+15% Chaos par Sort Lancé' : '+15% Chaos Per Spell Cast',
      icon: <Zap className="w-6 h-6 text-purple-300" />,
      content: (
        <div className="space-y-2.5 text-xs text-amber-200/90 leading-relaxed">
          <div className="p-2.5 rounded-xl bg-amber-950/45 border border-amber-600/50">
            <div className="font-cinzel font-bold text-amber-300">
              50%+ · {isFr ? 'Déferlement Poker' : 'Poker Hand Surge'}
            </div>
            <p className="text-[11px]">
              {isFr
                ? 'Une égalité distribue 5 cartes chacun : la meilleure main de Poker gagne 5 levées.'
                : 'Tied ranks deal 5 cards each; highest 5-card poker hand wins all 5 tricks.'}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-purple-950/50 border border-purple-500/60">
            <div className="font-cinzel font-bold text-cyan-300">
              80%+ · {isFr ? 'Rupture de Réalité (2 > As)' : 'Reality Snap (2 > Ace)'}
            </div>
            <p className="text-[11px]">
              {isFr
                ? 'Les rangs s’inversent totalement : le 2 bat l’As !'
                : 'Card ranks invert for that hand — 2 beats Ace!'}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-500/60">
            <div className="font-cinzel font-bold text-rose-300">
              100% · {isFr ? 'Retour de Chaos (-2 Levées)' : 'Backlash (-2 Won Tricks)'}
            </div>
            <p className="text-[11px]">
              {isFr
                ? 'Le lanceur perd immédiatement la main et perd 2 levées gagnées (min 0).'
                : 'Caster immediately loses the hand and forfeits 2 won tricks (floored at 0).'}
            </p>
          </div>
        </div>
      ),
    },
    {
      title: isFr ? 'Pot de Guerre & Lancer au Chapeau' : 'War Pot & The Hat Toss',
      subtitle: isFr ? 'Égalités, Départage & Tournoi 3 Matchs' : 'Tie Rules, Tie-Breaker & Tournament',
      icon: <Target className="w-6 h-6 text-amber-400" />,
      content: (
        <div className="space-y-3 text-xs text-amber-200/90 leading-relaxed">
          <div className="p-3 rounded-xl bg-black/55 border border-amber-800/50 space-y-1">
            <strong className="text-amber-300 font-cinzel block">
              {isFr ? 'Pot de Guerre (< 50% Chaos)' : 'War Pot (Below 50% Chaos)'}
            </strong>
            <p className="text-[11px]">
              {isFr
                ? 'En cas d’égalité : brûlez 1 carte face cachée et tirez 1 carte face visible pour doubles levées (+2). Si moins de 2 cartes restent, on passe directement au départage.'
                : 'Tied ranks burn 1 card face-down and draw 1 face-up for double tricks (+2). Fewer than 2 cards in the shoe skips straight to tie-breaker.'}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-black/55 border border-emerald-800/50 space-y-1">
            <strong className="text-emerald-300 font-cinzel block">
              {isFr ? 'Le Lancer au Chapeau (5 Cartes)' : 'The Hat Toss Tie-Breaker'}
            </strong>
            <p className="text-[11px]">
              {isFr
                ? 'Si les levées sont à égalité à la fin du sabot, visez et lancez 5 cartes dans le chapeau : les cartes réussies forment votre main de Poker gagnante !'
                : 'If tricks are tied when the deck empties, flick 5 cards into a top hat—sunken cards form your 5-card poker hand to decide the champion!'}
            </p>
          </div>
        </div>
      ),
    },
  ];

  const activeSteps = tutorialMode === 'original' ? originalSteps : steps;
  const activeStepIdx = tutorialMode === 'original' ? originalStep : currentStep;
  const safeStep = Math.min(activeStepIdx, activeSteps.length - 1);
  const setStepForMode = tutorialMode === 'original' ? setOriginalStep : setCurrentStep;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl my-4 bg-[#160f0b] border border-amber-800/80 rounded-2xl p-5 sm:p-6 shadow-2xl text-amber-100 flex flex-col justify-between max-h-[92vh] overflow-y-auto">
        {/* Mode Switch Tabs */}
        <div className="flex items-center justify-between gap-2 pb-3 mb-2 border-b border-amber-900/40">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/60 border border-amber-900/50">
            <button
              type="button"
              onClick={() => setTutorialMode('brakebills')}
              className={`px-3 py-1 rounded-lg text-[11px] font-cinzel font-bold transition-colors cursor-pointer ${
                tutorialMode === 'brakebills'
                  ? 'bg-amber-500 text-black'
                  : 'text-amber-300/75 hover:text-amber-100'
              }`}
            >
              {isFr ? 'Push Classique' : 'Brakebills Push'}
            </button>
            <button
              type="button"
              onClick={() => setTutorialMode('original')}
              className={`px-3 py-1 rounded-lg text-[11px] font-cinzel font-bold transition-colors cursor-pointer ${
                tutorialMode === 'original'
                  ? 'bg-cyan-500 text-black'
                  : 'text-cyan-200/75 hover:text-cyan-100'
              }`}
            >
              {isFr ? 'Mode Original' : 'Original Mode'}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-amber-400/60 hover:text-amber-200 text-sm font-bold p-1 cursor-pointer shrink-0"
            title={isFr ? 'Fermer le tutoriel' : 'Close tutorial'}
          >
            ✕
          </button>
        </div>

        {/* Header */}
        <div className="border-b border-amber-900/40 pb-3 mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-amber-950/80 border border-amber-700/60 shrink-0">
              {activeSteps[safeStep].icon}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-widest text-amber-400 font-cinzel font-semibold">
                {isFr
                  ? `Tutoriel · Étape ${safeStep + 1} sur ${activeSteps.length}`
                  : `Tutorial · Step ${safeStep + 1} of ${activeSteps.length}`}
              </div>
              <h2 className="text-base sm:text-lg font-cinzel font-bold text-amber-100 leading-tight truncate">
                {activeSteps[safeStep].title}
              </h2>
              <div className="text-[11px] text-amber-300/70 truncate">
                {activeSteps[safeStep].subtitle}
              </div>
            </div>
          </div>
        </div>

        {/* Step Content */}
        <div className="my-2 flex-1">{activeSteps[safeStep].content}</div>

        {/* Step Progress Indicators */}
        <div className="flex items-center justify-center gap-2 py-3 border-t border-amber-900/30 mt-3">
          {activeSteps.map((_, idx) => (
            <button
              key={`${tutorialMode}_dot_${idx}`}
              type="button"
              onClick={() => setStepForMode(idx)}
              aria-label={
                isFr
                  ? `Étape ${idx + 1} sur ${activeSteps.length}`
                  : `Step ${idx + 1} of ${activeSteps.length}`
              }
              className={`h-2 rounded-full transition-all cursor-pointer shrink-0 ${
                safeStep === idx
                  ? tutorialMode === 'original'
                    ? 'w-6 bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]'
                    : 'w-6 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                  : 'w-2 bg-amber-500/40 hover:bg-amber-400/75'
              }`}
              title={isFr ? `Aller à l’étape ${idx + 1}` : `Go to step ${idx + 1}`}
            />
          ))}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {safeStep > 0 ? (
            <button
              type="button"
              onClick={() => setStepForMode((prev) => Math.max(0, prev - 1))}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-amber-900/60 bg-black/40 text-amber-300 hover:text-amber-100 text-xs font-cinzel font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isFr ? 'Précédent' : 'Previous'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-transparent text-amber-400/70 hover:text-amber-300 text-xs font-cinzel cursor-pointer whitespace-nowrap"
            >
              {isFr ? 'Passer' : 'Skip'}
            </button>
          )}

          {safeStep < activeSteps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStepForMode((prev) => Math.min(activeSteps.length - 1, prev + 1))}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-cinzel font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-md shadow-amber-500/20 whitespace-nowrap"
            >
              <span>{isFr ? 'Suivant' : 'Next'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onStartDuel) onStartDuel();
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black text-xs font-cinzel font-black uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-amber-500/30 whitespace-nowrap"
            >
              <span>{isFr ? 'Commencer le Duel !' : 'Begin Duel!'}</span>
              <CheckCircle2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
