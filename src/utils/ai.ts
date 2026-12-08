import { Card, AIDifficulty, AmbientMode, SpellChainComboId, SpellChainEntry } from '../types/game';
import { calculateHandTotal, findSpellChainCombo, SPELL_CHAIN_COMBOS } from './cards';

export interface AIActionDecision {
  type: 'draw' | 'cut' | 'change_opponent' | 'change_own' | 'insight' | 'whispers' | 'play_event' | 'blink' | 'stand';
  targetCardId?: string;
  targetNewValue?: number;
  targetIsOpponent?: boolean;
  extraMagicWager?: number;
  reasoning: string;
}

interface DifficultyProfile {
  cutChance: number;
  insightChance: number;
  safeDcChance: number;
  attackDistanceCutoff: number;
  attackBias?: boolean;
  maxAttackWager: number;
  attackWagerFraction: number;
  minAttackAvailable: number;
  maxOwnWager: number;
  ownWagerFraction: number;
  minOwnAvailable: number;
}

const DIFFICULTY_PROFILES: Record<AIDifficulty, DifficultyProfile> = {
  quentin: {
    cutChance: 0.15,
    insightChance: 0.15,
    safeDcChance: 1.0,
    attackDistanceCutoff: 2,
    maxAttackWager: 0,
    attackWagerFraction: 0,
    minAttackAvailable: 9999,
    maxOwnWager: 0,
    ownWagerFraction: 0,
    minOwnAvailable: 9999,
  },
  eliot: {
    cutChance: 0.25,
    insightChance: 0.28,
    safeDcChance: 0.85,
    attackDistanceCutoff: 2,
    maxAttackWager: 50,
    attackWagerFraction: 0.15,
    minAttackAvailable: 300,
    maxOwnWager: 50,
    ownWagerFraction: 0.12,
    minOwnAvailable: 350,
  },
  penny: {
    cutChance: 0.38,
    insightChance: 0.45,
    safeDcChance: 0.65,
    attackDistanceCutoff: 3,
    maxAttackWager: 100,
    attackWagerFraction: 0.22,
    minAttackAvailable: 250,
    maxOwnWager: 100,
    ownWagerFraction: 0.18,
    minOwnAvailable: 300,
  },
  kady: {
    // Hedge witch guerrilla tactics: heavy opponent disruption and aggressive counter-play
    cutChance: 0.52,
    insightChance: 0.58,
    safeDcChance: 0.35,
    attackDistanceCutoff: 5,
    attackBias: true,
    maxAttackWager: 200,
    attackWagerFraction: 0.34,
    minAttackAvailable: 180,
    maxOwnWager: 100,
    ownWagerFraction: 0.20,
    minOwnAvailable: 260,
  },
  margo: {
    cutChance: 0.50,
    insightChance: 0.68,
    safeDcChance: 0.42,
    attackDistanceCutoff: 3,
    maxAttackWager: 200,
    attackWagerFraction: 0.32,
    minAttackAvailable: 200,
    maxOwnWager: 150,
    ownWagerFraction: 0.25,
    minOwnAvailable: 240,
  },
  julia: {
    cutChance: 0.60,
    insightChance: 0.80,
    safeDcChance: 0.28,
    attackDistanceCutoff: 4,
    maxAttackWager: 250,
    attackWagerFraction: 0.36,
    minAttackAvailable: 150,
    maxOwnWager: 200,
    ownWagerFraction: 0.30,
    minOwnAvailable: 200,
  },
  alice: {
    // Niffin-adjacent mastery: hyper-aggressive mana manipulation & high-risk/reward DC 15 swings
    cutChance: 0.72,
    insightChance: 0.88,
    safeDcChance: 0.12,
    attackDistanceCutoff: 6,
    attackBias: true,
    maxAttackWager: 300,
    attackWagerFraction: 0.48,
    minAttackAvailable: 100,
    maxOwnWager: 250,
    ownWagerFraction: 0.42,
    minOwnAvailable: 120,
  },
  dean_fogg: {
    cutChance: 0.74,
    insightChance: 0.94,
    safeDcChance: 0.15,
    attackDistanceCutoff: 4,
    maxAttackWager: 300,
    attackWagerFraction: 0.45,
    minAttackAvailable: 120,
    maxOwnWager: 250,
    ownWagerFraction: 0.38,
    minOwnAvailable: 150,
  },
  greek_gods: {
    cutChance: 0.85,
    insightChance: 1.0,
    safeDcChance: 0.0,
    attackDistanceCutoff: 99,
    attackBias: true,
    maxAttackWager: 300,
    attackWagerFraction: 0.75,
    minAttackAvailable: 50,
    maxOwnWager: 300,
    ownWagerFraction: 0.75,
    minOwnAvailable: 50,
  },
};

