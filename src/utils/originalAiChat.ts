import { AIDifficulty } from '../types/game';

export type OriginalAiChatTrigger =
  | 'match_start'
  | 'ai_win_trick'
  | 'player_win_trick'
  | 'ai_cast_spell'
  | 'player_cast_spell'
  | 'war_pot'
  | 'poker_surge'
  | 'chaos_backlash'
  | 'burn_room'
  | 'reality_snap'
  | 'honest_game'
  | 'sleight_spotted'
  | 'sleight_ai_palmed'
  | 'hat_toss'
  | 'emote_received'
  | 'match_victory_ai'
  | 'match_victory_player';

export interface OriginalAiChatEvent {
  id: string;
  difficulty: AIDifficulty;
  trigger: OriginalAiChatTrigger;
  text: string;
  toneTag: string;
  accentHex: string;
  durationMs: number;
  timestamp: number;
}

interface BilingualLines {
  en: string[];
  fr: string[];
}

export interface OriginalAiPersonalityProfile {
  difficulty: AIDifficulty;
  /** Base probability [0..1] of speaking on a standard event */
  baseFrequency: number;
  /** Minimum cooldown in ms between non-forced chat bubbles */
  minCooldownMs: number;
  /** How long the chat bubble stays visible before fading out */
  durationMs: number;
  accentHex: string;
  toneTagEn: string;
  toneTagFr: string;
  /** Multipliers per trigger so each character chimes in on moments they care about most */
  triggerWeights: Partial<Record<OriginalAiChatTrigger, number>>;
  lines: Record<OriginalAiChatTrigger, BilingualLines>;
}

