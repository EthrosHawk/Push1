import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ActiveEmoteEvent,
  CombatantState,
  HarmonicResonanceEvent,
  MagicalEmoteId,
  TurnState,
} from '../types/game';
import { getAvatarById } from '../utils/avatars';
import { getEmoteById } from '../utils/emotes';
import { Sparkles, User, Zap } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  EmotePickerPopover,
  EmotePortraitEffect,
  EmoteTravelLayer,
} from './EmoteOverlay';

interface TurnHeaderProps {
  player: CombatantState;
  opponent: CombatantState;
  turnState: TurnState;
  onSelectPlayerAvatar?: () => void;
  activeEmotes?: ActiveEmoteEvent[];
  onSendEmote?: (emoteId: MagicalEmoteId, senderId?: 'p1' | 'p2') => void;
  isEmoteCooldown?: boolean;
  isOpponentEmoteCooldown?: boolean;
  isMatchActive?: boolean;
  echoHintForLeft?: MagicalEmoteId | null;
  echoHintForRight?: MagicalEmoteId | null;
  harmonicResonance?: HarmonicResonanceEvent | null;
}

export const TurnHeader: React.FC<TurnHeaderProps> = ({
  player,
  opponent,
  turnState,
  onSelectPlayerAvatar,
  activeEmotes = [],
  onSendEmote,
  isEmoteCooldown = false,
  isOpponentEmoteCooldown = false,
  isMatchActive = false,
  echoHintForLeft = null,
  echoHintForRight = null,
  harmonicResonance = null,
}) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const prefersReducedMotion = useReducedMotion();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [openPickerSide, setOpenPickerSide] = useState<'left' | 'right' | null>(null);
  const playerTileRef = useRef<HTMLDivElement | null>(null);
  const opponentTileRef = useRef<HTMLDivElement | null>(null);

  const playerAvatar = getAvatarById(player.avatarId);
  const opponentAvatar = getAvatarById(opponent.avatarId);
  const resonanceMeta = harmonicResonance ? getEmoteById(harmonicResonance.emoteId) : null;

  const isPlayerTurn = turnState === 'player';
  const isOpponentTurn = turnState === 'opponent';
  const isResolving = turnState === 'resolving';

  // Track edge-triggered turn activations to fire a one-shot portrait burst & gleam
  const prevTurnRef = useRef<TurnState>(turnState);
  const [playerPulseKey, setPlayerPulseKey] = useState<number>(turnState === 'player' ? 1 : 0);
  const [opponentPulseKey, setOpponentPulseKey] = useState<number>(turnState === 'opponent' ? 1 : 0);

  useEffect(() => {
    if (!isMatchActive && openPickerSide !== null) {
      setOpenPickerSide(null);
    }
  }, [isMatchActive, openPickerSide]);

  useEffect(() => {
    if (prevTurnRef.current !== turnState) {
      if (turnState === 'player') {
        setPlayerPulseKey((k) => k + 1);
      } else if (turnState === 'opponent') {
        setOpponentPulseKey((k) => k + 1);
      }
      prevTurnRef.current = turnState;
    }
  }, [turnState]);

  const incomingPlayerEmote = activeEmotes
    .filter((e) => e.sender === 'opponent')
    .slice(-1)[0];
  const incomingOpponentEmote = activeEmotes
    .filter((e) => e.sender === 'player')
    .slice(-1)[0];

  const canSendEmotes = Boolean(isMatchActive && onSendEmote);
  const isLeftClickable = canSendEmotes || Boolean(onSelectPlayerAvatar);
  const isRightClickable = Boolean(canSendEmotes && !opponent.isAI);

  const renderCombatantTile = (
    combatant: CombatantState,
    avatar: ReturnType<typeof getAvatarById>,
    isActive: boolean,
    pulseKey: number,
    align: 'left' | 'right',
    clickable: boolean,
    incomingEmote: ActiveEmoteEvent | undefined,
    emoteSenderName: string
  ) => {
    const imgFailed = Boolean(failedImages[avatar.id]);
    const isDimmed = !isActive && !isResolving;
    const statusLabel = isResolving
      ? isFr
        ? 'Résolution'
        : 'Resolving'
      : isActive
      ? combatant.isAI
        ? isFr
          ? 'Tour Adversaire'
          : 'Channeling'
        : isFr
        ? 'Votre Tour'
        : 'Your Turn'
      : isFr
      ? 'En Attente'
      : 'Standby';

    const content = (
      <div
        data-combatant-tile={align}
        data-combatant-active={isActive ? 'true' : 'false'}
        style={{
          borderColor:
            isActive || isResolving ? avatar.themeColor : 'rgba(120, 53, 15, 0.45)',
          boxShadow: isActive
            ? `0 0 22px ${avatar.themeColor}45, inset 0 0 14px ${avatar.themeColor}1e`
            : isResolving
            ? `0 0 14px rgba(251, 191, 36, 0.3)`
            : undefined,
        }}
        className={`group relative flex items-center gap-2 sm:gap-3 px-2.5 py-1.5 rounded-xl border bg-black/65 backdrop-blur-md transition-all duration-300 min-w-0 flex-1 ${
          align === 'right' ? 'flex-row-reverse text-right' : 'flex-row text-left'
        } ${
          isActive
            ? 'scale-[1.03] z-10'
            : isResolving
            ? 'scale-100'
            : isDimmed
            ? 'scale-[0.96] opacity-70'
            : ''
        } ${clickable ? 'cursor-pointer hover:brightness-110' : ''}`}
      >
        {/* Animated Portrait Sprite with Runic Orbit, Turn-Start Flare & Breathing Motion */}
        <div
          className="relative shrink-0"
          data-portrait-active={isActive ? 'true' : 'false'}
        >
          {/* Radial Ambient Glow behind active portrait */}
          {isActive && (
            <motion.span
              aria-hidden="true"
              className="absolute -inset-2 rounded-full pointer-events-none blur-md"
              style={{
                background: `radial-gradient(circle, ${avatar.themeColor}70 0%, transparent 72%)`,
              }}
              animate={
                prefersReducedMotion
                  ? { opacity: 0.6 }
                  : {
                      opacity: [0.45, 0.85, 0.45],
                      scale: [0.95, 1.12, 0.95],
                    }
              }
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}

          {/* One-Shot Turn Activation Burst Ring */}
          <AnimatePresence>
            {isActive && pulseKey > 0 && !prefersReducedMotion && (
              <motion.span
                key={`turn-burst-${pulseKey}`}
                aria-hidden="true"
                className="absolute -inset-1 rounded-full border-2 pointer-events-none"
                style={{
                  borderColor: avatar.themeColor,
                  boxShadow: `0 0 14px ${avatar.themeColor}`,
                }}
                initial={{ scale: 0.8, opacity: 0.95 }}
                animate={{ scale: 1.55, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
          </AnimatePresence>

          {/* Orbiting Dashed Arcane Sigil Halo while Active */}
          {isActive && (
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 56 56"
              className="absolute -inset-1.5 w-[calc(100%+12px)] h-[calc(100%+12px)] pointer-events-none"
              animate={prefersReducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            >
              <circle
                cx="28"
                cy="28"
                r="26"
                fill="none"
                stroke={avatar.themeColor}
                strokeWidth="1.25"
                strokeDasharray="5 4 2 4"
                strokeOpacity="0.82"
              />
              <circle cx="28" cy="2" r="1.9" fill={avatar.themeColor} />
              <circle cx="28" cy="54" r="1.5" fill="#fde68a" />
            </motion.svg>
          )}

          {/* Continuous Turn Pulse Ring */}
          {(isActive || isResolving) && (
            <span
              aria-hidden="true"
              className="absolute -inset-1 rounded-full border-2 pointer-events-none animate-turn-ring"
              style={{
                borderColor: isResolving ? '#fbbf24' : avatar.themeColor,
              }}
            />
          )}

          {/* Portrait Frame Spring & Float (unkeyed to prevent image flicker on turn change) */}
          <motion.div
            animate={
              isActive
                ? prefersReducedMotion
                  ? { scale: 1.06, y: 0 }
                  : { scale: 1.08, y: -1.5 }
                : isResolving
                ? { scale: 1.02, y: 0 }
                : { scale: 0.94, y: 0 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.15 }
                : {
                    scale: { type: 'spring', stiffness: 460, damping: 15, mass: 0.7 },
                    y: { type: 'spring', stiffness: 380, damping: 18 },
                  }
            }
            className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 bg-black/80"
            style={{
              borderColor:
                isActive || isResolving ? avatar.themeColor : 'rgba(180, 83, 9, 0.5)',
              boxShadow: isActive
                ? `0 0 15px ${avatar.themeColor}99, inset 0 0 8px ${avatar.themeColor}55`
                : undefined,
            }}
          >
            {!imgFailed ? (
              <motion.img
                src={avatar.avatarUrl}
                alt={combatant.name}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFailedImages((prev) => ({ ...prev, [avatar.id]: true }))}
                animate={
                  isActive
                    ? prefersReducedMotion
                      ? { scale: 1.04, filter: 'saturate(1.12) brightness(1.06)' }
                      : {
                          scale: [1.05, 1.11, 1.05],
                          filter: [
                            'saturate(1.12) brightness(1.04)',
                            'saturate(1.22) brightness(1.12)',
                            'saturate(1.12) brightness(1.04)',
                          ],
                        }
                    : {
                        scale: 1,
                        filter: isResolving
                          ? 'saturate(1.05) brightness(1)'
                          : 'saturate(0.7) brightness(0.82)',
                      }
                }
                transition={
                  isActive && !prefersReducedMotion
                    ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.35, ease: 'easeOut' }
                }
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <motion.div
                className="w-full h-full flex items-center justify-center bg-amber-950/60"
                animate={
                  isActive && !prefersReducedMotion
                    ? { scale: [1, 1.12, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <User className="w-5 h-5" style={{ color: avatar.themeColor }} />
              </motion.div>
            )}

            {/* Diagonal Specular Gleam Sweep when Portrait Becomes Active */}
            <AnimatePresence>
              {isActive && pulseKey > 0 && !prefersReducedMotion && (
                <motion.div
                  key={`portrait-sheen-${pulseKey}`}
                  aria-hidden="true"
                  className="absolute inset-y-0 -left-full w-3/4 pointer-events-none bg-gradient-to-r from-transparent via-white/45 to-transparent -skew-x-12"
                  initial={{ x: '0%', opacity: 0 }}
                  animate={{ x: '320%', opacity: [0, 0.9, 0] }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
            </AnimatePresence>
          </motion.div>

          {/* Active Turn Beacon Pip on Portrait Rim */}
          {isActive && (
            <motion.span
              aria-hidden="true"
              className={`absolute -bottom-0.5 ${
                align === 'right' ? '-left-0.5' : '-right-0.5'
              } w-3 h-3 rounded-full border border-black shadow-md pointer-events-none`}
              style={{
                backgroundColor: avatar.themeColor,
                boxShadow: `0 0 8px ${avatar.themeColor}`,
              }}
              animate={
                prefersReducedMotion
                  ? { scale: 1, opacity: 1 }
                  : { scale: [0.9, 1.28, 0.9], opacity: [0.85, 1, 0.85] }
              }
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}

          {/* Emote Sparkle Hint Badge on Interactive Player Portrait */}
          {clickable && canSendEmotes && (
            <span
              aria-hidden="true"
              className={`absolute -top-1 ${
                align === 'right' ? '-left-1' : '-right-1'
              } w-4 h-4 rounded-full bg-amber-950/90 border border-amber-400/70 flex items-center justify-center shadow pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity`}
            >
              <Sparkles className="w-2.5 h-2.5 text-amber-300" />
            </span>
          )}

          {/* Magical Emote Impact Burst & Floating Gesture Caption */}
          <EmotePortraitEffect
            incomingEmote={incomingEmote}
            align={align}
            senderName={emoteSenderName}
            isFr={isFr}
            prefersReducedMotion={Boolean(prefersReducedMotion)}
          />
        </div>

        {/* Nameplate, Title & Active Status */}
        <div className="min-w-0 flex-1">
          <div
            className={`flex items-center gap-1.5 min-w-0 ${
              align === 'right' ? 'justify-end' : 'justify-start'
            }`}
          >
            <span className="text-xs sm:text-sm font-cinzel font-bold text-amber-100 truncate">
              {combatant.name}
            </span>
          </div>

          <div
            className={`flex items-center gap-1.5 text-[10px] leading-tight truncate ${
              align === 'right' ? 'justify-end' : 'justify-start'
            }`}
          >
            <span className="text-amber-300/75 truncate hidden md:inline">
              {isFr && avatar.titleFr ? avatar.titleFr : avatar.title}
            </span>
            <span className="text-amber-500/40 hidden md:inline" aria-hidden="true">
              ·
            </span>
            <span
              className="font-cinzel font-bold uppercase tracking-wider shrink-0"
              style={{
                color: isActive || isResolving ? avatar.themeColor : 'rgba(252, 211, 77, 0.5)',
              }}
            >
              {statusLabel}
            </span>
          </div>
        </div>

        {/* Tabular Magic Level Share Indicator */}
        <div className="hidden sm:flex flex-col items-center shrink-0 px-1.5 py-0.5 rounded-lg bg-black/50 border border-amber-900/40">
          <span className="text-[9px] uppercase font-cinzel text-amber-400/70 leading-none">
            {isFr ? 'Mana' : 'Magic'}
          </span>
          <span className="text-[11px] font-mono-numbers font-bold text-amber-200 leading-tight">
            {Math.max(0, Math.round(combatant.magicLevel))}
          </span>
        </div>
      </div>
    );

    if (clickable) {
      const tileRef = align === 'left' ? playerTileRef : opponentTileRef;
      const isThisPickerOpen = openPickerSide === align;
      const echoTarget = align === 'left' ? echoHintForLeft : echoHintForRight;
      const actorSenderId = combatant.id === 'p2' ? 'p2' : 'p1';

      return (
        <div ref={tileRef} className="relative flex-1 min-w-0 flex">
          <button
            type="button"
            onClick={() => {
              if (canSendEmotes) {
                setOpenPickerSide((prev) => (prev === align ? null : align));
              } else if (align === 'left' && onSelectPlayerAvatar) {
                onSelectPlayerAvatar();
              }
            }}
            aria-expanded={canSendEmotes ? isThisPickerOpen : undefined}
            aria-haspopup={canSendEmotes ? 'dialog' : undefined}
            className="w-full min-w-0 flex text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xl"
            title={
              canSendEmotes
                ? isFr
                  ? 'Envoyer un geste magique à votre adversaire'
                  : 'Click avatar to send a magical emote'
                : isFr
                ? 'Changer de portrait Brakebills'
                : 'Change Brakebills Avatar'
            }
          >
            {content}
          </button>

          {canSendEmotes && onSendEmote && (
            <EmotePickerPopover
              isOpen={isThisPickerOpen}
              isFr={isFr}
              isCooldownActive={align === 'left' ? isEmoteCooldown : isOpponentEmoteCooldown}
              onSelectEmote={(emoteId) => onSendEmote(emoteId, actorSenderId)}
              onChangeAvatar={align === 'left' ? onSelectPlayerAvatar : undefined}
              onClose={() => setOpenPickerSide(null)}
              anchorRef={tileRef}
              align={align}
              echoTargetEmoteId={echoTarget}
            />
          )}
        </div>
      );
    }

    return content;
  };

  return (
    <div
      data-turn-state={turnState}
      style={
        resonanceMeta
          ? {
              borderColor: resonanceMeta.accentHex,
              boxShadow: `0 0 24px ${resonanceMeta.glowRgba}`,
            }
          : undefined
      }
      className="resonance-panel relative w-full flex items-center justify-between gap-2 sm:gap-3 px-2 py-1.5 rounded-xl bg-black/45 border border-amber-900/45 backdrop-blur-md shrink-0 transition-colors duration-300"
      aria-label={isFr ? 'Indicateur de tour des duellistes' : 'Duelist Turn Header'}
    >
      {/* Cross-Header Projectile Streak for Active Magical Emotes */}
      <EmoteTravelLayer
        activeEmotes={activeEmotes}
        prefersReducedMotion={Boolean(prefersReducedMotion)}
      />

      {/* Left: Player Combatant */}
      {renderCombatantTile(
        player,
        playerAvatar,
        isPlayerTurn,
        playerPulseKey,
        'left',
        isLeftClickable,
        incomingPlayerEmote,
        opponent.name
      )}

      {/* Center Turn Beacon */}
      <div className="shrink-0 flex flex-col items-center justify-center px-1.5 sm:px-2.5 text-center">
        <div
          className={`flex items-center gap-1 text-[10px] sm:text-[11px] font-cinzel font-black uppercase tracking-widest transition-colors ${
            resonanceMeta
              ? 'text-amber-100'
              : isResolving
              ? 'text-amber-300'
              : isPlayerTurn
              ? 'text-amber-200'
              : 'text-purple-300'
          }`}
        >
          {resonanceMeta ? (
            <Sparkles
              className="w-4 h-4"
              style={{ color: resonanceMeta.secondaryHex }}
            />
          ) : isResolving ? (
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
          ) : (
            <motion.span
              key={`turn-zap-${turnState}`}
              className="inline-flex"
              initial={prefersReducedMotion ? false : { scale: 0.7, rotate: isPlayerTurn ? -20 : 20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            >
              <Zap
                className="w-3.5 h-3.5"
                style={{
                  color: isPlayerTurn ? playerAvatar.themeColor : opponentAvatar.themeColor,
                }}
              />
            </motion.span>
          )}
          <span className="hidden sm:inline">
            {resonanceMeta
              ? isFr
                ? 'Résonance'
                : 'Resonance'
              : isResolving
              ? isFr
                ? 'Révélation'
                : 'Resolving'
              : isPlayerTurn
              ? isFr
                ? 'À Vous'
                : 'Active'
              : isFr
              ? 'Adversaire'
              : 'Rival'}
          </span>
        </div>
        <span className="text-[9px] font-cinzel text-amber-500/60 leading-none">VS</span>
      </div>

      {/* Right: Opponent Combatant */}
      {renderCombatantTile(
        opponent,
        opponentAvatar,
        isOpponentTurn,
        opponentPulseKey,
        'right',
        isRightClickable,
        incomingOpponentEmote,
        player.name
      )}
    </div>
  );
};

