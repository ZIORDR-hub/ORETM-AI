import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Award,
  BookOpen,
  Calendar,
  Camera,
  Check,
  Code2,
  Crown,
  EyeOff,
  Flame,
  Gamepad2,
  Gift,
  Globe,
  Languages,
  Layers,
  Lock,
  MessageSquare,
  Music,
  Package,
  Palette,
  Save,
  Shield,
  Snowflake,
  Sparkles,
  Trash2,
  TreePine,
  User,
  UserCheck,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  getPolishedUiI18n,
  UI_LANGUAGE_CHIPS,
} from '../i18n/featureTranslations';
import type {
  AnimatedBgId,
  AnimatedBgScope,
  JarTierId,
  ProfileInterestId,
  ResponseLanguage,
  ShellStyleOption,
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
  CLAUDE_TRIO_LOGO,
  DEEPSEEK_TRIO_LOGO,
  ONESHOT_NIKO_STICKER_IMAGE,
  ORETM_TRIO_LOGO,
  SPECII_EASTER_EGG_IMAGE,
} from '../utils/socialCredit';
import { isTriLobotryasaTrigger } from '../utils/brandedReactions';
import {
  formatMinuteCountdown,
  type FortuneSegment,
  type FortuneWheelState,
} from '../utils/fortuneWheel';
import {
  ALL_CHEST_TIERS,
  AVATAR_FRAMES,
  getAvatarFrameMeta,
  type AvatarFrameId,
  type ChestTierId,
  type WinterEventPassState,
} from '../utils/winterEventPass';
import {
  SEASON1_MAX_LEVEL,
  SEASON1_SUBTITLE,
  SEASON1_TITLE,
  getSeason1ActionCount,
  getSeason1Progress,
  type Season1PassState,
} from '../utils/season1Pass';
import { FortuneWheelCard } from './FortuneWheelCard';
import { RegionCurrencyModal } from './RegionCurrencyPicker';
import { SocialCreditCounterBadge } from './SocialCreditBadge';
import { TriLobotryasaModal } from './TriLobotryasaModal';
import {
  Casino777Icon,
  ChestBrandIcon,
  CloverLuckIcon,
  CrownBrandIcon,
  FrameBrandIcon,
  GlassJarBrandIcon,
  IronCrateBrandIcon,
  MaterialFeatureIcon,
  OretmikBrandIcon,
  PresetAvatarArtwork,
  Season1PassIcon,
  StoreBrandIcon,
  TitleBrandIcon,
  TokenBrandIcon,
  VipBrandIcon,
} from './BrandIcons';
import {
  STORE_CHEST_OFFERS,
  STORE_NICKNAME_COLORS,
  STORE_ORNAMENTS,
  STORE_PROFILE_THEMES,
  getNicknameRenderProps,
  getStoreOrnamentMeta,
  getStoreProfileTheme,
} from '../utils/storeCatalog';
import {
  GLASS_JARS,
  LUCK_MAX,
  LUCK_MIN,
  SOCIAL_CREDIT_LUCK_EXCHANGE,
  clampLuck,
  formatLuck,
  getLuckStatusMeta,
  type LootInventoryState,
} from '../utils/luckAndJars';
import {
  type SocialCreditTrackMilestone,
  type SocialCreditTrackState,
} from '../utils/socialCreditTrack';
import { SocialCreditTrackCard } from './SocialCreditTrackCard';
import { Dec31TeaserCard } from './Dec31TeaserCard';
import { AnimatedBackdrop, ANIMATED_BACKGROUNDS } from './AnimatedBackdrop';
import { RarityBadge } from './RarityBadge';
import {
  COSMETIC_RARITY_META,
  COSMETIC_RARITY_ORDER,
  getAnimatedBgRarity,
  getCosmeticRarityScore,
  getFrameRarity,
  getNicknameColorRarity,
  getOrnamentRarity,
  getProfileThemeRarity,
  getTitleRarity,
  type CosmeticRarityId,
} from '../utils/cosmeticRarity';

export interface PresetAvatarMeta {
  id: string;
  label: string;
}

export const PRESET_AVATARS: PresetAvatarMeta[] = [
  { id: 'cyber-cat', label: 'Кибер-кот' },
  { id: 'samurai', label: 'Самурай' },
  { id: 'astronaut', label: 'Астронавт' },
  { id: 'turkish-tea', label: 'Чай' },
  { id: 'chinese-dragon', label: 'Дракон' },
  { id: 'neon-fox', label: 'Неон-лис' },
  { id: 'minimal-robot', label: 'ORETM Бот' },
  { id: 'cosmic-whale', label: 'Космо-кит' },
  { id: 'retro-arcade', label: 'Аркада' },
  { id: 'alchemist-owl', label: 'Сова-маг' },
  { id: 'jade-panda', label: 'Панда' },
  { id: 'pixel-knight', label: 'Рыцарь' },
  { id: 'alpine-summit', label: 'Альпы' },
  { id: 'aegean-temple', label: 'Олимп' },
  { id: 'lotus-zen', label: 'Лотос' },
  { id: 'prism-synth', label: 'Призма' },
];

const LEGACY_AVATAR_PRESET_SET = new Set([
  'aurora',
  'cosmos',
  'mint',
  'flame',
  'berry',
  'cyber',
]);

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
  frameId?: AvatarFrameId | null;
  ornamentId?: string | null;
  showCrown?: boolean;
  crownSizeClass?: string;
  sizeClass?: string;
  iconSizeClass?: string;
}

