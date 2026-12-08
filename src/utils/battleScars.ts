import { BattleScar, BattleScarVariant, Card, MagicDiscipline } from '../types/game';

export type BattleScarZone =
  | 'deck_to_bottom'
  | 'deck_to_top'
  | 'cut_to_bottom'
  | 'cut_to_top'
  | 'bottom_hand'
  | 'top_hand'
  | 'center_clash';

export type CardPlayScarTrigger =
  | 'draw'
  | 'cut'
  | 'event_draw'
  | 'event_cast'
  | 'transmute'
  | 'transmute_fail'
  | 'exorcism'
  | 'exorcism_fail'
  | 'blink'
  | 'round_clash';

export const MAX_BATTLE_SCARS = 28;

export interface ComputeStrainIntensityParams {
  currentRound: number;
  ambientMagic: number;
  maxAmbient: number;
  isSurging: boolean;
  accumulatedArcaneStrain: number;
  decayLevel: number;
  effectiveStress: number;
}

export function computeArcaneStrainIntensity({
  currentRound,
  ambientMagic,
  maxAmbient,
  isSurging,
  accumulatedArcaneStrain,
  decayLevel,
  effectiveStress,
}: ComputeStrainIntensityParams): number {
  const safeMax = Math.max(1, maxAmbient);
  const magicRatio = Math.max(0, Math.min(1, ambientMagic / safeMax));
  const depletionStress = Math.max(0, (0.68 - magicRatio) / 0.68);
  const strainNorm = Math.max(0, Math.min(1, accumulatedArcaneStrain / 7.2));
  const roundHeat = currentRound >= 3 ? 0.82 : currentRound === 2 ? 0.48 : 0.14;

  const base = Math.max(
    decayLevel * 0.92,
    strainNorm * 0.88,
    depletionStress * 0.86,
    effectiveStress * 0.95,
    roundHeat * 0.68
  );

  return Math.max(0, Math.min(1, base + (isSurging ? 0.2 : 0)));
}

export function shouldCardLeaveScar(
  card: Pick<Card, 'value' | 'isEvent' | 'isJoker' | 'isTransmuted'> | null | undefined,
  trigger: CardPlayScarTrigger,
  strainIntensity: number,
  currentRound: number,
  isSurging: boolean
): boolean {
  // Spell backlash failures reliably scar the tabletop
  if (trigger === 'transmute_fail' || trigger === 'exorcism_fail') {
    return strainIntensity >= 0.12 || currentRound >= 1;
  }

  // Intense rounds (high arcane strain): any card played leaves lingering marks
  if (strainIntensity >= 0.34 || isSurging) return true;
  if (currentRound >= 2 && strainIntensity >= 0.25) return true;

  // High-voltage magical actions still sear the table at moderate strain
  const isVolatilePlay =
    trigger === 'event_cast' ||
    trigger === 'event_draw' ||
    trigger === 'exorcism' ||
    trigger === 'blink' ||
    (trigger === 'transmute' && strainIntensity >= 0.18);

  if (isVolatilePlay && strainIntensity >= 0.16) return true;

  if (card && strainIntensity >= 0.2) {
    if (card.isEvent || card.isJoker || card.isTransmuted || card.value >= 9) {
      return true;
    }
  }

  return false;
}

const ZONE_BOUNDS: Record<
  BattleScarZone,
  { minX: number; maxX: number; minY: number; maxY: number }
> = {
  deck_to_bottom: { minX: 20, maxX: 46, minY: 46, maxY: 76 },
  deck_to_top: { minX: 20, maxX: 46, minY: 22, maxY: 50 },
  cut_to_bottom: { minX: 54, maxX: 80, minY: 46, maxY: 76 },
  cut_to_top: { minX: 54, maxX: 80, minY: 22, maxY: 50 },
  bottom_hand: { minX: 26, maxX: 74, minY: 66, maxY: 85 },
  top_hand: { minX: 26, maxX: 74, minY: 14, maxY: 33 },
  center_clash: { minX: 28, maxX: 72, minY: 33, maxY: 67 },
};

function pickScarVariant(
  trigger: CardPlayScarTrigger,
  card?: Pick<Card, 'discipline' | 'isEvent' | 'isJoker' | 'jokerType'> | null
): BattleScarVariant {
  const r = Math.random();
  if (trigger === 'event_cast' || trigger === 'event_draw' || card?.isEvent) {
    return r < 0.56 ? 'sigil_brand' : r < 0.84 ? 'scorch_mark' : 'ember_slash';
  }
  if (trigger === 'exorcism_fail') {
    return r < 0.55 ? 'claw_scratches' : r < 0.85 ? 'ember_slash' : 'scorch_mark';
  }
  if (trigger === 'exorcism' || (card?.isJoker && card.jokerType === 'L')) {
    return r < 0.52 ? 'claw_scratches' : r < 0.82 ? 'sigil_brand' : 'ember_slash';
  }
  if (trigger === 'blink' || trigger === 'cut') {
    return r < 0.48 ? 'claw_scratches' : r < 0.78 ? 'ember_slash' : 'scorch_mark';
  }
  if (trigger === 'transmute_fail') {
    return r < 0.52 ? 'scorch_mark' : r < 0.82 ? 'ember_slash' : 'sigil_brand';
  }
  if (trigger === 'transmute') {
    return r < 0.45 ? 'scorch_mark' : r < 0.78 ? 'sigil_brand' : 'ember_slash';
  }
  if (card?.discipline === 'physical') {
    return r < 0.5 ? 'claw_scratches' : r < 0.8 ? 'ember_slash' : 'scorch_mark';
  }
  if (r < 0.34) return 'scorch_mark';
  if (r < 0.64) return 'claw_scratches';
  if (r < 0.84) return 'ember_slash';
  return 'sigil_brand';
}

