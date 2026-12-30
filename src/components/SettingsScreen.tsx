import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  BookOpen,
  Brain,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Clapperboard,
  Clock,
  Copy,
  Cpu,
  Crown,
  Database,
  Download,
  Droplets,
  ExternalLink,
  Eye,
  EyeOff,
  FileJson,
  FileText,
  Folder,
  Gauge,
  Globe,
  HardDrive,
  Headphones,
  HelpCircle,
  History,
  Info,
  KeyRound,
  Languages,
  Laptop,
  Layers,
  Lightbulb,
  Lock,
  LockOpen,
  LogOut,
  Mail,
  MessageSquare,
  MessageSquarePlus,
  Mic,
  Monitor,
  Moon,
  MoreHorizontal,
  Newspaper,
  Palette,
  Play,
  Plug,
  Plus,
  Receipt,
  RotateCw,
  Search,
  Shield,
  ShieldCheck,
  Sliders,
  Smartphone,
  Smile,
  Sparkles,
  Square,
  SquarePen,
  Star,
  Sun,
  Tag,
  Trash2,
  Type,
  Upload,
  User,
  UserCheck,
  Users,
  Volume2,
  Wallet,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PHOTO_DAILY_LIMIT,
  VIDEO_DAILY_LIMIT,
  WEEKLY_MESSAGE_LIMIT,
  WINDOW_MESSAGE_LIMIT,
  type AiDepthOption,
  type AnimationEffectOption,
  type AnimatedBgId,
  type AnimatedBgScope,
  type ApiProvider,
  type AppSettings,
  type BubbleRadiusOption,
  type BubbleStyleOption,
  type ChatSession,
  type DailyQuota,
  type DesignSystemOption,
  type FontSizeOption,
  type IconStyleOption,
  type ImageStylePresetId,
  type KeepNote,
  type LibraryItem,
  type LoadingStyleOption,
  type LogoShapeOption,
  type ModelTier,
  type OpenRouterModelId,
  type OretmPersonaId,
  type PersonalityPreset,
  type ProjectItem,
  type RefreshRateOption,
  type ReplyAnimationOption,
  type ResponseLanguage,
  type ResponseStyle,
  type SavedPasswordItem,
  type SendAnimationOption,
  type ShellStyleOption,
  type SocialCreditSoundId,
  type ThemeMode,
  type UiDensityOption,
  type UsageStats,
  type UserExtendedProfile,
  type UserProfile,
  type VoiceModelOption,
  type VoicePersonaId,
} from '../types/chat';
import {
  SUPPORTED_LANGUAGES,
  formatTemplate,
  getLanguageMeta,
  useI18n,
} from '../i18n';
import { getFeatureI18n } from '../i18n/featureTranslations';
import { getSettingsI18n, type SettingsI18n } from '../i18n/settingsTranslations';
import {
  ACCENT_PALETTES,
  CULTURAL_COUNTRY_THEMES,
  KEBAB_TEA_THEME,
  NEW_YEAR_THEME,
  getActiveCulturalTheme,
} from '../utils/accentTheme';
import {
  APP_FONT_FAMILIES,
  FONT_FAMILY_STACKS,
  LOADING_STYLE_OPTIONS,
  getDesignSystemPresetDefaults,
  getMotionDurationSeconds,
  getMotionEaseTuple,
  normalizeLoadingStyle,
} from '../utils/appearanceEngine';
import {
  SOCIAL_CREDIT_SOUND_PRESETS,
  SOUND_PRESET_OPTIONS,
  playAppSound,
  playJarShatterSound,
  playJarTapSound,
  playRewardStingerSfx,
  playSocialCreditEventSound,
  readAudioFileAsDataUrl,
} from '../utils/soundEngine';
import { ANIMATED_BACKGROUNDS } from './AnimatedBackdrop';
import { IMAGE_STYLE_PRESETS } from '../utils/imageStyles';
import {
  VOICE_PERSONAS,
  getVoicePersonaMeta,
  getVoiceSamplePhrase,
  loadSystemVoicesAsync,
  pickBestSynthesisVoice,
  speakUtteranceWithPersona,
  stopAllVoiceAudio,
} from '../utils/voicePersonas';
import {
  PROMO_DAYS_TOTAL,
  SUBSCRIPTION_PLANS,
  TOKEN_COSTS,
  TOKEN_PACKS,
  formatConvertedEurPrice,
  formatGiftCountdown,
  getDailyGiftStatus,
  getPlanMeta,
  getRegionCurrencyMeta,
  type SubscriptionTierId,
  type TokenEconomyState,
  type TokenPackMeta,
} from '../utils/tokenEconomy';
import {
  PROMOCODES_CATALOG,
  type SocialCreditState,
} from '../utils/socialCredit';
import { GoogleLogo, ProfileAvatar } from './GoogleAuthSheet';
import { OretmLogo } from './OretmLogo';
import {
  PromocodeRedeemPanel,
  type PromocodeRedeemHandlerResult,
} from './PromocodeRedeemPanel';
import { UserAvatarDisplay } from './ProfileView';
import { RegionCurrencyList } from './RegionCurrencyPicker';
import {
  SettingsInfoSubscreens,
  type InfoSubscreenId,
} from './SettingsInfoSubscreens';
import {
  SettingsAccordionCard,
  SettingsPickerModal,
  SettingsSelectRow,
  type PickerOptionItem,
} from './SettingsPickers';
import { SocialCreditCounterBadge } from './SocialCreditBadge';
import {
  MaterialFeatureIcon,
  PlansBrandIcon,
  StoreBrandIcon,
  TokenBrandIcon,
  TokenPackBrandIcon,
  VipBrandIcon,
} from './BrandIcons';
import { TelegramIcon, ZiordrLogo } from './ZiordrLogo';
import { AiServersCard } from './AiServersCard';
import { normalizeGeminiModel } from '../utils/aiServerRouter';

export type SettingsSubscreen =
  | 'root'
  | 'account'
  | 'plans'
  | 'tokens'
  | 'promocodes'
  | 'support'
  | 'customize'
  | 'customization'
  | 'image-styles'
  | 'animations'
  | 'integrations'
  | 'memory-import'
  | 'general'
  | 'region-currency'
  | 'model'
  | 'usage'
  | 'voice'
  | 'voice-character'
  | 'voice-language'
  | 'voice-dictionary'
  | 'voice-history'
  | 'notifications'
  | 'security'
  | 'storage'
  | 'optimization'
  | 'privacy'
  | 'history'
  | InfoSubscreenId;

interface SettingsScreenProps {
  isOpen: boolean;
  onClose: () => void;
  isBlockingModalOpen?: boolean;
  initialSubscreen?: SettingsSubscreen;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  activeProfile: UserProfile | null;
  extendedProfile?: UserExtendedProfile;
  onOpenProfile?: () => void;
  onOpenGoogleAuth: () => void;
  onSignOut: () => void;
  onSignOutToAuth?: () => void;
  onDeleteAccount?: () => void;
  onOpenPremium: () => void;
  onClearAllChats: () => void;
  onClearGeneratedImages: () => void;
  onDeleteAllData: () => void;
  sessions: ChatSession[];
  library: LibraryItem[];
  projects: ProjectItem[];
  notes: KeepNote[];
  usageStats: UsageStats;
  dailyQuota: DailyQuota;
  onResetUsageStats: () => void;
  unlockedSessionIds?: string[];
  onToggleLockSession?: (sessionId: string) => void;
  tokenEconomy?: TokenEconomyState;
  onSelectRegion?: (regionId: string) => void;
  onOpenPlansOrStore?: (tab: 'plans' | 'store') => void;
  onOpenAnimatedBgStore?: () => void;
  onCheckoutPlan?: (tierId: SubscriptionTierId) => void;
  onCheckoutPack?: (pack: TokenPackMeta) => void;
  onClaimDailyGift?: () => void;
  socialCredit?: SocialCreditState;
  onRedeemPromocode?: (code: string) => PromocodeRedeemHandlerResult;
  lastLatencyMs?: number | null;
  avgLatencyMs?: number | null;
  latencyCount?: number;
  onClearTemporaryCache?: () =>
    | Promise<{ freedBytes: number }>
    | { freedBytes: number };
  backActionRef?: MutableRefObject<(() => boolean) | null>;
  onDepthChange?: (depth: number) => void;
  onTriggerAtaturkEasterEgg?: () => void;
  activeAvatarFrameId?: import('../utils/winterEventPass').AvatarFrameId | null;
  showCrown?: boolean;
  onImportFullBackup?: (payload: unknown) => { ok: boolean; message: string };
  onStartNewChat?: () => void;
  onOpenChatSearch?: () => void;
  onSelectChatSession?: (sessionId: string) => void;
}

const OPENROUTER_FREE_MODEL_IDS: OpenRouterModelId[] = [
  'openrouter/auto',
  'openrouter/free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'deepseek/deepseek-r1:free',
];

function ToggleSwitch({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className="relative min-h-[44px] min-w-[48px] flex items-center justify-center shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
    >
      <span
        dir="ltr"
        style={checked ? { backgroundColor: 'var(--m3-accent)' } : undefined}
        className={`relative w-12 h-7 rounded-full flex items-center transition-colors duration-200 ${
          checked ? '' : 'bg-[#D3D8E4] dark:bg-[#353947]'
        }`}
      >
        <span
          style={checked ? { backgroundColor: 'var(--m3-on-accent)' } : undefined}
          className={`block w-5 h-5 rounded-full shadow transition-transform duration-200 ${
            checked
              ? 'translate-x-6'
              : 'translate-x-1 bg-white dark:bg-[#121318]'
          }`}
        />
      </span>
    </button>
  );
}

function formatKb(bytes: number, s: SettingsI18n): string {
  if (bytes < 1024) return `${bytes} ${s.byteUnit}`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ${s.kbUnit}`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} ${s.mbUnit}`;
}

type IntegrationModalKind = 'email' | 'calendar' | 'contacts' | 'wallet' | 'passwords';

type PickerModalKind =
  | 'palette'
  | 'cultural-theme'
  | 'design-system'
  | 'font-family'
  | 'logo-shape'
  | 'icon-style'
  | 'bubble-style'
  | 'loading-style'
  | 'appear-anim'
  | 'send-anim'
  | 'reply-anim'
  | 'anim-effect'
  | 'refresh-rate'
  | 'app-language'
  | 'image-style'
  | 'openrouter-model'
  | 'gemini-model'
  | 'voice-persona'
  | 'voice-language'
  | 'voice-model';

function formatIntegrationPasswordCount(
  count: number,
  lang: ResponseLanguage,
  f: ReturnType<typeof getFeatureI18n>
): string {
  if (lang === 'ru') {
    const mod100 = count % 100;
    const mod10 = count % 10;
    if (mod100 >= 11 && mod100 <= 14) return `${count} ${f.integrationItemsMany}`;
    if (mod10 === 1) return `${count} ${f.integrationItemsOne}`;
    if (mod10 >= 2 && mod10 <= 4) return `${count} ${f.integrationItemsFew}`;
    return `${count} ${f.integrationItemsMany}`;
  }
  return `${count} ${count === 1 ? f.integrationItemsOne : f.integrationItemsMany}`;
}

