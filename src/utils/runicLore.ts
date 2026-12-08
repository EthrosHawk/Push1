import { Card, MagicDiscipline } from '../types/game';

export interface LoreSnippetEntry {
  id: string;
  numeral: string;
  titleEn: string;
  titleFr: string;
  teaserEn: string;
  teaserFr: string;
  bodyEn: string;
  bodyFr: string;
}

export interface CardRunicLoreProfile {
  cardTitleEn: string;
  cardTitleFr: string;
  archetypeEn: string;
  archetypeFr: string;
  latinMotto: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  glowRgb: string;
  artCaptionEn: string;
  artCaptionFr: string;
  epigraphEn: string;
  epigraphFr: string;
  snippets: LoreSnippetEntry[];
}

const DISCIPLINE_PALETTES: Record<
  MagicDiscipline,
  { primary: string; secondary: string; accent: string; glowRgb: string }
> = {
  physical: {
    primary: '#f59e0b',
    secondary: '#9a3412',
    accent: '#fef3c7',
    glowRgb: '245, 158, 11',
  },
  knowledge: {
    primary: '#60a5fa',
    secondary: '#1e3a8a',
    accent: '#dbeafe',
    glowRgb: '96, 165, 250',
  },
  illusion: {
    primary: '#c084fc',
    secondary: '#4c1d95',
    accent: '#f3e8ff',
    glowRgb: '192, 132, 252',
  },
  enchantment: {
    primary: '#f472b6',
    secondary: '#831843',
    accent: '#fce7f3',
    glowRgb: '244, 114, 182',
  },
  natural: {
    primary: '#34d399',
    secondary: '#064e3b',
    accent: '#d1fae5',
    glowRgb: '52, 211, 153',
  },
};

function getStandardCardTitles(discipline: MagicDiscipline, value: number): {
  en: string;
  fr: string;
  latin: string;
} {
  const tier = value <= 3 ? 0 : value <= 7 ? 1 : 2;
  switch (discipline) {
    case 'physical':
      return [
        { en: 'Force Anchor', fr: 'Ancre de Force', latin: 'PONDERA ET MOTUS' },
        { en: 'Kinetic Crucible', fr: 'Creuset Cinétique', latin: 'VIS INERTIAE' },
        { en: 'Titan’s Monolith', fr: 'Monolithe du Titan', latin: 'GRAVITAS AETERNA' },
      ][tier];
    case 'knowledge':
      return [
        { en: 'Syllabic Rune', fr: 'Rune Syllabique', latin: 'VERITAS NUMERIS' },
        { en: 'Arithmantic Astrolabe', fr: 'Astrolabe Arithmantique', latin: 'ORDO CAELESTIS' },
        { en: 'Grand Axiom Codex', fr: 'Codex du Grand Axiome', latin: 'SCIENTIA INFINITA' },
      ][tier];
    case 'illusion':
      return [
        { en: 'Flicker Mirage', fr: 'Mirage Vacillant', latin: 'SPECULUM UMBRAE' },
        { en: 'Phantom Refraction', fr: 'Réfraction Spectrale', latin: 'LUX FALLAX' },
        { en: 'Sovereign Veil', fr: 'Voile Souverain', latin: 'SOMNIUM VERUM' },
      ][tier];
    case 'enchantment':
      return [
        { en: 'Siren Cadence', fr: 'Cadence de Sirène', latin: 'CORDIS SUSURRUS' },
        { en: 'Aurelia Binding', fr: 'Lien d’Aurélia', latin: 'VOLUNTAS AUREA' },
        { en: 'Sovereign Chalice', fr: 'Calice Souverain', latin: 'DESIDERIUM REGIS' },
      ][tier];
    case 'natural':
    default:
      return [
        { en: 'Root Tendril', fr: 'Vrille des Racines', latin: 'RADIX MUNDI' },
        { en: 'Thorn Canopy', fr: 'Canopée d’Épines', latin: 'FLORA FILLORIA' },
        { en: 'Primal Wellspring', fr: 'Source Primordiale', latin: 'VITA PERPETUA' },
      ][tier];
  }
}

const DISCIPLINE_LORE_BODIES: Record<
  MagicDiscipline,
  {
    archetypeEn: string;
    archetypeFr: string;
    epigraphEn: string;
    epigraphFr: string;
    canonEn: string;
    canonFr: string;
    provenanceEn: string;
    provenanceFr: string;
    duelEn: string;
    duelFr: string;
  }