function decideGreekGodsAIAction(
  hand: Card[],
  ambientMagic: number,
  targetThreshold: number,
  hasCut: boolean,
  hasDrawn: boolean,
  hasManipulatedThisRound: boolean,
  hasInsightOnPlayer: boolean,
  playerHand: Card[],
  manipulationRound: number,
  ambientMode: AmbientMode,
  deckCount: number,
  hasUsedWhispers: boolean,
  spellChainEvents: SpellChainEntry[],
  triggeredCombos: SpellChainComboId[],
  topCutCard?: Card | null
): AIActionDecision {
  const aiEval = calculateHandTotal(hand);
  const playerEval = calculateHandTotal(playerHand);
  const aiDist = Math.abs(aiEval.total - targetThreshold);
  const playerDist = Math.abs(playerEval.total - targetThreshold);

  // PHASE 1: Greek Gods anticipate exact threshold & cut-pile card impact
  if (!hasDrawn && !hasCut) {
    if (topCutCard) {
      if (topCutCard.isJoker && topCutCard.jokerType === 'L') {
        return { type: 'draw', reasoning: 'Greek Gods avoid the Loss Joker resting atop the cut pile.' };
      }
      if (topCutCard.isJoker && topCutCard.jokerType === 'W') {
        return { type: 'cut', reasoning: 'Greek Gods anticipate victory and cut to seize a Win Joker.' };
      }
      if (topCutCard.isJoker && topCutCard.jokerType === 'S' && aiEval.hasLossJoker) {
        return { type: 'cut', reasoning: 'Greek Gods cut to neutralize a Loss Joker with Ember & Umber’s Scale.' };
      }
      if (topCutCard.isEvent && (topCutCard.ambientDelta || 0) < 0) {
        return {
          type: 'cut',
          reasoning: `Greek Gods cut to trigger ${topCutCard.eventTitle} and drain chamber magic.`,
        };
      }

      const simCutEval = calculateHandTotal([...hand, topCutCard]);
      const shiftedTarget = Math.max(10, Math.min(38, targetThreshold + (topCutCard.thresholdDelta || 0)));
      const cutDist = Math.abs(simCutEval.total - shiftedTarget);
      const estimatedDrawDist = Math.abs(aiEval.total + 5.5 - targetThreshold);

      if (cutDist <= 1 || cutDist < Math.min(aiDist, estimatedDrawDist)) {
        return {
          type: 'cut',
          reasoning: `Greek Gods calculate exact cut calibration (Δ${cutDist} vs Target ${shiftedTarget}).`,
        };
      }
    }

    if (hand.length < 3 || aiEval.total < targetThreshold - 4) {
      return { type: 'draw', reasoning: 'Greek Gods draw to maximize threshold alignment range.' };
    }
    return {
      type: topCutCard ? 'cut' : 'draw',
      reasoning: 'Greek Gods disrupt deck cadence to preserve divine threshold edge.',
    };
  }

  // PHASE 2: Manipulation Round — Aggressive ambient depletion & divine threshold precision
  if (hasManipulatedThisRound) {
    return { type: 'stand', reasoning: 'Greek Gods have already acted this manipulation step.' };
  }

  // 1. Aggressively play Event cards to deplete ambient magic, lock threshold, or complete Spell Chains
  const heldEvents = hand.filter((c) => c.isEvent);
  if (heldEvents.length > 0) {
    let bestEvent: Card | null = null;
    let bestEventScore = -Infinity;

    for (const evt of heldEvents) {
      const isEcho = Boolean(evt.eventTriggered);
      const rawAmb = evt.ambientDelta || 0;
      const effAmb = isEcho ? Math.trunc(rawAmb * 0.5) : rawAmb;
      const rawThr = evt.thresholdDelta || 0;
      const effThr = isEcho
        ? rawThr > 0
          ? Math.max(1, Math.round(rawThr * 0.5))
          : rawThr < 0
          ? Math.min(-1, Math.round(rawThr * 0.5))
          : 0
        : rawThr;

      const remainingHand = hand.filter((c) => c.id !== evt.id);
      const remTotal = calculateHandTotal(remainingHand).total;
      const shiftedTarget = Math.max(10, Math.min(38, targetThreshold + effThr));
      const newAiDist = Math.abs(remTotal - shiftedTarget);
      const newPlayerDist = Math.abs(playerEval.total - shiftedTarget);

      const matchedCombo = evt.eventKey
        ? findSpellChainCombo(spellChainEvents, evt.eventKey, triggeredCombos)
        : null;

      let score = 0;
      if (effAmb < 0) {
        score += Math.abs(effAmb) * 0.35 + 40;
      } else if (effAmb > 0) {
        score -= effAmb * 0.12;
      }

      score += (newPlayerDist - newAiDist - (playerDist - aiDist)) * 12;

      if (matchedCombo) {
        score += matchedCombo.bonusMagic > 0 ? 10 : 32;
        if (matchedCombo.targetNudgeToCaster > 0) score += 20;
        if (matchedCombo.nextTransmuteDcReduction > 0) score += 16;
      }

      if (effAmb <= 0 && aiDist <= playerDist) {
        score += 15;
      }

      if (score > bestEventScore) {
        bestEventScore = score;
        bestEvent = evt;
      }
    }

    if (bestEvent && (bestEventScore > 0 || (bestEvent.ambientDelta || 0) < 0)) {
      return {
        type: 'play_event',
        targetCardId: bestEvent.id,
        reasoning: `Greek Gods invoke ${bestEvent.eventTitle} to warp threshold resonance and drain mortal magic.`,
      };
    }
  }

  // If below 150 magic, still use Runic Whispers (50) if affordable to bleed final reserves
  if (ambientMagic < 150) {
    if (!hasUsedWhispers && deckCount > 0 && ambientMagic >= 50) {
      return {
        type: 'whispers',
        reasoning: 'Greek Gods channel 50 ambient magic for Runic Whispers to bleed remaining chamber reserves.',
      };
    }
    return { type: 'stand', reasoning: 'Chamber magic exhausted; Greek Gods demand revelation.' };
  }

  // 2. Unleashed Blink (500 Magic): Wipe opponent's strong hand & collapse room mana
  if (ambientMode === 'unleashed' && ambientMagic >= 500) {
    const canDrainToCollapse = ambientMagic <= 650 && aiDist <= playerDist;
    const playerThreatening = playerEval.hasWinJoker || playerDist <= 2 || playerDist < aiDist;
    if (playerThreatening || canDrainToCollapse) {
      return {
        type: 'blink',
        reasoning: 'Greek Gods channel 500 magic into Blink to shatter opponent calibration and collapse chamber mana.',
      };
    }
  }

  // 3. Optimal Threshold Anticipation: Compare every possible own-card & opponent-card transmutation
  const eligiblePlayerCards = playerHand.filter((c) => !c.isJoker && !c.isSurgedPokerRule && !c.isEvent);
  const eligibleOwnCards = hand.filter((c) => !c.isJoker && !c.isSurgedPokerRule && !c.isEvent);

  const availableExtra = Math.max(0, ambientMagic - 150);
  const maxAffordableWager = Math.min(300, Math.floor(availableExtra / 50) * 50);

  let bestMove: AIActionDecision | null = null;
  let bestScore = -Infinity;

  // Evaluate own card transmutations (aiming for exact Target Threshold)
  for (const card of eligibleOwnCards) {
    const neededVal = Math.max(1, Math.min(10, card.value + (targetThreshold - aiEval.total)));
    const candidates = Array.from(new Set([neededVal, Math.max(1, Math.min(10, card.value + 3)), Math.max(1, Math.min(10, card.value - 3))]));

    for (const nextVal of candidates) {
      if (nextVal === card.value) continue;
      const newTotal = aiEval.total - card.value + nextVal;
      const newAiDist = Math.abs(newTotal - targetThreshold);
      const valDiff = Math.abs(nextVal - card.value);
      const baseDC = valDiff <= 3 ? 10 : 15;

      let score = (aiDist - newAiDist) * 14 + (newAiDist === 0 ? 28 : 0) + (newAiDist < playerDist ? 16 : 0);
      score -= baseDC === 15 ? 7 : 0;

      if (ambientMagic <= 450 && newAiDist <= playerDist) {
        score += 18;
      }

      if (score > bestScore) {
        bestScore = score;
        bestMove = {
          type: 'change_own',
          targetCardId: card.id,
          targetNewValue: nextVal,
          targetIsOpponent: false,
          extraMagicWager: maxAffordableWager,
          reasoning: `Greek Gods decree exact threshold shift on own card (${card.value}→${nextVal}, Target ${targetThreshold}) with ${150 + maxAffordableWager} magic.`,
        };
      }
    }
  }

  // Evaluate opponent sabotage transmutations
  for (const card of eligiblePlayerCards) {
    const candidates = Array.from(
      new Set([
        card.value >= 6 ? 1 : 10,
        Math.max(1, Math.min(10, card.value + (playerEval.total >= targetThreshold ? -3 : 3))),
      ])
    );

    for (const nextVal of candidates) {
      if (nextVal === card.value) continue;
      const newPlayerTotal = playerEval.total - card.value + nextVal;
      const newPlayerDist = Math.abs(newPlayerTotal - targetThreshold);
      const valDiff = Math.abs(nextVal - card.value);
      const baseDC = valDiff <= 3 ? 10 : 15;

      let score =
        (newPlayerDist - playerDist) * 13 +
        (aiDist < newPlayerDist ? 16 : 0) -
        (baseDC === 15 ? 7 : 0);

      if (aiDist <= newPlayerDist && ambientMagic <= 500) {
        score += 22;
      }

      if (score > bestScore) {
        bestScore = score;
        bestMove = {
          type: 'change_opponent',
          targetCardId: card.id,
          targetNewValue: nextVal,
          targetIsOpponent: true,
          extraMagicWager: maxAffordableWager,
          reasoning: `Greek Gods channel ${150 + maxAffordableWager} magic to shatter mortal calibration (${card.value}→${nextVal}) and drain the chamber.`,
        };
      }
    }
  }

  if (bestMove && (bestScore > 4 || (aiDist <= playerDist && ambientMagic <= 550))) {
    return bestMove;
  }

  if (!hasInsightOnPlayer && ambientMagic >= 300) {
    return {
      type: 'insight',
      reasoning: 'Greek Gods channel 150 ambient magic for Insight to verify calibration and deplete the chamber.',
    };
  }

  if (!hasUsedWhispers && deckCount > 0 && ambientMagic >= 50) {
    return {
      type: 'whispers',
      reasoning: 'Greek Gods channel Runic Whispers to siphon another 50 ambient magic.',
    };
  }

  return (
    bestMove || {
      type: 'stand',
      reasoning: 'Greek Gods lock Olympian threshold dominance.',
    }
  );
}