export function UserAvatarDisplay({
  name,
  avatarUrl,
  presetAvatarId,
  frameId,
  ornamentId,
  showCrown = false,
  crownSizeClass = 'w-6 h-6 -top-3',
  sizeClass = 'w-12 h-12 text-base',
}: UserAvatarDisplayProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const frame = getAvatarFrameMeta(frameId);
  const hasPreset =
    Boolean(presetAvatarId) &&
    (PRESET_AVATARS.some((p) => p.id === presetAvatarId) ||
      LEGACY_AVATAR_PRESET_SET.has(presetAvatarId!));
  const initial = (name || 'O').trim().charAt(0).toUpperCase();

  let innerNode: React.ReactNode;
  if (avatarUrl && !imgFailed) {
    innerNode = (
      <img
        src={avatarUrl}
        alt={name || 'Аватар профиля'}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover border border-black/10 dark:border-white/15 shrink-0`}
      />
    );
  } else if (hasPreset && presetAvatarId) {
    innerNode = (
      <span
        className={`${sizeClass} rounded-full overflow-hidden flex items-center justify-center shrink-0 shadow-xs`}
      >
        <PresetAvatarArtwork id={presetAvatarId} className="w-full h-full" />
      </span>
    );
  } else {
    innerNode = (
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

  const avatarContent = frame ? (
    <span
      title={`Рамка: ${frame.name}`}
      style={{
        background: frame.ringGradient,
        boxShadow: `0 0 14px ${frame.glowColor}`,
      }}
      className="inline-flex rounded-full p-[2.5px] shrink-0"
    >
      <span className="inline-flex rounded-full bg-white dark:bg-[#161820] p-[1px]">
        {innerNode}
      </span>
    </span>
  ) : (
    innerNode
  );

  const hasVisualOrnament =
    ornamentId === 'angel-halo' ||
    ornamentId === 'cat-ears' ||
    ornamentId === 'cool-glasses' ||
    ornamentId === 'chinese-lantern' ||
    ornamentId === 'jade-dragon' ||
    ornamentId === 'turkish-fez' ||
    ornamentId === 'nazar-amulet' ||
    ornamentId === 'golden-berkut' ||
    ornamentId === 'master-dombra' ||
    ornamentId === 'spanish-fan' ||
    ornamentId === 'flamenco-rose' ||
    ornamentId === 'venetian-mask' ||
    ornamentId === 'roman-laurel' ||
    ornamentId === 'hussar-wing' ||
    ornamentId === 'amber-crest' ||
    ornamentId === 'bauhaus-gear' ||
    ornamentId === 'alpine-edelweiss' ||
    ornamentId === 'olympus-wreath' ||
    ornamentId === 'marble-amphora' ||
    ornamentId === 'titanium-visor' ||
    ornamentId === 'cyber-headset' ||
    ornamentId === 'lotus-crown' ||
    ornamentId === 'portuguese-compass' ||
    ornamentId === 'azulejo-crest' ||
    ornamentId === 'carpathian-shield' ||
    ornamentId === 'dracula-ruby' ||
    ornamentId === 'soyombo-sun' ||
    ornamentId === 'steppe-horsemen' ||
    ornamentId === 'samarkand-dome' ||
    ornamentId === 'golden-piala' ||
    ornamentId === 'sakura-branch' ||
    ornamentId === 'origami-crane' ||
    ornamentId === 'hibiscus-bloom' ||
    ornamentId === 'bintang-emblem' ||
    ornamentId === 'garuda-crest' ||
    ornamentId === 'bali-lotus' ||
    ornamentId === 'panama-stars' ||
    ornamentId === 'canal-compass' ||
    ornamentId === 'pixel-8bit-crown' ||
    ornamentId === 'gemini-prism-pin' ||
    ornamentId === 'pixel-aviators' ||
    ornamentId === 'studio-pro-phones' ||
    ornamentId === 'royal-sapphire-crown' ||
    ornamentId === 'neon-glitch-halo' ||
    ornamentId === 'cosmos-orbit-ring' ||
    ornamentId === 'earth-explorer-pin' ||
    ornamentId === 'diamond-star-crest' ||
    ornamentId === 'cyber-visor-pro' ||
    ornamentId === 'gemini-crown-orb' ||
    ornamentId === 'golden-aura-ring' ||
    ornamentId === 'pixel-shades-retro' ||
    ornamentId === 'emerald-clover-pin' ||
    ornamentId === 'neon-cat-headphones' ||
    ornamentId === 'hologram-halo-pro' ||
    ornamentId === 'toxic-flame-crest';

  if (!showCrown && !hasVisualOrnament) {
    return <>{avatarContent}</>;
  }

  return (
    <span className="relative inline-flex items-center justify-center shrink-0 overflow-visible">
      {ornamentId === 'angel-halo' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 rounded-full border-[2.5px] border-amber-300 shadow-[0_0_10px_rgba(253,224,71,0.85)] ${
            showCrown ? '-top-5 w-8 h-2.5 opacity-90' : '-top-2.5 w-[72%] h-2.5'
          }`}
        />
      )}
      {ornamentId === 'lotus-crown' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 ${
            showCrown ? '-top-5 scale-90' : '-top-3'
          }`}
        >
          <svg viewBox="0 0 28 18" className="w-6 h-4 drop-shadow-sm">
            <path d="M14 2C16 6 16 10 14 14C12 10 12 6 14 2Z" fill="#F472B6" stroke="#FBCFE8" strokeWidth="1" />
            <path d="M7 7C11 7 13 10 14 14C9 14 6 11 7 7Z" fill="#EC4899" stroke="#FBCFE8" strokeWidth="1" />
            <path d="M21 7C17 7 15 10 14 14C19 14 22 11 21 7Z" fill="#EC4899" stroke="#FBCFE8" strokeWidth="1" />
          </svg>
        </span>
      )}
      {ornamentId === 'cyber-headset' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 inset-x-0 z-20 flex justify-between items-center"
        >
          <span className="w-2 h-4 rounded-full bg-indigo-500 border border-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.75)] -ml-0.5" />
          <span className="w-2 h-4 rounded-full bg-indigo-500 border border-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.75)] -mr-0.5" />
        </span>
      )}
      {ornamentId === 'cat-ears' && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 left-0.5 z-20 w-3 h-3 rotate-[-18deg] rounded-tl-[2px] bg-gradient-to-br from-pink-400 to-rose-500 border border-white/70 shadow-xs"
            style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 right-0.5 z-20 w-3 h-3 rotate-[18deg] rounded-tr-[2px] bg-gradient-to-br from-pink-400 to-rose-500 border border-white/70 shadow-xs"
            style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }}
          />
        </>
      )}
      {ornamentId === 'turkish-fez' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 ${
            showCrown ? '-top-5 scale-90' : '-top-3'
          }`}
        >
          <svg viewBox="0 0 28 18" className="w-6 h-4 drop-shadow-sm">
            <path d="M5 15 L8 3 L20 3 L23 15 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.2" />
            <ellipse cx="14" cy="3" rx="6" ry="2" fill="#B91C1C" />
            <path d="M14 3 Q21 5 21 12" stroke="#1E293B" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <circle cx="21" cy="12" r="1.5" fill="#FBBF24" />
          </svg>
        </span>
      )}
      {showCrown && (
        <CrownBrandIcon
          alt="Корона профиля"
          className={`absolute left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none drop-shadow-[0_3px_8px_rgba(245,158,11,0.45)] ${crownSizeClass}`}
        />
      )}
      {avatarContent}
      {ornamentId === 'titanium-visor' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-[#1E1B4B] border border-cyan-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <rect x="3" y="7" width="14" height="6" rx="3" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.4" />
            <line x1="6" y1="10" x2="14" y2="10" stroke="#67E8F9" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
      )}
      {ornamentId === 'cool-glasses' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -left-1 z-20 p-1 rounded-full bg-slate-900/90 border border-sky-400/60 text-sky-300 shadow-sm flex items-center justify-center"
        >
          <Zap className="w-3 h-3" />
        </span>
      )}
      {ornamentId === 'chinese-lantern' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-red-950/90 border border-amber-400/80 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <rect x="7" y="2" width="6" height="2" rx="1" fill="#FBBF24" />
            <ellipse cx="10" cy="10" rx="5.5" ry="5.2" fill="#EF4444" stroke="#FBBF24" strokeWidth="1.2" />
            <rect x="7.5" y="15" width="5" height="2" rx="1" fill="#FBBF24" />
          </svg>
        </span>
      )}
      {ornamentId === 'jade-dragon' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-emerald-950/90 border border-emerald-400/80 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M4 13 C4 7 9 4 15 6 C12 8 11 10 14 13 C11 15 7 15 4 13 Z" fill="#34D399" stroke="#FDE047" strokeWidth="1.1" />
          </svg>
        </span>
      )}
      {ornamentId === 'nazar-amulet' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-slate-900 border border-sky-400/80 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <circle cx="10" cy="10" r="8" fill="#1D4ED8" />
            <circle cx="10" cy="10" r="5" fill="#F8FAFC" />
            <circle cx="10" cy="10" r="3" fill="#0EA5E9" />
            <circle cx="10" cy="10" r="1.4" fill="#0F172A" />
          </svg>
        </span>
      )}
      {ornamentId === 'golden-berkut' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-sky-950 border border-amber-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M2 8 Q7 4 10 10 Q13 4 18 8 L14 13 L10 11 L6 13 Z" fill="#FBBF24" />
          </svg>
        </span>
      )}
      {ornamentId === 'master-dombra' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-amber-950 border border-amber-400/80 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <ellipse cx="7.5" cy="12.5" rx="4" ry="4.5" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1" />
            <path d="M10.5 9.5 L16.5 3.5" stroke="#FEF3C7" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      )}
      {ornamentId === 'spanish-fan' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-red-950 border border-amber-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M10 15 L3 8 A9 9 0 0 1 17 8 Z" fill="#EF4444" stroke="#FACC15" strokeWidth="1.2" />
            <path d="M10 15 L7 6 M10 15 L10 5 M10 15 L13 6" stroke="#FEF08A" strokeWidth="0.9" />
          </svg>
        </span>
      )}
      {ornamentId === 'flamenco-rose' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-rose-950 border border-rose-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <circle cx="10" cy="9" r="5" fill="#E11D48" stroke="#FDA4AF" strokeWidth="1" />
            <path d="M8 9 C8 7 12 7 12 9 C12 11 8 11 8 9 Z" fill="#881337" />
            <path d="M10 14 V17" stroke="#22C55E" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      )}
      {ornamentId === 'venetian-mask' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-emerald-950 border border-amber-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M3 8 C6 6 14 6 17 8 L16 13 C13 14 11 12 10 11 C9 12 7 14 4 13 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="0.9" />
            <circle cx="7" cy="9.8" r="1.3" fill="#0F172A" />
            <circle cx="13" cy="9.8" r="1.3" fill="#0F172A" />
          </svg>
        </span>
      )}
      {(ornamentId === 'roman-laurel' || ornamentId === 'olympus-wreath') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-sky-950 border border-amber-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M6 15 C3 11 4 6 8 4 M14 15 C17 11 16 6 12 4" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </span>
      )}
      {ornamentId === 'hussar-wing' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-rose-950 border border-white/80 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M4 15 Q7 5 16 4 Q14 11 7 16 Z" fill="#F8FAFC" stroke="#EF4444" strokeWidth="1.2" />
          </svg>
        </span>
      )}
      {ornamentId === 'amber-crest' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-amber-950 border border-amber-300/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <polygon points="10,3 16,10 10,17 4,10" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.2" />
          </svg>
        </span>
      )}
      {ornamentId === 'bauhaus-gear' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-slate-900 border border-amber-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <circle cx="10" cy="10" r="4.5" fill="none" stroke="#FACC15" strokeWidth="2.4" strokeDasharray="2.5 1.8" />
            <circle cx="10" cy="10" r="2" fill="#EF4444" />
          </svg>
        </span>
      )}
      {ornamentId === 'alpine-edelweiss' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-sky-950 border border-sky-300/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M10 3 L12 8 L17 10 L12 12 L10 17 L8 12 L3 10 L8 8 Z" fill="#F8FAFC" />
            <circle cx="10" cy="10" r="2" fill="#FACC15" />
          </svg>
        </span>
      )}
      {ornamentId === 'marble-amphora' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-sky-950 border border-sky-300/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M8 4 H12 L11 6 C14 7 14 13 11 16 H9 C6 13 6 7 9 6 Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1" />
          </svg>
        </span>
      )}
      {ornamentId === 'pixel-8bit-crown' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 ${
            showCrown ? '-top-5 scale-90' : '-top-3.5'
          }`}
        >
          <svg viewBox="0 0 16 10" className="w-6 h-4 drop-shadow-sm" shapeRendering="crispEdges">
            <rect x="1" y="2" width="2" height="6" fill="#FACC15" />
            <rect x="7" y="0" width="2" height="8" fill="#FACC15" />
            <rect x="13" y="2" width="2" height="6" fill="#FACC15" />
            <rect x="3" y="5" width="10" height="3" fill="#EAB308" />
            <rect x="1" y="8" width="14" height="2" fill="#CA8A04" />
            <rect x="7" y="4" width="2" height="2" fill="#38BDF8" />
          </svg>
        </span>
      )}
      {(ornamentId === 'portuguese-compass' || ornamentId === 'canal-compass') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-emerald-950 border border-amber-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <circle cx="10" cy="10" r="6.5" fill="none" stroke="#FACC15" strokeWidth="1.5" />
            <polygon points="10,4 12,10 10,16 8,10" fill="#38BDF8" />
          </svg>
        </span>
      )}
      {(ornamentId === 'azulejo-crest' || ornamentId === 'samarkand-dome') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-sky-950 border border-cyan-300/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <polygon points="10,2 17,10 10,18 3,10" fill="#22D3EE" stroke="#E0F2FE" strokeWidth="1.2" />
            <circle cx="10" cy="10" r="2.2" fill="#0F172A" />
          </svg>
        </span>
      )}
      {(ornamentId === 'carpathian-shield' || ornamentId === 'dracula-ruby') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-indigo-950 border border-rose-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M5 4 H15 V10 C15 14 10 17 10 17 C10 17 5 14 5 10 Z" fill="#E11D48" stroke="#FACC15" strokeWidth="1.2" />
          </svg>
        </span>
      )}
      {(ornamentId === 'soyombo-sun' || ornamentId === 'bintang-emblem' || ornamentId === 'panama-stars') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-blue-950 border border-amber-300/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <polygon points="10,2 12.2,7.5 18,8 13.5,11.8 15,17.5 10,14.2 5,17.5 6.5,11.8 2,8 7.8,7.5" fill="#FACC15" />
          </svg>
        </span>
      )}
      {(ornamentId === 'steppe-horsemen' || ornamentId === 'garuda-crest') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-amber-950 border border-amber-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M3 10 Q7 4 10 9 Q13 4 17 10 L13 15 L10 12 L7 15 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1" />
          </svg>
        </span>
      )}
      {ornamentId === 'golden-piala' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-teal-950 border border-amber-300/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M4 7 H16 A6 6 0 0 1 4 7 Z" fill="#FDE047" stroke="#14B8A6" strokeWidth="1" />
            <rect x="7" y="13" width="6" height="2.5" rx="1" fill="#FACC15" />
          </svg>
        </span>
      )}
      {(ornamentId === 'sakura-branch' || ornamentId === 'origami-crane' || ornamentId === 'hibiscus-bloom' || ornamentId === 'bali-lotus') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-rose-950 border border-pink-300/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <circle cx="10" cy="6" r="3" fill="#F472B6" />
            <circle cx="6.5" cy="10.5" r="3" fill="#FB7185" />
            <circle cx="13.5" cy="10.5" r="3" fill="#FB7185" />
            <circle cx="10" cy="13.5" r="3" fill="#F43F5E" />
            <circle cx="10" cy="10" r="2" fill="#FEF08A" />
          </svg>
        </span>
      )}
      {ornamentId === 'royal-sapphire-crown' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 ${
            showCrown ? '-top-5 scale-90' : '-top-3.5'
          }`}
        >
          <svg viewBox="0 0 28 16" className="w-6 h-4 drop-shadow-sm">
            <path d="M3 13 L5 4 L10 9 L14 2 L18 9 L23 4 L25 13 Z" fill="#FACC15" stroke="#1D4ED8" strokeWidth="1.2" strokeLinejoin="round" />
            <circle cx="14" cy="9.5" r="2" fill="#38BDF8" />
          </svg>
        </span>
      )}
      {ornamentId === 'neon-glitch-halo' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 rounded-full border-[2.5px] border-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.85),0_0_6px_rgba(236,72,153,0.75)] ${
            showCrown ? '-top-5 w-8 h-2.5 opacity-95' : '-top-2.5 w-[74%] h-2.5'
          }`}
        />
      )}
      {ornamentId === 'gemini-prism-pin' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-[#131726] border border-blue-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <defs>
              <linearGradient id="gemSparkOrnGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4285F4" />
                <stop offset="55%" stopColor="#9B72CB" />
                <stop offset="100%" stopColor="#D96570" />
              </linearGradient>
            </defs>
            <path d="M10 2 Q10.8 9.2 18 10 Q10.8 10.8 10 18 Q9.2 10.8 2 10 Q9.2 9.2 10 2 Z" fill="url(#gemSparkOrnGrad)" />
          </svg>
        </span>
      )}
      {ornamentId === 'pixel-aviators' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-slate-950 border border-cyan-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M2 7 H9 L8 13 C6.5 14 4 13.5 2.5 11.5 Z" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="1" />
            <path d="M18 7 H11 L12 13 C13.5 14 16 13.5 17.5 11.5 Z" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="1" />
            <line x1="9" y1="7.5" x2="11" y2="7.5" stroke="#E0F2FE" strokeWidth="1.2" />
          </svg>
        </span>
      )}
      {ornamentId === 'studio-pro-phones' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-indigo-950 border border-amber-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M4 11 A6 6 0 0 1 16 11" fill="none" stroke="#FACC15" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="2.5" y="10.5" width="3" height="5" rx="1.2" fill="#38BDF8" />
            <rect x="14.5" y="10.5" width="3" height="5" rx="1.2" fill="#38BDF8" />
          </svg>
        </span>
      )}
      {ornamentId === 'cosmos-orbit-ring' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-[#13102B] border border-purple-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <circle cx="10" cy="10" r="4" fill="#A855F7" />
            <ellipse cx="10" cy="10" rx="8" ry="2.6" transform="rotate(-24 10 10)" fill="none" stroke="#38BDF8" strokeWidth="1.3" />
          </svg>
        </span>
      )}
      {ornamentId === 'earth-explorer-pin' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-sky-950 border border-emerald-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <circle cx="10" cy="10" r="6.5" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1" />
            <path d="M6 8 C8 6 11 7 11 10 C9 12 7 13 6 11 Z" fill="#10B981" />
            <path d="M12 6 C14 7 15 10 13.5 13 C12 12 11.5 9 12 6 Z" fill="#34D399" />
          </svg>
        </span>
      )}
      {ornamentId === 'diamond-star-crest' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-slate-950 border border-sky-300/90 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <polygon points="10,2 16.5,8 10,18 3.5,8" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1" />
            <polyline points="3.5,8 16.5,8" stroke="#BAE6FD" strokeWidth="0.9" fill="none" />
          </svg>
        </span>
      )}
      {ornamentId === 'cyber-visor-pro' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[26%] left-1/2 -translate-x-1/2 z-30 w-[86%]"
        >
          <svg viewBox="0 0 36 12" className="w-full h-3 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]">
            <rect x="2" y="2" width="32" height="8" rx="4" fill="#0F172A" fillOpacity="0.88" stroke="#22D3EE" strokeWidth="1.4" />
            <line x1="6" y1="6" x2="30" y2="6" stroke="#67E8F9" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      )}
      {ornamentId === 'gemini-crown-orb' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 ${
            showCrown ? '-top-5 scale-90' : '-top-3.5'
          }`}
        >
          <svg viewBox="0 0 28 18" className="w-6 h-4 drop-shadow-[0_0_8px_rgba(66,133,244,0.8)]">
            <path d="M3 15 L6 6 L11 10 L14 3 L17 10 L22 6 L25 15 Z" fill="#4285F4" stroke="#FDE047" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M14 1 Q14.6 5.4 19 6 Q14.6 6.6 14 11 Q13.4 6.6 9 6 Q13.4 5.4 14 1 Z" fill="#FDE047" />
          </svg>
        </span>
      )}
      {ornamentId === 'golden-aura-ring' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 z-10 rounded-full border-2 border-amber-300/85 shadow-[0_0_14px_rgba(245,158,11,0.75)] animate-pulse"
        />
      )}
      {ornamentId === 'pixel-shades-retro' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-slate-950 border border-sky-400/85 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5" shapeRendering="crispEdges">
            <rect x="2" y="7" width="7" height="5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
            <rect x="11" y="7" width="7" height="5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.2" />
            <rect x="9" y="8" width="2" height="2" fill="#E0F2FE" />
            <rect x="3" y="8" width="2" height="1.5" fill="#BAE6FD" />
            <rect x="12" y="8" width="2" height="1.5" fill="#BAE6FD" />
          </svg>
        </span>
      )}
      {ornamentId === 'emerald-clover-pin' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-emerald-950 border border-emerald-300/90 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <circle cx="8" cy="7.5" r="3" fill="#34D399" />
            <circle cx="12.5" cy="7.5" r="3" fill="#10B981" />
            <circle cx="8" cy="11.8" r="3" fill="#10B981" />
            <circle cx="12.5" cy="11.8" r="3" fill="#34D399" />
            <path d="M10 13 L10 17" stroke="#A7F3D0" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </span>
      )}
      {ornamentId === 'neon-cat-headphones' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1.5 inset-x-0 z-20 flex justify-between items-start"
        >
          <span className="w-2.5 h-4 rounded-full bg-fuchsia-600 border border-cyan-300 shadow-[0_0_8px_rgba(236,72,153,0.85)] -ml-0.5" />
          <span className="w-2.5 h-4 rounded-full bg-fuchsia-600 border border-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.85)] -mr-0.5" />
        </span>
      )}
      {ornamentId === 'hologram-halo-pro' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 rounded-full border-2 border-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.85),inset_0_0_6px_rgba(168,85,247,0.7)] ${
            showCrown ? '-top-5 w-8 h-2.5' : '-top-3 w-[76%] h-2.5'
          }`}
        />
      )}
      {ornamentId === 'toxic-flame-crest' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 -right-1 z-20 w-5 h-5 rounded-full bg-rose-950 border border-orange-400/90 shadow-sm flex items-center justify-center"
        >
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5">
            <path d="M10 2 C13 6 15 9 14 13 C13 16 7 17 6 13 C5 10 8 7 8 5 C9 7 10 8 10 2 Z" fill="#F97316" stroke="#FDE047" strokeWidth="0.9" />
          </svg>
        </span>
      )}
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

type ProfileSectionTab = 'overview' | 'wardrobe' | 'events' | 'inventory';

interface ProfileViewProps {
  profile: UserExtendedProfile;
  activeGoogleProfile: UserProfile | null;
  regionId: string;
  language?: ResponseLanguage;
  onChangeLanguage?: (lang: ResponseLanguage) => void;
  usageStats: UsageStats;
  subscriptionTier: SubscriptionTierId;
  tokenBalance: number;
  oretmikBalance?: number;
  socialCreditScore?: number;
  unlockedOneShotSticker?: boolean;
  unlockedFourthLobotryasBadge?: boolean;
  fortuneWheelState?: FortuneWheelState;
  winterEventState?: WinterEventPassState;
  activeAvatarFrameId?: AvatarFrameId | null;
  isVipActive?: boolean;
  isCrownUnlocked?: boolean;
  ownedItemIds?: string[];
  onToggleCrown?: () => void;
  onEquipProfileTheme?: (themeId: string | null) => void;
  onEquipOrnament?: (ornamentId: string | null) => void;
  onEquipNicknameColor?: (colorId: string | null) => void;
  season1PassState?: Season1PassState;
  onOpenSeason1Pass?: () => void;
  onOpenDepnutCasino?: () => void;
  onTriggerBrokenSystem?: () => void;
  onOpenIronCrateTeaser?: () => void;
  onEquipAvatarFrame?: (frameId: AvatarFrameId | null) => void;
  onCompleteFortuneSpin?: (segment: FortuneSegment, usedFreeSpin: boolean) => void;
  onSelectFortuneTitle?: (title: string | null) => void;
  onFortuneInsufficientTokens?: () => void;
  onSaveProfile: (next: UserExtendedProfile) => void;
  onSelectRegion: (regionId: string) => void;
  onOpenGoogleAuth: () => void;
  onOpenPlans: () => void;
  onOpenStore: () => void;
  onOpenStoreOretmiki?: () => void;
  onOpenStoreStyle?: () => void;
  onOpenStoreChests?: () => void;
  lootInventory?: LootInventoryState;
  onOpenStoredChest?: (tier: ChestTierId) => void;
  onOpenStoredJar?: (tier: JarTierId) => void;
  onExchangeSocialCreditForLuck?: (optionId: string) => void;
  socialCreditTrackState?: SocialCreditTrackState;
  onClaimSocialCreditMilestone?: (milestone: SocialCreditTrackMilestone) => void;
  onOpenFreibergRpg?: () => void;
  onOpenPromocodes?: () => void;
  animatedBgId?: AnimatedBgId;
  animatedBgScope?: AnimatedBgScope;
  shellStyle?: ShellStyleOption;
  isNewYearThemeActive?: boolean;
  onToggleShellStyle?: (shell: ShellStyleOption) => void;
  onChangeAnimatedBg?: (id: AnimatedBgId, scope?: AnimatedBgScope) => void;
  onToggleNewYearTheme?: () => void;
  onBackToChat: () => void;
}

export function ProfileView({
  profile,
  activeGoogleProfile,
  regionId,
  language = 'ru',
  onChangeLanguage,
  usageStats,
  subscriptionTier,
  tokenBalance,
  oretmikBalance = 0,
  socialCreditScore = 100,
  unlockedOneShotSticker = false,
  unlockedFourthLobotryasBadge = false,
  fortuneWheelState,
  winterEventState,
  activeAvatarFrameId,
  isVipActive = false,
  isCrownUnlocked = false,
  ownedItemIds = [],
  onToggleCrown,
  onEquipProfileTheme,
  onEquipOrnament,
  onEquipNicknameColor,
  season1PassState,
  onOpenSeason1Pass,
  onOpenDepnutCasino,
  onTriggerBrokenSystem,
  onOpenIronCrateTeaser,
  onEquipAvatarFrame,
  onCompleteFortuneSpin,
  onSelectFortuneTitle,
  onFortuneInsufficientTokens,
  onSaveProfile,
  onSelectRegion,
  onOpenGoogleAuth,
  onOpenPlans,
  onOpenStore,
  onOpenStoreOretmiki,
  onOpenStoreStyle,
  onOpenStoreChests,
  lootInventory,
  onOpenStoredChest,
  onOpenStoredJar,
  onExchangeSocialCreditForLuck,
  socialCreditTrackState,
  onClaimSocialCreditMilestone,
  onOpenFreibergRpg,
  onOpenPromocodes,
  animatedBgId = 'aurora-live',
  animatedBgScope = 'off',
  shellStyle = 'material-you',
  isNewYearThemeActive = false,
  onToggleShellStyle,
  onChangeAnimatedBg,
  onToggleNewYearTheme,
  onBackToChat,
}: ProfileViewProps) {
  const uiTexts = getPolishedUiI18n(language);
  const [activeTab, setActiveTab] = useState<ProfileSectionTab>('overview');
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
  const [triLobotryasaOpen, setTriLobotryasaOpen] = useState(false);
  const [secretCommandDraft, setSecretCommandDraft] = useState('');
  const [wardrobeRarityFilter, setWardrobeRarityFilter] = useState<
    'all' | CosmeticRarityId
  >('all');
  const [wardrobeSortByRarity, setWardrobeSortByRarity] = useState(true);
  const [nowTs, setNowTs] = useState(() => Date.now());

  const fileInputRef = useRef<HTMLInputElement>(null);
  const brokenCooldownRef = useRef<number>(0);

  const tryTriggerBrokenEasterEgg = (
    rawValue: string,
    sourceField: 'name' | 'bio' | 'secret'
  ): boolean => {
    if (rawValue.trim().toLowerCase() !== '/broken') return false;
    const now = Date.now();
    if (now - brokenCooldownRef.current < 2000) return true;
    brokenCooldownRef.current = now;

    if (sourceField === 'name') {
      setNameDraft(profile.displayName || activeGoogleProfile?.name || '');
    } else if (sourceField === 'bio') {
      setBioDraft(profile.bio || '');
    } else {
      setSecretCommandDraft('');
    }

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onTriggerBrokenSystem?.();
    return true;
  };

  useEffect(() => {
    const id = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!activeEasterEgg && !triLobotryasaOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveEasterEgg(null);
        setTriLobotryasaOpen(false);
        setNameDraft(profile.displayName || activeGoogleProfile?.name || '');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeEasterEgg,
    triLobotryasaOpen,
    profile.displayName,
    activeGoogleProfile?.name,
  ]);

  const activeRegion = getRegionCurrencyMeta(regionId);
  const activePlan = getPlanMeta(subscriptionTier);
  const wheelVipUntil = fortuneWheelState?.vipPluginsUntil ?? null;
  const wheelVipRemainingMs =
    wheelVipUntil && wheelVipUntil > nowTs ? wheelVipUntil - nowTs : 0;
  const effectiveFrameId =
    activeAvatarFrameId !== undefined
      ? activeAvatarFrameId
      : winterEventState?.activeFrameId ?? null;
  const effectiveCrownUnlocked = Boolean(
    isCrownUnlocked ||
      isVipActive ||
      winterEventState?.vipPassUnlocked ||
      winterEventState?.crownUnlocked ||
      ownedItemIds.includes('ornament:crown')
  );
  const effectiveCrownEquipped = Boolean(
    effectiveCrownUnlocked && (profile.crownEquipped ?? isVipActive)
  );
  const activeProfileTheme = getStoreProfileTheme(profile.activeProfileThemeId);
  const activeOrnament = getStoreOrnamentMeta(profile.activeOrnamentId);

  // Strict owned cosmetics calculations for Wardrobe (+ 6-tier rarity filter/sort)
  const ownedFrames = useMemo(
    () =>
      AVATAR_FRAMES.filter(
        (frame) =>
          Boolean(winterEventState?.unlockedFrames.includes(frame.id)) ||
          ownedItemIds.includes(`frame:${frame.id}`) ||
          isVipActive
      ),
    [winterEventState?.unlockedFrames, ownedItemIds, isVipActive]
  );

  const visibleWardrobeFrames = useMemo(() => {
    const filtered =
      wardrobeRarityFilter === 'all'
        ? ownedFrames
        : ownedFrames.filter(
            (f) => getFrameRarity(f.id, f.rarity) === wardrobeRarityFilter
          );
    if (!wardrobeSortByRarity) return filtered;
    return [...filtered].sort(
      (a, b) =>
        getCosmeticRarityScore(getFrameRarity(b.id, b.rarity)) -
        getCosmeticRarityScore(getFrameRarity(a.id, a.rarity))
    );
  }, [ownedFrames, wardrobeRarityFilter, wardrobeSortByRarity]);

  const ownedOrnaments = useMemo(
    () =>
      STORE_ORNAMENTS.filter((orn) =>
        orn.isCrown
          ? effectiveCrownUnlocked
          : ownedItemIds.includes(orn.itemId)
      ),
    [effectiveCrownUnlocked, ownedItemIds]
  );

  const visibleWardrobeOrnaments = useMemo(() => {
    const nonCrown = ownedOrnaments.filter((o) => !o.isCrown);
    const filtered =
      wardrobeRarityFilter === 'all'
        ? nonCrown
        : nonCrown.filter(
            (o) => getOrnamentRarity(o.id, o.tokenPrice) === wardrobeRarityFilter
          );
    if (!wardrobeSortByRarity) return filtered;
    return [...filtered].sort(
      (a, b) =>
        getCosmeticRarityScore(getOrnamentRarity(b.id, b.tokenPrice)) -
        getCosmeticRarityScore(getOrnamentRarity(a.id, a.tokenPrice))
    );
  }, [ownedOrnaments, wardrobeRarityFilter, wardrobeSortByRarity]);

  const ownedTitles = useMemo(
    () => fortuneWheelState?.unlockedTitles ?? [],
    [fortuneWheelState?.unlockedTitles]
  );

  const visibleWardrobeTitles = useMemo(() => {
    const filtered =
      wardrobeRarityFilter === 'all'
        ? ownedTitles
        : ownedTitles.filter((t) => getTitleRarity(t) === wardrobeRarityFilter);
    if (!wardrobeSortByRarity) return filtered;
    return [...filtered].sort(
      (a, b) =>
        getCosmeticRarityScore(getTitleRarity(b)) -
        getCosmeticRarityScore(getTitleRarity(a))
    );
  }, [ownedTitles, wardrobeRarityFilter, wardrobeSortByRarity]);

  const ownedProfileThemes = useMemo(
    () => STORE_PROFILE_THEMES.filter((t) => ownedItemIds.includes(t.itemId)),
    [ownedItemIds]
  );

  const visibleWardrobeThemes = useMemo(() => {
    const filtered =
      wardrobeRarityFilter === 'all'
        ? ownedProfileThemes
        : ownedProfileThemes.filter(
            (t) =>
              getProfileThemeRarity(t.id, t.rarity, t.tokenPrice) ===
              wardrobeRarityFilter
          );
    if (!wardrobeSortByRarity) return filtered;
    return [...filtered].sort(
      (a, b) =>
        getCosmeticRarityScore(
          getProfileThemeRarity(b.id, b.rarity, b.tokenPrice)
        ) -
        getCosmeticRarityScore(
          getProfileThemeRarity(a.id, a.rarity, a.tokenPrice)
        )
    );
  }, [ownedProfileThemes, wardrobeRarityFilter, wardrobeSortByRarity]);

  const ownedNickColors = useMemo(
    () =>
      STORE_NICKNAME_COLORS.filter(
        (c) => c.tokenPrice === 0 || ownedItemIds.includes(c.itemId)
      ),
    [ownedItemIds]
  );

  const visibleWardrobeNickColors = useMemo(() => {
    const filtered =
      wardrobeRarityFilter === 'all'
        ? ownedNickColors
        : ownedNickColors.filter(
            (c) => getNicknameColorRarity(c.id, c.tokenPrice) === wardrobeRarityFilter
          );
    if (!wardrobeSortByRarity) return filtered;
    return [...filtered].sort(
      (a, b) =>
        getCosmeticRarityScore(getNicknameColorRarity(b.id, b.tokenPrice)) -
        getCosmeticRarityScore(getNicknameColorRarity(a.id, a.tokenPrice))
    );
  }, [ownedNickColors, wardrobeRarityFilter, wardrobeSortByRarity]);

  const visibleWardrobeAnimatedBgs = useMemo(() => {
    const filtered =
      wardrobeRarityFilter === 'all'
        ? ANIMATED_BACKGROUNDS
        : ANIMATED_BACKGROUNDS.filter(
            (b) => getAnimatedBgRarity(b.id, b.priceTokens) === wardrobeRarityFilter
          );
    if (!wardrobeSortByRarity) return filtered;
    return [...filtered].sort(
      (a, b) =>
        getCosmeticRarityScore(getAnimatedBgRarity(b.id, b.priceTokens)) -
        getCosmeticRarityScore(getAnimatedBgRarity(a.id, a.priceTokens))
    );
  }, [wardrobeRarityFilter, wardrobeSortByRarity]);

  // Inventory summary counts
  const ownedChestEntries = useMemo(
    () =>
      ALL_CHEST_TIERS.map((tier) => {
        const count = lootInventory?.chests?.[tier] ?? 0;
        const name =
          tier === 'banana'
            ? 'Банановый сундук'
            : STORE_CHEST_OFFERS.find((c) => c.tier === tier)?.name ?? 'Сундук';
        return { tier, count, name };
      }).filter((item) => item.count > 0),
    [lootInventory?.chests]
  );

  const ownedJarEntries = useMemo(
    () =>
      GLASS_JARS.map((jar) => ({
        ...jar,
        count: lootInventory?.jars?.[jar.tier] ?? 0,
      })).filter((item) => item.count > 0),
    [lootInventory?.jars]
  );

  const totalInventoryCount =
    ownedChestEntries.reduce((s, i) => s + i.count, 0) +
    ownedJarEntries.reduce((s, i) => s + i.count, 0);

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

  const commitAvatarInstant = (nextUrl: string | undefined, nextPreset: string | undefined) => {
    setAvatarUrlDraft(nextUrl);
    setPresetAvatarDraft(nextPreset);
    onSaveProfile({
      ...profile,
      displayName: nameDraft.trim() || profile.displayName,
      age: ageDraft.replace(/[^\d]/g, '').slice(0, 3),
      bio: bioDraft.trim().slice(0, 500),
      interests: interestsDraft,
      avatarUrl: nextUrl,
      presetAvatarId: nextUrl ? undefined : nextPreset,
      profilePrivate: privateDraft,
      registeredAt: profile.registeredAt || Date.now(),
    });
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
      commitAvatarInstant(compressed, undefined);
    } catch {
      setAvatarError('Не удалось обработать фото профиля.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = nameDraft.trim();
    const trimmedBio = bioDraft.trim();
    const trimmedSecret = secretCommandDraft.trim();

    if (trimmedSecret.toLowerCase() === '/broken') {
      tryTriggerBrokenEasterEgg(trimmedSecret, 'secret');
      return;
    }
    if (trimmedName.toLowerCase() === '/broken') {
      tryTriggerBrokenEasterEgg(trimmedName, 'name');
      return;
    }
    if (trimmedBio.toLowerCase() === '/broken') {
      tryTriggerBrokenEasterEgg(trimmedBio, 'bio');
      return;
    }

    if (
      trimmedName.toLowerCase() === '/depnut' ||
      trimmedBio.toLowerCase() === '/depnut' ||
      trimmedSecret.toLowerCase() === '/depnut'
    ) {
      if (trimmedName.toLowerCase() === '/depnut') {
        setNameDraft(profile.displayName || activeGoogleProfile?.name || '');
      }
      if (trimmedBio.toLowerCase() === '/depnut') {
        setBioDraft(profile.bio || '');
      }
      setSecretCommandDraft('');
      onOpenDepnutCasino?.();
      return;
    }

    if (isTriLobotryasaTrigger(trimmedName)) {
      setTriLobotryasaOpen(true);
      return;
    }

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

  const effectiveSeason1Premium = Boolean(
    season1PassState?.premiumUnlocked || subscriptionTier !== 'basic'
  );
  const season1Progress = getSeason1Progress(season1PassState?.xp ?? 0);
  const season1Actions = season1PassState
    ? getSeason1ActionCount(season1PassState, effectiveSeason1Premium)
    : 0;

  const isAnimatedBgOwned = (ownedItemIds ?? []).includes(
    `animatedbg:${animatedBgId}`
  );
  const showProfileBackdrop =
    isAnimatedBgOwned &&
    (animatedBgScope === 'profile' || animatedBgScope === 'system');

  return (
    <div className="relative min-h-full pb-[max(2.5rem,env(safe-area-inset-bottom))] overflow-x-hidden">
      {showProfileBackdrop && (
        <AnimatedBackdrop
          id={animatedBgId}
          opacity={0.44}
          className="fixed inset-0 z-0 pointer-events-none"
        />
      )}
      {/* Sticky Google Android 15 Material You Header */}
      <div className="sticky top-0 z-20 px-3.5 sm:px-6 py-2.5 m3-glass-bar bg-[#F7F9FD]/92 dark:bg-[#121318]/92 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
        <div className="mx-auto max-w-4xl space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={onBackToChat}
                aria-label="Назад в чат"
                className="w-11 h-11 rounded-full flex items-center justify-center bg-white/85 dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#F0F2F8] hover:bg-white dark:hover:bg-[#262936] active:scale-[0.94] m3-transition shrink-0"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-lg sm:text-xl font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                  Профиль ORETM
                </h1>
                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                  Аватар, гардероб, события и инвентарь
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

          {/* 4 Android 15 Material You Profile Tabs */}
          <div
            role="tablist"
            aria-label="Разделы профиля"
            className="flex gap-1.5 overflow-x-auto no-scrollbar p-1 rounded-[20px] bg-[#E8EDF7] dark:bg-[#191C24] border border-black/[0.05] dark:border-white/[0.07]"
          >
            {(
              [
                { id: 'overview', label: uiTexts.tabOverview, icon: User },
                { id: 'wardrobe', label: uiTexts.tabWardrobe, icon: Palette },
                {
                  id: 'events',
                  label: uiTexts.tabEvents,
                  icon: Sparkles,
                  dot: season1Actions > 0,
                },
                {
                  id: 'inventory',
                  label: uiTexts.tabInventory,
                  icon: Package,
                  count: totalInventoryCount,
                },
              ] as Array<{
                id: ProfileSectionTab;
                label: string;
                icon: typeof User;
                dot?: boolean;
                count?: number;
              }>
            ).map((tab) => {
              const selected = activeTab === tab.id;
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  style={
                    selected
                      ? {
                          backgroundColor: 'var(--m3-accent)',
                          color: 'var(--m3-on-accent)',
                        }
                      : undefined
                  }
                  className={`min-h-[40px] px-3.5 rounded-[14px] text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 flex-1 m3-transition ${
                    selected
                      ? 'shadow-xs'
                      : 'text-[#5A5F72] dark:text-[#9FA4B5] hover:text-[#111318] dark:hover:text-[#F0F2F8]'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.dot && !selected && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  )}
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] font-bold tabular-nums ${
                        selected
                          ? 'bg-black/20 text-white'
                          : 'bg-white dark:bg-[#262A36] text-[#111318] dark:text-[#F0F2F8]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hidden Shared Photo Upload Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-3.5 sm:px-6 pt-5">
        <AnimatePresence mode="wait">
          {/* ==============================================================
              TAB 1: ОБЗОР (Hero Card, Bio/Interests, Luck & Stats)
             ============================================================== */}
          {activeTab === 'overview' && (
            <motion.form
              key="tab-overview"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
              onSubmit={handleSave}
              className="space-y-5"
            >
              {/* Compact Season 1 Battle Pass Nudge if rewards/quests ready */}
              {season1Actions > 0 && onOpenSeason1Pass && (
                <div className="rounded-[24px] bg-gradient-to-r from-[#1E1B4B] via-[#4C1D95] to-[#831843] border border-fuchsia-400/40 px-4 py-3.5 text-white flex flex-wrap items-center justify-between gap-3 shadow-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                      <Season1PassIcon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white truncate">
                        Боевой Пропуск «СЕЗОН 1» · Ур. {season1Progress.level}/{SEASON1_MAX_LEVEL}
                      </div>
                      <div className="text-[11px] text-amber-200/95">
                        Доступно наград и квестов: {season1Actions}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenSeason1Pass}
                    className="min-h-[40px] px-4 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-[0.97] shrink-0"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>Открыть Сезон 1</span>
                  </button>
                </div>
              )}

              {/* Hero Avatar & Summary Card */}
              <section
                style={
                  activeProfileTheme
                    ? {
                        borderColor: activeProfileTheme.accentColor,
                        boxShadow: `0 12px 34px -8px ${activeProfileTheme.ringColor}`,
                      }
                    : undefined
                }
                className={`m3-airy-card rounded-[28px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border overflow-hidden shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none ${
                  activeProfileTheme
                    ? 'border-2'
                    : 'border-black/[0.06] dark:border-white/[0.08]'
                }`}
              >
                {activeProfileTheme && (
                  <div
                    style={{ background: activeProfileTheme.bannerGradient }}
                    className="relative h-24 sm:h-28 w-full overflow-hidden flex items-start justify-between p-3.5"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(255,255,255,0.28),transparent_55%)]"
                    />
                    <span className="relative z-10 px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white inline-flex items-center gap-1.5">
                      <MaterialFeatureIcon iconKey={activeProfileTheme.iconKey} className="w-3.5 h-3.5 shrink-0" />
                      <span>{activeProfileTheme.name}</span>
                    </span>
                    <span className="relative z-10 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10.5px] font-bold text-white uppercase tracking-wider">
                      {activeProfileTheme.effectLabel}
                    </span>
                  </div>
                )}

                <div className={`p-5 sm:p-6 ${activeProfileTheme ? '-mt-10 relative z-10' : ''}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className={`flex items-center gap-3 self-start ${effectiveCrownEquipped ? 'pt-3' : ''}`}>
                      <div className="relative">
                        <UserAvatarDisplay
                          name={nameDraft || activeGoogleProfile?.name || 'Гость'}
                          avatarUrl={avatarUrlDraft}
                          presetAvatarId={presetAvatarDraft}
                          frameId={effectiveFrameId}
                          ornamentId={profile.activeOrnamentId}
                          showCrown={effectiveCrownEquipped}
                          crownSizeClass="w-11 h-11 -top-5"
                          sizeClass="w-20 h-20 text-2xl"
                        />
                        <button
                          type="button"
                          disabled={avatarBusy}
                          onClick={() => fileInputRef.current?.click()}
                          aria-label={uiTexts.uploadPhoto}
                          title={uiTexts.uploadPhoto}
                          style={{
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }}
                          className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full border-2 border-white dark:border-[#1B1D26] flex items-center justify-center shadow-md active:scale-[0.92] m3-transition"
                        >
                          <Camera className="w-4 h-4" />
                        </button>
                      </div>

                      {unlockedOneShotSticker && (
                        <div title="Эксклюзивный стикер OneShot" className="relative group shrink-0">
                          <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-amber-400/75 dark:border-amber-300/65 shadow-sm bg-[#1A1325]">
                            <img
                              src={ONESHOT_NIKO_STICKER_IMAGE}
                              alt="Стикер OneShot"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover select-none"
                            />
                          </div>
                          <span className="mt-1 block text-center text-[9.5px] font-bold tracking-tight text-amber-700 dark:text-amber-300">
                            OneShot
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        {(() => {
                          const displayName = privateDraft
                            ? 'Скрытый профиль'
                            : nameDraft.trim() || activeGoogleProfile?.name || 'Пользователь ORETM';
                          const nickProps = privateDraft
                            ? { className: 'font-display text-xl font-semibold text-[#111318] dark:text-[#F0F2F8] truncate' }
                            : getNicknameRenderProps(
                                profile.nicknameColorId,
                                'font-display text-xl font-semibold text-[#111318] dark:text-[#F0F2F8] truncate'
                              );
                          return (
                            <h2 className={nickProps.className} style={nickProps.style}>
                              {displayName}
                            </h2>
                          );
                        })()}

                        <span
                          style={{
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                          }}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1"
                        >
                          {activePlan.vipBadge ? (
                            <VipBrandIcon className="w-3.5 h-3.5" />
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

                        {fortuneWheelState?.activeTitle && (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[11px] font-bold text-amber-800 dark:text-amber-200 inline-flex items-center gap-1">
                            <TitleBrandIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{fortuneWheelState.activeTitle}</span>
                          </span>
                        )}

                        {activeOrnament && !activeOrnament.isCrown && (
                          <span
                            style={{ background: activeOrnament.pillGradient }}
                            className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white inline-flex items-center gap-1 shadow-xs"
                          >
                            <MaterialFeatureIcon iconKey={activeOrnament.iconKey} className="w-3.5 h-3.5 shrink-0" />
                            <span>{activeOrnament.name}</span>
                          </span>
                        )}

                        {wheelVipRemainingMs > 0 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/45 text-[11px] font-bold text-amber-800 dark:text-amber-200 inline-flex items-center gap-1 font-mono tabular-nums">
                            <VipBrandIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>VIP · {formatMinuteCountdown(wheelVipRemainingMs)}</span>
                          </span>
                        )}
                      </div>

                      {unlockedFourthLobotryasBadge && (
                        <div className="mt-1.5 inline-flex items-center gap-2.5 rounded-2xl p-[1.5px] bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500">
                          <button
                            type="button"
                            onClick={() => setTriLobotryasaOpen(true)}
                            className="rounded-[14px] bg-[#FFFDF8] dark:bg-[#151824] px-3 py-1.5 flex items-center gap-2 text-start hover:brightness-105 transition-all"
                          >
                            <span className="flex -space-x-1.5 shrink-0">
                              <img src={ORETM_TRIO_LOGO} alt="ORETM" referrerPolicy="no-referrer" className="w-5 h-5 rounded-md object-cover ring-1 ring-white dark:ring-[#151824]" />
                              <img src={DEEPSEEK_TRIO_LOGO} alt="DeepSeek" referrerPolicy="no-referrer" className="w-5 h-5 rounded-md object-cover ring-1 ring-white dark:ring-[#151824]" />
                              <img src={CLAUDE_TRIO_LOGO} alt="Claude" referrerPolicy="no-referrer" className="w-5 h-5 rounded-md object-cover ring-1 ring-white dark:ring-[#151824]" />
                            </span>
                            <span className="text-[11.5px] font-bold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1">
                              <span>Четвёртый Лоботряс</span>
                              <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            </span>
                          </button>
                        </div>
                      )}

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
                          <span>{avatarBusy ? 'Загрузка…' : uiTexts.uploadPhoto}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveTab('wardrobe')}
                          style={{
                            backgroundColor: 'var(--m3-accent-soft)',
                            color: 'var(--m3-accent-ink)',
                          }}
                          className="min-h-[38px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition"
                        >
                          <Palette className="w-3.5 h-3.5" />
                          <span>{uiTexts.tabWardrobe}</span>
                        </button>

                        {avatarUrlDraft && (
                          <button
                            type="button"
                            onClick={() => commitAvatarInstant(undefined, presetAvatarDraft)}
                            className="min-h-[38px] px-3 rounded-full bg-[#FDECEA] hover:bg-[#FADBD8] dark:bg-[#49181C]/75 dark:hover:bg-[#5E1F24] text-xs font-medium text-[#B3261E] dark:text-[#FFDAD6] inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{uiTexts.removePhoto}</span>
                          </button>
                        )}
                      </div>
                      {avatarError && (
                        <p className="text-xs text-[#B3261E] dark:text-[#F2B8B5]">{avatarError}</p>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Personal Info + System Parameters */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <section className="lg:col-span-7 m3-airy-card rounded-[28px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-6 space-y-4">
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
                        onChange={(e) => {
                          const val = e.target.value;
                          if (tryTriggerBrokenEasterEgg(val, 'name')) return;
                          setNameDraft(val);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && nameDraft.trim().toLowerCase() === '/broken') {
                            e.preventDefault();
                            tryTriggerBrokenEasterEgg(nameDraft, 'name');
                            return;
                          }
                          if (e.key === 'Enter' && nameDraft.trim().toLowerCase() === '/depnut') {
                            e.preventDefault();
                            setNameDraft(profile.displayName || activeGoogleProfile?.name || '');
                            onOpenDepnutCasino?.();
                          }
                        }}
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
                        <span
                          className="px-2 py-0.5 rounded-md bg-white dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] text-[10.5px] font-mono font-bold text-[#434A5E] dark:text-[#D5D9E6] shrink-0"
                          aria-hidden="true"
                        >
                          {activeRegion.id.split('-')[0].toUpperCase()}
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
                      onChange={(e) => {
                        const val = e.target.value;
                        if (tryTriggerBrokenEasterEgg(val, 'bio')) return;
                        setBioDraft(val);
                      }}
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
                    <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                      Команда профиля / пасхалки
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={secretCommandDraft}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (tryTriggerBrokenEasterEgg(val, 'secret')) return;
                          setSecretCommandDraft(val);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && secretCommandDraft.trim().toLowerCase() === '/broken') {
                            e.preventDefault();
                            tryTriggerBrokenEasterEgg(secretCommandDraft, 'secret');
                            return;
                          }
                          if (e.key === 'Enter' && secretCommandDraft.trim().toLowerCase() === '/depnut') {
                            e.preventDefault();
                            setSecretCommandDraft('');
                            onOpenDepnutCasino?.();
                          }
                        }}
                        placeholder="Например: /depnut"
                        className="flex-1 h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm font-mono text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)]"
                      />
                      {secretCommandDraft.trim().length > 0 && (
                        <button
                          type="submit"
                          className="min-h-[44px] px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-600 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm active:scale-[0.96] transition-transform shrink-0"
                        >
                          <Casino777Icon className="w-4 h-4" />
                          <span>Запустить</span>
                        </button>
                      )}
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
                      <span>{uiTexts.saveProfileBtn}</span>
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
                </section>

                {/* System Parameters Card + Luck Meter */}
                <div className="lg:col-span-5 space-y-4">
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
                          Статистика, баланс и приватность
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
                          {activePlan.vipBadge ? (
                            <VipBrandIcon className="w-4 h-4" />
                          ) : (
                            <Crown className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                          )}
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
                          <TokenBrandIcon className="w-4 h-4" />
                          <span>Баланс жетонов</span>
                        </span>
                        <span className="text-sm font-mono font-semibold tabular-nums text-[#111318] dark:text-[#F0F2F8]">
                          {tokenBalance} ж.
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={onOpenStoreOretmiki ?? onOpenStore}
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors text-start"
                      >
                        <span className="flex items-center gap-2.5 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                          <OretmikBrandIcon className="w-4 h-4" />
                          <span>Оретмики (для ИИ)</span>
                        </span>
                        <span className="text-sm font-mono font-semibold tabular-nums text-sky-600 dark:text-sky-300">
                          {oretmikBalance} Ор.
                        </span>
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
                            Скрывает имя в шапке и контекст «О себе» от ИИ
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

                  {/* Luck Level Summary Card */}
                  {lootInventory && (() => {
                    const luckVal = clampLuck(lootInventory.luckPercent);
                    const luckMeta = getLuckStatusMeta(luckVal);
                    const progressPct =
                      luckVal >= 0
                        ? 50 + (luckVal / LUCK_MAX) * 50
                        : 50 - (Math.min(100, Math.abs(luckVal)) / 100) * 50;

                    return (
                      <div className="m3-airy-card rounded-[28px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                              <CloverLuckIcon className="w-5 h-5" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                                Уровень Удачи · {formatLuck(luckVal)}
                              </div>
                              <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                                {luckMeta.label} · {luckMeta.bonusMultiplierLabel}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10.5px] font-mono text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                            <span>{LUCK_MIN}%</span>
                            <span>0%</span>
                            <span>+{LUCK_MAX}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#EDF1FA] dark:bg-[#252836] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                luckVal >= 0
                                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                                  : 'bg-gradient-to-r from-rose-500 to-amber-500'
                              }`}
                              style={{ width: `${Math.max(4, Math.min(100, progressPct))}%` }}
                            />
                          </div>
                        </div>

                        {onExchangeSocialCreditForLuck && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {SOCIAL_CREDIT_LUCK_EXCHANGE.map((opt) => {
                              const canAfford =
                                socialCreditScore >= opt.socialCreditCost &&
                                luckVal < LUCK_MAX;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  disabled={!canAfford}
                                  onClick={() => onExchangeSocialCreditForLuck(opt.id)}
                                  className={`min-h-[36px] px-3 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 active:scale-[0.96] m3-transition ${
                                    canAfford
                                      ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                      : 'bg-[#F5F7FC] dark:bg-[#232632] border-black/[0.06] dark:border-white/[0.08] text-[#8E93A6] cursor-not-allowed'
                                  }`}
                                >
                                  <CloverLuckIcon className="w-3 h-3 shrink-0" />
                                  <span>
                                    {opt.socialCreditCost} → {opt.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </motion.form>
          )}

          {/* ==============================================================
              TAB 2: ГАРДЕРОБ И СТИЛЬ (Strict Owned-Only + 16 Avatars + 7-Lang Switcher)
             ============================================================== */}
          {activeTab === 'wardrobe' && (
            <motion.div
              key="tab-wardrobe"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
              className="space-y-5"
            >
              {/* Quick Liquid Glass (iOS 26 / HyperOS 4) & Live Animated Backdrops */}
              {(onToggleShellStyle || onChangeAnimatedBg) && (
                <section className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                        <Layers className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-sm sm:text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                          Оболочка Liquid Glass и Живые фоны
                        </h2>
                        <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          Эффект жидкого стекла iOS 26 / HyperOS 4 и динамический фон профиля
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenStoreStyle ?? onOpenStore}
                      style={{
                        backgroundColor: 'var(--m3-accent-soft)',
                        color: 'var(--m3-accent-ink)',
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96]"
                    >
                      <StoreBrandIcon className="w-3.5 h-3.5" />
                      <span>{uiTexts.toStoreBtn}</span>
                    </button>
                  </div>

                  {onToggleShellStyle && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          {
                            id: 'dola-dark' as ShellStyleOption,
                            title: 'Dola / iOS Dark',
                            desc: 'OLED-тёмная + плашки',
                          },
                          {
                            id: 'material-you' as ShellStyleOption,
                            title: 'Google Material 3',
                            desc: 'Чистый Android 15',
                          },
                          {
                            id: 'liquid-glass' as ShellStyleOption,
                            title: 'Liquid Glass',
                            desc: 'iOS 26 / HyperOS 4',
                          },
                        ]
                      ).map((opt) => {
                        const active = shellStyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onToggleShellStyle(opt.id)}
                            className={`min-h-[48px] px-3.5 py-2 rounded-2xl border text-start flex items-center justify-between gap-2 active:scale-[0.97] m3-transition ${
                              active
                                ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                                : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#1A1C22] dark:text-[#E6E1E5]'
                            }`}
                          >
                            <span className="min-w-0">
                              <span className="block text-xs font-semibold truncate">
                                {opt.title}
                              </span>
                              <span className="block text-[10.5px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                                {opt.desc}
                              </span>
                            </span>
                            {active && <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {onChangeAnimatedBg && (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]">
                          Живой фон:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {(
                            [
                              { id: 'off' as AnimatedBgScope, label: 'Выкл' },
                              { id: 'profile' as AnimatedBgScope, label: 'Профиль' },
                              { id: 'system' as AnimatedBgScope, label: 'Всюду' },
                            ]
                          ).map((sc) => {
                            const requiresOwnership = sc.id !== 'off' && !isAnimatedBgOwned;
                            const active =
                              (sc.id === 'off' && (!isAnimatedBgOwned || animatedBgScope === 'off')) ||
                              (isAnimatedBgOwned && animatedBgScope === sc.id);
                            return (
                              <button
                                key={sc.id}
                                type="button"
                                onClick={() => {
                                  if (requiresOwnership) {
                                    (onOpenStoreStyle ?? onOpenStore)?.();
                                    return;
                                  }
                                  onChangeAnimatedBg(animatedBgId, sc.id);
                                }}
                                className={`min-h-[32px] px-3 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 m3-transition ${
                                  active
                                    ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8]'
                                    : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#5A5F72] dark:text-[#9FA4B5]'
                                }`}
                              >
                                {requiresOwnership && <Lock className="w-3 h-3 text-[#7B8194]" />}
                                <span>{sc.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {visibleWardrobeAnimatedBgs.map((bg) => {
                          const owned = (ownedItemIds ?? []).includes(`animatedbg:${bg.id}`);
                          const selected =
                            owned &&
                            animatedBgScope !== 'off' &&
                            animatedBgId === bg.id;
                          const rarityId = getAnimatedBgRarity(bg.id, bg.priceTokens);
                          const rarityMeta = COSMETIC_RARITY_META[rarityId];
                          return (
                            <button
                              key={bg.id}
                              type="button"
                              onClick={() => {
                                if (!owned) {
                                  (onOpenStoreStyle ?? onOpenStore)?.();
                                  return;
                                }
                                onChangeAnimatedBg(
                                  bg.id,
                                  animatedBgScope === 'off' ? 'profile' : animatedBgScope
                                );
                              }}
                              className={`min-h-[40px] px-3.5 rounded-2xl border text-xs font-medium inline-flex items-center gap-2 active:scale-[0.96] m3-transition ${rarityMeta.cardGlowClass} ${
                                selected
                                  ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                                  : owned
                                  ? 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#1A1C22] dark:text-[#E6E1E5]'
                                  : 'border-black/[0.05] dark:border-white/[0.06] bg-[#F5F7FC]/60 dark:bg-[#232632]/55 text-[#7B8194] dark:text-[#8E95A8]'
                              }`}
                            >
                              <span
                                style={{ backgroundColor: bg.previewAccent }}
                                className="w-3 h-3 rounded-full shrink-0"
                              />
                              <span>{bg.name}</span>
                              <RarityBadge rarity={rarityId} compact />
                              {!owned && (
                                <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-[#7B8194]">
                                  <Lock className="w-3 h-3 shrink-0" />
                                  <span>{bg.priceTokens} ж.</span>
                                </span>
                              )}
                              {selected && <Check className="w-3.5 h-3.5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  {onToggleNewYearTheme && (
                    <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-9 h-9 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                          <TreePine className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            Новогодняя тема ORETM AI
                          </div>
                          <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">
                            Праздничная палитра хвои и золота + мягкий снегопад
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onToggleNewYearTheme}
                        className={`min-h-[38px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition ${
                          isNewYearThemeActive
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-[#F5F7FC] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-[#111318] dark:text-[#F0F2F8]'
                        }`}
                      >
                        <Snowflake className="w-3.5 h-3.5" />
                        <span>{isNewYearThemeActive ? 'Включена' : 'Включить'}</span>
                      </button>
                    </div>
                  )}
                </section>
              )}

              {/* 7-Language Instant UI Switcher */}
              {onChangeLanguage && (
                <section className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                        <Languages className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="font-display text-sm sm:text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                          {uiTexts.languageTitle}
                        </h2>
                        <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          {uiTexts.languageSubtitle}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {UI_LANGUAGE_CHIPS.map((chip) => {
                      const active = language === chip.code;
                      return (
                        <button
                          key={chip.code}
                          type="button"
                          onClick={() => onChangeLanguage(chip.code)}
                          style={
                            active
                              ? {
                                  backgroundColor: 'var(--m3-accent)',
                                  color: 'var(--m3-on-accent)',
                                }
                              : undefined
                          }
                          className={`min-h-[40px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition ${
                            active
                              ? 'border-transparent shadow-xs'
                              : 'bg-[#F5F7FC] dark:bg-[#232632] border-black/[0.07] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-[#EAEFF9] dark:hover:bg-[#2B2F3D]'
                          }`}
                        >
                          <span className="font-mono text-[10.5px] opacity-80">{chip.short}</span>
                          <span>{chip.label}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 16 Illustrated Material You SVG Avatars + Upload Photo */}
              <section className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatarDisplay
                      name={nameDraft || activeGoogleProfile?.name || 'Гость'}
                      avatarUrl={avatarUrlDraft}
                      presetAvatarId={presetAvatarDraft}
                      frameId={effectiveFrameId}
                      ornamentId={profile.activeOrnamentId}
                      showCrown={effectiveCrownEquipped}
                      crownSizeClass="w-8 h-8 -top-4"
                      sizeClass="w-14 h-14 text-lg"
                    />
                    <div className="min-w-0">
                      <h2 className="font-display text-sm sm:text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                        {uiTexts.avatarsTitle}
                      </h2>
                      <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                        Нажмите на любой векторный портрет или загрузите своё фото
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[40px] px-3.5 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.97]"
                    >
                      <Camera className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                      <span>{avatarBusy ? 'Загрузка…' : uiTexts.uploadPhoto}</span>
                    </button>
                    {avatarUrlDraft && (
                      <button
                        type="button"
                        onClick={() => commitAvatarInstant(undefined, presetAvatarDraft)}
                        className="min-h-[40px] px-3 rounded-full bg-[#FDECEA] dark:bg-[#49181C]/75 text-xs font-semibold text-[#B3261E] dark:text-[#FFDAD6] inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{uiTexts.removePhoto}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                  {PRESET_AVATARS.map((preset) => {
                    const selected = !avatarUrlDraft && presetAvatarDraft === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => commitAvatarInstant(undefined, preset.id)}
                        className={`p-2 rounded-2xl border flex flex-col items-center gap-1.5 active:scale-[0.96] m3-transition ${
                          selected
                            ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] shadow-xs'
                            : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] hover:bg-[#EAEFF9] dark:hover:bg-[#2B2F3D]'
                        }`}
                      >
                        <span className="w-11 h-11 rounded-full overflow-hidden shrink-0 border border-black/10 dark:border-white/15">
                          <PresetAvatarArtwork id={preset.id} className="w-full h-full" />
                        </span>
                        <span className="text-[10.5px] font-medium text-[#111318] dark:text-[#E6E1E5] truncate w-full text-center">
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 6-Tier Wardrobe Rarity Filter & Sort Bar */}
              <section className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#111318] dark:text-[#F0F2F8]">
                    Фильтр коллекции по редкости
                  </div>
                  <button
                    type="button"
                    onClick={() => setWardrobeSortByRarity((v) => !v)}
                    style={
                      wardrobeSortByRarity
                        ? {
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                          }
                        : undefined
                    }
                    className={`min-h-[30px] px-3 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 transition-all ${
                      wardrobeSortByRarity
                        ? 'shadow-2xs'
                        : 'bg-[#F5F7FC] dark:bg-[#232632] text-[#5A5F72] dark:text-[#9FA4B5]'
                    }`}
                  >
                    <ArrowUpDown className="w-3 h-3 shrink-0" />
                    <span>По редкости: {wardrobeSortByRarity ? 'Вкл' : 'Выкл'}</span>
                  </button>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  <button
                    type="button"
                    onClick={() => setWardrobeRarityFilter('all')}
                    style={
                      wardrobeRarityFilter === 'all'
                        ? {
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }
                        : undefined
                    }
                    className={`min-h-[30px] px-3 rounded-full border text-[11px] font-bold whitespace-nowrap shrink-0 transition-all ${
                      wardrobeRarityFilter === 'all'
                        ? 'border-transparent shadow-xs'
                        : 'bg-[#F5F7FC] dark:bg-[#232632] border-black/[0.06] dark:border-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5]'
                    }`}
                  >
                    Все
                  </button>
                  {COSMETIC_RARITY_ORDER.map((rid) => {
                    const meta = COSMETIC_RARITY_META[rid];
                    const selected = wardrobeRarityFilter === rid;
                    return (
                      <button
                        key={rid}
                        type="button"
                        onClick={() =>
                          setWardrobeRarityFilter(selected ? 'all' : rid)
                        }
                        className={`min-h-[30px] px-3 rounded-full border text-[11px] font-bold whitespace-nowrap shrink-0 transition-all inline-flex items-center gap-1.5 ${
                          selected
                            ? meta.filterActiveClass
                            : 'bg-[#F5F7FC] dark:bg-[#232632] border-black/[0.06] dark:border-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5] hover:text-[#111318] dark:hover:text-[#F0F2F8]'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: meta.hex }}
                        />
                        <span>{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Owned Avatar Frames ONLY */}
              {onEquipAvatarFrame && (
                <section className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <FrameBrandIcon className="w-5 h-5 shrink-0" />
                      <h2 className="font-display text-sm sm:text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                        {uiTexts.framesTitle}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-[11px] font-mono font-semibold text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                        {uiTexts.wardrobeOpenedOf(ownedFrames.length, AVATAR_FRAMES.length)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenStoreStyle ?? onOpenStore}
                      style={{
                        backgroundColor: 'var(--m3-accent-soft)',
                        color: 'var(--m3-accent-ink)',
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96]"
                    >
                      <StoreBrandIcon className="w-3.5 h-3.5" />
                      <span>{uiTexts.toStoreBtn}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onEquipAvatarFrame(null)}
                      className={`min-h-[42px] px-3.5 rounded-2xl border text-xs font-medium active:scale-[0.96] m3-transition ${
                        !effectiveFrameId
                          ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                          : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#5A5F72] dark:text-[#9FA4B5]'
                      }`}
                    >
                      Без рамки
                    </button>
                    {visibleWardrobeFrames.map((frame) => {
                      const equipped = effectiveFrameId === frame.id;
                      const rarityId = getFrameRarity(frame.id, frame.rarity);
                      const rarityMeta = COSMETIC_RARITY_META[rarityId];
                      return (
                        <button
                          key={frame.id}
                          type="button"
                          onClick={() => onEquipAvatarFrame(equipped ? null : frame.id)}
                          className={`min-h-[42px] px-3.5 rounded-2xl border flex items-center gap-2 text-xs font-medium active:scale-[0.96] m3-transition ${rarityMeta.cardGlowClass} ${
                            equipped
                              ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                              : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-[#ECF0F9] dark:hover:bg-[#2A2E3D]'
                          }`}
                        >
                          <span
                            style={{
                              background: frame.ringGradient,
                              boxShadow: `0 0 8px ${frame.glowColor}`,
                            }}
                            className="w-5 h-5 rounded-full p-[2px] inline-flex items-center justify-center shrink-0"
                          >
                            <span className="w-full h-full rounded-full bg-white dark:bg-[#1B1D26] flex items-center justify-center text-[#111318] dark:text-white">
                              <MaterialFeatureIcon iconKey={frame.iconKey} className="w-3 h-3" />
                            </span>
                          </span>
                          <span>{frame.name}</span>
                          <RarityBadge rarity={rarityId} compact />
                          {equipped && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Crown & Owned Ornaments ONLY */}
              <section className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-3.5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CrownBrandIcon className="w-5 h-5 shrink-0" />
                    <h2 className="font-display text-sm sm:text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                      {uiTexts.ornamentsTitle}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-[11px] font-mono font-semibold text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                      {uiTexts.wardrobeOpenedOf(ownedOrnaments.length, STORE_ORNAMENTS.length)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenStoreStyle ?? onOpenStore}
                    style={{
                      backgroundColor: 'var(--m3-accent-soft)',
                      color: 'var(--m3-accent-ink)',
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96]"
                  >
                    <StoreBrandIcon className="w-3.5 h-3.5" />
                    <span>{uiTexts.toStoreBtn}</span>
                  </button>
                </div>

                {/* Crown Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] px-3.5 py-3 rarity-card-exclusive">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-amber-500/12 border border-amber-400/30 flex items-center justify-center shrink-0">
                      <CrownBrandIcon className="w-7 h-7" alt="Корона профиля" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]">
                          Корона над аватаркой
                        </span>
                        <RarityBadge rarity="exclusive" compact />
                      </div>
                      <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] leading-snug">
                        {effectiveCrownUnlocked
                          ? effectiveCrownEquipped
                            ? 'Надета поверх аватарки'
                            : 'Открыта · сейчас снята'
                          : 'Доступна с VIP-статусом, в Пассе (Ур. 6) или в Магазине'}
                      </div>
                    </div>
                  </div>

                  {effectiveCrownUnlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (onToggleCrown) {
                          onToggleCrown();
                        } else {
                          onSaveProfile({
                            ...profile,
                            crownEquipped: !effectiveCrownEquipped,
                          });
                        }
                      }}
                      style={
                        effectiveCrownEquipped
                          ? {
                              backgroundColor: 'var(--m3-accent)',
                              color: 'var(--m3-on-accent)',
                            }
                          : undefined
                      }
                      className={`min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition shrink-0 ${
                        effectiveCrownEquipped
                          ? 'shadow-xs'
                          : 'bg-white dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] text-[#111318] dark:text-[#F0F2F8]'
                      }`}
                    >
                      <CrownBrandIcon className="w-4 h-4" />
                      <span>{effectiveCrownEquipped ? 'Снять корону' : 'Надеть корону'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenPlans}
                      className="min-h-[42px] px-3.5 rounded-full bg-white dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]"
                    >
                      Открыть VIP
                    </button>
                  )}
                </div>

                {/* Owned Ornaments Only */}
                {ownedOrnaments.some((o) => !o.isCrown) ? (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onEquipOrnament?.(null)}
                      className={`min-h-[40px] px-3.5 rounded-2xl border text-xs font-medium ${
                        !profile.activeOrnamentId
                          ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                          : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#5A5F72]'
                      }`}
                    >
                      Без украшения
                    </button>
                    {visibleWardrobeOrnaments.map((orn) => {
                      const equipped = profile.activeOrnamentId === orn.id;
                      const rarityId = getOrnamentRarity(orn.id, orn.tokenPrice);
                      const rarityMeta = COSMETIC_RARITY_META[rarityId];
                      return (
                        <button
                          key={orn.id}
                          type="button"
                          onClick={() => onEquipOrnament?.(equipped ? null : orn.id)}
                          className={`min-h-[40px] px-3.5 rounded-2xl border text-xs font-semibold inline-flex items-center gap-1.5 ${rarityMeta.cardGlowClass} ${
                            equipped
                              ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8]'
                              : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#1A1C22] dark:text-[#E6E1E5]'
                          }`}
                        >
                          <MaterialFeatureIcon iconKey={orn.iconKey} className="w-3.5 h-3.5 shrink-0" />
                          <span>{orn.name}</span>
                          <RarityBadge rarity={rarityId} compact />
                          {equipped && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                    Купленные украшения (титановый визор, кибер-наушники, лотос и др.) появятся здесь после покупки или выпадения из сундуков.
                  </p>
                )}
              </section>

              {/* Owned Titles ONLY */}
              {fortuneWheelState && onSelectFortuneTitle && (
                <section className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <TitleBrandIcon className="w-5 h-5 shrink-0" />
                      <h2 className="font-display text-sm sm:text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                        {uiTexts.titlesTitle}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-[11px] font-mono font-semibold text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                        {uiTexts.wardrobeOpenedOf(ownedTitles.length, 24)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenStoreStyle ?? onOpenStore}
                      style={{
                        backgroundColor: 'var(--m3-accent-soft)',
                        color: 'var(--m3-accent-ink)',
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96]"
                    >
                      <StoreBrandIcon className="w-3.5 h-3.5" />
                      <span>{uiTexts.toStoreBtn}</span>
                    </button>
                  </div>

                  {ownedTitles.length === 0 ? (
                    <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                      Открывайте титулы в Магазине, сундуках или Колесе Фортуны — здесь отображаются только ваши титулы.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectFortuneTitle(null)}
                        className={`min-h-[40px] px-3.5 rounded-2xl border text-xs font-medium active:scale-[0.96] m3-transition ${
                          !fortuneWheelState.activeTitle
                            ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                            : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#5A5F72] dark:text-[#9FA4B5]'
                        }`}
                      >
                        Без титула
                      </button>
                      {visibleWardrobeTitles.map((title) => {
                        const active = fortuneWheelState.activeTitle === title;
                        const rarityId = getTitleRarity(title);
                        const rarityMeta = COSMETIC_RARITY_META[rarityId];
                        return (
                          <button
                            key={title}
                            type="button"
                            onClick={() => onSelectFortuneTitle(active ? null : title)}
                            className={`min-h-[40px] px-3.5 rounded-2xl border text-xs font-medium inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition ${rarityMeta.cardGlowClass} ${
                              active
                                ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                                : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-[#ECF0F9] dark:hover:bg-[#2A2E3D]'
                            }`}
                          >
                            <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span>{title}</span>
                            <RarityBadge rarity={rarityId} compact />
                            {active && <Check className="w-3.5 h-3.5" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* Owned Profile Themes ONLY */}
              <section className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-3 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Layers className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                    <h2 className="font-display text-sm sm:text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                      {uiTexts.themesTitle}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-[11px] font-mono font-semibold text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                      {uiTexts.wardrobeOpenedOf(ownedProfileThemes.length, STORE_PROFILE_THEMES.length)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenStoreStyle ?? onOpenStore}
                    style={{
                      backgroundColor: 'var(--m3-accent-soft)',
                      color: 'var(--m3-accent-ink)',
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96]"
                  >
                    <StoreBrandIcon className="w-3.5 h-3.5" />
                    <span>{uiTexts.toStoreBtn}</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onEquipProfileTheme?.(null)}
                    className={`min-h-[40px] px-3.5 rounded-2xl border text-xs font-medium active:scale-[0.96] m3-transition ${
                      !profile.activeProfileThemeId
                        ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                        : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#5A5F72] dark:text-[#9FA4B5]'
                    }`}
                  >
                    Стандартная тема
                  </button>
                  {visibleWardrobeThemes.map((themeItem) => {
                    const equipped = profile.activeProfileThemeId === themeItem.id;
                    const rarityId = getProfileThemeRarity(
                      themeItem.id,
                      themeItem.rarity,
                      themeItem.tokenPrice
                    );
                    const rarityMeta = COSMETIC_RARITY_META[rarityId];
                    return (
                      <button
                        key={themeItem.id}
                        type="button"
                        onClick={() => onEquipProfileTheme?.(equipped ? null : themeItem.id)}
                        className={`min-h-[40px] px-3.5 rounded-2xl border flex items-center gap-2 text-xs font-medium active:scale-[0.96] m3-transition ${rarityMeta.cardGlowClass} ${
                          equipped
                            ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                            : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#1A1C22] dark:text-[#E6E1E5]'
                        }`}
                      >
                        <span
                          style={{ background: themeItem.bannerGradient }}
                          className="w-4 h-4 rounded-full shrink-0 border border-white/40"
                        />
                        <span>{themeItem.name}</span>
                        <RarityBadge rarity={rarityId} compact />
                        {equipped && <Check className="w-3.5 h-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Owned Nickname Colors ONLY */}
              {onEquipNicknameColor && (
                <section className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-3 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                      <h2 className="font-display text-sm sm:text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                        {uiTexts.nickColorsTitle}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-[11px] font-mono font-semibold text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                        {uiTexts.wardrobeOpenedOf(ownedNickColors.length, STORE_NICKNAME_COLORS.length)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenStoreStyle ?? onOpenStore}
                      style={{
                        backgroundColor: 'var(--m3-accent-soft)',
                        color: 'var(--m3-accent-ink)',
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96]"
                    >
                      <StoreBrandIcon className="w-3.5 h-3.5" />
                      <span>{uiTexts.toStoreBtn}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {visibleWardrobeNickColors.map((colorMeta) => {
                      const isDefault = colorMeta.id === 'default';
                      const isEquipped = isDefault
                        ? !profile.nicknameColorId || profile.nicknameColorId === 'default'
                        : profile.nicknameColorId === colorMeta.id;
                      const rarityId = getNicknameColorRarity(
                        colorMeta.id,
                        colorMeta.tokenPrice
                      );
                      const rarityMeta = COSMETIC_RARITY_META[rarityId];
                      return (
                        <button
                          key={colorMeta.id}
                          type="button"
                          onClick={() =>
                            onEquipNicknameColor(
                              isDefault ? null : isEquipped ? null : colorMeta.id
                            )
                          }
                          className={`min-h-[40px] px-3.5 rounded-2xl border text-xs font-medium inline-flex items-center gap-2 active:scale-[0.96] m3-transition ${rarityMeta.cardGlowClass} ${
                            isEquipped
                              ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8] font-semibold'
                              : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#1A1C22] dark:text-[#E6E1E5]'
                          }`}
                        >
                          <span
                            style={{ background: colorMeta.swatchBackground }}
                            className="w-4 h-4 rounded-full shrink-0 border border-black/15 dark:border-white/25"
                          />
                          <span>{colorMeta.name}</span>
                          <RarityBadge rarity={rarityId} compact />
                          {isEquipped && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </motion.div>
          )}

          {/* ==============================================================
              TAB 3: ИВЕНТЫ И КОЛЕСО (Season 1 Pass, Iron Crate, Wheel)
             ============================================================== */}
          {activeTab === 'events' && (
            <motion.div
              key="tab-events"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
              className="space-y-5"
            >
              {/* Season 1 Battle Pass Hero Card */}
              {onOpenSeason1Pass && (
                <section className="rounded-[28px] bg-gradient-to-br from-[#1E1B4B] via-[#4C1D95] to-[#831843] border border-fuchsia-400/40 p-5 text-white shadow-[0_14px_34px_rgba(124,58,237,0.28)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="relative shrink-0">
                        <div className="w-13 h-13 rounded-2xl border border-amber-300/45 shadow-md bg-white/10 flex items-center justify-center p-1.5">
                          <Season1PassIcon className="w-9 h-9" />
                        </div>
                        {effectiveSeason1Premium && (
                          <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#151822]/90 border border-amber-300/60 flex items-center justify-center shadow">
                            <VipBrandIcon className="w-4 h-4" />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-white">
                            {SEASON1_TITLE}
                          </span>
                          {season1Actions > 0 && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-[10.5px] font-bold text-white tabular-nums">
                              Наград/квестов: {season1Actions}
                            </span>
                          )}
                          <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10.5px] font-mono font-bold text-amber-200 tabular-nums">
                            Ур. {season1Progress.level}/{SEASON1_MAX_LEVEL}
                          </span>
                        </div>
                        <p className="text-xs text-white/80 leading-snug">
                          {SEASON1_SUBTITLE}
                        </p>
                        <div className="max-w-md pt-0.5">
                          <div className="h-2 rounded-full bg-black/35 overflow-hidden border border-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-fuchsia-400 to-cyan-300 transition-all duration-300"
                              style={{ width: `${season1Progress.percentInLevel}%` }}
                            />
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[10.5px] font-mono text-white/75 tabular-nums">
                            <span>
                              {season1Progress.isMaxLevel
                                ? 'Макс. уровень 30 достигнут!'
                                : `${season1Progress.xpIntoLevel}/${season1Progress.xpNeededInLevel} XP до ур. ${season1Progress.level + 1}`}
                            </span>
                            <span>
                              {effectiveSeason1Premium ? 'ORETM Pass активен' : 'Free + ORETM Pass'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onOpenSeason1Pass}
                      className="min-h-[46px] px-5 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-fuchsia-500 hover:brightness-110 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-lg active:scale-[0.97] transition-all shrink-0"
                    >
                      <Gift className="w-4 h-4 shrink-0" />
                      <span>Открыть Сезон 1</span>
                    </button>
                  </div>
                </section>
              )}

              {/* Iron Crate Teaser */}
              {onOpenIronCrateTeaser && (
                <section className="rounded-[28px] bg-gradient-to-r from-[#1E222D] via-[#2B2723] to-[#171B24] border border-amber-400/30 p-5 text-white shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0">
                        <IronCrateBrandIcon className="w-8 h-8" />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display text-base font-bold text-white">
                            Железный Ящик (15 000 HP)
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-[10.5px] font-bold text-amber-200">
                            Скоро · ~1 месяц
                          </span>
                        </div>
                        <p className="text-xs text-white/75 leading-snug">
                          Тизер грядущего события: боевая шкала HP, оружие против ящика и редкие награды
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onOpenIronCrateTeaser}
                      className="min-h-[44px] px-5 rounded-full bg-amber-400 hover:bg-amber-300 text-[#111318] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-md active:scale-[0.97] transition-all shrink-0"
                    >
                      <span>Смотреть превью</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>
                </section>
              )}

              {/* Permanent Social Credit Track (100 -> 100 000) */}
              {socialCreditTrackState && onClaimSocialCreditMilestone && (
                <SocialCreditTrackCard
                  currentScore={socialCreditScore}
                  trackState={socialCreditTrackState}
                  onClaimMilestone={onClaimSocialCreditMilestone}
                />
              )}

              {/* Dec 31 Construction Teaser */}
              <Dec31TeaserCard />

              {/* Secret Freiberg Quest Replay Badge (visible after unlocking final title) */}
              {fortuneWheelState?.unlockedTitles.includes('THISISNOTTHEENDYET') &&
                onOpenFreibergRpg && (
                  <section className="rounded-[28px] bg-[#151822] border border-amber-400/35 p-5 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center shrink-0 text-amber-300">
                        <Gamepad2 className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-display text-sm sm:text-base font-bold text-white">
                          ORETM: Freiberg Quest · Секрет раскрыт
                        </div>
                        <p className="text-xs text-white/75">
                          Пройден босс ОРЕТМ · Титул «THISISNOTTHEENDYET» получен
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenFreibergRpg}
                      className="min-h-[42px] px-4 rounded-full bg-amber-400 hover:bg-amber-300 text-[#111318] font-semibold text-xs shrink-0"
                    >
                      Вернуться во Фрайберг
                    </button>
                  </section>
                )}

              {/* Fortune Wheel */}
              {fortuneWheelState && onCompleteFortuneSpin && onSelectFortuneTitle && onFortuneInsufficientTokens && (
                <FortuneWheelCard
                  wheelState={fortuneWheelState}
                  tokenBalance={tokenBalance}
                  onCompleteSpin={onCompleteFortuneSpin}
                  onSelectActiveTitle={onSelectFortuneTitle}
                  onInsufficientTokens={onFortuneInsufficientTokens}
                />
              )}
            </motion.div>
          )}

          {/* ==============================================================
              TAB 4: ИНВЕНТАРЬ (Owned Chests & Breakable Jars)
             ============================================================== */}
          {activeTab === 'inventory' && (
            <motion.div
              key="tab-inventory"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
              className="space-y-5"
            >
              <div className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-11 h-11 rounded-2xl bg-sky-500/12 border border-sky-500/25 flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5 text-sky-600 dark:text-sky-300" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                      Инвентарь наград ({totalInventoryCount})
                    </h2>
                    <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                      Собранные и купленные сундуки, обычные и Титановые банки
                    </p>
                  </div>
                </div>
                {onOpenStoreChests && (
                  <button
                    type="button"
                    onClick={onOpenStoreChests}
                    style={{
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }}
                    className="min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs active:scale-[0.97]"
                  >
                    <StoreBrandIcon className="w-4 h-4" />
                    <span>Купить сундуки и банки</span>
                  </button>
                )}
              </div>

              {totalInventoryCount === 0 ? (
                <div className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-8 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-[#F3F6FC] dark:bg-[#232632] mx-auto flex items-center justify-center text-[#5A5F72] dark:text-[#9FA4B5]">
                    <Package className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                      Инвентарь пока пуст
                    </h3>
                    <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-sm mx-auto">
                      Приобретайте Сундуки, Стеклянные или Титановые Банки в Магазине — или получайте их в Адвент-календаре и Зимнем Пассе.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenStoreChests ?? onOpenStore}
                    style={{
                      backgroundColor: 'var(--m3-accent-container)',
                      color: 'var(--m3-on-accent-container)',
                    }}
                    className="min-h-[44px] px-5 rounded-full text-xs font-semibold inline-flex items-center gap-2 active:scale-[0.97]"
                  >
                    <StoreBrandIcon className="w-4 h-4" />
                    <span>{uiTexts.toStoreBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {ownedChestEntries.length > 0 && (
                    <section className="space-y-3">
                      <h3 className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8] px-1">
                        {uiTexts.chestsReadyTitle}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {ownedChestEntries.map((item) => (
                          <button
                            key={`inv-chest-${item.tier}`}
                            type="button"
                            onClick={() => onOpenStoredChest?.(item.tier)}
                            className="rounded-[24px] bg-white dark:bg-[#1B1D26] hover:bg-[#F7F9FD] dark:hover:bg-[#222633] border border-black/[0.07] dark:border-white/[0.09] p-4 flex items-center gap-3.5 text-start shadow-2xs active:scale-[0.97] m3-transition"
                          >
                            <span className="w-14 h-14 rounded-2xl bg-[#F3F6FC] dark:bg-[#232632] p-2 flex items-center justify-center shrink-0">
                              <ChestBrandIcon tier={item.tier} className="w-full h-full object-contain" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8] truncate">
                                {item.name}
                              </div>
                              <div className="text-xs font-mono font-semibold text-amber-600 dark:text-amber-300 mt-0.5 tabular-nums">
                                {uiTexts.openAction} · x{item.count}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {ownedJarEntries.length > 0 && (
                    <section className="space-y-3">
                      <h3 className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8] px-1">
                        {uiTexts.jarsReadyTitle}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {ownedJarEntries.map((jar) => (
                          <button
                            key={`inv-jar-${jar.tier}`}
                            type="button"
                            onClick={() => onOpenStoredJar?.(jar.tier)}
                            className="rounded-[24px] bg-white dark:bg-[#1B1D26] hover:bg-[#F7F9FD] dark:hover:bg-[#222633] border border-black/[0.07] dark:border-white/[0.09] p-4 flex items-center gap-3.5 text-start shadow-2xs active:scale-[0.97] m3-transition"
                          >
                            <span className="w-14 h-14 rounded-2xl bg-[#F3F6FC] dark:bg-[#232632] p-2 flex items-center justify-center shrink-0">
                              <GlassJarBrandIcon tier={jar.tier} className="w-full h-full object-contain" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8] truncate">
                                {jar.name}
                              </div>
                              <div className="text-xs font-mono font-semibold text-sky-600 dark:text-sky-300 mt-0.5 tabular-nums">
                                {uiTexts.smashAction} · x{jar.count}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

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

              <p className="font-display font-bold leading-snug tracking-tight text-[#F4F6FA] text-2xl sm:text-3xl md:text-4xl">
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

      <TriLobotryasaModal
        isOpen={triLobotryasaOpen}
        onClose={() => {
          setTriLobotryasaOpen(false);
          setNameDraft(profile.displayName || activeGoogleProfile?.name || '');
        }}
        buttonLabel="Вернуться в профиль"
      />
    </div>
  );
}