> = {
  physical: {
    archetypeEn: 'Physical Discipline Plate',
    archetypeFr: 'Planche de Magie Physique',
    epigraphEn: '“Weight is only a memory that stubborn stone refuses to forget.”',
    epigraphFr: '« Le poids n’est qu’un souvenir que la pierre obstinée refuse d’oublier. »',
    canonEn:
      'Illuminated in the Brakebills South Cottage workshops, Physical plates chart the tension between mass, heat, and telekinetic torsion. Brass calipers and basalt shards hover along calibrated harmonic lines.',
    canonFr:
      'Enluminée dans les ateliers du Cottage Sud de Brakebills, cette planche trace la tension entre masse, chaleur et torsion télékinétique, où le basalte et le laiton s’équilibrent en lévitation.',
    provenanceEn:
      'Inked with powdered magnetite mixed into linseed soot, this plate hums softly whenever ambient chamber pressure fluctuates during high-stakes Welters or Push duels.',
    provenanceFr:
      'Encrée à la magnétite broyée et à la suie de lin, la carte vibre imperceptiblement dès que la pression magique de la chambre fluctue.',
    duelEn:
      'Physical ranks anchor your sum with steady arithmetic predictability—ideal ballast before attempting risky Phase 2 transmutations.',
    duelFr:
      'Les rangs Physiques ancrent votre main avec une arithmétique fiable avant toute transmutation risquée en Phase 2.',
  },
  knowledge: {
    archetypeEn: 'Knowledge Discipline Plate',
    archetypeFr: 'Planche de Magie de la Connaissance',
    epigraphEn: '“Every hidden hand leaves a shadow in the equations of the room.”',
    epigraphFr: '« Chaque main cachée projette son ombre dans les équations de la salle. »',
    canonEn:
      'Drafted from the restricted Brakebills Library annexes, Knowledge plates render orbital geometry, cipher wheels, and three-dimensional wards etched in cerulean silverpoint.',
    canonFr:
      'Tirée des annexes secrètes de la Bibliothèque de Brakebills, cette planche déploie géométrie orbitale, roues chiffrées et sceaux gravés à la pointe d’argent céruléenne.',
    provenanceEn:
      'Senior scholars annotate these plates in invisible lunar ink between rounds to record subtle shifts in the chamber target threshold.',
    provenanceFr:
      'Les érudits annotent ces planches à l’encre lunaire entre deux manches pour consigner les moindres dérives du seuil cible.',
    duelEn:
      'Knowledge cards shine alongside Insight probes—read the gap between your hand total and the Target Balance before your rival commits.',
    duelFr:
      'Les cartes de Connaissance excellent avec Pénétration d’Esprit pour calculer l’écart exact au Seuil Cible.',
  },
  illusion: {
    archetypeEn: 'Illusion Discipline Plate',
    archetypeFr: 'Planche de Magie de l’Illusion',
    epigraphEn: '“The mirror does not lie; it merely chooses which twin to reveal.”',
    epigraphFr: '« Le miroir ne ment jamais ; il choisit simplement quel reflet montrer. »',
    canonEn:
      'Illusion plates are gilded with mercury-glass varnish so candlelight fractures into amethyst doubles, masking true card weight behind drifting smoke and silvered silhouettes.',
    canonFr:
      'Vernies au tain de mercure, les planches d’Illusion brisent la lueur des bougies en reflets d’améthyste et doubles spectraux.',
    provenanceEn:
      'Legend holds that early Illusionists concealed whole duplicate decks inside the silvered margins of these plates during midnight Push matches.',
    provenanceFr:
      'La légende raconte que d’anciens illusionnistes dissimulaient des jeux entiers dans les marges argentées lors des duels de minuit.',
    duelEn:
      'Illusion embodies deception and Phase 2 manipulation—shifting perception when an opponent believes they already hold the winning distance.',
    duelFr:
      'L’Illusion incarne l’art de la manipulation en Phase 2, renversant l’équilibre lorsque l’adversaire se croit hors d’atteinte.',
  },
  enchantment: {
    archetypeEn: 'Enchantment Discipline Plate',
    archetypeFr: 'Planche de Magie de l’Enchantement',
    epigraphEn: '“No ward holds against a spell whispered into the caster’s own pulse.”',
    epigraphFr: '« Nulle protection ne résiste à un charme murmuré au rythme du cœur. »',
    canonEn:
      'Bound in rose-gold leaf and crushed cochineal pigment, Enchantment plates portray interlocking vows, harmonic chalices, and sympathetic threads linking duelist to table.',
    canonFr:
      'Rehaussée d’or rose et de carmin, la planche d’Enchantement figure des anneaux entrelacés, des calices harmoniques et les fils sympathiques du duel.',
    provenanceEn:
      'Used in Brakebills conservatory trials to measure emotional resonance; the rings subtly warm beneath the fingertips of a determined caster.',
    provenanceFr:
      'Employée lors des épreuves du conservatoire pour mesurer la résonance émotionnelle, la dorure tiédit sous les doigts du lanceur.',
    duelEn:
      'Enchantment governs will and wagered focus—pair bold magic wagers with calculated transmutations when Arcane Fatigue threatens your roll.',
    duelFr:
      'L’Enchantement gouverne la volonté et les mises de magie : idéal pour faire fléchir les seuils de difficulté les plus coriaces.',
  },
  natural: {
    archetypeEn: 'Natural Discipline Plate',
    archetypeFr: 'Planche de Magie Naturelle',
    epigraphEn: '“Where Fillory’s roots drink moonlight, even iron wards bloom.”',
    epigraphFr: '« Là où les racines de Fillory boivent la lune, même les sceaux de fer fleurissent. »',
    canonEn:
      'Pressed with fern ash and verdigris emerald glaze, Natural plates preserve living botanical spirals drawn from the ancient groves bordering the Wellspring.',
    canonFr:
      'Pressée à la cendre de fougère et au vert-de-gris d’émeraude, cette planche renferme les spirales sylvestres des bosquets entourant la Source.',
    provenanceEn:
      'During solstice tides, dew traces occasionally condense along the gilded veins of this card, mirroring the chamber’s ambient vitality.',
    provenanceFr:
      'Aux marées de solstice, une fine rosée perle parfois le long des nervures dorées, reflet direct de la magie ambiante.',
    duelEn:
      'Natural cards anchor chamber harmony—especially potent alongside Wellspring Surge and Fillorian Solstice events.',
    duelFr:
      'Les cartes Naturelles s’accordent aux flux de la chambre, décuplées par la Crue de la Source et le Solstice de Fillory.',
  },
};

