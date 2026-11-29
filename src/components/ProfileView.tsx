import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Camera,
  Check,
  Code2,
  Coins,
  Crown,
  EyeOff,
  Flame,
  Gamepad2,
  Globe,
  Lock,
  MessageSquare,
  Music,
  Palette,
  Rocket,
  Save,
  Shield,
  Sparkles,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  ProfileInterestId,
  UsageStats,
  UserExtendedProfile,
  UserProfile,
} from '../types/chat';
import {
  getPlanMeta,
  getRegionCurrencyMeta,
  type SubscriptionTierId,
} from '../utils/tokenEconomy';
import {
  ONESHOT_NIKO_STICKER_IMAGE,
  SPECII_EASTER_EGG_IMAGE,
} from '../utils/socialCredit';
import { RegionCurrencyModal } from './RegionCurrencyPicker';
import { SocialCreditCounterBadge } from './SocialCreditBadge';

export interface PresetAvatarMeta {
  id: string;
  label: string;
  gradient: string;
  icon: typeof Sparkles;
}

export const PRESET_AVATARS: PresetAvatarMeta[] = [
  {
    id: 'aurora',
    label: 'Аврора',
    gradient: 'linear-gradient(135deg, #2B59C3 0%, #6D28D9 100%)',
    icon: Sparkles,
  },
  {
    id: 'cosmos',
    label: 'Космос',
    gradient: 'linear-gradient(135deg, #0F172A 0%, #3B82F6 100%)',
    icon: Rocket,
  },
  {
    id: 'mint',
    label: 'Мята',
    gradient: 'linear-gradient(135deg, #059669 0%, #10B981 100%)',
    icon: Code2,
  },
  {
    id: 'flame',
    label: 'Огонь',
    gradient: 'linear-gradient(135deg, #EA580C 0%, #F59E0B 100%)',
    icon: Flame,
  },
  {
    id: 'berry',
    label: 'Ягода',
    gradient: 'linear-gradient(135deg, #DB2777 0%, #9333EA 100%)',
    icon: Music,
  },
  {
    id: 'cyber',
    label: 'Кибер',
    gradient: 'linear-gradient(135deg, #0284C7 0%, #06B6D4 100%)',
    icon: Gamepad2,
  },
];

export const PROFILE_INTERESTS: Array<{
  id: ProfileInterestId;
  label: string;
  icon: typeof BookOpen;
}> = [
  { id: 'study', label: 'Учёба', icon: BookOpen },
  { id: 'games', label: 'Игры', icon: Gamepad2 },
  { id: 'coding', label: 'Программирование', icon: Code2 },
  { id: 'music', label: 'Музыка', icon: Music },
  { id: 'creativity', label: 'Творчество', icon: Palette },
];

interface ProfileEasterEggConfig {
  id: string;
  text: string;
  imageSrc?: string;
}

const PROFILE_EASTER_EGGS: Record<string, ProfileEasterEggConfig> = {
  '/4178': {
    id: '4178',
    text: 'Посхалко 1488 Котость Снежный Барсик Горячий Супчик три минуты и обед Окак покойо Тикайло Пимофей Артём укак ЧАТДЖПТ какашка :)',
  },
  '/ТЦК\\': {
    id: 'tck',
    imageSrc: '/assets/aistudio/sticker_1793425724159_3ad710a5.webp',
    text: 'мы тебя найдем',
  },
  '先生': {
    id: 'xiansheng',
    imageSrc: '/assets/aistudio/IMG_20260909_183538_fa49787e.jpg',
    text: '中国党对此感到满意',
  },
  '/social_kredit': {
    id: 'social_kredit',
    imageSrc: '/assets/aistudio/25834db8be14174d008ad3a51b7f3084_5f72df96.jpg',
    text: '+30,000,000社会的 SI先生非常高兴!',
  },
  '/СПЕЦИИИ!': {
    id: 'specii_profile',
    imageSrc: SPECII_EASTER_EGG_IMAGE,
    text: 'СПЕЦИИИИИИИИ!!! 斯皮伊伊普斯!',
  },
};

interface UserAvatarDisplayProps {
  name?: string;
  avatarUrl?: string;
  presetAvatarId?: string;
  sizeClass?: string;
  iconSizeClass?: string;
}