function extractMemoryFactsFromInput(rawContent: string, fileName = ''): string[] {
  const trimmed = rawContent.trim();
  if (!trimmed) return [];

  const collected: string[] = [];
  const pushText = (candidate: string) => {
    const clean = candidate.replace(/^[-*•\d.)\s]+/, '').trim();
    if (clean.length >= 2) {
      collected.push(clean);
    }
  };

  const looksJson =
    fileName.toLowerCase().endsWith('.json') ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[');

  if (looksJson) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      const visitJson = (node: unknown, depth = 0) => {
        if (depth > 5 || node == null) return;
        if (typeof node === 'string') {
          node
            .split(/\r?\n+/)
            .forEach((line) => pushText(line));
          return;
        }
        if (Array.isArray(node)) {
          node.forEach((item) => visitJson(item, depth + 1));
          return;
        }
        if (typeof node === 'object') {
          const obj = node as Record<string, unknown>;
          const directArrayKeys = ['memoryFacts', 'memories', 'memory_items', 'facts', 'items'];
          for (const key of directArrayKeys) {
            if (Array.isArray(obj[key])) {
              (obj[key] as unknown[]).forEach((entry) => visitJson(entry, depth + 1));
              return;
            }
          }
          const directStringKeys = [
            'memory',
            'content',
            'fact',
            'text',
            'value',
            'about_user',
            'custom_instructions',
          ];
          let matchedString = false;
          for (const key of directStringKeys) {
            if (typeof obj[key] === 'string') {
              visitJson(obj[key], depth + 1);
              matchedString = true;
            }
          }
          if (!matchedString) {
            Object.values(obj).forEach((val) => {
              if (typeof val === 'string' && val.trim().length >= 4 && val.trim().length <= 400) {
                pushText(val);
              } else if (Array.isArray(val) || (val && typeof val === 'object')) {
                visitJson(val, depth + 1);
              }
            });
          }
        }
      };
      visitJson(parsed);
    } catch {
      // Fallback to plain text splitting below
    }
  }

  if (collected.length === 0) {
    const rawLines = trimmed.split(/\r?\n+/);
    rawLines.forEach((line) => {
      const stripped = line.replace(/^[-*•\d.)\s]+/, '').trim();
      if (!stripped) return;
      if (stripped.length > 90 && /[.!?]\s+/.test(stripped)) {
        stripped
          .split(/(?<=[.!?])\s+/)
          .map((sPart) => sPart.trim())
          .filter((sPart) => sPart.length >= 2)
          .forEach((sPart) => pushText(sPart));
      } else {
        pushText(stripped);
      }
    });
  }

  const seen = new Set<string>();
  return collected.filter((fact) => {
    const key = fact.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function SettingsScreen({
  isOpen,
  onClose,
  isBlockingModalOpen = false,
  initialSubscreen = 'root',
  settings,
  onUpdateSettings,
  activeProfile,
  extendedProfile,
  onOpenProfile,
  onOpenGoogleAuth,
  onSignOut,
  onSignOutToAuth,
  onDeleteAccount,
  onOpenPremium,
  onClearAllChats,
  onClearGeneratedImages,
  onDeleteAllData,
  sessions,
  library,
  projects,
  notes,
  usageStats,
  dailyQuota,
  onResetUsageStats,
  unlockedSessionIds = [],
  onToggleLockSession,
  tokenEconomy,
  onSelectRegion,
  onOpenPlansOrStore,
  onOpenAnimatedBgStore,
  onCheckoutPlan,
  onCheckoutPack,
  onClaimDailyGift,
  socialCredit,
  onRedeemPromocode,
  lastLatencyMs = null,
  avgLatencyMs = null,
  latencyCount = 0,
  onClearTemporaryCache,
  backActionRef,
  onDepthChange,
  onTriggerAtaturkEasterEgg,
  activeAvatarFrameId = null,
  showCrown = false,
  onImportFullBackup,
  onStartNewChat,
  onOpenChatSearch,
  onSelectChatSession,
}: SettingsScreenProps) {
  const { language, t, isRtl, languageMeta } = useI18n();
  const s = getSettingsI18n(language);
  const f = getFeatureI18n(language);
  const activeRegion = getRegionCurrencyMeta(tokenEconomy?.regionId);
  const activePlan = getPlanMeta(tokenEconomy?.subscriptionTier);
  const [giftNowTs, setGiftNowTs] = useState(() => Date.now());
  const giftStatus = tokenEconomy ? getDailyGiftStatus(tokenEconomy, giftNowTs) : null;
  const [subscreenStack, setSubscreenStack] = useState<SettingsSubscreen[]>(
    initialSubscreen === 'root' ? ['root'] : ['root', initialSubscreen]
  );
  const subscreen: SettingsSubscreen =
    subscreenStack[subscreenStack.length - 1] ?? 'root';
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettingsSearchBar, setShowSettingsSearchBar] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showChatHistorySearchModal, setShowChatHistorySearchModal] = useState(false);
  const [chatHistoryQuery, setChatHistoryQuery] = useState('');
  const [showNewChatModePicker, setShowNewChatModePicker] = useState(false);
  const [showMoreSettingsSections, setShowMoreSettingsSections] = useState(false);
  const [voiceLangSearch, setVoiceLangSearch] = useState('');
  const [activePickerModal, setActivePickerModal] = useState<PickerModalKind | null>(null);
  const [openCustSections, setOpenCustSections] = useState<{
    appearance: boolean;
    typography: boolean;
    motion: boolean;
  }>({
    appearance: true,
    typography: false,
    motion: false,
  });
  const [showCustPreview, setShowCustPreview] = useState(false);
  const [showAnimPreview, setShowAnimPreview] = useState(false);
  const [rootGroupOpenOverrides, setRootGroupOpenOverrides] = useState<
    Record<string, boolean>
  >({});
  const [subAccordionOverrides, setSubAccordionOverrides] = useState<
    Record<string, boolean>
  >({});
  const isSubAccordionOpen = (key: string, defaultOpen = false) =>
    subAccordionOverrides[key] ?? defaultOpen;
  const toggleSubAccordion = (key: string, defaultOpen = false) =>
    setSubAccordionOverrides((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? defaultOpen),
    }));
  const [showOpenRouterKey, setShowOpenRouterKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [newMemoryFact, setNewMemoryFact] = useState('');
  const [confirmClearChats, setConfirmClearChats] = useState(false);
  const [confirmClearImages, setConfirmClearImages] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [customOrModelMode, setCustomOrModelMode] = useState(false);
  const [animPreviewNonce, setAnimPreviewNonce] = useState(0);
  const [isTestingVoice, setIsTestingVoice] = useState(false);
  const [systemVoices, setSystemVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [dictWord, setDictWord] = useState('');
  const [dictPron, setDictPron] = useState('');
  const [isDefaultAssistantOpen, setIsDefaultAssistantOpen] = useState(false);
  const [pinEditorMode, setPinEditorMode] = useState<'idle' | 'set' | 'change'>('idle');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [showDevicesPanel, setShowDevicesPanel] = useState(false);
  const [passkeyToast, setPasskeyToast] = useState('');
  const [memoryPasteText, setMemoryPasteText] = useState('');
  const [memoryImportNotice, setMemoryImportNotice] = useState('');
  const [activeIntegrationModal, setActiveIntegrationModal] =
    useState<IntegrationModalKind | null>(null);
  const [emailModalDraft, setEmailModalDraft] = useState('');
  const [pwSiteDraft, setPwSiteDraft] = useState('');
  const [pwUserDraft, setPwUserDraft] = useState('');
  const [pwSecretDraft, setPwSecretDraft] = useState('');
  const [revealedPasswordIds, setRevealedPasswordIds] = useState<Record<string, boolean>>({});
  const [copiedPasswordId, setCopiedPasswordId] = useState<string | null>(null);
  const [supportCopiedHandle, setSupportCopiedHandle] = useState(false);
  const [supportCopiedDiag, setSupportCopiedDiag] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [isClearingTempCache, setIsClearingTempCache] = useState(false);
  const [cacheClearNotice, setCacheClearNotice] = useState<string | null>(null);
  const [customScSoundNotice, setCustomScSoundNotice] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);
  const [backupNotice, setBackupNotice] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [diagResults, setDiagResults] = useState<
    Array<{
      id: string;
      label: string;
      status: 'ok' | 'warn' | 'err';
      detail: string;
    }>
  >([]);
  const [isRunningDiag, setIsRunningDiag] = useState(false);

  const runModuleDiagnostics = async () => {
    setIsRunningDiag(true);
    playAppSound('tap');
    const items: Array<{
      id: string;
      label: string;
      status: 'ok' | 'warn' | 'err';
      detail: string;
    }> = [];

    // 1. AudioContext & Mixer
    try {
      const AudioCtor =
        typeof window !== 'undefined'
          ? window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext
          : undefined;
      if (AudioCtor) {
        const testCtx = new AudioCtor();
        const sr = testCtx.sampleRate;
        const st = testCtx.state;
        void testCtx.close().catch(() => {});
        items.push({
          id: 'audio',
          label: 'Аудиодвижок и микшер',
          status: 'ok',
          detail: `${sr} Гц (${st}) · Музыка ${Math.round((settings.musicVolume ?? 0.65) * 100)}% · Звуки ${Math.round((settings.sfxVolume ?? settings.soundVolume ?? 0.85) * 100)}%`,
        });
      } else {
        items.push({
          id: 'audio',
          label: 'Аудиодвижок и микшер',
          status: 'warn',
          detail: 'Web Audio API не поддерживается в этом браузере',
        });
      }
    } catch (err) {
      items.push({
        id: 'audio',
        label: 'Аудиодвижок и микшер',
        status: 'err',
        detail: err instanceof Error ? err.message : 'Ошибка инициализации',
      });
    }

    // 2. LocalStorage R/W
    try {
      const probeKey = '__oretm_diag_probe__';
      localStorage.setItem(probeKey, 'ok');
      const val = localStorage.getItem(probeKey);
      localStorage.removeItem(probeKey);
      const totalKb = Math.max(1, Math.round(storageSizes.totalBytes / 1024));
      items.push({
        id: 'storage',
        label: 'Хранилище LocalStorage',
        status: val === 'ok' ? 'ok' : 'err',
        detail:
          val === 'ok'
            ? `Чтение/запись исправны · Занято ${totalKb} КБ (${sessions.length} чатов)`
            : 'Сбой проверки записи',
      });
    } catch {
      items.push({
        id: 'storage',
        label: 'Хранилище LocalStorage',
        status: 'err',
        detail: 'Доступ ограничен или квота переполнена',
      });
    }

    // 3. SpeechSynthesis TTS
    try {
      const hasTts =
        typeof window !== 'undefined' && 'speechSynthesis' in window;
      const voices = hasTts ? window.speechSynthesis.getVoices().length : 0;
      items.push({
        id: 'tts',
        label: 'Синтез речи (TTS)',
        status: hasTts ? (voices > 0 ? 'ok' : 'warn') : 'warn',
        detail: hasTts
          ? voices > 0
            ? `Готово · Доступно ${voices} системных голосов`
            : 'API доступно, список голосов ещё подгружается'
          : 'SpeechSynthesis недоступен в текущей среде',
      });
    } catch {
      items.push({
        id: 'tts',
        label: 'Синтез речи (TTS)',
        status: 'warn',
        detail: 'Ошибка опроса голосов',
      });
    }

    // 4. Canvas 2D Engine (RPG & Backdrops)
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 16;
      const ctx2d = canvas.getContext('2d');
      items.push({
        id: 'canvas',
        label: 'Графика Canvas 2D (RPG и фоны)',
        status: ctx2d ? 'ok' : 'err',
        detail: ctx2d
          ? `Ускорение 2D активно · Фон: ${settings.animatedBgId} (${settings.animatedBgScope})`
          : 'Контекст 2D недоступен',
      });
    } catch {
      items.push({
        id: 'canvas',
        label: 'Графика Canvas 2D (RPG и фоны)',
        status: 'err',
        detail: 'Сбой создания 2D-контекста',
      });
    }

    // 5. Shell & CSS Variables
    try {
      const rootStyle = getComputedStyle(document.documentElement);
      const accent = rootStyle.getPropertyValue('--m3-accent').trim();
      const shell =
        document.documentElement.dataset.shellStyle || settings.shellStyle || 'material-you';
      items.push({
        id: 'theme',
        label: 'Оболочка и CSS-тема',
        status: accent ? 'ok' : 'warn',
        detail: `${
          shell === 'dola-dark'
            ? 'Dola / iOS Dark (OLED)'
            : shell === 'liquid-glass'
            ? 'Liquid Glass (iOS 26 / HyperOS 4)'
            : 'Material You (Android 15)'
        } · Акцент ${accent || 'стандарт'}`,
      });
    } catch {
      items.push({
        id: 'theme',
        label: 'Оболочка и CSS-тема',
        status: 'warn',
        detail: 'Не удалось прочитать CSS-переменные',
      });
    }

    // 6. Freiberg Quest RPG Save Integrity
    try {
      const rpgKey = Object.keys(localStorage).find((k) =>
        k.startsWith('oretm_freiberg_rpg_save_')
      );
      if (rpgKey) {
        const parsed = JSON.parse(localStorage.getItem(rpgKey) || '{}') as {
          mapId?: string;
          coins?: number;
          defeatedBossIds?: unknown[];
        };
        items.push({
          id: 'rpg',
          label: 'ORETM: Freiberg Quest RPG',
          status: 'ok',
          detail: `Сохранение найдено · Локация: ${parsed.mapId || 'freiberg'} · Побеждено боссов: ${
            Array.isArray(parsed.defeatedBossIds) ? parsed.defeatedBossIds.length : 0
          }`,
        });
      } else {
        items.push({
          id: 'rpg',
          label: 'ORETM: Freiberg Quest RPG',
          status: 'ok',
          detail: 'Чистый профиль RPG готов к первому запуску',
        });
      }
    } catch {
      items.push({
        id: 'rpg',
        label: 'ORETM: Freiberg Quest RPG',
        status: 'warn',
        detail: 'Некорректное сохранение RPG (будет восстановлено)',
      });
    }

    // 7. Server API Health (/api/geocode)
    try {
      const started = performance.now();
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 3500);
      const res = await fetch('/api/geocode?q=Freiberg', {
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      const pingMs = Math.round(performance.now() - started);
      items.push({
        id: 'api',
        label: 'Серверный шлюз /api/*',
        status: res.ok ? 'ok' : 'warn',
        detail: res.ok
          ? `Отклик ${pingMs} мс · Провайдер: ${settings.provider}`
          : `HTTP ${res.status} (${pingMs} мс)`,
      });
    } catch {
      items.push({
        id: 'api',
        label: 'Серверный шлюз /api/*',
        status: 'warn',
        detail: 'Автономный режим или таймаут локального сервера',
      });
    }

    setDiagResults(items);
    setIsRunningDiag(false);
    playAppSound('done');
  };

  useEffect(() => {
    if (!isOpen || subscreen !== 'tokens' || !giftStatus || giftStatus.available) {
      return;
    }
    const timer = window.setInterval(() => {
      setGiftNowTs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, subscreen, giftStatus]);

  useEffect(() => {
    const inVoiceScreen =
      subscreen === 'voice' ||
      subscreen === 'voice-character' ||
      subscreen === 'voice-language' ||
      subscreen === 'voice-dictionary' ||
      subscreen === 'voice-history';
    if (!isOpen || !inVoiceScreen) {
      stopAllVoiceAudio();
      setIsTestingVoice(false);
    }
  }, [isOpen, subscreen]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const syncVoices = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const list = window.speechSynthesis.getVoices();
        if (!cancelled && list.length > 0) {
          setSystemVoices(list);
        }
      }
    };
    syncVoices();
    void loadSystemVoicesAsync().then((list) => {
      if (!cancelled && list.length > 0) {
        setSystemVoices(list);
      }
    });
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
      return () => {
        cancelled = true;
        window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
      };
    }
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setSubscreenStack(
        initialSubscreen === 'root' ? ['root'] : ['root', initialSubscreen]
      );
      setSearchQuery('');
      setShowSettingsSearchBar(false);
      setShowQuickMenu(false);
      setShowChatHistorySearchModal(false);
      setChatHistoryQuery('');
      setShowNewChatModePicker(false);
      setVoiceLangSearch('');
      setActivePickerModal(null);
      setConfirmClearChats(false);
      setConfirmClearImages(false);
      setConfirmDeleteAccount(false);
      setIsDefaultAssistantOpen(false);
      setPinEditorMode('idle');
      setPinInput('');
      setPinError('');
      setShowDevicesPanel(false);
      setPasskeyToast('');
      setMemoryImportNotice('');
      setActiveIntegrationModal(null);
      setCopiedPasswordId(null);
      setCacheClearNotice(null);
      setCustomScSoundNotice(null);
    }
  }, [isOpen, initialSubscreen]);

  useEffect(() => {
    if (isOpen) {
      const isPresetOr = OPENROUTER_FREE_MODEL_IDS.includes(
        settings.openRouterModel as OpenRouterModelId
      );
      setCustomOrModelMode(!isPresetOr && Boolean(settings.openRouterModel));
    }
  }, [isOpen, settings.openRouterModel]);

  const navigateSubscreen = (next: SettingsSubscreen) => {
    playAppSound('tab');
    setSubscreenStack((prev) => {
      const current = prev[prev.length - 1] ?? 'root';
      if (current === next) return prev;
      if (next === 'root') return ['root'];
      return [...prev, next];
    });
  };

  const handleBack = () => {
    if (activePickerModal) {
      setActivePickerModal(null);
      return;
    }
    if (confirmDeleteAccount) {
      setConfirmDeleteAccount(false);
      return;
    }
    if (activeIntegrationModal) {
      setActiveIntegrationModal(null);
      return;
    }
    if (subscreenStack.length > 1) {
      setSubscreenStack((prev) => prev.slice(0, -1));
    } else {
      onClose();
    }
  };

  const handleBackRef = useRef<() => void>(() => {});
  handleBackRef.current = handleBack;

  useEffect(() => {
    if (!backActionRef) return;
    if (!isOpen) {
      backActionRef.current = null;
      return;
    }
    backActionRef.current = () => {
      if (activePickerModal) {
        setActivePickerModal(null);
        return true;
      }
      if (confirmDeleteAccount) {
        setConfirmDeleteAccount(false);
        return true;
      }
      if (activeIntegrationModal) {
        setActiveIntegrationModal(null);
        return true;
      }
      if (subscreenStack.length > 1) {
        setSubscreenStack((prev) => prev.slice(0, -1));
        return true;
      }
      return false;
    };
    return () => {
      if (backActionRef) backActionRef.current = null;
    };
  }, [
    backActionRef,
    isOpen,
    activePickerModal,
    confirmDeleteAccount,
    activeIntegrationModal,
    subscreenStack.length,
  ]);

  useEffect(() => {
    if (!onDepthChange) return;
    if (!isOpen) {
      onDepthChange(0);
      return;
    }
    const extraModal =
      activePickerModal || activeIntegrationModal || confirmDeleteAccount ? 1 : 0;
    onDepthChange(subscreenStack.length + extraModal);
  }, [
    onDepthChange,
    isOpen,
    subscreenStack.length,
    activePickerModal,
    activeIntegrationModal,
    confirmDeleteAccount,
  ]);

  useEffect(() => {
    if (!isOpen || isBlockingModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleBackRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isBlockingModalOpen]);

  const isDarkEffective =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const activePalette =
    ACCENT_PALETTES.find((p) => p.id === settings.accentColor) ?? ACCENT_PALETTES[0];
  const activePaletteLabel = s.paletteLabels[activePalette.id] ?? activePalette.label;

  const activeCulturalTheme = getActiveCulturalTheme(
    settings.responseLanguage,
    settings.autoCountryStyle
  );
  const activeCulturalMeta = activeCulturalTheme
    ? s.culturalThemes[activeCulturalTheme.language]
    : null;

  const logoShapeLabel =
    settings.logoShape === 'flower' ? s.logoShapeFlower : s.logoShapeStandard;

  const trackDir = isRtl ? 'to left' : 'to right';
  const sliderPercent = Math.round((settings.temperature / 2.0) * 100);
  const sliderTrackStyle = {
    background: isDarkEffective
      ? `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${sliderPercent}%, #2B2E3B ${sliderPercent}%, #2B2E3B 100%)`
      : `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${sliderPercent}%, #DCE2EE ${sliderPercent}%, #DCE2EE 100%)`,
  };

  const storageSizes = useMemo(() => {
    const chatsBytes = new Blob([JSON.stringify(sessions)]).size;
    const extrasBytes = new Blob([JSON.stringify({ library, projects, notes })]).size;
    const settingsBytes = new Blob([JSON.stringify(settings)]).size;
    return {
      chatsBytes,
      extrasBytes,
      settingsBytes,
      totalBytes: chatsBytes + extrasBytes + settingsBytes,
    };
  }, [sessions, library, projects, notes, settings]);

  const subscreenTitleMap: Record<SettingsSubscreen, string> = {
    root: t.settingsTitle,
    account: t.accountTitle,
    plans: 'Планы ORETM',
    tokens: 'Жетоны и Магазин',
    promocodes: 'Промокоды',
    support: 'Поддержка',
    customize: t.customizeOretmTitle,
    customization: t.customizationTitle,
    'image-styles': f.imageStylesNavTitle,
    animations: f.animationsNavTitle,
    integrations: f.integrationsTitle,
    'memory-import': f.memoryImportTitle,
    general: t.generalTitle,
    'region-currency': 'Регион и валюта цен',
    model: t.modelAndApiTitle,
    usage: t.usageLimitsTitle,
    voice: f.voiceSectionTitle,
    'voice-character': f.voiceRowVoice,
    'voice-language': f.voiceRowLanguage,
    'voice-dictionary': f.voiceRowDictionary,
    'voice-history': f.voiceRowHistory,
    notifications: t.notificationsTitle,
    security: t.securityTitle,
    storage: t.storageTitle,
    optimization: 'Оптимизация приложения',
    privacy: t.privacyPolicyTitle,
    history: t.historyDataTitle,
    news: t.newsTitle,
    'whats-new': t.whatsNewTitle,
    'chat-privacy': t.chatPrivacyTitle,
    'data-access': t.dataAccessTitle,
    'personalized-ads': t.personalizedAdsTitle,
    'privacy-policy': t.privacyPolicyTitle,
    about: t.aboutTitle,
  };

  const rootItems = useMemo(
    () => [
      {
        group: t.groupAccount,
        id: 'account-main',
        title: extendedProfile?.profilePrivate
          ? 'Скрытый профиль'
          : extendedProfile?.displayName || activeProfile?.name || 'Профиль ORETM',
        subtitle: activeProfile
          ? `${activeProfile.email} · ${activePlan.name}`
          : `Личный профиль · ${activePlan.name}`,
        keywords: 'аккаунт учетная запись google вход профиль почта account подписка тариф basic free выйти удалить',
        icon: User,
        action: () => {
          if (onOpenProfile) {
            onClose();
            onOpenProfile();
          } else {
            navigateSubscreen('account');
          }
        },
      },
      {
        group: t.groupAccount,
        id: 'account-switch',
        title: t.switchAccountTitle,
        subtitle: activeProfile ? activeProfile.email : t.guestProfile,
        keywords: 'сменить учетную запись аккаунт переключить профиль switch account',
        icon: UserCheck,
        action: onOpenGoogleAuth,
      },
      {
        group: t.groupAccount,
        id: 'plans',
        title: t.plans,
        subtitle: `${activePlan.name} · от ${formatConvertedEurPrice(5.99, activeRegion)}/мес`,
        keywords: 'планы премиум подписка тариф оплата plus premium vip plans',
        icon: Crown,
        action: () => navigateSubscreen('plans'),
      },
      {
        group: t.groupAccount,
        id: 'tokens',
        title: 'Жетоны и Магазин',
        subtitle: `${tokenEconomy?.balance ?? 0} ж.${
          giftStatus?.available ? ` · Подарок дня +${giftStatus.rewardAmount} ж.` : ''
        }`,
        keywords: 'жетоны магазин баланс подарок дня пополнение чеки tokens store gift',
        icon: Sparkles,
        action: () => navigateSubscreen('tokens'),
      },
      {
        group: t.groupAccount,
        id: 'promocodes',
        title: 'Промокоды',
        subtitle: `Соц. кредит: ${socialCredit?.score ?? 100} · Активировано: ${
          socialCredit?.redeemedCodes.length ?? 0
        }/${PROMOCODES_CATALOG.length}`,
        keywords:
          'промокод промокоды купон бонус жетоны социальный кредит social credit promo',
        icon: Tag,
        action: () => navigateSubscreen('promocodes'),
      },
      {
        group: t.groupPersonalization,
        id: 'customization',
        title: t.customizationTitle,
        subtitle: `${
          settings.shellStyle === 'dola-dark'
            ? 'Dola / iOS Dark'
            : settings.shellStyle === 'liquid-glass'
            ? 'Жидкое стекло (iOS 26 / HyperOS 4)'
            : f.designSystems[settings.designSystem].title
        } · ${f.fontFamilies[settings.fontFamily].title} · ${
          activeCulturalMeta ? activeCulturalMeta.title : activePaletteLabel
        }`,
        keywords:
          'кастомизация палитра цвет dynamic color стиль помощника material you жидкое стекло liquid glass ios 26 hyperos harmonyos живые фоны animated background шрифт интерфейса blur glow пузыри скругление плотность theme color icon',
        icon: Palette,
        action: () => navigateSubscreen('customization'),
      },
      {
        group: t.groupPersonalization,
        id: 'image-styles',
        title: f.imageStylesNavTitle,
        subtitle:
          settings.imageStylePreset === 'custom'
            ? f.imageStyleCustomTitle
            : settings.imageStylePreset !== 'none'
            ? f.imageStyleLabels[settings.imageStylePreset]?.title ?? f.imageStylesNavSubtitle
            : f.imageStylesNavSubtitle,
        keywords:
          'создать изображение стили генерации фото gif свой стиль без стиля стикеры схема хронология аниме граффити графика от руки карандаш ручка мультяшный в разрезе 3d 90-х киберпанк пиксель-арт акварель кинематографичный styles custom',
        icon: Sparkles,
        action: () => navigateSubscreen('image-styles'),
      },
      {
        group: t.groupPersonalization,
        id: 'animations',
        title: f.animationsNavTitle,
        subtitle: `${f.bubbleStyles[settings.bubbleStyle]} · ${settings.refreshRateHz} Hz`,
        keywords:
          'анимация пузырь отправление ответ плавность 60 90 120 144 гц эффект мягкий приятный плавный плоский классический блюр стекло красивые эффекты animation bubble blur glass',
        icon: Wand2,
        action: () => navigateSubscreen('animations'),
      },
      {
        group: t.groupPersonalization,
        id: 'customize',
        title: t.customizeOretmTitle,
        subtitle: [
          settings.smarterMode ? t.smarterMode : null,
          settings.humorMode ? t.humorMode : null,
          t.personalityAndStyle,
        ]
          .filter(Boolean)
          .join(' · '),
        keywords: 'настроить oretm память характер стиль инструкции интеграции поиск умнее юмор smarter humor personality',
        icon: Sliders,
        action: () => navigateSubscreen('customize'),
      },
      {
        group: t.groupPersonalization,
        id: 'integrations',
        title: f.integrationsTitle,
        subtitle: f.integrationsSubtitle,
        keywords: 'интеграции карта музыка покупки code studio заметки поиск почта календарь контакты кошелек пароли модули integrations maps music shopping email calendar contacts wallet passwords',
        icon: Plug,
        action: () => navigateSubscreen('integrations'),
      },
      {
        group: t.groupPersonalization,
        id: 'memory-import',
        title: f.memoryImportTitle,
        subtitle: `${settings.memoryFacts.length} · ${f.memoryImportSubtitle}`,
        keywords: 'импорт памяти факты перенос chatgpt gemini json текст memory import',
        icon: Upload,
        action: () => navigateSubscreen('memory-import'),
      },
      {
        group: t.groupGeneral,
        id: 'general',
        title: t.generalTitle,
        subtitle: `${languageMeta.nativeName} · ${t.nicknameLabel} · ${t.textSizeLabel}`,
        keywords: 'общие тема никнейм язык формат шрифт language rtl languages general',
        icon: Globe,
        action: () => navigateSubscreen('general'),
      },
      {
        group: t.groupGeneral,
        id: 'region-currency',
        title: 'Регион и валюта цен',
        subtitle: `${activeRegion.id.split('-')[0].toUpperCase()} · ${activeRegion.countryRu} (${activeRegion.currencyCode})`,
        keywords: 'регион страна валюта цены eur usd try kzt uah cny gbp krw jpy магазин тарифы currency region',
        icon: Globe,
        action: () => navigateSubscreen('region-currency'),
      },
      {
        group: t.groupGeneral,
        id: 'model',
        title: t.modelAndApiTitle,
        subtitle: `${
          settings.provider === 'pollinations'
            ? 'ORETM Cloud Free · Без ключа'
            : settings.provider === 'offline'
            ? 'ORETM Offline Core · Локально'
            : settings.provider === 'openrouter'
            ? `OpenRouter · ${settings.openRouterModel || 'openrouter/free'}`
            : `Gemini · ${normalizeGeminiModel(settings.model)}`
        }`,
        keywords: 'серверы ии пинг онлайн модель api openrouter ключ бесплатные gemini 2.5 pollinations offline 404 model',
        icon: Cpu,
        action: () => navigateSubscreen('model'),
      },
      {
        group: t.groupGeneral,
        id: 'usage',
        title: t.usageLimitsTitle,
        subtitle: `${t.photo}: ${dailyQuota.photoRemaining}/${PHOTO_DAILY_LIMIT} · ${t.video}: ${dailyQuota.videoRemaining}/${VIDEO_DAILY_LIMIT}`,
        keywords: 'использование лимиты статистика квота счетчики фото видео недельный usage limits quota',
        icon: Sparkles,
        action: () => navigateSubscreen('usage'),
      },
      {
        group: t.groupGeneral,
        id: 'voice',
        title: f.voiceSectionTitle,
        subtitle: `${f.voiceModels[settings.voiceModel]?.title ?? 'Live'} · ${f.voicePersonas[settings.voicePersona].title}`,
        keywords:
          'голос озвучка tts речь диктовка словарь история модель скорость тон тембр губка боб патрик робот voice pitch persona',
        icon: Mic,
        action: () => navigateSubscreen('voice'),
      },
      {
        group: t.groupGeneral,
        id: 'notifications',
        title: t.notificationsTitle,
        subtitle:
          settings.soundEffectsEnabled || settings.hapticsAndSound
            ? s.onLabel
            : s.offLabel,
        keywords: 'уведомления звуки вибрация отклик социальный кредит mp3 wav notifications',
        icon: Bell,
        action: () => navigateSubscreen('notifications'),
      },
      {
        group: t.groupGeneral,
        id: 'optimization',
        title: 'Оптимизация и диагностика',
        subtitle: `${settings.batterySaver60Hz ? 'Экономия 60 Гц' : `${settings.refreshRateHz} Гц`}${
          lastLatencyMs !== null ? ` · Отклик ${lastLatencyMs} мс` : ' · Проверка модулей и кэша'
        }`,
        keywords:
          'оптимизация кэш диагностика проверка модулей батарея экономия трафика 60 гц скорость отклика пинг длинные чаты рендер optimization cache battery latency diagnostics',
        icon: Gauge,
        action: () => navigateSubscreen('optimization'),
      },
      {
        group: t.groupNews,
        id: 'news',
        title: t.newsTitle,
        subtitle: 'ORETM AI · ZIORDR Studio',
        keywords: 'новости обновления анонсы релиз ziordr studio news',
        icon: Newspaper,
        action: () => navigateSubscreen('news'),
      },
      {
        group: t.groupNews,
        id: 'whats-new',
        title: t.whatsNewTitle,
        subtitle: `${t.mediaStudio}, Code Studio, ${t.notes}`,
        keywords: 'фишки нововведения возможности медиа студия code заметки поиск лимиты features',
        icon: Sparkles,
        action: () => navigateSubscreen('whats-new'),
      },
      {
        group: t.groupPrivacy,
        id: 'chat-privacy',
        title: t.chatPrivacyTitle,
        subtitle: settings.autoDeleteHistory
          ? `${t.chatPrivacyTitle} · ${s.onLabel}`
          : t.chatPrivacyTitle,
        keywords: 'конфиденциальность чатов автоудаление локальное хранение privacy',
        icon: ShieldCheck,
        action: () => navigateSubscreen('chat-privacy'),
      },
      {
        group: t.groupPrivacy,
        id: 'data-access',
        title: t.dataAccessTitle,
        subtitle: 'HTTPS · JSON',
        keywords: 'использование данных доступ экспорт json импорт памяти удалить все данные https data access',
        icon: Database,
        action: () => navigateSubscreen('data-access'),
      },
      {
        group: t.groupPrivacy,
        id: 'personalized-ads',
        title: t.personalizedAdsTitle,
        subtitle: settings.disablePromoRecommendations ? s.onLabel : s.offLabel,
        keywords: 'персонализированные чаты реклама рекомендации память ads',
        icon: EyeOff,
        action: () => navigateSubscreen('personalized-ads'),
      },
      {
        group: t.groupPrivacy,
        id: 'privacy-policy',
        title: t.privacyPolicyTitle,
        subtitle: 'ORETM AI · ZIORDR Studio (2026)',
        keywords: 'политика конфиденциальности документ права пользователя ziordr studio 2026 policy',
        icon: FileText,
        action: () => navigateSubscreen('privacy-policy'),
      },
      {
        group: t.groupPrivacy,
        id: 'security',
        title: t.securityTitle,
        subtitle: settings.securityPin
          ? `${f.securityPinTitle}: •••• · ${activeProfile ? activeProfile.email : t.guestProfile}`
          : activeProfile
          ? `Google (${activeProfile.email})`
          : s.guestProfileDesc,
        keywords: 'безопасность вход ключи passkey pin защита пароль mfa сеансы security',
        icon: Lock,
        action: () => navigateSubscreen('security'),
      },
      {
        group: t.groupPrivacy,
        id: 'storage',
        title: t.storageTitle,
        subtitle: formatKb(storageSizes.totalBytes, s),
        keywords: 'хранилище память кэш место очистка изображения storage',
        icon: HardDrive,
        action: () => navigateSubscreen('storage'),
      },
      {
        group: t.groupPrivacy,
        id: 'history',
        title: t.historyDataTitle,
        subtitle: `${sessions.length} · JSON`,
        keywords: 'история данные экспорт json удалить чаты history data',
        icon: History,
        action: () => navigateSubscreen('history'),
      },
      {
        group: t.groupAbout,
        id: 'support',
        title: 'Поддержка',
        subtitle: 'Telegram @ziordr_studio · Помощь и диагностика',
        keywords: 'поддержка помощь telegram ziordr studio faq диагностика support',
        icon: Headphones,
        action: () => navigateSubscreen('support'),
      },
      {
        group: t.groupAbout,
        id: 'about',
        title: t.aboutTitle,
        subtitle: 'ORETM AI v2.0 (Android 15 Edition) · ZIORDR Studio © 2026',
        keywords: 'о приложении версия v2.0 android 15 ziordr studio разработчик about',
        icon: Info,
        action: () => navigateSubscreen('about'),
      },
    ],
    [
      t,
      s,
      f,
      languageMeta.nativeName,
      activeProfile,
      onOpenGoogleAuth,
      onOpenPremium,
      activePaletteLabel,
      activeCulturalMeta,
      logoShapeLabel,
      settings.shellStyle,
      settings.designSystem,
      settings.fontFamily,
      settings.imageStylePreset,
      settings.bubbleStyle,
      settings.refreshRateHz,
      settings.smarterMode,
      settings.humorMode,
      settings.memoryFacts.length,
      settings.provider,
      settings.openRouterModel,
      settings.model,
      settings.voiceAutoRead,
      settings.voiceModel,
      settings.voiceRate,
      settings.voicePitch,
      settings.voicePersona,
      settings.voiceAutoSendOnPause,
      settings.securityPin,
      settings.hapticsAndSound,
      settings.autoDeleteHistory,
      settings.disablePromoRecommendations,
      dailyQuota.photoRemaining,
      dailyQuota.videoRemaining,
      storageSizes.totalBytes,
      sessions.length,
      activePlan.name,
      activeRegion,
      tokenEconomy?.balance,
      settings.batterySaver60Hz,
      settings.longChatOptimization,
      settings.chatWindowSize,
      lastLatencyMs,
      onOpenPlansOrStore,
      onClose,
    ]
  );

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matching = q
      ? rootItems.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.subtitle.toLowerCase().includes(q) ||
            item.keywords.toLowerCase().includes(q)
        )
      : rootItems;

    const groupsOrder = [
      t.groupAccount,
      t.groupPersonalization,
      t.groupGeneral,
      t.groupNews,
      t.groupPrivacy,
      t.groupAbout,
    ];
    return groupsOrder
      .map((g) => ({
        name: g,
        items: matching.filter((i) => i.group === g),
      }))
      .filter((g) => g.items.length > 0);
  }, [rootItems, searchQuery, t]);

  const handleExportJson = () => {
    const safeSettings = {
      ...settings,
      openRouterApiKey: '',
      customApiKey: '',
    };
    const payload = {
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      developer: 'ZIORDR Studio',
      appVersion: 'v2.6 (Liquid Glass & Material You)',
      profile: activeProfile?.email ?? 'guest',
      extendedProfile,
      settings: safeSettings,
      sessions,
      library,
      projects,
      notes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oretm-ai-backup-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    playAppSound('done');
    setBackupNotice({
      ok: true,
      message: `Резервная копия сохранена (${sessions.length} чатов, настройки и библиотека)`,
    });
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = typeof reader.result === 'string' ? reader.result : '';
        const parsed = JSON.parse(raw);
        if (onImportFullBackup) {
          const result = onImportFullBackup(parsed);
          setBackupNotice(result);
          if (result.ok) playAppSound('done');
        } else {
          setBackupNotice({
            ok: false,
            message: 'Обработчик восстановления недоступен',
          });
        }
      } catch {
        setBackupNotice({
          ok: false,
          message: 'Некорректный JSON-файл резервной копии',
        });
      }
    };
    reader.readAsText(file);
  };

  const effectiveVoiceBcp47 =
    settings.voiceLanguage === 'auto'
      ? languageMeta.bcp47
      : getLanguageMeta(settings.voiceLanguage).bcp47;
  const effectiveVoiceLangCode: ResponseLanguage =
    settings.voiceLanguage === 'auto' ? language : settings.voiceLanguage;

  const matchedSystemVoice = useMemo(
    () =>
      pickBestSynthesisVoice(
        systemVoices,
        effectiveVoiceBcp47,
        settings.voicePersona
      ),
    [systemVoices, effectiveVoiceBcp47, settings.voicePersona]
  );

  const handleTestVoice = (
    overridePersona?: VoicePersonaId,
    overrideRate?: number,
    overridePitch?: number
  ) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isTestingVoice && !overridePersona) {
      stopAllVoiceAudio();
      setIsTestingVoice(false);
      return;
    }
    const targetPersona = overridePersona ?? settings.voicePersona;
    const targetRate = overrideRate ?? settings.voiceRate;
    const targetPitch = overridePitch ?? settings.voicePitch;
    const sampleText = getVoiceSamplePhrase(targetPersona, effectiveVoiceLangCode);
    const ok = speakUtteranceWithPersona({
      text: sampleText,
      bcp47: effectiveVoiceBcp47,
      rate: targetRate,
      pitch: targetPitch,
      personaId: targetPersona,
      voiceModel: settings.voiceModel,
      dictionary: settings.voiceDictionary,
      onEnd: () => setIsTestingVoice(false),
      onError: () => setIsTestingVoice(false),
    });
    setIsTestingVoice(ok);
  };

  const winDuration = getMotionDurationSeconds(
    settings.refreshRateHz,
    settings.animationEffect
  );
  const winEase = getMotionEaseTuple(settings.animationEffect, settings.refreshRateHz);
  const winInitial =
    settings.sendAnimation === 'none'
      ? { opacity: 1, x: 0, y: 0, scale: 1 }
      : settings.sendAnimation === 'fade-scale'
      ? { opacity: 0, x: 0, y: 0, scale: 0.94 }
      : settings.sendAnimation === 'pop'
      ? { opacity: 0, x: 0, y: 12, scale: 0.94 }
      : { opacity: 0, x: isRtl ? -24 : 24, y: 0, scale: 1 };
  const winTransition =
    settings.sendAnimation === 'none'
      ? { duration: 0 }
      : settings.sendAnimation === 'pop'
      ? { type: 'spring' as const, stiffness: 420, damping: 26 }
      : { duration: winDuration, ease: winEase };

  const isDolaDark = settings.shellStyle === 'dola-dark';
  const activeNewChatMode = settings.newChatDefaultMode ?? 'chat';
  const newChatModeLabel =
    activeNewChatMode === 'map'
      ? 'Карта'
      : activeNewChatMode === 'music'
      ? 'Музыка'
      : activeNewChatMode === 'shopping'
      ? 'Товары'
      : activeNewChatMode === 'image'
      ? 'Фото'
      : 'Чат';
  const activeWorkDepthLabel =
    settings.aiDepth === 'deep'
      ? 'Глубокий'
      : settings.aiDepth === 'fast'
      ? 'Быстрый'
      : 'Сбалансированный';
  const usedStorageLabel =
    storageSizes.totalBytes < 1024 * 1024
      ? `${(storageSizes.totalBytes / 1024).toFixed(0)} KB`
      : `${(storageSizes.totalBytes / (1024 * 1024)).toFixed(1)} MB`;

  const chatSearchMatches = useMemo(() => {
    const q = chatHistoryQuery.trim().toLowerCase();
    const sorted = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted.slice(0, 20);
    return sorted
      .filter((sess) => {
        if (sess.title.toLowerCase().includes(q)) return true;
        return sess.messages.some((m) => (m.text || '').toLowerCase().includes(q));
      })
      .slice(0, 30);
  }, [sessions, chatHistoryQuery]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={winInitial}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          exit={winInitial}
          transition={winTransition}
          className={`m3-gpu fixed inset-0 z-50 flex flex-col ${
            isDolaDark
              ? 'bg-black text-[#F4F5F8]'
              : 'bg-[#EFF3FA] dark:bg-[#0B0D12] text-[#1A1C22] dark:text-[#E6E1E5]'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-screen-title"
        >
          {/* Minimal Dola / iOS Dark & Material 3 Top App Bar */}
          <header
            className={`shrink-0 min-h-[calc(3.75rem+max(16px,env(safe-area-inset-top)))] pt-[max(16px,env(safe-area-inset-top))] px-3 sm:px-5 pb-2 flex items-center relative z-20 ${
              isDolaDark
                ? 'bg-black/95'
                : 'm3-glass-bar bg-[#EFF3FA]/95 dark:bg-[#0B0D12]/95'
            }`}
          >
            <div className="mx-auto w-full max-w-2xl flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={handleBack}
                  aria-label={subscreen === 'root' ? 'Закрыть настройки' : t.back}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#1A1C22] dark:text-[#F4F5F8] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] active:scale-[0.94] transition-all shrink-0"
                >
                  {subscreen === 'root' ? (
                    <span className="flex flex-col gap-[5px] w-4.5" aria-hidden="true">
                      <span className="h-[1.8px] w-full rounded-full bg-current" />
                      <span className="h-[1.8px] w-full rounded-full bg-current" />
                    </span>
                  ) : (
                    <ArrowLeft className={`w-5 h-5 ${isRtl ? 'rotate-180' : ''}`} />
                  )}
                </button>
                <h1
                  id="settings-screen-title"
                  className={`font-display font-semibold tracking-tight text-[#111318] dark:text-[#F4F5F8] truncate ${
                    subscreen === 'root'
                      ? 'text-[17px] opacity-90'
                      : 'text-[19px]'
                  }`}
                >
                  {subscreen === 'root' ? t.settingsTitle : subscreenTitleMap[subscreen]}
                </h1>
              </div>

              {subscreen === 'root' && (
                <div className="relative flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      playAppSound('tap');
                      setShowSettingsSearchBar((v) => !v);
                      setShowQuickMenu(false);
                    }}
                    aria-label={t.searchSettings}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                      showSettingsSearchBar
                        ? 'bg-[var(--m3-accent)] text-[var(--m3-on-accent)]'
                        : 'text-[#5A5F72] dark:text-[#C4C7D4] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    <Search className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playAppSound('tap');
                      setShowQuickMenu((v) => !v);
                    }}
                    aria-label="Дополнительное меню настроек"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#1A1C22] dark:text-[#F4F5F8] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>

                  {showQuickMenu && (
                    <div
                      onMouseLeave={() => setShowQuickMenu(false)}
                      className="absolute top-11 right-0 z-40 w-60 rounded-[20px] bg-white dark:bg-[#1C1E28] border border-black/[0.08] dark:border-white/[0.1] shadow-[0_18px_45px_rgba(0,0,0,0.45)] py-1.5 overflow-hidden"
                    >
                      {[
                        {
                          label: 'Профиль и гардероб',
                          icon: User,
                          action: () => {
                            setShowQuickMenu(false);
                            if (onOpenProfile) {
                              onClose();
                              onOpenProfile();
                            } else {
                              navigateSubscreen('account');
                            }
                          },
                        },
                        {
                          label: 'Модель и API (OpenRouter)',
                          icon: Cpu,
                          action: () => {
                            setShowQuickMenu(false);
                            navigateSubscreen('model');
                          },
                        },
                        {
                          label: 'Промокоды и Соц. Кредит',
                          icon: Tag,
                          action: () => {
                            setShowQuickMenu(false);
                            navigateSubscreen('promocodes');
                          },
                        },
                        {
                          label: 'Оптимизация и диагностика',
                          icon: Gauge,
                          action: () => {
                            setShowQuickMenu(false);
                            navigateSubscreen('optimization');
                          },
                        },
                        {
                          label: 'Экспорт JSON-бэкапа',
                          icon: Download,
                          action: () => {
                            setShowQuickMenu(false);
                            handleExportJson();
                          },
                        },
                      ].map((qItem) => {
                        const QIcon = qItem.icon;
                        return (
                          <button
                            key={qItem.label}
                            type="button"
                            onClick={qItem.action}
                            className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-start text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition-colors"
                          >
                            <QIcon className="w-4 h-4 text-[#7B8194] shrink-0" />
                            <span className="truncate">{qItem.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </header>

          {/* Optional expandable Settings Search Bar */}
          {subscreen === 'root' && (showSettingsSearchBar || searchQuery.trim().length > 0) && (
            <div className="shrink-0 px-3.5 sm:px-5 pb-2">
              <div className="mx-auto w-full max-w-2xl relative flex items-center">
                <Search
                  className={`w-4 h-4 text-[#5A5F72] dark:text-[#8E93A6] absolute pointer-events-none ${
                    isRtl ? 'right-4' : 'left-4'
                  }`}
                />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchSettings}
                  aria-label={t.searchSettings}
                  className={`w-full h-11 rounded-[16px] bg-white dark:bg-[#161822] border border-black/[0.08] dark:border-white/[0.09] text-[14.5px] text-[#1A1C22] dark:text-[#F4F5F8] placeholder:text-[#6B7185] dark:placeholder:text-[#7E8496] focus:outline-none focus:border-[var(--m3-accent)] ${
                    isRtl ? 'pr-10 pl-10' : 'pl-10 pr-10'
                  }`}
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.clear}
                    className={`absolute w-8 h-8 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10 ${
                      isRtl ? 'left-2' : 'right-2'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSettingsSearchBar(false)}
                    aria-label="Скрыть поиск"
                    className={`absolute w-8 h-8 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10 ${
                      isRtl ? 'left-2' : 'right-2'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Scrollable Settings Body */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 sm:px-5 pt-2 pb-[max(1.75rem,env(safe-area-inset-bottom))] chat-scroll">
            <div className="mx-auto w-full max-w-2xl min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={subscreen}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
                  className="space-y-4"
                >
              {/* ROOT SETTINGS VIEW (Dola / iOS Dark Clean Grouped Islands) */}
              {subscreen === 'root' && (
                <>
                  {searchQuery.trim() ? (
                    filteredGroups.length === 0 ? (
                      <div className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.06] dark:border-white/[0.06] p-8 text-center text-sm text-[#5A5F72] dark:text-[#9FA4B5]">
                        {t.nothingFound}
                      </div>
                    ) : (
                      filteredGroups.map((group) => (
                        <section key={group.name} className="space-y-1.5">
                          <div className="px-2 text-xs font-semibold text-[#5A5F72] dark:text-[#8A90A2]">
                            {group.name}
                          </div>
                          <div className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.06] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                            {group.items.map((item) => {
                              const Icon = item.icon;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={item.action}
                                  className="w-full px-4 py-3.5 min-h-[58px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.04] transition-colors"
                                >
                                  <div className="flex items-center gap-3.5 min-w-0">
                                    <span className="w-8 h-8 rounded-[10px] bg-sky-500/15 text-sky-500 dark:text-sky-400 flex items-center justify-center shrink-0">
                                      <Icon className="w-4 h-4" />
                                    </span>
                                    <div className="min-w-0">
                                      <div className="text-[14.5px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                                        {item.title}
                                      </div>
                                      <div className="text-xs text-[#5A5F72] dark:text-[#8A90A2] truncate">
                                        {item.subtitle}
                                      </div>
                                    </div>
                                  </div>
                                  <ChevronRight className={`w-4 h-4 text-[#787E90] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                                </button>
                              );
                            })}
                          </div>
                        </section>
                      ))
                    )
                  ) : (
                    <div className="space-y-3.5">
                      {/* AI SERVERS CARD: Live ping + quick switch */}
                      <AiServersCard
                        settings={settings}
                        onUpdateSettings={onUpdateSettings}
                        compact
                        onOpenFullModelSettings={() => navigateSubscreen('model')}
                      />

                      {/* GROUP 1: Подписка + Управление планами и кредитами */}
                      <section className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => navigateSubscreen('plans')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] active:bg-black/[0.04] dark:active:bg-white/[0.06] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-[#646B7A] to-[#4A505D] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <Sparkles className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Подписка
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[13.5px] text-[#7D8394] dark:text-[#8E94A4]">
                              {activePlan.id === 'basic' ? 'Повысить уровень' : activePlan.name}
                            </span>
                            <ChevronRight className={`w-4 h-4 text-[#6E7485] ${isRtl ? 'rotate-180' : ''}`} />
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigateSubscreen('tokens')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] active:bg-black/[0.04] dark:active:bg-white/[0.06] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#1677FF] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <Gauge className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Управление планами и кредитами
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[12.5px] font-mono text-[#7D8394] dark:text-[#8E94A4] tabular-nums">
                              {tokenEconomy?.balance ?? 0} ж.
                            </span>
                            <ChevronRight className={`w-4 h-4 text-[#6E7485] ${isRtl ? 'rotate-180' : ''}`} />
                          </div>
                        </button>
                      </section>

                      {/* GROUP 2: Голос, Размер текста и тема, Память, Notifications */}
                      <section className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => navigateSubscreen('voice')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#7B61FF] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <Volume2 className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Голос
                            </span>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-[#6E7485] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => navigateSubscreen('customization')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#7A8190] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <span className="text-[11px] font-bold tracking-tighter">AA</span>
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Размер текста и тема
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[12.5px] text-[#7D8394] dark:text-[#8E94A4]">
                              {settings.shellStyle === 'dola-dark'
                                ? 'Dola Dark'
                                : settings.shellStyle === 'liquid-glass'
                                ? 'Liquid Glass'
                                : 'Material 3'}
                            </span>
                            <ChevronRight className={`w-4 h-4 text-[#6E7485] ${isRtl ? 'rotate-180' : ''}`} />
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigateSubscreen('customize')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#1D84FF] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <Brain className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Память
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[13.5px] text-[#7D8394] dark:text-[#8E94A4]">
                              {settings.memoryEnabled ? 'Вкл.' : 'Выкл.'}
                              {settings.memoryFacts.length > 0
                                ? ` · ${settings.memoryFacts.length}`
                                : ''}
                            </span>
                            <ChevronRight className={`w-4 h-4 text-[#6E7485] ${isRtl ? 'rotate-180' : ''}`} />
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigateSubscreen('notifications')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#7B61FF] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <Bell className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Уведомления и звук
                            </span>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-[#6E7485] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                        </button>
                      </section>

                      {/* GROUP 3: Начать новый чат + Поиск по истории чата */}
                      <section className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => {
                            playAppSound('tap');
                            onStartNewChat?.();
                            onClose();
                          }}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#218BFF] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <MessageSquarePlus className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Начать новый чат
                            </span>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-[#6E7485] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            playAppSound('tap');
                            setChatHistoryQuery('');
                            setShowChatHistorySearchModal(true);
                          }}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#218BFF] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <Search className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Поиск по истории чата
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[12.5px] text-[#7D8394] dark:text-[#8E94A4]">
                              {sessions.length}
                            </span>
                            <ChevronRight className={`w-4 h-4 text-[#6E7485] ${isRtl ? 'rotate-180' : ''}`} />
                          </div>
                        </button>
                      </section>

                      {/* GROUP 4: Начинать новый чат при запуске, Начать новый чат в, Режим «Работа» */}
                      <section className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        <div className="w-full px-4 py-2.5 min-h-[56px] flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#218BFF] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <SquarePen className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] leading-snug">
                              Начинать новый чат при запуске
                            </span>
                          </div>
                          <ToggleSwitch
                            checked={Boolean(settings.startWithNewChat)}
                            label="Начинать новый чат при запуске"
                            onToggle={() => {
                              playAppSound('tap');
                              onUpdateSettings({
                                startWithNewChat: !settings.startWithNewChat,
                              });
                            }}
                          />
                        </div>

                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => {
                              playAppSound('tap');
                              setShowNewChatModePicker((v) => !v);
                            }}
                            className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <span className="w-8 h-8 rounded-[10px] bg-[#218BFF] text-white flex items-center justify-center shrink-0 shadow-xs">
                                <Zap className="w-4 h-4" />
                              </span>
                              <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                                Начать новый чат в
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0 text-[13.5px] text-[#7D8394] dark:text-[#8E94A4]">
                              <span>{newChatModeLabel}</span>
                              <ChevronsUpDown className="w-3.5 h-3.5" />
                            </div>
                          </button>

                          {showNewChatModePicker && (
                            <div className="px-4 pb-3 pt-1 flex flex-wrap gap-1.5 border-t border-black/[0.04] dark:border-white/[0.05] bg-black/[0.02] dark:bg-white/[0.02]">
                              {(
                                [
                                  { id: 'chat', label: 'Чат' },
                                  { id: 'map', label: 'Карта' },
                                  { id: 'music', label: 'Музыка' },
                                  { id: 'shopping', label: 'Товары' },
                                  { id: 'image', label: 'Фото' },
                                ] as const
                              ).map((m) => {
                                const selected = activeNewChatMode === m.id;
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => {
                                      playAppSound('tab');
                                      onUpdateSettings({ newChatDefaultMode: m.id });
                                      setShowNewChatModePicker(false);
                                    }}
                                    style={
                                      selected
                                        ? {
                                            backgroundColor: 'var(--m3-accent)',
                                            color: 'var(--m3-on-accent)',
                                          }
                                        : undefined
                                    }
                                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                                      selected
                                        ? ''
                                        : 'bg-[#EEF1F7] dark:bg-[#232635] text-[#1A1C22] dark:text-[#DCE0EC]'
                                    }`}
                                  >
                                    {m.label}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => navigateSubscreen('model')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#1677FF] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <Briefcase className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Режим «Работа»
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[13px] text-[#7D8394] dark:text-[#8E94A4]">
                              {activeWorkDepthLabel}
                            </span>
                            <ChevronRight className={`w-4 h-4 text-[#6E7485] ${isRtl ? 'rotate-180' : ''}`} />
                          </div>
                        </button>
                      </section>

                      {/* GROUP 5: Стиль интерфейса (быстрое переключение) */}
                      <section className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.05] dark:border-white/[0.06] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between px-1">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#6E7485] dark:text-[#8A90A2]">
                            Стиль интерфейса
                          </span>
                          <span className="text-[11px] text-[#7D8394] dark:text-[#8E94A4]">
                            3 оболочки
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              { id: 'dola-dark' as ShellStyleOption, label: 'Dola Dark' },
                              { id: 'material-you' as ShellStyleOption, label: 'Material 3' },
                              { id: 'liquid-glass' as ShellStyleOption, label: 'Liquid Glass' },
                            ] as const
                          ).map((st) => {
                            const active = (settings.shellStyle ?? 'material-you') === st.id;
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => {
                                  playAppSound('tab');
                                  if (st.id === 'dola-dark') {
                                    onUpdateSettings({
                                      shellStyle: 'dola-dark',
                                      designSystem: 'material-you',
                                      theme: 'dark',
                                      glassBlur: true,
                                    });
                                  } else if (st.id === 'liquid-glass') {
                                    onUpdateSettings({
                                      shellStyle: 'liquid-glass',
                                      designSystem: 'ios-liquid-glass',
                                      glassBlur: true,
                                      blurAmount: Math.max(24, settings.blurAmount ?? 24),
                                      glowEffect: true,
                                    });
                                  } else {
                                    onUpdateSettings({
                                      shellStyle: 'material-you',
                                      designSystem: 'material-you',
                                    });
                                  }
                                }}
                                style={
                                  active
                                    ? {
                                        backgroundColor: 'var(--m3-accent)',
                                        color: 'var(--m3-on-accent)',
                                      }
                                    : undefined
                                }
                                className={`min-h-[38px] px-2 rounded-[14px] text-[12px] font-semibold transition-all active:scale-[0.97] ${
                                  active
                                    ? 'shadow-xs'
                                    : 'bg-[#F0F3FA] dark:bg-[#222533] text-[#1A1C22] dark:text-[#D5D9E6] hover:bg-black/[0.06] dark:hover:bg-white/[0.08]'
                                }`}
                              >
                                {st.label}
                              </button>
                            );
                          })}
                        </div>
                      </section>

                      {/* GROUP 6: Хранилище библиотеки */}
                      <section className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => navigateSubscreen('storage')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#218BFF] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <Folder className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8]">
                              Хранилище библиотеки
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[13px] font-mono text-[#7D8394] dark:text-[#8E94A4] tabular-nums">
                              {usedStorageLabel} / 10 GB
                            </span>
                            <ChevronRight className={`w-4 h-4 text-[#6E7485] ${isRtl ? 'rotate-180' : ''}`} />
                          </div>
                        </button>
                      </section>

                      {/* GROUP 7: Приватность, Помощь, О приложении, Telegram ZIORDR Studio */}
                      <section className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => navigateSubscreen('privacy')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#10B981] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <ShieldCheck className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Разрешения и приватность
                            </span>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-[#6E7485] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => navigateSubscreen('support')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#0EA5E9] text-white flex items-center justify-center shrink-0 shadow-xs">
                              <HelpCircle className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Помощь и обратная связь
                            </span>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-[#6E7485] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => navigateSubscreen('about')}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <OretmLogo size={32} shape={settings.logoShape} withBadgeBackground />
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              О приложении ORETM AI
                            </span>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-[#6E7485] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                        </button>

                        <a
                          href="https://t.me/ziordr_studio"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <ZiordrLogo size={32} />
                            <span className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                              Telegram ZIORDR Studio
                            </span>
                          </div>
                          <span className="w-7 h-7 rounded-full bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
                            <TelegramIcon className="w-3.5 h-3.5" />
                          </span>
                        </a>
                      </section>

                      {/* GROUP 8: Все остальные разделы (API, Промокоды, Интеграции, Анимации, Общие, Бэкап) */}
                      <section className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => {
                            playAppSound('tap');
                            setShowMoreSettingsSections((v) => !v);
                          }}
                          className="w-full px-4 py-3 min-h-[52px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#64748B]/20 text-[#94A3B8] flex items-center justify-center shrink-0">
                              <Sliders className="w-4 h-4" />
                            </span>
                            <span className="text-[14.5px] font-medium text-[#111318] dark:text-[#E2E6F0]">
                              Модели, Промокоды, Анимации и Инструменты
                            </span>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-[#6E7485] transition-transform duration-200 ${
                              showMoreSettingsSections ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {showMoreSettingsSections && (
                          <div className="border-t border-black/[0.05] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                            {[
                              { id: 'model' as SettingsSubscreen, title: t.modelAndApiTitle, icon: Cpu },
                              { id: 'promocodes' as SettingsSubscreen, title: 'Промокоды и Соц. Кредит', icon: Tag },
                              { id: 'general' as SettingsSubscreen, title: t.generalTitle, icon: Globe },
                              { id: 'integrations' as SettingsSubscreen, title: f.integrationsTitle, icon: Plug },
                              { id: 'animations' as SettingsSubscreen, title: f.animationsNavTitle, icon: Wand2 },
                              { id: 'image-styles' as SettingsSubscreen, title: f.imageStylesNavTitle, icon: Sparkles },
                              { id: 'memory-import' as SettingsSubscreen, title: f.memoryImportTitle, icon: Upload },
                              { id: 'security' as SettingsSubscreen, title: t.securityTitle, icon: Lock },
                              { id: 'optimization' as SettingsSubscreen, title: 'Оптимизация и диагностика', icon: Gauge },
                              { id: 'history' as SettingsSubscreen, title: t.historyDataTitle, icon: History },
                            ].map((extra) => {
                              const EIcon = extra.icon;
                              return (
                                <button
                                  key={extra.id}
                                  type="button"
                                  onClick={() => navigateSubscreen(extra.id)}
                                  className="w-full px-4 py-3 min-h-[48px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                                >
                                  <span className="flex items-center gap-3 min-w-0">
                                    <EIcon className="w-4 h-4 text-[#7D8394] dark:text-[#8E94A4] shrink-0" />
                                    <span className="text-[14px] text-[#111318] dark:text-[#E8EAF2] truncate">
                                      {extra.title}
                                    </span>
                                  </span>
                                  <ChevronRight className={`w-4 h-4 text-[#6E7485] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </section>

                      {/* GROUP 9: Переключить аккаунты + Выйти */}
                      <section className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        <button
                          type="button"
                          onClick={onOpenGoogleAuth}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-black/[0.025] dark:hover:bg-white/[0.035] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-[#646B7A] text-white flex items-center justify-center shrink-0">
                              <Users className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[15px] font-medium text-[#111318] dark:text-[#F4F5F8] truncate">
                                Переключить аккаунты
                              </div>
                              <div className="text-[11.5px] text-[#7D8394] dark:text-[#8E94A4] truncate">
                                {activeProfile ? activeProfile.email : t.guestProfile}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-[#6E7485] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            if (onSignOutToAuth) {
                              onSignOutToAuth();
                            } else {
                              onSignOut();
                              onOpenGoogleAuth();
                            }
                          }}
                          className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-rose-500/[0.06] transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-8 h-8 rounded-[10px] bg-rose-500/18 text-rose-500 dark:text-rose-400 flex items-center justify-center shrink-0">
                              <LogOut className="w-4 h-4" />
                            </span>
                            <span className="text-[15px] font-semibold text-rose-600 dark:text-rose-400">
                              Выйти
                            </span>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-rose-400/70 shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                        </button>
                      </section>
                    </div>
                  )}
                </>
              )}

              {/* SUBSCREEN 0: ACCOUNT MANAGEMENT */}
              {subscreen === 'account' && (
                <div className="space-y-4">
                  <div className="rounded-[26px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-5 flex items-center gap-4">
                    {activeProfile ? (
                      <ProfileAvatar profile={activeProfile} sizeClass="w-14 h-14 text-lg" />
                    ) : (
                      <span className="m3-icon-badge w-14 h-14 rounded-full flex items-center justify-center shrink-0">
                        <User className="w-6 h-6" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                          {activeProfile ? activeProfile.name : t.guestProfile}
                        </h2>
                        <span
                          style={{
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                          }}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1"
                        >
                          {activePlan.vipBadge && <VipBrandIcon className="w-3.5 h-3.5" />}
                          <span>{activePlan.name}</span>
                        </span>
                      </div>
                      <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5">
                        {activeProfile
                          ? `${
                              activeProfile.authProvider === 'email'
                                ? 'Почта'
                                : 'Google'
                            } · ${activeProfile.email}`
                          : s.guestProfileDesc}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {tokenEconomy && (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-[11px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            <TokenBrandIcon className="w-4 h-4" />
                            <span>Баланс: {tokenEconomy.balance} жетонов</span>
                          </div>
                        )}
                        {socialCredit && (
                          <SocialCreditCounterBadge score={socialCredit.score} compact />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    {onOpenProfile && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenProfile();
                        }}
                        className="w-full px-4 py-3.5 min-h-[58px] flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span className="m3-icon-badge w-10 h-10 flex items-center justify-center shrink-0">
                            <User className="w-[18px] h-[18px]" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[14.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                              Открыть полный профиль
                            </span>
                            <span className="block text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                              Аватар, возраст, регион, «О себе» и интересы
                            </span>
                          </span>
                        </span>
                        <ChevronRight className={`w-4 h-4 text-[#8A90A2] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onOpenGoogleAuth}
                      className="w-full px-4 py-3.5 min-h-[58px] flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="m3-icon-badge w-10 h-10 flex items-center justify-center shrink-0">
                          <UserCheck className="w-[18px] h-[18px]" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[14.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                            {t.switchAccountTitle}
                          </span>
                          <span className="block text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                            Добавить профиль Google / почты или переключиться
                          </span>
                        </span>
                      </span>
                      <ChevronRight className={`w-4 h-4 text-[#8A90A2] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenPlansOrStore) {
                          onClose();
                          onOpenPlansOrStore('plans');
                        } else {
                          onOpenPremium();
                        }
                      }}
                      className="w-full px-4 py-3.5 min-h-[58px] flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          style={{
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }}
                          className="w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0"
                        >
                          <Star className="w-[18px] h-[18px]" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[14.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                            Подписки и Магазин жетонов
                          </span>
                          <span className="block text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                            {activePlan.name} · {tokenEconomy?.balance ?? 0} ж.
                          </span>
                        </span>
                      </span>
                      <ChevronRight className={`w-4 h-4 text-[#8A90A2] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        if (onSignOutToAuth) {
                          onSignOutToAuth();
                        } else {
                          onSignOut();
                          onOpenGoogleAuth();
                        }
                      }}
                      className="w-full min-h-[48px] px-4 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-sm font-semibold text-[#1A1C22] dark:text-[#F0F2F8] flex items-center justify-center gap-2 active:scale-[0.98] m3-transition"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>Выйти из аккаунта</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAccount(true)}
                      className="w-full min-h-[48px] px-4 rounded-full bg-[#FDECEA] hover:bg-[#FADBD8] dark:bg-[#49181C]/80 dark:hover:bg-[#5E1F24] border border-[#D93025]/25 text-sm font-semibold text-[#B3261E] dark:text-[#FFDAD6] flex items-center justify-center gap-2 active:scale-[0.98] m3-transition"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>Удалить аккаунт</span>
                    </button>
                  </div>
                </div>
              )}

              {/* SUBSCREEN 1: CUSTOMIZE ORETM (Compact Accordions: Память, Характер и стиль, Интеграции) */}
              {subscreen === 'customize' && (
                <div className="space-y-3">
                  {/* Память */}
                  <SettingsAccordionCard
                    title={s.memoryTitle}
                    summary={`${settings.memoryEnabled ? s.onLabel : s.offLabel} · ${settings.memoryFacts.length}`}
                    icon={<Brain className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen('customize-memory', true)}
                    onToggle={() => toggleSubAccordion('customize-memory', true)}
                  >
                    <div className="p-4 space-y-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            {s.memoryTitle}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                            {s.memoryDesc}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.memoryEnabled}
                          label={s.memoryToggleLabel}
                          onToggle={() =>
                            onUpdateSettings({ memoryEnabled: !settings.memoryEnabled })
                          }
                        />
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newMemoryFact}
                          onChange={(e) => setNewMemoryFact(e.target.value)}
                          placeholder={s.memoryPlaceholder}
                          className="flex-1 min-w-0 h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const txt = newMemoryFact.trim();
                            if (!txt) return;
                            onUpdateSettings({
                              memoryFacts: [
                                {
                                  id: `${Date.now()}`,
                                  text: txt,
                                  createdAt: Date.now(),
                                },
                                ...settings.memoryFacts,
                              ],
                            });
                            setNewMemoryFact('');
                          }}
                          style={{
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }}
                          className="h-11 px-4 rounded-2xl text-xs font-semibold flex items-center gap-1 shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                          <span>{s.add}</span>
                        </button>
                      </div>

                      {settings.memoryFacts.length > 0 && (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto chat-scroll">
                          {settings.memoryFacts.map((fact) => (
                            <div
                              key={fact.id}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#F5F7FC] dark:bg-[#232632]"
                            >
                              <span className="text-xs text-[#1A1C22] dark:text-[#E3E5EC]">
                                {fact.text}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateSettings({
                                    memoryFacts: settings.memoryFacts.filter(
                                      (f) => f.id !== fact.id
                                    ),
                                  })
                                }
                                aria-label={s.deleteFact}
                                className="p-1 text-[#7B8194] hover:text-[#D93025]"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => navigateSubscreen('memory-import')}
                        className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] hover:bg-[#E8ECF7] dark:hover:bg-[#2B2F3D] flex items-center justify-between text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Upload className="w-4 h-4" style={{ color: 'var(--m3-accent)' }} />
                          <span>{f.memoryImportTitle}</span>
                        </span>
                        <ChevronRight className={`w-4 h-4 text-[#8A90A2] ${isRtl ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  </SettingsAccordionCard>

                  {/* Характер и стиль + Режим «Умнее» и Режим юмора */}
                  <SettingsAccordionCard
                    title={t.personalityAndStyle}
                    summary={[
                      settings.personalityPreset === 'engineer'
                        ? t.presetEngineer
                        : settings.personalityPreset === 'editor'
                        ? t.presetEditor
                        : settings.personalityPreset === 'teacher'
                        ? t.presetTeacher
                        : settings.personalityPreset === 'friend'
                        ? t.presetFriend
                        : t.presetBalanced,
                      settings.smarterMode ? t.smarterMode : null,
                      settings.humorMode ? t.humorMode : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    icon={<Sliders className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen('customize-persona', false)}
                    onToggle={() => toggleSubAccordion('customize-persona', false)}
                  >
                    <div className="p-4 space-y-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            { id: 'balanced' as PersonalityPreset, label: t.presetBalanced },
                            { id: 'engineer' as PersonalityPreset, label: t.presetEngineer },
                            { id: 'editor' as PersonalityPreset, label: t.presetEditor },
                            { id: 'teacher' as PersonalityPreset, label: t.presetTeacher },
                            { id: 'friend' as PersonalityPreset, label: t.presetFriend },
                          ] as const
                        ).map((preset) => {
                          const active = settings.personalityPreset === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() =>
                                onUpdateSettings({ personalityPreset: preset.id })
                              }
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--m3-accent-container)',
                                      color: 'var(--m3-on-accent-container)',
                                    }
                                  : undefined
                              }
                              className={`min-h-[38px] px-3.5 rounded-full text-xs font-medium transition-all ${
                                active
                                  ? ''
                                  : 'bg-[#F2F4FA] dark:bg-[#232632] text-[#323746] dark:text-[#D5D9E6]'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Режим «Умнее» & Режим юмора */}
                      <div className="rounded-2xl bg-[#F5F7FC] dark:bg-[#232632] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-full bg-white dark:bg-[#1B1D26] flex items-center justify-center shrink-0 mt-0.5">
                              <Lightbulb className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                                {t.smarterMode}
                              </div>
                              <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-snug mt-0.5">
                                {t.smarterModeDesc}
                              </div>
                            </div>
                          </div>
                          <ToggleSwitch
                            checked={settings.smarterMode}
                            label={t.smarterMode}
                            onToggle={() =>
                              onUpdateSettings({ smarterMode: !settings.smarterMode })
                            }
                          />
                        </div>

                        <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-full bg-white dark:bg-[#1B1D26] flex items-center justify-center shrink-0 mt-0.5">
                              <Smile className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                                {t.humorMode}
                              </div>
                              <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-snug mt-0.5">
                                {t.humorModeDesc}
                              </div>
                            </div>
                          </div>
                          <ToggleSwitch
                            checked={settings.humorMode}
                            label={t.humorMode}
                            onToggle={() =>
                              onUpdateSettings({ humorMode: !settings.humorMode })
                            }
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                          {t.systemInstruction}
                        </label>
                        <textarea
                          rows={3}
                          value={settings.systemInstruction}
                          onChange={(e) =>
                            onUpdateSettings({ systemInstruction: e.target.value })
                          }
                          placeholder={t.systemInstructionPlaceholder}
                          className="w-full p-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm resize-none focus:outline-none"
                        />
                      </div>
                    </div>
                  </SettingsAccordionCard>

                  {/* Интеграции */}
                  <SettingsAccordionCard
                    title={f.integrationsTitle}
                    summary={`${settings.enableGrounding ? s.webSearchTitle : s.offLabel} · ${
                      settings.autoDetectImageCommand ? s.drawDetectTitle : s.offLabel
                    }`}
                    icon={<Plug className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen('customize-integrations', false)}
                    onToggle={() => toggleSubAccordion('customize-integrations', false)}
                  >
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Globe className="w-5 h-5 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                        <div className="min-w-0">
                          <div className="text-sm font-medium">{s.webSearchTitle}</div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                            {s.webSearchDesc}
                          </div>
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.enableGrounding}
                        label={s.webSearchTitle}
                        onToggle={() =>
                          onUpdateSettings({ enableGrounding: !settings.enableGrounding })
                        }
                      />
                    </div>

                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Sparkles className="w-5 h-5 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                        <div className="min-w-0">
                          <div className="text-sm font-medium">{s.drawDetectTitle}</div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                            {s.drawDetectDesc}
                          </div>
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.autoDetectImageCommand}
                        label={s.drawDetectTitle}
                        onToggle={() =>
                          onUpdateSettings({
                            autoDetectImageCommand: !settings.autoDetectImageCommand,
                          })
                        }
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => navigateSubscreen('integrations')}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#F5F7FC] dark:hover:bg-[#222531] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Plug className="w-5 h-5 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                        <div className="min-w-0">
                          <div className="text-sm font-medium">{f.integrationsTitle}</div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                            {f.integrationsSubtitle}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-[#8A90A2] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>
                  </SettingsAccordionCard>
                </div>
              )}

              {/* SUBSCREEN: CUSTOMIZATION (Compact Material You Accordions & Modal Pickers) */}
              {subscreen === 'customization' && (() => {
                const dur = getMotionDurationSeconds(
                  settings.refreshRateHz,
                  settings.animationEffect
                );
                const ease = getMotionEaseTuple(
                  settings.animationEffect,
                  settings.refreshRateHz
                );
                const previewUserInitial =
                  settings.sendAnimation === 'none'
                    ? { opacity: 1, y: 0, x: 0, scale: 1 }
                    : settings.sendAnimation === 'pop'
                    ? { opacity: 0, scale: 0.88, y: 12, x: 0 }
                    : settings.sendAnimation === 'fade-scale'
                    ? { opacity: 0, scale: 0.93, y: 0, x: 0 }
                    : settings.sendAnimation === 'glide'
                    ? { opacity: 0, x: isRtl ? -20 : 20, y: 4, scale: 1 }
                    : { opacity: 0, y: 14, x: 0, scale: 1 };
                const previewReplyInitial =
                  settings.replyAnimation === 'none'
                    ? { opacity: 1, y: 0, scale: 1 }
                    : settings.replyAnimation === 'pop'
                    ? { opacity: 0, scale: 0.92, y: 10 }
                    : settings.replyAnimation === 'fade-scale'
                    ? { opacity: 0, scale: 0.94, y: 0 }
                    : { opacity: 0, y: 10, scale: 1 };
                const previewUserTransition =
                  settings.sendAnimation === 'none'
                    ? { duration: 0 }
                    : settings.sendAnimation === 'pop'
                    ? { type: 'spring' as const, stiffness: 420, damping: 24 }
                    : { duration: dur, ease };
                const previewReplyTransition =
                  settings.replyAnimation === 'none'
                    ? { duration: 0 }
                    : settings.replyAnimation === 'pop'
                    ? { type: 'spring' as const, stiffness: 420, damping: 24, delay: 0.06 }
                    : { duration: dur, ease, delay: 0.06 };

                const effectiveBlur = settings.glassBlur ? settings.blurAmount : 0;
                const blurPercent = Math.round((effectiveBlur / 30) * 100);
                const blurTrackStyle = {
                  background: isDarkEffective
                    ? `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${blurPercent}%, #2B2E3B ${blurPercent}%, #2B2E3B 100%)`
                    : `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${blurPercent}%, #DCE2EE ${blurPercent}%, #DCE2EE 100%)`,
                };

                const activeAppearGroup: 'slide' | 'pop' | 'fade-scale' | 'none' =
                  settings.sendAnimation === 'none'
                    ? 'none'
                    : settings.sendAnimation === 'pop'
                    ? 'pop'
                    : settings.sendAnimation === 'fade-scale'
                    ? 'fade-scale'
                    : 'slide';

                const activeDsMeta = f.designSystems[settings.designSystem];
                const activeFontMeta = f.fontFamilies[settings.fontFamily];
                const activeFontStack = FONT_FAMILY_STACKS[settings.fontFamily];
                const activeThemeLabel =
                  settings.theme === 'dark'
                    ? t.themeDark
                    : settings.theme === 'light'
                    ? t.themeLight
                    : t.themeSystem;
                const activeFontSizeLabel =
                  settings.fontSize === 'small'
                    ? t.sizeSmall
                    : settings.fontSize === 'large'
                    ? t.sizeLarge
                    : t.sizeMedium;
                const activeIconStyleLabel =
                  settings.iconStyle === 'tonal'
                    ? s.iconStyleTonal
                    : settings.iconStyle === 'outlined'
                    ? s.iconStyleOutlined
                    : s.iconStyleMaterialYou;
                const isKebabThemeActive = settings.specialChatTheme === 'kebab-tea';
                const isNewYearThemeActive = settings.specialChatTheme === 'new-year';
                const activeCulturalSummary = isNewYearThemeActive
                  ? NEW_YEAR_THEME.title
                  : isKebabThemeActive
                  ? KEBAB_TEA_THEME.title
                  : settings.autoCountryStyle && activeCulturalMeta
                  ? activeCulturalMeta.title
                  : s.offLabel;

                return (
                <div className="space-y-3">
                  {/* Compact Collapsible Live Preview Strip */}
                  <div className="m3-shell-card m3-glass-surface m3-pretty-card rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] overflow-hidden shadow-[0_4px_18px_rgba(15,23,42,0.035)] dark:shadow-none m3-transition">
                    <div className="px-4 py-3 flex items-center justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowCustPreview((v) => !v)}
                        aria-expanded={showCustPreview}
                        className="flex-1 min-w-0 flex items-center gap-3 text-start focus-visible:outline-none"
                      >
                        <OretmLogo
                          size={38}
                          shape={settings.logoShape}
                          withBadgeBackground
                          className="shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[14px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                              {s.previewTitle}
                            </span>
                            <span
                              style={{
                                backgroundColor: 'var(--m3-accent-soft)',
                                color: 'var(--m3-accent-ink)',
                              }}
                              className="px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
                            >
                              {activeDsMeta.title}
                            </span>
                          </div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5">
                            {isNewYearThemeActive
                              ? `${NEW_YEAR_THEME.title} · ${settings.refreshRateHz} Hz`
                              : isKebabThemeActive
                              ? `${KEBAB_TEA_THEME.title} · ${settings.refreshRateHz} Hz`
                              : activeCulturalMeta
                              ? `${activeCulturalMeta.title} · ${settings.refreshRateHz} Hz`
                              : `${activePaletteLabel} · ${settings.refreshRateHz} Hz`}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {showCustPreview && (
                          <button
                            type="button"
                            onClick={() => setAnimPreviewNonce((n) => n + 1)}
                            style={{
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                            }}
                            aria-label={f.replayLabel}
                            className="w-9 h-9 rounded-full flex items-center justify-center active:scale-[0.94] m3-transition"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowCustPreview((v) => !v)}
                          className="min-h-[34px] px-3 rounded-full bg-[#F1F4FA] dark:bg-[#252836] text-[11.5px] font-semibold text-[#1A1C22] dark:text-[#E6E1E5] inline-flex items-center gap-1"
                        >
                          <span>{showCustPreview ? 'Скрыть' : 'Показать'}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              showCustPreview ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {showCustPreview && (
                      <div className="px-3.5 pb-3.5 pt-1">
                        <div className="m3-shell-card m3-glow-surface rounded-[20px] bg-[#F3F6FC] dark:bg-[#12141B] border border-black/[0.06] dark:border-white/[0.07] p-3 space-y-2 overflow-hidden m3-transition">
                          <div className="flex items-center justify-between gap-2">
                            <div className="inline-flex items-center p-0.5 rounded-full bg-white/85 dark:bg-[#1E212B]/85 border border-black/[0.06] dark:border-white/[0.07]">
                              <span
                                style={{
                                  backgroundColor: 'var(--m3-accent)',
                                  color: 'var(--m3-on-accent)',
                                }}
                                className="m3-accent-btn px-2.5 py-1 rounded-full text-[11px] font-semibold"
                              >
                                {s.activeTabSample}
                              </span>
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                                {s.secondTabSample}
                              </span>
                            </div>
                            <span className="text-[10.5px] font-mono text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                              {Math.round(dur * 1000)}ms · {settings.refreshRateHz}Hz
                            </span>
                          </div>

                          <motion.div
                            key={`cust-u-${animPreviewNonce}`}
                            initial={previewUserInitial}
                            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                            transition={previewUserTransition}
                            className="m3-gpu flex justify-end"
                          >
                            <div
                              style={{
                                backgroundColor: 'var(--m3-accent-container)',
                                color: 'var(--m3-on-accent-container)',
                              }}
                              className="relative m3-user-bubble max-w-[85%] px-3 py-1.5 text-xs font-medium shadow-xs m3-transition"
                            >
                              {s.sampleBubbleText}
                            </div>
                          </motion.div>

                          <motion.div
                            key={`cust-a-${animPreviewNonce}`}
                            initial={previewReplyInitial}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={previewReplyTransition}
                            className="m3-gpu flex justify-start"
                          >
                            <div className="relative m3-ai-surface m3-shell-card max-w-[85%] bg-white dark:bg-[#1E212B] border border-black/[0.06] dark:border-white/[0.08] px-3 py-1.5 text-xs text-[#1A1C22] dark:text-[#E6E1E5] shadow-xs m3-transition">
                              ORETM AI · {f.bubbleStyles[settings.bubbleStyle]}
                            </div>
                          </motion.div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Shell Switcher: 3 Interface Styles */}
                  <div className="m3-shell-card m3-glass-surface rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-3 shadow-[0_4px_18px_rgba(15,23,42,0.035)] dark:shadow-none">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                          <Droplets className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[14px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            Стиль интерфейса
                          </div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5]">
                            Выберите оболочку: Dola / iOS Dark, Google Material 3 или Liquid Glass
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          {
                            id: 'dola-dark' as ShellStyleOption,
                            title: 'Dola / iOS Dark',
                            subtitle: 'Глубокий тёмный OLED и скруглённые острова',
                          },
                          {
                            id: 'material-you' as ShellStyleOption,
                            title: 'Google Material 3',
                            subtitle: 'Фирменный стиль Gemini и Android 15',
                          },
                          {
                            id: 'liquid-glass' as ShellStyleOption,
                            title: 'Liquid Glass',
                            subtitle: 'iOS 26 / HyperOS 4 · Стекло и блики',
                          },
                        ] as const
                      ).map((sh) => {
                        const active =
                          (settings.shellStyle ?? 'material-you') === sh.id;
                        return (
                          <button
                            key={sh.id}
                            type="button"
                            onClick={() => {
                              playAppSound('tab');
                              if (sh.id === 'dola-dark') {
                                onUpdateSettings({
                                  shellStyle: 'dola-dark',
                                  designSystem: 'material-you',
                                  theme: 'dark',
                                  glassBlur: true,
                                });
                              } else if (sh.id === 'liquid-glass') {
                                onUpdateSettings({
                                  shellStyle: 'liquid-glass',
                                  designSystem: 'ios-liquid-glass',
                                  glassBlur: true,
                                  blurAmount: Math.max(24, settings.blurAmount ?? 24),
                                  glowEffect: true,
                                });
                              } else {
                                onUpdateSettings({
                                  shellStyle: 'material-you',
                                  designSystem: 'material-you',
                                });
                              }
                            }}
                            style={
                              active
                                ? {
                                    backgroundColor: 'var(--m3-accent-container)',
                                    color: 'var(--m3-on-accent-container)',
                                    borderColor: 'var(--m3-accent)',
                                  }
                                : undefined
                            }
                            className={`p-3 rounded-[18px] border text-start transition-all active:scale-[0.98] ${
                              active
                                ? 'shadow-xs font-semibold'
                                : 'bg-[#F4F6FB] dark:bg-[#222531] border-black/[0.05] dark:border-white/[0.07] text-[#111318] dark:text-[#F0F2F8]'
                            }`}
                          >
                            <div className="text-xs font-semibold truncate">{sh.title}</div>
                            <div className="text-[10.5px] opacity-75 mt-0.5 leading-snug">
                              {sh.subtitle}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* ACCORDION 1: Внешний вид и цвета */}
                  <SettingsAccordionCard
                    title="Внешний вид и цвета"
                    summary={`${activeThemeLabel} · ${
                      isNewYearThemeActive
                        ? NEW_YEAR_THEME.title
                        : isKebabThemeActive
                        ? KEBAB_TEA_THEME.title
                        : activeCulturalMeta && settings.autoCountryStyle
                        ? activeCulturalMeta.title
                        : activePaletteLabel
                    }`}
                    icon={<Palette className="w-[18px] h-[18px]" />}
                    isOpen={openCustSections.appearance}
                    onToggle={() =>
                      setOpenCustSections((prev) => ({
                        ...prev,
                        appearance: !prev.appearance,
                      }))
                    }
                  >
                    {/* Theme Mode Segmented Control */}
                    <div className="px-4 py-3 space-y-2">
                      <div className="text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                        {t.appearanceLabel}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[18px] bg-[#EEF1F7] dark:bg-[#14151B]">
                        {(
                          [
                            { id: 'system' as ThemeMode, label: t.themeSystem, icon: Monitor },
                            { id: 'dark' as ThemeMode, label: t.themeDark, icon: Moon },
                            { id: 'light' as ThemeMode, label: t.themeLight, icon: Sun },
                          ] as const
                        ).map((opt) => {
                          const Icon = opt.icon;
                          const active = settings.theme === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onUpdateSettings({ theme: opt.id })}
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                                  : undefined
                              }
                              className={`flex items-center justify-center gap-1.5 min-h-[38px] rounded-[13px] text-xs font-semibold transition-all ${
                                active
                                  ? 'shadow-xs'
                                  : 'text-[#5A5F72] dark:text-[#969AA8]'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Живые анимированные фоны (платные, открываются в Магазине) */}
                    {(() => {
                      const ownedItemIds = tokenEconomy?.ownedItemIds ?? [];
                      const activeBgId = settings.animatedBgId ?? 'aurora-live';
                      const activeBgOwned = ownedItemIds.includes(`animatedbg:${activeBgId}`);
                      const effectiveScope: AnimatedBgScope = activeBgOwned
                        ? settings.animatedBgScope ?? 'off'
                        : 'off';

                      return (
                        <div className="px-4 py-3.5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="min-w-0">
                              <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                                Живые анимированные фоны
                              </div>
                              <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5]">
                                Включаются только купленные в Магазине фоны (за Жетоны, Оретмики или €)
                              </div>
                            </div>
                            {onOpenAnimatedBgStore && (
                              <button
                                type="button"
                                onClick={() => {
                                  playAppSound('tap');
                                  onOpenAnimatedBgStore();
                                }}
                                className="min-h-[32px] px-3 rounded-full bg-[var(--m3-accent-soft)] text-[11px] font-bold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1 shrink-0 active:scale-[0.97]"
                              >
                                <StoreBrandIcon className="w-3.5 h-3.5" />
                                <span>В Магазин</span>
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            {ANIMATED_BACKGROUNDS.map((bg) => {
                              const owned = ownedItemIds.includes(`animatedbg:${bg.id}`);
                              const active = owned && activeBgId === bg.id && effectiveScope !== 'off';
                              return (
                                <button
                                  key={bg.id}
                                  type="button"
                                  onClick={() => {
                                    playAppSound('tap');
                                    if (!owned) {
                                      onOpenAnimatedBgStore?.();
                                      return;
                                    }
                                    onUpdateSettings({
                                      animatedBgId: bg.id as AnimatedBgId,
                                      animatedBgScope:
                                        settings.animatedBgScope === 'off'
                                          ? 'system'
                                          : settings.animatedBgScope,
                                    });
                                  }}
                                  style={
                                    active
                                      ? {
                                          borderColor: 'var(--m3-accent)',
                                          backgroundColor: 'var(--m3-accent-soft)',
                                        }
                                      : undefined
                                  }
                                  className={`px-2.5 py-2 rounded-2xl border text-start transition-all ${
                                    active
                                      ? 'font-semibold shadow-2xs'
                                      : owned
                                      ? 'bg-[#F4F6FB] dark:bg-[#222531] border-black/[0.05] dark:border-white/[0.07]'
                                      : 'bg-[#F4F6FB]/75 dark:bg-[#1B1D26] border-black/[0.05] dark:border-white/[0.06] opacity-85 hover:opacity-100'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <span
                                        className="w-2.5 h-2.5 rounded-full shrink-0"
                                        style={{ backgroundColor: bg.previewAccent }}
                                      />
                                      <span className="text-xs font-semibold truncate text-[#111318] dark:text-[#F0F2F8]">
                                        {bg.name}
                                      </span>
                                    </div>
                                    {!owned && (
                                      <Lock className="w-3 h-3 text-[#7B8194] shrink-0" />
                                    )}
                                  </div>
                                  <div className="text-[10px] text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5 tabular-nums">
                                    {owned
                                      ? bg.subtitle
                                      : `Магазин: ${bg.priceTokens} ж. / ${bg.priceOretmiki} Ор.`}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                          <div className="grid grid-cols-4 gap-1 p-1 rounded-[16px] bg-[#EEF1F7] dark:bg-[#14151B]">
                            {(
                              [
                                { id: 'off' as AnimatedBgScope, label: 'Выкл' },
                                { id: 'profile' as AnimatedBgScope, label: 'Профиль' },
                                { id: 'chat' as AnimatedBgScope, label: 'Чат' },
                                { id: 'system' as AnimatedBgScope, label: 'Везде' },
                              ] as const
                            ).map((sc) => {
                              const active = effectiveScope === sc.id;
                              const lockedScope = sc.id !== 'off' && !activeBgOwned;
                              return (
                                <button
                                  key={sc.id}
                                  type="button"
                                  onClick={() => {
                                    if (lockedScope) {
                                      playAppSound('tap');
                                      onOpenAnimatedBgStore?.();
                                      return;
                                    }
                                    onUpdateSettings({ animatedBgScope: sc.id });
                                  }}
                                  style={
                                    active
                                      ? {
                                          backgroundColor: 'var(--m3-accent)',
                                          color: 'var(--m3-on-accent)',
                                        }
                                      : undefined
                                  }
                                  className={`min-h-[34px] rounded-[12px] text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-all ${
                                    active
                                      ? 'shadow-xs'
                                      : lockedScope
                                      ? 'text-[#7B8194] opacity-70'
                                      : 'text-[#5A5F72] dark:text-[#969AA8]'
                                  }`}
                                >
                                  {lockedScope && <Lock className="w-2.5 h-2.5 shrink-0" />}
                                  <span>{sc.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Compact Dynamic Color Palette Picker Row */}
                    <SettingsSelectRow
                      label={s.dynamicColorTitle}
                      description={s.dynamicColorDesc}
                      valueText={activePaletteLabel}
                      swatchHex={activePalette.swatchHex}
                      onClick={() => setActivePickerModal('palette')}
                    />

                    {/* Cultural Country Theme Toggle + Single Compact Dropdown Row */}
                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                          <Globe className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                            {s.languageThemeTitle}
                          </div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] leading-snug">
                            {s.languageThemeDesc}
                          </div>
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.autoCountryStyle}
                        label={s.languageThemeTitle}
                        onToggle={() =>
                          onUpdateSettings({
                            autoCountryStyle: !settings.autoCountryStyle,
                            specialChatTheme: !settings.autoCountryStyle
                              ? null
                              : settings.specialChatTheme,
                          })
                        }
                      />
                    </div>

                    <SettingsSelectRow
                      label="Стиль оформления"
                      description={
                        isNewYearThemeActive
                          ? NEW_YEAR_THEME.subtitle
                          : isKebabThemeActive
                          ? KEBAB_TEA_THEME.subtitle
                          : activeCulturalTheme && activeCulturalMeta
                          ? activeCulturalMeta.subtitle
                          : 'Выберите тему страны, Новогоднюю тему или эксклюзив'
                      }
                      valueText={activeCulturalSummary}
                      swatchHex={
                        isNewYearThemeActive
                          ? NEW_YEAR_THEME.swatchHex
                          : isKebabThemeActive
                          ? KEBAB_TEA_THEME.swatchHex
                          : settings.autoCountryStyle && activeCulturalTheme
                          ? activeCulturalTheme.swatchHex
                          : undefined
                      }
                      onClick={() => setActivePickerModal('cultural-theme')}
                    />

                    {/* Quick Toggle Row for New Year Festive Theme */}
                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          style={{ backgroundColor: NEW_YEAR_THEME.swatchHex }}
                          className="w-9 h-9 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-2xs"
                        >
                          <Sparkles className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                            Новогодняя тема
                          </div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] leading-snug">
                            Зимняя ночь, хвойно-золотой глянец и падающий снег
                          </div>
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={isNewYearThemeActive}
                        label="Новогодняя тема"
                        onToggle={() =>
                          onUpdateSettings({
                            specialChatTheme: isNewYearThemeActive ? null : 'new-year',
                            autoCountryStyle: false,
                          })
                        }
                      />
                    </div>
                  </SettingsAccordionCard>

                  {/* ACCORDION 2: Стиль и шрифты */}
                  <SettingsAccordionCard
                    title="Стиль и шрифты"
                    summary={`${activeDsMeta.title} · ${activeFontMeta.title} · ${activeFontSizeLabel}`}
                    icon={<Type className="w-[18px] h-[18px]" />}
                    isOpen={openCustSections.typography}
                    onToggle={() =>
                      setOpenCustSections((prev) => ({
                        ...prev,
                        typography: !prev.typography,
                      }))
                    }
                  >
                    <SettingsSelectRow
                      label={f.designSystemTitle}
                      description={activeDsMeta.desc}
                      valueText={`${activeDsMeta.title} · ${activeDsMeta.badge}`}
                      onClick={() => setActivePickerModal('design-system')}
                    />

                    <SettingsSelectRow
                      label={f.fontFamilyTitle}
                      description={activeFontMeta.subtitle}
                      valueText={activeFontMeta.title}
                      valueFontFamily={activeFontStack.display}
                      onClick={() => setActivePickerModal('font-family')}
                    />

                    {/* Text Size Compact Row */}
                    <div className="px-4 py-3 space-y-2">
                      <div className="text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                        {t.textSizeLabel}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[18px] bg-[#EEF1F7] dark:bg-[#14151B]">
                        {(
                          [
                            { id: 'small' as FontSizeOption, label: t.sizeSmall },
                            { id: 'medium' as FontSizeOption, label: t.sizeMedium },
                            { id: 'large' as FontSizeOption, label: t.sizeLarge },
                          ] as const
                        ).map((sz) => {
                          const active = settings.fontSize === sz.id;
                          return (
                            <button
                              key={sz.id}
                              type="button"
                              onClick={() => onUpdateSettings({ fontSize: sz.id })}
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                                  : undefined
                              }
                              className={`min-h-[38px] rounded-[13px] text-xs font-semibold transition-all ${
                                active
                                  ? 'shadow-xs'
                                  : 'text-[#5A5F72] dark:text-[#969AA8]'
                              }`}
                            >
                              {sz.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Bubble Corner Radius */}
                    <div className="px-4 py-3 space-y-2">
                      <div className="text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                        Скругление пузырей сообщений
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[18px] bg-[#EEF1F7] dark:bg-[#14151B]">
                        {(
                          [
                            { id: 'sharp' as BubbleRadiusOption, label: 'Острые (12px)' },
                            { id: 'standard' as BubbleRadiusOption, label: 'Стандарт (22px)' },
                            { id: 'smooth' as BubbleRadiusOption, label: 'Плавные (30px)' },
                          ] as const
                        ).map((opt) => {
                          const active = (settings.bubbleRadius ?? 'standard') === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onUpdateSettings({ bubbleRadius: opt.id })}
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                                  : undefined
                              }
                              className={`min-h-[38px] px-1 rounded-[13px] text-[11px] font-semibold transition-all ${
                                active
                                  ? 'shadow-xs'
                                  : 'text-[#5A5F72] dark:text-[#969AA8]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interface Density */}
                    <div className="px-4 py-3 space-y-2">
                      <div className="text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                        Плотность интерфейса
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[18px] bg-[#EEF1F7] dark:bg-[#14151B]">
                        {(
                          [
                            { id: 'compact' as UiDensityOption, label: 'Компактно' },
                            { id: 'normal' as UiDensityOption, label: 'Обычная' },
                            { id: 'spacious' as UiDensityOption, label: 'Просторно' },
                          ] as const
                        ).map((opt) => {
                          const active = (settings.uiDensity ?? 'normal') === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onUpdateSettings({ uiDensity: opt.id })}
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                                  : undefined
                              }
                              className={`min-h-[38px] rounded-[13px] text-xs font-semibold transition-all ${
                                active
                                  ? 'shadow-xs'
                                  : 'text-[#5A5F72] dark:text-[#969AA8]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <SettingsSelectRow
                      label={s.iconShapeTitle}
                      description={s.iconShapeDesc}
                      valueText={logoShapeLabel}
                      leading={
                        <OretmLogo
                          size={30}
                          shape={settings.logoShape}
                          withBadgeBackground
                        />
                      }
                      onClick={() => setActivePickerModal('logo-shape')}
                    />

                    <SettingsSelectRow
                      label={s.iconBadgeStyleTitle}
                      description={s.iconBadgeStyleDesc}
                      valueText={activeIconStyleLabel}
                      onClick={() => setActivePickerModal('icon-style')}
                    />

                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                          <Monitor className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                            {f.desktopModeTitle}
                          </div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] leading-snug">
                            {f.desktopModeDesc}
                          </div>
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.desktopMode}
                        label={f.desktopModeTitle}
                        onToggle={() =>
                          onUpdateSettings({ desktopMode: !settings.desktopMode })
                        }
                      />
                    </div>
                  </SettingsAccordionCard>

                  {/* ACCORDION 3: Анимации и текстуры */}
                  <SettingsAccordionCard
                    title="Анимации и текстуры"
                    summary={`${f.bubbleStyles[settings.bubbleStyle]} · ${settings.refreshRateHz} Hz · Blur ${effectiveBlur}px`}
                    icon={<Wand2 className="w-[18px] h-[18px]" />}
                    isOpen={openCustSections.motion}
                    onToggle={() =>
                      setOpenCustSections((prev) => ({
                        ...prev,
                        motion: !prev.motion,
                      }))
                    }
                  >
                    <div className="px-4 py-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                            {f.glassBlurTitle}
                          </div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5]">
                            {f.glassBlurDesc}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.glassBlur}
                          label={f.glassBlurTitle}
                          onToggle={() =>
                            onUpdateSettings({ glassBlur: !settings.glassBlur })
                          }
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#454A5C] dark:text-[#B5B9C8]">
                            {f.blurAmountTitle}
                          </span>
                          <span
                            style={{
                              backgroundColor: 'var(--m3-accent-soft)',
                              color: 'var(--m3-accent-ink)',
                            }}
                            className="px-2 py-0.5 rounded-full font-mono text-[11px] font-semibold tabular-nums"
                          >
                            {effectiveBlur} px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={30}
                          step={1}
                          value={effectiveBlur}
                          aria-label={f.blurAmountTitle}
                          style={blurTrackStyle}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            onUpdateSettings({
                              blurAmount: val,
                              glassBlur: val > 0,
                            });
                          }}
                          className="w-full m3-slider"
                        />
                      </div>
                    </div>

                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                          {f.glowEffectTitle}
                        </div>
                        <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5]">
                          {f.glowEffectDesc}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.glowEffect}
                        label={f.glowEffectTitle}
                        onToggle={() =>
                          onUpdateSettings({ glowEffect: !settings.glowEffect })
                        }
                      />
                    </div>

                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                          {f.paperGrainTitle}
                        </div>
                        <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5]">
                          {f.paperGrainDesc}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.paperGrain}
                        label={f.paperGrainTitle}
                        onToggle={() =>
                          onUpdateSettings({ paperGrain: !settings.paperGrain })
                        }
                      />
                    </div>

                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                          {f.prettyEffectsTitle}
                        </div>
                        <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5]">
                          {f.prettyEffectsDesc}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.prettyEffects}
                        label={f.prettyEffectsTitle}
                        onToggle={() =>
                          onUpdateSettings({ prettyEffects: !settings.prettyEffects })
                        }
                      />
                    </div>

                    <SettingsSelectRow
                      label={f.bubbleStyleTitle}
                      description={f.bubbleStyleDesc}
                      valueText={f.bubbleStyles[settings.bubbleStyle]}
                      onClick={() => setActivePickerModal('bubble-style')}
                    />

                    <SettingsSelectRow
                      label={f.loadingStyleTitle}
                      description={f.loadingStyleDesc}
                      valueText={
                        f.loadingStyles[normalizeLoadingStyle(settings.loadingStyle)].title
                      }
                      onClick={() => setActivePickerModal('loading-style')}
                    />

                    <SettingsSelectRow
                      label={f.appearAnimTitle}
                      description={f.appearAnimDesc}
                      valueText={f.sendAnims[activeAppearGroup]}
                      onClick={() => setActivePickerModal('appear-anim')}
                    />

                    <SettingsSelectRow
                      label={f.refreshRateTitle}
                      description={f.refreshRateDescriptions[settings.refreshRateHz].desc}
                      valueText={`${settings.refreshRateHz} Hz · ${
                        f.refreshRateDescriptions[settings.refreshRateHz].tag
                      }`}
                      onClick={() => setActivePickerModal('refresh-rate')}
                    />
                  </SettingsAccordionCard>
                </div>
                );
              })()}

              {/* SUBSCREEN: IMAGE STYLES (Compact Material You Dropdown Picker) */}
              {subscreen === 'image-styles' && (() => {
                const activePresetObj = IMAGE_STYLE_PRESETS.find(
                  (p) => p.id === settings.imageStylePreset
                );
                const activeStyleLabel =
                  settings.imageStylePreset === 'none'
                    ? f.imageStyleNone
                    : settings.imageStylePreset === 'custom'
                    ? f.imageStyleCustomTitle
                    : f.imageStyleLabels[settings.imageStylePreset]?.title ??
                      f.imageStyleNone;
                const activeStyleDesc =
                  settings.imageStylePreset === 'none'
                    ? f.imageStyleNoneDesc
                    : settings.imageStylePreset === 'custom'
                    ? settings.customImageStyle.trim() || f.imageStyleCustomDesc
                    : f.imageStyleLabels[settings.imageStylePreset]?.subtitle ?? '';

                return (
                <div className="space-y-3.5">
                  <div
                    style={{
                      backgroundColor: 'var(--m3-accent-container)',
                      color: 'var(--m3-on-accent-container)',
                    }}
                    className="rounded-[24px] p-4 border border-black/[0.06] dark:border-white/[0.08] flex items-center gap-3 m3-pretty-card"
                  >
                    <span
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs"
                    >
                      <Palette className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-[15px] font-semibold truncate">
                        {f.imageStylesBannerTitle}
                      </div>
                      <p className="text-xs opacity-85 mt-0.5 leading-snug line-clamp-2">
                        {f.imageStylesBannerDesc}
                      </p>
                    </div>
                  </div>

                  {/* Single Compact Style Dropdown Row */}
                  <div className="rounded-[24px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    <SettingsSelectRow
                      label="Стиль генерации фото"
                      description={activeStyleDesc}
                      valueText={activeStyleLabel}
                      leading={
                        activePresetObj ? (
                          <span
                            style={{ background: activePresetObj.gradient }}
                            className="w-9 h-9 rounded-[12px] flex items-center justify-center text-white border border-black/10"
                          >
                            <MaterialFeatureIcon iconKey={activePresetObj.iconKey} className="w-4 h-4" />
                          </span>
                        ) : (
                          <span className="w-9 h-9 m3-icon-badge flex items-center justify-center">
                            <Wand2 className="w-4 h-4" />
                          </span>
                        )
                      }
                      onClick={() => setActivePickerModal('image-style')}
                    />

                    {/* Custom Prompt Editor Row */}
                    <div className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                          {f.imageStyleCustomTitle}
                        </span>
                        {settings.imageStylePreset !== 'custom' && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSettings({
                                imageStylePreset: 'custom' as ImageStylePresetId,
                              })
                            }
                            style={{
                              backgroundColor: 'var(--m3-accent-soft)',
                              color: 'var(--m3-accent-ink)',
                            }}
                            className="min-h-[30px] px-2.5 rounded-full text-[11px] font-semibold"
                          >
                            {s.activate}
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={settings.customImageStyle}
                        onFocus={() => {
                          if (settings.imageStylePreset !== 'custom') {
                            onUpdateSettings({ imageStylePreset: 'custom' });
                          }
                        }}
                        onChange={(e) =>
                          onUpdateSettings({
                            customImageStyle: e.target.value,
                            imageStylePreset: 'custom',
                          })
                        }
                        placeholder={f.imageStyleCustomPlaceholder}
                        aria-label={f.imageStyleCustomTitle}
                        className="w-full rounded-2xl bg-[#F4F6FB] dark:bg-[#171922] border border-black/[0.08] dark:border-white/[0.09] px-3.5 py-2.5 text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#7B8194] dark:placeholder:text-[#8E93A6] focus:outline-none focus:border-[var(--m3-accent)] resize-none"
                      />
                    </div>
                  </div>
                </div>
                );
              })()}

              {/* SUBSCREEN: ANIMATIONS & EFFECTS (Compact Material You Selectors) */}
              {subscreen === 'animations' && (() => {
                const dur = getMotionDurationSeconds(
                  settings.refreshRateHz,
                  settings.animationEffect
                );
                const ease = getMotionEaseTuple(
                  settings.animationEffect,
                  settings.refreshRateHz
                );
                const previewBubbleInitial =
                  settings.sendAnimation === 'none'
                    ? { opacity: 1, y: 0, x: 0, scale: 1 }
                    : settings.sendAnimation === 'pop'
                    ? { opacity: 0, scale: 0.88, y: 12, x: 0 }
                    : settings.sendAnimation === 'fade-scale'
                    ? { opacity: 0, scale: 0.94, y: 0, x: 0 }
                    : settings.sendAnimation === 'glide'
                    ? { opacity: 0, x: isRtl ? -20 : 20, y: 4, scale: 1 }
                    : { opacity: 0, y: 14, x: 0, scale: 1 };
                const previewReplyInitial =
                  settings.replyAnimation === 'none'
                    ? { opacity: 1, y: 0, scale: 1 }
                    : settings.replyAnimation === 'pop'
                    ? { opacity: 0, scale: 0.92, y: 10 }
                    : settings.replyAnimation === 'fade-scale'
                    ? { opacity: 0, scale: 0.94, y: 0 }
                    : { opacity: 0, y: 10, scale: 1 };

                return (
                  <div className="space-y-3.5">
                    {/* Compact Collapsible Live Preview */}
                    <div className="m3-shell-card rounded-[24px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] overflow-hidden">
                      <div className="px-4 py-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setShowAnimPreview((v) => !v)}
                          aria-expanded={showAnimPreview}
                          className="flex-1 min-w-0 flex items-center gap-2.5 text-start"
                        >
                          <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                            <Wand2 className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[14px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                              {f.animationsNavTitle} · {settings.refreshRateHz} Hz
                            </div>
                            <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                              {f.animEffects[settings.animationEffect].label} ·{' '}
                              {Math.round(dur * 1000)}ms
                            </div>
                          </div>
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {showAnimPreview && (
                            <button
                              type="button"
                              onClick={() => setAnimPreviewNonce((n) => n + 1)}
                              style={{
                                backgroundColor: 'var(--m3-accent-container)',
                                color: 'var(--m3-on-accent-container)',
                              }}
                              aria-label={f.replayLabel}
                              className="w-9 h-9 rounded-full flex items-center justify-center active:scale-[0.95] m3-transition"
                            >
                              <RotateCw className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setShowAnimPreview((v) => !v)}
                            className="min-h-[34px] px-3 rounded-full bg-[#F1F4FA] dark:bg-[#252836] text-[11.5px] font-semibold text-[#1A1C22] dark:text-[#E6E1E5] inline-flex items-center gap-1"
                          >
                            <span>{showAnimPreview ? 'Скрыть' : 'Предпросмотр'}</span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                showAnimPreview ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {showAnimPreview && (
                        <div className="px-3.5 pb-3.5">
                          <div className="rounded-[20px] bg-[#F3F6FC] dark:bg-[#12141B] border border-black/[0.05] dark:border-white/[0.06] p-3.5 space-y-2.5 overflow-hidden">
                            <motion.div
                              key={`u-${animPreviewNonce}`}
                              initial={previewBubbleInitial}
                              animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                              transition={
                                settings.sendAnimation === 'pop'
                                  ? { type: 'spring', stiffness: 420, damping: 24 }
                                  : {
                                      duration: settings.sendAnimation === 'none' ? 0 : dur,
                                      ease,
                                    }
                              }
                              className="m3-gpu flex justify-end"
                            >
                              <div
                                style={{
                                  backgroundColor: 'var(--m3-accent-container)',
                                  color: 'var(--m3-on-accent-container)',
                                }}
                                className="m3-user-bubble px-3.5 py-2 text-xs font-medium shadow-xs"
                              >
                                {s.sampleBubbleText}
                              </div>
                            </motion.div>

                            <motion.div
                              key={`a-${animPreviewNonce}`}
                              initial={previewReplyInitial}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={
                                settings.replyAnimation === 'pop'
                                  ? { type: 'spring', stiffness: 420, damping: 24, delay: 0.08 }
                                  : {
                                      duration: settings.replyAnimation === 'none' ? 0 : dur,
                                      ease,
                                      delay: settings.replyAnimation === 'none' ? 0 : 0.08,
                                    }
                              }
                              className="m3-gpu flex justify-start"
                            >
                              <div className="m3-ai-surface m3-shell-card rounded-[20px] bg-white dark:bg-[#1E212B] border border-black/[0.06] dark:border-white/[0.08] px-3.5 py-2 text-xs text-[#1A1C22] dark:text-[#E6E1E5] shadow-xs">
                                ORETM AI · {f.animEffects[settings.animationEffect].label}
                              </div>
                            </motion.div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Compact Selector Rows for Motion & Bubbles */}
                    <div className="m3-shell-card rounded-[24px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                      <SettingsSelectRow
                        label={f.bubbleStyleTitle}
                        description={f.bubbleStyleDesc}
                        valueText={f.bubbleStyles[settings.bubbleStyle]}
                        onClick={() => setActivePickerModal('bubble-style')}
                      />
                      <SettingsSelectRow
                        label={f.loadingStyleTitle}
                        description={f.loadingStyleDesc}
                        valueText={
                          f.loadingStyles[normalizeLoadingStyle(settings.loadingStyle)].title
                        }
                        onClick={() => setActivePickerModal('loading-style')}
                      />
                      <SettingsSelectRow
                        label={f.sendAnimTitle}
                        valueText={f.sendAnims[settings.sendAnimation]}
                        onClick={() => setActivePickerModal('send-anim')}
                      />
                      <SettingsSelectRow
                        label={f.replyAnimTitle}
                        valueText={f.replyAnims[settings.replyAnimation]}
                        onClick={() => setActivePickerModal('reply-anim')}
                      />
                      <SettingsSelectRow
                        label={f.refreshRateTitle}
                        description={f.refreshRateDescriptions[settings.refreshRateHz].desc}
                        valueText={`${settings.refreshRateHz} Hz`}
                        onClick={() => setActivePickerModal('refresh-rate')}
                      />
                      <SettingsSelectRow
                        label={f.animEffectTitle}
                        description={f.animEffects[settings.animationEffect].desc}
                        valueText={f.animEffects[settings.animationEffect].label}
                        onClick={() => setActivePickerModal('anim-effect')}
                      />
                    </div>

                    {/* Surface Toggles Card */}
                    <div className="m3-shell-card rounded-[24px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                      <div className="px-4 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium">{f.glassBlurTitle}</div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                            {f.glassBlurDesc}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.glassBlur}
                          label={f.glassBlurTitle}
                          onToggle={() =>
                            onUpdateSettings({ glassBlur: !settings.glassBlur })
                          }
                        />
                      </div>

                      <div className="px-4 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium">{f.glowEffectTitle}</div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                            {f.glowEffectDesc}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.glowEffect}
                          label={f.glowEffectTitle}
                          onToggle={() =>
                            onUpdateSettings({ glowEffect: !settings.glowEffect })
                          }
                        />
                      </div>

                      <div className="px-4 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium">{f.paperGrainTitle}</div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                            {f.paperGrainDesc}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.paperGrain}
                          label={f.paperGrainTitle}
                          onToggle={() =>
                            onUpdateSettings({ paperGrain: !settings.paperGrain })
                          }
                        />
                      </div>

                      <div className="px-4 py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium">{f.prettyEffectsTitle}</div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                            {f.prettyEffectsDesc}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.prettyEffects}
                          label={f.prettyEffectsTitle}
                          onToggle={() =>
                            onUpdateSettings({ prettyEffects: !settings.prettyEffects })
                          }
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* SUBSCREEN 2: GENERAL (Compact Material You Accordions + Modal Pickers) */}
              {subscreen === 'general' && (() => {
                const generalThemeLabel =
                  settings.theme === 'dark'
                    ? t.themeDark
                    : settings.theme === 'light'
                    ? t.themeLight
                    : t.themeSystem;
                const generalResponseLabel =
                  settings.responseStyle === 'detailed'
                    ? t.styleDetailed
                    : settings.responseStyle === 'friendly'
                    ? t.styleFriendly
                    : t.styleConcise;
                const generalSizeLabel =
                  settings.fontSize === 'small'
                    ? t.sizeSmall
                    : settings.fontSize === 'large'
                    ? t.sizeLarge
                    : t.sizeMedium;

                return (
                <div className="space-y-3">
                  {/* Быстрый переход в Кастомизацию */}
                  <button
                    type="button"
                    onClick={() => navigateSubscreen('customization')}
                    className="w-full rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] m3-transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                        <Palette className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                          {t.customizationTitle}
                        </div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                          {activeCulturalMeta ? activeCulturalMeta.title : activePaletteLabel} · {logoShapeLabel}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 text-[#8A90A2] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Accordion 1: Язык, тема и экран */}
                  <SettingsAccordionCard
                    title="Язык, тема и экран"
                    summary={`${languageMeta.nativeName} · ${generalThemeLabel} · ${generalSizeLabel}`}
                    icon={<Languages className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen('general-display', true)}
                    onToggle={() => toggleSubAccordion('general-display', true)}
                  >
                    <SettingsSelectRow
                      label={t.languageLabel}
                      description={t.languageAiHint}
                      valueText={`${languageMeta.nativeName} · ${languageMeta.russianName}`}
                      onClick={() => setActivePickerModal('app-language')}
                    />

                    <div className="px-4 py-3 space-y-2">
                      <div className="text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                        {t.appearanceLabel}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[18px] bg-[#EEF1F7] dark:bg-[#14151B]">
                        {(
                          [
                            { id: 'system' as ThemeMode, label: t.themeSystem, icon: Monitor },
                            { id: 'dark' as ThemeMode, label: t.themeDark, icon: Moon },
                            { id: 'light' as ThemeMode, label: t.themeLight, icon: Sun },
                          ] as const
                        ).map((opt) => {
                          const Icon = opt.icon;
                          const active = settings.theme === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => onUpdateSettings({ theme: opt.id })}
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                                  : undefined
                              }
                              className={`flex items-center justify-center gap-1.5 min-h-[38px] rounded-[13px] text-xs font-semibold transition-all ${
                                active
                                  ? 'shadow-xs'
                                  : 'text-[#5A5F72] dark:text-[#969AA8]'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="px-4 py-3 space-y-2">
                      <div className="text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                        {t.textSizeLabel}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[18px] bg-[#EEF1F7] dark:bg-[#14151B]">
                        {(
                          [
                            { id: 'small' as FontSizeOption, label: t.sizeSmall },
                            { id: 'medium' as FontSizeOption, label: t.sizeMedium },
                            { id: 'large' as FontSizeOption, label: t.sizeLarge },
                          ] as const
                        ).map((sz) => {
                          const active = settings.fontSize === sz.id;
                          return (
                            <button
                              key={sz.id}
                              type="button"
                              onClick={() => onUpdateSettings({ fontSize: sz.id })}
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                                  : undefined
                              }
                              className={`min-h-[38px] rounded-[13px] text-xs font-semibold transition-all ${
                                active
                                  ? 'shadow-xs'
                                  : 'text-[#5A5F72] dark:text-[#969AA8]'
                              }`}
                            >
                              {sz.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                          <Monitor className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                            {f.desktopModeTitle}
                          </div>
                          <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] leading-snug">
                            {f.desktopModeDesc}
                          </div>
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.desktopMode}
                        label={f.desktopModeTitle}
                        onToggle={() =>
                          onUpdateSettings({ desktopMode: !settings.desktopMode })
                        }
                      />
                    </div>
                  </SettingsAccordionCard>

                  {/* Accordion 2: Профиль ответов и регион */}
                  <SettingsAccordionCard
                    title="Профиль ответов и регион"
                    summary={`${settings.nickname.trim() || t.nicknameLabel} · ${generalResponseLabel} · ${activeRegion.currencyCode}`}
                    icon={<Globe className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen('general-profile', false)}
                    onToggle={() => toggleSubAccordion('general-profile', false)}
                  >
                    <div className="px-4 py-3.5 space-y-2">
                      <label
                        htmlFor="nickname-input"
                        className="block text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8]"
                      >
                        {t.nicknameLabel}
                      </label>
                      <input
                        id="nickname-input"
                        type="text"
                        value={settings.nickname}
                        onChange={(e) => onUpdateSettings({ nickname: e.target.value })}
                        placeholder={t.nicknamePlaceholder}
                        className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm focus:outline-none"
                      />
                    </div>

                    <div className="px-4 py-3.5 space-y-2">
                      <div className="text-[13px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                        {t.responseFormatLabel}
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[18px] bg-[#EEF1F7] dark:bg-[#14151B]">
                        {(
                          [
                            { id: 'concise' as ResponseStyle, label: t.styleConcise },
                            { id: 'detailed' as ResponseStyle, label: t.styleDetailed },
                            { id: 'friendly' as ResponseStyle, label: t.styleFriendly },
                          ] as const
                        ).map((st) => {
                          const active = settings.responseStyle === st.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => onUpdateSettings({ responseStyle: st.id })}
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                                  : undefined
                              }
                              className={`min-h-[38px] rounded-[13px] text-xs font-semibold transition-all ${
                                active
                                  ? 'shadow-xs'
                                  : 'text-[#5A5F72] dark:text-[#969AA8]'
                              }`}
                            >
                              {st.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigateSubscreen('region-currency')}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0 text-[11px] font-bold tracking-wider">
                          {activeRegion.id.split('-')[0].toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                            Регион и валюта цен
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                            {activeRegion.countryRu} ({activeRegion.currencyCode})
                          </div>
                        </div>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-[#8A90A2] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>
                  </SettingsAccordionCard>
                </div>
                );
              })()}

              {/* SUBSCREEN: REGION & CURRENCY PICKER (50+ countries, no RUB) */}
              {subscreen === 'region-currency' && (
                <div className="space-y-4">
                  <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0 text-xs font-bold tracking-wider">
                          {activeRegion.id.split('-')[0].toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                            {activeRegion.countryRu}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                            Валюта: {activeRegion.currencyCode} ({activeRegion.symbol}) · автоматический пересчёт в Магазине и Планах
                          </div>
                        </div>
                      </div>
                    </div>

                    <RegionCurrencyList
                      selectedRegionId={activeRegion.id}
                      onSelectRegion={(regionId) => {
                        onSelectRegion?.(regionId);
                      }}
                      maxHeightClass="max-h-[55vh]"
                    />
                  </div>
                </div>
              )}

              {/* SUBSCREEN 3: MODEL & API (Compact Accordions: Provider + OpenRouter + Gemini + Tuning) */}
              {subscreen === 'model' && (() => {
                const normalizedGemini = normalizeGeminiModel(settings.model);
                const geminiLabel =
                  normalizedGemini === 'gemini-2.5-pro'
                    ? s.geminiPro
                    : normalizedGemini === 'gemini-2.5-flash-lite'
                    ? s.geminiFastDefault
                    : s.geminiBalanced;
                const openRouterSummaryModel = customOrModelMode
                  ? settings.openRouterModel || 'custom'
                  : settings.openRouterModel === 'openrouter/free'
                  ? s.openRouterAutoDefault
                  : settings.openRouterModel || s.openRouterAutoDefault;

                return (
                <div className="space-y-3">
                  {/* Main Card: Серверы ИИ с пингом и вводом бесплатного ключа Gemini 2.5 */}
                  <AiServersCard
                    settings={settings}
                    onUpdateSettings={onUpdateSettings}
                  />

                  {/* Accordion 1: OpenRouter API */}
                  <SettingsAccordionCard
                    title="OpenRouter API"
                    summary={`${openRouterSummaryModel}${
                      settings.openRouterApiKey ? ' · Ключ задан' : ''
                    }`}
                    badge={settings.provider === 'openrouter' ? 'Активен' : undefined}
                    icon={<KeyRound className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen(
                      'model-openrouter',
                      settings.provider === 'openrouter'
                    )}
                    onToggle={() =>
                      toggleSubAccordion(
                        'model-openrouter',
                        settings.provider === 'openrouter'
                      )
                    }
                  >
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          {s.openRouterDesc}
                        </p>
                        {settings.provider !== 'openrouter' && (
                          <button
                            type="button"
                            onClick={() => onUpdateSettings({ provider: 'openrouter' })}
                            style={{
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                            }}
                            className="h-8 px-3 rounded-full text-xs font-semibold shrink-0"
                          >
                            {s.activate}
                          </button>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label
                            htmlFor="openrouter-key-input"
                            className="flex items-center gap-1.5 text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5]"
                          >
                            <KeyRound className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent)' }} />
                            <span>{s.openRouterKeyLabel}</span>
                          </label>
                          {settings.openRouterApiKey && (
                            <button
                              type="button"
                              onClick={() => onUpdateSettings({ openRouterApiKey: '' })}
                              className="text-xs font-medium hover:underline"
                              style={{ color: 'var(--m3-accent)' }}
                            >
                              {s.clear}
                            </button>
                          )}
                        </div>
                        <div className="relative flex items-center">
                          <input
                            id="openrouter-key-input"
                            type={
                              showOpenRouterKey && !settings.maskKeysInUi
                                ? 'text'
                                : 'password'
                            }
                            value={settings.openRouterApiKey}
                            onChange={(e) => {
                              const val = e.target.value;
                              onUpdateSettings({
                                openRouterApiKey: val,
                                provider: val.trim() ? 'openrouter' : settings.provider,
                              });
                            }}
                            placeholder="sk-or-v1-..."
                            className="w-full h-11 ps-3.5 pe-11 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.09] font-mono text-xs sm:text-sm focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowOpenRouterKey((v) => !v)}
                            aria-label={showOpenRouterKey ? s.hideKey : s.showKey}
                            className="absolute end-1.5 w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#B5B8C5]"
                          >
                            {showOpenRouterKey ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <SettingsSelectRow
                        label={s.openRouterModelLabel}
                        valueText={
                          customOrModelMode
                            ? `${s.openRouterCustomOption}: ${settings.openRouterModel || 'custom'}`
                            : openRouterSummaryModel
                        }
                        onClick={() => setActivePickerModal('openrouter-model')}
                      />

                      {customOrModelMode && (
                        <div className="px-4 pb-3.5">
                          <input
                            type="text"
                            value={settings.openRouterModel}
                            onChange={(e) =>
                              onUpdateSettings({ openRouterModel: e.target.value })
                            }
                            placeholder={s.openRouterCustomPlaceholder}
                            className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.09] font-mono text-xs sm:text-sm focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </SettingsAccordionCard>

                  {/* Accordion 2: Google Gemini API */}
                  <SettingsAccordionCard
                    title={s.googleGemini}
                    summary={`${geminiLabel}${
                      settings.customApiKey ? ' · Свой ключ' : ''
                    }`}
                    badge={settings.provider === 'gemini' ? 'Активен' : undefined}
                    icon={<Cpu className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen(
                      'model-gemini',
                      settings.provider === 'gemini'
                    )}
                    onToggle={() =>
                      toggleSubAccordion('model-gemini', settings.provider === 'gemini')
                    }
                  >
                    <SettingsSelectRow
                      label={s.geminiModelLabel}
                      valueText={geminiLabel}
                      onClick={() => setActivePickerModal('gemini-model')}
                    />

                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label
                          htmlFor="gemini-key-input"
                          className="text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5]"
                        >
                          {s.geminiKeyLabel}
                        </label>
                        {settings.customApiKey && (
                          <button
                            type="button"
                            onClick={() => onUpdateSettings({ customApiKey: '' })}
                            className="text-xs font-medium hover:underline"
                            style={{ color: 'var(--m3-accent)' }}
                          >
                            {s.reset}
                          </button>
                        )}
                      </div>
                      <div className="relative flex items-center">
                        <input
                          id="gemini-key-input"
                          type={
                            showGeminiKey && !settings.maskKeysInUi
                              ? 'text'
                              : 'password'
                          }
                          value={settings.customApiKey}
                          onChange={(e) => {
                            const val = e.target.value;
                            const trimmed = val.trim();
                            onUpdateSettings({
                              customApiKey: val,
                              provider:
                                trimmed && !trimmed.startsWith('sk-or-')
                                  ? 'gemini'
                                  : !trimmed && settings.provider === 'gemini'
                                  ? 'pollinations'
                                  : settings.provider,
                            });
                          }}
                          placeholder="AIzaSy... (бесплатный ключ из AI Studio)"
                          className="w-full h-11 ps-3.5 pe-11 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.09] font-mono text-xs sm:text-sm focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowGeminiKey((v) => !v)}
                          aria-label={showGeminiKey ? s.hideKey : s.showKey}
                          className="absolute end-1.5 w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#B5B8C5]"
                        >
                          {showGeminiKey ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </SettingsAccordionCard>

                  {/* Accordion 3: Персона, глубина ИИ и умные диалоги */}
                  <SettingsAccordionCard
                    title="Персона ОРЕТМ и глубина ИИ"
                    summary={`${
                      settings.aiDepth === 'deep'
                        ? 'Глубокий анализ'
                        : settings.aiDepth === 'fast'
                        ? 'Быстро'
                        : 'Сбалансированно'
                    } · t=${settings.temperature.toFixed(1)}`}
                    icon={<Sparkles className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen('model-persona', true)}
                    onToggle={() => toggleSubAccordion('model-persona', true)}
                  >
                    <div className="p-4 space-y-3">
                      <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                        Системная персона ОРЕТМ
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            {
                              id: 'classic' as OretmPersonaId,
                              title: 'Классический ORETM',
                              desc: 'Дружелюбный, точный и сдержанный помощник',
                            },
                            {
                              id: 'universal-genius' as OretmPersonaId,
                              title: 'Универсальный гений',
                              desc: 'Силён в анализе, науке, планах и креативе',
                            },
                            {
                              id: 'programmer' as OretmPersonaId,
                              title: 'Программист',
                              desc: 'Чистый код, архитектура, отладка и алгоритмы',
                            },
                            {
                              id: 'translator' as OretmPersonaId,
                              title: 'Переводчик',
                              desc: 'Точный и естественный перевод с учётом идиом',
                            },
                            {
                              id: 'ziordr-comedian' as OretmPersonaId,
                              title: 'Юморист ZIORDR',
                              desc: 'Остроумные шутки и лёгкий тон без потери пользы',
                            },
                            {
                              id: 'mentor' as OretmPersonaId,
                              title: 'Строгий наставник',
                              desc: 'Чёткая структура, минимум воды, проверка фактов',
                            },
                            {
                              id: 'techno-genius' as OretmPersonaId,
                              title: 'Техно-гений',
                              desc: 'Архитектура, код, паттерны и оптимизация',
                            },
                            {
                              id: 'philosopher' as OretmPersonaId,
                              title: 'Философ',
                              desc: 'Глубокие смыслы, аналогии и спокойный стиль',
                            },
                          ] as const
                        ).map((p) => {
                          const active = (settings.oretmPersona ?? 'classic') === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => onUpdateSettings({ oretmPersona: p.id })}
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--m3-accent-container)',
                                      color: 'var(--m3-on-accent-container)',
                                      borderColor: 'var(--m3-accent)',
                                    }
                                  : undefined
                              }
                              className={`p-2.5 rounded-2xl border text-start transition-all ${
                                active
                                  ? 'font-semibold shadow-2xs'
                                  : 'bg-[#F4F6FB] dark:bg-[#222531] border-black/[0.05] dark:border-white/[0.07]'
                              }`}
                            >
                              <div className="text-xs font-semibold truncate">{p.title}</div>
                              <div className="text-[10.5px] opacity-75 leading-snug mt-0.5">
                                {p.desc}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="pt-2 border-t border-black/[0.05] dark:border-white/[0.06] space-y-2">
                        <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                          Глубина ответа по умолчанию
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[16px] bg-[#EEF1F7] dark:bg-[#14151B]">
                          {(
                            [
                              { id: 'fast' as AiDepthOption, label: 'Быстро' },
                              { id: 'balanced' as AiDepthOption, label: 'Баланс' },
                              { id: 'deep' as AiDepthOption, label: 'Глубоко' },
                            ] as const
                          ).map((d) => {
                            const active = (settings.aiDepth ?? 'balanced') === d.id;
                            return (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => onUpdateSettings({ aiDepth: d.id })}
                                style={
                                  active
                                    ? {
                                        backgroundColor: 'var(--m3-accent)',
                                        color: 'var(--m3-on-accent)',
                                      }
                                    : undefined
                                }
                                className={`min-h-[36px] rounded-[12px] text-xs font-semibold transition-all ${
                                  active
                                    ? 'shadow-xs'
                                    : 'text-[#5A5F72] dark:text-[#969AA8]'
                                }`}
                              >
                                {d.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">Умные авто-заголовки чатов</div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          Автоматически называет диалог по смыслу первого вопроса
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.autoChatTitles ?? true}
                        label="Умные авто-заголовки чатов"
                        onToggle={() =>
                          onUpdateSettings({
                            autoChatTitles: !(settings.autoChatTitles ?? true),
                          })
                        }
                      />
                    </div>

                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">Автоозвучка новых ответов</div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          Читает вслух готовый ответ ИИ выбранным голосом
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.voiceAutoRead}
                        label="Автоозвучка новых ответов"
                        onToggle={() =>
                          onUpdateSettings({ voiceAutoRead: !settings.voiceAutoRead })
                        }
                      />
                    </div>
                  </SettingsAccordionCard>

                  {/* Accordion 4: Веб-поиск и креативность */}
                  <SettingsAccordionCard
                    title={`${s.webSearchOnlineTitle} и креативность`}
                    summary={`${settings.enableGrounding ? s.onLabel : s.offLabel} · t=${settings.temperature.toFixed(1)}`}
                    icon={<Globe className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen('model-tuning', false)}
                    onToggle={() => toggleSubAccordion('model-tuning', false)}
                  >
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">{s.webSearchOnlineTitle}</div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          {s.webSearchOnlineDesc}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.enableGrounding}
                        label={s.webSearchOnlineTitle}
                        onToggle={() =>
                          onUpdateSettings({ enableGrounding: !settings.enableGrounding })
                        }
                      />
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <label
                          htmlFor="temperature-slider-screen"
                          className="text-sm font-semibold"
                        >
                          {s.creativityTitle}
                        </label>
                        <span
                          className="font-mono tabular-nums text-sm font-semibold"
                          style={{ color: 'var(--m3-accent)' }}
                        >
                          {settings.temperature.toFixed(1)}
                        </span>
                      </div>
                      <input
                        id="temperature-slider-screen"
                        type="range"
                        min={0.0}
                        max={2.0}
                        step={0.1}
                        value={settings.temperature}
                        onChange={(e) =>
                          onUpdateSettings({ temperature: parseFloat(e.target.value) })
                        }
                        style={sliderTrackStyle}
                        className="w-full m3-slider"
                      />
                      <div className="flex items-center justify-between text-xs text-[#6B7185] dark:text-[#969AA8]">
                        <span>{s.tempExact}</span>
                        <span>{s.tempBalanced}</span>
                        <span>{s.tempCreative}</span>
                      </div>
                    </div>
                  </SettingsAccordionCard>
                </div>
                );
              })()}

              {/* SUBSCREEN 4: USAGE & LIMITS */}
              {subscreen === 'usage' && (() => {
                const nowMs = Date.now();
                const windowUsed = Math.min(WINDOW_MESSAGE_LIMIT, usageStats.windowRequests || 0);
                const windowPct = Math.min(100, Math.round((windowUsed / WINDOW_MESSAGE_LIMIT) * 100));
                const msUntilWindowReset = Math.max(0, (usageStats.windowResetAt || nowMs + 3 * 3600 * 1000) - nowMs);
                const hrsLeft = Math.floor(msUntilWindowReset / (1000 * 60 * 60));
                const minsLeft = Math.max(1, Math.floor((msUntilWindowReset % (1000 * 60 * 60)) / (1000 * 60)));

                const weeklyUsed = Math.min(WEEKLY_MESSAGE_LIMIT, usageStats.weeklyRequests || 0);
                const weeklyPct = Math.min(100, Math.round((weeklyUsed / WEEKLY_MESSAGE_LIMIT) * 100));
                const weeklyResetDate = new Date(
                  usageStats.weeklyResetAt || nowMs + 7 * 24 * 3600 * 1000
                ).toLocaleDateString(languageMeta.bcp47, {
                  day: 'numeric',
                  month: 'long',
                });

                const reset3hLabel = s.resetsEvery3h
                  .replace('{h}', String(hrsLeft))
                  .replace('{m}', String(minsLeft));
                const reset7dLabel = s.resetsIn7Days.replace('{date}', weeklyResetDate);

                return (
                  <div className="space-y-4">
                    <p className="px-1 text-[13.5px] leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5]">
                      {s.usageIntro}
                    </p>

                    {/* Card 1: Current Usage */}
                    <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[15.5px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            {s.currentUsageTitle}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 tabular-nums">
                            {reset3hLabel}
                          </div>
                        </div>
                        <span
                          className="font-mono tabular-nums text-sm font-semibold px-2.5 py-1 rounded-full bg-[#EEF2FA] dark:bg-[#252836]"
                          style={{ color: 'var(--m3-accent)' }}
                        >
                          {windowPct}%
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="w-full h-3 rounded-full bg-[#E8ECF5] dark:bg-[#282B38] overflow-hidden">
                          <div
                            style={{
                              width: `${Math.max(windowPct, windowUsed > 0 ? 4 : 0)}%`,
                              backgroundColor: 'var(--m3-accent)',
                            }}
                            className="h-full rounded-full transition-all duration-300"
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                          <span>{s.textRequestsWindow}</span>
                          <span className="font-mono font-medium">
                            {windowUsed} / {WINDOW_MESSAGE_LIMIT}
                          </span>
                        </div>
                      </div>

                      <div className="h-px bg-black/[0.05] dark:bg-white/[0.06]" />

                      {/* Daily photo & video limits (5/5 and 2/2) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-[#F5F7FC] dark:bg-[#232632] p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-xs font-medium text-[#1A1C22] dark:text-[#E6E1E5]">
                              <Palette
                                className="w-3.5 h-3.5 shrink-0"
                                style={{ color: 'var(--m3-accent)' }}
                              />
                              <span>{s.photoToday}</span>
                            </span>
                            <span className="font-mono tabular-nums text-xs font-semibold">
                              {dailyQuota.photoRemaining}/{PHOTO_DAILY_LIMIT}
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-[#E3E8F2] dark:bg-[#303443] overflow-hidden">
                            <div
                              style={{
                                width: `${Math.round(
                                  (dailyQuota.photoRemaining / PHOTO_DAILY_LIMIT) * 100
                                )}%`,
                                backgroundColor: 'var(--m3-accent)',
                              }}
                              className="h-full rounded-full transition-all duration-300"
                            />
                          </div>
                        </div>

                        <div className="rounded-2xl bg-[#F5F7FC] dark:bg-[#232632] p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-xs font-medium text-[#1A1C22] dark:text-[#E6E1E5]">
                              <Clapperboard
                                className="w-3.5 h-3.5 shrink-0"
                                style={{ color: 'var(--m3-accent)' }}
                              />
                              <span>{s.videoToday}</span>
                            </span>
                            <span className="font-mono tabular-nums text-xs font-semibold">
                              {dailyQuota.videoRemaining}/{VIDEO_DAILY_LIMIT}
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-[#E3E8F2] dark:bg-[#303443] overflow-hidden">
                            <div
                              style={{
                                width: `${Math.round(
                                  (dailyQuota.videoRemaining / VIDEO_DAILY_LIMIT) * 100
                                )}%`,
                                backgroundColor: 'var(--m3-accent)',
                              }}
                              className="h-full rounded-full transition-all duration-300"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card 2: Weekly Limit */}
                    <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 space-y-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[15.5px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            {s.weeklyLimitTitle}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                            {reset7dLabel}
                          </div>
                        </div>
                        <span
                          className="font-mono tabular-nums text-sm font-semibold px-2.5 py-1 rounded-full bg-[#EEF2FA] dark:bg-[#252836]"
                          style={{ color: 'var(--m3-accent)' }}
                        >
                          {weeklyPct}%
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="w-full h-3 rounded-full bg-[#E8ECF5] dark:bg-[#282B38] overflow-hidden">
                          <div
                            style={{
                              width: `${Math.max(weeklyPct, weeklyUsed > 0 ? 4 : 0)}%`,
                              backgroundColor: 'var(--m3-accent)',
                            }}
                            className="h-full rounded-full transition-all duration-300"
                          />
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                          <span>{s.totalIn7Days}</span>
                          <span className="font-mono font-medium">
                            {weeklyUsed} / {WEEKLY_MESSAGE_LIMIT}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card 3: ORETM Premium Banner */}
                    <button
                      type="button"
                      onClick={onOpenPremium}
                      style={{
                        backgroundColor: 'var(--m3-accent-container)',
                        color: 'var(--m3-on-accent-container)',
                      }}
                      className="w-full rounded-[24px] p-4 sm:p-5 border border-black/[0.06] dark:border-white/[0.1] flex items-center justify-between gap-3 text-start active:scale-[0.99] transition-transform"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          style={{
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }}
                          className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                        >
                          <Star className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[14.5px] font-semibold leading-snug">
                            {s.premiumBannerTitle}
                          </div>
                          <div className="text-xs opacity-80 mt-0.5">
                            {s.premiumBannerDesc}
                          </div>
                        </div>
                      </div>
                      <ChevronRight className={`w-5 h-5 shrink-0 opacity-80 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Cumulative Stats Summary & Reset */}
                    <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                      {[
                        {
                          label: s.statTotalMessages,
                          value: String(usageStats.totalMessages),
                        },
                        {
                          label: s.statOpenRouterReq,
                          value: String(usageStats.openRouterRequests),
                        },
                        {
                          label: s.statGeminiReq,
                          value: String(usageStats.geminiRequests),
                        },
                        {
                          label: s.statImagesGen,
                          value: String(usageStats.imagesGenerated),
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <span className="text-xs sm:text-sm text-[#323746] dark:text-[#D5D9E6]">
                            {row.label}
                          </span>
                          <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={onResetUsageStats}
                      className="w-full min-h-[46px] rounded-full bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] text-sm font-medium text-[#1A1C22] dark:text-[#E6E1E5]"
                    >
                      {s.resetStatsBtn}
                    </button>
                  </div>
                );
              })()}

              {/* SUBSCREEN 5: VOICE (Android 15 Material You Island Cards) */}
              {subscreen === 'voice' && (() => {
                const activePersonaMeta = getVoicePersonaMeta(settings.voicePersona);
                const activePersonaLabels = f.voicePersonas[settings.voicePersona];
                const activeVoiceLangLabel =
                  settings.voiceLanguage === 'auto'
                    ? `${f.voiceLanguageAuto} (${languageMeta.nativeName})`
                    : getLanguageMeta(settings.voiceLanguage).nativeName;
                const activeModelMeta =
                  f.voiceModels[settings.voiceModel] ?? f.voiceModels.live;

                return (
                  <div className="space-y-4">
                    {/* Block 1: Модель голоса (Material You Dropdown) */}
                    <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden">
                      <SettingsSelectRow
                        label={f.voiceModelTitle}
                        description={activeModelMeta.desc}
                        valueText={activeModelMeta.title}
                        onClick={() => setActivePickerModal('voice-model')}
                      />
                    </div>

                    {/* Block 2: Material You Grouped Island Card (Голос / Язык / Словарь / История диктовки) */}
                    <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                      {/* Row 1: Голос */}
                      <div className="flex items-center justify-between gap-2 px-4 py-3.5 min-h-[64px]">
                        <button
                          type="button"
                          onClick={() => navigateSubscreen('voice-character')}
                          className="flex-1 min-w-0 flex items-center gap-3.5 text-start rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
                        >
                          <span
                            style={{ background: activePersonaMeta.gradient }}
                            className="w-10 h-10 rounded-[14px] flex items-center justify-center text-white shrink-0 shadow-xs select-none"
                            aria-hidden="true"
                          >
                            <MaterialFeatureIcon iconKey={activePersonaMeta.iconKey} className="w-5 h-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-[14.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                              {f.voiceRowVoice}
                            </div>
                            <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5">
                              {activePersonaLabels.title} · {settings.voiceRate.toFixed(2)}x · pitch {settings.voicePitch.toFixed(2)}
                            </div>
                            <div className="text-[11px] text-[#7B8194] dark:text-[#8E93A6] truncate">
                              {matchedSystemVoice
                                ? `${f.voiceSystemVoiceLabel}: ${matchedSystemVoice.name}`
                                : f.voiceSystemVoicesLoading}
                            </div>
                          </div>
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleTestVoice()}
                            aria-label={isTestingVoice ? f.voiceStopPreviewBtn : f.voicePreviewBtn}
                            title={isTestingVoice ? f.voiceStopPreviewBtn : f.voicePreviewBtn}
                            style={{
                              backgroundColor: isTestingVoice
                                ? 'var(--m3-accent)'
                                : 'var(--m3-accent-container)',
                              color: isTestingVoice
                                ? 'var(--m3-on-accent)'
                                : 'var(--m3-on-accent-container)',
                            }}
                            className="w-10 h-10 rounded-full flex items-center justify-center active:scale-[0.94] transition-transform"
                          >
                            {isTestingVoice ? (
                              <Square className="w-4 h-4 fill-current" />
                            ) : (
                              <Play className="w-4 h-4 fill-current" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => navigateSubscreen('voice-character')}
                            aria-label={f.voiceRowVoice}
                            className="w-8 h-10 flex items-center justify-center text-[#8A90A2]"
                          >
                            <ChevronRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                          </button>
                        </div>
                      </div>

                      {/* Row 2: Язык (opens searchable modal picker) */}
                      <button
                        type="button"
                        onClick={() => setActivePickerModal('voice-language')}
                        className="w-full px-4 py-3.5 min-h-[60px] flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="m3-icon-badge w-10 h-10 flex items-center justify-center shrink-0">
                            <Languages className="w-[18px] h-[18px]" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[14.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                              {f.voiceRowLanguage}
                            </div>
                            <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5">
                              {activeVoiceLangLabel}
                            </div>
                          </div>
                        </div>
                        <ChevronDown className="w-4 h-4 text-[#8A90A2] shrink-0" />
                      </button>

                      {/* Row 3: Словарь */}
                      <button
                        type="button"
                        onClick={() => navigateSubscreen('voice-dictionary')}
                        className="w-full px-4 py-3.5 min-h-[60px] flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="m3-icon-badge w-10 h-10 flex items-center justify-center shrink-0">
                            <BookOpen className="w-[18px] h-[18px]" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[14.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                              {f.voiceRowDictionary}
                            </div>
                            <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5">
                              {settings.voiceDictionary.length > 0
                                ? `${settings.voiceDictionary.length} · ${settings.voiceDictionary
                                    .slice(0, 3)
                                    .map((d) => d.word)
                                    .join(', ')}`
                                : f.voiceDictionaryDesc}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 text-[#8A90A2] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                      </button>

                      {/* Row 4: История диктовки */}
                      <button
                        type="button"
                        onClick={() => navigateSubscreen('voice-history')}
                        className="w-full px-4 py-3.5 min-h-[60px] flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="m3-icon-badge w-10 h-10 flex items-center justify-center shrink-0">
                            <History className="w-[18px] h-[18px]" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[14.5px] font-medium text-[#111318] dark:text-[#F0F2F8]">
                              {f.voiceRowHistory}
                            </div>
                            <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5">
                              {settings.voiceDictationHistory.length > 0
                                ? `${settings.voiceDictationHistory.length} · ${settings.voiceDictationHistory[0]?.text}`
                                : f.voiceHistoryDesc}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 text-[#8A90A2] shrink-0 ${isRtl ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {/* Block 3: Collapsible Voice Modes Accordion */}
                    <SettingsAccordionCard
                      title="Режимы голоса и озвучки"
                      summary={`${
                        [
                          settings.voiceBackgroundMode,
                          settings.voiceAutoSendOnPause,
                          settings.voiceAutoRead,
                        ].filter(Boolean).length
                      }/3 ${s.onLabel}`}
                      icon={<Mic className="w-[18px] h-[18px]" />}
                      isOpen={isSubAccordionOpen('voice-modes', false)}
                      onToggle={() => toggleSubAccordion('voice-modes', false)}
                    >
                      <div className="p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1A1C22] dark:text-[#E6E1E5]">
                            {f.voiceBackgroundTitle}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                            {f.voiceBackgroundDesc}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.voiceBackgroundMode}
                          label={f.voiceBackgroundTitle}
                          onToggle={() =>
                            onUpdateSettings({
                              voiceBackgroundMode: !settings.voiceBackgroundMode,
                            })
                          }
                        />
                      </div>

                      <div className="p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1A1C22] dark:text-[#E6E1E5]">
                            {f.voiceAutoSendTitle}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                            {f.voiceAutoSendDesc}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.voiceAutoSendOnPause}
                          label={f.voiceAutoSendTitle}
                          onToggle={() =>
                            onUpdateSettings({
                              voiceAutoSendOnPause: !settings.voiceAutoSendOnPause,
                            })
                          }
                        />
                      </div>

                      <div className="p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#1A1C22] dark:text-[#E6E1E5]">
                            {f.voiceAutoReadChatTitle}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                            {f.voiceAutoReadChatDesc}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.voiceAutoRead}
                          label={f.voiceAutoReadChatTitle}
                          onToggle={() =>
                            onUpdateSettings({ voiceAutoRead: !settings.voiceAutoRead })
                          }
                        />
                      </div>
                    </SettingsAccordionCard>

                    {/* Block 4: Android System Assistant Card */}
                    <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setIsDefaultAssistantOpen((v) => !v)}
                        className="w-full p-4 flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            style={{
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                            }}
                            className="w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0"
                          >
                            <Smartphone className="w-[18px] h-[18px]" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                              {f.voiceDefaultAssistantTitle}
                            </div>
                            <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                              {f.voiceDefaultAssistantDesc}
                            </div>
                          </div>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-[#8A90A2] shrink-0 transition-transform duration-200 ${
                            isDefaultAssistantOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isDefaultAssistantOpen && (
                        <div className="px-4 pb-4 pt-1 border-t border-black/[0.05] dark:border-white/[0.06] space-y-2.5">
                          <div className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] pt-2">
                            {f.voiceDefaultAssistantStepsTitle}
                          </div>
                          <ol className="space-y-2">
                            {f.voiceDefaultAssistantSteps.map((step, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2.5 text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-relaxed"
                              >
                                <span
                                  style={{
                                    backgroundColor: 'var(--m3-accent)',
                                    color: 'var(--m3-on-accent)',
                                  }}
                                  className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5"
                                >
                                  {idx + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* SUBSCREEN 5A: VOICE CHARACTER & TUNING */}
              {subscreen === 'voice-character' && (() => {
                const activePersonaMeta = getVoicePersonaMeta(settings.voicePersona);
                const activePersonaLabels = f.voicePersonas[settings.voicePersona];
                const samplePhrase = getVoiceSamplePhrase(
                  settings.voicePersona,
                  effectiveVoiceLangCode
                );

                return (
                  <div className="space-y-4">
                    {/* Active Persona Hero & Preview */}
                    <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3.5">
                      <div className="flex items-center gap-3.5">
                        <div
                          style={{ background: activePersonaMeta.gradient }}
                          className="w-14 h-14 rounded-[18px] flex items-center justify-center text-white shadow-sm shrink-0 select-none"
                          aria-hidden="true"
                        >
                          <MaterialFeatureIcon iconKey={activePersonaMeta.iconKey} className="w-7 h-7" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-base font-semibold text-[#1A1C22] dark:text-[#E6E1E5] truncate">
                            {activePersonaLabels.title}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-snug mt-0.5">
                            {activePersonaLabels.subtitle}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-1.5 text-[11px] font-mono tabular-nums text-[#5A5F72] dark:text-[#9FA4B5]">
                            <span>{s.speechRateLabel}: {settings.voiceRate.toFixed(2)}x</span>
                            <span>•</span>
                            <span>Pitch: {settings.voicePitch.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-[#F4F6FB] dark:bg-[#14161E] px-3.5 py-2.5 text-xs text-[#323746] dark:text-[#D5D9E6] leading-relaxed">
                        «{samplePhrase}»
                      </div>

                      <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] px-1">
                        {matchedSystemVoice
                          ? `${f.voiceSystemVoiceLabel}: ${matchedSystemVoice.name} (${matchedSystemVoice.lang})`
                          : f.voiceSystemVoicesLoading}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleTestVoice()}
                        style={{
                          backgroundColor: isTestingVoice
                            ? 'var(--m3-accent)'
                            : 'var(--m3-accent-container)',
                          color: isTestingVoice
                            ? 'var(--m3-on-accent)'
                            : 'var(--m3-on-accent-container)',
                        }}
                        className="w-full min-h-[46px] rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-colors active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
                      >
                        {isTestingVoice ? (
                          <Square className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current" />
                        )}
                        <span>
                          {isTestingVoice ? f.voiceStopPreviewBtn : f.voicePreviewBtn}
                        </span>
                      </button>
                    </div>

                    {/* Compact Voice Character Dropdown Row (11 Presets in Modal Picker) */}
                    <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden">
                      <SettingsSelectRow
                        label={f.voicePersonaTitle}
                        description={f.voicePersonaDesc}
                        leading={
                          <span
                            style={{ background: activePersonaMeta.gradient }}
                            className="w-8 h-8 rounded-[10px] flex items-center justify-center text-white shrink-0"
                          >
                            <MaterialFeatureIcon iconKey={activePersonaMeta.iconKey} className="w-4 h-4" />
                          </span>
                        }
                        valueText={activePersonaLabels.title}
                        onClick={() => setActivePickerModal('voice-persona')}
                      />
                    </div>

                    {/* Pitch & Speed Sliders */}
                    {(() => {
                      const voiceRatePct = Math.round(((settings.voiceRate - 0.5) / 1.5) * 100);
                      const voicePitchPct = Math.round(((settings.voicePitch - 0.45) / 1.55) * 100);
                      const voiceRateTrackStyle = {
                        background: isDarkEffective
                          ? `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${voiceRatePct}%, #2B2E3B ${voiceRatePct}%, #2B2E3B 100%)`
                          : `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${voiceRatePct}%, #DCE2EE ${voiceRatePct}%, #DCE2EE 100%)`,
                      };
                      const voicePitchTrackStyle = {
                        background: isDarkEffective
                          ? `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${voicePitchPct}%, #2B2E3B ${voicePitchPct}%, #2B2E3B 100%)`
                          : `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${voicePitchPct}%, #DCE2EE ${voicePitchPct}%, #DCE2EE 100%)`,
                      };
                      return (
                        <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-5">
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-[#1A1C22] dark:text-[#E6E1E5]">
                                {s.speechRateLabel}
                              </span>
                              <span
                                className="font-mono tabular-nums text-sm font-semibold"
                                style={{ color: 'var(--m3-accent)' }}
                              >
                                {settings.voiceRate.toFixed(2)}x
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0.5}
                              max={2.0}
                              step={0.05}
                              value={settings.voiceRate}
                              onChange={(e) =>
                                onUpdateSettings({ voiceRate: parseFloat(e.target.value) })
                              }
                              aria-label={s.speechRateLabel}
                              style={voiceRateTrackStyle}
                              className="w-full m3-slider"
                            />
                            <div className="flex justify-between text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] mt-1 font-mono">
                              <span>0.5x</span>
                              <span>1.0x</span>
                              <span>2.0x</span>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-[#1A1C22] dark:text-[#E6E1E5]">
                                {f.voicePitchLabel}
                              </span>
                              <span
                                className="font-mono tabular-nums text-sm font-semibold"
                                style={{ color: 'var(--m3-accent)' }}
                              >
                                {settings.voicePitch.toFixed(2)}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0.45}
                              max={2.0}
                              step={0.05}
                              value={settings.voicePitch}
                              onChange={(e) =>
                                onUpdateSettings({ voicePitch: parseFloat(e.target.value) })
                              }
                              aria-label={f.voicePitchLabel}
                              style={voicePitchTrackStyle}
                              className="w-full m3-slider"
                            />
                            <div className="flex justify-between text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] mt-1 font-mono">
                              <span>0.45</span>
                              <span>1.0</span>
                              <span>2.0</span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                );
              })()}

              {/* SUBSCREEN 5B: VOICE LANGUAGE */}
              {subscreen === 'voice-language' && (() => {
                const q = voiceLangSearch.trim().toLowerCase();
                const matchingVoiceLangs = q
                  ? SUPPORTED_LANGUAGES.filter(
                      (l) =>
                        l.nativeName.toLowerCase().includes(q) ||
                        l.russianName.toLowerCase().includes(q) ||
                        l.englishName.toLowerCase().includes(q) ||
                        l.id.toLowerCase().includes(q)
                    )
                  : SUPPORTED_LANGUAGES;

                return (
                  <div className="space-y-4">
                    <div className="relative">
                      <Search
                        className={`w-4 h-4 text-[#7B8194] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                          isRtl ? 'right-3.5' : 'left-3.5'
                        }`}
                      />
                      <input
                        type="search"
                        value={voiceLangSearch}
                        onChange={(e) => setVoiceLangSearch(e.target.value)}
                        placeholder={t.languageSearchPlaceholder}
                        className={`w-full h-11 rounded-2xl bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] text-sm focus:outline-none ${
                          isRtl ? 'pr-10 pl-3.5' : 'pl-10 pr-3.5'
                        }`}
                      />
                    </div>

                    <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({ voiceLanguage: 'auto' });
                          handleBack();
                        }}
                        className="w-full px-4 py-3.5 min-h-[56px] flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            {f.voiceLanguageAuto}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                            {languageMeta.nativeName} · {languageMeta.bcp47}
                          </div>
                        </div>
                        {settings.voiceLanguage === 'auto' && (
                          <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                        )}
                      </button>

                      {matchingVoiceLangs.map((langItem) => {
                        const active = settings.voiceLanguage === langItem.id;
                        return (
                          <button
                            key={langItem.id}
                            type="button"
                            onClick={() => {
                              onUpdateSettings({ voiceLanguage: langItem.id });
                              handleBack();
                            }}
                            className="w-full px-4 py-3 min-h-[54px] flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                          >
                            <div>
                              <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                                {langItem.nativeName}
                              </div>
                              <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                                {langItem.englishName} · {langItem.bcp47}
                              </div>
                            </div>
                            {active && (
                              <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* SUBSCREEN 5C: VOICE DICTIONARY */}
              {subscreen === 'voice-dictionary' && (
                <div className="space-y-4">
                  <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3">
                    <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-relaxed">
                      {f.voiceDictionaryDesc}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={dictWord}
                        onChange={(e) => setDictWord(e.target.value)}
                        placeholder={f.voiceDictionaryWordPlaceholder}
                        className="h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm focus:outline-none"
                      />
                      <input
                        type="text"
                        value={dictPron}
                        onChange={(e) => setDictPron(e.target.value)}
                        placeholder={f.voiceDictionaryPronPlaceholder}
                        className="h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const word = dictWord.trim();
                        if (!word) return;
                        const pron = dictPron.trim();
                        onUpdateSettings({
                          voiceDictionary: [
                            {
                              id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                              word,
                              pronunciation: pron || undefined,
                            },
                            ...settings.voiceDictionary,
                          ],
                        });
                        setDictWord('');
                        setDictPron('');
                      }}
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="w-full min-h-[44px] rounded-full text-sm font-semibold flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{s.add}</span>
                    </button>
                  </div>

                  <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    {settings.voiceDictionary.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.voiceDictionaryEmpty}
                      </div>
                    ) : (
                      settings.voiceDictionary.map((entry) => (
                        <div
                          key={entry.id}
                          className="px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                              {entry.word}
                            </div>
                            {entry.pronunciation && (
                              <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                                → {entry.pronunciation}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateSettings({
                                voiceDictionary: settings.voiceDictionary.filter(
                                  (d) => d.id !== entry.id
                                ),
                              })
                            }
                            aria-label={s.deleteFact}
                            className="w-9 h-9 rounded-full flex items-center justify-center text-[#7B8194] hover:text-[#D93025] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* SUBSCREEN 5D: VOICE DICTATION HISTORY */}
              {subscreen === 'voice-history' && (
                <div className="space-y-4">
                  {settings.voiceDictationHistory.length > 0 && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ voiceDictationHistory: [] })}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full bg-[#FDECEA] dark:bg-[#49181C]/75 text-xs font-semibold text-[#8C1D18] dark:text-[#FFDAD6]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{f.voiceHistoryClearBtn}</span>
                      </button>
                    </div>
                  )}

                  <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    {settings.voiceDictationHistory.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.voiceHistoryEmpty}
                      </div>
                    ) : (
                      settings.voiceDictationHistory.map((item) => (
                        <div
                          key={item.id}
                          className="px-4 py-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-sm text-[#111318] dark:text-[#F0F2F8] break-words">
                              {item.text}
                            </div>
                            <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 tabular-nums">
                              {new Date(item.createdAt).toLocaleString(languageMeta.bcp47)}
                              {item.persona && f.voicePersonas[item.persona]
                                ? ` · ${f.voicePersonas[item.persona].title}`
                                : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                speakUtteranceWithPersona({
                                  text: item.text,
                                  bcp47: effectiveVoiceBcp47,
                                  rate: settings.voiceRate,
                                  pitch: settings.voicePitch,
                                  personaId: settings.voicePersona,
                                  voiceModel: settings.voiceModel,
                                  dictionary: settings.voiceDictionary,
                                });
                              }}
                              aria-label={f.voicePreviewBtn}
                              className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateSettings({
                                  voiceDictationHistory:
                                    settings.voiceDictationHistory.filter(
                                      (h) => h.id !== item.id
                                    ),
                                })
                              }
                              aria-label={s.deleteFact}
                              className="w-9 h-9 rounded-full flex items-center justify-center text-[#7B8194] hover:text-[#D93025]"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* SUBSCREEN 6: NOTIFICATIONS & SOUND ENGINE */}
              {subscreen === 'notifications' && (
                <div className="space-y-3.5">
                  <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium">
                          Звуковые эффекты приложения
                        </div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          Звуки нажатий, вкладок, печати, сундуков, Адвента и Соц. Кредита
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.soundEffectsEnabled}
                        label="Звуковые эффекты приложения"
                        onToggle={() => {
                          const next = !settings.soundEffectsEnabled;
                          onUpdateSettings({ soundEffectsEnabled: next });
                          if (next) {
                            playAppSound('done');
                          }
                        }}
                      />
                    </div>

                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium">{s.hapticsTitle}</div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          {s.hapticsDesc}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.hapticsAndSound}
                        label={s.hapticsTitle}
                        onToggle={() =>
                          onUpdateSettings({ hapticsAndSound: !settings.hapticsAndSound })
                        }
                      />
                    </div>

                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium">
                          {s.notifyCompleteTitle}
                        </div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          {s.notifyCompleteDesc}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.notifyOnComplete}
                        label={s.notifyCompleteTitle}
                        onToggle={() =>
                          onUpdateSettings({
                            notifyOnComplete: !settings.notifyOnComplete,
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* Sound Theme Preset & Dual Audio Mixer (Music + Interface SFX) */}
                  {(() => {
                    const sfxVolVal = Math.round(
                      (settings.sfxVolume ?? settings.soundVolume ?? 0.85) * 100
                    );
                    const musicVolVal = Math.round(
                      (settings.musicVolume ?? 0.65) * 100
                    );
                    const volTrackStyle = {
                      background: isDarkEffective
                        ? `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${sfxVolVal}%, #2B2E3B ${sfxVolVal}%, #2B2E3B 100%)`
                        : `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${sfxVolVal}%, #DCE2EE ${sfxVolVal}%, #DCE2EE 100%)`,
                    };
                    const musicTrackStyle = {
                      background: isDarkEffective
                        ? `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${musicVolVal}%, #2B2E3B ${musicVolVal}%, #2B2E3B 100%)`
                        : `linear-gradient(${trackDir}, var(--m3-accent) 0%, var(--m3-accent) ${musicVolVal}%, #DCE2EE ${musicVolVal}%, #DCE2EE 100%)`,
                    };

                    const SOUND_EFFECT_TESTS: Array<{
                      id: string;
                      label: string;
                      play: () => void;
                    }> = [
                      { id: 'tap', label: 'Клик', play: () => playAppSound('tap', true) },
                      { id: 'tab', label: 'Вкладка', play: () => playAppSound('tab', true) },
                      { id: 'type', label: 'Клавиша', play: () => playAppSound('type', true) },
                      { id: 'send', label: 'Отправка', play: () => playAppSound('send', true) },
                      { id: 'done', label: 'Успех', play: () => playAppSound('done', true) },
                      { id: 'tokens', label: 'Жетоны', play: () => playAppSound('tokens', true) },
                      { id: 'jar-tap', label: 'Удар банки', play: () => playJarTapSound(0.65, true) },
                      { id: 'jar-shatter', label: 'Разбитие банки', play: () => playJarShatterSound(true) },
                      { id: 'chest-open', label: 'Сундук', play: () => playAppSound('chest-open', true) },
                      { id: 'chest-reveal', label: 'Дроп', play: () => playAppSound('chest-reveal', true) },
                      { id: 'luck-up', label: 'Удача +', play: () => playAppSound('luck-up', true) },
                      { id: 'luck-down', label: 'Удача -', play: () => playAppSound('luck-down', true) },
                      { id: 'banana', label: 'Банан', play: () => playAppSound('banana', true) },
                      { id: 'advent', label: 'Адвент', play: () => playAppSound('advent', true) },
                      { id: 'reward', label: 'Награда / Квест', play: () => playRewardStingerSfx(true) },
                    ];

                    return (
                      <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                              Звуковая тема интерфейса
                            </span>
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-[#5A5F72] dark:text-[#9FA4B5]">
                              {SOUND_PRESET_OPTIONS.find((p) => p.id === (settings.soundPreset ?? 'material'))?.label}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {SOUND_PRESET_OPTIONS.map((preset) => {
                              const active = (settings.soundPreset ?? 'material') === preset.id;
                              return (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() => {
                                    onUpdateSettings({ soundPreset: preset.id });
                                    window.setTimeout(() => playAppSound('done', true), 40);
                                  }}
                                  style={
                                    active
                                      ? {
                                          backgroundColor: 'var(--m3-accent-container)',
                                          color: 'var(--m3-on-accent-container)',
                                          borderColor: 'var(--m3-accent)',
                                        }
                                      : undefined
                                  }
                                  className={`min-h-[54px] px-3 py-2 rounded-2xl border text-start transition-all active:scale-[0.98] ${
                                    active
                                      ? 'font-semibold shadow-2xs'
                                      : 'bg-[#F5F7FC] dark:bg-[#232632] border-black/[0.05] dark:border-white/[0.07] text-[#111318] dark:text-[#F0F2F8]'
                                  }`}
                                >
                                  <div className="text-xs font-semibold truncate">{preset.label}</div>
                                  <div className="text-[10.5px] opacity-75 truncate mt-0.5">{preset.description}</div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-2 pt-1 border-t border-black/[0.05] dark:border-white/[0.06]">
                          <div className="flex items-center justify-between gap-2 pt-2">
                            <span className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                              Громкость музыки и эмбиента (RPG, Плеер, Меню)
                            </span>
                            <span
                              style={{
                                backgroundColor: 'var(--m3-accent-soft)',
                                color: 'var(--m3-accent-ink)',
                              }}
                              className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold tabular-nums"
                            >
                              {musicVolVal}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={musicVolVal}
                            aria-label="Громкость музыки"
                            style={musicTrackStyle}
                            onChange={(e) => {
                              const nextVol = Math.round(Number(e.target.value)) / 100;
                              onUpdateSettings({ musicVolume: nextVol });
                            }}
                            className="m3-slider w-full"
                          />
                        </div>

                        <div className="space-y-2 pt-1 border-t border-black/[0.05] dark:border-white/[0.06]">
                          <div className="flex items-center justify-between gap-2 pt-2">
                            <span className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                              Громкость звуков интерфейса
                            </span>
                            <span
                              style={{
                                backgroundColor: 'var(--m3-accent-soft)',
                                color: 'var(--m3-accent-ink)',
                              }}
                              className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold tabular-nums"
                            >
                              {sfxVolVal}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={sfxVolVal}
                            aria-label="Громкость звуков интерфейса"
                            style={volTrackStyle}
                            onChange={(e) => {
                              const nextVol = Math.round(Number(e.target.value)) / 100;
                              onUpdateSettings({ soundVolume: nextVol, sfxVolume: nextVol });
                            }}
                            onMouseUp={() => playAppSound('tap', true)}
                            onTouchEnd={() => playAppSound('tap', true)}
                            className="m3-slider w-full"
                          />
                        </div>

                        <div className="space-y-2 pt-1 border-t border-black/[0.05] dark:border-white/[0.06]">
                          <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5] pt-2">
                            Проверка всех звуковых эффектов
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            {SOUND_EFFECT_TESTS.map((sfx) => (
                              <button
                                key={sfx.id}
                                type="button"
                                onClick={sfx.play}
                                className="min-h-[38px] px-2.5 rounded-xl bg-[#F5F7FC] hover:bg-[#EAEFF9] dark:bg-[#232632] dark:hover:bg-[#2A2E3D] border border-black/[0.05] dark:border-white/[0.07] text-[11.5px] font-semibold text-[#1A1C22] dark:text-[#E6E1E5] inline-flex items-center justify-center gap-1.5 active:scale-[0.96] transition-transform"
                              >
                                <Play className="w-3 h-3 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                                <span className="truncate">{sfx.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Social Credit Sound Selector, Presets & Custom Upload */}
                  <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                          <Volume2 className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            Звуки Социального Кредита
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                            Выберите основной MP3-джингл наград или загрузите свой
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                          (settings.socialCreditSoundId ?? 'up') === 'custom' && settings.customSocialCreditSound
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#5A5F72] dark:text-[#9FA4B5]'
                        }`}
                      >
                        {(settings.socialCreditSoundId ?? 'up') === 'custom' && settings.customSocialCreditSound
                          ? 'Свой звук'
                          : 'Встроенный MP3'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {SOCIAL_CREDIT_SOUND_PRESETS.map((scOpt) => {
                        const active = (settings.socialCreditSoundId ?? 'up') === scOpt.id;
                        const disabledCustom =
                          scOpt.id === 'custom' && !settings.customSocialCreditSound;
                        return (
                          <button
                            key={scOpt.id}
                            type="button"
                            disabled={disabledCustom}
                            onClick={() => {
                              onUpdateSettings({
                                socialCreditSoundId: scOpt.id as SocialCreditSoundId,
                              });
                              window.setTimeout(() => {
                                playSocialCreditEventSound(
                                  scOpt.id === 'high' || scOpt.id === 'down'
                                    ? scOpt.id
                                    : 'up',
                                  true
                                );
                              }, 30);
                            }}
                            style={
                              active
                                ? {
                                    backgroundColor: 'var(--m3-accent-container)',
                                    color: 'var(--m3-on-accent-container)',
                                    borderColor: 'var(--m3-accent)',
                                  }
                                : undefined
                            }
                            className={`px-3 py-2.5 rounded-2xl border text-start transition-all disabled:opacity-45 ${
                              active
                                ? 'font-semibold shadow-2xs'
                                : 'bg-[#F5F7FC] dark:bg-[#232632] border-black/[0.05] dark:border-white/[0.07]'
                            }`}
                          >
                            <div className="text-xs font-semibold truncate">{scOpt.label}</div>
                            <div className="text-[10.5px] opacity-75 truncate mt-0.5">
                              {scOpt.description}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          playSocialCreditEventSound('up', true);
                        }}
                        className="min-h-[40px] px-2.5 rounded-2xl bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#242836] dark:hover:bg-[#2D3244] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-transform"
                      >
                        <Play className="w-3.5 h-3.5 shrink-0" />
                        <span>Рост</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playSocialCreditEventSound('high', true);
                        }}
                        className="min-h-[40px] px-2.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 text-xs font-semibold text-emerald-800 dark:text-emerald-200 inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-transform"
                      >
                        <Play className="w-3.5 h-3.5 shrink-0" />
                        <span>Рубеж</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playSocialCreditEventSound('down', true);
                        }}
                        className="min-h-[40px] px-2.5 rounded-2xl bg-[#FDECEA] hover:bg-[#FAD2CF] dark:bg-[#49181C] dark:hover:bg-[#5E2025] text-xs font-semibold text-[#B3261E] dark:text-[#FFDAD6] inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-transform"
                      >
                        <Play className="w-3.5 h-3.5 shrink-0" />
                        <span>Сирена</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        style={{
                          backgroundColor: 'var(--m3-accent)',
                          color: 'var(--m3-on-accent)',
                        }}
                        className="flex-1 min-w-[190px] min-h-[44px] px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.98] transition-transform"
                      >
                        <Upload className="w-4 h-4 shrink-0" />
                        <span>Свой звук Соц. Кредита (.mp3/.wav)</span>
                        <input
                          type="file"
                          accept="audio/*,.mp3,.wav"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            try {
                              const dataUrl = await readAudioFileAsDataUrl(file);
                              onUpdateSettings({
                                customSocialCreditSound: dataUrl,
                                socialCreditSoundId: 'custom',
                              });
                              setCustomScSoundNotice({
                                text: `Загружен звук «${file.name}»!`,
                              });
                              window.setTimeout(() => {
                                playSocialCreditEventSound('up', true, dataUrl);
                              }, 60);
                            } catch (err) {
                              setCustomScSoundNotice({
                                text:
                                  err instanceof Error
                                    ? err.message
                                    : 'Не удалось загрузить аудиофайл',
                                isError: true,
                              });
                            }
                          }}
                        />
                      </label>

                      {settings.customSocialCreditSound && (
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateSettings({
                              customSocialCreditSound: null,
                              socialCreditSoundId: 'up',
                            });
                            setCustomScSoundNotice({
                              text: 'Возвращены встроенные звуки Социального Кредита',
                            });
                          }}
                          className="min-h-[44px] px-4 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2F3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center justify-center gap-1.5"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                          <span>Сбросить</span>
                        </button>
                      )}
                    </div>

                    {customScSoundNotice && (
                      <div
                        className={`text-xs rounded-2xl px-3 py-2 font-medium ${
                          customScSoundNotice.isError
                            ? 'bg-[#FDECEA] dark:bg-[#49181C] text-[#B3261E] dark:text-[#FFDAD6]'
                            : 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                        }`}
                      >
                        {customScSoundNotice.text}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SUBSCREEN 7: SECURITY & SIGN-IN (Android 15 Material You) */}
              {subscreen === 'security' && (() => {
                const ua =
                  typeof navigator !== 'undefined' ? navigator.userAgent : '';
                const detectedOs = /Android/i.test(ua)
                  ? 'Android'
                  : /iPhone|iPad/i.test(ua)
                  ? 'iOS / iPadOS'
                  : /Windows/i.test(ua)
                  ? 'Windows'
                  : /Mac OS X/i.test(ua)
                  ? 'macOS'
                  : 'Linux / Desktop';
                const detectedBrowser = /Edg/i.test(ua)
                  ? 'Microsoft Edge'
                  : /Chrome/i.test(ua)
                  ? 'Google Chrome'
                  : /Firefox/i.test(ua)
                  ? 'Mozilla Firefox'
                  : /Safari/i.test(ua)
                  ? 'Apple Safari'
                  : 'Web Browser';

                const handleAddPasskey = async () => {
                  let label = `Passkey · ${detectedBrowser} (${detectedOs})`;
                  try {
                    if (
                      typeof window !== 'undefined' &&
                      window.PublicKeyCredential &&
                      navigator.credentials?.create
                    ) {
                      const challenge = new Uint8Array(32);
                      crypto.getRandomValues(challenge);
                      const userId = new Uint8Array(16);
                      crypto.getRandomValues(userId);
                      await navigator.credentials
                        .create({
                          publicKey: {
                            challenge,
                            rp: { name: 'ORETM AI' },
                            user: {
                              id: userId,
                              name: activeProfile?.email || 'user@oretm.ai',
                              displayName: activeProfile?.name || 'ORETM User',
                            },
                            pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
                            timeout: 15000,
                          },
                        })
                        .catch(() => null);
                    }
                  } catch {
                    // Safe fallback in sandboxed iframe
                  }
                  const nextPasskey = {
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    label,
                    createdAt: Date.now(),
                  };
                  onUpdateSettings({
                    securityPasskeys: [nextPasskey, ...settings.securityPasskeys],
                  });
                  setPasskeyToast(f.securityPasskeyAddedToast);
                  window.setTimeout(() => setPasskeyToast(''), 2600);
                };

                const nonEmptySessions = sessions.filter((cs) => cs.messages.length > 0);

                return (
                <div className="space-y-3">
                  {/* Accordion 1: Рекомендации, Passkey и способ входа */}
                  <SettingsAccordionCard
                    title={f.securitySignInHeader}
                    summary={`${
                      activeProfile ? activeProfile.email : t.guestProfile
                    } · Passkeys: ${settings.securityPasskeys.length}`}
                    icon={<KeyRound className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen('security-signin', true)}
                    onToggle={() => toggleSubAccordion('security-signin', true)}
                  >
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{f.securityKeysTitle}</div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          {passkeyToast ||
                            (settings.securityPasskeys.length > 0
                              ? `${settings.securityPasskeys.length} · ${settings.securityPasskeys[0].label}`
                              : f.securityPasskeyMissingSub)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleAddPasskey()}
                        style={{
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                        }}
                        className="min-h-[36px] px-3.5 rounded-full text-xs font-semibold shrink-0"
                      >
                        {f.securityAddBtn}
                      </button>
                    </div>

                    {settings.securityPasskeys.length > 0 && (
                      <div className="px-4 py-2.5 space-y-1.5 bg-[#F8FAFE] dark:bg-[#151720]">
                        {settings.securityPasskeys.map((pk) => (
                          <div
                            key={pk.id}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="truncate text-[#1A1C22] dark:text-[#E6E1E5] inline-flex items-center gap-1.5 min-w-0">
                              <KeyRound className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                              <span className="truncate">{pk.label}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateSettings({
                                  securityPasskeys: settings.securityPasskeys.filter(
                                    (item) => item.id !== pk.id
                                  ),
                                })
                              }
                              aria-label={s.deleteFact}
                              className="p-1 text-[#7B8194] hover:text-[#D93025]"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowDevicesPanel((v) => !v)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                          {f.securityDevicesCheckTitle}
                        </div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                          {detectedBrowser} · {detectedOs}
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#8A90A2] shrink-0 transition-transform ${
                          showDevicesPanel ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {showDevicesPanel && (
                      <div className="px-4 py-3 bg-[#F6F8FD] dark:bg-[#14161E] text-xs space-y-1.5">
                        <div className="flex items-center gap-2 font-semibold text-[#111318] dark:text-[#F0F2F8]">
                          <Laptop className="w-4 h-4" style={{ color: 'var(--m3-accent)' }} />
                          <span>{detectedBrowser} · {detectedOs}</span>
                        </div>
                        <div className="text-[#5A5F72] dark:text-[#9FA4B5]">
                          {activeProfile
                            ? `${activeProfile.name} (${activeProfile.email})`
                            : t.guestProfile}
                        </div>
                      </div>
                    )}

                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{s.signInMethodTitle}</div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                          {activeProfile
                            ? `Google (${activeProfile.email})`
                            : s.guestProfileDesc}
                        </div>
                      </div>
                      {activeProfile ? (
                        <button
                          type="button"
                          onClick={onSignOut}
                          className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full bg-[#FDECEA] dark:bg-[#49181C]/75 text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6] shrink-0"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>{s.signOut}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onOpenGoogleAuth}
                          style={{
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                          }}
                          className="min-h-[36px] px-3.5 rounded-full text-xs font-semibold shrink-0"
                        >
                          {s.signIn}
                        </button>
                      )}
                    </div>

                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium">{s.maskKeysTitle}</div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          {s.maskKeysDesc}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.maskKeysInUi}
                        label={s.maskKeysTitle}
                        onToggle={() =>
                          onUpdateSettings({ maskKeysInUi: !settings.maskKeysInUi })
                        }
                      />
                    </div>
                  </SettingsAccordionCard>

                  {/* Accordion 2: PIN-код и закрытые чаты */}
                  <SettingsAccordionCard
                    title={f.securityLockedChatsHeader}
                    summary={
                      settings.securityPin
                        ? `${f.securityPinSetSub} · ${nonEmptySessions.filter((cs) => cs.isLocked).length}`
                        : f.securityPinUnsetSub
                    }
                    icon={<Lock className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen('security-pin', false)}
                    onToggle={() => toggleSubAccordion('security-pin', false)}
                  >
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            {f.securityPinTitle}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                            {settings.securityPin
                              ? f.securityPinSetSub
                              : f.securityPinUnsetSub}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setPinEditorMode(settings.securityPin ? 'change' : 'set');
                              setPinInput('');
                              setPinError('');
                            }}
                            style={{
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                            }}
                            className="min-h-[36px] px-3.5 rounded-full text-xs font-semibold"
                          >
                            {settings.securityPin
                              ? f.securityPinChangeBtn
                              : f.securityPinSetBtn}
                          </button>
                          {settings.securityPin && (
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateSettings({ securityPin: '' });
                                setPinEditorMode('idle');
                              }}
                              className="min-h-[36px] px-3 rounded-full bg-[#FDECEA] dark:bg-[#49181C]/75 text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6]"
                            >
                              {f.securityPinRemoveBtn}
                            </button>
                          )}
                        </div>
                      </div>

                      {pinEditorMode !== 'idle' && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            value={pinInput}
                            onChange={(e) => {
                              setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                              setPinError('');
                            }}
                            placeholder="••••"
                            aria-label={f.securityPinEnterLabel}
                            className="w-28 h-11 px-3 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.1] text-center font-mono text-base tracking-[0.35em] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!/^\d{4}$/.test(pinInput)) {
                                setPinError(f.securityPinEnterLabel);
                                return;
                              }
                              onUpdateSettings({ securityPin: pinInput });
                              setPinInput('');
                              setPinError('');
                              setPinEditorMode('idle');
                            }}
                            style={{
                              backgroundColor: 'var(--m3-accent)',
                              color: 'var(--m3-on-accent)',
                            }}
                            className="min-h-[40px] px-4 rounded-full text-xs font-semibold"
                          >
                            {s.add}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPinEditorMode('idle');
                              setPinInput('');
                              setPinError('');
                            }}
                            className="min-h-[40px] px-3.5 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-xs font-medium"
                          >
                            {s.cancel}
                          </button>
                          {pinError && (
                            <div className="w-full text-xs text-[#D93025]">{pinError}</div>
                          )}
                        </div>
                      )}
                    </div>

                    {settings.securityPin &&
                      nonEmptySessions.length > 0 &&
                      onToggleLockSession && (
                        <div className="p-4 space-y-2">
                          <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                            {f.securityLockedChatsListTitle}
                          </div>
                          <div className="space-y-1.5 max-h-48 overflow-y-auto chat-scroll">
                            {nonEmptySessions.map((cs) => {
                              const isLocked = Boolean(cs.isLocked);
                              const isUnlockedNow = unlockedSessionIds.includes(cs.id);
                              return (
                                <div
                                  key={cs.id}
                                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#F5F7FC] dark:bg-[#232632]"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    {isLocked ? (
                                      <Lock className="w-3.5 h-3.5 shrink-0 text-[#E37400]" />
                                    ) : (
                                      <LockOpen className="w-3.5 h-3.5 shrink-0 text-[#7B8194]" />
                                    )}
                                    <span className="text-xs font-medium truncate">
                                      {cs.title}
                                    </span>
                                    {isLocked && isUnlockedNow && (
                                      <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10">
                                        <Check className="w-3 h-3" />
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => onToggleLockSession(cs.id)}
                                    className="min-h-[30px] px-2.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] shrink-0"
                                  >
                                    {isLocked
                                      ? f.securityUnlockChatBtn
                                      : f.securityLockChatBtn}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                  </SettingsAccordionCard>

                  {/* Accordion 3: Многофакторная аутентификация и сеансы */}
                  <SettingsAccordionCard
                    title={f.securityMfaHeader}
                    summary={`${
                      settings.mfaAuthenticatorApp || settings.mfaSmsEnabled
                        ? f.securityMfaOn
                        : f.securityMfaOff
                    } · ${detectedBrowser}`}
                    icon={<Shield className="w-[18px] h-[18px]" />}
                    isOpen={isSubAccordionOpen('security-mfa', false)}
                    onToggle={() => toggleSubAccordion('security-mfa', false)}
                  >
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{f.securityMfaAppTitle}</div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          {settings.mfaAuthenticatorApp
                            ? `${f.securityMfaOn} · ORETM-2FA-K9P4`
                            : f.securityMfaOff}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.mfaAuthenticatorApp}
                        label={f.securityMfaAppTitle}
                        onToggle={() =>
                          onUpdateSettings({
                            mfaAuthenticatorApp: !settings.mfaAuthenticatorApp,
                          })
                        }
                      />
                    </div>

                    <div className="px-4 py-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium">{f.securityMfaSmsTitle}</div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                            {settings.mfaSmsEnabled
                              ? settings.mfaSmsPhone || f.securityMfaOn
                              : f.securityMfaOff}
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.mfaSmsEnabled}
                          label={f.securityMfaSmsTitle}
                          onToggle={() =>
                            onUpdateSettings({ mfaSmsEnabled: !settings.mfaSmsEnabled })
                          }
                        />
                      </div>
                      {settings.mfaSmsEnabled && (
                        <input
                          type="tel"
                          value={settings.mfaSmsPhone}
                          onChange={(e) =>
                            onUpdateSettings({ mfaSmsPhone: e.target.value })
                          }
                          placeholder={f.securityMfaSmsPhonePlaceholder}
                          className="w-full h-10 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm focus:outline-none"
                        />
                      )}
                    </div>

                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="m3-icon-badge w-9 h-9 flex items-center justify-center shrink-0">
                          <Laptop className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                            {f.securityActiveSessionsTitle}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                            {f.securityCurrentDeviceSub} · {detectedBrowser} · {detectedOs}
                          </div>
                        </div>
                      </div>
                      <span className="w-2.5 h-2.5 rounded-full bg-[#188038] shrink-0" />
                    </div>
                  </SettingsAccordionCard>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ customApiKey: '', openRouterApiKey: '' })
                    }
                    className="w-full min-h-[46px] rounded-full bg-[#FDECEA] dark:bg-[#49181C]/75 text-sm font-medium text-[#8C1D18] dark:text-[#FFDAD6]"
                  >
                    {s.deleteApiKeysBtn}
                  </button>
                </div>
                );
              })()}

              {/* SUBSCREEN: INTEGRATIONS */}
              {subscreen === 'integrations' && (() => {
                const passwordCountLabel = formatIntegrationPasswordCount(
                  settings.integrationPasswords.length,
                  language,
                  f
                );
                const serviceRows: Array<{
                  id: IntegrationModalKind;
                  title: string;
                  status: string;
                  icon: typeof Mail;
                  connected: boolean;
                  isSoon?: boolean;
                }> = [
                  {
                    id: 'email',
                    title: f.integrationEmailTitle,
                    status: settings.integrationEmailConnected
                      ? settings.integrationEmailAddress || f.integrationConnectedStatus
                      : f.integrationConnectStatus,
                    icon: Mail,
                    connected: settings.integrationEmailConnected,
                  },
                  {
                    id: 'calendar',
                    title: f.integrationCalendarTitle,
                    status: settings.integrationCalendarConnected
                      ? f.integrationConnectedStatus
                      : f.integrationConnectStatus,
                    icon: Calendar,
                    connected: settings.integrationCalendarConnected,
                  },
                  {
                    id: 'contacts',
                    title: f.integrationContactsTitle,
                    status: settings.integrationContactsConnected
                      ? f.integrationConnectedStatus
                      : f.integrationConnectStatus,
                    icon: Users,
                    connected: settings.integrationContactsConnected,
                  },
                  {
                    id: 'wallet',
                    title: f.integrationWalletTitle,
                    status: f.integrationSoonBadge,
                    icon: Wallet,
                    connected: false,
                    isSoon: true,
                  },
                  {
                    id: 'passwords',
                    title: f.integrationPasswordsTitle,
                    status: passwordCountLabel,
                    icon: KeyRound,
                    connected: settings.integrationPasswords.length > 0,
                  },
                ];

                return (
                  <div className="space-y-4">
                    {/* Card 1: Personal Services & Vault Card */}
                    <section className="space-y-1.5">
                      <h2 className="px-3 text-xs font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.integrationsServicesHeader}
                      </h2>
                      <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        {serviceRows.map((svc) => {
                          const Icon = svc.icon;
                          return (
                            <button
                              key={svc.id}
                              type="button"
                              onClick={() => {
                                if (svc.id === 'email') {
                                  setEmailModalDraft(
                                    settings.integrationEmailAddress ||
                                      activeProfile?.email ||
                                      ''
                                  );
                                }
                                setActiveIntegrationModal(svc.id);
                              }}
                              className="w-full px-4 py-3.5 min-h-[60px] flex items-center justify-between gap-3 text-start hover:bg-[#F5F7FC] dark:hover:bg-[#222531] active:scale-[0.995] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <span
                                  style={
                                    svc.connected
                                      ? {
                                          backgroundColor: 'var(--m3-accent-container)',
                                          color: 'var(--m3-on-accent-container)',
                                        }
                                      : undefined
                                  }
                                  className="m3-icon-badge w-10 h-10 flex items-center justify-center shrink-0"
                                >
                                  <Icon className="w-[18px] h-[18px]" />
                                </span>
                                <span className="text-[14.5px] font-medium text-[#111318] dark:text-[#F0F2F8] truncate">
                                  {svc.title}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0 max-w-[48%]">
                                <span
                                  style={
                                    svc.connected
                                      ? { color: 'var(--m3-accent-ink)' }
                                      : undefined
                                  }
                                  className={`text-xs font-semibold truncate ${
                                    svc.isSoon
                                      ? 'px-2.5 py-0.5 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-[#5A5F72] dark:text-[#A8B0C2]'
                                      : svc.connected
                                      ? ''
                                      : 'text-[#5A5F72] dark:text-[#9FA4B5]'
                                  }`}
                                >
                                  {svc.status}
                                </span>
                                <ChevronRight
                                  className={`w-4 h-4 text-[#8A90A2] shrink-0 ${
                                    isRtl ? 'rotate-180' : ''
                                  }`}
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    {/* Card 2: Smart Modules & Studio Tools */}
                    <section className="space-y-1.5">
                      <h2 className="px-3 text-xs font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.integrationsModulesHeader}
                      </h2>
                      <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                        {[
                          {
                            key: 'enableGrounding' as const,
                            title: s.webSearchTitle,
                            desc: s.webSearchDesc,
                            checked: settings.enableGrounding,
                          },
                          {
                            key: 'autoDetectImageCommand' as const,
                            title: s.drawDetectTitle,
                            desc: s.drawDetectDesc,
                            checked: settings.autoDetectImageCommand,
                          },
                          {
                            key: 'integrationMapsEnabled' as const,
                            title: f.integrationsMapTitle,
                            desc: f.integrationsMapDesc,
                            checked: settings.integrationMapsEnabled,
                          },
                          {
                            key: 'integrationMusicEnabled' as const,
                            title: f.integrationsMusicTitle,
                            desc: f.integrationsMusicDesc,
                            checked: settings.integrationMusicEnabled,
                          },
                          {
                            key: 'integrationShoppingEnabled' as const,
                            title: f.integrationsShoppingTitle,
                            desc: f.integrationsShoppingDesc,
                            checked: settings.integrationShoppingEnabled,
                          },
                          {
                            key: 'integrationCodeStudioEnabled' as const,
                            title: f.integrationsCodeTitle,
                            desc: f.integrationsCodeDesc,
                            checked: settings.integrationCodeStudioEnabled,
                          },
                          {
                            key: 'integrationNotesEnabled' as const,
                            title: f.integrationsNotesTitle,
                            desc: f.integrationsNotesDesc,
                            checked: settings.integrationNotesEnabled,
                          },
                        ].map((row) => (
                          <div
                            key={row.key}
                            className="px-4 py-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                                {row.title}
                              </div>
                              <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                                {row.desc}
                              </div>
                            </div>
                            <ToggleSwitch
                              checked={row.checked}
                              label={row.title}
                              onToggle={() =>
                                onUpdateSettings({ [row.key]: !row.checked } as Partial<AppSettings>)
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                );
              })()}

              {/* SUBSCREEN: MEMORY IMPORT */}
              {subscreen === 'memory-import' && (() => {
                const previewFacts = extractMemoryFactsFromInput(memoryPasteText);

                const importLinesToMemory = (rawFacts: string[]) => {
                  const existingSet = new Set(
                    settings.memoryFacts.map((item) => item.text.trim().toLowerCase())
                  );
                  const freshFacts: Array<{ id: string; text: string; createdAt: number }> = [];
                  const baseNow = Date.now();
                  rawFacts.forEach((line, idx) => {
                    const cleaned = line
                      .replace(/^[-*•\d.)\s]+/, '')
                      .trim();
                    if (cleaned.length < 2) return;
                    const key = cleaned.toLowerCase();
                    if (existingSet.has(key)) return;
                    existingSet.add(key);
                    freshFacts.push({
                      id: `${baseNow}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
                      text: cleaned,
                      createdAt: baseNow + idx,
                    });
                  });
                  if (freshFacts.length > 0) {
                    onUpdateSettings({
                      memoryEnabled: true,
                      memoryFacts: [...freshFacts, ...settings.memoryFacts],
                    });
                  }
                  setMemoryImportNotice(
                    formatTemplate(f.memoryImportSuccess, {
                      count: String(freshFacts.length),
                    })
                  );
                };

                const handleMemoryFileUpload = (
                  e: React.ChangeEvent<HTMLInputElement>
                ) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const content =
                      typeof reader.result === 'string' ? reader.result : '';
                    const extracted = extractMemoryFactsFromInput(content, file.name);
                    importLinesToMemory(extracted);
                  };
                  reader.readAsText(file);
                };

                return (
                  <div className="space-y-4">
                    <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3.5">
                      <label className="block text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.memoryImportPasteLabel}
                      </label>
                      <textarea
                        rows={5}
                        value={memoryPasteText}
                        onChange={(e) => setMemoryPasteText(e.target.value)}
                        placeholder={f.memoryImportPastePlaceholder}
                        className="w-full p-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm resize-y focus:outline-none focus:border-[var(--m3-accent)]"
                      />

                      {previewFacts.length > 0 && (
                        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#F2F5FC] dark:bg-[#222532] text-xs font-medium text-[#323746] dark:text-[#C8D0E2]">
                          <span>
                            {formatTemplate(f.memoryImportFoundBadge, {
                              count: String(previewFacts.length),
                            })}
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={previewFacts.length === 0}
                          onClick={() => {
                            if (previewFacts.length === 0) return;
                            importLinesToMemory(previewFacts);
                            setMemoryPasteText('');
                          }}
                          style={{
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }}
                          className="flex-1 min-w-[200px] min-h-[44px] px-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-45 active:scale-[0.98] transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          <span>{f.memoryImportApplyBtn}</span>
                        </button>

                        <label className="min-h-[44px] px-4 rounded-full bg-[#F2F4FA] dark:bg-[#232632] hover:bg-[#E7EBF6] dark:hover:bg-[#2C3040] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer">
                          <Upload className="w-4 h-4" />
                          <span>{f.memoryImportFileBtn}</span>
                          <input
                            type="file"
                            accept=".txt,.md,.json,text/plain,application/json"
                            onChange={handleMemoryFileUpload}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {memoryImportNotice && (
                        <div
                          style={{
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                          }}
                          className="rounded-2xl px-3.5 py-2.5 text-xs font-semibold"
                        >
                          {memoryImportNotice}
                        </div>
                      )}
                    </div>

                    <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-2.5">
                      <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.memoryImportQuickTemplates}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {[
                          'Пиши кратко и по делу с готовыми примерами кода',
                          'Объясняй сложные темы простым языком по шагам',
                          'Предлагай лучшие практики TypeScript и React',
                        ].map((tpl) => (
                          <button
                            key={tpl}
                            type="button"
                            onClick={() => importLinesToMemory([tpl])}
                            className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#F4F6FB] dark:bg-[#232632] text-xs text-start hover:opacity-85 transition-opacity"
                          >
                            + {tpl}
                          </button>
                        ))}
                      </div>
                    </div>

                    {settings.memoryFacts.length > 0 && (
                      <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-2.5">
                        <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                          {formatTemplate(f.memoryImportStoredHeader, {
                            count: String(settings.memoryFacts.length),
                          })}
                        </div>
                        <div className="space-y-1.5 max-h-60 overflow-y-auto chat-scroll">
                          {settings.memoryFacts.map((fact) => (
                            <div
                              key={fact.id}
                              className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[#F4F6FB] dark:bg-[#232632] text-xs leading-snug"
                            >
                              <span className="min-w-0 break-words">{fact.text}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateSettings({
                                    memoryFacts: settings.memoryFacts.filter(
                                      (m) => m.id !== fact.id
                                    ),
                                  })
                                }
                                aria-label={s.deleteFact}
                                className="w-8 h-8 rounded-full flex items-center justify-center text-[#7B8194] hover:text-[#D93025] shrink-0"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* SUBSCREEN 8: STORAGE */}
              {subscreen === 'storage' && (
                <div className="space-y-4">
                  <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    <div className="px-4 py-3.5 flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <Database className="w-4 h-4" style={{ color: 'var(--m3-accent)' }} />
                        {s.chatsAndImages}
                      </span>
                      <span className="font-mono tabular-nums text-sm font-semibold">
                        {formatKb(storageSizes.chatsBytes, s)}
                      </span>
                    </div>
                    <div className="px-4 py-3.5 flex items-center justify-between">
                      <span className="text-sm">{s.libraryAndProjects}</span>
                      <span className="font-mono tabular-nums text-sm font-semibold">
                        {formatKb(storageSizes.extrasBytes, s)}
                      </span>
                    </div>
                    <div className="px-4 py-3.5 flex items-center justify-between">
                      <span className="text-sm">{s.profileSettingsSize}</span>
                      <span className="font-mono tabular-nums text-sm font-semibold">
                        {formatKb(storageSizes.settingsBytes, s)}
                      </span>
                    </div>
                  </div>

                  {!confirmClearImages ? (
                    <button
                      type="button"
                      onClick={() => setConfirmClearImages(true)}
                      className="w-full min-h-[46px] rounded-full bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] text-sm font-medium"
                    >
                      {s.clearImagesCacheBtn}
                    </button>
                  ) : (
                    <div className="rounded-[22px] bg-[#FDECEA] dark:bg-[#49181C]/80 p-3.5 space-y-2">
                      <p className="text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6] text-center">
                        {s.clearImagesConfirm}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmClearImages(false)}
                          className="min-h-[38px] rounded-full bg-white/80 dark:bg-black/25 text-xs font-medium"
                        >
                          {s.cancel}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onClearGeneratedImages();
                            setConfirmClearImages(false);
                          }}
                          className="min-h-[38px] rounded-full bg-[#D93025] text-xs font-medium text-white"
                        >
                          {s.clear}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SUBSCREEN: APP OPTIMIZATION */}
              {subscreen === 'optimization' && (() => {
                const effectiveHz = settings.batterySaver60Hz ? 60 : settings.refreshRateHz;
                const latencyQuality =
                  lastLatencyMs === null
                    ? { label: 'Готов к замеру', tone: 'neutral' as const }
                    : lastLatencyMs <= 1200
                    ? { label: 'Быстро', tone: 'fast' as const }
                    : lastLatencyMs <= 2800
                    ? { label: 'Стабильно', tone: 'normal' as const }
                    : { label: 'Медленно', tone: 'slow' as const };

                return (
                  <div className="space-y-4">
                    {/* Island 1: Response Speed & Frequency Indicator */}
                    <div className="m3-shell-card rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3.5 shadow-[0_4px_18px_rgba(15,23,42,0.03)] dark:shadow-none">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                            <Zap className="w-5 h-5" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                              Индикатор скорости отклика
                            </div>
                            <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                              Задержка первого токена от модели и частота интерфейса
                            </div>
                          </div>
                        </div>
                        <span
                          style={
                            latencyQuality.tone === 'fast'
                              ? {
                                  backgroundColor: 'var(--m3-accent-container)',
                                  color: 'var(--m3-on-accent-container)',
                                }
                              : undefined
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                            latencyQuality.tone === 'fast'
                              ? ''
                              : latencyQuality.tone === 'slow'
                              ? 'bg-[#FDECEA] dark:bg-[#49181C] text-[#8C1D18] dark:text-[#FFDAD6]'
                              : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#323746] dark:text-[#D5D9E6]'
                          }`}
                        >
                          {latencyQuality.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="rounded-2xl bg-[#F4F6FB] dark:bg-[#222531] px-3 py-2.5">
                          <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">
                            Последний отклик
                          </div>
                          <div className="font-mono text-sm font-bold tabular-nums text-[#111318] dark:text-[#F0F2F8] mt-0.5">
                            {lastLatencyMs !== null ? `${lastLatencyMs} мс` : '—'}
                          </div>
                        </div>
                        <div className="rounded-2xl bg-[#F4F6FB] dark:bg-[#222531] px-3 py-2.5">
                          <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">
                            Средний ({latencyCount})
                          </div>
                          <div className="font-mono text-sm font-bold tabular-nums text-[#111318] dark:text-[#F0F2F8] mt-0.5">
                            {avgLatencyMs !== null ? `${avgLatencyMs} мс` : '—'}
                          </div>
                        </div>
                        <div className="rounded-2xl bg-[#F4F6FB] dark:bg-[#222531] px-3 py-2.5">
                          <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">
                            Анимации
                          </div>
                          <div className="font-mono text-sm font-bold tabular-nums text-[#111318] dark:text-[#F0F2F8] mt-0.5">
                            {effectiveHz} Hz
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Island 2: Battery & Traffic Saver (60 Hz) */}
                    <div className="m3-shell-card rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                          <Gauge className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                              Экономия трафика и батареи (60 Гц)
                            </span>
                            {settings.batterySaver60Hz && (
                              <span
                                style={{
                                  backgroundColor: 'var(--m3-accent-container)',
                                  color: 'var(--m3-on-accent-container)',
                                }}
                                className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold"
                              >
                                60 Hz
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                            Фиксирует плавность на 60 Гц, отключает размытие стекла, свечение и зернистость фона для максимальной автономности
                          </div>
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.batterySaver60Hz}
                        label="Экономия трафика и батареи (60 Гц)"
                        onToggle={() => {
                          const next = !settings.batterySaver60Hz;
                          onUpdateSettings({
                            batterySaver60Hz: next,
                            ...(next ? { refreshRateHz: 60 } : {}),
                          });
                        }}
                      />
                    </div>

                    {/* Island 3: Long Chat Rendering Optimization */}
                    <div className="m3-shell-card rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                            <Layers className="w-5 h-5" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                              Оптимизация рендера длинных чатов
                            </div>
                            <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                              Виртуализирует старые сообщения для мгновенной прокрутки
                            </div>
                          </div>
                        </div>
                        <ToggleSwitch
                          checked={settings.longChatOptimization}
                          label="Оптимизация рендера длинных чатов"
                          onToggle={() =>
                            onUpdateSettings({
                              longChatOptimization: !settings.longChatOptimization,
                            })
                          }
                        />
                      </div>

                      {settings.longChatOptimization && (
                        <div className="space-y-2 pt-1 border-t border-black/[0.05] dark:border-white/[0.06]">
                          <div className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                            Окно видимых сообщений перед сворачиванием
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {([40, 80, 120] as const).map((size) => {
                              const active = settings.chatWindowSize === size;
                              return (
                                <button
                                  key={size}
                                  type="button"
                                  onClick={() =>
                                    onUpdateSettings({ chatWindowSize: size })
                                  }
                                  aria-pressed={active}
                                  style={
                                    active
                                      ? {
                                          backgroundColor: 'var(--m3-accent)',
                                          color: 'var(--m3-on-accent)',
                                        }
                                      : undefined
                                  }
                                  className={`min-h-[40px] rounded-2xl text-xs font-semibold m3-transition active:scale-[0.97] ${
                                    active
                                      ? 'shadow-xs'
                                      : 'bg-[#F4F6FB] dark:bg-[#222531] text-[#323746] dark:text-[#D5D9E6]'
                                  }`}
                                >
                                  {size} сообщ.
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Island 4: Clear Temporary Cache */}
                    <div className="m3-shell-card rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                          <Trash2 className="w-5 h-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            Очистить временный кэш
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                            Удаляет временные буферы, историю диктовки и старые ошибки, не затрагивая ваши чаты, заметки и ключи API
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isClearingTempCache}
                          onClick={async () => {
                            setIsClearingTempCache(true);
                            try {
                              const res = onClearTemporaryCache
                                ? await onClearTemporaryCache()
                                : { freedBytes: 0 };
                              setCacheClearNotice(
                                res.freedBytes > 0
                                  ? `Временный кэш очищен · освобождено ${formatKb(res.freedBytes, s)}`
                                  : 'Временный кэш успешно очищен'
                              );
                            } finally {
                              setIsClearingTempCache(false);
                            }
                          }}
                          style={{
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }}
                          className="flex-1 min-w-[180px] min-h-[44px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.97] m3-transition disabled:opacity-60"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>
                            {isClearingTempCache
                              ? 'Очищаю...'
                              : 'Очистить временный кэш'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigateSubscreen('storage')}
                          className="min-h-[44px] px-4 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] hover:opacity-90 active:scale-[0.97] m3-transition"
                        >
                          {t.storageTitle}
                        </button>
                      </div>

                      {cacheClearNotice && (
                        <div
                          style={{
                            backgroundColor: 'var(--m3-accent-soft)',
                            borderColor: 'var(--m3-accent)',
                          }}
                          className="rounded-2xl border px-3.5 py-2 text-xs font-medium text-[#111318] dark:text-[#F0F2F8] flex items-center gap-2"
                        >
                          <Check
                            className="w-4 h-4 shrink-0"
                            style={{ color: 'var(--m3-accent-ink)' }}
                          />
                          <span>{cacheClearNotice}</span>
                        </div>
                      )}
                    </div>

                    {/* Island 5: Live Module Diagnostics */}
                    <div className="m3-shell-card m3-glass-surface rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                            <Activity className="w-5 h-5" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                              Живая диагностика модулей
                            </div>
                            <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                              Проверяет звук, хранилище, синтез речи, Canvas 2D, тему, RPG и API /api/*
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isRunningDiag}
                        onClick={() => void runModuleDiagnostics()}
                        style={{
                          backgroundColor: 'var(--m3-accent)',
                          color: 'var(--m3-on-accent)',
                        }}
                        className="w-full min-h-[44px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-60"
                      >
                        <Activity className="w-4 h-4" />
                        <span>
                          {isRunningDiag
                            ? 'Проверка модулей...'
                            : 'Проверить все модули'}
                        </span>
                      </button>

                      {diagResults.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {diagResults.map((res) => (
                            <div
                              key={res.id}
                              className="px-3 py-2 rounded-2xl bg-[#F4F6FB] dark:bg-[#222531] flex items-start justify-between gap-2.5"
                            >
                              <div className="flex items-start gap-2 min-w-0">
                                {res.status === 'ok' ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                ) : res.status === 'warn' ? (
                                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                ) : (
                                  <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                                )}
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]">
                                    {res.label}
                                  </div>
                                  <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] break-words">
                                    {res.detail}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* SUBSCREEN 9: PRIVACY CENTER */}
              {subscreen === 'privacy' && (
                <div className="space-y-4">
                  <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium">{s.incognitoTitle}</div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          {s.incognitoDesc}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.incognitoMode}
                        label={s.incognitoTitle}
                        onToggle={() =>
                          onUpdateSettings({ incognitoMode: !settings.incognitoMode })
                        }
                      />
                    </div>
                    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-medium">
                          {s.sendMemoryTitle}
                        </div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          {s.sendMemoryDesc}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settings.memoryEnabled}
                        label={s.sendMemoryTitle}
                        onToggle={() =>
                          onUpdateSettings({ memoryEnabled: !settings.memoryEnabled })
                        }
                      />
                    </div>
                  </div>

                  <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] p-4 text-xs leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5]">
                    {s.localPrivacyNote}
                  </div>
                </div>
              )}

              {/* SUBSCREEN 10: HISTORY & DATA */}
              {subscreen === 'history' && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => navigateSubscreen('memory-import')}
                    className="w-full min-h-[50px] px-4 rounded-[22px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-sm font-medium"
                  >
                    <span className="flex items-center gap-3">
                      <Upload className="w-5 h-5" style={{ color: 'var(--m3-accent)' }} />
                      <span>{f.memoryImportTitle}</span>
                    </span>
                    <ChevronRight className={`w-4 h-4 text-[#5A5F72] ${isRtl ? 'rotate-180' : ''}`} />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="w-full min-h-[50px] px-4 rounded-[22px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-sm font-medium active:scale-[0.98] transition-transform"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <FileJson className="w-5 h-5 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                        <span className="truncate">{s.exportAllChatsBtn}</span>
                      </span>
                      <Download className="w-4 h-4 text-[#5A5F72] shrink-0" />
                    </button>

                    <label className="w-full min-h-[50px] px-4 rounded-[22px] bg-white dark:bg-[#1B1D26] border border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-sm font-medium cursor-pointer active:scale-[0.98] transition-transform">
                      <span className="flex items-center gap-3 min-w-0">
                        <Upload className="w-5 h-5 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                        <span className="truncate">Импорт бэкапа (.json)</span>
                      </span>
                      <input
                        type="file"
                        accept=".json,application/json"
                        onChange={handleImportJsonFile}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  {backupNotice && (
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-xs font-medium ${
                        backupNotice.ok
                          ? 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                          : 'bg-[#FDECEA] dark:bg-[#49181C] text-[#B3261E] dark:text-[#FFDAD6]'
                      }`}
                    >
                      {backupNotice.message}
                    </div>
                  )}

                  {!confirmClearChats ? (
                    <button
                      type="button"
                      onClick={() => setConfirmClearChats(true)}
                      className="w-full min-h-[48px] rounded-full bg-[#FDECEA] dark:bg-[#49181C]/75 text-[#8C1D18] dark:text-[#FFDAD6] font-medium text-sm flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>{s.deleteAllChatsBtn}</span>
                    </button>
                  ) : (
                    <div className="rounded-[22px] bg-[#FDECEA] dark:bg-[#49181C]/85 p-4 space-y-2.5">
                      <p className="text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6] text-center">
                        {s.deleteAllChatsConfirm}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmClearChats(false)}
                          className="min-h-[40px] rounded-full bg-white/80 dark:bg-black/25 text-xs font-medium"
                        >
                          {s.cancel}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onClearAllChats();
                            setConfirmClearChats(false);
                            onClose();
                          }}
                          className="min-h-[40px] rounded-full bg-[#D93025] text-xs font-medium text-white"
                        >
                          {s.deleteAll}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SUBSCREEN: PLANS */}
              {subscreen === 'plans' && (
                <div className="space-y-4">
                  <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-11 h-11 rounded-2xl bg-[#E8F1FF] dark:bg-[#1E2A40] border border-sky-400/25 flex items-center justify-center shrink-0">
                        <PlansBrandIcon className="w-7 h-7" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          Текущий тариф
                        </div>
                        <div className="text-base font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                          {activePlan.name}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateSubscreen('region-currency')}
                      className="min-h-[38px] px-3.5 rounded-full bg-[#F2F4FA] hover:bg-[#E7ECF7] dark:bg-[#232632] dark:hover:bg-[#2B2F3D] text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <span className="text-[10.5px] font-bold opacity-75">{activeRegion.id.split('-')[0].toUpperCase()}</span>
                      <span>{activeRegion.currencyCode}</span>
                      <ChevronRight className={`w-3.5 h-3.5 opacity-70 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {SUBSCRIPTION_PLANS.map((plan) => {
                      const isCurrent = plan.id === activePlan.id;
                      const isFeaturesOpen = isSubAccordionOpen(
                        `plan-features-${plan.id}`,
                        isCurrent
                      );
                      const priceText =
                        plan.baseEurMonthly === 0
                          ? 'Бесплатно'
                          : `${formatConvertedEurPrice(plan.baseEurMonthly, activeRegion)}/мес`;
                      return (
                        <div
                          key={plan.id}
                          style={
                            plan.highlighted
                              ? { borderColor: 'var(--m3-accent)' }
                              : undefined
                          }
                          className={`rounded-[24px] bg-white dark:bg-[#1B1D26] border p-4 space-y-2.5 ${
                            plan.highlighted
                              ? 'border-2'
                              : 'border-black/[0.06] dark:border-white/[0.07]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[15.5px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                                  {plan.name}
                                </span>
                                <span
                                  style={{
                                    backgroundColor: 'var(--m3-accent-soft)',
                                    color: 'var(--m3-accent-ink)',
                                  }}
                                  className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold"
                                >
                                  {plan.badge}
                                </span>
                              </div>
                              <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                                Ежедневный подарок: {plan.dailyGiftAfterPromo}
                              </div>
                            </div>
                            <div className="text-sm font-bold tabular-nums text-[#111318] dark:text-[#F0F2F8] shrink-0">
                              {priceText}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleSubAccordion(`plan-features-${plan.id}`, isCurrent)}
                            aria-expanded={isFeaturesOpen}
                            className="w-full min-h-[36px] px-3 py-1.5 rounded-2xl bg-[#F4F6FB] dark:bg-[#232632] hover:bg-[#EAEFF8] dark:hover:bg-[#2A2E3D] flex items-center justify-between gap-2 text-xs font-semibold text-[#323746] dark:text-[#C8D0E2] transition-colors"
                          >
                            <span>Что входит ({plan.features.length})</span>
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                isFeaturesOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {isFeaturesOpen && (
                            <ul className="space-y-1.5 text-xs text-[#434A5E] dark:text-[#B8C2D8] pt-1">
                              {plan.features.map((feat, idx) => (
                                <li key={idx} className="flex items-start gap-2">
                                  <Check
                                    className="w-3.5 h-3.5 shrink-0 mt-0.5"
                                    style={{ color: 'var(--m3-accent)' }}
                                  />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {plan.baseEurMonthly > 0 && (
                            <button
                              type="button"
                              disabled={isCurrent}
                              onClick={() => {
                                if (onCheckoutPlan) {
                                  onCheckoutPlan(plan.id);
                                } else {
                                  onOpenPremium();
                                }
                              }}
                              style={
                                isCurrent
                                  ? undefined
                                  : {
                                      backgroundColor: 'var(--m3-accent)',
                                      color: 'var(--m3-on-accent)',
                                    }
                              }
                              className={`w-full min-h-[42px] rounded-full text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] m3-transition ${
                                isCurrent
                                  ? 'bg-[#EEF2FA] dark:bg-[#252836] text-[#5A5F72] dark:text-[#9FA4B5] cursor-default'
                                  : ''
                              }`}
                            >
                              {isCurrent ? 'Активный тариф' : `Выбрать ${plan.name}`}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {onOpenPlansOrStore && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPlansOrStore('plans');
                      }}
                      className="w-full min-h-[46px] rounded-full bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] flex items-center justify-center gap-2"
                    >
                      <Star className="w-4 h-4" style={{ color: 'var(--m3-accent)' }} />
                      <span>Открыть полный экран «Планы и Магазин»</span>
                    </button>
                  )}
                </div>
              )}

              {/* SUBSCREEN: TOKENS & STORE */}
              {subscreen === 'tokens' && (
                <div className="space-y-4">
                  <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          style={{
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                          }}
                          className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                        >
                          <TokenBrandIcon className="w-7 h-7" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                            Баланс жетонов ORETM AI
                          </div>
                          <motion.div
                            key={tokenEconomy?.balance ?? 0}
                            initial={{ scale: 0.9, y: -2 }}
                            animate={{ scale: 1, y: 0 }}
                            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                            className="font-display text-2xl font-bold tabular-nums text-[#111318] dark:text-[#F0F2F8]"
                          >
                            {tokenEconomy?.balance ?? 0} ж.
                          </motion.div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span
                          style={{
                            backgroundColor: 'var(--m3-accent-soft)',
                            color: 'var(--m3-accent-ink)',
                          }}
                          className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
                        >
                          {activePlan.name}
                        </span>
                        {socialCredit && (
                          <SocialCreditCounterBadge score={socialCredit.score} compact />
                        )}
                      </div>
                    </div>

                    {onRedeemPromocode && (
                      <button
                        type="button"
                        onClick={() => navigateSubscreen('promocodes')}
                        className="w-full min-h-[44px] rounded-[18px] bg-[#F5F7FC] hover:bg-[#EAEFF9] dark:bg-[#232632] dark:hover:bg-[#2A2E3D] border border-black/[0.05] dark:border-white/[0.07] px-3.5 flex items-center justify-between gap-2 text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] active:scale-[0.985] m3-transition"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Tag className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                          <span className="truncate">Активировать промокод и Социальный кредит</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#5A5F72] dark:text-[#9FA4B5] shrink-0" />
                      </button>
                    )}

                    {giftStatus && (
                      <div className="rounded-[18px] bg-[#F5F7FC] dark:bg-[#232632] p-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8] flex items-center gap-1.5">
                            <TokenBrandIcon className="w-4 h-4 shrink-0" />
                            <span>
                              {giftStatus.isPromoPeriod
                                ? `Ежедневный подарок (День ${giftStatus.promoDayNumber} из ${PROMO_DAYS_TOTAL})`
                                : 'Ежедневный подарок дня'}
                            </span>
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 tabular-nums">
                            {giftStatus.available
                              ? `Доступно сейчас: +${giftStatus.rewardAmount} ж.`
                              : `Следующий подарок через ${formatGiftCountdown(giftStatus.msRemaining)}`}
                          </div>
                        </div>
                        {onClaimDailyGift && (
                          <button
                            type="button"
                            disabled={!giftStatus.available}
                            onClick={() => {
                              onClaimDailyGift();
                              setGiftNowTs(Date.now());
                            }}
                            style={
                              giftStatus.available
                                ? {
                                    backgroundColor: 'var(--m3-accent)',
                                    color: 'var(--m3-on-accent)',
                                  }
                                : undefined
                            }
                            className={`min-h-[40px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${
                              giftStatus.available
                                ? 'active:scale-[0.97] transition-transform'
                                : 'bg-black/[0.06] dark:bg-white/[0.08] text-[#5A5F72] dark:text-[#9FA4B5] cursor-default'
                            }`}
                          >
                            {giftStatus.available ? (
                              <>
                                <TokenBrandIcon className="w-4 h-4 shrink-0" />
                                <span>Забрать +{giftStatus.rewardAmount}</span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5" />
                                <span>Получено</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Token Cost Breakdown (Collapsible) */}
                  <SettingsAccordionCard
                    title="Стоимость действий"
                    summary={`Чат 0 ж. · Фото ${TOKEN_COSTS.image} ж. · Видео ${TOKEN_COSTS.video} ж.`}
                    icon={<TokenBrandIcon className="w-5 h-5" />}
                    isOpen={isSubAccordionOpen('tokens-costs', false)}
                    onToggle={() => toggleSubAccordion('tokens-costs', false)}
                  >
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {[
                        { label: 'Обычный чат с ИИ', cost: `${TOKEN_COSTS.chat} ж. (бесплатно)` },
                        { label: 'Создать картинку', cost: `${TOKEN_COSTS.image} ж.` },
                        { label: 'Создать GIF', cost: `${TOKEN_COSTS.gif} ж.` },
                        { label: 'Код в Code Studio', cost: `${TOKEN_COSTS.codeStudio} ж.` },
                        { label: 'Улучшение фото', cost: `${TOKEN_COSTS.photoEnhance} ж.` },
                        { label: 'Генерация видео', cost: `${TOKEN_COSTS.video} ж.` },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="rounded-2xl bg-[#F5F7FC] dark:bg-[#232632] px-3 py-2.5 flex items-center justify-between gap-2"
                        >
                          <span className="text-[#434A5E] dark:text-[#C5CAD8] truncate">
                            {row.label}
                          </span>
                          <span className="font-mono font-semibold text-[#111318] dark:text-[#F0F2F8] shrink-0 tabular-nums">
                            {row.cost}
                          </span>
                        </div>
                      ))}
                    </div>
                  </SettingsAccordionCard>

                  {/* Token Packs */}
                  <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                        Пакеты жетонов
                      </span>
                      <button
                        type="button"
                        onClick={() => navigateSubscreen('region-currency')}
                        className="text-xs font-medium inline-flex items-center gap-1"
                        style={{ color: 'var(--m3-accent-ink)' }}
                      >
                        <span>
                          {activeRegion.id.split('-')[0].toUpperCase()} · {activeRegion.currencyCode}
                        </span>
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      {TOKEN_PACKS.map((pack) => (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() => {
                            if (onCheckoutPack) {
                              onCheckoutPack(pack);
                            } else if (onOpenPlansOrStore) {
                              onClose();
                              onOpenPlansOrStore('store');
                            }
                          }}
                          className="rounded-[18px] bg-[#F5F7FC] hover:bg-[#EAEFF9] dark:bg-[#232632] dark:hover:bg-[#2A2E3D] border border-black/[0.05] dark:border-white/[0.07] p-3 text-start flex items-center gap-2.5 active:scale-[0.98] m3-transition"
                        >
                          <TokenPackBrandIcon
                            iconPath={pack.iconPath}
                            alt={pack.title}
                            className="w-9 h-9 shrink-0"
                          />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-display text-sm font-bold tabular-nums text-[#111318] dark:text-[#F0F2F8]">
                                {pack.tokens} ж.
                              </span>
                              {pack.bonusLabel && (
                                <span
                                  style={{
                                    backgroundColor: 'var(--m3-accent-soft)',
                                    color: 'var(--m3-accent-ink)',
                                  }}
                                  className="px-1.5 py-0.5 rounded-full text-[9.5px] font-semibold shrink-0"
                                >
                                  {pack.bonusLabel}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-medium text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                              {pack.title}
                            </div>
                            <div className="text-xs font-semibold tabular-nums text-[#111318] dark:text-[#E6E1E5]">
                              {formatConvertedEurPrice(pack.baseEur, activeRegion)}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {onOpenPlansOrStore && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPlansOrStore('store');
                      }}
                      style={{
                        backgroundColor: 'var(--m3-accent-container)',
                        color: 'var(--m3-on-accent-container)',
                      }}
                      className="w-full min-h-[46px] rounded-full text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] m3-transition"
                    >
                      <Receipt className="w-4 h-4" />
                      <span>Открыть Магазин жетонов и Чеки</span>
                    </button>
                  )}
                </div>
              )}

              {/* SUBSCREEN: PROMOCODES */}
              {subscreen === 'promocodes' && socialCredit && onRedeemPromocode && (
                <PromocodeRedeemPanel
                  socialCredit={socialCredit}
                  tokenBalance={tokenEconomy?.balance ?? 0}
                  isKebabThemeActive={settings.specialChatTheme === 'kebab-tea'}
                  onRedeemCode={onRedeemPromocode}
                  onToggleKebabTheme={() =>
                    onUpdateSettings({
                      specialChatTheme:
                        settings.specialChatTheme === 'kebab-tea'
                          ? null
                          : 'kebab-tea',
                      autoCountryStyle: false,
                    })
                  }
                />
              )}

              {/* SUBSCREEN: SUPPORT */}
              {subscreen === 'support' && (
                <div className="space-y-4">
                  <div className="rounded-[24px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-3.5">
                    <div className="flex items-center gap-3.5">
                      <ZiordrLogo size={48} />
                      <div className="min-w-0">
                        <div className="text-[15.5px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                          ZIORDR Studio · Поддержка ORETM AI
                        </div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                          Версия 2.0 (Android 15 Edition) · @ziordr_studio
                        </div>
                      </div>
                    </div>

                    <a
                      href="https://t.me/ziordr_studio"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="w-full min-h-[46px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] m3-transition"
                    >
                      <TelegramIcon className="w-4 h-4" />
                      <span>Открыть Telegram-канал ZIORDR Studio (@ziordr_studio)</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText('@ziordr_studio');
                          setSupportCopiedHandle(true);
                          window.setTimeout(() => setSupportCopiedHandle(false), 1800);
                        }}
                        className="min-h-[42px] px-3.5 rounded-full bg-[#F2F4FA] hover:bg-[#E7ECF7] dark:bg-[#232632] dark:hover:bg-[#2B2F3D] text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        {supportCopiedHandle ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {supportCopiedHandle ? 'Скопировано @ziordr_studio' : 'Копировать @ziordr_studio'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const diag = [
                            'ORETM AI v2.0 (Android 15 Edition)',
                            `Provider: ${settings.provider}`,
                            `Model: ${settings.provider === 'openrouter' ? settings.openRouterModel : settings.model}`,
                            `Design: ${settings.designSystem} · Font: ${settings.fontFamily} · ${settings.refreshRateHz}Hz`,
                            `Language: ${settings.responseLanguage} · Region: ${activeRegion.currencyCode}`,
                            `Plan: ${activePlan.name} · Tokens: ${tokenEconomy?.balance ?? 0}`,
                          ].join('\n');
                          void navigator.clipboard?.writeText(diag);
                          setSupportCopiedDiag(true);
                          window.setTimeout(() => setSupportCopiedDiag(false), 1800);
                        }}
                        className="min-h-[42px] px-3.5 rounded-full bg-[#F2F4FA] hover:bg-[#E7ECF7] dark:bg-[#232632] dark:hover:bg-[#2B2F3D] text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        {supportCopiedDiag ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {supportCopiedDiag ? 'Диагностика скопирована' : 'Копировать диагностику'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Interactive FAQ */}
                  <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
                    {[
                      {
                        id: 'keys',
                        q: 'Где хранятся мои чаты, память и API-ключи?',
                        a: 'Все диалоги, сохранённая память, заметки и ваши ключи хранятся локально на вашем устройстве в браузере и не передаются третьим лицам для обучения.',
                      },
                      {
                        id: 'tokens',
                        q: 'За что списываются жетоны и как получать их бесплатно?',
                        a: 'Обычное общение в чате всегда стоит 0 жетонов. Жетоны тратятся только на генерацию фото (2 ж.), GIF (3 ж.), кода в Code Studio (1 ж.) и улучшение фото (1 ж.). Каждый день можно забирать бесплатный подарок дня.',
                      },
                      {
                        id: 'limits',
                        q: 'Что делать при ошибке 429 или исчерпании квоты?',
                        a: 'Откройте «Модель и API» и переключитесь на OpenRouter (бесплатный роутер без 429) либо добавьте собственный ключ Gemini / OpenRouter.',
                      },
                    ].map((faq) => {
                      const isOpenFaq = openFaqId === faq.id;
                      return (
                        <div key={faq.id}>
                          <button
                            type="button"
                            onClick={() => setOpenFaqId(isOpenFaq ? null : faq.id)}
                            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] transition-colors"
                          >
                            <span className="flex items-center gap-2.5 text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                              <HelpCircle
                                className="w-4 h-4 shrink-0"
                                style={{ color: 'var(--m3-accent)' }}
                              />
                              <span>{faq.q}</span>
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-[#8A90A2] shrink-0 transition-transform ${
                                isOpenFaq ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {isOpenFaq && (
                            <div className="px-4 pb-3.5 text-xs leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5]">
                              {faq.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateSubscreen('about')}
                    className="w-full min-h-[48px] px-4 rounded-[22px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between text-sm font-medium"
                  >
                    <span className="flex items-center gap-2.5">
                      <Info className="w-4 h-4" style={{ color: 'var(--m3-accent)' }} />
                      <span>{t.aboutTitle}</span>
                    </span>
                    <ChevronRight className={`w-4 h-4 text-[#8A90A2] ${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              )}

              {(subscreen === 'news' ||
                subscreen === 'whats-new' ||
                subscreen === 'chat-privacy' ||
                subscreen === 'data-access' ||
                subscreen === 'personalized-ads' ||
                subscreen === 'privacy-policy' ||
                subscreen === 'about') && (
                <SettingsInfoSubscreens
                  subscreen={subscreen}
                  settings={settings}
                  onUpdateSettings={onUpdateSettings}
                  onExportJson={handleExportJson}
                  onDeleteAllData={onDeleteAllData}
                  onOpenCustomize={() => navigateSubscreen('customize')}
                  onOpenMemoryImport={() => navigateSubscreen('memory-import')}
                  onOpenPrivacyCenter={() => navigateSubscreen('privacy')}
                  onOpenSupport={() => navigateSubscreen('support')}
                  onTriggerAtaturkEasterEgg={onTriggerAtaturkEasterEgg}
                  onCloseSettings={onClose}
                />
              )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Interactive Chat History Search Overlay inside Settings */}
          <AnimatePresence>
            {showChatHistorySearchModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setShowChatHistorySearchModal(false)}
                className="fixed inset-0 z-[72] bg-black/65 backdrop-blur-md flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-label="Поиск по истории чата"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={{ duration: 0.18 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-lg rounded-[24px] bg-white dark:bg-[#161822] border border-black/[0.08] dark:border-white/[0.1] p-4 sm:p-5 space-y-3.5 shadow-[0_24px_64px_rgba(0,0,0,0.55)] max-h-[82dvh] flex flex-col"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-[10px] bg-[#218BFF] text-white flex items-center justify-center shrink-0">
                        <Search className="w-4 h-4" />
                      </span>
                      <h2 className="text-[16px] font-semibold text-[#111318] dark:text-[#F4F5F8] truncate">
                        Поиск по истории чата
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowChatHistorySearchModal(false)}
                      aria-label="Закрыть поиск"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#7D8394] hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="relative flex items-center">
                    <Search className="w-4 h-4 text-[#7D8394] absolute left-3.5 pointer-events-none" />
                    <input
                      type="search"
                      autoFocus
                      value={chatHistoryQuery}
                      onChange={(e) => setChatHistoryQuery(e.target.value)}
                      placeholder="Поиск по названиям и сообщениям..."
                      className="w-full h-11 pl-10 pr-10 rounded-[14px] bg-[#F2F4FA] dark:bg-[#222532] border border-black/[0.06] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F4F5F8] focus:outline-none focus:border-[var(--m3-accent)]"
                    />
                    {chatHistoryQuery && (
                      <button
                        type="button"
                        onClick={() => setChatHistoryQuery('')}
                        className="absolute right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-[#7D8394] hover:bg-black/5 dark:hover:bg-white/10"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-1.5 chat-scroll min-h-[160px]">
                    {chatSearchMatches.length === 0 ? (
                      <div className="py-10 text-center text-sm text-[#7D8394]">
                        Ничего не найдено по запросу «{chatHistoryQuery}»
                      </div>
                    ) : (
                      chatSearchMatches.map((sess) => {
                        const q = chatHistoryQuery.trim().toLowerCase();
                        const matchedMsg = q
                          ? sess.messages.find((m) =>
                              (m.text || '').toLowerCase().includes(q)
                            )
                          : sess.messages[sess.messages.length - 1];
                        const preview = (matchedMsg?.text || 'Пустой диалог')
                          .replace(/\s+/g, ' ')
                          .slice(0, 96);
                        return (
                          <button
                            key={sess.id}
                            type="button"
                            onClick={() => {
                              playAppSound('tap');
                              onSelectChatSession?.(sess.id);
                              setShowChatHistorySearchModal(false);
                              onClose();
                            }}
                            className="w-full px-3.5 py-2.5 rounded-[16px] bg-[#F6F8FC] dark:bg-[#1E212E] hover:bg-[#ECF0FA] dark:hover:bg-[#262A3A] text-start transition-colors flex items-center justify-between gap-2.5"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-[13.5px] font-semibold text-[#111318] dark:text-[#F4F5F8] truncate">
                                {sess.title || 'Новый чат'}
                              </div>
                              <div className="text-[11.5px] text-[#6E7485] dark:text-[#8E94A4] truncate mt-0.5">
                                {preview}
                              </div>
                            </div>
                            <span className="text-[10.5px] font-mono text-[#7D8394] shrink-0">
                              {sess.messages.length}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {onOpenChatSearch && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowChatHistorySearchModal(false);
                        onClose();
                        onOpenChatSearch();
                      }}
                      className="w-full min-h-[40px] rounded-[14px] bg-[#EEF2FA] dark:bg-[#232635] hover:bg-[#E2E8F5] dark:hover:bg-[#2B2F42] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] transition-colors"
                    >
                      Открыть полный список чатов в боковой панели
                    </button>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Smooth Material You Modal for Service Integrations & Passwords Vault */}
          <AnimatePresence>
            {activeIntegrationModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
                onClick={() => setActiveIntegrationModal(null)}
                className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-md flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-4 shadow-[0_24px_60px_rgba(15,23,42,0.3)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)] max-h-[85dvh] overflow-y-auto chat-scroll"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        style={{
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                        }}
                        className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                      >
                        {activeIntegrationModal === 'email' && <Mail className="w-5 h-5" />}
                        {activeIntegrationModal === 'calendar' && <Calendar className="w-5 h-5" />}
                        {activeIntegrationModal === 'contacts' && <Users className="w-5 h-5" />}
                        {activeIntegrationModal === 'wallet' && <Wallet className="w-5 h-5" />}
                        {activeIntegrationModal === 'passwords' && <KeyRound className="w-5 h-5" />}
                      </span>
                      <h3 className="font-display text-[18px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                        {activeIntegrationModal === 'email' && f.integrationEmailTitle}
                        {activeIntegrationModal === 'calendar' && f.integrationCalendarTitle}
                        {activeIntegrationModal === 'contacts' && f.integrationContactsTitle}
                        {activeIntegrationModal === 'wallet' && f.integrationWalletTitle}
                        {activeIntegrationModal === 'passwords' && f.integrationPasswordsTitle}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveIntegrationModal(null)}
                      aria-label={t.cancel}
                      className="w-10 h-10 rounded-full bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.07] dark:hover:bg-white/[0.13] flex items-center justify-center shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {activeIntegrationModal === 'email' && (
                    <div className="space-y-3.5">
                      <p className="text-xs leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.integrationEmailHint}
                      </p>
                      <input
                        type="email"
                        value={emailModalDraft}
                        onChange={(e) => setEmailModalDraft(e.target.value)}
                        placeholder={f.integrationEmailPlaceholder}
                        className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm focus:outline-none focus:border-[var(--m3-accent)]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateSettings({
                              integrationEmailConnected: true,
                              integrationEmailAddress: emailModalDraft.trim(),
                            });
                            setActiveIntegrationModal(null);
                          }}
                          style={{
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }}
                          className="flex-1 min-h-[44px] rounded-full text-sm font-semibold"
                        >
                          {settings.integrationEmailConnected
                            ? f.integrationSaveBtn
                            : f.integrationConnectBtn}
                        </button>
                        {settings.integrationEmailConnected && (
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateSettings({
                                integrationEmailConnected: false,
                                integrationEmailAddress: '',
                              });
                              setActiveIntegrationModal(null);
                            }}
                            className="min-h-[44px] px-4 rounded-full bg-[#FDECEA] dark:bg-[#49181C]/75 text-[#8C1D18] dark:text-[#FFDAD6] text-xs font-semibold"
                          >
                            {f.integrationDisconnectBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {activeIntegrationModal === 'calendar' && (
                    <div className="space-y-4">
                      <p className="text-xs leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.integrationCalendarHint}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({
                            integrationCalendarConnected: !settings.integrationCalendarConnected,
                          });
                          setActiveIntegrationModal(null);
                        }}
                        style={
                          !settings.integrationCalendarConnected
                            ? {
                                backgroundColor: 'var(--m3-accent)',
                                color: 'var(--m3-on-accent)',
                              }
                            : undefined
                        }
                        className={`w-full min-h-[44px] rounded-full text-sm font-semibold ${
                          settings.integrationCalendarConnected
                            ? 'bg-[#FDECEA] dark:bg-[#49181C]/75 text-[#8C1D18] dark:text-[#FFDAD6]'
                            : ''
                        }`}
                      >
                        {settings.integrationCalendarConnected
                          ? f.integrationDisconnectBtn
                          : f.integrationConnectBtn}
                      </button>
                    </div>
                  )}

                  {activeIntegrationModal === 'contacts' && (
                    <div className="space-y-4">
                      <p className="text-xs leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.integrationContactsHint}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSettings({
                            integrationContactsConnected: !settings.integrationContactsConnected,
                          });
                          setActiveIntegrationModal(null);
                        }}
                        style={
                          !settings.integrationContactsConnected
                            ? {
                                backgroundColor: 'var(--m3-accent)',
                                color: 'var(--m3-on-accent)',
                              }
                            : undefined
                        }
                        className={`w-full min-h-[44px] rounded-full text-sm font-semibold ${
                          settings.integrationContactsConnected
                            ? 'bg-[#FDECEA] dark:bg-[#49181C]/75 text-[#8C1D18] dark:text-[#FFDAD6]'
                            : ''
                        }`}
                      >
                        {settings.integrationContactsConnected
                          ? f.integrationDisconnectBtn
                          : f.integrationConnectBtn}
                      </button>
                    </div>
                  )}

                  {activeIntegrationModal === 'wallet' && (
                    <div className="space-y-4">
                      <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-semibold text-[#5A5F72] dark:text-[#B4BACB]">
                        {f.integrationSoonBadge}
                      </div>
                      <p className="text-xs leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.integrationWalletHint}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSettings({
                            integrationWalletWaitlist: !settings.integrationWalletWaitlist,
                          })
                        }
                        style={
                          settings.integrationWalletWaitlist
                            ? {
                                backgroundColor: 'var(--m3-accent-container)',
                                color: 'var(--m3-on-accent-container)',
                              }
                            : {
                                backgroundColor: 'var(--m3-accent)',
                                color: 'var(--m3-on-accent)',
                              }
                        }
                        className="w-full min-h-[44px] rounded-full text-sm font-semibold flex items-center justify-center gap-2"
                      >
                        {settings.integrationWalletWaitlist && <Check className="w-4 h-4" />}
                        <span>
                          {settings.integrationWalletWaitlist
                            ? f.integrationWalletNotified
                            : f.integrationWalletNotifyBtn}
                        </span>
                      </button>
                    </div>
                  )}

                  {activeIntegrationModal === 'passwords' && (
                    <div className="space-y-3.5">
                      <p className="text-xs leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5]">
                        {f.integrationPasswordsHint}
                      </p>
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={pwSiteDraft}
                          onChange={(e) => setPwSiteDraft(e.target.value)}
                          placeholder={f.integrationPasswordSitePlaceholder}
                          className="w-full h-10 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-xs focus:outline-none focus:border-[var(--m3-accent)]"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={pwUserDraft}
                            onChange={(e) => setPwUserDraft(e.target.value)}
                            placeholder={f.integrationPasswordUserPlaceholder}
                            className="w-full h-10 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-xs focus:outline-none focus:border-[var(--m3-accent)]"
                          />
                          <input
                            type="password"
                            value={pwSecretDraft}
                            onChange={(e) => setPwSecretDraft(e.target.value)}
                            placeholder={f.integrationPasswordSecretPlaceholder}
                            className="w-full h-10 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-xs focus:outline-none focus:border-[var(--m3-accent)]"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={!pwSiteDraft.trim() || !pwSecretDraft.trim()}
                          onClick={() => {
                            const nextItem: SavedPasswordItem = {
                              id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                              site: pwSiteDraft.trim(),
                              username: pwUserDraft.trim() || '—',
                              password: pwSecretDraft,
                              createdAt: Date.now(),
                            };
                            onUpdateSettings({
                              integrationPasswords: [
                                nextItem,
                                ...settings.integrationPasswords,
                              ],
                            });
                            setPwSiteDraft('');
                            setPwUserDraft('');
                            setPwSecretDraft('');
                          }}
                          style={{
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }}
                          className="w-full min-h-[42px] rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-45"
                        >
                          <Plus className="w-4 h-4" />
                          <span>{f.integrationPasswordAddBtn}</span>
                        </button>
                      </div>

                      {settings.integrationPasswords.length === 0 ? (
                        <div className="rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] px-3.5 py-3 text-xs text-center text-[#5A5F72] dark:text-[#9FA4B5]">
                          {f.integrationPasswordEmpty}
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-52 overflow-y-auto chat-scroll">
                          {settings.integrationPasswords.map((item) => {
                            const revealed = Boolean(revealedPasswordIds[item.id]);
                            const copied = copiedPasswordId === item.id;
                            return (
                              <div
                                key={item.id}
                                className="rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] px-3.5 py-2.5 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                                    {item.site}
                                  </div>
                                  <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                                    {item.username} · {revealed ? item.password : '••••••••'}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedPasswordIds((prev) => ({
                                        ...prev,
                                        [item.id]: !prev[item.id],
                                      }))
                                    }
                                    aria-label={revealed ? s.hideKey : s.showKey}
                                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10"
                                  >
                                    {revealed ? (
                                      <EyeOff className="w-3.5 h-3.5" />
                                    ) : (
                                      <Eye className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void navigator.clipboard?.writeText(item.password);
                                      setCopiedPasswordId(item.id);
                                      window.setTimeout(() => setCopiedPasswordId(null), 1500);
                                    }}
                                    aria-label={t.copy}
                                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10"
                                  >
                                    {copied ? (
                                      <Check className="w-3.5 h-3.5 text-[#188038]" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateSettings({
                                        integrationPasswords: settings.integrationPasswords.filter(
                                          (pw) => pw.id !== item.id
                                        ),
                                      })
                                    }
                                    aria-label={s.deleteFact}
                                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#7B8194] hover:text-[#D93025]"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Unified Searchable Material You Picker Modal for Compact Settings */}
          {(() => {
            if (!activePickerModal) return null;

            let modalTitle = '';
            let modalSubtitle: string | undefined;
            let options: PickerOptionItem[] = [];
            let selectedId = '';
            let searchable: boolean | undefined;
            let headerPreview: React.ReactNode;
            let onSelectOption: (id: string) => void = () => {};

            switch (activePickerModal) {
              case 'palette':
                modalTitle = s.dynamicColorTitle;
                modalSubtitle = s.dynamicColorDesc;
                selectedId =
                  activeCulturalTheme ||
                  settings.specialChatTheme === 'kebab-tea' ||
                  settings.specialChatTheme === 'new-year'
                    ? ''
                    : settings.accentColor;
                options = ACCENT_PALETTES.map((pal) => ({
                  id: pal.id,
                  title: s.paletteLabels[pal.id] ?? pal.label,
                  subtitle: pal.id === 'blue' ? s.paletteDefaultSubtitle : pal.subtitle,
                  swatchHex: pal.swatchHex,
                }));
                onSelectOption = (id) =>
                  onUpdateSettings({
                    accentColor: id as AppSettings['accentColor'],
                    autoCountryStyle: false,
                    specialChatTheme: null,
                  });
                break;

              case 'cultural-theme':
                modalTitle = 'Стиль оформления';
                modalSubtitle = s.languageThemeDesc;
                searchable = true;
                selectedId =
                  settings.specialChatTheme === 'new-year'
                    ? 'new-year'
                    : settings.specialChatTheme === 'kebab-tea'
                    ? 'kebab-tea'
                    : settings.autoCountryStyle
                    ? activeCulturalTheme?.language ?? '__off__'
                    : '__off__';
                options = [
                  {
                    id: '__off__',
                    title: 'Выключен (Стандартная тема)',
                    subtitle: `Используется палитра: ${activePaletteLabel}`,
                    swatchHex: activePalette.swatchHex,
                    searchKeywords: 'выключен стандартная тема off default',
                  },
                  {
                    id: 'new-year',
                    title: NEW_YEAR_THEME.title,
                    subtitle: NEW_YEAR_THEME.subtitle,
                    badge: NEW_YEAR_THEME.badgeText,
                    swatchHex: NEW_YEAR_THEME.swatchHex,
                    searchKeywords: 'новый год новогодняя тема зима снег гирлянда new year winter',
                  },
                  {
                    id: 'kebab-tea',
                    title: KEBAB_TEA_THEME.title,
                    subtitle: socialCredit?.unlockedKebabTheme
                      ? KEBAB_TEA_THEME.subtitle
                      : 'Закрыто · Активируйте промокод Turkeyy!!',
                    badge: socialCredit?.unlockedKebabTheme ? 'Эксклюзив' : 'Закрыто',
                    swatchHex: KEBAB_TEA_THEME.swatchHex,
                    disabled: !socialCredit?.unlockedKebabTheme,
                    searchKeywords: 'кебаб чай турция turkey kebab tea эксклюзив',
                  },
                  ...Object.values(CULTURAL_COUNTRY_THEMES).map((themeMeta) => {
                    const locTheme = s.culturalThemes[themeMeta.language];
                    const langItem = getLanguageMeta(themeMeta.language);
                    return {
                      id: themeMeta.language,
                      title: locTheme.title,
                      subtitle: locTheme.subtitle,
                      badge: locTheme.badge,
                      swatchHex: themeMeta.swatchHex,
                      searchKeywords: `${langItem.nativeName} ${langItem.russianName} ${langItem.englishName} ${themeMeta.language}`,
                    };
                  }),
                ];
                onSelectOption = (id) => {
                  if (id === '__off__') {
                    onUpdateSettings({ autoCountryStyle: false, specialChatTheme: null });
                  } else if (id === 'new-year') {
                    onUpdateSettings({
                      specialChatTheme: 'new-year',
                      autoCountryStyle: false,
                    });
                  } else if (id === 'kebab-tea') {
                    if (socialCredit?.unlockedKebabTheme) {
                      onUpdateSettings({
                        specialChatTheme: 'kebab-tea',
                        autoCountryStyle: false,
                      });
                    }
                  } else {
                    onUpdateSettings({
                      responseLanguage: id as ResponseLanguage,
                      autoCountryStyle: true,
                      specialChatTheme: null,
                    });
                  }
                };
                break;

              case 'design-system':
                modalTitle = f.designSystemTitle;
                modalSubtitle = f.designSystemDesc;
                selectedId = settings.designSystem;
                options = (
                  ['material-you', 'ios-liquid-glass', 'hyperos', 'harmonyos'] as DesignSystemOption[]
                ).map((osId) => {
                  const meta = f.designSystems[osId];
                  return {
                    id: osId,
                    title: meta.title,
                    subtitle: meta.desc,
                    badge: meta.badge,
                  };
                });
                onSelectOption = (id) => {
                  onUpdateSettings(getDesignSystemPresetDefaults(id as DesignSystemOption));
                  setAnimPreviewNonce((n) => n + 1);
                };
                break;

              case 'font-family':
                modalTitle = f.fontFamilyTitle;
                modalSubtitle = f.fontFamilyDesc;
                selectedId = settings.fontFamily;
                headerPreview = (
                  <div
                    style={{
                      backgroundColor: 'var(--m3-accent-soft)',
                      borderColor: 'var(--m3-accent)',
                    }}
                    className="rounded-2xl border p-3 space-y-1"
                  >
                    <div
                      style={{ fontFamily: FONT_FAMILY_STACKS[settings.fontFamily].display }}
                      className="text-[13.5px] font-bold text-[#111318] dark:text-[#F0F2F8]"
                    >
                      {f.fontPreviewSampleTitle}
                    </div>
                    <p
                      style={{ fontFamily: FONT_FAMILY_STACKS[settings.fontFamily].body }}
                      className="text-[11.5px] leading-snug text-[#323746] dark:text-[#D5D9E6]"
                    >
                      {f.fontPreviewSampleBody}
                    </p>
                  </div>
                );
                options = APP_FONT_FAMILIES.map((fontId) => {
                  const meta = f.fontFamilies[fontId];
                  const stack = FONT_FAMILY_STACKS[fontId];
                  return {
                    id: fontId,
                    title: meta.title,
                    subtitle: meta.subtitle,
                    badge: meta.badge,
                    fontFamily: stack.display,
                    bodyFontFamily: stack.body,
                  };
                });
                onSelectOption = (id) =>
                  onUpdateSettings({ fontFamily: id as AppSettings['fontFamily'] });
                break;

              case 'logo-shape':
                modalTitle = s.iconShapeTitle;
                modalSubtitle = s.iconShapeDesc;
                selectedId = settings.logoShape;
                options = [
                  {
                    id: 'standard',
                    title: s.logoShapeStandard,
                    subtitle: s.logoShapeStandardDesc,
                    leading: (
                      <OretmLogo size={40} shape="standard" withBadgeBackground />
                    ),
                  },
                  {
                    id: 'flower',
                    title: s.logoShapeFlower,
                    subtitle: s.logoShapeFlowerDesc,
                    leading: (
                      <OretmLogo size={40} shape="flower" withBadgeBackground />
                    ),
                  },
                ];
                onSelectOption = (id) =>
                  onUpdateSettings({ logoShape: id as LogoShapeOption });
                break;

              case 'icon-style':
                modalTitle = s.iconBadgeStyleTitle;
                modalSubtitle = s.iconBadgeStyleDesc;
                selectedId = settings.iconStyle;
                options = [
                  { id: 'material-you', title: s.iconStyleMaterialYou },
                  { id: 'tonal', title: s.iconStyleTonal },
                  { id: 'outlined', title: s.iconStyleOutlined },
                ];
                onSelectOption = (id) =>
                  onUpdateSettings({ iconStyle: id as IconStyleOption });
                break;

              case 'bubble-style':
                modalTitle = f.bubbleStyleTitle;
                modalSubtitle = f.bubbleStyleDesc;
                selectedId = settings.bubbleStyle;
                options = (
                  [
                    'material-you',
                    'messenger',
                    'minimal',
                    'glass',
                    'neon',
                    'cyberpunk',
                    'gradient',
                    'soft',
                    'sharp',
                    'classic',
                  ] as BubbleStyleOption[]
                ).map((opt) => ({
                  id: opt,
                  title: f.bubbleStyles[opt],
                }));
                onSelectOption = (id) =>
                  onUpdateSettings({ bubbleStyle: id as BubbleStyleOption });
                break;

              case 'appear-anim': {
                modalTitle = f.appearAnimTitle;
                modalSubtitle = f.appearAnimDesc;
                selectedId =
                  settings.sendAnimation === 'none'
                    ? 'none'
                    : settings.sendAnimation === 'pop'
                    ? 'pop'
                    : settings.sendAnimation === 'fade-scale'
                    ? 'fade-scale'
                    : 'slide';
                options = [
                  { id: 'slide', title: f.sendAnims.slide },
                  { id: 'pop', title: f.sendAnims.pop },
                  { id: 'fade-scale', title: f.sendAnims['fade-scale'] },
                  { id: 'none', title: f.sendAnims.none },
                ];
                onSelectOption = (id) => {
                  const patchMap: Record<
                    string,
                    { sendAnimation: SendAnimationOption; replyAnimation: ReplyAnimationOption }
                  > = {
                    slide: { sendAnimation: 'slide', replyAnimation: 'fade-slide' },
                    pop: { sendAnimation: 'pop', replyAnimation: 'pop' },
                    'fade-scale': {
                      sendAnimation: 'fade-scale',
                      replyAnimation: 'fade-scale',
                    },
                    none: { sendAnimation: 'none', replyAnimation: 'none' },
                  };
                  if (patchMap[id]) {
                    onUpdateSettings(patchMap[id]);
                    setAnimPreviewNonce((n) => n + 1);
                  }
                };
                break;
              }

              case 'send-anim':
                modalTitle = f.sendAnimTitle;
                selectedId = settings.sendAnimation;
                options = (
                  ['slide', 'pop', 'fade-scale', 'glide', 'none'] as SendAnimationOption[]
                ).map((opt) => ({
                  id: opt,
                  title: f.sendAnims[opt],
                }));
                onSelectOption = (id) => {
                  onUpdateSettings({ sendAnimation: id as SendAnimationOption });
                  setAnimPreviewNonce((n) => n + 1);
                };
                break;

              case 'reply-anim':
                modalTitle = f.replyAnimTitle;
                selectedId = settings.replyAnimation;
                options = (
                  [
                    'fade-slide',
                    'fade-scale',
                    'pop',
                    'type-glow',
                    'none',
                  ] as ReplyAnimationOption[]
                ).map((opt) => ({
                  id: opt,
                  title: f.replyAnims[opt],
                }));
                onSelectOption = (id) => {
                  onUpdateSettings({ replyAnimation: id as ReplyAnimationOption });
                  setAnimPreviewNonce((n) => n + 1);
                };
                break;

              case 'anim-effect':
                modalTitle = f.animEffectTitle;
                modalSubtitle = f.animEffectDesc;
                selectedId = settings.animationEffect;
                options = (
                  ['soft', 'pleasant', 'smooth', 'flat', 'classic'] as AnimationEffectOption[]
                ).map((eff) => ({
                  id: eff,
                  title: f.animEffects[eff].label,
                  subtitle: f.animEffects[eff].desc,
                }));
                onSelectOption = (id) => {
                  onUpdateSettings({ animationEffect: id as AnimationEffectOption });
                  setAnimPreviewNonce((n) => n + 1);
                };
                break;

              case 'refresh-rate':
                modalTitle = f.refreshRateTitle;
                modalSubtitle = f.refreshRateDesc;
                selectedId = String(settings.refreshRateHz);
                options = ([60, 90, 120, 144] as RefreshRateOption[]).map((hz) => ({
                  id: String(hz),
                  title: `${hz} Hz`,
                  badge: f.refreshRateDescriptions[hz].tag,
                  subtitle: f.refreshRateDescriptions[hz].desc,
                }));
                onSelectOption = (id) => {
                  const hz = Number(id) as RefreshRateOption;
                  onUpdateSettings({
                    refreshRateHz: hz,
                    batterySaver60Hz: hz === 60 ? settings.batterySaver60Hz : false,
                  });
                  setAnimPreviewNonce((n) => n + 1);
                };
                break;

              case 'app-language':
                modalTitle = t.languageLabel;
                modalSubtitle = t.languageAiHint;
                searchable = true;
                selectedId = settings.responseLanguage;
                options = SUPPORTED_LANGUAGES.map((lang) => ({
                  id: lang.id,
                  title: lang.nativeName,
                  subtitle: `${lang.russianName} · ${lang.englishName}`,
                  badge: lang.rtl ? 'RTL' : undefined,
                  searchKeywords: `${lang.id} ${lang.nativeName} ${lang.russianName} ${lang.englishName}`,
                }));
                onSelectOption = (id) =>
                  onUpdateSettings({ responseLanguage: id as ResponseLanguage });
                break;

              case 'image-style':
                modalTitle = f.imageStylesNavTitle;
                modalSubtitle = f.imageStylesBannerDesc;
                searchable = true;
                selectedId = settings.imageStylePreset;
                options = [
                  {
                    id: 'none',
                    title: f.imageStyleNone,
                    subtitle: f.imageStyleNoneDesc,
                  },
                  {
                    id: 'custom',
                    title: f.imageStyleCustomTitle,
                    subtitle: settings.customImageStyle.trim() || f.imageStyleCustomDesc,
                  },
                  ...IMAGE_STYLE_PRESETS.map((preset) => {
                    const meta = f.imageStyleLabels[preset.id];
                    return {
                      id: preset.id,
                      title: meta.title,
                      subtitle: meta.subtitle,
                      gradient: preset.gradient,
                      iconKey: preset.iconKey,
                    };
                  }),
                ];
                onSelectOption = (id) =>
                  onUpdateSettings({ imageStylePreset: id as ImageStylePresetId });
                break;

              case 'openrouter-model':
                modalTitle = s.openRouterModelLabel;
                selectedId = customOrModelMode
                  ? '__custom__'
                  : settings.openRouterModel || 'openrouter/free';
                options = [
                  ...OPENROUTER_FREE_MODEL_IDS.map((mId) => ({
                    id: mId,
                    title:
                      mId === 'openrouter/free'
                        ? s.openRouterAutoDefault
                        : mId === 'openrouter/auto'
                        ? 'OpenRouter · Auto Smart (openrouter/auto)'
                        : mId,
                  })),
                  {
                    id: '__custom__',
                    title: s.openRouterCustomOption,
                    subtitle: s.openRouterCustomPlaceholder,
                  },
                ];
                onSelectOption = (val) => {
                  if (val === '__custom__') {
                    setCustomOrModelMode(true);
                  } else {
                    setCustomOrModelMode(false);
                    onUpdateSettings({ openRouterModel: val });
                  }
                };
                break;

              case 'gemini-model':
                modalTitle = s.geminiModelLabel;
                selectedId = normalizeGeminiModel(settings.model);
                options = [
                  { id: 'gemini-2.5-flash', title: s.geminiBalanced },
                  { id: 'gemini-2.5-pro', title: s.geminiPro },
                  { id: 'gemini-2.5-flash-lite', title: s.geminiFastDefault },
                ];
                onSelectOption = (id) =>
                  onUpdateSettings({ model: id as ModelTier });
                break;

              case 'voice-model':
                modalTitle = f.voiceModelTitle;
                selectedId = settings.voiceModel;
                options = (['live', 'enhanced', 'standard'] as VoiceModelOption[]).map(
                  (vm) => ({
                    id: vm,
                    title: f.voiceModels[vm].title,
                    subtitle: f.voiceModels[vm].desc,
                  })
                );
                onSelectOption = (id) =>
                  onUpdateSettings({ voiceModel: id as VoiceModelOption });
                break;

              case 'voice-persona':
                modalTitle = f.voicePersonaTitle;
                modalSubtitle = f.voicePersonaDesc;
                searchable = true;
                selectedId = settings.voicePersona;
                options = VOICE_PERSONAS.map((persona) => {
                  const label = f.voicePersonas[persona.id];
                  return {
                    id: persona.id,
                    title: label.title,
                    subtitle: label.subtitle,
                    gradient: persona.gradient,
                    iconKey: persona.iconKey,
                    trailingAction: (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateSettings({
                            voicePersona: persona.id,
                            voiceRate: persona.defaultRate,
                            voicePitch: persona.defaultPitch,
                          });
                          handleTestVoice(
                            persona.id,
                            persona.defaultRate,
                            persona.defaultPitch
                          );
                        }}
                        aria-label={`${f.voicePreviewBtn}: ${label.title}`}
                        className="w-9 h-9 rounded-full bg-[#EEF2FA] dark:bg-[#2B2F3E] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] hover:scale-105 active:scale-95 transition-transform"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    ),
                  };
                });
                onSelectOption = (id) => {
                  const persona = getVoicePersonaMeta(id as VoicePersonaId);
                  stopAllVoiceAudio();
                  setIsTestingVoice(false);
                  onUpdateSettings({
                    voicePersona: persona.id,
                    voiceRate: persona.defaultRate,
                    voicePitch: persona.defaultPitch,
                  });
                };
                break;

              case 'voice-language':
                modalTitle = f.voiceRowLanguage;
                searchable = true;
                selectedId = settings.voiceLanguage;
                options = [
                  {
                    id: 'auto',
                    title: f.voiceLanguageAuto,
                    subtitle: `${languageMeta.nativeName} · ${languageMeta.bcp47}`,
                    searchKeywords: `auto авто ${languageMeta.nativeName} ${languageMeta.russianName}`,
                  },
                  ...SUPPORTED_LANGUAGES.map((langItem) => ({
                    id: langItem.id,
                    title: langItem.nativeName,
                    subtitle: `${langItem.russianName} · ${langItem.englishName}`,
                    badge: langItem.bcp47,
                    searchKeywords: `${langItem.id} ${langItem.nativeName} ${langItem.russianName} ${langItem.englishName}`,
                  })),
                ];
                onSelectOption = (id) =>
                  onUpdateSettings({
                    voiceLanguage: id as 'auto' | ResponseLanguage,
                  });
                break;

              case 'loading-style': {
                const currentLoadingStyle = normalizeLoadingStyle(settings.loadingStyle);
                modalTitle = f.loadingStyleTitle;
                modalSubtitle = f.loadingStyleDesc;
                selectedId = currentLoadingStyle;
                options = LOADING_STYLE_OPTIONS.map((styleId) => ({
                  id: styleId,
                  title: f.loadingStyles[styleId].title,
                  subtitle: f.loadingStyles[styleId].subtitle,
                  badge: f.loadingStyles[styleId].badge,
                }));
                onSelectOption = (id) =>
                  onUpdateSettings({ loadingStyle: id as LoadingStyleOption });
                headerPreview = (
                  <div className="rounded-[20px] bg-[#F3F6FC] dark:bg-[#12141B] border border-black/[0.06] dark:border-white/[0.08] px-4 py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <OretmLogo
                        size={26}
                        className={currentLoadingStyle === 'ziordr-pulse' ? 'animate-spin' : ''}
                        shape={settings.logoShape}
                        withBadgeBackground
                      />
                      <span className="text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] truncate">
                        {f.loadingStyles[currentLoadingStyle].title}
                      </span>
                    </div>
                    {currentLoadingStyle === 'neon-wave' ? (
                      <div className="flex items-center gap-1 h-5 shrink-0">
                        {[0, 1, 2, 3, 4].map((idx) => (
                          <span
                            key={idx}
                            className="ai-neon-bar"
                            style={{ animationDelay: `${idx * 0.11}s` }}
                          />
                        ))}
                      </div>
                    ) : currentLoadingStyle === 'matrix' ? (
                      <div className="flex items-center gap-1 text-emerald-500 font-mono text-xs font-bold shrink-0">
                        {['0', '1', 'Z', 'A'].map((ch, idx) => (
                          <span
                            key={idx}
                            className="ai-matrix-char"
                            style={{ animationDelay: `${idx * 0.14}s` }}
                          >
                            {ch}
                          </span>
                        ))}
                      </div>
                    ) : currentLoadingStyle === 'ziordr-pulse' ? (
                      <div className="px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 text-[11px] font-bold animate-pulse shrink-0 inline-flex items-center gap-1">
                        <span>ZIORDR</span>
                        <Zap className="w-3 h-3" />
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="w-2 h-2 rounded-full bg-[var(--m3-accent)] animate-pulse" />
                        <span className="w-2 h-2 rounded-full bg-[var(--m3-accent)] opacity-75 animate-pulse" />
                        <span className="w-2 h-2 rounded-full bg-[var(--m3-accent)] opacity-50 animate-pulse" />
                      </div>
                    )}
                  </div>
                );
                break;
              }
            }

            return (
              <SettingsPickerModal
                isOpen={true}
                title={modalTitle}
                subtitle={modalSubtitle}
                options={options}
                selectedId={selectedId}
                onSelect={onSelectOption}
                onClose={() => setActivePickerModal(null)}
                searchable={searchable}
                searchPlaceholder={t.languageSearchPlaceholder}
                emptyText={t.nothingFound}
                isRtl={isRtl}
                headerPreview={headerPreview}
              />
            );
          })()}

          {/* Delete Account Confirmation Dialog (Material You) */}
          <AnimatePresence>
            {confirmDeleteAccount && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setConfirmDeleteAccount(false)}
                className="fixed inset-0 z-[75] bg-black/55 backdrop-blur-md flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-account-dialog-title"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-sm rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-4 shadow-[0_24px_60px_rgba(15,23,42,0.3)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-11 h-11 rounded-2xl bg-[#FDECEA] dark:bg-[#49181C] text-[#B3261E] dark:text-[#FFDAD6] flex items-center justify-center shrink-0">
                      <Trash2 className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3
                        id="delete-account-dialog-title"
                        className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8]"
                      >
                        Удалить аккаунт?
                      </h3>
                      <p className="text-xs leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5] mt-1">
                        {activeProfile
                          ? `Профиль «${activeProfile.name}», история чатов, память, заметки, жетоны и настройки будут удалены, а сессия сбросится на экран входа.`
                          : 'Вся локальная история чатов, память, заметки, жетоны и настройки гостя будут удалены, а сессия сбросится на экран входа.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteAccount(false)}
                      className="min-h-[44px] rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2F3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8]"
                    >
                      {s.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteAccount(false);
                        onClose();
                        if (onDeleteAccount) {
                          onDeleteAccount();
                        } else {
                          onDeleteAllData();
                          onSignOut();
                        }
                      }}
                      className="min-h-[44px] rounded-full bg-[#D93025] hover:bg-[#B3261E] text-xs font-semibold text-white shadow-xs"
                    >
                      Удалить аккаунт
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
