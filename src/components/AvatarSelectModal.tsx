import React, { useEffect, useState } from 'react';
import { Avatar } from '../types/game';
import { BRAKEBILLS_AVATARS } from '../utils/avatars';
import { CheckCircle2, Eye, Flame, Quote, ShieldCheck, Sparkles, User, Wand2, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { soundEngine } from '../utils/audio';

interface AvatarSelectModalProps {
  selectedAvatarId: string;
  onSelectAvatar: (avatar: Avatar) => void;
  onClose: () => void;
}

export const AvatarSelectModal: React.FC<AvatarSelectModalProps> = ({
  selectedAvatarId,
  onSelectAvatar,
  onClose,
}) => {
  const { language } = useLanguage();
  const isFr = language === 'fr';
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [previewAvatarId, setPreviewAvatarId] = useState<string>(selectedAvatarId);
  const [abilityPulseKey, setAbilityPulseKey] = useState<number>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setPreviewAvatarId(selectedAvatarId);
  }, [selectedAvatarId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const equippedAvatar =
    BRAKEBILLS_AVATARS.find((a) => a.id === selectedAvatarId) || BRAKEBILLS_AVATARS[0];

  const previewAvatar =
    BRAKEBILLS_AVATARS.find((a) => a.id === previewAvatarId) || equippedAvatar;

  const isPreviewEquipped = previewAvatar.id === equippedAvatar.id;
  const previewImgFailed = Boolean(failedImages[previewAvatar.id]);

  const handleSelectPreviewCard = (avatar: Avatar) => {
    if (previewAvatarId !== avatar.id) {
      soundEngine.playCardSnap();
      setPreviewAvatarId(avatar.id);
      setAbilityPulseKey((k) => k + 1);
    } else {
      setAbilityPulseKey((k) => k + 1);
    }
  };

  const handleConfirmEquip = (avatar: Avatar) => {
    soundEngine.playMagicChime();
    onSelectAvatar(avatar);
    onClose();
  };

  const previewTitle = isFr && previewAvatar.titleFr ? previewAvatar.titleFr : previewAvatar.title;
  const previewDiscipline =
    isFr && previewAvatar.disciplineTagFr
      ? previewAvatar.disciplineTagFr
      : previewAvatar.disciplineTag;
  const previewAbilityName =
    isFr && previewAvatar.abilityNameFr ? previewAvatar.abilityNameFr : previewAvatar.abilityName;
  const previewAbilityDescription =
    isFr && previewAvatar.abilityDescriptionFr
      ? previewAvatar.abilityDescriptionFr
      : previewAvatar.abilityDescription;
  const previewQuote =
    isFr && previewAvatar.quoteFr ? previewAvatar.quoteFr : previewAvatar.quote;

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center p-2.5 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-select-title"
    >
      <div className="resonance-modal-frame relative w-full max-w-5xl max-h-[92vh] bg-[#160f0b] border border-amber-800/75 rounded-2xl shadow-2xl text-amber-100 flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="resonance-modal-bar shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-amber-900/45 bg-[#120b08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-600/50 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-widest font-cinzel font-semibold text-amber-400">
                {isFr ? 'Représentant de Brakebills' : 'Brakebills Representative'}
              </div>
              <h2
                id="avatar-select-title"
                className="text-base sm:text-lg font-decorative font-bold text-amber-100 truncate"
              >
                {isFr ? 'Choisir & Prévisualiser Votre Duelliste' : 'Preview & Choose Your Duelist'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-amber-400/70 hover:text-amber-100 hover:bg-black/45 transition-colors cursor-pointer"
            title={isFr ? 'Fermer' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Split Content: Left Roster Grid + Right RPG Preview Dossier */}
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row">
          {/* Left: Selectable Avatar Roster Grid */}
          <div className="lg:flex-[1.2] lg:overflow-y-auto p-3.5 sm:p-5 parchment-scroll border-b lg:border-b-0 lg:border-r border-amber-900/40">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-cinzel uppercase tracking-wider text-amber-300/80 font-semibold">
                {isFr
                  ? 'Cliquez une carte pour prévisualiser son aptitude'
                  : 'Select a card to preview its magical ability'}
              </span>
              <span className="hidden sm:inline text-[10px] text-amber-400/60 font-cinzel">
                {isFr ? 'Double-clic pour équiper' : 'Double-click to equip'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {BRAKEBILLS_AVATARS.map((avatar) => {
                const isEquipped = avatar.id === equippedAvatar.id;
                const isPreviewing = avatar.id === previewAvatar.id;
                const isHovered = hoveredId === avatar.id;
                const imgFailed = Boolean(failedImages[avatar.id]);
                const cardTitle = isFr && avatar.titleFr ? avatar.titleFr : avatar.title;
                const cardAbilityName =
                  isFr && avatar.abilityNameFr ? avatar.abilityNameFr : avatar.abilityName;

                return (
                  <button
                    key={avatar.id}
                    type="button"
                    onMouseEnter={() => setHoveredId(avatar.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onClick={() => handleSelectPreviewCard(avatar)}
                    onDoubleClick={() => handleConfirmEquip(avatar)}
                    aria-pressed={isPreviewing}
                    style={{
                      borderColor: isPreviewing
                        ? avatar.themeColor
                        : isEquipped
                        ? `${avatar.themeColor}aa`
                        : isHovered
                        ? `${avatar.themeColor}88`
                        : 'rgba(120, 53, 15, 0.45)',
                      boxShadow: isPreviewing
                        ? `0 0 24px ${avatar.themeColor}50, inset 0 0 18px ${avatar.themeColor}22`
                        : isHovered
                        ? `0 0 14px ${avatar.themeColor}28`
                        : undefined,
                    }}
                    className={`group relative rounded-2xl border-2 bg-gradient-to-b from-[#1e140e]/95 via-[#130c09]/95 to-[#0b0705]/98 p-2.5 text-left transition-all duration-200 cursor-pointer flex flex-col gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isPreviewing ? '-translate-y-0.5 scale-[1.01]' : 'hover:-translate-y-0.5'
                    }`}
                  >
                    {/* Atmospheric Portrait Frame */}
                    <div
                      className="relative aspect-square w-full rounded-xl overflow-hidden border bg-black/70"
                      style={{
                        borderColor: `${avatar.themeColor}66`,
                      }}
                    >
                      {!imgFailed ? (
                        <img
                          src={avatar.avatarUrl}
                          alt={avatar.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [avatar.id]: true }))
                          }
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex flex-col items-center justify-center gap-2"
                          style={{
                            background: `radial-gradient(circle at center, ${avatar.themeColor}33 0%, #090605 78%)`,
                          }}
                        >
                          <User className="w-10 h-10" style={{ color: avatar.themeColor }} />
                        </div>
                      )}

                      {/* Contrast Scrim */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: `linear-gradient(180deg, transparent 48%, rgba(8, 5, 4, 0.92) 100%)`,
                        }}
                      />

                      {/* Status Marker */}
                      {isEquipped ? (
                        <div
                          className="absolute top-2 right-2 w-6 h-6 rounded-md bg-black/85 border flex items-center justify-center shadow-lg"
                          style={{ borderColor: avatar.themeColor }}
                          title={isFr ? 'Actuellement équipé' : 'Currently equipped'}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" style={{ color: avatar.themeColor }} />
                        </div>
                      ) : isPreviewing ? (
                        <div
                          className="absolute top-2 right-2 w-6 h-6 rounded-md bg-black/85 border flex items-center justify-center shadow-lg"
                          style={{ borderColor: avatar.themeColor }}
                          title={isFr ? 'Aperçu actif' : 'Previewing'}
                        >
                          <Eye className="w-3.5 h-3.5" style={{ color: avatar.themeColor }} />
                        </div>
                      ) : null}

                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
                          style={{
                            backgroundColor: avatar.themeColor,
                            boxShadow: `0 0 10px ${avatar.themeColor}`,
                          }}
                        />
                        <span className="text-[10px] font-cinzel font-semibold text-amber-100/90 truncate">
                          {isPreviewing
                            ? isFr
                              ? 'Aperçu'
                              : 'Previewing'
                            : isEquipped
                            ? isFr
                              ? 'Équipé'
                              : 'Equipped'
                            : isFr
                            ? 'Inspecter'
                            : 'Preview'}
                        </span>
                      </div>
                    </div>

                    {/* Character Nameplate, Title & Compact Ability Tag */}
                    <div className="space-y-0.5 px-0.5 min-w-0">
                      <div className="text-xs sm:text-sm font-cinzel font-bold text-amber-100 leading-tight truncate">
                        {avatar.name}
                      </div>
                      <div
                        className="text-[10px] sm:text-[11px] font-cinzel leading-snug truncate"
                        style={{ color: `${avatar.themeColor}ee` }}
                      >
                        {cardTitle}
                      </div>
                      <div className="pt-1 flex items-center gap-1 text-[10px] text-amber-200/70 truncate">
                        <Wand2
                          className="w-3 h-3 shrink-0"
                          style={{ color: avatar.themeColor }}
                        />
                        <span className="truncate font-medium">{cardAbilityName}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Dedicated RPG Preview Dossier Highlighting Unique Magical Ability */}
          <div className="lg:w-[370px] xl:w-[400px] shrink-0 bg-gradient-to-b from-[#130c08] via-[#0e0906] to-[#0a0604] p-4 sm:p-5 flex flex-col justify-between gap-4 lg:overflow-y-auto parchment-scroll">
            <div className="space-y-3.5">
              {/* Preview Label Bar */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-cinzel font-bold uppercase tracking-widest text-amber-300/90">
                  <Eye className="w-3.5 h-3.5" style={{ color: previewAvatar.themeColor }} />
                  <span>{isFr ? 'Aperçu du Duelliste' : 'Duelist Preview'}</span>
                </div>
                <span
                  className="px-2 py-0.5 rounded-md border text-[10px] font-cinzel font-semibold uppercase tracking-wider"
                  style={{
                    borderColor: `${previewAvatar.themeColor}66`,
                    backgroundColor: `${previewAvatar.themeColor}1a`,
                    color: previewAvatar.themeColor,
                  }}
                >
                  {isPreviewEquipped
                    ? isFr
                      ? 'Équipé'
                      : 'Equipped'
                    : isFr
                    ? 'Sélectionné'
                    : 'Previewing'}
                </span>
              </div>

              {/* Portrait Spotlight Header */}
              <div
                className="relative rounded-2xl border p-3 overflow-hidden"
                style={{
                  borderColor: `${previewAvatar.themeColor}66`,
                  background: `radial-gradient(circle at top right, ${previewAvatar.themeColor}22 0%, rgba(12, 8, 6, 0.96) 70%)`,
                  boxShadow: `0 10px 28px rgba(0,0,0,0.65), inset 0 0 24px ${previewAvatar.themeColor}14`,
                }}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border-2 shrink-0 bg-black/75 shadow-lg"
                    style={{
                      borderColor: previewAvatar.themeColor,
                      boxShadow: `0 0 18px ${previewAvatar.themeColor}44`,
                    }}
                  >
                    {!previewImgFailed ? (
                      <img
                        src={previewAvatar.avatarUrl}
                        alt={previewAvatar.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [previewAvatar.id]: true }))
                        }
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-9 h-9" style={{ color: previewAvatar.themeColor }} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-base sm:text-lg font-decorative font-bold text-amber-50 leading-tight">
                      {previewAvatar.name}
                    </h3>
                    <div
                      className="text-xs font-cinzel font-semibold leading-snug"
                      style={{ color: previewAvatar.themeColor }}
                    >
                      {previewTitle}
                    </div>
                    <div className="pt-0.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-black/55 border border-amber-900/50 text-[10px] font-cinzel text-amber-200/85">
                      <Flame className="w-3 h-3 shrink-0" style={{ color: previewAvatar.themeColor }} />
                      <span className="truncate">{previewDiscipline}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Highlighted Unique Magical Ability Panel */}
              <div
                key={`${previewAvatar.id}-${abilityPulseKey}`}
                className="relative rounded-xl border-2 p-3.5 sm:p-4 transition-all duration-300 animate-avatar-ability-reveal"
                style={{
                  borderColor: `${previewAvatar.themeColor}aa`,
                  background: `linear-gradient(135deg, ${previewAvatar.themeColor}1c 0%, rgba(16, 10, 7, 0.96) 62%, rgba(9, 6, 4, 0.98) 100%)`,
                  boxShadow: `0 0 26px ${previewAvatar.themeColor}26, inset 0 1px 0 ${previewAvatar.themeColor}44`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full"
                  style={{
                    backgroundColor: previewAvatar.themeColor,
                    boxShadow: `0 0 12px ${previewAvatar.themeColor}`,
                  }}
                />

                <div className="pl-2 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[10px] font-cinzel font-bold uppercase tracking-widest text-amber-300/90">
                      <Wand2
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: previewAvatar.themeColor }}
                      />
                      <span>
                        {isFr ? 'Aptitude Magique Unique' : 'Unique Magical Ability'}
                      </span>
                    </div>
                  </div>

                  <div
                    className="text-sm sm:text-base font-cinzel font-bold tracking-wide"
                    style={{ color: previewAvatar.themeColor }}
                  >
                    {previewAbilityName}
                  </div>

                  <p className="text-xs sm:text-[13px] leading-relaxed text-amber-100/95">
                    {previewAbilityDescription}
                  </p>
                </div>
              </div>

              {/* Flavor Quote */}
              {previewQuote && (
                <div className="rounded-xl border border-amber-900/40 bg-black/35 px-3.5 py-2.5 flex items-start gap-2">
                  <Quote className="w-3.5 h-3.5 text-amber-500/70 shrink-0 mt-0.5" />
                  <p className="text-[11px] sm:text-xs italic text-amber-200/75 leading-relaxed">
                    {previewQuote}
                  </p>
                </div>
              )}
            </div>

            {/* Preview Action CTA */}
            <div className="pt-2 border-t border-amber-900/35 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleConfirmEquip(previewAvatar)}
                style={{
                  borderColor: previewAvatar.themeColor,
                  background: `linear-gradient(135deg, ${previewAvatar.themeColor}38 0%, rgba(28, 16, 10, 0.95) 100%)`,
                  boxShadow: `0 0 20px ${previewAvatar.themeColor}33`,
                }}
                className="w-full py-2.5 px-4 rounded-xl border font-cinzel font-bold text-xs sm:text-sm text-amber-50 hover:brightness-110 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" style={{ color: previewAvatar.themeColor }} />
                <span>
                  {isPreviewEquipped
                    ? isFr
                      ? `Garder ${previewAvatar.name} Équipé`
                      : `Keep ${previewAvatar.name} Equipped`
                    : isFr
                    ? `Équiper ${previewAvatar.name}`
                    : `Equip ${previewAvatar.name}`}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="resonance-modal-bar shrink-0 px-4 sm:px-6 py-2.5 sm:py-3 border-t border-amber-900/40 bg-[#120b08] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-amber-200/80 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{
                backgroundColor: equippedAvatar.themeColor,
                boxShadow: `0 0 8px ${equippedAvatar.themeColor}`,
              }}
            />
            <span className="truncate">
              {isFr ? 'Équipé actuellement :' : 'Currently Equipped:'}{' '}
              <strong className="font-cinzel text-amber-100">{equippedAvatar.name}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-amber-700/60 bg-black/50 hover:bg-amber-950/60 text-amber-200 font-cinzel font-bold text-xs cursor-pointer transition-colors"
          >
            {isFr ? 'Annuler' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};