export function decideAIAction(
  hand: Card[],
  ambientMagic: number,
  targetThreshold: number,
  hasCut: boolean,
  hasDrawn: boolean,
  hasManipulatedThisRound: boolean,
  hasInsightOnPlayer: boolean,
  playerHand: Card[],
  difficulty: AIDifficulty = 'penny',
  manipulationRound: number = 1,
  ambientMode: AmbientMode = 'unleashed',
  deckCount: number = 0,
  hasUsedWhispers: boolean = false,
  spellChainEvents: SpellChainEntry[] = [],
  triggeredCombos: SpellChainComboId[] = [],
  topCutCard?: Card | null
): AIActionDecision {
  if (difficulty === 'greek_gods') {
    return decideGreekGodsAIAction(
      hand,
      ambientMagic,
      targetThreshold,
      hasCut,
      hasDrawn,
      hasManipulatedThisRound,
      hasInsightOnPlayer,
      playerHand,
      manipulationRound,
      ambientMode,
      deckCount,
      hasUsedWhispers,
      spellChainEvents,
      triggeredCombos,
      topCutCard
    );
  }

  const profile = DIFFICULTY_PROFILES[difficulty] || DIFFICULTY_PROFILES.penny;
  const { total } = calculateHandTotal(hand);
  const diff = targetThreshold - total;

  // PHASE 1: Draw or Cut decisions (Every magician must either draw or cut)
  if (!hasDrawn && !hasCut) {
    if (hand.length < 3) {
      return { type: 'draw', reasoning: 'Drawing to reach foundational hand size.' };
    }

    if (total < targetThreshold - 5) {
      if (Math.random() < profile.cutChance) {
        return { type: 'cut', reasoning: 'Cutting the deck to alter the atmospheric flow.' };
      }
      return { type: 'draw', reasoning: 'Drawing a standard card to boost sum towards threshold.' };
    }

    if (Math.random() > profile.cutChance) {
      return { type: 'draw', reasoning: 'Drawing from standard deck.' };
    } else {
      return { type: 'cut', reasoning: 'Cutting deck pile.' };
    }
  }

  // PHASE 2: Manipulation Rounds (2 rounds of using ambient magic)
  if (hasManipulatedThisRound) {
    return { type: 'stand', reasoning: 'Already manipulated this round; holding steady.' };
  }

  // 0. Spell Chain Synergy: Invoke an Event card in hand (0 magic cost) to complete or initiate a Spell Chain
  const heldEvents = hand.filter((c) => c.isEvent);
  if (heldEvents.length > 0) {
    const comboCompleter = heldEvents.find(
      (c) => c.eventKey && Boolean(findSpellChainCombo(spellChainEvents, c.eventKey, triggeredCombos))
    );
    if (comboCompleter) {
      return {
        type: 'play_event',
        targetCardId: comboCompleter.id,
        reasoning: `Invoking Event card (${comboCompleter.eventTitle}) to complete a synergistic Spell Chain combo.`,
      };
    }

    // Check if AI holds both pieces of a combo or holds an un-triggered positive Event when magic is low
    const selfPairCard = heldEvents.find((c) =>
      heldEvents.some(
        (other) =>
          other.id !== c.id &&
          c.eventKey &&
          other.eventKey &&
          SPELL_CHAIN_COMBOS.some(
            (combo) =>
              !triggeredCombos.includes(combo.id) &&
              ((combo.pair[0] === c.eventKey && combo.pair[1] === other.eventKey) ||
                (combo.pair[1] === c.eventKey && combo.pair[0] === other.eventKey))
          )
      )
    );
    if (selfPairCard && manipulationRound === 1) {
      return {
        type: 'play_event',
        targetCardId: selfPairCard.id,
        reasoning: `Weaving ${selfPairCard.eventTitle} as the opening link of a Spell Chain pair.`,
      };
    }

    const helpfulEvent = heldEvents.find(
      (c) => !c.eventTriggered && (c.ambientDelta || 0) > 0 && (ambientMagic < 300 || Math.random() < 0.35)
    );
    if (helpfulEvent) {
      return {
        type: 'play_event',
        targetCardId: helpfulEvent.id,
        reasoning: `Invoking ${helpfulEvent.eventTitle} to replenish chamber ambient magic and seed the Spell Chain.`,
      };
    }
  }

  // Low-cost scrying option: Runic Whispers (50 Magic) when strategic planners have room
  const isScholarlyPlanner =
    difficulty === 'quentin' || difficulty === 'julia' || difficulty === 'alice' || difficulty === 'dean_fogg';
  if (
    isScholarlyPlanner &&
    !hasUsedWhispers &&
    deckCount > 0 &&
    ambientMagic >= 250 &&
    manipulationRound === 1 &&
    Math.random() < 0.14
  ) {
    return {
      type: 'whispers',
      reasoning: 'Channeling 50 ambient magic for Runic Whispers to inspect the bottom-most card of the deck.',
    };
  }

  // If ambient magic is too low for major arcane actions (< 150), AI must stand/pass
  if (ambientMagic < 150) {
    return { type: 'stand', reasoning: 'Insufficient ambient magic in chamber; standing.' };
  }

  // 1. Should AI use Insight to see player's score? (Costs 150 ambient magic)
  if (!hasInsightOnPlayer && ambientMagic >= 300) {
    if (Math.random() < profile.insightChance) {
      return {
        type: 'insight',
        reasoning: 'Channeling 150 ambient magic for Insight to perceive the opponent’s score.',
      };
    }
  }

  // 1b. High-cost Unleashed Strategic Pivot: Blink (500 Magic) to force opponent hand discard & redraw
  const playerEval = calculateHandTotal(playerHand);
  const playerDist = Math.abs(playerEval.total - targetThreshold);
  const aiDist = Math.abs(total - targetThreshold);

  const canUseBlink =
    ambientMode === 'unleashed' &&
    ambientMagic >= 500 &&
    (difficulty === 'margo' || difficulty === 'julia' || difficulty === 'alice' || difficulty === 'dean_fogg');

  if (canUseBlink) {
    const playerHasWinThreat = hasInsightOnPlayer && playerEval.hasWinJoker;
    const isDesperatePivot =
      (playerDist <= 2 && aiDist >= 5 && ambientMagic >= 650) ||
      (manipulationRound === 2 && playerDist < aiDist && aiDist >= 4 && ambientMagic >= 600);
    const blinkChance = difficulty === 'dean_fogg' ? 0.55 : difficulty === 'alice' ? 0.45 : 0.3;

    if ((playerHasWinThreat || isDesperatePivot) && Math.random() < blinkChance) {
      return {
        type: 'blink',
        reasoning: 'Channeling 500 ambient magic for Blink to force opponent to discard and redraw their hand.',
      };
    }
  }

  // 2. Try to change one of the opponent's (player's) cards!
  const eligiblePlayerCards = playerHand.filter((c) => !c.isJoker && !c.isSurgedPokerRule && !c.isEvent);
  const eligibleOwnCards = hand.filter((c) => !c.isJoker && !c.isSurgedPokerRule && !c.isEvent);

  const shouldAttackOpponent =
    eligiblePlayerCards.length > 0 &&
    (playerDist <= profile.attackDistanceCutoff ||
      playerDist < aiDist ||
      Boolean(profile.attackBias && Math.random() < 0.65));

  if (shouldAttackOpponent && eligiblePlayerCards.length > 0) {
    // High-value or extreme cards targeted by Kady/Alice/Dean Fogg
    const sortedPlayerCards = [...eligiblePlayerCards].sort((a, b) => b.value - a.value);
    const targetCard =
      profile.attackBias || difficulty === 'dean_fogg'
        ? sortedPlayerCards[0]
        : eligiblePlayerCards[Math.floor(Math.random() * eligiblePlayerCards.length)];

    const preferSafeDC = Math.random() < profile.safeDcChance;

    let targetNewValue = 1;
    if (preferSafeDC) {
      // Difference <= 3 (DC 10)
      const offset = playerEval.total >= targetThreshold ? -3 : 3;
      targetNewValue = Math.max(1, Math.min(10, targetCard.value + offset));
      if (targetNewValue === targetCard.value) {
        targetNewValue = targetCard.value >= 5 ? targetCard.value - 2 : targetCard.value + 2;
      }
    } else {
      // High-risk/reward disruption (Difference >= 4, DC 15)
      targetNewValue = targetCard.value >= 6 ? 1 : 10;
    }

    let extraMagicWager = 0;
    const availableExtra = Math.max(0, ambientMagic - 150);
    if (availableExtra >= profile.minAttackAvailable && profile.maxAttackWager > 0) {
      extraMagicWager = Math.min(
        profile.maxAttackWager,
        Math.floor((availableExtra * profile.attackWagerFraction) / 50) * 50
      );
    }

    return {
      type: 'change_opponent',
      targetCardId: targetCard.id,
      targetNewValue,
      targetIsOpponent: true,
      extraMagicWager,
      reasoning: `Channeling ${150 + extraMagicWager} ambient magic (+${extraMagicWager} wager for -${Math.floor(extraMagicWager / 50)} DC) to disrupt opponent's card (Targeting ${targetNewValue}).`,
    };
  }

  // 3. Alternatively, change AI's own card to get closer to threshold
  if (Math.abs(diff) >= 2 && eligibleOwnCards.length > 0) {
    let bestCard: Card | null = null;
    let bestTargetValue = 1;

    for (const card of eligibleOwnCards) {
      const desiredVal = Math.max(1, Math.min(10, card.value + diff));
      if (desiredVal !== card.value) {
        bestCard = card;
        bestTargetValue = desiredVal;
        break;
      }
    }

    if (bestCard) {
      let extraMagicWager = 0;
      const availableExtra = Math.max(0, ambientMagic - 150);
      if (availableExtra >= profile.minOwnAvailable && profile.maxOwnWager > 0) {
        extraMagicWager = Math.min(
          profile.maxOwnWager,
          Math.floor((availableExtra * profile.ownWagerFraction) / 50) * 50
        );
      }

      return {
        type: 'change_own',
        targetCardId: bestCard.id,
        targetNewValue: bestTargetValue,
        targetIsOpponent: false,
        extraMagicWager,
        reasoning: `Channeling ${150 + extraMagicWager} ambient magic (+${extraMagicWager} wager for -${Math.floor(extraMagicWager / 50)} DC) to tune own card to ${bestTargetValue}.`,
      };
    }
  }

  // Stand / Pass
  return {
    type: 'stand',
    reasoning: `Holding focus${manipulationRound === 2 ? ' on final manipulation round' : ''} and conserving chamber magic.`,
  };
}
