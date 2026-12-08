// Web Audio API Synthesizer for "Push: The Magicians Ambient Card Duel"
import {
  ArenaId,
  ArenaWeatherChoice,
  BurnRoomWeather,
  Card,
  GamePhase,
  MagicDiscipline,
  MagicalEmoteId,
  SoundscapePresetId,
} from '../types/game';

export type ResolvedWeatherAudioKind =
  | 'snowing'
  | 'christmas'
  | 'library_dust'
  | 'fillory_rays'
  | 'neitherlands_rain'
  | 'candlelight'
  | 'fire'
  | 'lightning';

export function resolveWeatherAudioKind(
  weatherChoice: ArenaWeatherChoice,
  arena: ArenaId = 'brakebills_mahogany',
  overrideWeather?: BurnRoomWeather | null
): ResolvedWeatherAudioKind {
  if (overrideWeather === 'snow') return 'snowing';
  if (overrideWeather === 'rain') return 'neitherlands_rain';
  if (overrideWeather === 'fire') return 'fire';
  if (overrideWeather === 'lightning') return 'lightning';

  if (weatherChoice !== 'auto') {
    return weatherChoice;
  }

  switch (arena) {
    case 'neitherlands_plaza':
      return 'neitherlands_rain';
    case 'order_library':
      return 'library_dust';
    case 'fillory_clearing':
    case 'castle_whitespire':
      return 'fillory_rays';
    case 'welters_arena':
      return 'lightning';
    case 'dean_foggs_office':
    case 'brakebills_mahogany':
    default:
      return 'candlelight';
  }
}

const AUDIO_PREFS_KEY = 'brakebills_push_audio_prefs_v1';

export interface SoundscapePresetMeta {
  id: SoundscapePresetId;
  name: string;
  nameFr: string;
  cues: string;
  cuesFr: string;
  description: string;
  descriptionFr: string;
  badgeGlow: string;
}

export const SOUNDSCAPE_PRESETS: SoundscapePresetMeta[] = [
  {
    id: 'brakebills_library',
    name: 'Brakebills Library',
    nameFr: 'Bibliothèque de Brakebills',
    cues: 'Book rustling · Aisle air · Muffled whispers',
    cuesFr: 'Bruissement de livres · Souffle d’allée · Murmures',
    description: 'Vaulted quiet stacks layered with turning parchment, dusty aisle resonance, and faint murmurs.',
    descriptionFr: 'Rayonnages silencieux ponctués de pages tournées, résonance d’allée et chuchotements spectraux.',
    badgeGlow: 'border-amber-500/60 text-amber-300 bg-amber-950/50',
  },
  {
    id: 'neitherlands',
    name: 'Neitherlands Plaza',
    nameFr: 'Place des Terres du Milieu',
    cues: 'Fountain mist · Ethereal plaza chimes',
    cuesFr: 'Brume de fontaine · Carillons éthérés',
    description: 'Infinite marble plaza acoustics with cascading fountain shimmer, wide echo, and distant bells.',
    descriptionFr: 'Place de marbre infinie mêlant brume de fontaines, vaste écho et carillons lointains.',
    badgeGlow: 'border-indigo-400/65 text-indigo-200 bg-indigo-950/50',
  },
  {
    id: 'physical_cottage',
    name: 'Physical Cottage',
    nameFr: 'Cottage des Physiciens',
    cues: 'Crackling hearth · Nocturnal wind',
    cuesFr: 'Feu crépitant · Vent nocturne',
    description: 'Cozy timber hearth rumbling with popping embers while autumn wind sighs across the porch.',
    descriptionFr: 'Foyer chaleureux aux braises crépitantes tandis que le vent nocturne souffle dehors.',
    badgeGlow: 'border-orange-400/65 text-orange-200 bg-orange-950/50',
  },
  {
    id: 'fillory_glade',
    name: 'Fillory Wilderness',
    nameFr: 'Contrées Sauvages de Fillory',
    cues: 'Whispering canopy · Woodland wind harp',
    cuesFr: 'Canopée murmurante · Harpe féerique',
    description: 'Untamed Fillorian wilds layered with breezy forest leaves, emerald breeze, and faerie harp notes.',
    descriptionFr: 'Contrées sauvages de Fillory mêlant feuillages enivrants, brise forestière et harpe féerique.',
    badgeGlow: 'border-emerald-400/65 text-emerald-200 bg-emerald-950/50',
  },
  {
    id: 'festive_cheer',
    name: 'Festive Cheer',
    nameFr: 'Joie des Fêtes',
    cues: 'Sleigh bells · Holiday chimes · Warm hearth',
    cuesFr: 'Grelots de traîneau · Carillons · Foyer d’hiver',
    description: 'Crisp brass sleigh bells, warm solstice hearth glow, and joyful holiday chimes.',
    descriptionFr: 'Grelots de traîneau cristallins, chaleur du foyer d’hiver et carillons festifs.',
    badgeGlow: 'border-rose-400/70 text-rose-200 bg-gradient-to-br from-rose-950/60 to-emerald-950/50',
  },
];

export type AtmosphericVoiceCategory = 'whisper' | 'incantation' | 'laughter';

export interface AtmosphericVoiceEvent {
  category: AtmosphericVoiceCategory;
  text: string;
  textFr: string;
  ambientNorm: number;
  timestamp: number;
}

export type AtmosphericVoiceHook = (event: AtmosphericVoiceEvent) => void;

interface VoiceLineEntry {
  text: string;
  textFr: string;
}

const BRAKEBILLS_VOICE_BANK: Record<AtmosphericVoiceCategory, VoiceLineEntry[]> = {
  whisper: [
    {
      text: 'Quiet... the stacks remember...',
      textFr: 'Silence... les rayonnages se souviennent...',
    },
    {
      text: 'The ambient well runs thin...',
      textFr: 'La réserve ambiante s’amenuise...',
    },
    {
      text: 'Something waits between the shelves...',
      textFr: 'Quelque chose veille entre les rayons...',
    },
    {
      text: 'Careful... the wards are thinning...',
      textFr: 'Prudence... les sceaux s’effilochent...',
    },
    {
      text: 'Do you hear the library breathing?',
      textFr: 'Entends-tu la bibliothèque respirer ?',
    },
  ],
  incantation: [
    {
      text: 'Veritas umbra... hold the weave...',
      textFr: 'Veritas umbra... maintiens la trame...',
    },
    {
      text: 'Circumstances bend the casting...',
      textFr: 'Les circonstances courbent le sort...',
    },
    {
      text: 'By Ember’s horn and Umber’s shadow...',
      textFr: 'Par la corne d’Ember et l’ombre d’Umber...',
    },
    {
      text: 'Aetheris nexus... steady the balance...',
      textFr: 'Aetheris nexus... stabilise l’équilibre...',
    },
    {
      text: 'Lux arcana... bind the threshold...',
      textFr: 'Lux arcana... scelle le seuil...',
    },
  ],
  laughter: [
    {
      text: 'Heh... oh, such fragile wardwork...',
      textFr: 'Heh... un sortilège si fragile...',
    },
    {
      text: 'Careful, magician... it wants to spark...',
      textFr: 'Prends garde, magicien... l’étincelle gronde...',
    },
    {
      text: 'Mmm... feel the edges fray...',
      textFr: 'Mmm... sens les bords se déchirer...',
    },
    {
      text: 'Oh, how delightfully reckless...',
      textFr: 'Oh, quelle délicieuse imprudence...',
    },
    {
      text: 'Heh... power always demands a price...',
      textFr: 'Heh... la puissance exige toujours un prix...',
    },
  ],
};

export interface GraveyardEchoEvent {
  text: string;
  textFr: string;
  sourceCard?: Card;
  graveyardCount: number;
  timestamp: number;
}

export type GraveyardEchoHook = (event: GraveyardEchoEvent) => void;

type GraveyardEchoCategory =
  | 'general'
  | 'event'
  | 'joker_loss'
  | 'joker_win'
  | 'joker_scale'
  | MagicDiscipline;