export function getCardRunicLore(card: Card): CardRunicLoreProfile {
  const palette = DISCIPLINE_PALETTES[card.discipline] || DISCIPLINE_PALETTES.knowledge;

  // 1. Surged Rules of Poker anomaly
  if (card.isSurgedPokerRule) {
    return {
      cardTitleEn: 'The Rules of Poker',
      cardTitleFr: 'Les Règles du Poker',
      archetypeEn: 'Chaos Corruption Anomaly',
      archetypeFr: 'Anomalie de Corruption Chaotique',
      latinMotto: 'LEX PROFANA FRANGIT MAGIAM',
      primaryHex: '#ef4444',
      secondaryHex: '#450a0a',
      accentHex: '#fecaca',
      glowRgb: '239, 68, 68',
      artCaptionEn: 'Mundane probability tears straight through the gilded Brakebills weave (-5 Penalty).',
      artCaptionFr: 'La probabilité profane déchire la trame arcanique de Brakebills (Malus -5).',
      epigraphEn: '“Never bring Las Vegas arithmetic into an enchanted chamber.”',
      epigraphFr: '« N’introduisez jamais l’arithmétique profane dans une chambre enchantée. »',
      snippets: [
        {
          id: 'chaos_origin',
          numeral: 'I',
          titleEn: 'Origin of the Fracture',
          titleFr: 'Origine de la Fracture',
          teaserEn: 'Hover to read how volatile surges corrupt arcane cards',
          teaserFr: 'Survolez pour lire comment le déferlement corrompt la carte',
          bodyEn:
            'When a violent mana surge cracks the deck’s protective glyphs, sterile mundane card logic rushes into the vacuum, replacing luminous value with a corrosive -5 drag.',
          bodyFr:
            'Lorsqu’un déferlement brutal brise les glyphes du paquet, la logique stérile des jeux profanes envahit le vide et impose une traînée de -5.',
        },
        {
          id: 'chaos_sym',
          numeral: 'II',
          titleEn: 'Shattered Suits',
          titleFr: 'Couleurs Brisées',
          teaserEn: 'Hover to examine the crimson lightning markings',
          teaserFr: 'Survolez pour examiner les éclairs écarlates',
          bodyEn:
            'Scorched spade and diamond emblems fracture across blackened parchment—a stark warning recorded in Dean Fogg’s disciplinary ledgers.',
          bodyFr:
            'Piques et carreaux calcinés se fissurent sur un parchemin noirci, avertissement consigné dans les registres du Doyen Fogg.',
        },
        {
          id: 'chaos_tactic',
          numeral: 'III',
          titleEn: 'Containment Strategy',
          titleFr: 'Stratégie de Confinement',
          teaserEn: 'Hover to review tactical recovery notes',
          teaserFr: 'Survolez pour consulter les notes tactiques',
          bodyEn:
            'Cannot be tuned directly like ordinary cards; compensate with high-rank draws or force your rival’s hand via Blink in Unleashed mode.',
          bodyFr:
            'Impossible à transmuter directement : compensez par de fortes pioches ou forcez un renouvellement par Clignement.',
        },
      ],
    };
  }

  // 2. Special Jokers (White Lady, Questing Beast, Beast's Void, Ember & Umber's Scale)
  if (card.isJoker) {
    if (card.jokerVariant === 'questing_beast') {
      return {
        cardTitleEn: 'The Questing Beast',
        cardTitleFr: 'La Bête de Quête',
        archetypeEn: 'Sovereign Win Joker · Fillory Mythic',
        archetypeFr: 'Joker Victoire Souveraine · Mythe de Fillory',
        latinMotto: 'VENATIO REGUM IMMORTALIS',
        primaryHex: '#fbbf24',
        secondaryHex: '#4c1d24',
        accentHex: '#fef08a',
        glowRgb: '251, 191, 36',
        artCaptionEn: 'Crowned chimera of the outer woods granting instant victory and +75 XP boon.',
        artCaptionFr: 'Chimère couronnée octroyant une victoire instantanée et un don de +75 XP.',
        epigraphEn: '“Only those who never cease seeking ever cross her golden spoor.”',
        epigraphFr: '« Seuls ceux qui ne cessent de chercher croisent un jour sa trace dorée. »',
        snippets: [
          {
            id: 'qb_myth',
            numeral: 'I',
            titleEn: 'Fillorian Legend',
            titleFr: 'Légende Fillorienne',
            teaserEn: 'Hover to unveil the Fillorian bestiary entry',
            teaserFr: 'Survolez pour révéler l’entrée du bestiaire',
            bodyEn:
              'Unlike ordinary forest spirits, the Questing Beast answers to royal ambition alone, leaving burning hoofprints that bypass the chamber’s normal threshold.',
            bodyFr:
              'Contrairement aux esprits ordinaires, la Bête de Quête répond à l’ambition souveraine et contourne le seuil normal de la chambre.',
          },
          {
            id: 'qb_seal',
            numeral: 'II',
            titleEn: 'Solar & Crimson Gilding',
            titleFr: 'Dorure Solaire & Pourpre',
            teaserEn: 'Hover to inspect the astral portal symbolism',
            teaserFr: 'Survolez pour explorer la symbolique du portail',
            bodyEn:
              'Framed within an arch of hammered Fillorian crown-gold, her constellations align in triads signifying an uncontested sovereign claim.',
            bodyFr:
              'Sertie dans une arche d’or royal de Fillory, sa constellation en triade consacre une victoire sans partage.',
          },
          {
            id: 'qb_duel',
            numeral: 'III',
            titleEn: 'Resolution Supremacy',
            titleFr: 'Suprématie à la Révélation',
            teaserEn: 'Hover for duel resolution rules',
            teaserFr: 'Survolez pour les règles de résolution',
            bodyEn:
              'At Runic Revelation, holding the Questing Beast overrides standard distance math for an immediate round victory unless your rival also reveals a Win Joker.',
            bodyFr:
              'À la Révélation Runique, détenir la Bête de Quête supplante la distance au seuil pour une victoire immédiate.',
          },
        ],
      };
    }

    if (card.jokerType === 'W') {
      return {
        cardTitleEn: 'The White Lady',
        cardTitleFr: 'La Dame Blanche',
        archetypeEn: 'Sovereign Win Joker · Grant of Wishes',
        archetypeFr: 'Joker Victoire Souveraine · Grâce de Fillory',
        latinMotto: 'CERVA ALBA DONUM VERUM',
        primaryHex: '#34d399',
        secondaryHex: '#132a1f',
        accentHex: '#fef3c7',
        glowRgb: '52, 211, 153',
        artCaptionEn: 'Sacred white stag beneath twin moons—grants an automatic round victory upon reveal.',
        artCaptionFr: 'Cerf blanc sacré sous les lunes jumelles — victoire de manche immédiate.',
        epigraphEn: '“Ask not for power; ask that the forest remember your name.”',
        epigraphFr: '« Ne demandez pas le pouvoir ; demandez que la forêt se souvienne de votre nom. »',
        snippets: [
          {
            id: 'wl_canon',
            numeral: 'I',
            titleEn: 'Voice of the Deep Woods',
            titleFr: 'Voix des Bois Profonds',
            teaserEn: 'Hover to read the Whispering Woods chronicle',
            teaserFr: 'Survolez pour lire la chronique des Bois Murmurants',
            bodyEn:
              'Captured only by magicians of singular fortune, the White Lady blesses the bearer with a single sovereign wish—here manifested as absolute victory in the round.',
            bodyFr:
              'Approchée par les seuls magiciens bénis par le destin, la Dame Blanche accorde une grâce absolue dès la révélation des cartes.',
          },
          {
            id: 'wl_art',
            numeral: 'II',
            titleEn: 'Twin Lunar Halo',
            titleFr: 'Halo des Deux Lunes',
            teaserEn: 'Hover to study the antler crown & aurora glaze',
            teaserFr: 'Survolez pour étudier la couronne et l’aurore',
            bodyEn:
              'Painted with crushed pearl dust over emerald malachite, her antlers branch into seven living constellations reflecting the Wellspring.',
            bodyFr:
              'Peinte à la poudre de perle sur malachite, sa ramure déploie sept constellations reflétant la Source.',
          },
          {
            id: 'wl_duel',
            numeral: 'III',
            titleEn: 'Silent Sanctuary',
            titleFr: 'Sanctuaire Silencieux',
            teaserEn: 'Hover for strategic protection notes',
            teaserFr: 'Survolez pour les notes de protection',
            bodyEn:
              'Shielded from ordinary value transmutation—protect your hand from Blink swaps and carry her untouched into Phase 3.',
            bodyFr:
              'Protégée des transmutations ordinaires : préservez-la jusqu’à la Phase 3 ou redoutez seulement un Clignement.',
          },
        ],
      };
    }

    if (card.jokerType === 'S') {
      return {
        cardTitleEn: 'Ember & Umber’s Scale',
        cardTitleFr: 'La Balance d’Ember & Umber',
        archetypeEn: 'Divine Cosmic Joker · Counterbalance (+8)',
        archetypeFr: 'Joker Divin Cosmique · Contrepoids (+8)',
        latinMotto: 'ORDINE ET CHAO AEQUILIBRIUM',
        primaryHex: '#fbbf24',
        secondaryHex: '#18181b',
        accentHex: '#fde68a',
        glowRgb: '251, 191, 36',
        artCaptionEn: 'Dual godly pans balancing light and shadow—nullifies any Beast’s Void Loss Joker in hand.',
        artCaptionFr: 'Plateaux divins équilibrant lumière et ombre — annule tout Joker de Perte en main.',
        epigraphEn: '“Two rams quarrel over Fillory’s crown; the scale remembers both.”',
        epigraphFr: '« Deux dieux se disputent Fillory ; la balance les contient tous deux. »',
        snippets: [
          {
            id: 'eu_canon',
            numeral: 'I',
            titleEn: 'Twin Patron Deities',
            titleFr: 'Les Dieux Béliers Jumeaux',
            teaserEn: 'Hover to reveal the Fillorian theology note',
            teaserFr: 'Survolez pour révéler la note théologique',
            bodyEn:
              'Forged where Ember’s order collides with Umber’s entropy, this rare artifact turns self-inflicted doom into poised equilibrium.',
            bodyFr:
              'Forgée là où l’ordre d’Ember heurte l’entropie d’Umber, cette relique transforme la perte certaine en équilibre parfait.',
          },
          {
            id: 'eu_symbol',
            numeral: 'II',
            titleEn: 'Alabaster & Obsidian Pans',
            titleFr: 'Plateaux d’Albâtre & d’Obsidienne',
            teaserEn: 'Hover to examine the celestial fulcrum',
            teaserFr: 'Survolez pour observer le fléau céleste',
            bodyEn:
              'One pan holds sunlit chalk, the other volcanic glass; when the Beast’s Moth lands beside them, the dark pan absorbs its curse.',
            bodyFr:
              'L’un des plateaux porte la craie solaire, l’autre le verre volcanique qui absorbe la malédiction du Papillon.',
          },
          {
            id: 'eu_duel',
            numeral: 'III',
            titleEn: 'Nullification Synergy',
            titleFr: 'Synergie d’Annulation',
            teaserEn: 'Hover for exact scoring & immunity rules',
            teaserFr: 'Survolez pour les règles d’immunité',
            bodyEn:
              'Contributes +8 to your hand total and completely neutralizes any Loss Joker (L) you hold without spending 150+ magic on an exorcism roll.',
            bodyFr:
              'Ajoute +8 à votre total et neutralise intégralement tout Joker de Perte (L) sans nécessiter d’exorcisme.',
          },
        ],
      };
    }

    // Loss Joker ('L' - The Beast's Void)
    return {
      cardTitleEn: 'The Beast’s Void',
      cardTitleFr: 'Le Vide de la Bête',
      archetypeEn: 'Cursed Loss Joker · Moth Swarm (0)',
      archetypeFr: 'Joker Maudit de Perte · Essaim de Papillons (0)',
      latinMotto: 'SEX DIGITI IN TENEBRIS',
      primaryHex: '#a855f7',
      secondaryHex: '#1e092b',
      accentHex: '#e9d5ff',
      glowRgb: '168, 85, 247',
      artCaptionEn: 'Spectral moths circling an eclipsed chamber—causes instant round defeat unless exorcised.',
      artCaptionFr: 'Papillons spectraux en éclipse — défaite immédiate à moins d’être exorcisés.',
      epigraphEn: '“Count the fingers behind the branch before you answer his knock.”',
      epigraphFr: '« Comptez les doigts derrière les branches avant de lui ouvrir. »',
      snippets: [
        {
          id: 'void_canon',
          numeral: 'I',
          titleEn: 'The Clock Barrens',
          titleFr: 'Les Terres de l’Horloge',
          teaserEn: 'Hover to read the Brakebills threat dossier',
          teaserFr: 'Survolez pour lire le dossier de menace',
          bodyEn:
            'Spawned from the Chatwin rift, a single Void Moth unravels careful hand calibration, dragging whoever retains it at revelation into immediate defeat.',
          bodyFr:
            'Né de la faille de Chatwin, le Papillon du Vide ruine toute calibration et condamne son détenteur à la défaite immédiate.',
        },
        {
          id: 'void_visual',
          numeral: 'II',
          titleEn: 'Six-Fingered Seal Fracture',
          titleFr: 'Brisure à Six Sceaux',
          teaserEn: 'Hover to inspect the violet moth iconography',
          teaserFr: 'Survolez pour observer l’iconographie violette',
          bodyEn:
            'Iridescent nocturnal wings orbit a fractured obsidian ring etched with six concentric ticks—warning of imminent ward collapse.',
          bodyFr:
            'Des ailes nocturnes tournoient autour d’un anneau d’obsidienne gravé de six marques concentriques.',
        },
        {
          id: 'void_duel',
          numeral: 'III',
          titleEn: 'Exorcism & Reversal',
          titleFr: 'Exorcisme & Renversement',
          teaserEn: 'Hover for DC 18 exorcism & Natural 20 rules',
          teaserFr: 'Survolez pour les règles d’exorcisme DD 18',
          bodyEn:
            'Attempt a DC 18 Exorcism (wager ambient magic to lower the DC), shield it with Ember & Umber’s Scale, or pray for a Natural 20 to hurl it into your rival’s hand.',
          bodyFr:
            'Tentez un exorcisme DD 18 (réduit par vos mises de magie), annulez-le avec la Balance divine, ou obtenez un 20 naturel.',
        },
      ],
    };
  }

  // 3. Arcane Event Cards
  if (card.isEvent) {
    const titleEn = card.eventTitle || 'Arcane Event';
    const titleFr = card.eventTitleFr || titleEn;
    const summaryEn = card.eventSummary || 'Chamber Flux';
    const summaryFr = card.eventSummaryFr || summaryEn;

    const eventFlavor: Record<
      string,
      { motto: string; epEn: string; epFr: string; canonEn: string; canonFr: string }
    > = {
      wellspring_surge: {
        motto: 'FONS VITAE INUNDAT',
        epEn: '“Open the sluice-gates of Fillory and let golden current flood the slate.”',
        epFr: '« Ouvrez les écluses de Fillory et laissez le courant doré inonder la table. »',
        canonEn:
          'When the hidden sluices beneath Castle Whitespire open, raw ambient power wells upward (+300 Magic), reviving exhausted spells and pairing cleanly into Luminous Flood or Tidal Albedo.',
        canonFr:
          'Lorsque les écluses sous Château Blanc-Pic s’ouvrent, une énergie brute (+300 Magie) ravive les sortilèges épuisés.',
      },
      hollow_drain: {
        motto: 'VORAGO VACUI ABSORBET',
        epEn: '“Silence drinks the sparks before they ever reach the air.”',
        epFr: '« Le silence boit les étincelles avant même qu’elles n’effleurent l’air. »',
        canonEn:
          'A sudden localized pocket of Neitherlands stillness siphons chamber reserves (-250 Magic), pressuring foes toward sudden revelation—or fueling an Entropic Reversal combo.',
        canonFr:
          'Une poche de calme du Néant aspire les réserves de la chambre (-250 Magie), précipitant la révélation finale.',
      },
      astral_convergence: {
        motto: 'STELLAE ALTIUS ASCENDUNT',
        epEn: '“Raise the celestial meridian and force rivals to climb.”',
        epFr: '« Élevez le méridien céleste et forcez vos rivaux à grimper. »',
        canonEn:
          'Three outer constellations snap into alignment above the table, lifting the Target Balance (+4) to favor bold, high-sum hands.',
        canonFr:
          'Trois constellations s’alignent au-dessus de la table, élevant le Seuil Cible (+4) au profit des mains élevées.',
      },
      temporal_contraction: {
        motto: 'HOROLOGIUM RETRAHITUR',
        epEn: '“Turn the brass key backward until excess turns into peril.”',
        epFr: '« Tournez la clé de laiton à rebours jusqu’à ce que l’excès devienne péril. »',
        canonEn:
          'Jane Chatwin’s pocket watch ticks against the grain, compressing the Target Balance (-4) and punishing overstuffed opponent hands.',
        canonFr:
          'La montre de Jane Chatwin bat à contretemps, comprimant le Seuil Cible (-4) pour piéger les mains trop lourdes.',
      },
      ward_breach: {
        motto: 'SIGILLUM FRACTUM EST',
        epEn: '“Crack the perimeter stone and harvest the shockwave.”',
        epFr: '« Fissurez la pierre du périmètre et récoltez l’onde de choc. »',
        canonEn:
          'A hairline fracture in the Brakebills outer ward drains 200 ambient magic while spiking the Target Balance (+3), rewarding decisive gambits.',
        canonFr:
          'Une fissure dans les sceaux extérieurs draine 200 de magie et hausse le Seuil Cible (+3).',
      },
      fillorian_solstice: {
        motto: 'SOL DUPLICATUS LUCET',
        epEn: '“Under twin suns, winter frost melts into golden equilibrium.”',
        epFr: '« Sous les soleils jumeaux, le givre fond en équilibre doré. »',
        canonEn:
          'Solstice warmth floods the clearing (+250 Magic) while gently tempering the Target Balance (-3)—a cornerstone half of the Luminous Flood Spell Chain.',
        canonFr:
          'La chaleur du solstice inonde la clairière (+250 Magie) tout en abaissant le Seuil Cible (-3).',
      },
    };

    const ef = eventFlavor[card.eventKey || 'wellspring_surge'] || eventFlavor.wellspring_surge;

    return {
      cardTitleEn: titleEn,
      cardTitleFr: titleFr,
      archetypeEn: `Arcane Event Card · ${summaryEn}`,
      archetypeFr: `Carte Événement · ${summaryFr}`,
      latinMotto: ef.motto,
      primaryHex: '#22d3ee',
      secondaryHex: '#0f172a',
      accentHex: '#fde68a',
      glowRgb: '34, 211, 238',
      artCaptionEn: `${summaryEn} · Contributes 0 to hand total and dissolves into arcane ash when invoked.`,
      artCaptionFr: `${summaryFr} · Vaut 0 en main et se consume en cendres arcaniques une fois invoquée.`,
      epigraphEn: ef.epEn,
      epigraphFr: ef.epFr,
      snippets: [
        {
          id: 'evt_canon',
          numeral: 'I',
          titleEn: 'Chamber Phenomenon',
          titleFr: 'Phénomène de Chambre',
          teaserEn: 'Hover to read the event resonance chronicle',
          teaserFr: 'Survolez pour lire la chronique de l’événement',
          bodyEn: ef.canonEn,
          bodyFr: ef.canonFr,
        },
        {
          id: 'evt_echo',
          numeral: 'II',
          titleEn: 'Draw Surge vs. 50% Echo',
          titleFr: 'Pioche vs Écho à 50 %',
          teaserEn: 'Hover to review Event casting mechanics',
          teaserFr: 'Survolez pour consulter les mécaniques d’invocation',
          bodyEn:
            'Drawing an Event triggers its initial ripple automatically; invoking it later from hand during Manipulation unleashes a 50% Echo charge and weaves it into the Spell Chain.',
          bodyFr:
            'La pioche déclenche l’effet initial ; l’invoquer ensuite depuis votre main libère un Écho à 50 % et alimente la Chaîne de Sorts.',
        },
        {
          id: 'evt_chain',
          numeral: 'III',
          titleEn: 'Spell Chain Catalyst',
          titleFr: 'Catalyseur de Chaîne',
          teaserEn: 'Hover to inspect Spell Chain combo potential',
          teaserFr: 'Survolez pour voir le potentiel de Chaîne de Sorts',
          bodyEn:
            'Hold paired Event cards until Manipulation to chain combos such as Luminous Flood, Time-Tide Alignment, Entropic Reversal, or Tidal Albedo.',
          bodyFr:
            'Associez deux Événements complémentaires pour activer Déluge Lumineux, Alignement Chrono-Astral, Inversion Entropique ou Albédo.',
        },
      ],
    };
  }

  // 4. Standard & Transmuted Discipline Cards (Values 1-10)
  const titles = getStandardCardTitles(card.discipline, card.value);
  const discLore = DISCIPLINE_LORE_BODIES[card.discipline] || DISCIPLINE_LORE_BODIES.knowledge;

  return {
    cardTitleEn: `${titles.en} · Rank ${card.value}`,
    cardTitleFr: `${titles.fr} · Rang ${card.value}`,
    archetypeEn: discLore.archetypeEn,
    archetypeFr: discLore.archetypeFr,
    latinMotto: titles.latin,
    primaryHex: palette.primary,
    secondaryHex: palette.secondary,
    accentHex: palette.accent,
    glowRgb: palette.glowRgb,
    artCaptionEn: card.isTransmuted
      ? `Alchemically transmuted from Rank ${card.originalValue ?? '?'} to Rank ${card.value} (${titles.en}).`
      : `High-resolution ${titles.en} plate attuned to Rank ${card.value} resonance.`,
    artCaptionFr: card.isTransmuted
      ? `Transmutée alchimiquement du Rang ${card.originalValue ?? '?'} au Rang ${card.value} (${titles.fr}).`
      : `Planche haute résolution ${titles.fr} accordée au Rang ${card.value}.`,
    epigraphEn: discLore.epigraphEn,
    epigraphFr: discLore.epigraphFr,
    snippets: [
      {
        id: 'disc_canon',
        numeral: 'I',
        titleEn: 'Discipline Canon & Symbology',
        titleFr: 'Canon de la Discipline & Symbolisme',
        teaserEn: 'Hover to read archival canon & iconography',
        teaserFr: 'Survolez pour lire le canon et l’iconographie',
        bodyEn: discLore.canonEn,
        bodyFr: discLore.canonFr,
      },
      {
        id: 'disc_prov',
        numeral: 'II',
        titleEn: 'Illuminated Provenance',
        titleFr: 'Provenance de l’Enluminure',
        teaserEn: 'Hover to uncover studio inks & chamber notes',
        teaserFr: 'Survolez pour découvrir encres et notes d’archive',
        bodyEn: discLore.provenanceEn,
        bodyFr: discLore.provenanceFr,
      },
      {
        id: 'disc_duel',
        numeral: 'III',
        titleEn: card.isTransmuted ? 'Transmutation Imprint' : 'Duel & Calibration Lore',
        titleFr: card.isTransmuted ? 'Empreinte de Transmutation' : 'Tactique & Calibration',
        teaserEn: 'Hover to unveil duel strategy & rank significance',
        teaserFr: 'Survolez pour révéler la stratégie de duel',
        bodyEn: card.isTransmuted
          ? `${discLore.duelEn} This plate bears fresh golden scar-lines from an active spell transmutation (Original Rank ${card.originalValue ?? '?'} → Rank ${card.value}).`
          : discLore.duelEn,
        bodyFr: card.isTransmuted
          ? `${discLore.duelFr} Cette carte porte encore les cicatrices dorées d’une transmutation récente (Rang ${card.originalValue ?? '?'} → Rang ${card.value}).`
          : discLore.duelFr,
      },
    ],
  };
}