export function resolveBattleScarCause(
  trigger: CardPlayScarTrigger,
  card?: Pick<Card, 'eventTitle' | 'eventTitleFr'> | null
): { causeEn: string; causeFr: string } {
  switch (trigger) {
    case 'transmute_fail':
      return {
        causeEn: 'Transmutation Failure',
        causeFr: 'Échec de Transmutation',
      };
    case 'transmute':
      return {
        causeEn: 'Card Transmutation',
        causeFr: 'Transmutation de Carte',
      };
    case 'event_cast':
      return card?.eventTitle
        ? {
            causeEn: card.eventTitle,
            causeFr: card.eventTitleFr || card.eventTitle,
          }
        : {
            causeEn: 'Arcane Event Cast',
            causeFr: 'Événement Arcanique',
          };
    case 'event_draw':
      return card?.eventTitle
        ? {
            causeEn: `${card.eventTitle} Surge`,
            causeFr: `Déferlement : ${card.eventTitleFr || card.eventTitle}`,
          }
        : {
            causeEn: 'Event Card Surge',
            causeFr: 'Déferlement d’Événement',
          };
    case 'exorcism':
      return {
        causeEn: 'Joker Exorcism',
        causeFr: 'Exorcisme de Joker',
      };
    case 'exorcism_fail':
      return {
        causeEn: 'Exorcism Failure',
        causeFr: 'Échec d’Exorcisme',
      };
    case 'blink':
      return {
        causeEn: 'Blink Spell Redraw',
        causeFr: 'Sort de Clignement',
      };
    case 'cut':
      return {
        causeEn: 'High-Strain Deck Cut',
        causeFr: 'Coupe sous Haute Tension',
      };
    case 'draw':
      return {
        causeEn: 'High-Strain Draw',
        causeFr: 'Pioche sous Haute Tension',
      };
    case 'round_clash':
      return {
        causeEn: 'Arcane Showdown Clash',
        causeFr: 'Choc de Confrontation',
      };
  }
}

export interface CreateBattleScarParams {
  round: number;
  zone: BattleScarZone;
  trigger: CardPlayScarTrigger;
  strainIntensity: number;
  card?: Pick<
    Card,
    'discipline' | 'isEvent' | 'isJoker' | 'jokerType' | 'eventTitle' | 'eventTitleFr'
  > | null;
  existingScars?: BattleScar[];
  causeEn?: string;
  causeFr?: string;
}

export function createBattleScar({
  round,
  zone,
  trigger,
  strainIntensity,
  card,
  existingScars = [],
  causeEn,
  causeFr,
}: CreateBattleScarParams): BattleScar {
  const bounds = ZONE_BOUNDS[zone] || ZONE_BOUNDS.center_clash;

  // Pick candidate coordinates that avoid heavy direct stacking with recent scars
  let bestX = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
  let bestY = bounds.minY + Math.random() * (bounds.maxY - bounds.minY);
  let bestDistSq = -1;

  const recentScars = existingScars.slice(-12);
  for (let attempt = 0; attempt < 6; attempt++) {
    const cx = bounds.minX + Math.random() * (bounds.maxX - bounds.minX);
    const cy = bounds.minY + Math.random() * (bounds.maxY - bounds.minY);
    let nearestSq = Infinity;
    for (const s of recentScars) {
      const dx = s.xPct - cx;
      const dy = s.yPct - cy;
      const dSq = dx * dx + dy * dy;
      if (dSq < nearestSq) nearestSq = dSq;
    }
    if (nearestSq > bestDistSq) {
      bestDistSq = nearestSq;
      bestX = cx;
      bestY = cy;
    }
    if (nearestSq >= 110) break;
  }

  const discipline: MagicDiscipline = card?.discipline || 'knowledge';
  const variant = pickScarVariant(trigger, card);
  const clampedIntensity = Math.max(0.32, Math.min(1, strainIntensity));
  const resolvedCause = resolveBattleScarCause(trigger, card);

  return {
    id: `scar_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
    round,
    variant,
    discipline,
    xPct: Math.round(bestX * 10) / 10,
    yPct: Math.round(bestY * 10) / 10,
    rotationDeg: Math.round((Math.random() * 68 - 34) * 10) / 10,
    scale: Math.round((0.82 + clampedIntensity * 0.44 + Math.random() * 0.16) * 100) / 100,
    intensity: clampedIntensity,
    seed: Math.floor(Math.random() * 100000) + 1,
    createdAt: Date.now(),
    causeEn: causeEn ?? resolvedCause.causeEn,
    causeFr: causeFr ?? resolvedCause.causeFr,
  };
}
