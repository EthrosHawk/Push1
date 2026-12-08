export type DecayComplexityTier = 1 | 2 | 3;

export interface ArcaneTableDecayState {
  decayLevel: number; // 0..1 continuous decay intensity
  decayTier: DecayComplexityTier; // 1 (nascent) | 2 (fraying) | 3 (fractured)
  magicRatio: number; // 0..1 current ambient/max
  effectiveStress: number; // 0..1 arcane stress aura intensity
}

interface ComputeArcaneTableDecayParams {
  currentRound: number;
  ambientMagic: number;
  maxAmbient: number;
  isSurging: boolean;
  matchArcaneStrain?: number;
  totalMagicConsumed?: number;
}

export function computeArcaneTableDecayLevel({
  currentRound,
  ambientMagic,
  maxAmbient,
  isSurging,
  matchArcaneStrain = 0,
  totalMagicConsumed = 0,
}: ComputeArcaneTableDecayParams): ArcaneTableDecayState {
  const safeMax = Math.max(1, maxAmbient);
  const magicRatio = Math.max(0, Math.min(1, ambientMagic / safeMax));
  const depletionFactor = 1 - magicRatio;

  const arcaneStress = Math.max(
    0,
    Math.min(1, magicRatio < 0.42 ? (0.42 - magicRatio) / 0.42 : 0)
  );
  const effectiveStress = Math.min(1, arcaneStress * (isSurging ? 1.2 : 1));

  const consumptionNorm = Math.max(
    0,
    Math.min(1, totalMagicConsumed / Math.max(480, safeMax * 0.92))
  );

  const baseRoundDecay =
    currentRound <= 1
      ? Math.min(0.24, matchArcaneStrain * 0.025)
      : currentRound === 2
      ? 0.42 + Math.min(0.2, matchArcaneStrain * 0.02)
      : Math.min(1, 0.72 + (currentRound - 3) * 0.08 + Math.min(0.16, depletionFactor * 0.16));

  const rawDecay = Math.max(consumptionNorm, baseRoundDecay * 0.6 + consumptionNorm * 0.4);
  const surgeBoost = isSurging ? 0.08 : 0;
  const decayLevel = Math.max(0, Math.min(1, rawDecay + surgeBoost));

  const decayTier: DecayComplexityTier =
    decayLevel >= 0.62 || currentRound >= 3
      ? 3
      : decayLevel >= 0.3 || currentRound === 2
      ? 2
      : 1;

  return {
    decayLevel,
    decayTier,
    magicRatio,
    effectiveStress,
  };
}
