import { AIDifficulty, Avatar } from '../types/game';

export const BRAKEBILLS_AVATARS: Avatar[] = [
  {
    id: 'quentin_scholar',
    name: 'Quentin Coldwater',
    title: 'Physical Discipline Scholar',
    titleFr: 'Érudit de Discipline Physique',
    avatarUrl: '/src/assets/images/avatar_quentin_scholar_1794994287764.jpg',
    themeColor: '#f59e0b',
    disciplineTag: 'Physical · Minor Mending',
    disciplineTagFr: 'Physique · Réparation Mineure',
    abilityName: 'Mend & Stabilize',
    abilityNameFr: 'Réparer & Stabiliser',
    abilityDescription:
      'Precision Physical-discipline focus grants a steady analytical read over deck pacing, anchoring volatile hands before an arcane chamber surge.',
    abilityDescriptionFr:
      'Une concentration rigoureuse en discipline physique affine la lecture du paquet et stabilise les mains instables avant une surcharge.',
    quote: '“Magic isn’t a fairy tale—it’s math with teeth.”',
    quoteFr: '« La magie n’est pas un conte de fées — c’est des mathématiques avec des dents. »',
  },
  {
    id: 'alice_phosphor',
    name: 'Alice Quinn',
    title: 'Phosphoromancer Prodigy',
    titleFr: 'Prodige Phosphoromancienne',
    avatarUrl: '/src/assets/images/avatar_alice_phosphor_1794994288299.jpg',
    themeColor: '#38bdf8',
    disciplineTag: 'Phosphoromancy · Light Bending',
    disciplineTagFr: 'Phosphoromancie · Torsion Lumineuse',
    abilityName: 'Refractive Insight',
    abilityNameFr: 'Clairvoyance Réfractive',
    abilityDescription:
      'Weaves blinding phosphor filaments to pierce illusion wards, sharpen arcane reads on hidden opponent cards, and harness high ambient wells.',
    abilityDescriptionFr:
      'Tisse des filaments phosphoriques pour percer les voiles d’illusion, affiner la lecture arcanique et canaliser les puits d’énergie élevés.',
    quote: '“Every photon obeys once you threaten its geometry.”',
    quoteFr: '« Chaque photon obéit dès qu’on menace sa géométrie. »',
  },
  {
    id: 'kady_hedge',
    name: 'Kady Orloff-Diaz',
    title: 'Hedge Battle-Mage',
    titleFr: 'Sorcière de Combat Marginale',
    avatarUrl: '/src/assets/images/avatar_kady_hedge_1794994289682.jpg',
    themeColor: '#f43f5e',
    disciplineTag: 'Battle Magic · Hedge Wards',
    disciplineTagFr: 'Magie de Combat · Runes Marginales',
    abilityName: 'Siphoned Kinetic Strike',
    abilityNameFr: 'Frappe Cinétique Siphonnée',
    abilityDescription:
      'Draws raw, unfiltered momentum from dwindling ambient pools—turning daring bluff stands and ruthless transmutations into relentless pressure.',
    abilityDescriptionFr:
      'Puise un élan brut dans les réserves ambiantes affaiblies, transformant les bluffs audacieux et transmutations en pression implacable.',
    quote: '“Safe magic never kept anybody alive.”',
    quoteFr: '« La magie prudente n’a jamais sauvé personne. »',
  },
  {
    id: 'eliot_king',
    name: 'Eliot Waugh',
    title: 'High King of Fillory',
    titleFr: 'Grand Roi de Fillory',
    avatarUrl: '/src/assets/images/avatar_eliot_king_1794994289162.jpg',
    themeColor: '#10b981',
    disciplineTag: 'High King · Sovereign Poise',
    disciplineTagFr: 'Grand Roi · Aplomb Souverain',
    abilityName: 'Fillorian Gambit',
    abilityNameFr: 'Gambit de Fillory',
    abilityDescription:
      'Commands courtly misdirection and royal presence across the felt, masking true hand totals behind razor-sharp bluffs and regal composure.',
    abilityDescriptionFr:
      'Manie la dissimulation royale et une prestance souveraine sur le tapis, masquant vos totaux réels derrière des bluffs impeccables.',
    quote: '“If we must court disaster, let us at least dress for the occasion.”',
    quoteFr: '« Si nous devons frôler le désastre, faisons-le au moins avec panache. »',
  },
  {
    id: 'dean_fogg',
    name: 'Dean Henry Fogg',
    title: 'Warden of Time & Discipline',
    titleFr: 'Doyen du Temps & des Arts',
    avatarUrl: '/src/assets/images/dean_fogg_tv_1795275008066.jpg',
    themeColor: '#a855f7',
    disciplineTag: 'Time Loop · Arcane Warden',
    disciplineTagFr: 'Boucle Temporelle · Gardien Arcanique',
    abilityName: 'Temporal Vigil',
    abilityNameFr: 'Vigile Temporelle',
    abilityDescription:
      'Centuries of timeline memory anchor his table discipline—anticipating shifting Chamber thresholds and enduring rising Arcane Strain unscathed.',
    abilityDescriptionFr:
      'Des siècles de boucles temporelles ancrent sa maîtrise, anticipant les seuils changeants de la chambre face à la tension arcanique.',
    quote: '“Forty timelines taught me when to push—and when to walk away.”',
    quoteFr: '« Quarante chronologies m’ont appris quand pousser — et quand s’arrêter. »',
  },
  {
    id: 'margo_queen',
    name: 'Margo Hanson',
    title: 'High King of Fillory',
    titleFr: 'Grand Roi de Fillory',
    avatarUrl: '/src/assets/images/avatar_margo_queen_1795275007024.jpg',
    themeColor: '#e11d48',
    disciplineTag: 'Command · Sovereign Ice & Flame',
    disciplineTagFr: 'Commandement · Glace & Flamme Souveraines',
    abilityName: 'Bitch-Slap Decree',
    abilityNameFr: 'Décret Impérial',
    abilityDescription:
      'Rules the table with unshakeable royal ferocity—turning aggressive transmutation wagers and fearless high-value pushes into sheer intimidation.',
    abilityDescriptionFr:
      'Règne sur la table avec une férocité royale inébranlable, transformant chaque pari offensif et poussée audacieuse en pure intimidation.',
    quote: '“Ovary up. We’re taking the crown and the pot.”',
    quoteFr: '« Redressez-vous. On prend la couronne et la mise. »',
  },
  {
    id: 'julia_shade',
    name: 'Julia Wicker',
    title: 'Goddess-Touched Hedge Mage',
    titleFr: 'Sorcière Indépendante Éveillée',
    avatarUrl: '/src/assets/images/avatar_julia_shade_1795275008377.jpg',
    themeColor: '#a78bfa',
    disciplineTag: 'Meta-Weaving · Celestial Spark',
    disciplineTagFr: 'Méta-Tissage · Étincelle Céleste',
    abilityName: 'Hedge Constellation',
    abilityNameFr: 'Constellation Marginale',
    abilityDescription:
      'Reads hidden mathematical symmetries outside Academy doctrine—threading intricate runic chains and precise card shifts under crushing pressure.',
    abilityDescriptionFr:
      'Déchiffre des symétries occultes hors du cursus officiel, enchaînant des séquences runiques et ajustements précis sous pression.',
    quote: '“You don’t need a Brakebills key to rewrite the rules.”',
    quoteFr: '« Nul besoin d’une clé de Brakebills pour réécrire les règles. »',
  },
  {
    id: 'penny_traveler',
    name: 'Penny Adiyodi',
    title: 'Planar Psychic Traveler',
    titleFr: 'Voyageur Psychique Planaire',
    avatarUrl: '/src/assets/images/avatar_penny_traveler_1795275008516.jpg',
    themeColor: '#06b6d4',
    disciplineTag: 'Traveling · Astral Rift',
    disciplineTagFr: 'Voyage Planaire · Faille Astrale',
    abilityName: 'Neitherlands Blink',
    abilityNameFr: 'Saut des Terres du Milieu',
    abilityDescription:
      'Rips dimensional shortcuts between hands and discards—striking fast with psychic perception to expose hidden totals before rivals react.',
    abilityDescriptionFr:
      'Ouvre des raccourcis dimensionnels entre mains et défausses, frappant vite par télépathie avant toute riposte adverse.',
    quote: '“I’m already three timelines ahead of your bluff.”',
    quoteFr: '« J’ai déjà trois chronologies d’avance sur ton bluff. »',
  },
  {
    id: 'josh_hearth',
    name: 'Josh Hoberman',
    title: 'Culinary Botanist & Lycanthrope',
    titleFr: 'Botaniste Culinaire & Lycanthrope',
    avatarUrl: '/src/assets/images/avatar_josh_hearth_1795275008508.jpg',
    themeColor: '#84cc16',
    disciplineTag: 'Natural · Alchemy Infusions',
    disciplineTagFr: 'Naturelle · Infusions Alchimiques',
    abilityName: 'Solstice Feast',
    abilityNameFr: 'Festin du Solstice',
    abilityDescription:
      'Brews restorative botanical elixirs right at the felt—stabilizing draining ambient wells and nurturing steady mid-range card combinations.',
    abilityDescriptionFr:
      'Prépare des élixirs botaniques régénérants en plein duel, stabilisant les puits ambiants épuisés et nourrissant vos combinaisons.',
    quote: '“First rule of surviving Fillory: never duel on an empty stomach.”',
    quoteFr: '« Première règle pour survivre à Fillory : ne jamais dueller le ventre vide. »',
  },
  {
    id: 'mayakovski_south',
    name: 'Professor Mayakovsky',
    title: 'Brakebills South Taskmaster',
    titleFr: 'Maître de Brakebills Sud',
    avatarUrl: '/src/assets/images/avatar_mayakovski_south_1795275009424.jpg',
    themeColor: '#60a5fa',
    disciplineTag: 'Antarctic Craft · Pure Circumstances',
    disciplineTagFr: 'Art Polaire · Circonstances Pures',
    abilityName: 'Wordless Crux',
    abilityNameFr: 'Sceau Sans Paroles',
    abilityDescription:
      'Strips away flashy academy crutches for brutal Antarctic discipline—forging cold, relentless calculations through blizzards and surging strain.',
    abilityDescriptionFr:
      'Balaye les artifices inutiles pour une discipline polaire implacable, calculant froidement au cœur du blizzard et des surcharges.',
    quote: '“Speak less. Watch the circumstances. Cast until your hands freeze.”',
    quoteFr: '« Parlez moins. Observez les circonstances. Lancez jusqu’au gel. »',
  },
  {
    id: 'zelda_librarian',
    name: 'Librarian Zelda Schiff',
    title: 'Head Librarian of the Order',
    titleFr: 'Bibliothécaire en Chef de l’Ordre',
    avatarUrl: '/src/assets/images/avatar_zelda_librarian_1795275008508.jpg',
    themeColor: '#94a3b8',
    disciplineTag: 'Knowledge · Book of Life Ledger',
    disciplineTagFr: 'Savoir · Registre du Livre de Vie',
    abilityName: 'Archival Precedent',
    abilityNameFr: 'Précédent d’Archive',
    abilityDescription:
      'Consults the silent stacks of the Neitherlands Order—tracking every discarded spell and balancing ambient flow with razor-sharp precision.',
    abilityDescriptionFr:
      'Consulte les rayonnages silencieux de l’Ordre des Terres du Milieu, traquant chaque carte écartée avec une précision chirurgicale.',
    quote: '“Every card you discard is already inked in our ledgers.”',
    quoteFr: '« Chaque carte que vous défaussez est déjà consignée dans nos registres. »',
  },
  {
    id: 'santa_claus',
    name: 'Santa Claus',
    title: 'Solstice Hearth Archmage',
    titleFr: 'Archimage du Foyer d’Hiver',
    avatarUrl: '/src/assets/images/avatar_santa_claus_1794999992417.jpg',
    themeColor: '#ef4444',
    disciplineTag: 'Solstice Hearth · Ancient Yuletide',
    disciplineTagFr: 'Foyer du Solstice · Magie Hivernale',
    abilityName: 'Hearthfire Ward',
    abilityNameFr: 'Égide du Foyer d’Hiver',
    abilityDescription:
      'Old-world solstice enchantment weaves steady warmth through frostbitten chambers, blessing winter duels with festive clarity and calm poise.',
    abilityDescriptionFr:
      'Un enchantement ancestral du solstice tisse une chaleur protectrice dans la tempête, bénissant les duels hivernaux d’une clarté sereine.',
    quote: '“Even the frostiest chamber yields to a spark of goodwill.”',
    quoteFr: '« Même la salle la plus glaciale cède devant une étincelle de bienveillance. »',
  },
];

