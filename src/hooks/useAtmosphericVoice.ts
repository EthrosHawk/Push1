import { useEffect, useRef, useState } from 'react';
import { GamePhase } from '../types/game';
import { AtmosphericVoiceEvent, soundEngine } from '../utils/audio';

interface UseAtmosphericVoiceOptions {
  phase: GamePhase;
  ambientMagic: number;
  maxAmbient: number;
  isSurging: boolean;
  isPassAndPlayShieldActive: boolean;
  language: 'en' | 'fr';
}

type MagicTier = 'low' | 'mid' | 'high';

function getMagicTier(norm: number): MagicTier {
  if (norm < 0.4) return 'low';
  if (norm < 0.7) return 'mid';
  return 'high';
}

export function useAtmosphericVoice({
  phase,
  ambientMagic,
  maxAmbient,
  isSurging,
  isPassAndPlayShieldActive,
  language,
}: UseAtmosphericVoiceOptions) {
  const [lastVoiceEvent, setLastVoiceEvent] = useState<AtmosphericVoiceEvent | null>(null);
  const safeMax = Math.max(1, maxAmbient);
  const norm = Math.max(0, Math.min(safeMax, ambientMagic)) / safeMax;
  const currentTier = getMagicTier(norm);
  const prevTierRef = useRef<MagicTier>(currentTier);
  const prevSurgingRef = useRef<boolean>(isSurging);

  // Sync spoken voice language
  useEffect(() => {
    soundEngine.setLanguage(language);
  }, [language]);

  // Register listener on SoundEngine atmospheric voice hook
  useEffect(() => {
    const unsubscribe = soundEngine.registerVoiceHook((evt) => {
      setLastVoiceEvent(evt);
    });
    return unsubscribe;
  }, []);

  // Activate randomized atmospheric voice loop only during live unshielded duel phases
  const isDuelActive =
    !isPassAndPlayShieldActive &&
    (phase === 'PHASE_DRAW' ||
      phase === 'PHASE_MANIPULATE' ||
      phase === 'PHASE_REVEAL' ||
      phase === 'ROUND_OVER');

  useEffect(() => {
    soundEngine.setAtmosphericVoiceActive(isDuelActive);
    return () => {
      soundEngine.setAtmosphericVoiceActive(false);
    };
  }, [isDuelActive]);

  // React to sharp ambient magic tier drops or surges with fitting haunted voice lines
  useEffect(() => {
    const prevTier = prevTierRef.current;
    const prevSurging = prevSurgingRef.current;
    prevTierRef.current = currentTier;
    prevSurgingRef.current = isSurging;

    if (!isDuelActive) return;

    if (isSurging && !prevSurging) {
      soundEngine.triggerAtmosphericVoiceLine(currentTier === 'low' ? 'whisper' : 'laughter');
      return;
    }

    if (prevTier !== currentTier) {
      if (currentTier === 'low') {
        soundEngine.triggerAtmosphericVoiceLine('whisper');
      } else if (currentTier === 'high') {
        soundEngine.triggerAtmosphericVoiceLine('laughter');
      } else {
        soundEngine.triggerAtmosphericVoiceLine('incantation');
      }
    }
  }, [currentTier, isSurging, isDuelActive]);

  return { lastVoiceEvent };
}
