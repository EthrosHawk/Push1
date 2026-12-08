import React, { useState } from 'react';
import { X, BookOpen, Sparkles, Flame, Shield, Eye, Scissors, Keyboard, Shuffle, Zap, Target } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { PushRuleset } from '../types/game';

interface RulesModalProps {
  onClose: () => void;
  initialTab?: PushRuleset;
}

export const RulesModal: React.FC<RulesModalProps> = ({ onClose, initialTab = 'brakebills' }) => {
  const { language, t } = useLanguage();
  const isFr = language === 'fr';
  const [activeTab, setActiveTab] = useState<PushRuleset>(initialTab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl my-6 bg-[#17100b] border border-amber-800/80 rounded-2xl p-6 shadow-2xl text-amber-100 flex flex-col gap-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-amber-400/60 hover:text-amber-200 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-900/40 pb-3 pr-7">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-cinzel font-bold text-amber-200">
                {t('rules.title')}
              </h2>
              <p className="text-xs text-amber-400/70">
                {t('rules.subtitle')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/60 border border-amber-900/50">
            <button
              type="button"
              onClick={() => setActiveTab('brakebills')}
              className={`px-3 py-1 rounded-lg text-[11px] font-cinzel font-bold transition-colors cursor-pointer ${
                activeTab === 'brakebills'
                  ? 'bg-amber-500 text-black'
                  : 'text-amber-300/75 hover:text-amber-100'
              }`}
            >
              {isFr ? 'Push Classique' : 'Brakebills Push'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('original')}
              className={`px-3 py-1 rounded-lg text-[11px] font-cinzel font-bold transition-colors cursor-pointer ${
                activeTab === 'original'
                  ? 'bg-cyan-500 text-black'
                  : 'text-cyan-200/75 hover:text-cyan-100'
              }`}
            >
              {isFr ? 'Mode Original' : 'Original Mode'}
            </button>
          </div>
        </div>

        <div className="space-y-4 text-xs leading-relaxed text-amber-100/90 parchment-scroll max-h-[70vh] overflow-y-auto pr-2">
          {activeTab === 'original' ? (
            <div className="space-y-3">
              {/* Original 01: Shared Mana & Honest Game */}
              <div className="p-3 bg-black/45 rounded-xl border border-cyan-800/50 space-y-1.5">
                <h3 className="font-cinzel font-bold text-cyan-300 text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-300" />
                  <span>
                    {isFr
                      ? '01. Sabot 52 Cartes, 20 Mana Partagés & Jeu Honnête'
                      : '01. 52-Card Shoe, Shared 20-Mana Pool & Honest Game'}
                  </span>
                </h3>
                <p className="text-amber-100/85">
                  {isFr
                    ? 'Paquet standard de 52 cartes (du 2 à l’As) distribué depuis un sabot central (26 mains). Les deux joueurs commencent à 0 levée et puisent dans une réserve commune de 20 Mana. Dès que le Mana atteint 0, tous les sorts sont verrouillés pour un Jeu Honnête jusqu’à la fin.'
                    : 'Standard 52-card deck (2 low to Ace high) dealt from a central shoe (26 hands total). Both duelists start at 0 Tricks and draw from a single shared 20-Mana pool. When Mana hits 0, all spell buttons lock with an "Ambient Magic Depleted — Honest Game" banner.'}
                </p>
              </div>

              {/* Original 02: 4 Spells & Priority Order */}
              <div className="p-3 bg-black/45 rounded-xl border border-amber-800/50 space-y-2">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm flex items-center gap-1.5">
                  <Shuffle className="w-4 h-4 text-amber-400" />
                  <span>
                    {isFr
                      ? '02. Les 4 Sorts de Probabilité & Ordre de Priorité'
                      : '02. The 4 Probability Spells & Resolution Priority'}
                  </span>
                </h3>
                <div className="text-[11px] font-cinzel font-bold text-sky-300 bg-sky-950/35 border border-sky-800/50 rounded-lg px-2.5 py-1.5">
                  {isFr
                    ? 'Priorité stricte : 1. Verrou Probabiliste → 2. Échange de Nuée → 3. Impulsion'
                    : 'Resolution Order: 1. Probability Lock → 2. Cloud Swap → 3. Nudge'}
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <li className="p-2 rounded-lg bg-black/50 border border-emerald-800/45">
                    <strong className="text-emerald-300 block">
                      {isFr ? 'Impulsion (Nudge · 2 Mana)' : 'Nudge (2 Mana)'}
                    </strong>
                    {isFr
                      ? 'Décale votre carte de +2 (max As) OU celle adverse de -2 (min 2).'
                      : 'Shift your card +2 ranks (cap Ace) OR opponent’s -2 (floor 2).'}
                  </li>
                  <li className="p-2 rounded-lg bg-black/50 border border-amber-700/45">
                    <strong className="text-amber-300 block">
                      {isFr ? 'Échange de Nuée (3 Mana)' : 'Cloud Swap (3 Mana)'}
                    </strong>
                    {isFr
                      ? 'Prévisualisez les 2 prochaines cartes du sabot et assignez secrètement qui reçoit laquelle.'
                      : 'Preview next 2 shoe cards and secretly assign which goes to you vs opponent.'}
                  </li>
                  <li className="p-2 rounded-lg bg-black/50 border border-sky-700/45">
                    <strong className="text-sky-300 block">
                      {isFr ? 'Verrou Probabiliste (4 Mana)' : 'Probability Lock (4 Mana)'}
                    </strong>
                    {isFr
                      ? 'Annule tous les sorts de probabilité adverses sur cette main.'
                      : 'Cancels all opponent probability spells on this hand so cards resolve naturally.'}
                  </li>
                  <li className="p-2 rounded-lg bg-black/50 border border-purple-700/45">
                    <strong className="text-purple-300 block">
                      {isFr ? 'Brûler la Salle (5+ Mana)' : 'Burn the Room (5+ Mana)'}
                    </strong>
                    {isFr
                      ? 'Dépense tout le Mana restant (min 5) pour forcer la victoire et vider la salle.'
                      : 'Spend all remaining Mana (min 5) to force-win the hand and enforce an Honest Game.'}
                  </li>
                </ul>
              </div>

              {/* Original 03: Chaos Thresholds */}
              <div className="p-3 bg-black/45 rounded-xl border border-purple-800/50 space-y-1.5">
                <h3 className="font-cinzel font-bold text-purple-300 text-sm flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-purple-400" />
                  <span>
                    {isFr
                      ? '03. Jauge de Chaos (+15% par sort lancé)'
                      : '03. Chaos / Improbability Gauge (+15% per spell)'}
                  </span>
                </h3>
                <ul className="space-y-1 text-[11px] text-amber-200/85">
                  <li>
                    <strong className="text-amber-300">50%+ · {isFr ? 'Déferlement Poker' : 'Poker Hand Surge'}:</strong>{' '}
                    {isFr
                      ? 'Toute égalité distribue 5 cartes chacun ; la meilleure main de Poker gagne 5 levées.'
                      : 'Tied ranks deal 5 cards each; highest 5-card poker hand wins all 5 tricks.'}
                  </li>
                  <li>
                    <strong className="text-cyan-300">80%+ · {isFr ? 'Rupture de Réalité' : 'Reality Snap'}:</strong>{' '}
                    {isFr
                      ? 'Les rangs s’inversent sur la main (le 2 bat l’As).'
                      : 'Card ranks invert for the hand — 2 beats Ace.'}
                  </li>
                  <li>
                    <strong className="text-rose-300">100% · {isFr ? 'Retour de Chaos' : 'Backlash'}:</strong>{' '}
                    {isFr
                      ? 'Le lanceur perd immédiatement la main et concède 2 levées gagnées (min 0).'
                      : 'Caster immediately loses the hand and forfeits 2 won tricks (floored at 0).'}
                  </li>
                </ul>
              </div>

              {/* Original 04: War Pot, Hat Toss & Tournament */}
              <div className="p-3 bg-black/45 rounded-xl border border-amber-800/50 space-y-1.5">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-amber-400" />
                  <span>
                    {isFr
                      ? '04. Pot de Guerre, Lancer au Chapeau & Tournoi'
                      : '04. War Pot, The Hat Toss Tie-Breaker & Tournament'}
                  </span>
                </h3>
                <p className="text-[11px] text-amber-200/85">
                  {isFr
                    ? 'Sous 50% Chaos, une égalité ouvre un Pot de Guerre (1 carte brûlée face cachée, 1 tirée face visible pour doubles levées ; ignoré si < 2 cartes restent). Si les levées sont à égalité à la fin du sabot, le mini-jeu du Lancer au Chapeau départage en formant une main de Poker à 5 cartes. Activez le Tournoi dans la configuration pour défier 3 adversaires consécutifs.'
                    : 'Below 50% Chaos, ties enter a War Pot (burn 1 face-down, draw 1 face-up for double tricks; skipped if < 2 cards left). If tricks are tied when the deck empties, launch The Hat Toss 5-card flick mini-game where sunken cards form your poker hand. Enable Tournament Mode in Setup to win 3 consecutive matches!'}
                </p>
              </div>
            </div>
          ) : language === 'fr' ? (
            <>
              {/* Section 1 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <span>01. L’Objectif &amp; Le Seuil de la Chambre</span>
                </h3>
                <p>
                  Le Push est un duel magique en 2 manches gagnantes (au meilleur des 3 manches). À chaque manche, une réserve de magie ambiante (Max 1000) sature la pièce. Les magiciens calibrent leurs cartes selon un système en base-10 (valeurs de 1 à 10 réparties en 5 disciplines : Physique, Connaissance, Illusion, Enchantement et Naturel). Le magicien dont le total de main s’approche le plus du seuil de la chambre sans briser la stabilité remporte la manche et la mise.
                </p>
              </div>

              {/* Section 2 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Scissors className="w-4 h-4 text-amber-400" />
                  <span>02. Phase 1 : Pioche &amp; Coupe du Paquet</span>
                </h3>
                <p>
                  Les magiciens reçoivent leur main de base. À votre tour, vous pouvez choisir de <strong>Piocher Classiquement</strong> du paquet ou de <strong>Couper le Paquet</strong> pour saisir la carte de coupe et altérer l’alignement ambiant.
                </p>
              </div>

              {/* Section 3 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>03. Phase 2 : Deux Tours de Transmutation Magique</span>
                </h3>
                <p className="mb-2">
                  Après la phase de pioche, les duellistes s’affrontent sur <strong>deux tours stratégiques</strong> en puisant dans la magie ambiante :
                </p>
                <ul className="list-disc pl-4 space-y-1 text-amber-200/80">
                  <li>
                    <strong>Altération des Cartes Adverses :</strong> Vous pouvez canaliser 150 magie ambiante de base pour cibler une carte adverse (ou personnelle) et forcer la mutation de sa valeur pour briser son étalonnage.
                  </li>
                  <li>
                    <strong>Degré de Difficulté (DD) Caché :</strong> La résistance arcanique est cachée au lanceur. Le DD de base est de <strong>DD 10</strong> pour les mutations mineures (&le; 3 de différence) et <strong>DD 15</strong> pour les mutations majeures (&ge; 4). Les duellistes lancent un D-20 atmosphérique !
                  </li>
                  <li>
                    <strong>Mise de Magie Ambiante (Réduction du DD) :</strong> Vous pouvez investir de la magie au-delà des 150 de base. <strong>Chaque tranche de 50 magie investie réduit le DD caché de 1</strong> (ex. +500 magie réduit le DD de 10 !).
                  </li>
                  <li>
                    <strong>Non-Régénération de l’Ambiance :</strong> La magie ambiante <strong>ne se régénère pas entre les tours</strong>. Chaque sort puise dans la réserve commune finie.
                  </li>
                  <li>
                    <strong>Tarissement Immédiat :</strong> S’il ne reste <strong>plus de magie ambiante (0 / 1000)</strong>, la manche s’achève sur-le-champ et les cartes sont révélées !
                  </li>
                  <li>
                    <strong>Éclipse Spatiale · Blink (500 Magie, Déchaîné Uniquement) :</strong> En mode <em>Brakebills Déchaîné</em>, dépensez <strong>500 magie ambiante</strong> pour forcer l’adversaire à défausser toute sa main et repiocher le même nombre de cartes.
                  </li>
                  <li>
                    <strong>Murmures Runiques (50 Magie) :</strong> Sortilège discret permettant d’observer secrètement la carte située tout au fond du paquet afin d’anticiper le long terme.
                  </li>
                  <li>
                    <strong>Chaîne de Sorts (Événements) :</strong> Jouer deux cartes Événement complémentaires depuis votre main (ou en chaîne) durant une même phase de Manipulation libère un combo synergique (ex. <em>+150 Magie Bonus</em>, <em>−3 DD</em>, ou <strong>Gain Magique ×2</strong>).
                  </li>
                </ul>
              </div>

              {/* Section 4 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-sky-400" />
                  <span>04. Pénétration d’Esprit (Insight)</span>
                </h3>
                <p>
                  Les cartes et totaux adverses sont masqués par défaut. Utiliser la <strong>Pénétration d’Esprit</strong> coûte <strong>150 magie ambiante</strong> pour déchirer le voile mental et observer le total exact et les cartes de votre rival.
                </p>
              </div>

              {/* Section 5 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>05. Jauge Qualitative &amp; Sens de Résonance</span>
                </h3>
                <p className="mb-1.5">
                  La valeur chiffrée exacte est voilée. La jauge communique par paliers atmosphériques :
                </p>
                <ul className="list-disc pl-4 space-y-1 text-amber-200/80">
                  <li><strong>Forte (60% à 100%) :</strong> Courant abondant, propice aux transmutations majeures.</li>
                  <li><strong>Stable (40% à 59%) :</strong> Résonance équilibrée.</li>
                  <li><strong>Faible (1% à 39%) :</strong> Déplétion critique, risque de rupture !</li>
                  <li>
                    <strong>Sonder la Résonance (100 Magie, 1 fois par match) :</strong> Tentez un test de divination <strong>DD 6</strong>. En cas d’échec, l’intuition affiche <strong>50%</strong>. En cas de succès, la valeur exacte est dévoilée. <strong>Sur un 20 Naturel</strong>, vous déverrouillez la Vision Parfaite continue jusqu’à la fin du duel !
                  </li>
                </ul>
              </div>

              {/* Section 6 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span>06. Exorciser le Joker Chaotique (DD 18 &amp; 20 Naturel)</span>
                </h3>
                <p className="mb-1.5">
                  <strong>La Dame Blanche (Victoire Instantanée) :</strong> Tirer ou obtenir ce Joker sacré vous garantit automatiquement la victoire de la manche lors de la Résolution Runique ! Quant aux anomalies chaotiques comme <em>Le Papillon de la Bête (Défaite Automatique)</em>, elles peuvent être expulsées :
                </p>
                <ul className="list-disc pl-4 space-y-1 text-amber-200/80">
                  <li>
                    <strong>Rite de Bannissement (DD 18) :</strong> Vous pouvez miser jusqu’à 300 magie pour abaisser le DD (jusqu’à DD 12). Compte comme une tentative de transmutation.
                  </li>
                  <li>
                    <strong>Conséquence d'Échec :</strong> En cas d'échec, le tour du joueur prend fin immédiatement.
                  </li>
                  <li>
                    <strong>20 Naturel · Choix du Chaos ou de la Dame Blanche :</strong> Obtenir un 20 Naturel vous permet soit de transférer le mauvais Joker sur l’adversaire, soit de le transmuter directement en <strong>La Dame Blanche (Victoire Instantanée)</strong> !
                  </li>
                </ul>
              </div>

              {/* Section 7 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>07. Rangs, XP, Arènes, Résonance &amp; Harmonie Arcane</span>
                </h3>
                <p>
                  Chaque duel rapporte de l&apos;<strong>XP de Match</strong> (selon la difficulté de l&apos;adversaire, de <em>Quentin</em> à <em>Kady</em>, <em>Alice</em> et le <em>Doyen Fogg</em>) pour gravir les 8 rangs de <strong>Sorcière Indépendante</strong> jusqu&apos;à <strong>Bibliothécaire</strong>. Déverrouillez de nouveaux <strong>dos de cartes</strong>, des <strong>arènes</strong> et des <strong>Jokers Spéciaux de Rang</strong>. Activez la <strong>Résonance de Chambre</strong> dans la configuration pour harmoniser aléatoirement la palette chromatique de l&apos;interface (<em>Violet Volatil</em>, <em>Braise Profonde</em>…) à l&apos;arène choisie, tandis que l&apos;<strong>Harmonie Arcane</strong> ajuste dynamiquement les pistes instrumentales de la musique ambiante selon le joueur qui mène aux manches gagnées.
                </p>
              </div>

              {/* Section 8 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-2 flex items-center gap-1.5">
                  <Keyboard className="w-4 h-4 text-amber-400" />
                  <span>08. Raccourcis Clavier de Vétéran</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] text-amber-200/85">
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">D</kbd> Piocher</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">C</kbd> Couper le Paquet</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">T</kbd> Transmuter</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">I</kbd> Pénétration d&apos;Esprit</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">W</kbd> Murmures Runiques (50)</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">E</kbd> Chaîne de Sorts</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">K</kbd> Blink (500 Magie)</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">S</kbd> Passer / Rester</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">B</kbd> Exorciser Joker</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">R</kbd> Sonder Résonance</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">G</kbd> Glossaire</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">L</kbd> Chronique</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">M</kbd> Musique</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">V</kbd> Effets Sonores</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">N</kbd> Manche Suivante</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">Esc</kbd> Fermer Fenêtre</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">F1</kbd> Émote · Curieux</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">F2</kbd> Émote · Dédaigneux</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">F3</kbd> Émote · Appréciatif</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">F4</kbd> Émote · Audacieux</div>
                </div>
                <p className="mt-2 text-[10px] text-amber-400/70">
                  Par sécurité, tous les raccourcis sont automatiquement désactivés lors de l&apos;écran de protection Passe &amp; Joue et lors de la saisie de texte.
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Section 1 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <span>01. The Objective &amp; The Threshold</span>
                </h3>
                <p>
                  Push is a best-of-3 round ambient duel. Each round, an ambient magic score (Max 1000) fills the room.
                  Magicians calibrate their cards using a base-10 system (values 1 through 10 across 5 magical disciplines:
                  Physical, Knowledge, Illusion, Enchantment, and Natural). The magician whose hand total is closest to the
                  room threshold without breaking stability claims the round and ante.
                </p>
              </div>

              {/* Section 2 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Scissors className="w-4 h-4 text-amber-400" />
                  <span>02. Phase 1: Draw &amp; Deck Cut</span>
                </h3>
                <p>
                  Magicians are dealt their base hand. On your turn, you may choose to <strong>Draw Standard</strong> from
                  the deck or <strong>Cut the Deck</strong> to seize the cut card and alter ambient alignment.
                </p>
              </div>

              {/* Section 3 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>03. Phase 2: Two Rounds of Opponent Card Transmutation</span>
                </h3>
                <p className="mb-2">
                  After drawing turns conclude, duelists enter <strong>two strategic rounds</strong> of using ambient magic to manipulate cards:
                </p>
                <ul className="list-disc pl-4 space-y-1 text-amber-200/80">
                  <li>
                    <strong>Altering Opponent Cards:</strong> You can channel a base of 150 ambient magic to target one of your opponent&apos;s cards (or your own) and force its value to change to disrupt their calibration.
                  </li>
                  <li>
                    <strong>Hidden Difficulty Class (DC):</strong> The arcane resistance DC is hidden from the caster. Base DC is <strong>DC 10</strong> for subtle shifts (value difference &le; 3) and <strong>DC 15</strong> for larger shifts (value difference &ge; 4). Duelists roll an atmospheric D-20 to determine success!
                  </li>
                  <li>
                    <strong>Ambient Magic Wagers (DC Reduction):</strong> You can increase your ambient magic investment beyond the 150 base. <strong>Every 50 additional ambient magic invested reduces the hidden DC by 1</strong> (e.g. +500 ambient magic reduces DC by 10!).
                  </li>
                  <li>
                    <strong>Non-Regenerating Ambience:</strong> Ambient magic <strong>does not regenerate between turns</strong>. Every transmutation and insight drains the finite shared pool.
                  </li>
                  <li>
                    <strong>Sudden Arcane Depletion:</strong> If there is <strong>no ambient magic remaining (0 / 1000)</strong>, the round ends immediately, and all cards are shown for the showdown!
                  </li>
                  <li>
                    <strong>Temporal Pivot · Blink (500 Magic, Unleashed Only):</strong> In <em>Brakebills Unleashed</em> chambers, spend <strong>500 ambient magic</strong> to force your opponent to discard and redraw their entire hand!
                  </li>
                  <li>
                    <strong>Runic Whispers (50 Magic):</strong> A low-cost scrying cantrip during Manipulation that secretly reveals the bottom-most card of the deck to aid long-term planning.
                  </li>
                  <li>
                    <strong>Spell Chain Combos (Events):</strong> Playing two specific Event cards during a single Manipulation Phase triggers a synergistic combo (e.g., <strong>Doubling the Next Magic Gain 2×</strong>, +150–300 Magic, Target Shift, or −3 Transmutation DC).
                  </li>
                </ul>
              </div>

              {/* Section 4 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-sky-400" />
                  <span>04. The Strategic Insight Feature</span>
                </h3>
                <p>
                  Opponent cards and arcane scores are shielded from view by default. Using <strong>Insight</strong> costs <strong>150 ambient magic</strong> to pierce your opponent&apos;s mental shroud and reveal their exact hand score and card layout. This vital intelligence enables you to calculate whether to pass or attempt a high-stakes DC transmutation on their cards!
                </p>
              </div>

              {/* Section 5 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>05. Qualitative Ambient Gauge &amp; Sense Divination</span>
                </h3>
                <p className="mb-1.5">
                  Exact numerical room magic is veiled from standard perception. The gauge communicates through qualitative atmospheric tiers:
                </p>
                <ul className="list-disc pl-4 space-y-1 text-amber-200/80">
                  <li><strong>Strong (60% to 100%):</strong> Abundant atmospheric flow; safe for heavy transmutations.</li>
                  <li><strong>Fine (40% to 59%):</strong> Balanced room resonance.</li>
                  <li><strong>Weak (1% to 39%):</strong> Critical dissipation; volatile surge hazard!</li>
                  <li>
                    <strong>Sense Room Resonance (100 Magic, Once per Game):</strong> Attempt a <strong>DC 6</strong> divination check. If failed, intuition reports <strong>50%</strong>. If successful, you learn the exact remaining magic. <strong>If you roll a Natural 20</strong>, you gain permanent Attuned Sight, revealing exact gauge figures until the end of the game!
                  </li>
                </ul>
              </div>

              {/* Section 6 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span>06. Exorcise Chaotic Jokers (DC 18 &amp; Nat 20 Transfer)</span>
                </h3>
                <p className="mb-1.5">
                  <strong>The White Lady (Guaranteed Instant Win):</strong> Drawing or ascending to this Fillory stag Joker guarantees an instant round victory upon Runic Resolution! Chaotic anomalies such as <em>The Beast&apos;s Moth (Auto-Loss)</em> can be expelled from your hand:
                </p>
                <ul className="list-disc pl-4 space-y-1 text-amber-200/80">
                  <li>
                    <strong>Banishment Rite (DC 18 Base):</strong> Spend up to 300 magic to lower DC down to 12. Counts as transmutation attempt.
                  </li>
                  <li>
                    <strong>Turn-Ending Consequence:</strong> If the exorcism fails, your turn ends immediately.
                  </li>
                  <li>
                    <strong>Natural 20 · Redirection or White Lady Ascension:</strong> Rolling a Natural 20 lets you choose either to transfer the bad Joker onto your opponent or transmute it into <strong>The White Lady (Instant Win Joker)</strong>!
                  </li>
                </ul>
              </div>

              {/* Section 7 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>07. Ranks, Match XP, Room Resonance &amp; Arcane Harmony</span>
                </h3>
                <p>
                  Every match awards <strong>Progression XP</strong> scaled to opponent difficulty (from <em>Quentin</em> through <em>Kady Orloff-Diaz</em>, <em>Alice Quinn</em>, and <em>Dean Fogg</em>), advancing your title from <strong>Hedge Witch</strong> all the way to <strong>Librarian</strong>. Unlock 10 prestige <strong>Deck Skins</strong>, custom <strong>Arenas</strong>, and <strong>Special Rank Jokers</strong>. Toggle <strong>Room Resonance</strong> in Game Setup to randomly attune the UI chrome to a color palette matching your arena (such as <em>Volatile Violet</em> or <em>Deep Ember</em>), while <strong>Arcane Harmony</strong> shifts ambient music instrument volumes dynamically toward whichever duelist leads in rounds won.
                </p>
              </div>

              {/* Section 8 */}
              <div className="p-3 bg-black/40 rounded-xl border border-amber-900/30">
                <h3 className="font-cinzel font-bold text-amber-300 text-sm mb-2 flex items-center gap-1.5">
                  <Keyboard className="w-4 h-4 text-amber-400" />
                  <span>08. Veteran Keyboard Shortcuts</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] text-amber-200/85">
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">D</kbd> Draw Card</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">C</kbd> Cut Deck</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">T</kbd> Transmute Card</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">I</kbd> Insight Score</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">W</kbd> Runic Whispers (50)</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">E</kbd> Spell Chain (Events)</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">K</kbd> Blink (500 Magic)</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">S</kbd> Stand / Pass</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">B</kbd> Banish Joker</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">R</kbd> Sense Resonance</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">G</kbd> Runic Glossary</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">L</kbd> Chronicle Log</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">M</kbd> Toggle Music</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">V</kbd> Toggle SFX</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">N</kbd> Next Round</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">Esc</kbd> Close Modal</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">F1</kbd> Emote · Curious</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">F2</kbd> Emote · Dismissive</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">F3</kbd> Emote · Appreciative</div>
                  <div><kbd className="px-1.5 py-0.5 rounded bg-black/60 border border-amber-700/50 font-mono text-amber-300 mr-1">F4</kbd> Emote · Bold</div>
                </div>
                <p className="mt-2 text-[10px] text-amber-400/70">
                  For privacy, all keyboard shortcuts are automatically disabled while the Pass &amp; Play shielding screen is active or when typing in a text field.
                </p>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-black font-cinzel font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
        >
          {language === 'fr' ? 'Retourner à la Table' : 'Return to Card Table'}
        </button>
      </div>
    </div>
  );
};