export function UserAvatarDisplay({
  name,
  avatarUrl,
  presetAvatarId,
  sizeClass = 'w-12 h-12 text-base',
  iconSizeClass = 'w-5 h-5',
}: UserAvatarDisplayProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={name || 'Аватар профиля'}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover border border-black/10 dark:border-white/15 shrink-0`}
      />
    );
  }

  const preset = PRESET_AVATARS.find((p) => p.id === presetAvatarId);
  if (preset) {
    const PresetIcon = preset.icon;
    return (
      <span
        style={{ background: preset.gradient }}
        className={`${sizeClass} rounded-full text-white flex items-center justify-center shrink-0 shadow-xs`}
      >
        <PresetIcon className={iconSizeClass} />
      </span>
    );
  }

  const initial = (name || 'O').trim().charAt(0).toUpperCase();
  return (
    <span
      style={{
        backgroundColor: 'var(--m3-accent)',
        color: 'var(--m3-on-accent)',
      }}
      className={`${sizeClass} rounded-full font-display font-semibold flex items-center justify-center shrink-0`}
    >
      {initial}
    </span>
  );
}

async function compressAvatarFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Не удалось прочитать файл'));
    reader.onerror = () => reject(new Error('Ошибка чтения изображения'));
    reader.readAsDataURL(file);
  });

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxSize = 256;
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

interface ProfileViewProps {
  profile: UserExtendedProfile;
  activeGoogleProfile: UserProfile | null;
  regionId: string;
  usageStats: UsageStats;
  subscriptionTier: SubscriptionTierId;
  tokenBalance: number;
  socialCreditScore?: number;
  unlockedOneShotSticker?: boolean;
  onSaveProfile: (next: UserExtendedProfile) => void;
  onSelectRegion: (regionId: string) => void;
  onOpenGoogleAuth: () => void;
  onOpenPlans: () => void;
  onOpenStore: () => void;
  onOpenPromocodes?: () => void;
  onBackToChat: () => void;
}

export function ProfileView({
  profile,
  activeGoogleProfile,
  regionId,
  usageStats,
  subscriptionTier,
  tokenBalance,
  socialCreditScore = 100,
  unlockedOneShotSticker = false,
  onSaveProfile,
  onSelectRegion,
  onOpenGoogleAuth,
  onOpenPlans,
  onOpenStore,
  onOpenPromocodes,
  onBackToChat,
}: ProfileViewProps) {
  const [nameDraft, setNameDraft] = useState(
    profile.displayName || activeGoogleProfile?.name || ''
  );
  const [ageDraft, setAgeDraft] = useState(profile.age || '');
  const [bioDraft, setBioDraft] = useState(profile.bio || '');
  const [interestsDraft, setInterestsDraft] = useState<ProfileInterestId[]>(
    profile.interests || []
  );
  const [avatarUrlDraft, setAvatarUrlDraft] = useState<string | undefined>(
    profile.avatarUrl || activeGoogleProfile?.avatarUrl
  );
  const [presetAvatarDraft, setPresetAvatarDraft] = useState<string | undefined>(
    profile.presetAvatarId
  );
  const [privateDraft, setPrivateDraft] = useState<boolean>(
    Boolean(profile.profilePrivate)
  );
  const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [activeEasterEgg, setActiveEasterEgg] =
    useState<ProfileEasterEggConfig | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!activeEasterEgg) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveEasterEgg(null);
        setNameDraft(profile.displayName || activeGoogleProfile?.name || '');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeEasterEgg, profile.displayName, activeGoogleProfile?.name]);

  const activeRegion = getRegionCurrencyMeta(regionId);
  const activePlan = getPlanMeta(subscriptionTier);

  const formattedRegisteredAt = useMemo(() => {
    const ts =
      activeGoogleProfile?.signedInAt || profile.registeredAt || Date.now();
    try {
      return new Date(ts).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return 'Сегодня';
    }
  }, [activeGoogleProfile?.signedInAt, profile.registeredAt]);

  const toggleInterest = (id: ProfileInterestId) => {
    setInterestsDraft((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarError('Выберите файл изображения (PNG, JPG, WebP).');
      return;
    }
    setAvatarError(null);
    setAvatarBusy(true);
    try {
      const compressed = await compressAvatarFile(file);
      setAvatarUrlDraft(compressed);
      setPresetAvatarDraft(undefined);
    } catch {
      setAvatarError('Не удалось обработать фото профиля.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = nameDraft.trim();

    const matchedEasterEgg = PROFILE_EASTER_EGGS[trimmedName];
    if (matchedEasterEgg) {
      setActiveEasterEgg(matchedEasterEgg);
      return;
    }

    const cleanAge = ageDraft.replace(/[^\d]/g, '').slice(0, 3);
    const updated: UserExtendedProfile = {
      ...profile,
      displayName: trimmedName,
      age: cleanAge,
      bio: bioDraft.trim().slice(0, 500),
      interests: interestsDraft,
      avatarUrl: avatarUrlDraft,
      presetAvatarId: avatarUrlDraft ? undefined : presetAvatarDraft,
      profilePrivate: privateDraft,
      registeredAt: profile.registeredAt || Date.now(),
    };
    onSaveProfile(updated);
    setAgeDraft(cleanAge);
    setSaveToast('Профиль сохранён');
    window.setTimeout(() => {
      setSaveToast((curr) => (curr === 'Профиль сохранён' ? null : curr));
    }, 2400);
  };

  return (
    <div className="min-h-full pb-[max(2rem,env(safe-area-inset-bottom))]">
      {/* Sticky Material You Header */}
      <div className="sticky top-0 z-20 px-3.5 sm:px-6 py-2 m3-glass-bar bg-[#F7F9FD]/92 dark:bg-[#121318]/92 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
        <div className="mx-auto max-w-4xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToChat}
              aria-label="Назад в чат"
              className="w-11 h-11 rounded-full flex items-center justify-center bg-white/80 dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#F0F2F8] hover:bg-white dark:hover:bg-[#262936] active:scale-[0.94] m3-transition shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                Профиль
              </h1>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                Персонализация, аватар и параметры аккаунта
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenGoogleAuth}
            className="min-h-[42px] px-3.5 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.07] dark:border-white/[0.09] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] hover:bg-[#EEF2FA] dark:hover:bg-[#272B38] inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition shrink-0"
          >
            <UserCheck className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
            <span className="hidden sm:inline">
              {activeGoogleProfile ? 'Сменить аккаунт' : 'Войти через Google'}
            </span>
            <span className="sm:hidden">Аккаунт</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="mx-auto max-w-4xl px-3.5 sm:px-6 pt-5 space-y-5"
      >
        {/* Hero Avatar & Summary Card */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
          className="m3-airy-card rounded-[28px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-6 shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-3 self-start">
              <div className="relative">
                <UserAvatarDisplay
                  name={nameDraft || activeGoogleProfile?.name || 'Гость'}
                  avatarUrl={avatarUrlDraft}
                  presetAvatarId={presetAvatarDraft}
                  sizeClass="w-20 h-20 text-2xl"
                  iconSizeClass="w-8 h-8"
                />
                <button
                  type="button"
                  disabled={avatarBusy}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Загрузить фото профиля"
                  title="Загрузить фото профиля"
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full border-2 border-white dark:border-[#1B1D26] flex items-center justify-center shadow-md active:scale-[0.92] m3-transition"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </div>

              {unlockedOneShotSticker && (
                <div
                  title="Эксклюзивный стикер OneShot"
                  className="relative group shrink-0"
                >
                  <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-amber-400/75 dark:border-amber-300/65 shadow-sm bg-[#1A1325]">
                    <img
                      src={ONESHOT_NIKO_STICKER_IMAGE}
                      alt="Стикер OneShot"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover select-none"
                    />
                  </div>
                  <span className="mt-1 block text-center text-[9.5px] font-bold tracking-tight text-amber-700 dark:text-amber-300">
                    OneShot ✨
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                  {privateDraft
                    ? 'Скрытый профиль'
                    : nameDraft.trim() || activeGoogleProfile?.name || 'Пользователь ORETM'}
                </h2>
                <span
                  style={{
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                  }}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  {activePlan.vipBadge ? (
                    <Crown className="w-3 h-3" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>{activePlan.name}</span>
                </span>
                {privateDraft && (
                  <span className="px-2.5 py-0.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] text-[11px] font-medium text-[#5A5F72] dark:text-[#B5B8C5] inline-flex items-center gap-1">
                    <EyeOff className="w-3 h-3" />
                    <span>Приватный</span>
                  </span>
                )}
              </div>

              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                {activeGoogleProfile
                  ? activeGoogleProfile.email
                  : 'Гостевой локальный профиль · Все данные на устройстве'}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[38px] px-3.5 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition"
                >
                  <Camera className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>{avatarBusy ? 'Загрузка…' : 'Загрузить фото'}</span>
                </button>

                {avatarUrlDraft && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrlDraft(undefined)}
                    className="min-h-[38px] px-3 rounded-full bg-[#FDECEA] hover:bg-[#FADBD8] dark:bg-[#49181C]/75 dark:hover:bg-[#5E1F24] text-xs font-medium text-[#B3261E] dark:text-[#FFDAD6] inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Убрать фото</span>
                  </button>
                )}
              </div>
              {avatarError && (
                <p className="text-xs text-[#B3261E] dark:text-[#F2B8B5]">{avatarError}</p>
              )}
            </div>
          </div>

          {/* Built-in Preset Avatars */}
          <div className="mt-5 pt-4 border-t border-black/[0.06] dark:border-white/[0.07]">
            <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5] mb-2.5">
              Или выберите готовый аватар
            </div>
            <div className="flex flex-wrap gap-2.5">
              {PRESET_AVATARS.map((preset) => {
                const Icon = preset.icon;
                const selected = !avatarUrlDraft && presetAvatarDraft === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setAvatarUrlDraft(undefined);
                      setPresetAvatarDraft(preset.id);
                    }}
                    className={`min-h-[44px] px-3 py-1.5 rounded-2xl border flex items-center gap-2 text-xs font-medium active:scale-[0.96] m3-transition ${
                      selected
                        ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                        : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#323746] dark:text-[#D5D9E6] hover:bg-[#ECF0F9] dark:hover:bg-[#2A2E3D]'
                    }`}
                  >
                    <span
                      style={{ background: preset.gradient }}
                      className="w-7 h-7 rounded-full text-white flex items-center justify-center shrink-0"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Editable Personal Info + Interests Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.04, ease: [0.2, 0, 0, 1] }}
            className="lg:col-span-7 m3-airy-card rounded-[28px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  Личные данные
                </h2>
                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                  Ассистент учитывает эти сведения при общении
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                  Имя / Никнейм
                </label>
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  placeholder="Как к вам обращаться"
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                  Возраст
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={3}
                  value={ageDraft}
                  onChange={(e) => setAgeDraft(e.target.value)}
                  placeholder="Например, 19"
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                Регион / Страна
              </label>
              <button
                type="button"
                onClick={() => setIsRegionModalOpen(true)}
                className="w-full min-h-[46px] px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] hover:bg-[#E9EEF8] dark:hover:bg-[#2B2F3D] border border-black/[0.07] dark:border-white/[0.08] flex items-center justify-between gap-2 text-start m3-transition"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="text-lg leading-none shrink-0" aria-hidden="true">
                    {activeRegion.flag}
                  </span>
                  <span className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8] truncate">
                    {activeRegion.countryRu}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] shrink-0">
                  <Globe className="w-3.5 h-3.5" />
                  <span>{activeRegion.currencyCode}</span>
                </span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                О себе (статус и контекст для ИИ)
              </label>
              <textarea
                rows={4}
                maxLength={500}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                placeholder="Например: учусь на разработчика, люблю краткие ответы с примерами кода и изучаю английский..."
                className="w-full p-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] resize-none focus:outline-none focus:border-[var(--m3-accent)]"
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-[#7B8194] dark:text-[#8E93A6]">
                <span>
                  {privateDraft
                    ? 'Скрыто от ИИ из-за режима приватности'
                    : 'ИИ учитывает это описание в ответах'}
                </span>
                <span className="font-mono tabular-nums">{bioDraft.length}/500</span>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-2">
                Интересы
              </div>
              <div className="flex flex-wrap gap-2">
                {PROFILE_INTERESTS.map((interest) => {
                  const Icon = interest.icon;
                  const active = interestsDraft.includes(interest.id);
                  return (
                    <button
                      key={interest.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleInterest(interest.id)}
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                              borderColor: 'var(--m3-accent)',
                            }
                          : undefined
                      }
                      className={`min-h-[42px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition ${
                        active
                          ? 'shadow-2xs'
                          : 'bg-[#F2F4FA] dark:bg-[#232632] border-black/[0.06] dark:border-white/[0.08] text-[#323746] dark:text-[#D5D9E6] hover:bg-[#E8ECF7] dark:hover:bg-[#2B2F3D]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{interest.label}</span>
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.96 }}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="min-h-[48px] px-6 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm m3-transition"
              >
                <Save className="w-4 h-4" />
                <span>Сохранить</span>
              </motion.button>

              <AnimatePresence>
                {saveToast && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.92, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{saveToast}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.section>

          {/* System Parameters Card */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: 0.08, ease: [0.2, 0, 0, 1] }}
            className="lg:col-span-5 space-y-4"
          >
            <div className="m3-airy-card rounded-[28px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-6 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                    Системные параметры
                  </h2>
                  <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                    Статистика, тариф и приватность профиля
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F5F7FC] dark:bg-[#232632] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                    <MessageSquare className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                    <span>Сообщений отправлено</span>
                  </span>
                  <span className="text-sm font-mono font-semibold tabular-nums text-[#111318] dark:text-[#F0F2F8]">
                    {usageStats.totalMessages}
                  </span>
                </div>

                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                    <Calendar className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                    <span>Дата регистрации</span>
                  </span>
                  <span className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] text-end">
                    {formattedRegisteredAt}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onOpenPlans}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors text-start"
                >
                  <span className="flex items-center gap-2.5 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                    <Crown className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                    <span>Текущий тариф</span>
                  </span>
                  <span
                    style={{
                      backgroundColor: 'var(--m3-accent-container)',
                      color: 'var(--m3-on-accent-container)',
                    }}
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                  >
                    {activePlan.name}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onOpenStore}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors text-start"
                >
                  <span className="flex items-center gap-2.5 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                    <Coins className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                    <span>Баланс жетонов</span>
                  </span>
                  <motion.span
                    key={tokenBalance}
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                    className="text-sm font-mono font-semibold tabular-nums text-[#111318] dark:text-[#F0F2F8]"
                  >
                    {tokenBalance} ж.
                  </motion.span>
                </button>

                <div
                  onClick={onOpenPromocodes}
                  role={onOpenPromocodes ? 'button' : undefined}
                  tabIndex={onOpenPromocodes ? 0 : undefined}
                  onKeyDown={
                    onOpenPromocodes
                      ? (ev) => {
                          if (ev.key === 'Enter' || ev.key === ' ') {
                            ev.preventDefault();
                            onOpenPromocodes();
                          }
                        }
                      : undefined
                  }
                  className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 ${
                    onOpenPromocodes
                      ? 'cursor-pointer hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors'
                      : ''
                  }`}
                >
                  <span className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                    Социальный кредит
                  </span>
                  <SocialCreditCounterBadge
                    score={socialCreditScore}
                    compact
                    showLegendBadge
                  />
                </div>
              </div>

              {/* Profile Privacy Toggle */}
              <div className="rounded-2xl bg-[#F5F7FC] dark:bg-[#232632] px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <Lock
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: 'var(--m3-accent-ink)' }}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                      Приватность профиля
                    </div>
                    <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-snug mt-0.5">
                      Скрывает имя в шапке профиля и не передаёт «О себе» и интересы в запросы к ИИ
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={privateDraft}
                  aria-label="Приватность профиля"
                  onClick={() => setPrivateDraft((v) => !v)}
                  className="relative min-h-[44px] min-w-[48px] flex items-center justify-center shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
                >
                  <span
                    dir="ltr"
                    style={privateDraft ? { backgroundColor: 'var(--m3-accent)' } : undefined}
                    className={`relative w-12 h-7 rounded-full flex items-center transition-colors duration-200 ${
                      privateDraft ? '' : 'bg-[#D3D8E4] dark:bg-[#353947]'
                    }`}
                  >
                    <span
                      style={
                        privateDraft ? { backgroundColor: 'var(--m3-on-accent)' } : undefined
                      }
                      className={`block w-5 h-5 rounded-full shadow transition-transform duration-200 ${
                        privateDraft
                          ? 'translate-x-6'
                          : 'translate-x-1 bg-white dark:bg-[#121318]'
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>
          </motion.section>
        </div>
      </form>

      <RegionCurrencyModal
        isOpen={isRegionModalOpen}
        onClose={() => setIsRegionModalOpen(false)}
        selectedRegionId={regionId}
        onSelectRegion={onSelectRegion}
      />

      {/* Secret Easter Egg Fullscreen Overlay */}
      <AnimatePresence>
        {activeEasterEgg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            style={{ backgroundColor: '#121419' }}
            className="fixed inset-0 z-[95] flex flex-col items-center justify-center px-5 py-8 text-center overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Секретный экран"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
              className="max-w-xl w-full space-y-6 my-auto"
            >
              {activeEasterEgg.imageSrc && (
                <div className="flex justify-center">
                  <img
                    src={activeEasterEgg.imageSrc}
                    alt={activeEasterEgg.text}
                    referrerPolicy="no-referrer"
                    className="max-h-[52vh] w-auto max-w-full rounded-[28px] object-contain shadow-[0_24px_60px_rgba(0,0,0,0.65)] border border-white/15 bg-black/30"
                  />
                </div>
              )}

              <p
                className={`font-display font-bold leading-snug tracking-tight text-[#F4F6FA] ${
                  activeEasterEgg.imageSrc
                    ? 'text-2xl sm:text-3xl md:text-4xl'
                    : 'text-2xl sm:text-3xl md:text-4xl font-semibold'
                }`}
              >
                {activeEasterEgg.text}
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveEasterEgg(null);
                    setNameDraft(profile.displayName || activeGoogleProfile?.name || '');
                  }}
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="min-h-[48px] px-7 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg active:scale-[0.97] m3-transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Вернуться в профиль</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