export const ORIGINAL_AI_PERSONALITIES: Record<AIDifficulty, OriginalAiPersonalityProfile> = {
  quentin: {
    difficulty: 'quentin',
    baseFrequency: 0.78,
    minCooldownMs: 3600,
    durationMs: 4600,
    accentHex: '#f59e0b',
    toneTagEn: 'Earnest · Overthinking',
    toneTagFr: 'Sincère · Anxieux',
    triggerWeights: {
      match_start: 1.25,
      player_cast_spell: 1.15,
      war_pot: 1.2,
      poker_surge: 1.25,
      reality_snap: 1.3,
      emote_received: 1.15,
    },
    lines: {
      match_start: {
        en: [
          'Okay, classic 52-card rules—just like Fillory parlor nights. Don’t mess up the math, Q.',
          'Wait, shared ambient mana? I’ve actually read the Brakebills primer on this!',
        ],
        fr: [
          'D’accord, jeu classique de 52 cartes — comme dans les salons de Fillory. Ne rate pas le calcul.',
          'Attends, magie ambiante partagée ? J’ai lu tout le manuel de Brakebills là-dessus !',
        ],
      },
      ai_win_trick: {
        en: [
          'Oh! That actually worked! Sorry—I mean, nice hand though.',
          'Yes! Minor Mending isn’t flashy, but card counting pays off.',
          'Wait, I really took that trick? I should stop second-guessing myself.',
        ],
        fr: [
          'Oh ! Ça a vraiment marché ! Pardon — enfin, jolie main quand même.',
          'Oui ! La réparation mineure n’est pas spectaculaire, mais le calcul paie.',
          'Attends, j’ai vraiment pris ce pli ? Je devrais moins douter de moi.',
        ],
      },
      player_win_trick: {
        en: [
          'Ugh, I knew I should’ve nudged it one pip higher...',
          'Okay, fair play—my probability math completely missed that draw.',
          'Of course you pulled the higher rank. Classic me.',
        ],
        fr: [
          'Argh, je savais que j’aurais dû pousser d’un cran de plus...',
          'Bien joué — mes probabilités ont totalement raté cette pioche.',
          'Évidemment tu tires le rang supérieur. Tout moi, ça.',
        ],
      },
      ai_cast_spell: {
        en: [
          'Just a tiny tweak to the odds—please don’t spike the Chaos gauge...',
          'I read about this weave in Book Four. Here goes nothing!',
        ],
        fr: [
          'Juste une petite retouche sur les chances — par pitié, pas de pic de Chaos...',
          'J’ai lu ce tissage dans le Tome Quatre. Allons-y !',
        ],
      },
      player_cast_spell: {
        en: [
          'Whoa—careful! You’re draining the room’s magic way faster than I planned!',
          'Hey! Did you just rewrite my odds mid-deal?',
        ],
        fr: [
          'Ouh là — doucement ! Tu vides la magie de la salle bien trop vite !',
          'Hé ! Tu viens de réécrire mes chances en plein pli ?',
        ],
      },
      war_pot: {
        en: [
          'A tie! Burn one face-down—this is straight out of a Fillorian tavern wager!',
          'Double tricks on the line? My palms are literally sweating.',
        ],
        fr: [
          'Égalité ! Une carte brûlée — on se croirait dans une taverne de Fillory !',
          'Double pli en jeu ? J’ai littéralement les mains moites.',
        ],
      },
      poker_surge: {
        en: [
          'Five-card Poker Surge?! Magic is glitching into mundane rules again!',
          'Okay, breathe—flush beats straight, full house beats flush... right?!',
        ],
        fr: [
          'Déferlement Poker à cinq cartes ?! La magie déraille encore vers les règles profanes !',
          'Respire — la couleur bat la quinte, le full bat la couleur... c’est bien ça ?!',
        ],
      },
      chaos_backlash: {
        en: [
          'Whoa! Too much Chaos—the whole table just snapped back!',
          'I KNEW pushing past ninety percent was a terrible idea!',
        ],
        fr: [
          'Ouh là ! Trop de Chaos — toute la table vient de craquer !',
          'Je SAVAIS que dépasser les quatre-vingt-dix pour cent était une mauvaise idée !',
        ],
      },
      burn_room: {
        en: [
          'Wait—you burned the entire room’s magic?! Now we’re stuck playing completely honest!',
          'All the embers just went dark... okay, pure cards from here on out!',
        ],
        fr: [
          'Attends — toute la magie de la salle vient de brûler ?! Place au jeu honnête !',
          'Toutes les braises s’éteignent... d’accord, uniquement les cartes désormais !',
        ],
      },
      reality_snap: {
        en: [
          'Everything flipped upside-down—a Two beats an Ace now?! Keep track, Quentin!',
          'Reality Snap! Low cards rule the felt—this is pure Fillory madness.',
        ],
        fr: [
          'Tout s’inverse — un Deux bat un As maintenant ?! Concentre-toi, Quentin !',
          'Rupture de Réalité ! Les petites cartes dominent — c’est de la folie pure.',
        ],
      },
      honest_game: {
        en: [
          'Ambient mana’s tapped out. Just honest hands—and no palming cards, okay?',
          'Well, the well’s dry. Good thing I actually practice card tricks...',
        ],
        fr: [
          'Plus de mana ambiant. Juste des mains honnêtes — et pas d’escamotage, d’accord ?',
          'Le puits est à sec. Heureusement que j’ai travaillé mes tours de cartes...',
        ],
      },
      sleight_spotted: {
        en: [
          'Hey! I saw your sleeve move—I’ve done close-up magic since I was twelve!',
          'Nice try, palming a card against a former stage magician?!',
        ],
        fr: [
          'Hé ! J’ai vu ta manche bouger — je fais de la prestidigitation depuis mes douze ans !',
          'Bien essayé, escamoter une carte face à un ancien illusionniste ?!',
        ],
      },
      sleight_ai_palmed: {
        en: [
          'Okay, I feel slightly guilty... but those childhood sleight drills finally paid off.',
          'Pure manual dexterity—no mana needed!',
        ],
        fr: [
          'Bon, je culpabilise un peu... mais mes vieux exercices d’escamotage paient enfin.',
          'Pure dextérité manuelle — pas besoin de mana !',
        ],
      },
      hat_toss: {
        en: [
          'Dead even?! Hat Toss tie-breaker—just like the brakebills parlor legends!',
          'All tied up! One clean flick into the top hat decides everything.',
        ],
        fr: [
          'Égalité parfaite ?! Lancer au Chapeau — comme dans les légendes de Brakebills !',
          'Match nul ! Un seul lancer propre dans le chapeau va tout décider.',
        ],
      },
      emote_received: {
        en: [
          'Wait—was that a bluff or a friendly nod? I can never tell!',
          'Haha, okay, bold gesture. Now I’m definitely overthinking my next move.',
        ],
        fr: [
          'Attends — c’était un bluff ou un salut amical ? Je n’arrive jamais à savoir !',
          'Haha, d’accord, joli geste. Maintenant je vais trop cogiter sur le prochain coup.',
        ],
      },
      match_victory_ai: {
        en: [
          'Wait—I actually won the match?! Thank you, Fillory, and thank you, probability!',
          'That was genuinely intense! Want to shuffle up another shoe?',
        ],
        fr: [
          'Attends — j’ai vraiment gagné le match ?! Merci Fillory et merci les probabilités !',
          'C’était vraiment intense ! On mélange un nouveau sabot ?',
        ],
      },
      match_victory_player: {
        en: [
          'Okay, you completely outplayed me there. Seriously impressive hand reading!',
          'Fair defeat. I’m going back to the library to study your tells.',
        ],
        fr: [
          'D’accord, tu m’as complètement surclassé. Lecture de main vraiment impressionnante !',
          'Défaite méritée. Je retourne à la bibliothèque étudier tes signaux.',
        ],
      },
    },
  },

  eliot: {
    difficulty: 'eliot',
    baseFrequency: 0.84,
    minCooldownMs: 3400,
    durationMs: 4800,
    accentHex: '#10b981',
    toneTagEn: 'Suave · Theatrical',
    toneTagFr: 'Élégant · Théâtral',
    triggerWeights: {
      match_start: 1.3,
      ai_win_trick: 1.15,
      ai_cast_spell: 1.2,
      burn_room: 1.35,
      emote_received: 1.25,
      war_pot: 1.15,
    },
    lines: {
      match_start: {
        en: [
          'Pour something neat, darling—this parlor table deserves a little panache.',
          'Classic 52-card Push. Let’s see if your poise survives the first glass.',
        ],
        fr: [
          'Sers-toi un verre sec, très cher — cette table mérite un peu de panache.',
          'Push classique à 52 cartes. Voyons si ton aplomb survit au premier verre.',
        ],
      },
      ai_win_trick: {
        en: [
          'Effortless. Honestly, I should charge admission for this.',
          'Another trick for the High King. Do try to keep up, sweetheart.',
          'Style and rank in perfect harmony—cheers.',
        ],
        fr: [
          'Sans effort. Franchement, je devrais faire payer l’entrée.',
          'Un autre pli pour le Grand Roi. Essaie de suivre le rythme, très cher.',
          'Élégance et rang en parfaite harmonie — santé.',
        ],
      },
      player_win_trick: {
        en: [
          'Mmm, cheeky little draw. I’ll allow it—for dramatic tension.',
          'Oh, very charming. Don’t get comfortable on my side of the felt.',
          'A sharp trick. Clearly I need a stronger gin and tonic.',
        ],
        fr: [
          'Mmm, pioche impertinente. Je te l’accorde — pour la tension dramatique.',
          'Oh, très charmant. Ne t’installe pas trop vite de mon côté du tapis.',
          'Joli pli. Il me faut clairement un gin tonic plus corsé.',
        ],
      },
      ai_cast_spell: {
        en: [
          'A little royal tailoring to the odds—nobody likes an ugly card.',
          'Why accept fate when you can accessorize it with mana?',
        ],
        fr: [
          'Une retouche royale sur les chances — personne n’aime une carte disgracieuse.',
          'Pourquoi subir le destin quand on peut l’habiller de magie ?',
        ],
      },
      player_cast_spell: {
        en: [
          'Ooh, flashy! Care to leave some ambient magic for the rest of us?',
          'How deliciously reckless. I do adore a player who spends with flair.',
        ],
        fr: [
          'Ooh, spectaculaire ! Tu comptes laisser un peu de magie ambiante aux autres ?',
          'Délicieusement téméraire. J’adore les joueurs qui dépensent avec panache.',
        ],
      },
      war_pot: {
        en: [
          'Matched ranks? Burn a card and raise the stakes—now we’re having a party.',
          'Double tricks at stake! Finally, some proper evening entertainment.',
        ],
        fr: [
          'Rangs égaux ? Brûlons une carte et doublons la mise — enfin une vraie soirée.',
          'Double pli en jeu ! Enfin un divertissement digne de ce nom.',
        ],
      },
      poker_surge: {
        en: [
          'Five cards and pure Chaos—honestly, it’s giving decadent Fillory gala.',
          'A Poker Surge! Let’s see who wears five cards better.',
        ],
        fr: [
          'Cinq cartes et du Chaos pur — on dirait un gala décadent à Fillory.',
          'Déferlement Poker ! Voyons qui porte le mieux cinq cartes.',
        ],
      },
      chaos_backlash: {
        en: [
          'Oh, magnificent—someone shattered the chandelier of probability.',
          'Too much Chaos, darling! Even I know when a room’s about to blow.',
        ],
        fr: [
          'Oh, magnifique — quelqu’un vient de briser le lustre des probabilités.',
          'Trop de Chaos, très cher ! Même moi je sais quand la salle va exploser.',
        ],
      },
      burn_room: {
        en: [
          'Burning the entire room down for one trick? Theatrical. I almost admire it.',
          'Dramatic exit for the ambient magic—let’s finish this with pure wit.',
        ],
        fr: [
          'Brûler toute la salle pour un seul pli ? Théâtral. J’admire presque.',
          'Sortie dramatique de la magie ambiante — finissons-en par pur esprit.',
        ],
      },
      reality_snap: {
        en: [
          'Upside-down ranks? Delightful—the underdogs finally get a curtain call.',
          'Reality just inverted! Suddenly a humble Two looks terribly chic.',
        ],
        fr: [
          'Rangs inversés ? Délicieux — les petites cartes ont enfin leur heure de gloire.',
          'La réalité bascule ! Soudain, un modeste Deux devient terriblement chic.',
        ],
      },
      honest_game: {
        en: [
          'Zero mana left—how quaint. Just two charming scoundrels and cardboard.',
          'The well is dry. Time to rely on bone structure and nerve.',
        ],
        fr: [
          'Zéro mana — comme c’est pittoresque. Deux beaux gredins et du carton.',
          'Le puits est sec. Place au sang-froid et au panache.',
        ],
      },
      sleight_spotted: {
        en: [
          'Darling, if you’re going to cheat at my table, at least make it graceful.',
          'Caught red-handed! Tacky, honestly—I expected smoother wrists.',
        ],
        fr: [
          'Très cher, si tu triches à ma table, fais-le au moins avec grâce.',
          'Pris la main dans le sac ! De mauvais goût — j’attendais des poignets plus souples.',
        ],
      },
      sleight_ai_palmed: {
        en: [
          'Relax—what the eye doesn’t catch counts as courtly etiquette.',
          'A tiny flourish of the cuff. Pure theater, zero mana.',
        ],
        fr: [
          'Détends-toi — ce que l’œil ne voit pas relève de l’étiquette royale.',
          'Un léger mouvement de manchette. Pur théâtre, zéro mana.',
        ],
      },
      hat_toss: {
        en: [
          'A tie? Bring out the top hat—nothing says elegance like a final card toss.',
          'Hat Toss for the crown. Do try to land it with style.',
        ],
        fr: [
          'Égalité ? Sortez le haut-de-forme — rien de plus élégant qu’un lancer final.',
          'Lancer au Chapeau pour la couronne. Tâche de viser avec classe.',
        ],
      },
      emote_received: {
        en: [
          'Oh, sending sparkles across the felt? Flattery will get you everywhere.',
          'A charming little gesture—allow me to toast right back.',
        ],
        fr: [
          'Oh, des étincelles par-dessus le tapis ? La flatterie mène à tout.',
          'Un geste charmant — permets-moi de lever mon verre en retour.',
        ],
      },
      match_victory_ai: {
        en: [
          'And scene! Truly a lovely duel—the drinks are on the Physical Cottage.',
          'Crown intact, glass still half-full. Shall we go again, darling?',
        ],
        fr: [
          'Et rideau ! Un duel ravissant — la tournée est offerte par le Cottage.',
          'Couronne intacte, verre encore à moitié plein. On remet ça, très cher ?',
        ],
      },
      match_victory_player: {
        en: [
          'Bravo, truly! You just out-charmed the High King at his own parlor game.',
          'Take a bow—that was annoyingly well played.',
        ],
        fr: [
          'Bravo, vraiment ! Tu viens de surclasser le Grand Roi à son propre jeu.',
          'Salue le public — c’était terriblement bien joué.',
        ],
      },
    },
  },

  penny: {
    difficulty: 'penny',
    baseFrequency: 0.62,
    minCooldownMs: 4800,
    durationMs: 3900,
    accentHex: '#06b6d4',
    toneTagEn: 'Blunt · Psychic',
    toneTagFr: 'Direct · Télépathe',
    triggerWeights: {
      sleight_spotted: 1.5,
      emote_received: 1.3,
      player_cast_spell: 1.2,
      ai_win_trick: 0.9,
      player_win_trick: 0.95,
    },
    lines: {
      match_start: {
        en: [
          'Quit stalling and flip your card. Your thoughts are loud enough already.',
          'Original rules, fine. Just don’t expect me to sit through twenty minutes of overthinking.',
        ],
        fr: [
          'Arrête de traîner et joue ta carte. Tes pensées font déjà assez de bruit.',
          'Règles originales, d’accord. Ne t’attends pas à ce que j’attende vingt minutes.',
        ],
      },
      ai_win_trick: {
        en: [
          'Saw that coming three seconds ago.',
          'My trick. Try thinking quieter next hand.',
          'Called it. Next.',
        ],
        fr: [
          'Je l’ai vu venir il y a trois secondes.',
          'Mon pli. Essaie de penser moins fort à la prochaine main.',
          'Prévisible. Suivante.',
        ],
      },
      player_win_trick: {
        en: [
          'Yeah, yeah, take the trick. Don’t make a speech about it.',
          'Lucky flip. Enjoy it while it lasts.',
          'Tch—fine, didn’t read that draw.',
        ],
        fr: [
          'Ouais, ouais, prends le pli. Pas besoin d’en faire un discours.',
          'Tirage chanceux. Profites-en tant que ça dure.',
          'Tch — bon, j’avais pas lu cette pioche.',
        ],
      },
      ai_cast_spell: {
        en: [
          'Speeding this up. You’re welcome.',
          'Cutting straight through your little plan.',
        ],
        fr: [
          'J’accélère les choses. De rien.',
          'Je coupe court à ton petit plan.',
        ],
      },
      player_cast_spell: {
        en: [
          'I literally heard you debating that spell before you touched the mana.',
          'Cute trick. Still burning the same pool as me.',
        ],
        fr: [
          'Je t’ai littéralement entendu hésiter sur ce sort avant même de toucher au mana.',
          'Joli tour. Tu brûles quand même la même réserve que moi.',
        ],
      },
      war_pot: {
        en: [
          'Tie? Good—double stakes, less wasted time.',
          'Burn one and flip. Let’s settle this.',
        ],
        fr: [
          'Égalité ? Tant mieux — double mise, moins de temps perdu.',
          'Brûle une carte et retourne. Réglons ça.',
        ],
      },
      poker_surge: {
        en: [
          'Five cards? Great, now the room’s Chaos is doing my job for me.',
          'Poker Surge. Let’s see who actually has nerve.',
        ],
        fr: [
          'Cinq cartes ? Super, le Chaos fait le boulot à ma place.',
          'Déferlement Poker. Voyons qui a vraiment du cran.',
        ],
      },
      chaos_backlash: {
        en: [
          'Boom. Told you the room was redlining.',
          'Chaos backlash—yeah, that’s gonna leave a mark.',
        ],
        fr: [
          'Boum. Je t’avais dit que la salle saturait.',
          'Retour de Chaos — ouais, ça va laisser des traces.',
        ],
      },
      burn_room: {
        en: [
          'Scorched the whole room? Fine by me—less noise in my head.',
          'All the mana’s gone. Now we see who can actually play.',
        ],
        fr: [
          'Toute la salle brûlée ? Parfait — moins de bruit dans ma tête.',
          'Plus de mana. Voyons qui sait vraiment jouer.',
        ],
      },
      reality_snap: {
        en: [
          'Ranks flipped. Great, now twos are kings—don’t blink.',
          'Reality Snap. Adapt fast or lose fast.',
        ],
        fr: [
          'Rangs inversés. Super, les deux sont rois — ne cligne pas des yeux.',
          'Rupture de Réalité. Adapte-toi vite ou perds vite.',
        ],
      },
      honest_game: {
        en: [
          'No magic left. Keep your hands above the table—I’m watching.',
          'Dry room. Finally some peace and quiet.',
        ],
        fr: [
          'Plus de magie. Garde tes mains sur la table — je surveille.',
          'Salle à sec. Enfin un peu de calme.',
        ],
      },
      sleight_spotted: {
        en: [
          'Seriously?! You tried to palm a card in front of a psychic?!',
          'I heard your guilt before your fingers even moved. Caught.',
        ],
        fr: [
          'Sérieusement ?! Tu tentes un escamotage devant un télépathe ?!',
          'J’ai entendu ta culpabilité avant que tes doigts ne bougent. Pris.',
        ],
      },
      sleight_ai_palmed: {
        en: [
          'Relax. Blink and you miss it.',
          'Clean swap. Try keeping up.',
        ],
        fr: [
          'Détends-toi. Un clignement d’œil et c’est trop tard.',
          'Échange propre. Essaie de suivre.',
        ],
      },
      hat_toss: {
        en: [
          'Tie-breaker in a top hat? Whatever—let’s finish this.',
          'One toss to end the match. Don’t choke.',
        ],
        fr: [
          'Départage au chapeau ? Peu importe — finissons-en.',
          'Un lancer pour conclure. Ne tremble pas.',
        ],
      },
      emote_received: {
        en: [
          'Save the parlor tricks and play your card.',
          'Yeah, I got the message. Very dramatic.',
        ],
        fr: [
          'Garde tes effets de manche et joue ta carte.',
          'Ouais, message reçu. Très dramatique.',
        ],
      },
      match_victory_ai: {
        en: [
          'Done. I’m traveling out of here before anyone pours another drink.',
          'Read you from hand one. Better luck next timeline.',
        ],
        fr: [
          'Terminé. Je me téléporte avant qu’on serve un autre verre.',
          'Je t’ai lu dès la première main. Bonne chance dans une autre chronologie.',
        ],
      },
      match_victory_player: {
        en: [
          'Alright—didn’t see that finish coming. Respect.',
          'You actually shut out my read. Not bad.',
        ],
        fr: [
          'Bon — j’avais pas vu cette fin venir. Respect.',
          'Tu as vraiment bloqué ma lecture. Pas mal.',
        ],
      },
    },
  },

  kady: {
    difficulty: 'kady',
    baseFrequency: 0.66,
    minCooldownMs: 4500,
    durationMs: 4100,
    accentHex: '#f43f5e',
    toneTagEn: 'Fierce · Hedge Grit',
    toneTagFr: 'Farouche · Rebelle',
    triggerWeights: {
      war_pot: 1.35,
      burn_room: 1.3,
      chaos_backlash: 1.25,
      sleight_spotted: 1.2,
      ai_win_trick: 1.1,
    },
    lines: {
      match_start: {
        en: [
          'No academy training wheels here. Play hard or get rolled.',
          'Fifty-two cards, one mana pool—let’s see who blinks first.',
        ],
        fr: [
          'Pas de filet de sécurité académique ici. Joue dur ou dégage.',
          'Cinquante-deux cartes, une seule réserve — voyons qui cède en premier.',
        ],
      },
      ai_win_trick: {
        en: [
          'Boom. Mine.',
          'You’ve gotta hit harder than that to take a trick off me.',
          'Street rules beat polite parlor play every time.',
        ],
        fr: [
          'Boum. À moi.',
          'Il faudra frapper plus fort pour me prendre un pli.',
          'Les règles de la rue battent toujours les bonnes manières.',
        ],
      },
      player_win_trick: {
        en: [
          'Alright, nice hit. My turn to swing back.',
          'Don’t celebrate yet—the shoe’s still deep.',
          'Not bad. You’ve got a little teeth after all.',
        ],
        fr: [
          'Bien vu, joli coup. À mon tour de riposter.',
          'Ne fête pas encore — le sabot est loin d’être vide.',
          'Pas mal. Tu as quand même un peu de mordant.',
        ],
      },
      ai_cast_spell: {
        en: [
          'Hedge magic doesn’t ask permission—watch this.',
          'Throwing some heat on the felt.',
        ],
        fr: [
          'La magie marginale ne demande pas la permission — regarde ça.',
          'Je fais monter la température sur le tapis.',
        ],
      },
      player_cast_spell: {
        en: [
          'Spending mana already? Good, I like a fight.',
          'Oh, so we’re swinging spells now? Bring it.',
        ],
        fr: [
          'Tu dépenses déjà du mana ? Tant mieux, j’aime la bagarre.',
          'Oh, on sort les sorts maintenant ? Amène-toi.',
        ],
      },
      war_pot: {
        en: [
          'War Pot! Now this feels like a real duel.',
          'Double tricks on the table—let’s crack some knuckles.',
        ],
        fr: [
          'Pot de Guerre ! Là ça ressemble enfin à un vrai duel.',
          'Double pli sur la table — on passe aux choses sérieuses.',
        ],
      },
      poker_surge: {
        en: [
          'Five-card brawl for five tricks? Hell yes.',
          'Chaos cracked wide open—show me your best hand!',
        ],
        fr: [
          'Baston à cinq cartes pour cinq plis ? Carrément oui.',
          'Le Chaos explose — montre-moi ta meilleure main !',
        ],
      },
      chaos_backlash: {
        en: [
          'Whoa—table just kicked like a mule! Worth it.',
          'One hundred percent Chaos. Play with fire, get scorched.',
        ],
        fr: [
          'Ouh — la table vient de ruer ! Ça valait le coup.',
          'Cent pour cent de Chaos. À jouer avec le feu, on se brûle.',
        ],
      },
      burn_room: {
        en: [
          'Burned the whole room to ash! Now it’s down to grit and nerve.',
          'No more magic crutches—just bare knuckles and cards.',
        ],
        fr: [
          'Toute la salle réduite en cendres ! Place au cran pur.',
          'Plus de béquilles magiques — juste des cartes et du sang-froid.',
        ],
      },
      reality_snap: {
        en: [
          'Rules flipped? Good—I never liked kings and aces anyway.',
          'Reality Snap! Underdogs take the crown.',
        ],
        fr: [
          'Règles inversées ? Tant mieux — j’ai jamais aimé les rois et les as.',
          'Rupture de Réalité ! Les petites cartes prennent la couronne.',
        ],
      },
      honest_game: {
        en: [
          'Mana’s dead. Honest game—and watch your fingers.',
          'Zero magic left. Let’s see what you’re made of.',
        ],
        fr: [
          'Mana mort. Jeu honnête — et surveille tes doigts.',
          'Zéro magie. Voyons ce que tu as dans le ventre.',
        ],
      },
      sleight_spotted: {
        en: [
          'Ha! I grew up in hedge safehouses—you can’t slip a card past me.',
          'Caught your wrist. Try that again and you’re done.',
        ],
        fr: [
          'Ha ! J’ai grandi chez les marginaux — impossible de me glisser une carte.',
          'J’ai vu ton poignet. Recommence et c’est fini.',
        ],
      },
      sleight_ai_palmed: {
        en: [
          'What? Safe magic never kept anybody alive.',
          'Cleanest palm in New York. Deal with it.',
        ],
        fr: [
          'Quoi ? La magie prudente n’a jamais sauvé personne.',
          'Le plus bel escamotage de New York. Fais avec.',
        ],
      },
      hat_toss: {
        en: [
          'Deadlock? One flick into the hat for the whole match—love it.',
          'Hat Toss showdown. No holding back.',
        ],
        fr: [
          'Égalité ? Un lancer dans le chapeau pour le match — j’adore.',
          'Départage au Chapeau. On ne retient rien.',
        ],
      },
      emote_received: {
        en: [
          'Sparkles? Cute. Try throwing a real punch.',
          'Oh, we’re talking trash now? I’m in.',
        ],
        fr: [
          'Des étincelles ? Mignon. Essaie un vrai coup.',
          'Oh, on se provoque maintenant ? Je marche.',
        ],
      },
      match_victory_ai: {
        en: [
          'Match mine. Next time bring heavier artillery.',
          'That’s how a hedge witch clears a table.',
        ],
        fr: [
          'Match pour moi. La prochaine fois, sors l’artillerie lourde.',
          'Voilà comment une sorcière marginale nettoie une table.',
        ],
      },
      match_victory_player: {
        en: [
          'Damn... you actually took me down. Respect.',
          'Alright, you earned that pot. Rematch whenever you’re ready.',
        ],
        fr: [
          'Mince... tu m’as vraiment eue. Respect.',
          'D’accord, tu as mérité la mise. Revanche quand tu veux.',
        ],
      },
    },
  },

  margo: {
    difficulty: 'margo',
    baseFrequency: 0.88,
    minCooldownMs: 3200,
    durationMs: 4700,
    accentHex: '#e11d48',
    toneTagEn: 'Sharp · Sovereign',
    toneTagFr: 'Tranchante · Royale',
    triggerWeights: {
      match_start: 1.35,
      ai_win_trick: 1.25,
      player_win_trick: 1.15,
      burn_room: 1.4,
      emote_received: 1.3,
      sleight_spotted: 1.35,
    },
    lines: {
      match_start: {
        en: [
          'Ovary up. We’re playing Original Push, and I don’t lose on my own felt.',
          'Shuffle fast, darling—High King Margo has places to conquer.',
        ],
        fr: [
          'Redresse-toi. On joue au Push Original, et je ne perds jamais sur mon tapis.',
          'Mélange vite — la Grande Reine Margo a des royaumes à conquérir.',
        ],
      },
      ai_win_trick: {
        en: [
          'Bow down. That trick belongs to the crown.',
          'Was that supposed to intimidate me? Adorable.',
          'Another win. Honestly, it’s getting embarrassing for you.',
        ],
        fr: [
          'Incline-toi. Ce pli appartient à la couronne.',
          'C’était censé m’intimider ? Adorable.',
          'Encore une victoire. Franchement, ça devient gênant pour toi.',
        ],
      },
      player_win_trick: {
        en: [
          'Excuse me? Who authorized you to win that hand?',
          'Cute fluke. Enjoy your thirty seconds of relevance.',
          'Fine, take it—I’ll collect it back with royal interest.',
        ],
        fr: [
          'Pardon ? Qui t’a autorisé à gagner cette main ?',
          'Joli coup de chance. Profite de tes trente secondes de gloire.',
          'Bien, prends-le — je le récupérerai avec intérêts royaux.',
        ],
      },
      ai_cast_spell: {
        en: [
          'Watch a sovereign bend the deck without breaking a sweat.',
          'Executive decree: my card wins.',
        ],
        fr: [
          'Regarde une souveraine plier le paquet sans sourciller.',
          'Décret impérial : ma carte l’emporte.',
        ],
      },
      player_cast_spell: {
        en: [
          'Oh, bold move spending our mana like that. Brave—or suicidal.',
          'Throwing spells at the High King? Let’s see how that ages.',
        ],
        fr: [
          'Oh, audacieux de dépenser notre mana ainsi. Courageux — ou suicidaire.',
          'Lancer des sorts sur la Grande Reine ? Voyons comment ça vieillit.',
        ],
      },
      war_pot: {
        en: [
          'A tie? Burn a card and double the stakes—I refuse to play small.',
          'War Pot! Finally, stakes worthy of Whitespire.',
        ],
        fr: [
          'Égalité ? Brûle une carte et double la mise — je refuse de jouer petit.',
          'Pot de Guerre ! Enfin un enjeu digne de Whitespire.',
        ],
      },
      poker_surge: {
        en: [
          'Five-card Poker Surge! Watch me take all five tricks in heels.',
          'Chaos just raised the stakes to five tricks—now we’re talking.',
        ],
        fr: [
          'Déferlement Poker ! Regarde-moi rafler les cinq plis sans trembler.',
          'Le Chaos monte l’enjeu à cinq plis — là on discute.',
        ],
      },
      chaos_backlash: {
        en: [
          'Oh, glorious disaster! Somebody couldn’t handle the Chaos.',
          'Boom goes the table—and not my crown.',
        ],
        fr: [
          'Oh, magnifique désastre ! Quelqu’un n’a pas tenu le Chaos.',
          'La table explose — pas ma couronne.',
        ],
      },
      burn_room: {
        en: [
          'Scorched-earth policy? Now THAT is a power move.',
          'Burned the room dry! Fine—let’s settle this raw.',
        ],
        fr: [
          'Politique de la terre brûlée ? ÇA, c’est un coup de maître.',
          'Salle réduite à sec ! Parfait — réglons ça sans filet.',
        ],
      },
      reality_snap: {
        en: [
          'Reality flipped? Doesn’t matter—I look fabulous winning with a Two.',
          'A Two beats an Ace now. Adapt, peasant!',
        ],
        fr: [
          'La réalité s’inverse ? Peu importe — je suis superbe même avec un Deux.',
          'Un Deux bat un As désormais. Adapte-toi !',
        ],
      },
      honest_game: {
        en: [
          'No mana left? Good—I don’t need magic to dominate this table.',
          'Honest game starts now. Try anything shady and lose a hand.',
        ],
        fr: [
          'Plus de mana ? Tant mieux — je n’ai pas besoin de magie pour régner ici.',
          'Le jeu honnête commence. Tente un coup tordu et tu perds tout.',
        ],
      },
      sleight_spotted: {
        en: [
          'Did you just try to cheat in front of High King Margo?! Off with your sleeve!',
          'Busted! Sloppy fingers don’t survive in Fillory.',
        ],
        fr: [
          'Tu viens vraiment de tricher devant la Grande Reine Margo ?! Quelle audace !',
          'Pris ! Des doigts maladroits ne survivent pas à Fillory.',
        ],
      },
      sleight_ai_palmed: {
        en: [
          'Call it royal prerogative, sweetheart.',
          'You didn’t see a thing—and even if you did, no you didn’t.',
        ],
        fr: [
          'Appelle ça une prérogative royale, très cher.',
          'Tu n’as rien vu — et même si tu as vu, non, tu n’as rien vu.',
        ],
      },
      hat_toss: {
        en: [
          'A tie? Toss the card into the hat—I’m not sharing this throne.',
          'Hat Toss for the crown. Watch a masterclass.',
        ],
        fr: [
          'Égalité ? Lance la carte dans le chapeau — je ne partage pas ce trône.',
          'Lancer au Chapeau pour la couronne. Regarde la leçon.',
        ],
      },
      emote_received: {
        en: [
          'Oh, cute gesture. Keep it coming, I love an audience.',
          'Flashing magic at me? Bold. Slightly reckless. I approve.',
        ],
        fr: [
          'Oh, geste mignon. Continue, j’adore avoir un public.',
          'Des étincelles vers moi ? Audacieux. Un peu téméraire. J’approuve.',
        ],
      },
      match_victory_ai: {
        en: [
          'Crown secured, pot claimed. Kiss the ring and deal again.',
          'Did you really expect any other ending? Please.',
        ],
        fr: [
          'Couronne sécurisée, mise remportée. Salue la reine et redistribue.',
          'Tu t’attendais vraiment à une autre fin ? Voyons.',
        ],
      },
      match_victory_player: {
        en: [
          'Okay—damn. You actually dethroned me. Don’t let it go to your head.',
          'Alright, you’ve got royal nerve. Demand a rematch before I banish you.',
        ],
        fr: [
          'Bon — mince. Tu m’as vraiment détrônée. Ne prends pas la grosse tête.',
          'D’accord, tu as du cran royal. Demande une revanche avant que je ne t’exile.',
        ],
      },
    },
  },

  julia: {
    difficulty: 'julia',
    baseFrequency: 0.56,
    minCooldownMs: 5400,
    durationMs: 4400,
    accentHex: '#a78bfa',
    toneTagEn: 'Intense · Analytical',
    toneTagFr: 'Intense · Lucide',
    triggerWeights: {
      reality_snap: 1.45,
      poker_surge: 1.35,
      player_cast_spell: 1.25,
      chaos_backlash: 1.3,
      ai_win_trick: 0.85,
      emote_received: 0.75,
    },
    lines: {
      match_start: {
        en: [
          'Every spell leaves a pattern in the room’s magic. Let’s see how clean yours is.',
          'You don’t need a Brakebills key to read a 52-card weave.',
        ],
        fr: [
          'Chaque sort laisse une empreinte dans la magie de la salle. Voyons la tienne.',
          'Nul besoin d’une clé de Brakebills pour lire un paquet de 52 cartes.',
        ],
      },
      ai_win_trick: {
        en: [
          'The symmetry favored my draw.',
          'Read the gap, took the trick.',
          'Clean edge. Keep watching the pool.',
        ],
        fr: [
          'La symétrie favorisait ma pioche.',
          'J’ai lu la faille, j’ai pris le pli.',
          'Avantage net. Surveille la réserve.',
        ],
      },
      player_win_trick: {
        en: [
          'Sharp play. I’ll adjust my pattern.',
          'Interesting—you waited out the mana spike.',
          'Noted. That won’t slip past me twice.',
        ],
        fr: [
          'Jeu précis. J’ajuste ma lecture.',
          'Intéressant — tu as attendu le pic de mana.',
          'Noté. Ça ne passera pas deux fois.',
        ],
      },
      ai_cast_spell: {
        en: [
          'Rewriting the margins—quietly, efficiently.',
          'A hedge weave bends the odds without wasting breath.',
        ],
        fr: [
          'Réécriture des marges — discrète et efficace.',
          'Un tissage marginal plie les chances sans gaspillage.',
        ],
      },
      player_cast_spell: {
        en: [
          'Feel that pull? Every spell you spend tilts the Chaos curve.',
          'Clever weave. Let’s see if the room holds.',
        ],
        fr: [
          'Tu sens cette tension ? Chaque sort incline la courbe du Chaos.',
          'Tissage malin. Voyons si la salle tient le choc.',
        ],
      },
      war_pot: {
        en: [
          'Mirrored ranks—two vectors colliding for double stakes.',
          'Burn one, reveal the hidden symmetry.',
        ],
        fr: [
          'Rangs miroirs — deux vecteurs en collision pour double mise.',
          'Brûle une carte, révèle la symétrie cachée.',
        ],
      },
      poker_surge: {
        en: [
          'Chaos crossed fifty percent—five cards, pure combinatorics.',
          'Poker Surge. Now the hidden math speaks.',
        ],
        fr: [
          'Le Chaos franchit cinquante pour cent — cinq cartes, pure combinatoire.',
          'Déferlement Poker. Maintenant les mathématiques parlent.',
        ],
      },
      chaos_backlash: {
        en: [
          'The chamber snapped at a hundred percent. Overreach always collects its toll.',
          'Too much pressure in one weave—that backlash was inevitable.',
        ],
        fr: [
          'La chambre a rompu à cent pour cent. L’excès réclame toujours son prix.',
          'Trop de pression sur un seul tissage — ce retour était inévitable.',
        ],
      },
      burn_room: {
        en: [
          'Draining the entire sanctuary in one stroke... bold, and irreversible.',
          'All ambient magic extinguished. Only cold logic remains.',
        ],
        fr: [
          'Vider tout le sanctuaire d’un coup... audacieux et irréversible.',
          'Toute la magie ambiante est éteinte. Il ne reste que la logique.',
        ],
      },
      reality_snap: {
        en: [
          'Reality Snap at eighty percent—polarity inverted. Twos rule the hierarchy.',
          'The rules just turned inside out. Stay sharp.',
        ],
        fr: [
          'Rupture à quatre-vingts pour cent — polarité inversée. Les Deux dominent.',
          'Les règles viennent de s’inverser. Reste lucide.',
        ],
      },
      honest_game: {
        en: [
          'Ambient mana depleted. No more illusions—just cards and discipline.',
          'Zero magic left. Careful—desperation shows in the wrists.',
        ],
        fr: [
          'Mana ambiant épuisé. Plus d’illusions — juste des cartes et de la discipline.',
          'Zéro magie. Prudence — le désespoir trahit les poignets.',
        ],
      },
      sleight_spotted: {
        en: [
          'I watched your angle change before the card moved. Caught.',
          'Sleight of hand only works when nobody is reading your timing.',
        ],
        fr: [
          'J’ai vu ton angle changer avant que la carte ne bouge. Pris.',
          'L’escamotage ne marche que si personne ne lit ton tempo.',
        ],
      },
      sleight_ai_palmed: {
        en: [
          'Outside the academy, you learn to improvise when the well runs dry.',
          'Precision doesn’t require mana.',
        ],
        fr: [
          'Hors de l’académie, on apprend à improviser quand le puits est sec.',
          'La précision n’exige pas de mana.',
        ],
      },
      hat_toss: {
        en: [
          'Even down to the final card. One clean arc into the hat.',
          'A balanced match deserves a decisive tie-breaker.',
        ],
        fr: [
          'Égalité jusqu’à la dernière carte. Un arc propre vers le chapeau.',
          'Un duel équilibré mérite un départage net.',
        ],
      },
      emote_received: {
        en: [
          'An arcane flourish—testing my focus?',
          'Nice spark. Won’t break my concentration.',
        ],
        fr: [
          'Une étincelle arcanique — tu testes ma concentration ?',
          'Joli signe. Ça ne brisera pas ma lecture.',
        ],
      },
      match_victory_ai: {
        en: [
          'The pattern held all the way to the last card. Good match.',
          'Every shift in the pool led here. Ready for another study?',
        ],
        fr: [
          'Le schéma a tenu jusqu’à la dernière carte. Beau match.',
          'Chaque variation de la réserve menait ici. Prêt pour une autre étude ?',
        ],
      },
      match_victory_player: {
        en: [
          'You broke my sequence cleanly. Well played.',
          'Impressive discipline—you read the room better than I expected.',
        ],
        fr: [
          'Tu as brisé ma séquence proprement. Bien joué.',
          'Discipline impressionnante — tu as mieux lu la salle que prévu.',
        ],
      },
    },
  },

  alice: {
    difficulty: 'alice',
    baseFrequency: 0.44,
    minCooldownMs: 6500,
    durationMs: 4200,
    accentHex: '#38bdf8',
    toneTagEn: 'Precise · Reserved',
    toneTagFr: 'Précise · Réservée',
    triggerWeights: {
      reality_snap: 1.65,
      chaos_backlash: 1.6,
      poker_surge: 1.45,
      burn_room: 1.5,
      player_win_trick: 1.15,
      ai_win_trick: 0.65,
      emote_received: 0.6,
    },
    lines: {
      match_start: {
        en: [
          'Check the ambient pool carefully. Sloppy casting wrecks the geometry.',
          'Let’s keep the math clean. Begin.',
        ],
        fr: [
          'Surveille la réserve ambiante. Un sort négligé ruine la géométrie.',
          'Gardons des calculs propres. Commençons.',
        ],
      },
      ai_win_trick: {
        en: [
          'Statistically inevitable.',
          'Clean refraction. My trick.',
          'Exact rank margin—just as calculated.',
        ],
        fr: [
          'Statistiquement inévitable.',
          'Réfraction nette. Mon pli.',
          'Écart exact — comme calculé.',
        ],
      },
      player_win_trick: {
        en: [
          'Hmm. An outlier draw—recalculating the shoe.',
          'Wait, that beat my line? Annoyingly precise.',
          'Fine. Variance favors you this hand.',
        ],
        fr: [
          'Hmm. Tirage atypique — je recalcule le sabot.',
          'Attends, ça bat ma ligne ? Énervant de précision.',
          'Bien. La variance te sourit sur ce pli.',
        ],
      },
      ai_cast_spell: {
        en: [
          'Adjusting the angle by one exact degree.',
          'Minimal mana expenditure, maximum yield.',
        ],
        fr: [
          'Ajustement d’un degré exact.',
          'Dépense minimale de mana, rendement maximal.',
        ],
      },
      player_cast_spell: {
        en: [
          'Careless—you’re pushing the Chaos coefficient too steep.',
          'Interesting spell choice. Let’s check the cost.',
        ],
        fr: [
          'Imprudent — tu fais grimper le coefficient de Chaos trop vite.',
          'Choix de sort intéressant. Voyons le coût.',
        ],
      },
      war_pot: {
        en: [
          'Rank collision. Burning one card alters the remaining distribution.',
          'Equal values—resolving via double-trick War Pot.',
        ],
        fr: [
          'Collision de rangs. Brûler une carte modifie la distribution restante.',
          'Valeurs égales — résolution par Pot de Guerre.',
        ],
      },
      poker_surge: {
        en: [
          'Fifty percent Chaos threshold breached—five-card variance engaged.',
          'Poker Surge. Five draws remove ten cards from the shoe—watch the count.',
        ],
        fr: [
          'Seuil de cinquante pour cent franchi — variance à cinq cartes engagée.',
          'Déferlement Poker. Dix cartes sortent du sabot — surveille le compte.',
        ],
      },
      chaos_backlash: {
        en: [
          'One hundred percent saturation. You literally broke the containment field!',
          'Uncontrolled Chaos backlash—that’s what happens without discipline.',
        ],
        fr: [
          'Saturation à cent pour cent. Le champ de confinement vient de céder !',
          'Retour de Chaos incontrôlé — voilà le prix du manque de rigueur.',
        ],
      },
      burn_room: {
        en: [
          'Complete ambient depletion?! Reckless—yet mathematically decisive.',
          'You burned every lumen in the chamber. Pure probability from here.',
        ],
        fr: [
          'Épuisement ambiant total ?! Imprudent — mais mathématiquement décisif.',
          'Tu as brûlé chaque photon de la salle. Probabilités pures désormais.',
        ],
      },
      reality_snap: {
        en: [
          'Eighty percent Chaos: rank hierarchy inverted. Recalibrate immediately.',
          'Reality Snap! Twos now outrank Aces—fascinating distortion.',
        ],
        fr: [
          'Quatre-vingts pour cent de Chaos : hiérarchie inversée. Recalibre immédiatement.',
          'Rupture de Réalité ! Les Deux battent les As — distorsion fascinante.',
        ],
      },
      honest_game: {
        en: [
          'Zero ambient magic. Pure combinatorics and honest hands remain.',
          'The room is dark. No shortcuts now.',
        ],
        fr: [
          'Zéro magie ambiante. Il ne reste que la combinatoire et le jeu honnête.',
          'La salle est éteinte. Plus aucun raccourci.',
        ],
      },
      sleight_spotted: {
        en: [
          'I bend light for a living—did you really think I wouldn’t spot that sleeve?',
          'Caught. Resorting to palming cards ruins the elegance of the game.',
        ],
        fr: [
          'Je courbe la lumière par métier — tu croyais vraiment cacher ta manche ?',
          'Pris. Escamoter des cartes gâche toute l’élégance du jeu.',
        ],
      },
      sleight_ai_palmed: {
        en: [
          'A small optical blind spot. Perfectly controlled.',
          'Refraction is really just applied sleight of hand.',
        ],
        fr: [
          'Un minuscule angle mort optique. Parfaitement maîtrisé.',
          'La réfraction n’est qu’un escamotage appliqué.',
        ],
      },
      hat_toss: {
        en: [
          'An exact tie? Fine—aerodynamics into the top hat will decide it.',
          'Hat Toss. Mind the release angle and spin.',
        ],
        fr: [
          'Égalité exacte ? Bien — l’aérodynamique vers le chapeau décidera.',
          'Lancer au Chapeau. Soigne l’angle et la rotation.',
        ],
      },
      emote_received: {
        en: [
          'Distractions won’t alter the card probabilities.',
          'Polite—now let’s focus on the deck.',
        ],
        fr: [
          'Les distractions ne changent pas les probabilités du paquet.',
          'Poli — concentrons-nous maintenant sur le sabot.',
        ],
      },
      match_victory_ai: {
        en: [
          'Q.E.D. Clean execution from the first deal to the last.',
          'The numbers balanced in my favor. Good duel.',
        ],
        fr: [
          'C.Q.F.D. Exécution propre de la première à la dernière donne.',
          'Les chiffres se sont équilibrés en ma faveur. Bon duel.',
        ],
      },
      match_victory_player: {
        en: [
          'Wait—you actually solved my tempo? Truly impressive.',
          'I miscalculated two hands ago. Well earned victory.',
        ],
        fr: [
          'Attends — tu as vraiment résolu mon tempo ? Vraiment impressionnant.',
          'J’ai mal calculé il y a deux mains. Victoire méritée.',
        ],
      },
    },
  },

  dean_fogg: {
    difficulty: 'dean_fogg',
    baseFrequency: 0.48,
    minCooldownMs: 6200,
    durationMs: 4900,
    accentHex: '#c084fc',
    toneTagEn: 'Stoic · Measured',
    toneTagFr: 'Stoïque · Mesuré',
    triggerWeights: {
      match_start: 1.5,
      burn_room: 1.6,
      honest_game: 1.5,
      chaos_backlash: 1.5,
      sleight_spotted: 1.55,
      ai_win_trick: 0.7,
      player_win_trick: 0.75,
      emote_received: 0.7,
    },
    lines: {
      match_start: {
        en: [
          'Sit down. Respect the circumstances of the room, and the cards may spare you.',
          'Forty timelines have taught me how a student plays under pressure. Show me.',
        ],
        fr: [
          'Asseyez-vous. Respectez les circonstances de la salle, et les cartes vous épargneront.',
          'Quarante chronologies m’ont appris comment un étudiant joue sous pression. Montrez-moi.',
        ],
      },
      ai_win_trick: {
        en: [
          'Patience always outlasts haste.',
          'A quiet lesson in restraint. My trick.',
          'Discipline wins where spectacle fails.',
        ],
        fr: [
          'La patience l’emporte toujours sur la hâte.',
          'Une leçon discrète de retenue. Mon pli.',
          'La discipline triomphe là où le spectacle échoue.',
        ],
      },
      player_win_trick: {
        en: [
          'Well played. You’re beginning to read the chamber.',
          'A worthy trick—do not mistake one hand for the match.',
          'Hm. Better timing than timeline twenty-three.',
        ],
        fr: [
          'Bien joué. Vous commencez à lire la chambre.',
          'Un pli méritoire — ne confondez pas une main et le match.',
          'Hm. Meilleur tempo que dans la chronologie vingt-trois.',
        ],
      },
      ai_cast_spell: {
        en: [
          'A measured adjustment—nothing more than necessary.',
          'Precision, not excess. Watch carefully.',
        ],
        fr: [
          'Un ajustement mesuré — rien de plus que nécessaire.',
          'De la précision, pas d’excès. Observez bien.',
        ],
      },
      player_cast_spell: {
        en: [
          'Mind the ambient well, initiate. Magic always leaves a bill.',
          'An assertive cast. Let us see if you can afford the aftermath.',
        ],
        fr: [
          'Surveillez le puits ambiant, initié. La magie présente toujours la note.',
          'Un sort affirmé. Voyons si vous assumez la suite.',
        ],
      },
      war_pot: {
        en: [
          'Matched ranks. Burn one card and test your composure.',
          'A War Pot—where nerve matters more than theory.',
        ],
        fr: [
          'Rangs égaux. Brûlez une carte et testez votre sang-froid.',
          'Un Pot de Guerre — où le calme prime sur la théorie.',
        ],
      },
      poker_surge: {
        en: [
          'The chamber’s Chaos has spilled into five-card fate. Hold steady.',
          'A Poker Surge. Even Brakebills honors the old laws when Chaos rises.',
        ],
        fr: [
          'Le Chaos de la salle déborde en destin à cinq cartes. Tenez bon.',
          'Déferlement Poker. Même Brakebills honore les vieilles lois sous le Chaos.',
        ],
      },
      chaos_backlash: {
        en: [
          'One hundred percent Chaos. I warned you the room would answer back.',
          'Reckless magic always fractures the caster first.',
        ],
        fr: [
          'Cent pour cent de Chaos. Je vous avais prévenu que la salle répondrait.',
          'La magie imprudente brise toujours son lanceur en premier.',
        ],
      },
      burn_room: {
        en: [
          'Burning the sanctuary dry... a drastic gambit, worthy of a desperate hour.',
          'The embers are spent. Now we discover what kind of magician you are without mana.',
        ],
        fr: [
          'Vider tout le sanctuaire... un gambit radical, digne d’une heure grave.',
          'Les braises sont éteintes. Voyons quel mage vous êtes sans mana.',
        ],
      },
      reality_snap: {
        en: [
          'Reality has inverted—the lowest card now commands the table.',
          'When circumstances overturn, only the adaptable endure.',
        ],
        fr: [
          'La réalité s’inverse — la plus petite carte commande désormais la table.',
          'Quand les circonstances basculent, seuls les lucides survivent.',
        ],
      },
      honest_game: {
        en: [
          'The ambient well is dry. From here on, we play an honest game.',
          'No magic left in the air. Keep your hands honest and your eyes sharp.',
        ],
        fr: [
          'Le puits ambiant est sec. Désormais, nous jouons à jeu honnête.',
          'Plus de magie dans l’air. Gardez les mains honnêtes et l’œil vif.',
        ],
      },
      sleight_spotted: {
        en: [
          'Do not attempt cheap parlor sleight in the Dean’s sanctuary.',
          'I saw that slip clearly. Consider this a formal warning.',
        ],
        fr: [
          'Ne tentez pas d’escamotage bas de gamme dans le sanctuaire du Doyen.',
          'J’ai parfaitement vu ce geste. Considérez ceci comme un avertissement.',
        ],
      },
      sleight_ai_palmed: {
        en: [
          'Even a Dean remembers a few old-world parlor tricks.',
          'Observation is half of magic—you blinked.',
        ],
        fr: [
          'Même un Doyen se souvient de quelques vieux tours de salon.',
          'L’observation fait la moitié de la magie — vous avez cligné des yeux.',
        ],
      },
      hat_toss: {
        en: [
          'A perfect stalemate. Tradition demands the Hat Toss.',
          'One final flick into the brim—steady your wrist.',
        ],
        fr: [
          'Égalité parfaite. La tradition exige le Lancer au Chapeau.',
          'Un dernier lancer dans le chapeau — stabilisez votre poignet.',
        ],
      },
      emote_received: {
        en: [
          'Good manners never hurt a duel. Carry on.',
          'A spirited gesture. Keep that poise for the final hands.',
        ],
        fr: [
          'Les bonnes manières ne nuisent jamais à un duel. Poursuivez.',
          'Un geste plein d’esprit. Gardez cet aplomb pour la fin.',
        ],
      },
      match_victory_ai: {
        en: [
          'Class dismissed. You show promise—return when your restraint matches your ambition.',
          'A fine match. Pour yourself a Scotch and review the shoe.',
        ],
        fr: [
          'Le cours est terminé. Vous êtes prometteur — revenez avec plus de retenue.',
          'Un beau match. Servez-vous un verre et méditez la partie.',
        ],
      },
      match_victory_player: {
        en: [
          'Remarkable. You have outmaneuvered forty timelines of habit.',
          'Well earned, graduate. Brakebills stands proud of that composure.',
        ],
        fr: [
          'Remarquable. Vous venez de déjouer quarante chronologies d’expérience.',
          'Bien mérité, diplômé. Brakebills est fier de votre maîtrise.',
        ],
      },
    },
  },

  greek_gods: {
    difficulty: 'greek_gods',
    baseFrequency: 0.34,
    minCooldownMs: 7800,
    durationMs: 5200,
    accentHex: '#fde047',
    toneTagEn: 'Rare · Ancient',
    toneTagFr: 'Rare · Ancien',
    triggerWeights: {
      match_start: 2.2,
      burn_room: 2.4,
      chaos_backlash: 2.4,
      poker_surge: 2.2,
      reality_snap: 2.3,
      sleight_spotted: 2.2,
      ai_win_trick: 0.55,
      player_win_trick: 0.65,
      ai_cast_spell: 0.6,
      player_cast_spell: 0.7,
      emote_received: 0.7,
    },
    lines: {
      match_start: {
        en: [
          'Mortal hands touch borrowed sparks. Let the Pantheon weigh your fate.',
          'The Old Gods watch this table. Play—and remember who lent you the magic.',
        ],
        fr: [
          'Des mains mortelles touchent des étincelles empruntées. Le Panthéon pèse ton destin.',
          'Les Anciens Dieux observent cette table. Joue — et souviens-toi qui prête la magie.',
        ],
      },
      ai_win_trick: {
        en: [
          'Fate yields to its architects.',
          'A mortal card bows before Olympus.',
        ],
        fr: [
          'Le destin s’incline devant ses architectes.',
          'Une carte mortelle plie devant l’Olympe.',
        ],
      },
      player_win_trick: {
        en: [
          'Defiance... amusing. The thread is not yet cut.',
          'A fleeting triumph beneath immortal eyes.',
        ],
        fr: [
          'De l’insolence... amusant. Le fil n’est pas encore tranché.',
          'Un triomphe éphémère sous des yeux immortels.',
        ],
      },
      ai_cast_spell: {
        en: [
          'We bend the marrow of chance itself.',
          'A whisper from the summit reshapes the deal.',
        ],
        fr: [
          'Nous courbons la moelle même du hasard.',
          'Un murmure du sommet remodèle la donne.',
        ],
      },
      player_cast_spell: {
        en: [
          'You tug at divine plumbing, mortal. Tread lightly.',
          'Borrowed fire burns bright—and fades swiftly.',
        ],
        fr: [
          'Tu tires sur la source divine, mortel. Avance prudemment.',
          'Le feu emprunté brille fort — et s’éteint vite.',
        ],
      },
      war_pot: {
        en: [
          'An impasse? Offer one card to the pyre and prove your worth.',
          'Double tribute upon the altar of fate.',
        ],
        fr: [
          'Une impasse ? Offre une carte au bûcher et prouve ta valeur.',
          'Double tribut sur l’autel du destin.',
        ],
      },
      poker_surge: {
        en: [
          'Chaos rends the veil—five destinies drawn in one thunderclap.',
          'Behold the tempest of five cards. Let fortune judge.',
        ],
        fr: [
          'Le Chaos déchire le voile — cinq destins tirés d’un seul coup de tonnerre.',
          'Contemple la tempête des cinq cartes. Que la fortune juge.',
        ],
      },
      chaos_backlash: {
        en: [
          'Hubris reaches its zenith—and Chaos strikes like lightning!',
          'The well revolts against unchecked pride.',
        ],
        fr: [
          'L’hubris atteint son zénith — et le Chaos frappe comme la foudre !',
          'La source se révolte contre l’orgueil démesuré.',
        ],
      },
      burn_room: {
        en: [
          'You sever the well itself?! Boldness worthy of ancient myth.',
          'The divine current recedes. Stand now on mortal nerve alone.',
        ],
        fr: [
          'Tu coupes la source elle-même ?! Une audace digne des mythes anciens.',
          'Le courant divin se retire. Tiens désormais par ton seul sang-froid.',
        ],
      },
      reality_snap: {
        en: [
          'The firmament inverts—the humble Two ascends the throne of Olympus!',
          'Order flips upon its axis. Witness the paradox.',
        ],
        fr: [
          'Le firmament s’inverse — le modeste Deux monte sur le trône de l’Olympe !',
          'L’ordre bascule sur son axe. Contemple le paradoxe.',
        ],
      },
      honest_game: {
        en: [
          'The magic returns to the heavens. Only mortal hands remain.',
          'Silence falls upon the well. Play true.',
        ],
        fr: [
          'La magie remonte aux cieux. Seules demeurent les mains mortelles.',
          'Le silence tombe sur le puits. Joue franc.',
        ],
      },
      sleight_spotted: {
        en: [
          'Nothing hides beneath the gaze of Olympus. Your deception is exposed.',
          'Mortal trickery before the Pantheon? Foolish.',
        ],
        fr: [
          'Rien ne se cache sous le regard de l’Olympe. Ta ruse est dévoilée.',
          'Une supercherie mortelle devant le Panthéon ? Insensé.',
        ],
      },
      sleight_ai_palmed: {
        en: [
          'A sleight older than Hermes himself.',
          'What mortals call luck, gods call design.',
        ],
        fr: [
          'Un tour plus ancien qu’Hermès lui-même.',
          'Ce que les mortels nomment chance, les dieux le nomment dessein.',
        ],
      },
      hat_toss: {
        en: [
          'Evenly balanced upon the golden scales. Cast the final token.',
          'One throw to tip the scales of Olympus.',
        ],
        fr: [
          'Parfait équilibre sur la balance d’or. Lance l’ultime offrande.',
          'Un seul lancer pour faire pencher l’Olympe.',
        ],
      },
      emote_received: {
        en: [
          'Your signal echoes across the marble halls.',
          'An intriguing spark from a bold mortal.',
        ],
        fr: [
          'Ton signe résonne dans les salles de marbre.',
          'Une étincelle curieuse venue d’un mortel audacieux.',
        ],
      },
      match_victory_ai: {
        en: [
          'The Pantheon endures unbroken. Return when your craft ascends.',
          'All cards return to Olympus in the end.',
        ],
        fr: [
          'Le Panthéon demeure invaincu. Reviens quand ton art s’élèvera.',
          'Toutes les cartes reviennent finalement à l’Olympe.',
        ],
      },
      match_victory_player: {
        en: [
          'Impossible... a mortal outplays the Old Gods. You have earned our awe.',
          'Take the laurel, challenger. Even Olympus remembers this table.',
        ],
        fr: [
          'Impossible... un mortel surclasse les Anciens Dieux. Tu gagnes notre respect.',
          'Prends le laurier, challenger. Même l’Olympe se souviendra de cette table.',
        ],
      },
    },
  },
};