const SELECTED_AVATAR_KEY = 'brakebills_selected_avatar_id';

export function getAvatarById(avatarId?: string): Avatar {
  if (!avatarId) return BRAKEBILLS_AVATARS[0];
  return BRAKEBILLS_AVATARS.find((a) => a.id === avatarId) || BRAKEBILLS_AVATARS[0];
}

export function getOpponentAvatarForDifficulty(difficulty?: AIDifficulty): Avatar {
  switch (difficulty) {
    case 'quentin':
      return getAvatarById('quentin_scholar');
    case 'alice':
      return getAvatarById('alice_phosphor');
    case 'kady':
      return getAvatarById('kady_hedge');
    case 'margo':
      return getAvatarById('margo_queen');
    case 'julia':
      return getAvatarById('julia_shade');
    case 'eliot':
      return getAvatarById('eliot_king');
    case 'penny':
      return getAvatarById('penny_traveler');
    case 'dean_fogg':
    case 'greek_gods':
    default:
      return getAvatarById('dean_fogg');
  }
}

export function getSecondaryLocalAvatarId(primaryAvatarId?: string): string {
  const other = BRAKEBILLS_AVATARS.find((a) => a.id !== primaryAvatarId);
  return other ? other.id : 'eliot_king';
}

export function loadSelectedAvatarId(): string {
  try {
    const saved = localStorage.getItem(SELECTED_AVATAR_KEY);
    if (saved && BRAKEBILLS_AVATARS.some((a) => a.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return BRAKEBILLS_AVATARS[0].id;
}

export function saveSelectedAvatarId(avatarId: string): void {
  try {
    localStorage.setItem(SELECTED_AVATAR_KEY, avatarId);
  } catch {
    // Ignore storage errors
  }
}