const GRAVEYARD_ECHO_BANK: Record<GraveyardEchoCategory, VoiceLineEntry[]> = {
  general: [
    {
      text: 'From the cut pile... discarded ink still breathes...',
      textFr: 'Depuis la défausse... l’encre rejetée respire encore...',
    },
    {
      text: 'What was cast aside remembers your hand...',
      textFr: 'Ce qui fut écarté se souvient de ta main...',
    },
    {
      text: 'Listen... embers stir beneath the cut pile...',
      textFr: 'Écoute... des braises frémissent sous la pile de coupe...',
    },
  ],
  event: [
    {
      text: 'Ash of a spent omen drifts back to the table...',
      textFr: 'La cendre d’un présage consommé revient sur la table...',
    },
    {
      text: 'The burned event still hums in the graveyard...',
      textFr: 'L’événement consumé bourdonne encore au cimetière...',
    },
  ],
  joker_loss: [
    {
      text: 'A moth-wing beats beneath the discarded cards...',
      textFr: 'Une aile de phalène bat sous les cartes défaussées...',
    },
    {
      text: 'The Void whispers from the grave... do not wake it...',
      textFr: 'Le Néant chuchote depuis la tombe... ne l’éveille pas...',
    },
  ],
  joker_win: [
    {
      text: 'Antlers in mist... a crown sleeps in the cut pile...',
      textFr: 'Bois dans la brume... une couronne dort dans la défausse...',
    },
    {
      text: 'A faint chime of Fillorian grace lingers below...',
      textFr: 'Un carillon de grâce fillorienne persiste en dessous...',
    },
  ],
  joker_scale: [
    {
      text: 'Two rams breathe in unison beneath the ash...',
      textFr: 'Deux béliers respirent à l’unisson sous la cendre...',
    },
  ],
  physical: [
    {
      text: 'Cold iron and scorched brass rattle in the grave...',
      textFr: 'Fer froid et laiton brûlé cliquettent dans la tombe...',
    },
  ],
  knowledge: [
    {
      text: 'Torn vellum pages turn inside the discard stack...',
      textFr: 'Des pages de vélin déchirées tournent dans la défausse...',
    },
  ],
  illusion: [
    {
      text: 'A fractured mirror sighs beneath the cut pile...',
      textFr: 'Un miroir fêlé soupire sous la pile de coupe...',
    },
  ],
  enchantment: [
    {
      text: 'Velvet bindings unravel softly in the graveyard...',
      textFr: 'Des liens de velours se dénouent doucement au cimetière...',
    },
  ],
  natural: [
    {
      text: 'Dry roots and winter moss rustle among spent cards...',
      textFr: 'Racines sèches et mousse d’hiver bruissent sous les cartes...',
    },
  ],
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private musicMuted: boolean = false;
  private sfxMuted: boolean = false;
  private soundscapePreset: SoundscapePresetId = 'brakebills_library';
  private whisperVolume: number = 0.7;
  private whisperPitch: number = 1.0;
  private lastWhisperPreviewMs: number = 0;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBuffer: Uint8Array<ArrayBuffer> | null = null;
  private waveBuffer: Uint8Array<ArrayBuffer> | null = null;
  private soundscapeListeners = new Set<(preset: SoundscapePresetId) => void>();

  private visibilitySuspendRegistered: boolean = false;
  private suspendedByVisibility: boolean = false;

  constructor() {
    this.loadPrefs();
    this.attachVisibilitySuspendListener();
  }

  private attachVisibilitySuspendListener() {
    if (this.visibilitySuspendRegistered || typeof document === 'undefined') return;
    this.visibilitySuspendRegistered = true;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        if (this.ctx.state === 'running') {
          this.suspendedByVisibility = true;
          this.ctx.suspend().catch(() => {});
        }
      } else if (this.suspendedByVisibility) {
        this.suspendedByVisibility = false;
        if (!this.isMuted && this.userGestureObserved && this.ctx.state === 'suspended') {
          this.ctx.resume().then(() => this.handleContextResumed()).catch(() => {});
        }
      }
    });
  }

  private loadPrefs() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      const raw = window.localStorage.getItem(AUDIO_PREFS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        musicMuted?: boolean;
        sfxMuted?: boolean;
        soundscapePreset?: SoundscapePresetId;
        whisperVolume?: number;
        whisperPitch?: number;
      };
      this.musicMuted = Boolean(parsed.musicMuted);
      this.sfxMuted = Boolean(parsed.sfxMuted);
      this.isMuted = this.musicMuted && this.sfxMuted;
      if (
        parsed.soundscapePreset === 'brakebills_library' ||
        parsed.soundscapePreset === 'neitherlands' ||
        parsed.soundscapePreset === 'physical_cottage' ||
        parsed.soundscapePreset === 'fillory_glade' ||
        parsed.soundscapePreset === 'festive_cheer'
      ) {
        this.soundscapePreset = parsed.soundscapePreset;
      }
      if (typeof parsed.whisperVolume === 'number' && !Number.isNaN(parsed.whisperVolume)) {
        this.whisperVolume = Math.max(0, Math.min(1, parsed.whisperVolume));
      }
      if (typeof parsed.whisperPitch === 'number' && !Number.isNaN(parsed.whisperPitch)) {
        this.whisperPitch = Math.max(0.5, Math.min(1.5, parsed.whisperPitch));
      }
    } catch {
      // Ignore storage errors
    }
  }

  private savePrefs() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.setItem(
        AUDIO_PREFS_KEY,
        JSON.stringify({
          musicMuted: this.musicMuted,
          sfxMuted: this.sfxMuted,
          soundscapePreset: this.soundscapePreset,
          whisperVolume: this.whisperVolume,
          whisperPitch: this.whisperPitch,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  // Multi-layer dynamic ethereal ambient soundscape nodes
  private isHumming: boolean = false;
  private currentNorm: number = 1;
  private currentAmbientMagic: number = 3000;
  private currentMaxAmbient: number = 3000;
  private currentSurging: boolean = false;
  private currentRound: number = 1;
  private playerRoundsWon: number = 0;
  private opponentRoundsWon: number = 0;
  private ambientReverbInput: GainNode | null = null;

  // Layer 1: Nocturnal Library Pad (soft detuned harmonic drone peaking at low/weak magic)
  private whispersGain: GainNode | null = null;
  private libraryOscA: OscillatorNode | null = null;
  private libraryOscB: OscillatorNode | null = null;
  private libraryFilter: BiquadFilterNode | null = null;

  // Layer 2: Sanctuary String & Glass Choir (warm Dorian triad peaking at mid/fine magic)
  private humOscRoot: OscillatorNode | null = null;
  private humOscThird: OscillatorNode | null = null;
  private humOscFifth: OscillatorNode | null = null;
  private humOscSub: OscillatorNode | null = null;
  private humFilter: BiquadFilterNode | null = null;
  private humGain: GainNode | null = null;

  // Layer 3: Celestial Arcane Shimmer & Ethereal Celesta Notes (high/strong magic & surges)
  private shimmerOscA: OscillatorNode | null = null;
  private shimmerOscB: OscillatorNode | null = null;
  private shimmerOscNinth: OscillatorNode | null = null;
  private shimmerGain: GainNode | null = null;
  private shimmerLfo: OscillatorNode | null = null;
  private sparkIntervalId: number | null = null;
  private celestaStep: number = 0;

  // Layer 4: Arcane Decay Deep Resonance (warm orchestral swell across Round 2, Round 3+)
  private tensionOscLow: OscillatorNode | null = null;
  private tensionOscFifth: OscillatorNode | null = null;
  private tensionFilter: BiquadFilterNode | null = null;
  private tensionGain: GainNode | null = null;
  private tensionPulseLfo: OscillatorNode | null = null;

  // Arcane Harmony Advantage Track A: Astral Flute & Luminous Harp (swells when Player 1 leads in rounds won)
  private playerLeadOscA: OscillatorNode | null = null;
  private playerLeadOscB: OscillatorNode | null = null;
  private playerLeadFilter: BiquadFilterNode | null = null;
  private playerLeadGain: GainNode | null = null;

  // Arcane Harmony Advantage Track B: Shadow Cello & Chamber Organ (swells when Opponent leads in rounds won)
  private opponentShadowOscSub: OscillatorNode | null = null;
  private opponentShadowOscA: OscillatorNode | null = null;
  private opponentShadowOscB: OscillatorNode | null = null;
  private opponentShadowFilter: BiquadFilterNode | null = null;
  private opponentShadowGain: GainNode | null = null;

  // Haunted Brakebills Atmospheric Voice Hook & Formant Engine
  private voiceHooks = new Set<AtmosphericVoiceHook>();
  private voiceLanguage: 'en' | 'fr' = 'en';
  private voiceSessionActive: boolean = false;
  private voiceTimerId: number | null = null;
  private lastVoiceTimestamp: number = 0;
  private lastLineIndexByCat: Record<AtmosphericVoiceCategory, number> = {
    whisper: -1,
    incantation: -1,
    laughter: -1,
  };
  private sharedVoiceNoiseBuffer: AudioBuffer | null = null;

  // Graveyard / Cut-Pile Echo Whisper System (active during Runic Gallery inspection)
  private graveyardEchoHooks = new Set<GraveyardEchoHook>();
  private graveyardEchoTimerId: number | null = null;
  private graveyardEchoActive: boolean = false;
  private graveyardCardsSnapshot: Card[] = [];
  private lastGraveyardEchoMs: number = 0;
  private lastGraveyardPhraseKey: string = '';

  // Soundscape Acoustic Environment Nodes & Dedicated Layered Texture Loops
  private reverbEchoFilter: BiquadFilterNode | null = null;
  private reverbFeedbackGain: GainNode | null = null;
  private envBedFilter: BiquadFilterNode | null = null;
  private envBedGain: GainNode | null = null;
  private envFireRumbleGain: GainNode | null = null;
  private envLibraryAirGain: GainNode | null = null;
  private envNeitherlandsFountainGain: GainNode | null = null;
  private envFilloryCanopyGain: GainNode | null = null;
  private soundscapeEventIntervalId: number | null = null;

  // Arena Weather Audio Cues, Dual-Channel Crossfader & Phase Atmospheric Ducking
  private weatherAudioEnabled: boolean = false;
  private weatherAudioKind: ResolvedWeatherAudioKind = 'candlelight';
  private activeWeatherChannel: {
    kind: ResolvedWeatherAudioKind;
    source: AudioBufferSourceNode;
    filter: BiquadFilterNode;
    gain: GainNode;
  } | null = null;
  private weatherMasterGain: GainNode | null = null;
  private atmosphericDuckGain: GainNode | null = null;
  private currentGamePhase: GamePhase | string = 'SETUP';
  private isRevealDucking: boolean = false;
  private weatherCrossfadeSec: number = 1.1;
  private weatherCueIntervalId: number | null = null;
  private weatherReactiveIntervalId: number | null = null;
  private weatherArcaneStrain: number = 0;
  private weatherPressureChannel: {
    noiseSrc: AudioBufferSourceNode;
    subOsc: OscillatorNode;
    subGain: GainNode;
    lfoOsc: OscillatorNode;
    lfoGain: GainNode;
    filter: BiquadFilterNode;
    gain: GainNode;
  } | null = null;
  private weatherPressureIntensity: number = 0;
  private weatherPressureActive: boolean = false;
  private lastWeatherPressurePulseMs: number = 0;
  private lastWeatherCueMs: number = 0;
  private pendingWeatherOnsetCue: boolean = false;

  private gestureListenerAttached: boolean = false;
  private userGestureObserved: boolean = false;
  private musicCompressor: DynamicsCompressorNode | null = null;
  private pendingHumParams: {
    ambientMagic: number;
    maxAmbient: number;
    isSurging: boolean;
    roundNumber: number;
    playerRoundsWon?: number;
    opponentRoundsWon?: number;
  } = {
    ambientMagic: 3000,
    maxAmbient: 3000,
    isSurging: false,
    roundNumber: 1,
  };

  private hasUserActivation(): boolean {
    if (this.userGestureObserved) return true;
    if (typeof navigator !== 'undefined') {
      const ua = (navigator as unknown as { userActivation?: { hasBeenActive?: boolean; isActive?: boolean } })
        .userActivation;
      if (ua && (ua.hasBeenActive || ua.isActive)) {
        this.userGestureObserved = true;
        return true;
      }
    }
    return false;
  }

  private handleContextResumed() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (!this.isHumming && !this.musicMuted) {
      const p = this.pendingHumParams;
      this.startAmbientHum(
        p.ambientMagic,
        p.maxAmbient,
        p.isSurging,
        p.roundNumber,
        p.playerRoundsWon,
        p.opponentRoundsWon
      );
    } else if (this.isHumming) {
      this.applySoundscapeAcoustics();
      const p = this.pendingHumParams;
      this.updateAmbientHum(
        p.ambientMagic,
        p.maxAmbient,
        p.isSurging,
        p.roundNumber,
        p.playerRoundsWon,
        p.opponentRoundsWon
      );
    }
    if (this.weatherAudioEnabled) {
      this.syncWeatherAudioBed(this.weatherCrossfadeSec);
      this.startWeatherCueTimer();
      this.startWeatherReactiveTimer();
      if (this.pendingWeatherOnsetCue) {
        this.pendingWeatherOnsetCue = false;
        this.playWeatherCue(this.weatherAudioKind, 0.85);
      }
    }
    if (this.weatherPressureActive) {
      this.syncWeatherPressureRumbleChannel(this.weatherPressureIntensity);
    }
    this.applyPhaseAtmosphericDucking();
  }

  private attachUnlockListener() {
    if (this.gestureListenerAttached || typeof window === 'undefined') return;
    this.gestureListenerAttached = true;

    const events: (keyof WindowEventMap)[] = [
      'pointerdown',
      'mousedown',
      'mouseup',
      'touchstart',
      'touchend',
      'click',
      'keydown',
      'change',
    ];

    const detach = () => {
      events.forEach((evt) => window.removeEventListener(evt, unlock, true));
      this.gestureListenerAttached = false;
    };

    const unlock = () => {
      this.userGestureObserved = true;
      if (!this.ctx) {
        this.initCtx(true);
      }
      if (!this.ctx) return;

      if (this.ctx.state === 'running') {
        detach();
        this.handleContextResumed();
        return;
      }

      this.ctx
        .resume()
        .then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            detach();
            this.handleContextResumed();
          }
        })
        .catch(() => {
          // Keep listeners attached for next user gesture
        });
    };

    events.forEach((evt) => window.addEventListener(evt, unlock, { capture: true, passive: true }));
  }

  private initCtx(allowCreateWithoutGesture: boolean = false): boolean {
    if (!this.ctx) {
      if (!allowCreateWithoutGesture && !this.hasUserActivation()) {
        this.attachUnlockListener();
        return false;
      }
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.85, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(this.musicMuted ? 0 : 1, this.ctx.currentTime);

      // Phase-aware atmospheric ducking bus (attenuates during PHASE_REVEAL so card reveals stand out)
      this.atmosphericDuckGain = this.ctx.createGain();
      this.atmosphericDuckGain.gain.setValueAtTime(
        this.isRevealDucking ? 0.52 : 1.0,
        this.ctx.currentTime
      );

      // Gentle master glue compressor so rich multi-layer soundscapes stay warm & audible without clipping
      this.musicCompressor = this.ctx.createDynamicsCompressor();
      this.musicCompressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      this.musicCompressor.knee.setValueAtTime(16, this.ctx.currentTime);
      this.musicCompressor.ratio.setValueAtTime(3.2, this.ctx.currentTime);
      this.musicCompressor.attack.setValueAtTime(0.02, this.ctx.currentTime);
      this.musicCompressor.release.setValueAtTime(0.25, this.ctx.currentTime);

      this.musicGain.connect(this.atmosphericDuckGain);
      this.atmosphericDuckGain.connect(this.musicCompressor);
      this.musicCompressor.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxMuted ? 0 : 1, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      // Dedicated weather crossfade master bus (ducks during PHASE_REVEAL independently of card SFX)
      this.weatherMasterGain = this.ctx.createGain();
      this.weatherMasterGain.gain.setValueAtTime(
        this.isRevealDucking ? 0.32 : 1.0,
        this.ctx.currentTime
      );
      this.weatherMasterGain.connect(this.sfxGain);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;
      this.analyser.minDecibels = -96;
      this.analyser.maxDecibels = -18;
      this.freqBuffer = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      this.waveBuffer = new Uint8Array(new ArrayBuffer(this.analyser.fftSize));
      this.masterGain.connect(this.analyser);
    }

    if (this.ctx.state !== 'running') {
      this.attachUnlockListener();
      this.ctx
        .resume()
        .then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            this.handleContextResumed();
          }
        })
        .catch(() => {});
    }
    return true;
  }

  private ensureRunningAudio(callback: (ctx: AudioContext, now: number) => void) {
    this.userGestureObserved = true;
    this.initCtx(true);
    if (!this.ctx) return;

    if (this.ctx.state === 'running') {
      callback(this.ctx, this.ctx.currentTime);
      return;
    }

    this.ctx
      .resume()
      .then(() => {
        if (this.ctx && this.ctx.state === 'running') {
          this.handleContextResumed();
          callback(this.ctx, this.ctx.currentTime);
        }
      })
      .catch(() => {});
  }

  public unlockAudio() {
    this.userGestureObserved = true;
    this.initCtx(true);
    if (this.ctx && this.ctx.state === 'running') {
      this.handleContextResumed();
    }
  }

  private createPinkNoiseBuffer(ctx: AudioContext, durationSec: number = 4): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Paul Kellet's refined pink-noise filter normalized cleanly (~0.24 RMS) for audible texture beds
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const raw = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.24;
      b6 = white * 0.115926;
      data[i] = Math.max(-0.98, Math.min(0.98, raw));
    }

    // Crossfade start & end slightly for seamless looping
    const fadeSamples = Math.min(2048, Math.floor(length / 10));
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      data[i] = data[i] * t + data[length - fadeSamples + i] * (1 - t);
    }
    return buffer;
  }

  private computeLayerTargets(
    norm: number,
    isSurging: boolean,
    roundNumber: number = 1,
    p1RoundsWon: number = this.playerRoundsWon,
    p2RoundsWon: number = this.opponentRoundsWon
  ) {
    // Match longevity factor: 0.0 in Round 1, 0.5 in Round 2, 1.0 in Round 3+
    const roundTension = Math.max(0, Math.min(1, (roundNumber - 1) * 0.5));
    const intensityBoost = 1 + roundTension * 0.35;

    // Arcane Harmony: dynamic instrument-track shift based on round-win advantage
    const roundLead = p1RoundsWon - p2RoundsWon;
    const harmonyState: 'balanced' | 'player' | 'opponent' =
      roundLead > 0 ? 'player' : roundLead < 0 ? 'opponent' : 'balanced';

    const whisperBalanceMult = harmonyState === 'opponent' ? 1.32 : harmonyState === 'player' ? 0.78 : 1.0;
    const shimmerBalanceMult = harmonyState === 'player' ? 1.32 : harmonyState === 'opponent' ? 0.70 : 1.0;
    const celestaBalanceMult = harmonyState === 'player' ? 1.32 : harmonyState === 'opponent' ? 0.72 : 1.0;
    const tensionBalanceMult = harmonyState === 'opponent' ? 1.35 : harmonyState === 'player' ? 0.75 : 1.0;
    const humFilterShift = harmonyState === 'player' ? 140 : harmonyState === 'opponent' ? -75 : 0;

    // 1. Nocturnal Library Drone: warm low-magic solitude voice, deepens when Opponent leads
    const whisperShape =
      norm <= 0.28
        ? 0.48 + (norm / 0.28) * 0.52
        : Math.max(0.28, 1 - (norm - 0.28) * 0.75);
    const whispersTarget = 0.135 * Math.pow(whisperShape, 1.05) * intensityBoost * whisperBalanceMult;

    // 2. Sanctuary String & Glass Choir: lush harmonic chord peaking across mid-to-high ambient magic
    const midDistance = Math.abs(norm - 0.55) / 0.52;
    const midBell = Math.max(0, 1 - midDistance);
    const smoothBell = Math.sin(midBell * Math.PI * 0.5);
    const warmFloor = 0.068;
    const humTarget = (0.145 * Math.pow(smoothBell, 1.05) + warmFloor) * intensityBoost;

    // 3. Celestial Shimmer & Ethereal Celesta: radiant when Player 1 holds advantage or ambient is strong
    const highBase = Math.max(0, (norm - 0.28) / 0.72);
    const shimmerWeight = Math.min(
      1,
      0.22 + Math.pow(highBase, 1.1) * 0.78 + (isSurging ? 0.3 : 0) + roundTension * 0.22
    );
    const shimmerTarget = 0.095 * shimmerWeight * (1 + roundTension * 0.28) * shimmerBalanceMult;

    // 4. Deep Cathedral Decay Resonance (intensifies in Round 2+ and swells further under Opponent advantage)
    const baseTension =
      roundTension > 0 ? (0.068 + roundTension * 0.065) * (isSurging ? 1.18 : 1) : 0;
    const tensionTarget =
      harmonyState === 'opponent'
        ? Math.max(0.052, baseTension * tensionBalanceMult)
        : baseTension * tensionBalanceMult;

    // 5. Arcane Harmony Signature Lead Tracks
    const playerLeadTarget =
      harmonyState === 'player' ? 0.092 * (roundLead >= 2 ? 1.16 : 1.0) : harmonyState === 'balanced' ? 0.018 : 0;
    const opponentShadowTarget =
      harmonyState === 'opponent' ? 0.105 * (roundLead <= -2 ? 1.16 : 1.0) : harmonyState === 'balanced' ? 0.018 : 0;

    return {
      whispersTarget,
      humTarget,
      shimmerTarget,
      shimmerWeight,
      tensionTarget,
      roundTension,
      playerLeadTarget,
      opponentShadowTarget,
      celestaBalanceMult,
      humFilterShift,
      harmonyState,
    };
  }

  public getArcaneHarmonyState(): 'balanced' | 'player' | 'opponent' {
    const diff = this.playerRoundsWon - this.opponentRoundsWon;
    return diff > 0 ? 'player' : diff < 0 ? 'opponent' : 'balanced';
  }

  public setArcaneHarmony(playerRoundsWon: number, opponentRoundsWon: number): 'balanced' | 'player' | 'opponent' {
    this.playerRoundsWon = Math.max(0, playerRoundsWon);
    this.opponentRoundsWon = Math.max(0, opponentRoundsWon);
    if (this.isHumming) {
      this.updateAmbientHum(
        this.currentAmbientMagic,
        this.currentMaxAmbient,
        this.currentSurging,
        this.currentRound,
        this.playerRoundsWon,
        this.opponentRoundsWon
      );
    }
    return this.getArcaneHarmonyState();
  }

  private triggerEtherealCelestaNote(
    intensity: number,
    roundTension: number = 0,
    celestaBalanceMult: number = 1
  ) {
    if (this.isMuted || this.musicMuted || !this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    if (intensity <= 0.05) return;

    try {
      const now = this.ctx.currentTime;
      // Evocative A Dorian / Aeolian celestial scale (warm, mystical, zero harshness)
      const scale = [220.0, 261.63, 329.63, 392.0, 440.0, 493.88, 523.25, 659.25, 783.99];
      const pattern = [0, 2, 4, 5, 7, 4, 6, 8];
      const scaleIdx = pattern[this.celestaStep % pattern.length];
      this.celestaStep += 1;

      // Occasional octave shimmer variation in higher magic chambers or when Player leads
      const allowHighOctave = intensity > 0.72 || celestaBalanceMult > 1.15;
      const freq = scale[scaleIdx] * (allowHighOctave && Math.random() < 0.35 ? 2 : 1);

      const carrier = this.ctx.createOscillator();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(freq, now);

      const overtone = this.ctx.createOscillator();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2.0, now);

      const overtoneGain = this.ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.22, now);

      const env = this.ctx.createGain();
      const peak = (0.045 + intensity * 0.042) * (1 + roundTension * 0.15) * celestaBalanceMult;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 0.14);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

      carrier.connect(env);
      overtone.connect(overtoneGain);
      overtoneGain.connect(env);

      // Route to both main music bus and reverberant echo network for dreamy space
      env.connect(this.musicGain);
      if (this.ambientReverbInput) {
        env.connect(this.ambientReverbInput);
      }

      carrier.start(now);
      overtone.start(now);
      carrier.stop(now + 3.55);
      overtone.stop(now + 3.55);
    } catch {
      // Ignore transient note failure
    }
  }

  public toggleMute(): boolean {
    this.userGestureObserved = true;
    const next = !(this.musicMuted && this.sfxMuted);
    this.musicMuted = next;
    this.sfxMuted = next;
    this.isMuted = next;
    if (!next) {
      this.initCtx(true);
      if (!this.isHumming) {
        const p = this.pendingHumParams;
        this.startAmbientHum(
          p.ambientMagic,
          p.maxAmbient,
          p.isSurging,
          p.roundNumber,
          p.playerRoundsWon,
          p.opponentRoundsWon
        );
      }
    }
    if (this.ctx) {
      if (!next && this.ctx.state !== 'running') {
        this.ctx.resume().then(() => this.handleContextResumed()).catch(() => {});
      }
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(next ? 0 : 0.85, this.ctx.currentTime, 0.04);
      }
      if (this.musicGain) {
        this.musicGain.gain.setTargetAtTime(next ? 0 : 1, this.ctx.currentTime, 0.04);
      }
      if (this.sfxGain) {
        this.sfxGain.gain.setTargetAtTime(next ? 0 : 1, this.ctx.currentTime, 0.04);
      }
    }
    if (!next && this.weatherAudioEnabled) {
      this.syncWeatherAudioBed();
      this.startWeatherCueTimer();
      this.startWeatherReactiveTimer();
    }
    if (!next && this.weatherPressureActive) {
      this.syncWeatherPressureRumbleChannel(this.weatherPressureIntensity);
    }
    if (next) {
      this.cancelSpeechSynthesis();
    }
    this.savePrefs();
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public toggleMusic(): boolean {
    this.userGestureObserved = true;
    this.musicMuted = !this.musicMuted;
    this.isMuted = this.musicMuted && this.sfxMuted;
    if (!this.musicMuted) {
      this.initCtx(true);
      if (!this.isHumming) {
        const p = this.pendingHumParams;
        this.startAmbientHum(
          p.ambientMagic,
          p.maxAmbient,
          p.isSurging,
          p.roundNumber,
          p.playerRoundsWon,
          p.opponentRoundsWon
        );
      }
    } else {
      this.cancelSpeechSynthesis();
    }
    if (this.ctx) {
      if (!this.musicMuted && this.ctx.state !== 'running') {
        this.ctx.resume().then(() => this.handleContextResumed()).catch(() => {});
      }
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.85, this.ctx.currentTime, 0.04);
      }
      if (this.musicGain) {
        this.musicGain.gain.setTargetAtTime(this.musicMuted ? 0 : 1, this.ctx.currentTime, 0.06);
      }
    }
    this.savePrefs();
    return this.musicMuted;
  }

  public getIsMusicMuted(): boolean {
    return this.musicMuted;
  }

  public toggleSfx(): boolean {
    this.userGestureObserved = true;
    this.sfxMuted = !this.sfxMuted;
    this.isMuted = this.musicMuted && this.sfxMuted;
    if (!this.sfxMuted) {
      this.initCtx(true);
    }
    if (this.ctx) {
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.85, this.ctx.currentTime, 0.04);
      }
      if (this.sfxGain) {
        this.sfxGain.gain.setTargetAtTime(this.sfxMuted ? 0 : 1, this.ctx.currentTime, 0.04);
      }
    }
    if (!this.sfxMuted && this.weatherAudioEnabled) {
      this.syncWeatherAudioBed();
      this.startWeatherCueTimer();
      this.startWeatherReactiveTimer();
    }
    if (!this.sfxMuted && this.weatherPressureActive) {
      this.syncWeatherPressureRumbleChannel(this.weatherPressureIntensity);
    }
    this.savePrefs();
    return this.sfxMuted;
  }

  public getIsSfxMuted(): boolean {
    return this.sfxMuted;
  }

  public setVolume(val: number) {
    if (this.isMuted) return;
    this.initCtx(true);
    if (this.masterGain && this.ctx) {
      const clamped = Math.max(0, Math.min(1, val));
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.05);
    }
  }

  // Continuous Ethereal Cathedral Soundscape + Arcane Harmony Dynamic Instrument Tracks
  public startAmbientHum(
    ambientMagic: number = 3000,
    maxAmbient: number = 3000,
    isSurging: boolean = false,
    roundNumber: number = 1,
    playerRoundsWon?: number,
    opponentRoundsWon?: number
  ) {
    this.pendingHumParams = {
      ambientMagic,
      maxAmbient,
      isSurging,
      roundNumber,
      playerRoundsWon,
      opponentRoundsWon,
    };

    if (this.isHumming) {
      this.updateAmbientHum(
        ambientMagic,
        maxAmbient,
        isSurging,
        roundNumber,
        playerRoundsWon,
        opponentRoundsWon
      );
      return;
    }

    try {
      const ready = this.initCtx(false);
      if (!ready || !this.ctx || !this.musicGain) {
        this.attachUnlockListener();
        return;
      }

      const ctx = this.ctx;
      const now = ctx.currentTime;
      const safeMax = Math.max(1, maxAmbient);
      const norm = Math.max(0, Math.min(safeMax, ambientMagic)) / safeMax;
      this.currentAmbientMagic = ambientMagic;
      this.currentMaxAmbient = safeMax;
      this.currentNorm = norm;
      this.currentSurging = isSurging;
      this.currentRound = Math.max(1, roundNumber);
      if (typeof playerRoundsWon === 'number') this.playerRoundsWon = Math.max(0, playerRoundsWon);
      if (typeof opponentRoundsWon === 'number') this.opponentRoundsWon = Math.max(0, opponentRoundsWon);

      const targets = this.computeLayerTargets(
        norm,
        isSurging,
        this.currentRound,
        this.playerRoundsWon,
        this.opponentRoundsWon
      );

      // === SHARED ETHEREAL REVERB / DUAL-ECHO WASH BUS ===
      this.ambientReverbInput = ctx.createGain();
      this.ambientReverbInput.gain.setValueAtTime(0.48, now);

      const delayA = ctx.createDelay(2.0);
      delayA.delayTime.setValueAtTime(0.43, now);
      const delayB = ctx.createDelay(2.0);
      delayB.delayTime.setValueAtTime(0.67, now);

      this.reverbEchoFilter = ctx.createBiquadFilter();
      this.reverbEchoFilter.type = 'lowpass';
      this.reverbEchoFilter.frequency.setValueAtTime(1650, now);

      this.reverbFeedbackGain = ctx.createGain();
      this.reverbFeedbackGain.gain.setValueAtTime(0.42, now);

      const reverbOut = ctx.createGain();
      reverbOut.gain.setValueAtTime(0.55, now);

      this.ambientReverbInput.connect(delayA);
      delayA.connect(this.reverbEchoFilter);
      this.reverbEchoFilter.connect(delayB);
      delayB.connect(this.reverbFeedbackGain);
      this.reverbFeedbackGain.connect(delayA);
      this.reverbEchoFilter.connect(reverbOut);
      delayB.connect(reverbOut);
      reverbOut.connect(this.musicGain);

      // === SOUNDSCAPE ACOUSTIC BED (Wind / Mist / Library Air / Hearth Rumble) ===
      if (!this.sharedVoiceNoiseBuffer) {
        this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 4.0);
      }
      const envNoiseSrc = ctx.createBufferSource();
      envNoiseSrc.buffer = this.sharedVoiceNoiseBuffer;
      envNoiseSrc.loop = true;

      this.envBedFilter = ctx.createBiquadFilter();
      this.envBedFilter.type = 'bandpass';
      this.envBedFilter.frequency.setValueAtTime(460, now);
      this.envBedFilter.Q.setValueAtTime(1.6, now);

      this.envBedGain = ctx.createGain();
      this.envBedGain.gain.setValueAtTime(0.055, now);

      // Slow organic wind/air LFO modulating bed frequency
      const bedSweepLfo = ctx.createOscillator();
      bedSweepLfo.type = 'sine';
      bedSweepLfo.frequency.setValueAtTime(0.11, now);
      const bedSweepDepth = ctx.createGain();
      bedSweepDepth.gain.setValueAtTime(110, now);
      bedSweepLfo.connect(bedSweepDepth);
      bedSweepDepth.connect(this.envBedFilter.frequency);

      envNoiseSrc.connect(this.envBedFilter);
      this.envBedFilter.connect(this.envBedGain);
      this.envBedGain.connect(this.musicGain);
      this.envBedGain.connect(this.ambientReverbInput);

      // Warm low hearth rumble bed specifically for Physical Cottage & Festive Cheer hearth
      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.setValueAtTime(210, now);
      this.envFireRumbleGain = ctx.createGain();
      this.envFireRumbleGain.gain.setValueAtTime(0, now);
      envNoiseSrc.connect(rumbleFilter);
      rumbleFilter.connect(this.envFireRumbleGain);
      this.envFireRumbleGain.connect(this.musicGain);

      // Dedicated Brakebills Library quiet dusty aisle air column loop
      const libAirFilter = ctx.createBiquadFilter();
      libAirFilter.type = 'bandpass';
      libAirFilter.frequency.setValueAtTime(720, now);
      libAirFilter.Q.setValueAtTime(2.6, now);
      this.envLibraryAirGain = ctx.createGain();
      this.envLibraryAirGain.gain.setValueAtTime(0, now);
      envNoiseSrc.connect(libAirFilter);
      libAirFilter.connect(this.envLibraryAirGain);
      this.envLibraryAirGain.connect(this.musicGain);
      this.envLibraryAirGain.connect(this.ambientReverbInput);

      // Dedicated Neitherlands Plaza cascading fountain mist loop (LFO upstream so gain=0 has zero bleed)
      const fountainFilter = ctx.createBiquadFilter();
      fountainFilter.type = 'bandpass';
      fountainFilter.frequency.setValueAtTime(1650, now);
      fountainFilter.Q.setValueAtTime(1.1, now);
      const fountainModGain = ctx.createGain();
      fountainModGain.gain.setValueAtTime(1.0, now);
      const fountainLfo = ctx.createOscillator();
      fountainLfo.type = 'sine';
      fountainLfo.frequency.setValueAtTime(0.19, now);
      const fountainLfoDepth = ctx.createGain();
      fountainLfoDepth.gain.setValueAtTime(0.24, now);
      fountainLfo.connect(fountainLfoDepth);
      fountainLfoDepth.connect(fountainModGain.gain);
      this.envNeitherlandsFountainGain = ctx.createGain();
      this.envNeitherlandsFountainGain.gain.setValueAtTime(0, now);
      envNoiseSrc.connect(fountainFilter);
      fountainFilter.connect(fountainModGain);
      fountainModGain.connect(this.envNeitherlandsFountainGain);
      this.envNeitherlandsFountainGain.connect(this.musicGain);
      this.envNeitherlandsFountainGain.connect(this.ambientReverbInput);

      // Dedicated Fillory Wilderness rustling forest canopy breeze loop
      const canopyFilter = ctx.createBiquadFilter();
      canopyFilter.type = 'bandpass';
      canopyFilter.frequency.setValueAtTime(2250, now);
      canopyFilter.Q.setValueAtTime(1.3, now);
      this.envFilloryCanopyGain = ctx.createGain();
      this.envFilloryCanopyGain.gain.setValueAtTime(0, now);
      const canopyLfo = ctx.createOscillator();
      canopyLfo.type = 'sine';
      canopyLfo.frequency.setValueAtTime(0.13, now);
      const canopyLfoDepth = ctx.createGain();
      canopyLfoDepth.gain.setValueAtTime(420, now);
      canopyLfo.connect(canopyLfoDepth);
      canopyLfoDepth.connect(canopyFilter.frequency);
      envNoiseSrc.connect(canopyFilter);
      canopyFilter.connect(this.envFilloryCanopyGain);
      this.envFilloryCanopyGain.connect(this.musicGain);
      this.envFilloryCanopyGain.connect(this.ambientReverbInput);

      envNoiseSrc.start(now);
      bedSweepLfo.start(now);
      fountainLfo.start(now);
      canopyLfo.start(now);

      // === LAYER 1: NOCTURNAL LIBRARY PAD (Pure Detuned A2/E3 Glass Organ Drone) ===
      this.libraryOscA = ctx.createOscillator();
      this.libraryOscA.type = 'sine';
      this.libraryOscA.frequency.setValueAtTime(110.0, now); // A2

      this.libraryOscB = ctx.createOscillator();
      this.libraryOscB.type = 'sine';
      this.libraryOscB.frequency.setValueAtTime(164.5, now); // Soft detuned E3

      this.libraryFilter = ctx.createBiquadFilter();
      this.libraryFilter.type = 'lowpass';
      this.libraryFilter.frequency.setValueAtTime(480, now);
      this.libraryFilter.Q.setValueAtTime(0.8, now);

      const libBreathMod = ctx.createGain();
      libBreathMod.gain.setValueAtTime(1.0, now);
      const libBreathLfo = ctx.createOscillator();
      libBreathLfo.type = 'sine';
      libBreathLfo.frequency.setValueAtTime(0.085, now);
      const libBreathAmp = ctx.createGain();
      libBreathAmp.gain.setValueAtTime(0.22, now);
      libBreathLfo.connect(libBreathAmp);
      libBreathAmp.connect(libBreathMod.gain);

      this.whispersGain = ctx.createGain();
      this.whispersGain.gain.setValueAtTime(targets.whispersTarget, now);

      this.libraryOscA.connect(this.libraryFilter);
      this.libraryOscB.connect(this.libraryFilter);
      this.libraryFilter.connect(libBreathMod);
      libBreathMod.connect(this.whispersGain);
      this.whispersGain.connect(this.musicGain);
      this.whispersGain.connect(this.ambientReverbInput);

      this.libraryOscA.start(now);
      this.libraryOscB.start(now);
      libBreathLfo.start(now);

      // === LAYER 2: SANCTUARY STRING & GLASS CHOIR (Warm Harmonic Pad) ===
      this.humOscSub = ctx.createOscillator();
      this.humOscSub.type = 'sine';
      this.humOscSub.frequency.setValueAtTime(55.0, now); // A1 deep hall resonance

      this.humOscRoot = ctx.createOscillator();
      this.humOscRoot.type = 'sine';
      this.humOscRoot.frequency.setValueAtTime(220.4, now); // A3 warm chorus center

      this.humOscThird = ctx.createOscillator();
      this.humOscThird.type = 'sine';
      this.humOscThird.frequency.setValueAtTime(261.2, now); // C4 minor third

      this.humOscFifth = ctx.createOscillator();
      this.humOscFifth.type = 'sine';
      this.humOscFifth.frequency.setValueAtTime(329.9, now); // E4 shimmering fifth

      this.humFilter = ctx.createBiquadFilter();
      this.humFilter.type = 'lowpass';
      this.humFilter.frequency.setValueAtTime(Math.max(260, 500 + norm * 460 + targets.humFilterShift), now);
      this.humFilter.Q.setValueAtTime(0.7, now);

      const humSubBalance = ctx.createGain();
      humSubBalance.gain.setValueAtTime(0.55, now);
      const humRootBalance = ctx.createGain();
      humRootBalance.gain.setValueAtTime(0.38, now);
      const humThirdBalance = ctx.createGain();
      humThirdBalance.gain.setValueAtTime(0.28, now);
      const humFifthBalance = ctx.createGain();
      humFifthBalance.gain.setValueAtTime(0.30, now);

      this.humGain = ctx.createGain();
      this.humGain.gain.setValueAtTime(targets.humTarget, now);

      // Gentle filter swell modulation for slow orchestral breathing
      const humLfo = ctx.createOscillator();
      humLfo.type = 'sine';
      humLfo.frequency.setValueAtTime(0.065, now);
      const humLfoDepth = ctx.createGain();
      humLfoDepth.gain.setValueAtTime(125, now);
      humLfo.connect(humLfoDepth);
      humLfoDepth.connect(this.humFilter.frequency);

      this.humOscSub.connect(humSubBalance);
      this.humOscRoot.connect(humRootBalance);
      this.humOscThird.connect(humThirdBalance);
      this.humOscFifth.connect(humFifthBalance);
      humSubBalance.connect(this.humFilter);
      humRootBalance.connect(this.humFilter);
      humThirdBalance.connect(this.humFilter);
      humFifthBalance.connect(this.humFilter);
      this.humFilter.connect(this.humGain);
      this.humGain.connect(this.musicGain);
      this.humGain.connect(this.ambientReverbInput);

      this.humOscSub.start(now);
      this.humOscRoot.start(now);
      this.humOscThird.start(now);
      this.humOscFifth.start(now);
      humLfo.start(now);

      // === LAYER 3: CELESTIAL SHIMMER VOICES (A4 / B4 / E5 Dreamy Overtones) ===
      this.shimmerOscA = ctx.createOscillator();
      this.shimmerOscA.type = 'sine';
      this.shimmerOscA.frequency.setValueAtTime(440.0, now); // A4

      this.shimmerOscNinth = ctx.createOscillator();
      this.shimmerOscNinth.type = 'sine';
      this.shimmerOscNinth.frequency.setValueAtTime(494.4, now); // Ethereal B4 9th

      this.shimmerOscB = ctx.createOscillator();
      this.shimmerOscB.type = 'sine';
      this.shimmerOscB.frequency.setValueAtTime(659.8, now); // E5 crystalline fifth

      const shimmerMod = ctx.createGain();
      shimmerMod.gain.setValueAtTime(1.0, now);
      this.shimmerLfo = ctx.createOscillator();
      this.shimmerLfo.type = 'sine';
      this.shimmerLfo.frequency.setValueAtTime(0.14 + targets.roundTension * 0.16, now);
      const shimmerLfoGain = ctx.createGain();
      shimmerLfoGain.gain.setValueAtTime(0.24, now);
      this.shimmerLfo.connect(shimmerLfoGain);
      shimmerLfoGain.connect(shimmerMod.gain);

      this.shimmerGain = ctx.createGain();
      this.shimmerGain.gain.setValueAtTime(targets.shimmerTarget, now);

      const ninthGain = ctx.createGain();
      ninthGain.gain.setValueAtTime(0.45, now);

      this.shimmerOscA.connect(shimmerMod);
      this.shimmerOscNinth.connect(ninthGain);
      ninthGain.connect(shimmerMod);
      this.shimmerOscB.connect(shimmerMod);
      shimmerMod.connect(this.shimmerGain);
      this.shimmerGain.connect(this.musicGain);
      this.shimmerGain.connect(this.ambientReverbInput);

      this.shimmerOscA.start(now);
      this.shimmerOscNinth.start(now);
      this.shimmerOscB.start(now);
      this.shimmerLfo.start(now);

      // === LAYER 4: ARCANE DECAY DEEP RESONANCE (Warm Cathedral Bass Swell in Round 2, Round 3+) ===
      this.tensionOscLow = ctx.createOscillator();
      this.tensionOscLow.type = 'sine';
      this.tensionOscLow.frequency.setValueAtTime(55.0, now); // Deep A1 pedal

      this.tensionOscFifth = ctx.createOscillator();
      this.tensionOscFifth.type = 'triangle';
      this.tensionOscFifth.frequency.setValueAtTime(123.47, now); // Moody B2 warm tension

      this.tensionFilter = ctx.createBiquadFilter();
      this.tensionFilter.type = 'lowpass';
      this.tensionFilter.frequency.setValueAtTime(240 + targets.roundTension * 220, now);
      this.tensionFilter.Q.setValueAtTime(0.9, now);

      const tensionMod = ctx.createGain();
      tensionMod.gain.setValueAtTime(1.0, now);
      this.tensionPulseLfo = ctx.createOscillator();
      this.tensionPulseLfo.type = 'sine';
      this.tensionPulseLfo.frequency.setValueAtTime(0.18 + targets.roundTension * 0.25, now);
      const tensionLfoAmp = ctx.createGain();
      tensionLfoAmp.gain.setValueAtTime(0.25, now);
      this.tensionPulseLfo.connect(tensionLfoAmp);
      tensionLfoAmp.connect(tensionMod.gain);

      this.tensionGain = ctx.createGain();
      this.tensionGain.gain.setValueAtTime(targets.tensionTarget, now);

      this.tensionOscLow.connect(this.tensionFilter);
      this.tensionOscFifth.connect(this.tensionFilter);
      this.tensionFilter.connect(tensionMod);
      tensionMod.connect(this.tensionGain);
      this.tensionGain.connect(this.musicGain);

      this.tensionOscLow.start(now);
      this.tensionOscFifth.start(now);
      this.tensionPulseLfo.start(now);

      // === ARCANE HARMONY TRACK A: SOVEREIGN ASTRAL FLUTE / HARP LEAD (Player Advantage) ===
      this.playerLeadOscA = ctx.createOscillator();
      this.playerLeadOscA.type = 'sine';
      this.playerLeadOscA.frequency.setValueAtTime(329.63, now); // E4 warm flute fundamental

      this.playerLeadOscB = ctx.createOscillator();
      this.playerLeadOscB.type = 'triangle';
      this.playerLeadOscB.frequency.setValueAtTime(659.25, now); // E5 luminous octave overtone

      const leadOvertoneGain = ctx.createGain();
      leadOvertoneGain.gain.setValueAtTime(0.28, now);

      this.playerLeadFilter = ctx.createBiquadFilter();
      this.playerLeadFilter.type = 'lowpass';
      this.playerLeadFilter.frequency.setValueAtTime(1280, now);
      this.playerLeadFilter.Q.setValueAtTime(0.7, now);

      const leadBreathMod = ctx.createGain();
      leadBreathMod.gain.setValueAtTime(1.0, now);
      const leadBreathLfo = ctx.createOscillator();
      leadBreathLfo.type = 'sine';
      leadBreathLfo.frequency.setValueAtTime(0.11, now);
      const leadBreathAmp = ctx.createGain();
      leadBreathAmp.gain.setValueAtTime(0.20, now);
      leadBreathLfo.connect(leadBreathAmp);
      leadBreathAmp.connect(leadBreathMod.gain);

      this.playerLeadGain = ctx.createGain();
      this.playerLeadGain.gain.setValueAtTime(targets.playerLeadTarget, now);

      this.playerLeadOscA.connect(this.playerLeadFilter);
      this.playerLeadOscB.connect(leadOvertoneGain);
      leadOvertoneGain.connect(this.playerLeadFilter);
      this.playerLeadFilter.connect(leadBreathMod);
      leadBreathMod.connect(this.playerLeadGain);
      this.playerLeadGain.connect(this.musicGain);
      this.playerLeadGain.connect(this.ambientReverbInput);

      this.playerLeadOscA.start(now);
      this.playerLeadOscB.start(now);
      leadBreathLfo.start(now);

      // === ARCANE HARMONY TRACK B: SHADOW CELLO / CHAMBER ORGAN (Opponent Advantage) ===
      this.opponentShadowOscSub = ctx.createOscillator();
      this.opponentShadowOscSub.type = 'sine';
      this.opponentShadowOscSub.frequency.setValueAtTime(73.42, now); // D2 deep shadow pedal

      this.opponentShadowOscA = ctx.createOscillator();
      this.opponentShadowOscA.type = 'triangle';
      this.opponentShadowOscA.frequency.setValueAtTime(146.83, now); // D3 bowed cello fifth

      this.opponentShadowOscB = ctx.createOscillator();
      this.opponentShadowOscB.type = 'sine';
      this.opponentShadowOscB.frequency.setValueAtTime(220.0, now); // A3 dark open interval

      const shadowSubGain = ctx.createGain();
      shadowSubGain.gain.setValueAtTime(0.55, now);
      const shadowMidGain = ctx.createGain();
      shadowMidGain.gain.setValueAtTime(0.45, now);

      this.opponentShadowFilter = ctx.createBiquadFilter();
      this.opponentShadowFilter.type = 'lowpass';
      this.opponentShadowFilter.frequency.setValueAtTime(380, now);
      this.opponentShadowFilter.Q.setValueAtTime(1.1, now);

      const shadowBowMod = ctx.createGain();
      shadowBowMod.gain.setValueAtTime(1.0, now);
      const shadowBowLfo = ctx.createOscillator();
      shadowBowLfo.type = 'sine';
      shadowBowLfo.frequency.setValueAtTime(0.09, now);
      const shadowBowAmp = ctx.createGain();
      shadowBowAmp.gain.setValueAtTime(0.22, now);
      shadowBowLfo.connect(shadowBowAmp);
      shadowBowAmp.connect(shadowBowMod.gain);

      this.opponentShadowGain = ctx.createGain();
      this.opponentShadowGain.gain.setValueAtTime(targets.opponentShadowTarget, now);

      this.opponentShadowOscSub.connect(shadowSubGain);
      this.opponentShadowOscA.connect(shadowMidGain);
      this.opponentShadowOscB.connect(this.opponentShadowFilter);
      shadowSubGain.connect(this.opponentShadowFilter);
      shadowMidGain.connect(this.opponentShadowFilter);
      this.opponentShadowFilter.connect(shadowBowMod);
      shadowBowMod.connect(this.opponentShadowGain);
      this.opponentShadowGain.connect(this.musicGain);
      this.opponentShadowGain.connect(this.ambientReverbInput);

      this.opponentShadowOscSub.start(now);
      this.opponentShadowOscA.start(now);
      this.opponentShadowOscB.start(now);
      shadowBowLfo.start(now);

      // Dreamy ethereal celesta / glass harp note generator
      if (this.sparkIntervalId === null && typeof window !== 'undefined') {
        this.sparkIntervalId = window.setInterval(() => {
          if (this.isMuted || this.musicMuted || (typeof document !== 'undefined' && document.hidden)) {
            return;
          }
          const { shimmerWeight, roundTension, celestaBalanceMult } = this.computeLayerTargets(
            this.currentNorm,
            this.currentSurging,
            this.currentRound,
            this.playerRoundsWon,
            this.opponentRoundsWon
          );
          const triggerChance = 0.42 + shimmerWeight * 0.34 + roundTension * 0.16;
          if (Math.random() < triggerChance) {
            this.triggerEtherealCelestaNote(shimmerWeight, roundTension, celestaBalanceMult);
          }
        }, 1650);
      }

      // Randomized acoustic environment cues (book rustling, whispers, chimes, hearth fire, wind)
      if (this.soundscapeEventIntervalId === null && typeof window !== 'undefined') {
        this.soundscapeEventIntervalId = window.setInterval(() => {
          if (this.isMuted || this.musicMuted || (typeof document !== 'undefined' && document.hidden)) {
            return;
          }
          this.emitPeriodicSoundscapeCue();
        }, 1850);
      }

      this.isHumming = true;
      this.applySoundscapeAcoustics();
    } catch (err) {
      this.isHumming = false;
      console.warn('SoundEngine failed to start ambient hum:', err);
    }
  }

  public updateAmbientHum(
    ambientMagic: number,
    maxAmbient: number = 3000,
    isSurging: boolean = false,
    roundNumber?: number,
    playerRoundsWon?: number,
    opponentRoundsWon?: number
  ) {
    this.pendingHumParams = {
      ambientMagic,
      maxAmbient,
      isSurging,
      roundNumber: typeof roundNumber === 'number' ? Math.max(1, roundNumber) : this.currentRound,
      playerRoundsWon: typeof playerRoundsWon === 'number' ? playerRoundsWon : this.playerRoundsWon,
      opponentRoundsWon:
        typeof opponentRoundsWon === 'number' ? opponentRoundsWon : this.opponentRoundsWon,
    };

    if (!this.ctx || !this.isHumming) return;
    if (this.ctx.state !== 'running' && !this.musicMuted) {
      this.attachUnlockListener();
      if (this.hasUserActivation()) {
        this.ctx.resume().then(() => this.handleContextResumed()).catch(() => {});
      }
    }

    const now = this.ctx.currentTime;
    const safeMax = Math.max(1, maxAmbient);
    const norm = Math.max(0, Math.min(safeMax, ambientMagic)) / safeMax;
    this.currentAmbientMagic = ambientMagic;
    this.currentMaxAmbient = safeMax;
    this.currentNorm = norm;
    this.currentSurging = isSurging;
    if (typeof roundNumber === 'number') {
      this.currentRound = Math.max(1, roundNumber);
    }
    if (typeof playerRoundsWon === 'number') {
      this.playerRoundsWon = Math.max(0, playerRoundsWon);
    }
    if (typeof opponentRoundsWon === 'number') {
      this.opponentRoundsWon = Math.max(0, opponentRoundsWon);
    }

    const targets = this.computeLayerTargets(
      norm,
      isSurging,
      this.currentRound,
      this.playerRoundsWon,
      this.opponentRoundsWon
    );
    const crossfadeTime = isSurging ? 0.25 : 0.75;

    // Crossfade Layer 1: Nocturnal Library Pad
    if (this.whispersGain) {
      this.whispersGain.gain.setTargetAtTime(targets.whispersTarget, now, crossfadeTime);
    }
    if (this.libraryOscA && this.libraryOscB) {
      this.libraryOscA.frequency.setTargetAtTime(110.0 - (1 - norm) * 6.0, now, 0.8);
      this.libraryOscB.frequency.setTargetAtTime(164.5 + norm * 3.0, now, 0.8);
    }

    // Crossfade Layer 2: Sanctuary String & Glass Choir
    if (this.humGain) {
      this.humGain.gain.setTargetAtTime(targets.humTarget, now, crossfadeTime);
    }
    if (this.humFilter) {
      this.humFilter.frequency.setTargetAtTime(
        Math.max(260, 440 + norm * 480 + targets.roundTension * 160 + targets.humFilterShift),
        now,
        0.7
      );
    }

    // Crossfade Layer 3: Celestial Shimmer
    if (this.shimmerGain) {
      this.shimmerGain.gain.setTargetAtTime(targets.shimmerTarget, now, crossfadeTime);
    }
    if (this.shimmerLfo) {
      this.shimmerLfo.frequency.setTargetAtTime(0.14 + targets.roundTension * 0.18, now, 0.6);
    }
    if (this.shimmerOscA && this.shimmerOscNinth && this.shimmerOscB) {
      const surgeLift = isSurging ? 1.005 : 1;
      const harmonicScale = this.getSoundscapeHarmonicProfile(this.soundscapePreset);
      this.shimmerOscA.frequency.setTargetAtTime(harmonicScale.shimmer[0] * surgeLift, now, 0.6);
      this.shimmerOscNinth.frequency.setTargetAtTime(harmonicScale.shimmer[1] * surgeLift, now, 0.6);
      this.shimmerOscB.frequency.setTargetAtTime(harmonicScale.shimmer[2] * surgeLift, now, 0.6);
    }

    // Crossfade Layer 4: Arcane Decay Deep Resonance
    if (this.tensionGain) {
      this.tensionGain.gain.setTargetAtTime(targets.tensionTarget, now, 0.85);
    }
    if (this.tensionFilter) {
      this.tensionFilter.frequency.setTargetAtTime(210 + targets.roundTension * 240, now, 0.7);
    }
    if (this.tensionPulseLfo) {
      this.tensionPulseLfo.frequency.setTargetAtTime(0.18 + targets.roundTension * 0.28, now, 0.6);
    }

    // Crossfade Arcane Harmony Track A (Player Lead) & Track B (Opponent Shadow)
    if (this.playerLeadGain) {
      this.playerLeadGain.gain.setTargetAtTime(targets.playerLeadTarget, now, 0.9);
    }
    if (this.playerLeadFilter) {
      this.playerLeadFilter.frequency.setTargetAtTime(
        targets.harmonyState === 'player' ? 1480 : 1080,
        now,
        0.8
      );
    }
    if (this.opponentShadowGain) {
      this.opponentShadowGain.gain.setTargetAtTime(targets.opponentShadowTarget, now, 0.9);
    }
    if (this.opponentShadowFilter) {
      this.opponentShadowFilter.frequency.setTargetAtTime(
        targets.harmonyState === 'opponent' ? 430 : 300,
        now,
        0.8
      );
    }
  }

  // ============================================================================
  // HAUNTED BRAKEBILLS ATMOSPHERIC VOICE HOOK & SYNTHESIS ENGINE
  // ============================================================================

  public registerVoiceHook(hook: AtmosphericVoiceHook): () => void {
    this.voiceHooks.add(hook);
    return () => {
      this.voiceHooks.delete(hook);
    };
  }

  public setLanguage(lang: 'en' | 'fr') {
    this.voiceLanguage = lang;
  }

  public setAtmosphericVoiceActive(active: boolean) {
    this.voiceSessionActive = active;
    if (!active) {
      if (this.voiceTimerId !== null && typeof window !== 'undefined') {
        window.clearTimeout(this.voiceTimerId);
        this.voiceTimerId = null;
      }
      this.cancelSpeechSynthesis();
      return;
    }

    if (this.voiceTimerId === null && typeof window !== 'undefined') {
      this.scheduleNextVoicePulse(9500);
    }
  }

  private scheduleNextVoicePulse(initialDelayMs?: number) {
    if (typeof window === 'undefined' || !this.voiceSessionActive) return;
    if (this.voiceTimerId !== null) {
      window.clearTimeout(this.voiceTimerId);
    }
    const delay = initialDelayMs ?? 15000 + Math.floor(Math.random() * 11000);
    this.voiceTimerId = window.setTimeout(() => {
      this.voiceTimerId = null;
      if (!this.voiceSessionActive) return;
      this.triggerAtmosphericVoiceLine();
      this.scheduleNextVoicePulse();
    }, delay);
  }

  private cancelSpeechSynthesis() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speechSynthesis cancel errors
    }
  }

  public getSoundscapePreset(): SoundscapePresetId {
    return this.soundscapePreset;
  }

  public registerSoundscapeListener(cb: (preset: SoundscapePresetId) => void): () => void {
    this.soundscapeListeners.add(cb);
    return () => {
      this.soundscapeListeners.delete(cb);
    };
  }

  public setSoundscapePreset(preset: SoundscapePresetId, playPreview: boolean = false) {
    this.soundscapePreset = preset;
    this.savePrefs();
    this.soundscapeListeners.forEach((cb) => {
      try {
        cb(preset);
      } catch {
        // Ignore listener errors
      }
    });
    if (playPreview) {
      this.userGestureObserved = true;
      this.initCtx(true);
      if (!this.isHumming && !this.musicMuted) {
        const p = this.pendingHumParams;
        this.startAmbientHum(
          p.ambientMagic,
          p.maxAmbient,
          p.isSurging,
          p.roundNumber,
          p.playerRoundsWon,
          p.opponentRoundsWon
        );
      }
    }
    this.applySoundscapeAcoustics();
    if (playPreview) {
      this.triggerSoundscapePreview(preset);
    }
  }

  public sampleAudioSpectrum(
    outBands: Float32Array,
    outWave: Float32Array
  ): { isLiveAudio: boolean; rms: number; peak: number } {
    const bandCount = outBands.length;
    const waveLen = outWave.length;

    if (
      !this.analyser ||
      !this.freqBuffer ||
      !this.waveBuffer ||
      !this.ctx ||
      this.ctx.state !== 'running' ||
      this.isMuted
    ) {
      return { isLiveAudio: false, rms: 0, peak: 0 };
    }

    this.analyser.getByteFrequencyData(this.freqBuffer);
    this.analyser.getByteTimeDomainData(this.waveBuffer);

    const binCount = this.freqBuffer.length;
    const usableBins = Math.max(8, Math.floor(binCount * 0.78));
    let peak = 0;

    for (let i = 0; i < bandCount; i++) {
      // Exponential-leaning bin mapping so lower/mid harmonics spread naturally across the table width
      const t0 = i / bandCount;
      const t1 = (i + 1) / bandCount;
      const startBin = Math.min(usableBins - 1, Math.floor(Math.pow(t0, 1.35) * usableBins));
      const endBin = Math.max(
        startBin + 1,
        Math.min(usableBins, Math.ceil(Math.pow(t1, 1.35) * usableBins))
      );

      let sum = 0;
      for (let b = startBin; b < endBin; b++) {
        sum += this.freqBuffer[b];
      }
      const avg = sum / Math.max(1, endBin - startBin);
      const norm = Math.min(1, Math.pow(avg / 255, 0.85) * 1.18);
      outBands[i] = norm;
      if (norm > peak) peak = norm;
    }

    let sqSum = 0;
    const srcLen = this.waveBuffer.length;
    for (let i = 0; i < waveLen; i++) {
      const idx = Math.min(srcLen - 1, Math.floor((i / Math.max(1, waveLen - 1)) * (srcLen - 1)));
      const centered = (this.waveBuffer[idx] - 128) / 128;
      // Amplify subtle ambient oscillator levels gently while softly saturating loud SFX transients
      const boosted = Math.tanh(centered * 3.8);
      outWave[i] = boosted;
      sqSum += boosted * boosted;
    }

    const rms = Math.min(1, Math.sqrt(sqSum / Math.max(1, waveLen)));
    return { isLiveAudio: true, rms, peak };
  }

  private getSoundscapeHarmonicProfile(preset: SoundscapePresetId): {
    pad: [number, number, number, number];
    shimmer: [number, number, number];
  } {
    switch (preset) {
      case 'neitherlands':
        // Crystalline planar C Lydian / fourths (C2 / C4 / G4 / B4 + shimmer C5/D5/G5)
        return {
          pad: [65.41, 261.63, 392.0, 493.88],
          shimmer: [523.25, 587.33, 783.99],
        };
      case 'physical_cottage':
        // Warm D Dorian hearth resonance (D2 / D3 / A3 / C4 + shimmer G4/A4/D5)
        return {
          pad: [73.42, 146.83, 220.0, 261.63],
          shimmer: [392.0, 440.0, 587.33],
        };
      case 'fillory_glade':
        // Lush F Major 9th Fillory Wilderness chord (F2 / F3 / A3 / E4 + shimmer A4/C5/E5)
        return {
          pad: [87.31, 174.61, 220.0, 329.63],
          shimmer: [440.0, 523.25, 659.25],
        };
      case 'festive_cheer':
        // Bright G Major Solstice hearth chord (G2 / G3 / B3 / D4 + shimmer G4/B4/D5)
        return {
          pad: [98.0, 196.0, 246.94, 293.66],
          shimmer: [392.0, 493.88, 587.33],
        };
      case 'brakebills_library':
      default:
        // Haunting A Minor 9th chamber organ (A1 / A3 / C4 / E4 + shimmer A4/B4/E5)
        return {
          pad: [55.0, 220.4, 261.2, 329.9],
          shimmer: [440.0, 494.4, 659.8],
        };
    }
  }

  private applySoundscapeAcoustics() {
    if (!this.ctx || !this.isHumming) return;
    const now = this.ctx.currentTime;

    const tuning: Record<
      SoundscapePresetId,
      {
        echoFreq: number;
        echoFeedback: number;
        reverbSend: number;
        bedFreq: number;
        bedQ: number;
        bedGain: number;
        rumbleGain: number;
        libraryAirGain: number;
        fountainGain: number;
        canopyGain: number;
      }
    > = {
      brakebills_library: {
        echoFreq: 1450,
        echoFeedback: 0.42,
        reverbSend: 0.48,
        bedFreq: 460,
        bedQ: 1.8,
        bedGain: 0.055,
        rumbleGain: 0,
        libraryAirGain: 0.088,
        fountainGain: 0,
        canopyGain: 0,
      },
      neitherlands: {
        echoFreq: 2650,
        echoFeedback: 0.56,
        reverbSend: 0.66,
        bedFreq: 980,
        bedQ: 1.35,
        bedGain: 0.068,
        rumbleGain: 0,
        libraryAirGain: 0,
        fountainGain: 0.125,
        canopyGain: 0,
      },
      physical_cottage: {
        echoFreq: 1050,
        echoFeedback: 0.28,
        reverbSend: 0.34,
        bedFreq: 310,
        bedQ: 2.0,
        bedGain: 0.095,
        rumbleGain: 0.165,
        libraryAirGain: 0,
        fountainGain: 0,
        canopyGain: 0,
      },
      fillory_glade: {
        echoFreq: 2050,
        echoFeedback: 0.48,
        reverbSend: 0.56,
        bedFreq: 690,
        bedQ: 1.5,
        bedGain: 0.068,
        rumbleGain: 0,
        libraryAirGain: 0,
        fountainGain: 0,
        canopyGain: 0.115,
      },
      festive_cheer: {
        echoFreq: 2450,
        echoFeedback: 0.46,
        reverbSend: 0.56,
        bedFreq: 760,
        bedQ: 1.5,
        bedGain: 0.062,
        rumbleGain: 0.085,
        libraryAirGain: 0,
        fountainGain: 0,
        canopyGain: 0.036,
      },
    };

    const cfg = tuning[this.soundscapePreset] || tuning.brakebills_library;
    const harmonic = this.getSoundscapeHarmonicProfile(this.soundscapePreset);
    const surgeLift = this.currentSurging ? 1.005 : 1;

    if (this.humOscSub && this.humOscRoot && this.humOscThird && this.humOscFifth) {
      this.humOscSub.frequency.setTargetAtTime(harmonic.pad[0], now, 0.7);
      this.humOscRoot.frequency.setTargetAtTime(harmonic.pad[1], now, 0.7);
      this.humOscThird.frequency.setTargetAtTime(harmonic.pad[2], now, 0.7);
      this.humOscFifth.frequency.setTargetAtTime(harmonic.pad[3], now, 0.7);
    }
    if (this.shimmerOscA && this.shimmerOscNinth && this.shimmerOscB) {
      this.shimmerOscA.frequency.setTargetAtTime(harmonic.shimmer[0] * surgeLift, now, 0.7);
      this.shimmerOscNinth.frequency.setTargetAtTime(harmonic.shimmer[1] * surgeLift, now, 0.7);
      this.shimmerOscB.frequency.setTargetAtTime(harmonic.shimmer[2] * surgeLift, now, 0.7);
    }

    if (this.reverbEchoFilter) {
      this.reverbEchoFilter.frequency.setTargetAtTime(cfg.echoFreq, now, 0.45);
    }
    if (this.reverbFeedbackGain) {
      this.reverbFeedbackGain.gain.setTargetAtTime(cfg.echoFeedback, now, 0.45);
    }
    if (this.ambientReverbInput) {
      this.ambientReverbInput.gain.setTargetAtTime(cfg.reverbSend, now, 0.45);
    }
    if (this.envBedFilter) {
      this.envBedFilter.frequency.setTargetAtTime(cfg.bedFreq, now, 0.6);
      this.envBedFilter.Q.setTargetAtTime(cfg.bedQ, now, 0.6);
    }
    if (this.envBedGain) {
      this.envBedGain.gain.setTargetAtTime(cfg.bedGain, now, 0.6);
    }
    if (this.envFireRumbleGain) {
      this.envFireRumbleGain.gain.setTargetAtTime(cfg.rumbleGain, now, 0.6);
    }
    if (this.envLibraryAirGain) {
      this.envLibraryAirGain.gain.setTargetAtTime(cfg.libraryAirGain, now, 0.6);
    }
    if (this.envNeitherlandsFountainGain) {
      this.envNeitherlandsFountainGain.gain.setTargetAtTime(cfg.fountainGain, now, 0.6);
    }
    if (this.envFilloryCanopyGain) {
      this.envFilloryCanopyGain.gain.setTargetAtTime(cfg.canopyGain, now, 0.6);
    }
  }

  private emitBookRustle(gainBoost: number = 1) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (!this.sharedVoiceNoiseBuffer) {
      this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
    }

    // Two delicate turning-page parchment rustles
    [0, 0.17].forEach((offset, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = this.sharedVoiceNoiseBuffer!;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(idx === 0 ? 2250 : 2750, now + offset);
      filter.Q.setValueAtTime(2.4, now + offset);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now + offset);
      env.gain.linearRampToValueAtTime(0.14 * gainBoost, now + offset + 0.035);
      env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.24);

      src.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain!);
      if (this.ambientReverbInput) env.connect(this.ambientReverbInput);

      src.start(now + offset, Math.random() * 1.4, 0.26);
      src.stop(now + offset + 0.27);
    });
  }

  private emitMuffledWhisper(gainBoost: number = 1) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (!this.sharedVoiceNoiseBuffer) {
      this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
    }

    const src = ctx.createBufferSource();
    src.buffer = this.sharedVoiceNoiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620 + Math.random() * 220, now);
    filter.Q.setValueAtTime(6.0, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.115 * gainBoost, now + 0.18);
    env.gain.linearRampToValueAtTime(0.072 * gainBoost, now + 0.48);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.ambientReverbInput || this.musicGain);
    env.connect(this.musicGain);

    src.start(now, Math.random() * 1.1, 0.98);
    src.stop(now + 1.0);
  }

  private emitEtherealChime(gainBoost: number = 1) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const chimes = [880.0, 987.77, 1174.66, 1318.51, 1567.98, 1760.0];
    const baseFreq = chimes[Math.floor(Math.random() * chimes.length)];

    [0, 0.24].forEach((offset, idx) => {
      const freq = idx === 0 ? baseFreq : baseFreq * 1.25;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now + offset);
      env.gain.linearRampToValueAtTime((idx === 0 ? 0.065 : 0.044) * gainBoost, now + offset + 0.05);
      env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 2.8);

      osc.connect(env);
      env.connect(this.ambientReverbInput || this.musicGain!);
      env.connect(this.musicGain!);

      osc.start(now + offset);
      osc.stop(now + offset + 2.95);
    });
  }

  private emitFireCrackle(gainBoost: number = 1) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (!this.sharedVoiceNoiseBuffer) {
      this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
    }

    const popCount = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < popCount; i++) {
      const offset = i * (0.06 + Math.random() * 0.18);
      const src = ctx.createBufferSource();
      src.buffer = this.sharedVoiceNoiseBuffer;
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(1900 + Math.random() * 2200, now + offset);
      hp.Q.setValueAtTime(2.8, now + offset);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now + offset);
      env.gain.linearRampToValueAtTime((0.16 + Math.random() * 0.08) * gainBoost, now + offset + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.055);

      src.connect(hp);
      hp.connect(env);
      env.connect(this.musicGain);

      src.start(now + offset, Math.random() * 1.5, 0.065);
      src.stop(now + offset + 0.07);
    }
  }

  private emitWindGust(gainBoost: number = 1) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (!this.sharedVoiceNoiseBuffer) {
      this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
    }

    const src = ctx.createBufferSource();
    src.buffer = this.sharedVoiceNoiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 1.0);
    filter.frequency.exponentialRampToValueAtTime(220, now + 2.3);
    filter.Q.setValueAtTime(3.0, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.115 * gainBoost, now + 0.85);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.35);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);
    if (this.ambientReverbInput) env.connect(this.ambientReverbInput);

    src.start(now, Math.random() * 0.8, 2.4);
    src.stop(now + 2.45);
  }

  private emitWoodlandHarp(gainBoost: number = 1) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [523.25, 587.33, 659.25, 783.99, 987.77];
    const first = notes[Math.floor(Math.random() * notes.length)];
    const second = notes[Math.min(notes.length - 1, notes.indexOf(first) + 1)];

    [first, second].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600, now + idx * 0.14);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now + idx * 0.14);
      env.gain.linearRampToValueAtTime(0.062 * gainBoost, now + idx * 0.14 + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 1.85);

      osc.connect(lp);
      lp.connect(env);
      env.connect(this.musicGain!);
      if (this.ambientReverbInput) env.connect(this.ambientReverbInput);

      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 1.95);
    });
  }

  private emitSleighBells(gainBoost: number = 1) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    if (!this.sharedVoiceNoiseBuffer) {
      this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
    }

    // Two rhythmic sleigh-bell jingle strokes with shimmering brass partials + crisp filtered air
    const strokes = [0, 0.21];
    strokes.forEach((offset, strokeIdx) => {
      const t0 = now + offset;
      const strokeScale = strokeIdx === 0 ? 1.0 : 0.78;

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.sharedVoiceNoiseBuffer!;
      noiseSrc.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(6200 + strokeIdx * 450, t0);
      hp.Q.setValueAtTime(3.0, t0);

      const noiseEnv = ctx.createGain();
      noiseEnv.gain.setValueAtTime(0.0001, t0);
      noiseEnv.gain.linearRampToValueAtTime(0.11 * gainBoost * strokeScale, t0 + 0.012);
      noiseEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);

      noiseSrc.connect(hp);
      hp.connect(noiseEnv);
      noiseEnv.connect(this.musicGain!);
      if (this.ambientReverbInput) noiseEnv.connect(this.ambientReverbInput);

      noiseSrc.start(t0, Math.random() * 1.2, 0.17);
      noiseSrc.stop(t0 + 0.18);

      const bellPartials = [2637.02, 3520.0, 4186.01, 5274.04];
      bellPartials.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 45, t0 + idx * 0.009);

        const bellEnv = ctx.createGain();
        const peak = (0.034 - idx * 0.005) * gainBoost * strokeScale;
        bellEnv.gain.setValueAtTime(0.0001, t0 + idx * 0.009);
        bellEnv.gain.linearRampToValueAtTime(Math.max(0.008, peak), t0 + idx * 0.009 + 0.007);
        bellEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + idx * 0.009 + 0.22);

        osc.connect(bellEnv);
        bellEnv.connect(this.musicGain!);
        if (this.ambientReverbInput) bellEnv.connect(this.ambientReverbInput);

        osc.start(t0 + idx * 0.009);
        osc.stop(t0 + idx * 0.009 + 0.25);
      });
    });
  }

  private emitHolidayChimes(gainBoost: number = 1) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Joyful solstice bell progressions in warm Major / Lydian voicings
    const motifs = [
      [523.25, 659.25, 783.99, 1046.5],
      [783.99, 987.77, 1174.66, 1567.98],
      [587.33, 739.99, 880.0, 1174.66],
      [659.25, 783.99, 987.77, 1318.51],
    ];
    const phrase = motifs[Math.floor(Math.random() * motifs.length)];

    phrase.forEach((freq, idx) => {
      const t0 = now + idx * 0.14;
      const fundamental = ctx.createOscillator();
      fundamental.type = 'sine';
      fundamental.frequency.setValueAtTime(freq, t0);

      const shimmerPartial = ctx.createOscillator();
      shimmerPartial.type = 'sine';
      shimmerPartial.frequency.setValueAtTime(freq * 2.0, t0);

      const partialGain = ctx.createGain();
      partialGain.gain.setValueAtTime(0.24, t0);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.055 * gainBoost, t0 + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.25);

      fundamental.connect(env);
      shimmerPartial.connect(partialGain);
      partialGain.connect(env);
      env.connect(this.musicGain!);
      if (this.ambientReverbInput) env.connect(this.ambientReverbInput);

      fundamental.start(t0);
      shimmerPartial.start(t0);
      fundamental.stop(t0 + 2.4);
      shimmerPartial.stop(t0 + 2.4);
    });
  }

  private emitPeriodicSoundscapeCue() {
    if (this.isMuted || this.musicMuted || !this.ctx || this.ctx.state !== 'running') return;
    const surgeMult = this.currentSurging ? 1.25 : 1.0;

    try {
      if (this.soundscapePreset === 'brakebills_library') {
        const r = Math.random();
        if (r < 0.42) {
          this.emitBookRustle(surgeMult);
        } else if (r < 0.72) {
          this.emitMuffledWhisper(surgeMult);
        }
      } else if (this.soundscapePreset === 'neitherlands') {
        if (Math.random() < 0.65) {
          this.emitEtherealChime(surgeMult);
        }
      } else if (this.soundscapePreset === 'physical_cottage') {
        const r = Math.random();
        if (r < 0.72) {
          this.emitFireCrackle(surgeMult);
        }
        if (r > 0.55) {
          this.emitWindGust(0.85 * surgeMult);
        }
      } else if (this.soundscapePreset === 'festive_cheer') {
        const r = Math.random();
        if (r < 0.45) {
          this.emitSleighBells(surgeMult);
        } else if (r < 0.85) {
          this.emitHolidayChimes(surgeMult);
        } else {
          this.emitFireCrackle(0.65 * surgeMult);
        }
      } else {
        const r = Math.random();
        if (r < 0.52) {
          this.emitWoodlandHarp(surgeMult);
        } else if (r < 0.8) {
          this.emitWindGust(0.65 * surgeMult);
        }
      }
    } catch {
      // Ignore transient Web Audio errors
    }
  }

  private triggerSoundscapePreview(preset: SoundscapePresetId) {
    if (this.isMuted || this.musicMuted) return;
    this.ensureRunningAudio(() => {
      if (!this.isHumming) {
        const p = this.pendingHumParams;
        this.startAmbientHum(
          p.ambientMagic,
          p.maxAmbient,
          p.isSurging,
          p.roundNumber,
          p.playerRoundsWon,
          p.opponentRoundsWon
        );
      }
      window.setTimeout(() => {
        if (!this.ctx || this.ctx.state !== 'running') return;
        if (preset === 'brakebills_library') {
          this.emitBookRustle(1.25);
          window.setTimeout(() => this.emitMuffledWhisper(1.15), 240);
        } else if (preset === 'neitherlands') {
          this.emitEtherealChime(1.3);
        } else if (preset === 'physical_cottage') {
          this.emitFireCrackle(1.3);
          this.emitWindGust(0.95);
        } else if (preset === 'festive_cheer') {
          this.emitSleighBells(1.25);
          window.setTimeout(() => this.emitHolidayChimes(1.3), 220);
        } else {
          this.emitWoodlandHarp(1.3);
        }
      }, 25);
    });
  }

  private selectCategoryForAmbient(norm: number, isSurging: boolean): AtmosphericVoiceCategory {
    const r = Math.random();
    if (isSurging) {
      return r < 0.45 ? 'laughter' : r < 0.78 ? 'incantation' : 'whisper';
    }
    if (this.soundscapePreset === 'brakebills_library' && norm < 0.72) {
      return r < 0.76 ? 'whisper' : 'incantation';
    }
    if (norm < 0.45) {
      return r < 0.85 ? 'whisper' : 'incantation';
    }
    if (norm < 0.75) {
      if (r < 0.52) return 'whisper';
      return r < 0.88 ? 'incantation' : 'laughter';
    }
    // Strong ambient magic (>= 75%): hushed spectral incantations & airy phantom chuckles
    return r < 0.4 ? 'laughter' : r < 0.74 ? 'incantation' : 'whisper';
  }

  private pickVoiceLine(category: AtmosphericVoiceCategory): VoiceLineEntry {
    const bank = BRAKEBILLS_VOICE_BANK[category];
    let idx = Math.floor(Math.random() * bank.length);
    if (bank.length > 1 && idx === this.lastLineIndexByCat[category]) {
      idx = (idx + 1) % bank.length;
    }
    this.lastLineIndexByCat[category] = idx;
    return bank[idx];
  }

  public getWhisperVolume(): number {
    return this.whisperVolume;
  }

  public setWhisperVolume(volume: number) {
    this.whisperVolume = Math.max(0, Math.min(1, volume));
    this.savePrefs();
  }

  public getWhisperPitch(): number {
    return this.whisperPitch;
  }

  public setWhisperPitch(pitch: number) {
    this.whisperPitch = Math.max(0.5, Math.min(1.5, pitch));
    this.savePrefs();
  }

  public previewWhisper() {
    if (this.isMuted || this.musicMuted || this.whisperVolume <= 0.01) return;
    const nowMs = Date.now();
    if (nowMs - this.lastWhisperPreviewMs < 360) return;
    this.lastWhisperPreviewMs = nowMs;

    this.ensureRunningAudio(() => {
      this.playFormantVoiceTexture('whisper');
    });
  }

  private playFormantVoiceTexture(category: AtmosphericVoiceCategory) {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
    const volScale = this.whisperVolume <= 0.01 ? 0 : Math.min(1.5, this.whisperVolume / 0.7);
    if (volScale <= 0) return;

    const pitchMult = Math.max(0.5, Math.min(1.5, this.whisperPitch));
    const clampF1 = (hz: number) => Math.max(260, Math.min(1400, hz * pitchMult));
    const clampF2 = (hz: number) => Math.max(850, Math.min(3400, hz * pitchMult));
    const clampSib = (hz: number) =>
      Math.max(2000, Math.min(5600, hz * Math.pow(pitchMult, 0.65)));

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dest = this.ambientReverbInput || this.musicGain;

    // Pure breathy multi-formant ghostly whisper engine (no bright singing oscillators)
    if (!this.sharedVoiceNoiseBuffer) {
      this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.8);
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.sharedVoiceNoiseBuffer;
    noiseSrc.loop = true;

    // Primary vocal-tract whisper formants (F1 hollow throat resonance, F2 spectral vowel whisper, Sibilant air)
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(clampF1(640), now);
    f1.Q.setValueAtTime(6.8, now);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(clampF2(1780), now);
    f2.Q.setValueAtTime(8.5, now);

    const sibilantFilter = ctx.createBiquadFilter();
    sibilantFilter.type = 'bandpass';
    sibilantFilter.frequency.setValueAtTime(clampSib(3600), now);
    sibilantFilter.Q.setValueAtTime(3.2, now);

    const breathGain = ctx.createGain();
    breathGain.gain.setValueAtTime(0.0001, now);

    const sibilantGain = ctx.createGain();
    sibilantGain.gain.setValueAtTime(0.0001, now);

    // Ghostly cavernous echo delay feedback loop so whispers trail across the hall
    const echoDelay = ctx.createDelay(0.8);
    echoDelay.delayTime.setValueAtTime(0.24, now);
    const echoGain = ctx.createGain();
    echoGain.gain.setValueAtTime(0.42, now);
    const echoLowpass = ctx.createBiquadFilter();
    echoLowpass.type = 'lowpass';
    echoLowpass.frequency.setValueAtTime(Math.min(4200, 2200 * Math.pow(pitchMult, 0.5)), now);

    noiseSrc.connect(f1);
    noiseSrc.connect(f2);
    noiseSrc.connect(sibilantFilter);

    f1.connect(breathGain);
    f2.connect(breathGain);
    sibilantFilter.connect(sibilantGain);

    breathGain.connect(dest);
    sibilantGain.connect(dest);

    breathGain.connect(echoDelay);
    sibilantGain.connect(echoDelay);
    echoDelay.connect(echoLowpass);
    echoLowpass.connect(echoGain);
    echoGain.connect(dest);

    let totalDuration = 2.2;

    if (category === 'whisper') {
      // Shivering breathy spectral sighs with soft consonant air wisps
      const syllables = [
        { offset: 0.05, dur: 0.5, f1: 580, f2: 1620, air: 0.105, sib: 0.042 },
        { offset: 0.64, dur: 0.44, f1: 710, f2: 1940, air: 0.088, sib: 0.035 },
        { offset: 1.18, dur: 0.78, f1: 520, f2: 1480, air: 0.112, sib: 0.046 },
      ];
      totalDuration = 2.15;

      for (const s of syllables) {
        const t0 = now + s.offset;
        f1.frequency.setTargetAtTime(clampF1(s.f1), t0, 0.06);
        f2.frequency.setTargetAtTime(clampF2(s.f2), t0, 0.06);
        sibilantFilter.frequency.setTargetAtTime(clampSib(3400 + Math.random() * 900), t0, 0.05);
        breathGain.gain.setTargetAtTime(s.air * volScale, t0, 0.07);
        breathGain.gain.setTargetAtTime(0.0001, t0 + s.dur * 0.55, 0.14);
        sibilantGain.gain.setTargetAtTime(s.sib * volScale, t0, 0.04);
        sibilantGain.gain.setTargetAtTime(0.0001, t0 + s.dur * 0.35, 0.11);
      }
    } else if (category === 'incantation') {
      // Hushed rapid Latin-cadence whispered chant dissolving into echo
      const phrases = [
        { offset: 0.04, dur: 0.38, f1: 620, f2: 1580 },
        { offset: 0.46, dur: 0.36, f1: 740, f2: 2050 },
        { offset: 0.88, dur: 0.42, f1: 660, f2: 1720 },
        { offset: 1.38, dur: 0.76, f1: 540, f2: 1420 },
      ];
      totalDuration = 2.35;

      for (const p of phrases) {
        const t0 = now + p.offset;
        f1.frequency.setTargetAtTime(clampF1(p.f1), t0, 0.05);
        f2.frequency.setTargetAtTime(clampF2(p.f2), t0, 0.05);
        breathGain.gain.setTargetAtTime(0.11 * volScale, t0, 0.06);
        breathGain.gain.setTargetAtTime(0.0001, t0 + p.dur * 0.58, 0.13);
        sibilantGain.gain.setTargetAtTime(0.04 * volScale, t0, 0.035);
        sibilantGain.gain.setTargetAtTime(0.0001, t0 + p.dur * 0.4, 0.09);
      }
    } else {
      // Hollow breathy spectral chuckle-whispers ("h-ha-ha...") with zero bright melodic buzz
      const bursts = [
        { offset: 0.04, f1: 780, f2: 2150 },
        { offset: 0.24, f1: 720, f2: 1960 },
        { offset: 0.45, f1: 660, f2: 1780 },
        { offset: 0.68, f1: 590, f2: 1560 },
      ];
      totalDuration = 1.45;

      for (const b of bursts) {
        const t0 = now + b.offset;
        f1.frequency.setValueAtTime(clampF1(b.f1), t0);
        f2.frequency.setValueAtTime(clampF2(b.f2), t0);
        breathGain.gain.setValueAtTime(0.0001, t0);
        breathGain.gain.linearRampToValueAtTime(0.098 * volScale, t0 + 0.025);
        breathGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.17);
        sibilantGain.gain.setValueAtTime(0.0001, t0);
        sibilantGain.gain.linearRampToValueAtTime(0.038 * volScale, t0 + 0.02);
        sibilantGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      }
    }

    noiseSrc.start(now);
    noiseSrc.stop(now + totalDuration + 0.15);
  }

  private speakUtteranceIfAvailable(category: AtmosphericVoiceCategory, entry: VoiceLineEntry) {
    try {
      if (this.whisperVolume <= 0.01) return;
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const synth = window.speechSynthesis;
      if (!synth || synth.speaking || synth.pending) return;

      const voices = synth.getVoices();
      if (!voices || voices.length === 0) return;

      const textToSpeak = this.voiceLanguage === 'fr' ? entry.textFr : entry.text;
      const utter = new SpeechSynthesisUtterance(textToSpeak);
      const targetPrefix = this.voiceLanguage === 'fr' ? 'fr' : 'en';
      const matchedVoice = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
      if (matchedVoice) {
        utter.voice = matchedVoice;
      }
      utter.lang = this.voiceLanguage === 'fr' ? 'fr-FR' : 'en-US';
      // Keep spoken text ultra-faint and hushed while respecting Whisper Control volume & pitch sliders
      const volScale = Math.min(1.5, this.whisperVolume / 0.7);
      const baseVol = category === 'whisper' ? 0.08 : 0.1;
      const basePitch = category === 'laughter' ? 0.94 : 0.72;
      utter.volume = Math.max(0, Math.min(0.26, baseVol * volScale));
      utter.rate = category === 'laughter' ? 0.86 : 0.74;
      utter.pitch = Math.max(0.25, Math.min(1.85, basePitch * this.whisperPitch));

      synth.speak(utter);
    } catch {
      // SpeechSynthesis optional; ghostly whisper synth remains primary
    }
  }

  public triggerAtmosphericVoiceLine(forceCategory?: AtmosphericVoiceCategory): AtmosphericVoiceEvent | null {
    if (this.isMuted || this.musicMuted || (typeof document !== 'undefined' && document.hidden)) return null;
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') return null;

    const nowMs = Date.now();
    const cooldownMs = forceCategory ? 4000 : 11500;
    if (nowMs - this.lastVoiceTimestamp < cooldownMs) return null;
    this.lastVoiceTimestamp = nowMs;

    const category =
      forceCategory ?? this.selectCategoryForAmbient(this.currentNorm, this.currentSurging);
    const entry = this.pickVoiceLine(category);

    this.playFormantVoiceTexture(category);
    this.speakUtteranceIfAvailable(category, entry);

    const evt: AtmosphericVoiceEvent = {
      category,
      text: entry.text,
      textFr: entry.textFr,
      ambientNorm: this.currentNorm,
      timestamp: nowMs,
    };

    this.voiceHooks.forEach((hook) => {
      try {
        hook(evt);
      } catch {
        // Isolate listener errors
      }
    });

    return evt;
  }

  public registerGraveyardEchoHook(hook: GraveyardEchoHook): () => void {
    this.graveyardEchoHooks.add(hook);
    return () => {
      this.graveyardEchoHooks.delete(hook);
    };
  }

  public startGraveyardEchoSession(graveyardCards: Card[]) {
    this.graveyardCardsSnapshot = graveyardCards;
    this.graveyardEchoActive = true;

    if (this.graveyardEchoTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.graveyardEchoTimerId);
      this.graveyardEchoTimerId = null;
    }

    if (typeof window === 'undefined' || graveyardCards.length === 0) return;

    // Gentle initial graveyard echo shortly after opening Runic Gallery
    const initialDelay = 620 + Math.random() * 340;
    this.graveyardEchoTimerId = window.setTimeout(() => {
      if (!this.graveyardEchoActive) return;
      this.triggerGraveyardEcho(this.graveyardCardsSnapshot, false);
      this.scheduleNextGraveyardEcho();
    }, initialDelay);
  }

  public updateGraveyardCards(graveyardCards: Card[]) {
    const hadCards = this.graveyardCardsSnapshot.length > 0;
    this.graveyardCardsSnapshot = graveyardCards;
    if (this.graveyardEchoActive && !hadCards && graveyardCards.length > 0) {
      this.scheduleNextGraveyardEcho();
    }
  }

  public stopGraveyardEchoSession() {
    this.graveyardEchoActive = false;
    if (this.graveyardEchoTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.graveyardEchoTimerId);
      this.graveyardEchoTimerId = null;
    }
  }

  private scheduleNextGraveyardEcho() {
    if (!this.graveyardEchoActive || typeof window === 'undefined') return;
    if (this.graveyardEchoTimerId !== null) {
      window.clearTimeout(this.graveyardEchoTimerId);
      this.graveyardEchoTimerId = null;
    }
    const nextDelay = 3800 + Math.random() * 3000;
    this.graveyardEchoTimerId = window.setTimeout(() => {
      if (!this.graveyardEchoActive) return;
      if (this.graveyardCardsSnapshot.length > 0) {
        this.triggerGraveyardEcho(this.graveyardCardsSnapshot, false);
      }
      this.scheduleNextGraveyardEcho();
    }, nextDelay);
  }

  private pickGraveyardEchoLine(graveyardCards: Card[]): {
    entry: VoiceLineEntry;
    sourceCard?: Card;
  } {
    if (graveyardCards.length === 0) {
      const bank = GRAVEYARD_ECHO_BANK.general;
      return { entry: bank[0] };
    }

    // Weight recent discarded/burned cards slightly higher for spatial storytelling
    const pickIdx =
      Math.random() < 0.6 && graveyardCards.length > 1
        ? graveyardCards.length - 1 - Math.floor(Math.random() * Math.min(3, graveyardCards.length))
        : Math.floor(Math.random() * graveyardCards.length);
    const sourceCard = graveyardCards[pickIdx];

    let category: GraveyardEchoCategory = 'general';
    if (sourceCard) {
      if (sourceCard.isEvent && Math.random() < 0.72) {
        category = 'event';
      } else if (sourceCard.isJoker) {
        if (sourceCard.jokerType === 'L') category = 'joker_loss';
        else if (sourceCard.jokerType === 'W') category = 'joker_win';
        else category = 'joker_scale';
      } else if (Math.random() < 0.65) {
        category = sourceCard.discipline;
      }
    }

    const bank = GRAVEYARD_ECHO_BANK[category] || GRAVEYARD_ECHO_BANK.general;
    let idx = Math.floor(Math.random() * bank.length);
    let key = `${category}:${idx}`;
    if (key === this.lastGraveyardPhraseKey) {
      if (bank.length > 1) {
        idx = (idx + 1) % bank.length;
        key = `${category}:${idx}`;
      } else {
        const fallback = GRAVEYARD_ECHO_BANK.general;
        const fbIdx = Math.floor(Math.random() * fallback.length);
        this.lastGraveyardPhraseKey = `general:${fbIdx}`;
        return { entry: fallback[fbIdx], sourceCard };
      }
    }
    this.lastGraveyardPhraseKey = key;
    return { entry: bank[idx], sourceCard };
  }

  private playGraveyardWhisperEcho(sourceCard: Card | undefined, graveyardCount: number) {
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.musicGain) return;
        const volScale = this.whisperVolume <= 0.01 ? 0 : Math.min(1.4, this.whisperVolume / 0.7);
        if (volScale <= 0) return;

        const dest = this.ambientReverbInput || this.musicGain;

        // Subtle depth amplification with more cards accumulated in the graveyard
        const depthMult = 0.85 + Math.min(0.4, graveyardCount * 0.045);
        const pitchMult = Math.max(0.5, Math.min(1.5, this.whisperPitch));

        if (!this.sharedVoiceNoiseBuffer) {
          this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.8);
        }

        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = this.sharedVoiceNoiseBuffer;
        noiseSrc.loop = true;

        // Hollow receding formants darker than foreground library whispers
        const f1 = ctx.createBiquadFilter();
        f1.type = 'bandpass';
        f1.frequency.setValueAtTime(Math.max(240, Math.min(1150, 490 * pitchMult)), now);
        f1.Q.setValueAtTime(6.8, now);

        const f2 = ctx.createBiquadFilter();
        f2.type = 'bandpass';
        f2.frequency.setValueAtTime(Math.max(760, Math.min(2800, 1460 * pitchMult)), now);
        f2.Q.setValueAtTime(8.5, now);

        const sibilantFilter = ctx.createBiquadFilter();
        sibilantFilter.type = 'bandpass';
        sibilantFilter.frequency.setValueAtTime(
          Math.max(1900, Math.min(4800, 3100 * Math.pow(pitchMult, 0.6))),
          now
        );
        sibilantFilter.Q.setValueAtTime(3.2, now);

        const voiceBus = ctx.createGain();
        voiceBus.gain.setValueAtTime(0.0001, now);

        const sibGain = ctx.createGain();
        sibGain.gain.setValueAtTime(0.0001, now);

        noiseSrc.connect(f1);
        noiseSrc.connect(f2);
        noiseSrc.connect(sibilantFilter);

        f1.connect(voiceBus);
        f2.connect(voiceBus);
        sibilantFilter.connect(sibGain);
        sibGain.connect(voiceBus);

        // Weight stereo placement gently toward the right-of-center Cut Pile
        let spatialOut: AudioNode = voiceBus;
        try {
          if (typeof ctx.createStereoPanner === 'function') {
            const panner = ctx.createStereoPanner();
            panner.pan.setValueAtTime(0.22 + Math.random() * 0.32, now);
            voiceBus.connect(panner);
            spatialOut = panner;
          }
        } catch {
          spatialOut = voiceBus;
        }

        // Direct hush + 3-tap progressively darkening echo tail from the graveyard pile
        const dryGain = ctx.createGain();
        dryGain.gain.setValueAtTime(0.55, now);
        spatialOut.connect(dryGain);
        dryGain.connect(dest);

        const echoTaps = [
          { delay: 0.26, cutoff: 1750, gain: 0.44 },
          { delay: 0.54, cutoff: 1150, gain: 0.27 },
          { delay: 0.86, cutoff: 780, gain: 0.16 },
        ];

        for (const tap of echoTaps) {
          const dNode = ctx.createDelay(1.2);
          dNode.delayTime.setValueAtTime(tap.delay, now);
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(Math.min(3200, tap.cutoff * Math.pow(pitchMult, 0.4)), now);
          const g = ctx.createGain();
          g.gain.setValueAtTime(tap.gain, now);

          spatialOut.connect(dNode);
          dNode.connect(lp);
          lp.connect(g);
          g.connect(dest);
        }

        // Two-to-three hushed syllable swells
        const phrases = [
          { offset: 0.04, dur: 0.46, f1: 480, f2: 1380, peak: 0.082 },
          { offset: 0.54, dur: 0.52, f1: 560, f2: 1640, peak: 0.072 },
          { offset: 1.12, dur: 0.64, f1: 430, f2: 1240, peak: 0.078 },
        ];

        for (const p of phrases) {
          const t0 = now + p.offset;
          const fShift = 0.92 + Math.random() * 0.16;
          f1.frequency.setTargetAtTime(
            Math.max(240, Math.min(1200, p.f1 * fShift * pitchMult)),
            t0,
            0.07
          );
          f2.frequency.setTargetAtTime(
            Math.max(760, Math.min(2800, p.f2 * fShift * pitchMult)),
            t0,
            0.07
          );
          voiceBus.gain.setTargetAtTime(p.peak * volScale * depthMult, t0, 0.08);
          voiceBus.gain.setTargetAtTime(0.0001, t0 + p.dur * 0.52, 0.16);
          sibGain.gain.setTargetAtTime(0.032 * volScale * depthMult, t0, 0.045);
          sibGain.gain.setTargetAtTime(0.0001, t0 + p.dur * 0.36, 0.1);
        }

        // Subtle discipline glass harmonic if echoing a specific discarded card
        if (sourceCard) {
          const disciplineHzMap: Record<MagicDiscipline, number> = {
            physical: 293.66,
            knowledge: 392.0,
            illusion: 523.25,
            enchantment: 440.0,
            natural: 349.23,
          };
          const baseHz = sourceCard.isJoker
            ? sourceCard.jokerType === 'L'
              ? 246.94
              : 587.33
            : disciplineHzMap[sourceCard.discipline] || 392.0;

          const chimeOsc = ctx.createOscillator();
          chimeOsc.type = 'sine';
          chimeOsc.frequency.setValueAtTime(baseHz * (0.94 + Math.random() * 0.12), now + 0.08);

          const chimeGain = ctx.createGain();
          chimeGain.gain.setValueAtTime(0.0001, now + 0.08);
          chimeGain.gain.linearRampToValueAtTime(0.025 * volScale, now + 0.28);
          chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

          chimeOsc.connect(chimeGain);
          chimeGain.connect(dest);
          chimeOsc.start(now + 0.08);
          chimeOsc.stop(now + 2.0);
        }

        noiseSrc.start(now);
        noiseSrc.stop(now + 2.1);
      });
    } catch {
      // Non-fatal audio synthesis error
    }
  }

  public triggerGraveyardEcho(
    graveyardCards: Card[],
    isInteractiveFlip: boolean = false
  ): GraveyardEchoEvent | null {
    if (graveyardCards.length === 0) return null;
    if (
      this.isMuted ||
      this.musicMuted ||
      this.whisperVolume <= 0.01 ||
      (typeof document !== 'undefined' && document.hidden)
    ) {
      return null;
    }

    const nowMs = Date.now();
    const minCooldownMs = isInteractiveFlip ? 1200 : 2800;
    if (nowMs - this.lastGraveyardEchoMs < minCooldownMs) return null;
    this.lastGraveyardEchoMs = nowMs;

    const { entry, sourceCard } = this.pickGraveyardEchoLine(graveyardCards);
    this.playGraveyardWhisperEcho(sourceCard, graveyardCards.length);

    const evt: GraveyardEchoEvent = {
      text: entry.text,
      textFr: entry.textFr,
      sourceCard,
      graveyardCount: graveyardCards.length,
      timestamp: nowMs,
    };

    this.graveyardEchoHooks.forEach((hook) => {
      try {
        hook(evt);
      } catch {
        // Isolate listener errors
      }
    });

    return evt;
  }

  // Card Draw / Snap sound
  public playCardSnap() {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(800, now);
        filter.Q.setValueAtTime(3, now);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.1);
      });
    } catch {
      // Ignore
    }
  }

  // Card Cut sound
  public playCardCut() {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        [0, 0.06].forEach((offset, idx) => {
          if (!this.sfxGain) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(idx === 0 ? 320 : 480, now + offset);
          osc.frequency.exponentialRampToValueAtTime(80, now + offset + 0.05);

          gain.gain.setValueAtTime(0.3, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.06);

          osc.connect(gain);
          gain.connect(this.sfxGain);

          osc.start(now + offset);
          osc.stop(now + offset + 0.07);
        });
      });
    } catch {
      // Ignore
    }
  }

  // Magic Transmutation / Swap Success Chime
  public playMagicChime() {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 arpeggio
        notes.forEach((freq, idx) => {
          if (!this.sfxGain) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);

          gain.gain.setValueAtTime(0, now + idx * 0.06);
          gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.06 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.4);

          osc.connect(gain);
          gain.connect(this.sfxGain);

          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.45);
        });
      });
    } catch {
      // Ignore
    }
  }

  /**
   * Spectral Echo audio layer for successful card transmutations.
   * Modulates fundamental & harmonic echo pitch based on the final card value
   * (1–10 in Brakebills Push, 2–14 in Original Mode) across an ascending D-Lydian scale,
   * creating a stereo cascading ghost-hall shimmer tail behind the transmutation chime.
   */
  public playTransmutationSpectralEcho(finalCardValue: number) {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;

        // D-Lydian ascending frequencies for card values 1..14
        const spectralScaleHz = [
          293.66, // 1: D4
          329.63, // 2: E4
          369.99, // 3: F#4
          415.30, // 4: G#4 (Lydian #4 shimmer)
          440.00, // 5: A4
          493.88, // 6: B4
          554.37, // 7: C#5
          587.33, // 8: D5
          659.25, // 9: E5
          739.99, // 10: F#5
          830.61, // 11 (J): G#5
          880.00, // 12 (Q): A5
          987.77, // 13 (K): B5
          1174.66, // 14 (A): D6
        ];

        const clampedIdx = Math.max(
          0,
          Math.min(spectralScaleHz.length - 1, Math.round(finalCardValue) - 1)
        );
        const baseFreq = spectralScaleHz[clampedIdx];
        const valueNorm = clampedIdx / (spectralScaleHz.length - 1);

        // Shared spectral echo bus with gentle high-shelf air + subtle reverb feed
        const echoBus = ctx.createGain();
        echoBus.gain.setValueAtTime(0.85, now);
        echoBus.connect(this.sfxGain);
        if (this.ambientReverbInput) {
          const reverbSend = ctx.createGain();
          reverbSend.gain.setValueAtTime(0.45, now);
          echoBus.connect(reverbSend);
          reverbSend.connect(this.ambientReverbInput);
        }

        // 4 cascading stereo spectral echo taps that drift, soften, and shimmer upward
        const taps = [
          { delay: 0.08, peak: 0.135, dur: 0.56, pan: -0.4, lpHz: baseFreq * 4.4, ratio: 1.0, overtoneRatio: 1.5 },
          { delay: 0.27, peak: 0.095, dur: 0.64, pan: 0.46, lpHz: baseFreq * 3.4, ratio: 1.003, overtoneRatio: 2.0 },
          { delay: 0.50, peak: 0.06, dur: 0.72, pan: -0.34, lpHz: baseFreq * 2.6, ratio: 0.998, overtoneRatio: 1.5 },
          { delay: 0.78, peak: 0.034, dur: 0.82, pan: 0.22, lpHz: baseFreq * 2.0, ratio: 1.004, overtoneRatio: 2.0 },
        ];

        taps.forEach((tap) => {
          const startAt = now + tap.delay;
          const stopAt = startAt + tap.dur + 0.06;

          const lpFilter = ctx.createBiquadFilter();
          lpFilter.type = 'lowpass';
          lpFilter.frequency.setValueAtTime(Math.min(7200, tap.lpHz), startAt);
          lpFilter.frequency.exponentialRampToValueAtTime(
            Math.max(420, baseFreq * 1.35),
            startAt + tap.dur
          );
          lpFilter.Q.setValueAtTime(1.8 + valueNorm * 1.4, startAt);

          const tapGain = ctx.createGain();
          tapGain.gain.setValueAtTime(0.0001, startAt);
          tapGain.gain.linearRampToValueAtTime(tap.peak, startAt + 0.045);
          tapGain.gain.exponentialRampToValueAtTime(0.0001, startAt + tap.dur);

          // Primary glassy sine voice with slight pitch bloom
          const oscMain = ctx.createOscillator();
          oscMain.type = 'sine';
          oscMain.frequency.setValueAtTime(baseFreq * tap.ratio, startAt);
          oscMain.frequency.exponentialRampToValueAtTime(
            baseFreq * tap.ratio * 1.012,
            startAt + tap.dur
          );

          // Ghostly harmonic overtone (fifth / octave shimmer)
          const oscHarm = ctx.createOscillator();
          oscHarm.type = 'triangle';
          const harmGain = ctx.createGain();
          harmGain.gain.setValueAtTime(0.32 + valueNorm * 0.16, startAt);
          oscHarm.frequency.setValueAtTime(baseFreq * tap.overtoneRatio * 1.002, startAt);

          oscMain.connect(lpFilter);
          oscHarm.connect(harmGain);
          harmGain.connect(lpFilter);
          lpFilter.connect(tapGain);

          if (typeof ctx.createStereoPanner === 'function') {
            const panner = ctx.createStereoPanner();
            panner.pan.setValueAtTime(tap.pan, startAt);
            tapGain.connect(panner);
            panner.connect(echoBus);
          } else {
            tapGain.connect(echoBus);
          }

          oscMain.start(startAt);
          oscHarm.start(startAt);
          oscMain.stop(stopAt);
          oscHarm.stop(stopAt);
          oscMain.onended = () => {
            try {
              oscMain.disconnect();
              oscHarm.disconnect();
              harmGain.disconnect();
              lpFilter.disconnect();
              tapGain.disconnect();
            } catch {
              // Ignore cleanup errors
            }
          };
        });

        // Subtle ethereal breath-dust resonance halo tuned to the card's harmonic octave
        const shimmerLen = Math.floor(ctx.sampleRate * 0.95);
        const noiseBuf = ctx.createBuffer(1, shimmerLen, ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < shimmerLen; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.42));
        }
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;

        const formant = ctx.createBiquadFilter();
        formant.type = 'bandpass';
        formant.frequency.setValueAtTime(Math.min(5400, baseFreq * 2.0), now + 0.05);
        formant.frequency.exponentialRampToValueAtTime(
          Math.min(6400, baseFreq * 2.5),
          now + 0.92
        );
        formant.Q.setValueAtTime(7.5, now + 0.05);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.0001, now + 0.05);
        noiseGain.gain.linearRampToValueAtTime(0.032 + valueNorm * 0.014, now + 0.16);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.98);

        noiseSrc.connect(formant);
        formant.connect(noiseGain);
        noiseGain.connect(echoBus);

        noiseSrc.start(now + 0.05);
        noiseSrc.stop(now + 1.0);
        noiseSrc.onended = () => {
          try {
            noiseSrc.disconnect();
            formant.disconnect();
            noiseGain.disconnect();
          } catch {
            // Ignore cleanup errors
          }
        };
      });
    } catch {
      // Ignore
    }
  }

  // Runic Whispers soft scrying chime (soft indigo shimmer + whispered breath)
  public playRunicWhispers() {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const notes = [659.25, 987.77, 1318.51]; // E5 -> B5 -> E6 airy fifths
        notes.forEach((freq, idx) => {
          if (!this.sfxGain) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.075);

          gain.gain.setValueAtTime(0.0001, now + idx * 0.075);
          gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.075 + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.075 + 0.55);

          osc.connect(gain);
          gain.connect(this.sfxGain);

          osc.start(now + idx * 0.075);
          osc.stop(now + idx * 0.075 + 0.6);
        });
      });
    } catch {
      // Ignore
    }
  }

  // Wild Magic Surge Failure (Crackle, combustion, room drop)
  public playSurgeFailure() {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const frequencies = [220, 311.13, 466.16]; // A3, Eb4, Bb4 tritone clash
        frequencies.forEach((freq) => {
          if (!this.sfxGain) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.4, now + 0.7);

          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

          osc.connect(gain);
          gain.connect(this.sfxGain);

          osc.start(now);
          osc.stop(now + 0.8);
        });
      });
    } catch {
      // Ignore
    }
  }

  // Insight Roll / Mind Read Sound (Harmonic Crystal Ring)
  public playInsightCheck() {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(880, now);
        osc2.frequency.setValueAtTime(886, now); // Slight binaural beat

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.28, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.sfxGain);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.95);
        osc2.stop(now + 0.95);
      });
    } catch {
      // Ignore
    }
  }

  // Round / Match Victory Chord
  public playVictory() {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const chord = [392.0, 493.88, 587.33, 783.99]; // G4 major chord
        chord.forEach((freq, idx) => {
          if (!this.sfxGain) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);

          gain.gain.setValueAtTime(0, now + idx * 0.08);
          gain.gain.linearRampToValueAtTime(0.25, now + idx * 0.08 + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 1.2);

          osc.connect(gain);
          gain.connect(this.sfxGain);

          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 1.3);
        });
      });
    } catch {
      // Ignore
    }
  }

  // Mythic Fillorian Sovereign Wish Fanfare for "The White Lady" Win Joker Victory
  public playWhiteLadyVictory() {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const dest = this.sfxGain;

        // 1. Ascending D-Lydian crystalline Fillorian harp glissando
        const harpScale = [293.66, 369.99, 440.0, 554.37, 587.33, 739.99, 880.0, 1174.66, 1479.98];
        harpScale.forEach((freq, idx) => {
          const t0 = now + idx * 0.062;
          const osc = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, t0);

          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(3200, t0);
          lp.frequency.exponentialRampToValueAtTime(1100, t0 + 1.35);

          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.15, t0 + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.55);

          osc.connect(lp);
          lp.connect(gain);
          gain.connect(dest);

          osc.start(t0);
          osc.stop(t0 + 1.6);
        });

        // 2. Radiant Sovereign Wish choral swell (D major 9th shimmering fifths)
        const choirChord = [293.66, 440.0, 554.37, 659.25, 880.0];
        choirChord.forEach((freq, idx) => {
          const t0 = now + 0.24 + idx * 0.03;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t0);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.004, t0 + 1.85);

          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.095, t0 + 0.28);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.1);

          osc.connect(gain);
          gain.connect(dest);

          osc.start(t0);
          osc.stop(t0 + 2.15);
        });

        // 3. Delicate silver crown bell halo overtones
        [1760.0, 2217.46, 2959.96].forEach((freq, idx) => {
          const t0 = now + 0.52 + idx * 0.11;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t0);

          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.042, t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.35);

          osc.connect(gain);
          gain.connect(dest);

          osc.start(t0);
          osc.stop(t0 + 1.4);
        });
      });
    } catch {
      // Ignore
    }
  }

  // Defeat / Loss bell
  public playDefeat() {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(146.83, now); // D3 low
        osc.frequency.exponentialRampToValueAtTime(73.41, now + 1.4);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 1.6);
      });
    } catch {
      // Ignore
    }
  }

  public isSoundscapeEnabled(): boolean {
    return !this.isMuted && !this.sfxMuted;
  }

  // Runic Ritual Start Cue: crystalline primer tone & breathy glyph onset scaled by Decay tier
  public playRitualStart(tier: 1 | 2 | 3 = 1) {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const baseFreq = tier === 3 ? 293.66 : tier === 2 ? 329.63 : 392.0;

        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'sine';
        overtone.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreq * 0.78, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.16);
        overtone.frequency.setValueAtTime(baseFreq * 1.5, now);
        overtone.frequency.exponentialRampToValueAtTime(baseFreq * 2, now + 0.18);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(baseFreq * 2.2, now);
        filter.Q.setValueAtTime(2.6, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

        osc.connect(gain);
        overtone.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 0.36);
        overtone.stop(now + 0.36);
      });
    } catch {
      // Ignore
    }
  }

  // Runic Ritual Intermediate Stroke Cue: ascending pentatonic bell ping
  public playRitualStep(stepIndex: number = 0) {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const scale = [440.0, 493.88, 587.33, 659.25];
        const freq = scale[Math.max(0, stepIndex) % scale.length];

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.12);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.3);
      });
    } catch {
      // Ignore
    }
  }

  // Runic Ritual Success Cue: resonant harmonic triad + crystalline shimmer scaled to Decay tier
  public playRitualSuccess(tier: 1 | 2 | 3 = 1) {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const freqs =
          tier === 3
            ? [392.0, 493.88, 587.33, 783.99, 987.77]
            : tier === 2
            ? [392.0, 493.88, 587.33, 783.99]
            : [392.0, 493.88, 587.33];

        freqs.forEach((f, idx) => {
          if (!this.sfxGain) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t0 = now + idx * 0.045;

          osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(f, t0);

          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.linearRampToValueAtTime(0.22, t0 + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.75);

          osc.connect(gain);
          gain.connect(this.sfxGain);

          osc.start(t0);
          osc.stop(t0 + 0.8);
        });
      });
    } catch {
      // Ignore
    }
  }

  public playRitualComplete(tier: 1 | 2 | 3 = 1) {
    this.playRitualSuccess(tier);
  }

  // Runic Ritual Fail / Mismatch Cue: muted tritone fizzle descending downward
  public playRitualFail() {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(207.65, now);
        osc1.frequency.exponentialRampToValueAtTime(116.54, now + 0.34);
        osc2.frequency.setValueAtTime(293.66, now);
        osc2.frequency.exponentialRampToValueAtTime(164.81, now + 0.34);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(680, now);
        filter.frequency.exponentialRampToValueAtTime(210, now + 0.36);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.4);
        osc2.stop(now + 0.4);
      });
    } catch {
      // Ignore
    }
  }

  public playRitualFizzle() {
    this.playRitualFail();
  }

  // Magical Emote Visual Gesture SFX Cue
  public playEmoteCue(emoteId: MagicalEmoteId) {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;
        switch (emoteId) {
          case 'spark_burst': {
            // Crackling amber arpeggio + bright spark pop
            const notes = [587.33, 880.0, 1174.66, 1567.98];
            notes.forEach((freq, idx) => {
              if (!this.sfxGain) return;
              const t0 = now + idx * 0.045;
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
              osc.frequency.setValueAtTime(freq, t0);
              osc.frequency.exponentialRampToValueAtTime(freq * 1.12, t0 + 0.09);
              gain.gain.setValueAtTime(0.001, t0);
              gain.gain.linearRampToValueAtTime(0.18, t0 + 0.015);
              gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);
              osc.connect(gain);
              gain.connect(this.sfxGain);
              osc.start(t0);
              osc.stop(t0 + 0.26);
            });
            break;
          }
          case 'chilling_frost': {
            // Glassy descending crystalline chimes + airy icy sweep
            const chimes = [1760.0, 1396.91, 1046.5];
            chimes.forEach((freq, idx) => {
              if (!this.sfxGain) return;
              const t0 = now + idx * 0.065;
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(freq, t0);
              gain.gain.setValueAtTime(0.001, t0);
              gain.gain.linearRampToValueAtTime(0.16, t0 + 0.02);
              gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
              osc.connect(gain);
              gain.connect(this.sfxGain);
              osc.start(t0);
              osc.stop(t0 + 0.45);
            });
            if (this.sharedVoiceNoiseBuffer) {
              const noise = ctx.createBufferSource();
              noise.buffer = this.sharedVoiceNoiseBuffer;
              const hp = ctx.createBiquadFilter();
              hp.type = 'highpass';
              hp.frequency.setValueAtTime(2400, now);
              const nGain = ctx.createGain();
              nGain.gain.setValueAtTime(0.001, now);
              nGain.gain.linearRampToValueAtTime(0.12, now + 0.06);
              nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
              noise.connect(hp);
              hp.connect(nGain);
              nGain.connect(this.sfxGain);
              noise.start(now);
              noise.stop(now + 0.38);
            }
            break;
          }
          case 'arcane_wink': {
            // Playful prism shimmer interval
            const prism = [659.25, 987.77, 1318.51];
            prism.forEach((freq, idx) => {
              if (!this.sfxGain) return;
              const t0 = now + idx * 0.055;
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(freq, t0);
              osc.frequency.linearRampToValueAtTime(freq * 1.04, t0 + 0.14);
              gain.gain.setValueAtTime(0.001, t0);
              gain.gain.linearRampToValueAtTime(0.16, t0 + 0.018);
              gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.32);
              osc.connect(gain);
              gain.connect(this.sfxGain);
              osc.start(t0);
              osc.stop(t0 + 0.34);
            });
            break;
          }
          case 'sovereign_salute': {
            // Warm Fillorian brass-style fifth chord
            const chord = [392.0, 587.33, 783.99];
            chord.forEach((freq, idx) => {
              if (!this.sfxGain) return;
              const t0 = now + idx * 0.04;
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(freq, t0);
              gain.gain.setValueAtTime(0.001, t0);
              gain.gain.linearRampToValueAtTime(0.17, t0 + 0.04);
              gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.48);
              osc.connect(gain);
              gain.connect(this.sfxGain);
              osc.start(t0);
              osc.stop(t0 + 0.5);
            });
            break;
          }
          case 'shadow_moth': {
            // Spectral moth flutter pulse
            const osc = ctx.createOscillator();
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            const gain = ctx.createGain();
            const filter = ctx.createBiquadFilter();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(246.94, now);
            osc.frequency.exponentialRampToValueAtTime(174.61, now + 0.38);

            lfo.type = 'sine';
            lfo.frequency.setValueAtTime(18, now);
            lfoGain.gain.setValueAtTime(0.08, now);

            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(620, now);
            filter.Q.setValueAtTime(2.4, now);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

            lfo.connect(lfoGain);
            lfoGain.connect(gain.gain);
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.sfxGain);

            osc.start(now);
            lfo.start(now);
            osc.stop(now + 0.44);
            lfo.stop(now + 0.44);
            break;
          }
          case 'chronos_ripple': {
            // Clockwork double-tick + upward harmonic echo
            [0, 0.09].forEach((offset, idx) => {
              if (!this.sfxGain) return;
              const osc = ctx.createOscillator();
              const gain = ctx.createGain();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(idx === 0 ? 740 : 987.77, now + offset);
              gain.gain.setValueAtTime(0.001, now + offset);
              gain.gain.linearRampToValueAtTime(0.18, now + offset + 0.01);
              gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
              osc.connect(gain);
              gain.connect(this.sfxGain);
              osc.start(now + offset);
              osc.stop(now + offset + 0.16);
            });
            const echo = ctx.createOscillator();
            const eGain = ctx.createGain();
            echo.type = 'sine';
            echo.frequency.setValueAtTime(493.88, now + 0.14);
            echo.frequency.exponentialRampToValueAtTime(987.77, now + 0.42);
            eGain.gain.setValueAtTime(0.001, now + 0.14);
            eGain.gain.linearRampToValueAtTime(0.13, now + 0.19);
            eGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
            echo.connect(eGain);
            eGain.connect(this.sfxGain);
            echo.start(now + 0.14);
            echo.stop(now + 0.48);
            break;
          }
        }
      });
    } catch {
      // Ignore transient audio failure
    }
  }

  // Matched Quick-Succession Emote Harmonic Resonance Chord
  public playHarmonicResonance(emoteId: MagicalEmoteId) {
    if (this.isMuted || this.sfxMuted) return;
    try {
      this.ensureRunningAudio((ctx, now) => {
        if (!this.sfxGain) return;

        const harmonicChords: Record<MagicalEmoteId, number[]> = {
          spark_burst: [440.0, 554.37, 659.25, 880.0, 1108.73],
          chilling_frost: [523.25, 659.25, 783.99, 1046.5, 1318.51],
          arcane_wink: [493.88, 622.25, 739.99, 987.77, 1244.51],
          sovereign_salute: [392.0, 493.88, 587.33, 783.99, 987.77],
          shadow_moth: [329.63, 392.0, 493.88, 659.25, 783.99],
          chronos_ripple: [440.0, 587.33, 659.25, 880.0, 1174.66],
        };

        const freqs = harmonicChords[emoteId] || harmonicChords.spark_burst;
        freqs.forEach((freq, idx) => {
          if (!this.sfxGain) return;
          const t0 = now + idx * 0.032;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = idx === 0 || idx === freqs.length - 1 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, t0);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.015, t0 + 0.55);

          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.linearRampToValueAtTime(0.16, t0 + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.92);

          osc.connect(gain);
          gain.connect(this.sfxGain);

          osc.start(t0);
          osc.stop(t0 + 0.96);
        });
      });
    } catch {
      // Ignore transient audio failure
    }
  }

  // ============================================================================
  // ARENA WEATHER AUDIO CROSSFADER, CUES & PHASE_REVEAL ATMOSPHERIC DUCKING
  // ============================================================================

  /**
   * Crossfades smoothly between arena weather beds based on the active weatherChoice
   * (or Burn the Room override), and automatically ducks atmospheric volume during PHASE_REVEAL.
   */
  public crossfadeArenaWeather(params: {
    weatherChoice: ArenaWeatherChoice;
    phase?: GamePhase | string;
    enabled?: boolean;
    arena?: ArenaId;
    overrideWeather?: BurnRoomWeather | null;
    crossfadeSec?: number;
    playCue?: boolean;
    arcaneStrainIntensity?: number;
  }) {
    const nextEnabled = params.enabled !== undefined ? Boolean(params.enabled) : this.weatherAudioEnabled;
    const nextKind = resolveWeatherAudioKind(
      params.weatherChoice,
      params.arena ?? 'brakebills_mahogany',
      params.overrideWeather ?? null
    );
    const fadeSec = Math.max(0.18, Math.min(4.0, params.crossfadeSec ?? 1.1));
    const prevEnabled = this.weatherAudioEnabled;
    const prevKind = this.weatherAudioKind;

    this.weatherAudioEnabled = nextEnabled;
    this.weatherAudioKind = nextKind;
    this.weatherCrossfadeSec = fadeSec;

    if (params.arcaneStrainIntensity !== undefined && Number.isFinite(params.arcaneStrainIntensity)) {
      this.weatherArcaneStrain = Math.max(0, Math.min(1, params.arcaneStrainIntensity));
    }

    if (params.phase !== undefined) {
      this.currentGamePhase = params.phase;
      this.isRevealDucking = params.phase === 'PHASE_REVEAL';
      this.applyPhaseAtmosphericDucking();
    }

    if (!nextEnabled) {
      this.pendingWeatherOnsetCue = false;
      this.stopWeatherCueTimer();
      this.stopWeatherReactiveTimer();
      this.fadeOutWeatherAudioBed(Math.min(0.65, fadeSec));
      return;
    }

    const shouldPlayOnsetCue =
      params.playCue !== false && (!prevEnabled || prevKind !== nextKind);

    if (this.ctx && this.ctx.state === 'running') {
      this.syncWeatherAudioBed(fadeSec);
      this.startWeatherCueTimer();
      this.startWeatherReactiveTimer();
      if (shouldPlayOnsetCue) {
        this.pendingWeatherOnsetCue = false;
        this.playWeatherCue(nextKind, this.isRevealDucking ? 0.45 : 1.0);
      }
    } else if (this.hasUserActivation()) {
      this.initCtx(true);
      if (this.ctx && this.ctx.state === 'running') {
        this.syncWeatherAudioBed(fadeSec);
        this.startWeatherCueTimer();
        this.startWeatherReactiveTimer();
        if (shouldPlayOnsetCue) {
          this.pendingWeatherOnsetCue = false;
          this.playWeatherCue(nextKind, this.isRevealDucking ? 0.45 : 1.0);
        }
      } else if (shouldPlayOnsetCue) {
        this.pendingWeatherOnsetCue = true;
      }
    } else {
      if (shouldPlayOnsetCue) {
        this.pendingWeatherOnsetCue = true;
      }
      this.attachUnlockListener();
    }
  }

  public setArenaWeatherAudio(params: {
    enabled: boolean;
    weatherChoice: ArenaWeatherChoice;
    arena?: ArenaId;
    overrideWeather?: BurnRoomWeather | null;
    phase?: GamePhase | string;
    crossfadeSec?: number;
    playCue?: boolean;
    arcaneStrainIntensity?: number;
  }) {
    this.crossfadeArenaWeather(params);
  }

  /**
   * Updates the current arcaneStrainIntensity (0..1) that drives weather-reactive
   * audio textures (e.g., distant thunder in fillory_rays, muffled echoes in library_dust)
   * and smoothly modulates the live weather bed filter/intensity.
   */
  public setWeatherArcaneStrain(intensity: number) {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(intensity) ? intensity : 0));
    this.weatherArcaneStrain = clamped;
    this.applyWeatherBedStrain();
  }

  /**
   * Triggers a one-shot weather-reactive texture matching the active weather kind
   * and current (or overridden) arcaneStrainIntensity.
   */
  public triggerWeatherReactiveTexture(
    kind: ResolvedWeatherAudioKind = this.weatherAudioKind,
    strainOverride?: number
  ) {
    if (this.isMuted || this.sfxMuted) return;
    const strain =
      strainOverride !== undefined && Number.isFinite(strainOverride)
        ? Math.max(0, Math.min(1, strainOverride))
        : this.weatherArcaneStrain;
    try {
      this.ensureRunningAudio((ctx) => {
        if (!this.sfxGain) return;
        if (!this.sharedVoiceNoiseBuffer) {
          this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
        }
        this.emitWeatherReactiveTextureInternal(ctx, kind, strain);
      });
    } catch {
      // Ignore transient Web Audio errors
    }
  }

  /**
   * Drives a low-frequency barometric 'pressure' rumble that activates and grows in volume
   * when arcaneStrainIntensity exceeds 0.7, signaling a weather-based magical overload.
   */
  public updateWeatherPressureRumble(arcaneStrainIntensity: number, enabled: boolean = true) {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(arcaneStrainIntensity) ? arcaneStrainIntensity : 0));
    const wasActive = this.weatherPressureActive;
    const isOverloaded = enabled && clamped > 0.7;

    this.weatherPressureIntensity = clamped;
    this.weatherPressureActive = isOverloaded;

    if (!isOverloaded) {
      this.stopWeatherPressureRumble(0.5);
      return;
    }

    if (this.ctx && this.ctx.state === 'running') {
      this.syncWeatherPressureRumbleChannel(clamped);
      if (!wasActive) {
        this.playWeatherPressurePulse(clamped);
      }
    } else if (this.hasUserActivation()) {
      this.initCtx(true);
      if (this.ctx && this.ctx.state === 'running') {
        this.syncWeatherPressureRumbleChannel(clamped);
        if (!wasActive) {
          this.playWeatherPressurePulse(clamped);
        }
      }
    } else {
      this.attachUnlockListener();
    }
  }

  /**
   * Triggers a discrete low-frequency pressure rumble pulse when arcaneStrainIntensity > 0.7.
   * Rate-limited organically so periodic calls from ArenaWeatherOverlay never stack harshly.
   */
  public playWeatherPressurePulse(arcaneStrainIntensity: number = this.weatherPressureIntensity) {
    if (this.isMuted || this.sfxMuted) return;
    const clamped = Math.max(0, Math.min(1, Number.isFinite(arcaneStrainIntensity) ? arcaneStrainIntensity : 0));
    if (clamped <= 0.7) return;

    const overload = (clamped - 0.7) / 0.3; // 0..1 across 0.7..1.0
    const nowMs = Date.now();
    const minIntervalMs = 3800 - overload * 1400; // ~3.8s just above 0.7 down to ~2.4s at peak overload
    if (nowMs - this.lastWeatherPressurePulseMs < minIntervalMs) return;
    this.lastWeatherPressurePulseMs = nowMs;

    try {
      this.ensureRunningAudio((ctx) => {
        if (!this.sfxGain) return;
        const now = ctx.currentTime;
        if (!this.sharedVoiceNoiseBuffer) {
          this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
        }
        if (!this.weatherMasterGain) {
          this.weatherMasterGain = ctx.createGain();
          this.weatherMasterGain.gain.setValueAtTime(this.isRevealDucking ? 0.32 : 1.0, now);
          this.weatherMasterGain.connect(this.sfxGain);
        }
        const dest = this.weatherMasterGain;
        const dur = 1.45 + overload * 0.85;
        const volScale = 0.42 + overload * 1.18;

        // Low-pass filtered sub-pressure air surge
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = this.sharedVoiceNoiseBuffer;
        noiseSrc.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(98 + overload * 54, now);
        lp.frequency.exponentialRampToValueAtTime(38 + overload * 10, now + dur);
        lp.Q.setValueAtTime(2.0 + overload * 1.6, now);

        const noiseEnv = ctx.createGain();
        noiseEnv.gain.setValueAtTime(0.0001, now);
        noiseEnv.gain.linearRampToValueAtTime(0.088 * volScale, now + 0.24);
        noiseEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        noiseSrc.connect(lp);
        lp.connect(noiseEnv);
        noiseEnv.connect(dest);
        noiseSrc.start(now, Math.random() * 1.1, dur + 0.04);
        noiseSrc.stop(now + dur + 0.08);

        // Deep barometric sub-bass drop (pressure wave thump)
        const subOsc = ctx.createOscillator();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(64 + overload * 14, now);
        subOsc.frequency.exponentialRampToValueAtTime(29 + overload * 5, now + dur * 0.85);

        const subEnv = ctx.createGain();
        subEnv.gain.setValueAtTime(0.0001, now);
        subEnv.gain.linearRampToValueAtTime(0.068 * volScale, now + 0.16);
        subEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.9);

        subOsc.connect(subEnv);
        subEnv.connect(dest);
        subOsc.start(now);
        subOsc.stop(now + dur * 0.95);
      });
    } catch {
      // Ignore transient Web Audio errors
    }
  }

  public stopWeatherPressureRumble(fadeSec: number = 0.45) {
    if (!this.weatherPressureChannel) return;
    const ch = this.weatherPressureChannel;
    this.weatherPressureChannel = null;
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const dur = Math.max(0.12, fadeSec);
    try {
      const currentVal = Math.max(0.0001, ch.gain.gain.value);
      ch.gain.gain.cancelScheduledValues(now);
      ch.gain.gain.setValueAtTime(currentVal, now);
      ch.gain.gain.linearRampToValueAtTime(0.0001, now + dur);
      ch.noiseSrc.stop(now + dur + 0.05);
      ch.subOsc.stop(now + dur + 0.05);
      ch.lfoOsc.stop(now + dur + 0.05);
      ch.subOsc.onended = () => {
        try {
          ch.noiseSrc.disconnect();
          ch.subOsc.disconnect();
          ch.subGain.disconnect();
          ch.lfoOsc.disconnect();
          ch.lfoGain.disconnect();
          ch.filter.disconnect();
          ch.gain.disconnect();
        } catch {
          // Ignore already disconnected nodes
        }
      };
    } catch {
      // Ignore already stopped sources
    }
  }

  private syncWeatherPressureRumbleChannel(clampedStrain: number) {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    const overload = Math.max(0, Math.min(1, (clampedStrain - 0.7) / 0.3));
    if (overload <= 0.001) {
      this.stopWeatherPressureRumble(0.45);
      return;
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const targetFilterFreq = 58 + overload * 64;
    const targetFilterQ = 2.2 + overload * 1.9;
    const targetSubFreq = 38 + overload * 14;
    const targetLfoRate = 0.55 + overload * 1.15;
    const targetLfoDepth = 8 + overload * 18;
    const targetGain = 0.032 + overload * 0.135;

    if (!this.weatherMasterGain) {
      this.weatherMasterGain = ctx.createGain();
      this.weatherMasterGain.gain.setValueAtTime(this.isRevealDucking ? 0.32 : 1.0, now);
      this.weatherMasterGain.connect(this.sfxGain);
    }

    if (this.weatherPressureChannel) {
      const ch = this.weatherPressureChannel;
      ch.filter.frequency.setTargetAtTime(targetFilterFreq, now, 0.25);
      ch.filter.Q.setTargetAtTime(targetFilterQ, now, 0.25);
      ch.subOsc.frequency.setTargetAtTime(targetSubFreq, now, 0.25);
      ch.lfoOsc.frequency.setTargetAtTime(targetLfoRate, now, 0.25);
      ch.lfoGain.gain.setTargetAtTime(targetLfoDepth, now, 0.25);
      ch.gain.gain.setTargetAtTime(targetGain, now, 0.25);
      return;
    }

    if (!this.sharedVoiceNoiseBuffer) {
      this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.sharedVoiceNoiseBuffer;
    noiseSrc.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(targetFilterFreq, now);
    filter.Q.setValueAtTime(targetFilterQ, now);

    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(targetSubFreq, now);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.45, now);

    const lfoOsc = ctx.createOscillator();
    lfoOsc.type = 'sine';
    lfoOsc.frequency.setValueAtTime(targetLfoRate, now);

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(targetLfoDepth, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(targetGain, now + 0.55);

    lfoOsc.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    noiseSrc.connect(filter);
    subOsc.connect(subGain);
    subGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.weatherMasterGain);

    noiseSrc.start(now, Math.random() * 1.1);
    subOsc.start(now);
    lfoOsc.start(now);

    this.weatherPressureChannel = {
      noiseSrc,
      subOsc,
      subGain,
      lfoOsc,
      lfoGain,
      filter,
      gain,
    };
  }

  public stopArenaWeatherAudio() {
    this.weatherAudioEnabled = false;
    this.pendingWeatherOnsetCue = false;
    this.weatherPressureActive = false;
    this.stopWeatherCueTimer();
    this.stopWeatherReactiveTimer();
    this.fadeOutWeatherAudioBed(0.45);
    this.stopWeatherPressureRumble(0.45);
  }

  public getWeatherAudioState() {
    return {
      enabled: this.weatherAudioEnabled,
      kind: this.weatherAudioKind,
      phase: this.currentGamePhase,
      isRevealDucking: this.isRevealDucking,
      arcaneStrainIntensity: this.weatherArcaneStrain,
      pressureOverloadActive: this.weatherPressureActive,
      pressureOverloadLevel: this.weatherPressureActive
        ? Math.max(0, Math.min(1, (this.weatherPressureIntensity - 0.7) / 0.3))
        : 0,
    };
  }

  private applyPhaseAtmosphericDucking() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const timeConst = this.isRevealDucking ? 0.28 : 0.48;

    if (this.weatherMasterGain) {
      const targetWeatherVol = this.isRevealDucking ? 0.32 : 1.0;
      this.weatherMasterGain.gain.setTargetAtTime(targetWeatherVol, now, timeConst);
    }
    if (this.atmosphericDuckGain) {
      const targetAtmoVol = this.isRevealDucking ? 0.52 : 1.0;
      this.atmosphericDuckGain.gain.setTargetAtTime(targetAtmoVol, now, timeConst);
    }
  }

  public playWeatherCue(kind: ResolvedWeatherAudioKind, gainBoost: number = 1.0) {
    if (this.isMuted || this.sfxMuted) return;
    const nowMs = Date.now();
    // Prevent duplicate rapid triggers when both click handler and React effect sync
    if (nowMs - this.lastWeatherCueMs < 180) return;
    this.lastWeatherCueMs = nowMs;

    try {
      this.ensureRunningAudio((ctx) => {
        if (!this.sfxGain) return;
        if (!this.sharedVoiceNoiseBuffer) {
          this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
        }
        const phaseScale = this.isRevealDucking ? 0.42 : 1.0;
        this.emitWeatherCueInternal(ctx, kind, gainBoost * phaseScale, true);
      });
    } catch {
      // Ignore transient Web Audio errors
    }
  }

  private getWeatherBedTuning(kind: ResolvedWeatherAudioKind): {
    filterType: BiquadFilterType;
    freq: number;
    q: number;
    gain: number;
  } {
    switch (kind) {
      case 'snowing':
        return { filterType: 'bandpass', freq: 1080, q: 1.7, gain: 0.028 };
      case 'neitherlands_rain':
        return { filterType: 'bandpass', freq: 2450, q: 0.72, gain: 0.044 };
      case 'christmas':
        return { filterType: 'bandpass', freq: 920, q: 1.45, gain: 0.022 };
      case 'library_dust':
        return { filterType: 'bandpass', freq: 540, q: 1.85, gain: 0.018 };
      case 'fillory_rays':
        return { filterType: 'bandpass', freq: 780, q: 1.3, gain: 0.02 };
      case 'fire':
        return { filterType: 'bandpass', freq: 420, q: 1.05, gain: 0.046 };
      case 'lightning':
        return { filterType: 'bandpass', freq: 680, q: 1.15, gain: 0.036 };
      case 'candlelight':
      default:
        return { filterType: 'lowpass', freq: 340, q: 0.9, gain: 0.022 };
    }
  }

  private disposeWeatherChannel(
    channel: {
      source: AudioBufferSourceNode;
      filter: BiquadFilterNode;
      gain: GainNode;
    },
    fadeSec: number
  ) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const dur = Math.max(0.12, fadeSec);
    try {
      const currentVal = Math.max(0.0001, channel.gain.gain.value);
      channel.gain.gain.cancelScheduledValues(now);
      channel.gain.gain.setValueAtTime(currentVal, now);
      channel.gain.gain.linearRampToValueAtTime(0.0001, now + dur);
      channel.source.stop(now + dur + 0.06);
      channel.source.onended = () => {
        try {
          channel.source.disconnect();
          channel.filter.disconnect();
          channel.gain.disconnect();
        } catch {
          // Ignore already disconnected nodes
        }
      };
    } catch {
      // Ignore already stopped source
    }
  }

  private getStrainModulatedBedTuning(kind: ResolvedWeatherAudioKind) {
    const base = this.getWeatherBedTuning(kind);
    const strain = this.weatherArcaneStrain;
    const freqMult =
      kind === 'library_dust' || kind === 'candlelight'
        ? 1 - strain * 0.14
        : 1 + strain * 0.24;
    return {
      filterType: base.filterType,
      freq: Math.max(120, base.freq * freqMult),
      q: Math.max(0.55, base.q + strain * 0.35),
      gain: base.gain * (1 + strain * 0.55),
    };
  }

  private applyWeatherBedStrain() {
    if (!this.ctx || this.ctx.state !== 'running' || !this.activeWeatherChannel) return;
    const now = this.ctx.currentTime;
    const active = this.activeWeatherChannel;
    const cfg = this.getStrainModulatedBedTuning(active.kind);
    active.filter.frequency.setTargetAtTime(cfg.freq, now, 0.35);
    active.filter.Q.setTargetAtTime(cfg.q, now, 0.35);
    active.gain.gain.setTargetAtTime(cfg.gain, now, 0.35);
  }

  private syncWeatherAudioBed(crossfadeSec: number = 1.1) {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') return;
    if (!this.weatherAudioEnabled) {
      this.fadeOutWeatherAudioBed(crossfadeSec);
      return;
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = Math.max(0.18, crossfadeSec);
    const kind = this.weatherAudioKind;
    const cfg = this.getStrainModulatedBedTuning(kind);

    if (!this.weatherMasterGain) {
      this.weatherMasterGain = ctx.createGain();
      this.weatherMasterGain.gain.setValueAtTime(this.isRevealDucking ? 0.32 : 1.0, now);
      this.weatherMasterGain.connect(this.sfxGain);
    }

    // If the active channel already matches the target weather, gently maintain its target gain
    if (this.activeWeatherChannel && this.activeWeatherChannel.kind === kind) {
      const active = this.activeWeatherChannel;
      active.filter.type = cfg.filterType;
      active.filter.frequency.setTargetAtTime(cfg.freq, now, 0.3);
      active.filter.Q.setTargetAtTime(cfg.q, now, 0.3);
      active.gain.gain.setTargetAtTime(cfg.gain, now, 0.3);
      return;
    }

    // Fade out outgoing weather channel cleanly while fading in the new channel (true overlap crossfade)
    if (this.activeWeatherChannel) {
      this.disposeWeatherChannel(this.activeWeatherChannel, dur);
      this.activeWeatherChannel = null;
    }

    if (!this.sharedVoiceNoiseBuffer) {
      this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(ctx, 2.5);
    }

    const src = ctx.createBufferSource();
    src.buffer = this.sharedVoiceNoiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = cfg.filterType;
    filter.frequency.setValueAtTime(cfg.freq, now);
    filter.Q.setValueAtTime(cfg.q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(cfg.gain, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.weatherMasterGain);
    src.start(now, Math.random() * 1.2);

    this.activeWeatherChannel = {
      kind,
      source: src,
      filter,
      gain,
    };
  }

  private fadeOutWeatherAudioBed(fadeSec: number = 0.45) {
    if (!this.activeWeatherChannel) return;
    const outgoing = this.activeWeatherChannel;
    this.activeWeatherChannel = null;
    this.disposeWeatherChannel(outgoing, fadeSec);
  }

  private startWeatherCueTimer() {
    if (this.weatherCueIntervalId !== null || typeof window === 'undefined') return;
    this.weatherCueIntervalId = window.setInterval(() => {
      if (
        !this.weatherAudioEnabled ||
        this.isMuted ||
        this.sfxMuted ||
        !this.ctx ||
        this.ctx.state !== 'running' ||
        (typeof document !== 'undefined' && document.hidden)
      ) {
        return;
      }
      // Subtle randomized cadence so periodic weather accents feel organic (and quieter during PHASE_REVEAL)
      if (Math.random() < 0.68) {
        try {
          if (!this.sharedVoiceNoiseBuffer) {
            this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(this.ctx, 2.5);
          }
          const phaseScale = this.isRevealDucking ? 0.35 : 1.0;
          this.emitWeatherCueInternal(this.ctx, this.weatherAudioKind, 0.78 * phaseScale, false);
        } catch {
          // Ignore transient Web Audio errors
        }
      }
    }, 3400);
  }

  private stopWeatherCueTimer() {
    if (this.weatherCueIntervalId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.weatherCueIntervalId);
      this.weatherCueIntervalId = null;
    }
  }

  private startWeatherReactiveTimer() {
    if (this.weatherReactiveIntervalId !== null || typeof window === 'undefined') return;
    this.weatherReactiveIntervalId = window.setInterval(() => {
      if (
        !this.weatherAudioEnabled ||
        this.isMuted ||
        this.sfxMuted ||
        !this.ctx ||
        this.ctx.state !== 'running' ||
        (typeof document !== 'undefined' && document.hidden)
      ) {
        return;
      }
      const strain = this.weatherArcaneStrain;
      // Organic cadence: sparse & subtle at calm strain, steadily more frequent as arcaneStrainIntensity rises
      const triggerChance = 0.22 + strain * 0.62;
      if (Math.random() < triggerChance) {
        try {
          if (!this.sharedVoiceNoiseBuffer) {
            this.sharedVoiceNoiseBuffer = this.createPinkNoiseBuffer(this.ctx, 2.5);
          }
          this.emitWeatherReactiveTextureInternal(this.ctx, this.weatherAudioKind, strain);
        } catch {
          // Ignore transient Web Audio errors
        }
      }
    }, 2600);
  }

  private stopWeatherReactiveTimer() {
    if (this.weatherReactiveIntervalId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.weatherReactiveIntervalId);
      this.weatherReactiveIntervalId = null;
    }
  }

  /**
   * Layers subtle weather-reactive environmental textures (such as distant rolling thunder
   * during 'fillory_rays' or muffled vaulted library echoes during 'library_dust') routed
   * through weatherMasterGain so PHASE_REVEAL ducking applies automatically.
   */
  private emitWeatherReactiveTextureInternal(
    ctx: AudioContext,
    kind: ResolvedWeatherAudioKind,
    strainRaw: number
  ) {
    if (!this.sfxGain || !this.sharedVoiceNoiseBuffer) return;
    const now = ctx.currentTime;
    const strain = Math.max(0, Math.min(1, strainRaw));
    const intensity = 0.36 + strain * 1.18;

    if (!this.weatherMasterGain) {
      this.weatherMasterGain = ctx.createGain();
      this.weatherMasterGain.gain.setValueAtTime(this.isRevealDucking ? 0.32 : 1.0, now);
      this.weatherMasterGain.connect(this.sfxGain);
    }
    const dest = this.weatherMasterGain;

    switch (kind) {
      case 'fillory_rays': {
        // Distant thunder rolling beyond the Fillory clearing — deepens & swells with arcaneStrainIntensity
        const rollDur = 2.1 + strain * 1.15;
        const rumbleSrc = ctx.createBufferSource();
        rumbleSrc.buffer = this.sharedVoiceNoiseBuffer;
        rumbleSrc.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(115 + strain * 75, now);
        lp.frequency.exponentialRampToValueAtTime(46 + strain * 14, now + rollDur);
        lp.Q.setValueAtTime(1.2 + strain * 1.1, now);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.078 * intensity, now + 0.42);
        env.gain.linearRampToValueAtTime(0.048 * intensity, now + 0.95);
        env.gain.linearRampToValueAtTime(0.064 * intensity, now + 1.32);
        env.gain.exponentialRampToValueAtTime(0.0001, now + rollDur);

        rumbleSrc.connect(lp);
        lp.connect(env);
        env.connect(dest);
        rumbleSrc.start(now, Math.random() * 1.1, rollDur + 0.04);
        rumbleSrc.stop(now + rollDur + 0.08);

        // Secondary far-horizon barometric sub-swell when the table is under heavier arcane strain
        if (strain >= 0.25) {
          const subOsc = ctx.createOscillator();
          subOsc.type = 'sine';
          subOsc.frequency.setValueAtTime(54 + strain * 8, now + 0.12);
          subOsc.frequency.exponentialRampToValueAtTime(34, now + rollDur * 0.88);

          const subEnv = ctx.createGain();
          subEnv.gain.setValueAtTime(0.0001, now + 0.12);
          subEnv.gain.linearRampToValueAtTime(0.032 * intensity * strain, now + 0.55);
          subEnv.gain.exponentialRampToValueAtTime(0.0001, now + rollDur * 0.9);

          subOsc.connect(subEnv);
          subEnv.connect(dest);
          subOsc.start(now + 0.12);
          subOsc.stop(now + rollDur * 0.95);
        }
        break;
      }

      case 'library_dust': {
        // Muffled vaulted library echoes — hushed stone-hall reflections & distant tome/shelf resonance
        const echoCount = strain >= 0.65 ? 4 : strain >= 0.3 ? 3 : 2;
        const baseFreq = 310 + Math.random() * 140;

        for (let tap = 0; tap < echoCount; tap++) {
          const t0 = now + tap * (0.27 + tap * 0.045);
          const decayFactor = Math.pow(0.58 + strain * 0.14, tap);
          const tapDur = 0.42 + tap * 0.16 + strain * 0.22;

          // Muffled acoustic air/footstep reflection in the stacks
          const echoNoise = ctx.createBufferSource();
          echoNoise.buffer = this.sharedVoiceNoiseBuffer;
          echoNoise.loop = true;

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(Math.max(240, 820 - tap * 155 + strain * 140), t0);
          bp.Q.setValueAtTime(2.8 + tap * 0.7 + strain * 1.4, t0);

          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(Math.max(380, 1050 - tap * 190), t0);

          const nEnv = ctx.createGain();
          nEnv.gain.setValueAtTime(0.0001, t0);
          nEnv.gain.linearRampToValueAtTime(0.056 * intensity * decayFactor, t0 + 0.045);
          nEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + tapDur);

          echoNoise.connect(bp);
          bp.connect(lp);
          lp.connect(nEnv);
          nEnv.connect(dest);
          echoNoise.start(t0, Math.random() * 1.2, tapDur + 0.03);
          echoNoise.stop(t0 + tapDur + 0.06);

          // Soft resonant stone-vault harmonic tail on alternating taps
          if (tap === 0 || (strain >= 0.35 && tap <= 2)) {
            const hallOsc = ctx.createOscillator();
            hallOsc.type = 'triangle';
            hallOsc.frequency.setValueAtTime(baseFreq * (tap === 0 ? 1 : 0.992), t0);
            hallOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.88, t0 + tapDur);

            const hallLp = ctx.createBiquadFilter();
            hallLp.type = 'lowpass';
            hallLp.frequency.setValueAtTime(520 - tap * 80, t0);

            const hEnv = ctx.createGain();
            hEnv.gain.setValueAtTime(0.0001, t0);
            hEnv.gain.linearRampToValueAtTime(0.018 * intensity * decayFactor, t0 + 0.06);
            hEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + tapDur);

            hallOsc.connect(hallLp);
            hallLp.connect(hEnv);
            hEnv.connect(dest);
            hallOsc.start(t0);
            hallOsc.stop(t0 + tapDur + 0.05);
          }
        }
        break;
      }

      case 'snowing': {
        // Howling arctic wind gust through stone rafters + brittle frost shimmer under strain
        const gustDur = 1.65 + strain * 0.85;
        const gustSrc = ctx.createBufferSource();
        gustSrc.buffer = this.sharedVoiceNoiseBuffer;
        gustSrc.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(420, now);
        bp.frequency.exponentialRampToValueAtTime(860 + strain * 460, now + gustDur * 0.42);
        bp.frequency.exponentialRampToValueAtTime(360, now + gustDur);
        bp.Q.setValueAtTime(5.2 + strain * 3.8, now);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.054 * intensity, now + gustDur * 0.36);
        env.gain.exponentialRampToValueAtTime(0.0001, now + gustDur);

        gustSrc.connect(bp);
        bp.connect(env);
        env.connect(dest);
        gustSrc.start(now, Math.random() * 1.1, gustDur + 0.04);
        gustSrc.stop(now + gustDur + 0.08);
        break;
      }

      case 'neitherlands_rain': {
        // Muffled distant fountain-plaza thunder + reverberant stone puddle splash echoes
        const rollDur = 1.85 + strain * 0.95;
        const rumble = ctx.createBufferSource();
        rumble.buffer = this.sharedVoiceNoiseBuffer;
        rumble.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(135 + strain * 70, now);
        lp.frequency.exponentialRampToValueAtTime(52, now + rollDur);

        const rEnv = ctx.createGain();
        rEnv.gain.setValueAtTime(0.0001, now);
        rEnv.gain.linearRampToValueAtTime(0.068 * intensity, now + 0.35);
        rEnv.gain.exponentialRampToValueAtTime(0.0001, now + rollDur);

        rumble.connect(lp);
        lp.connect(rEnv);
        rEnv.connect(dest);
        rumble.start(now, Math.random() * 1.1, rollDur + 0.04);
        rumble.stop(now + rollDur + 0.08);

        const splashTaps = strain >= 0.5 ? 3 : 2;
        for (let i = 0; i < splashTaps; i++) {
          const t0 = now + 0.14 + i * 0.22;
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          const freq = 940 - i * 110 + Math.random() * 180;
          osc.frequency.setValueAtTime(freq, t0);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.38, t0 + 0.05);

          const pEnv = ctx.createGain();
          pEnv.gain.setValueAtTime(0.0001, t0);
          pEnv.gain.linearRampToValueAtTime(0.022 * intensity * Math.pow(0.68, i), t0 + 0.008);
          pEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);

          osc.connect(pEnv);
          pEnv.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.11);
        }
        break;
      }

      case 'fire': {
        // Deep hearth updraft surge + rapid ember pop flurries scaling with arcaneStrainIntensity
        const roarDur = 1.25 + strain * 0.65;
        const roarSrc = ctx.createBufferSource();
        roarSrc.buffer = this.sharedVoiceNoiseBuffer;
        roarSrc.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(175, now);
        bp.frequency.exponentialRampToValueAtTime(420 + strain * 260, now + roarDur * 0.35);
        bp.frequency.exponentialRampToValueAtTime(160, now + roarDur);
        bp.Q.setValueAtTime(1.4, now);

        const rEnv = ctx.createGain();
        rEnv.gain.setValueAtTime(0.0001, now);
        rEnv.gain.linearRampToValueAtTime(0.08 * intensity, now + 0.22);
        rEnv.gain.exponentialRampToValueAtTime(0.0001, now + roarDur);

        roarSrc.connect(bp);
        bp.connect(rEnv);
        rEnv.connect(dest);
        roarSrc.start(now, Math.random() * 1.0, roarDur + 0.04);
        roarSrc.stop(now + roarDur + 0.08);

        const crackles = 2 + Math.round(strain * 4);
        for (let i = 0; i < crackles; i++) {
          const t0 = now + 0.08 + i * (0.1 + Math.random() * 0.12);
          const pop = ctx.createBufferSource();
          pop.buffer = this.sharedVoiceNoiseBuffer;
          pop.loop = true;

          const pBp = ctx.createBiquadFilter();
          pBp.type = 'bandpass';
          pBp.frequency.setValueAtTime(2200 + Math.random() * 2000, t0);
          pBp.Q.setValueAtTime(3.2, t0);

          const pEnv = ctx.createGain();
          pEnv.gain.setValueAtTime(0.0001, t0);
          pEnv.gain.linearRampToValueAtTime(0.055 * intensity, t0 + 0.004);
          pEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.038);

          pop.connect(pBp);
          pBp.connect(pEnv);
          pEnv.connect(dest);
          pop.start(t0, Math.random() * 1.3, 0.045);
          pop.stop(t0 + 0.05);
        }
        break;
      }

      case 'lightning': {
        // Barometric sub-thunder pressure swell + crackling ozone static bursts
        const swellDur = 1.7 + strain * 0.85;
        const subSrc = ctx.createBufferSource();
        subSrc.buffer = this.sharedVoiceNoiseBuffer;
        subSrc.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(110 + strain * 60, now);
        lp.frequency.exponentialRampToValueAtTime(42, now + swellDur);

        const sEnv = ctx.createGain();
        sEnv.gain.setValueAtTime(0.0001, now);
        sEnv.gain.linearRampToValueAtTime(0.092 * intensity, now + 0.25);
        sEnv.gain.exponentialRampToValueAtTime(0.0001, now + swellDur);

        subSrc.connect(lp);
        lp.connect(sEnv);
        sEnv.connect(dest);
        subSrc.start(now, Math.random() * 1.0, swellDur + 0.04);
        subSrc.stop(now + swellDur + 0.08);

        const zaps = 1 + Math.round(strain * 3);
        for (let i = 0; i < zaps; i++) {
          const t0 = now + 0.06 + i * (0.14 + Math.random() * 0.14);
          const zap = ctx.createBufferSource();
          zap.buffer = this.sharedVoiceNoiseBuffer;
          zap.loop = true;

          const hp = ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.setValueAtTime(3400 + Math.random() * 1900, t0);
          hp.Q.setValueAtTime(4.2, t0);

          const zEnv = ctx.createGain();
          zEnv.gain.setValueAtTime(0.0001, t0);
          zEnv.gain.linearRampToValueAtTime(0.055 * intensity, t0 + 0.005);
          zEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);

          zap.connect(hp);
          hp.connect(zEnv);
          zEnv.connect(dest);
          zap.start(t0, Math.random() * 1.2, 0.075);
          zap.stop(t0 + 0.08);
        }
        break;
      }

      case 'christmas': {
        // Snow-muffled distant cathedral bell echoes + frosty solstice draft
        const chimeNotes = [523.25, 783.99];
        const taps = strain >= 0.45 ? 3 : 2;
        for (let tap = 0; tap < taps; tap++) {
          const t0 = now + tap * 0.34;
          const decay = Math.pow(0.54 + strain * 0.12, tap);
          chimeNotes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq * (idx === 1 && strain > 0.6 ? 1.003 : 1), t0);

            const lp = ctx.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(1250 - tap * 260, t0);

            const env = ctx.createGain();
            env.gain.setValueAtTime(0.0001, t0);
            env.gain.linearRampToValueAtTime(0.016 * intensity * decay, t0 + 0.03);
            env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.78);

            osc.connect(lp);
            lp.connect(env);
            env.connect(dest);
            osc.start(t0);
            osc.stop(t0 + 0.82);
          });
        }
        break;
      }

      case 'candlelight':
      default: {
        // Distant mahogany hall murmur & subtle stressed timber creak as strain builds
        const sighDur = 1.4 + strain * 0.7;
        const sigh = ctx.createBufferSource();
        sigh.buffer = this.sharedVoiceNoiseBuffer;
        sigh.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = 'bandpass';
        lp.frequency.setValueAtTime(280 + strain * 90, now);
        lp.frequency.exponentialRampToValueAtTime(190, now + sighDur);
        lp.Q.setValueAtTime(2.4 + strain * 1.2, now);

        const sEnv = ctx.createGain();
        sEnv.gain.setValueAtTime(0.0001, now);
        sEnv.gain.linearRampToValueAtTime(0.048 * intensity, now + 0.35);
        sEnv.gain.exponentialRampToValueAtTime(0.0001, now + sighDur);

        sigh.connect(lp);
        lp.connect(sEnv);
        sEnv.connect(dest);
        sigh.start(now, Math.random() * 1.1, sighDur + 0.04);
        sigh.stop(now + sighDur + 0.08);
        break;
      }
    }
  }

  private emitWeatherCueInternal(
    ctx: AudioContext,
    kind: ResolvedWeatherAudioKind,
    gainBoost: number,
    isOnset: boolean
  ) {
    if (!this.sfxGain || !this.sharedVoiceNoiseBuffer) return;
    const now = ctx.currentTime;
    const dest = this.sfxGain;
    const level = (isOnset ? 1.0 : 0.72) * gainBoost;

    switch (kind) {
      case 'snowing': {
        // Icy arctic breeze sweep + crystalline frost chimes
        const windSrc = ctx.createBufferSource();
        windSrc.buffer = this.sharedVoiceNoiseBuffer;
        windSrc.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(520, now);
        bp.frequency.exponentialRampToValueAtTime(1180, now + 0.55);
        bp.frequency.exponentialRampToValueAtTime(460, now + 1.35);
        bp.Q.setValueAtTime(3.2, now);

        const windEnv = ctx.createGain();
        windEnv.gain.setValueAtTime(0.0001, now);
        windEnv.gain.linearRampToValueAtTime(0.095 * level, now + 0.35);
        windEnv.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

        windSrc.connect(bp);
        bp.connect(windEnv);
        windEnv.connect(dest);
        windSrc.start(now, Math.random() * 1.1, 1.45);
        windSrc.stop(now + 1.48);

        const frostNotes = isOnset ? [2093.0, 2637.02, 3135.96] : [2093.0, 2637.02];
        frostNotes.forEach((freq, idx) => {
          const t0 = now + 0.08 + idx * 0.11;
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 18, t0);

          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.linearRampToValueAtTime(0.032 * level, t0 + 0.02);
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);

          osc.connect(env);
          env.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.68);
        });
        break;
      }

      case 'neitherlands_rain': {
        // Soft rainfall shower wash + crisp water droplet plinks
        const rainSrc = ctx.createBufferSource();
        rainSrc.buffer = this.sharedVoiceNoiseBuffer;
        rainSrc.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2600, now);
        bp.frequency.linearRampToValueAtTime(2150, now + 0.9);
        bp.Q.setValueAtTime(0.9, now);

        const rainEnv = ctx.createGain();
        rainEnv.gain.setValueAtTime(0.0001, now);
        rainEnv.gain.linearRampToValueAtTime(0.11 * level, now + 0.14);
        rainEnv.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

        rainSrc.connect(bp);
        bp.connect(rainEnv);
        rainEnv.connect(dest);
        rainSrc.start(now, Math.random() * 1.2, 1.1);
        rainSrc.stop(now + 1.12);

        const dropCount = isOnset ? 5 : 3;
        for (let i = 0; i < dropCount; i++) {
          const t0 = now + 0.05 + i * (0.11 + Math.random() * 0.12);
          const baseFreq = 860 + Math.random() * 640;
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq, t0);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, t0 + 0.042);

          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.linearRampToValueAtTime(0.045 * level, t0 + 0.006);
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.058);

          osc.connect(env);
          env.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.065);
        }
        break;
      }

      case 'christmas': {
        // Festive sleigh-bell shimmer + solstice chime sparkle
        const strokes = isOnset ? [0, 0.19] : [0];
        strokes.forEach((offset, strokeIdx) => {
          const t0 = now + offset;
          const nSrc = ctx.createBufferSource();
          nSrc.buffer = this.sharedVoiceNoiseBuffer!;
          nSrc.loop = true;

          const hp = ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.setValueAtTime(6100 + strokeIdx * 420, t0);
          hp.Q.setValueAtTime(3.2, t0);

          const nEnv = ctx.createGain();
          nEnv.gain.setValueAtTime(0.0001, t0);
          nEnv.gain.linearRampToValueAtTime(0.08 * level, t0 + 0.012);
          nEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);

          nSrc.connect(hp);
          hp.connect(nEnv);
          nEnv.connect(dest);
          nSrc.start(t0, Math.random() * 1.2, 0.16);
          nSrc.stop(t0 + 0.17);

          [2637.02, 3520.0, 4186.01].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 35, t0 + idx * 0.01);

            const bEnv = ctx.createGain();
            bEnv.gain.setValueAtTime(0.0001, t0 + idx * 0.01);
            bEnv.gain.linearRampToValueAtTime(0.024 * level, t0 + idx * 0.01 + 0.008);
            bEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + idx * 0.01 + 0.24);

            osc.connect(bEnv);
            bEnv.connect(dest);
            osc.start(t0 + idx * 0.01);
            osc.stop(t0 + idx * 0.01 + 0.26);
          });
        });
        break;
      }

      case 'library_dust': {
        // Quiet parchment page flutter + vaulted hall air sigh
        const offsets = isOnset ? [0, 0.16] : [0];
        offsets.forEach((offset, idx) => {
          const t0 = now + offset;
          const src = ctx.createBufferSource();
          src.buffer = this.sharedVoiceNoiseBuffer!;
          src.loop = true;

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(idx === 0 ? 2100 : 2650, t0);
          bp.Q.setValueAtTime(2.6, t0);

          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.linearRampToValueAtTime(0.075 * level, t0 + 0.03);
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);

          src.connect(bp);
          bp.connect(env);
          env.connect(dest);
          src.start(t0, Math.random() * 1.4, 0.24);
          src.stop(t0 + 0.25);
        });
        break;
      }

      case 'fillory_rays': {
        // Warm sunlit meadow breeze + ethereal woodland wind-chime notes
        const breeze = ctx.createBufferSource();
        breeze.buffer = this.sharedVoiceNoiseBuffer;
        breeze.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(640, now);
        bp.frequency.exponentialRampToValueAtTime(980, now + 0.5);
        bp.frequency.exponentialRampToValueAtTime(580, now + 1.1);
        bp.Q.setValueAtTime(2.0, now);

        const bEnv = ctx.createGain();
        bEnv.gain.setValueAtTime(0.0001, now);
        bEnv.gain.linearRampToValueAtTime(0.055 * level, now + 0.3);
        bEnv.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

        breeze.connect(bp);
        bp.connect(bEnv);
        bEnv.connect(dest);
        breeze.start(now, Math.random() * 1.0, 1.2);
        breeze.stop(now + 1.22);

        const lydianNotes = isOnset ? [587.33, 739.99, 880.0, 1174.66] : [739.99, 1174.66];
        lydianNotes.forEach((freq, idx) => {
          const t0 = now + 0.06 + idx * 0.1;
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t0);

          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(1900, t0);

          const env = ctx.createGain();
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.linearRampToValueAtTime(0.036 * level, t0 + 0.03);
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.85);

          osc.connect(lp);
          lp.connect(env);
          env.connect(dest);
          osc.start(t0);
          osc.stop(t0 + 0.9);
        });
        break;
      }

      case 'fire': {
        // Flame whoosh swell + crisp crackling embers
        const whoosh = ctx.createBufferSource();
        whoosh.buffer = this.sharedVoiceNoiseBuffer;
        whoosh.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(240, now);
        bp.frequency.exponentialRampToValueAtTime(760, now + 0.25);
        bp.frequency.exponentialRampToValueAtTime(280, now + 0.9);
        bp.Q.setValueAtTime(1.5, now);

        const wEnv = ctx.createGain();
        wEnv.gain.setValueAtTime(0.0001, now);
        wEnv.gain.linearRampToValueAtTime((isOnset ? 0.16 : 0.085) * level, now + 0.12);
        wEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

        whoosh.connect(bp);
        bp.connect(wEnv);
        wEnv.connect(dest);
        whoosh.start(now, Math.random() * 1.0, 1.0);
        whoosh.stop(now + 1.02);

        const pops = isOnset ? 4 : 2;
        for (let i = 0; i < pops; i++) {
          const t0 = now + 0.05 + i * (0.09 + Math.random() * 0.12);
          const popSrc = ctx.createBufferSource();
          popSrc.buffer = this.sharedVoiceNoiseBuffer;
          popSrc.loop = true;

          const pFilter = ctx.createBiquadFilter();
          pFilter.type = 'bandpass';
          pFilter.frequency.setValueAtTime(2100 + Math.random() * 1800, t0);
          pFilter.Q.setValueAtTime(3.0, t0);

          const pEnv = ctx.createGain();
          pEnv.gain.setValueAtTime(0.0001, t0);
          pEnv.gain.linearRampToValueAtTime(0.11 * level, t0 + 0.005);
          pEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.048);

          popSrc.connect(pFilter);
          pFilter.connect(pEnv);
          pEnv.connect(dest);
          popSrc.start(t0, Math.random() * 1.4, 0.055);
          popSrc.stop(t0 + 0.06);
        }
        break;
      }

      case 'lightning': {
        // Electric crackle snap + rolling low thunder rumble
        const crackSrc = ctx.createBufferSource();
        crackSrc.buffer = this.sharedVoiceNoiseBuffer;
        crackSrc.loop = true;

        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(3000, now);

        const crackEnv = ctx.createGain();
        crackEnv.gain.setValueAtTime(0.0001, now);
        crackEnv.gain.linearRampToValueAtTime((isOnset ? 0.17 : 0.1) * level, now + 0.01);
        crackEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

        crackSrc.connect(hp);
        hp.connect(crackEnv);
        crackEnv.connect(dest);
        crackSrc.start(now, Math.random() * 1.2, 0.16);
        crackSrc.stop(now + 0.17);

        const thunderSrc = ctx.createBufferSource();
        thunderSrc.buffer = this.sharedVoiceNoiseBuffer;
        thunderSrc.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(160, now + 0.05);
        lp.frequency.exponentialRampToValueAtTime(58, now + 1.35);

        const tEnv = ctx.createGain();
        tEnv.gain.setValueAtTime(0.0001, now + 0.04);
        tEnv.gain.linearRampToValueAtTime((isOnset ? 0.22 : 0.13) * level, now + 0.16);
        tEnv.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

        thunderSrc.connect(lp);
        lp.connect(tEnv);
        tEnv.connect(dest);
        thunderSrc.start(now + 0.04, Math.random() * 0.9, 1.48);
        thunderSrc.stop(now + 1.52);
        break;
      }

      case 'candlelight':
      default: {
        // Subtle hearth flicker puff + soft ember crackle
        const flicker = ctx.createBufferSource();
        flicker.buffer = this.sharedVoiceNoiseBuffer;
        flicker.loop = true;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(420, now);

        const fEnv = ctx.createGain();
        fEnv.gain.setValueAtTime(0.0001, now);
        fEnv.gain.linearRampToValueAtTime(0.065 * level, now + 0.08);
        fEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

        flicker.connect(lp);
        lp.connect(fEnv);
        fEnv.connect(dest);
        flicker.start(now, Math.random() * 1.2, 0.45);
        flicker.stop(now + 0.48);

        const popCount = isOnset ? 2 : 1;
        for (let i = 0; i < popCount; i++) {
          const t0 = now + 0.06 + i * 0.14;
          const pop = ctx.createBufferSource();
          pop.buffer = this.sharedVoiceNoiseBuffer;
          pop.loop = true;

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(2400 + Math.random() * 1200, t0);
          bp.Q.setValueAtTime(2.8, t0);

          const pEnv = ctx.createGain();
          pEnv.gain.setValueAtTime(0.0001, t0);
          pEnv.gain.linearRampToValueAtTime(0.065 * level, t0 + 0.006);
          pEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.042);

          pop.connect(bp);
          bp.connect(pEnv);
          pEnv.connect(dest);
          pop.start(t0, Math.random() * 1.4, 0.05);
          pop.stop(t0 + 0.055);
        }
        break;
      }
    }
  }
}

export const soundEngine = new SoundEngine();