export function getOriginalAiPersonality(difficulty: AIDifficulty): OriginalAiPersonalityProfile {
  return ORIGINAL_AI_PERSONALITIES[difficulty] || ORIGINAL_AI_PERSONALITIES.eliot;
}

export function pickOriginalAiChatBubble(params: {
  difficulty: AIDifficulty;
  trigger: OriginalAiChatTrigger;
  isFr: boolean;
  now: number;
  lastSpokenAt: number;
  lastLineText?: string | null;
  force?: boolean;
}): OriginalAiChatEvent | null {
  const { difficulty, trigger, isFr, now, lastSpokenAt, lastLineText, force = false } = params;
  const profile = getOriginalAiPersonality(difficulty);

  if (!force && now - lastSpokenAt < profile.minCooldownMs) {
    return null;
  }

  const weight = profile.triggerWeights[trigger] ?? 1;
  const effectiveChance = force ? 1 : Math.max(0.08, Math.min(0.98, profile.baseFrequency * weight));

  if (!force && Math.random() > effectiveChance) {
    return null;
  }

  const bank = profile.lines[trigger];
  const candidates = (isFr ? bank?.fr : bank?.en) || [];
  if (candidates.length === 0) return null;

  const filtered =
    candidates.length > 1 && lastLineText
      ? candidates.filter((line) => line !== lastLineText)
      : candidates;
  const chosen = filtered[Math.floor(Math.random() * filtered.length)] || candidates[0];

  return {
    id: `orig_chat_${difficulty}_${now}_${Math.random().toString(36).slice(2, 6)}`,
    difficulty,
    trigger,
    text: chosen,
    toneTag: isFr ? profile.toneTagFr : profile.toneTagEn,
    accentHex: profile.accentHex,
    durationMs: profile.durationMs,
    timestamp: now,
  };
}
