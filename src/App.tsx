import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  Brain,
  Check,
  ChevronDown,
  Cpu,
  Eraser,
  Ghost,
  Lightbulb,
  Lock,
  Menu,
  MessageSquare,
  ShieldAlert,
  SlidersHorizontal,
  Smile,
  Snowflake,
  Sparkles,
  SquarePen,
  Trash2,
  TreePine,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PHOTO_DAILY_LIMIT,
  VIDEO_DAILY_LIMIT,
  WEEK_DURATION_MS,
  WINDOW_DURATION_MS,
  type AiSuperpowerId,
  type AppSettings,
  type BuiltInPluginId,
  type ChatMessage,
  type ChatSession,
  type ChestDropSummary,
  type CodeDraft,
  type CodeLanguage,
  type CustomPluginItem,
  type DailyQuota,
  type FreeImageModelId,
  type GenerationBanState,
  type GroundingSource,
  type InputMode,
  type JarDropSummary,
  type JarTierId,
  type KeepNote,
  type LibraryItem,
  type MainView,
  type MapPlaceCard,
  type MediaAttachment,
  type ModelTier,
  type MusicTrackCard,
  type NoteColor,
  type OretmPersonaId,
  type ProjectItem,
  type SavedPasswordItem,
  type ScheduleFrequency,
  type ScheduledTask,
  type ShoppingListItem,
  type ShoppingProductCard,
  type UsageStats,
  type UserExtendedProfile,
  type UserProfile,
  type VideoModelId,
} from './types/chat';
import {
  LanguageProvider,
  formatTemplate,
  getLanguageMeta,
  normalizeLanguage,
  useI18n,
} from './i18n';
import { getSettingsI18n } from './i18n/settingsTranslations';
import { getFeatureI18n } from './i18n/featureTranslations';
import {
  type CulturalThemeMeta,
  applyAccentCssVariables,
  applyIconStyleAttribute,
  applyLogoShapeAttribute,
  getActiveCulturalTheme,
  normalizeAccentPalette,
  normalizeIconStyle,
  normalizeLogoShape,
} from './utils/accentTheme';
import {
  applyAppearanceAttributes,
  normalizeAiDepth,
  normalizeAnimationEffect,
  normalizeBlurAmount,
  normalizeBubbleRadius,
  normalizeBubbleStyle,
  normalizeDesignSystem,
  normalizeFontFamily,
  normalizeLoadingStyle,
  normalizeOretmPersona,
  normalizeRefreshRateHz,
  normalizeReplyAnimation,
  normalizeSendAnimation,
  normalizeShellStyle,
  normalizeUiDensity,
} from './utils/appearanceEngine';
import { AnimatedBackdrop } from './components/AnimatedBackdrop';
import {
  NEW_YEAR_2027_TIMESTAMP,
  NEW_YEAR_PLUS_DURATION_MS,
  getNewYearPlusStorageKey,
  type NewYearDailyGift,
} from './components/NewYearEventBanner';
import {
  CHAT_HEADER_PERSONAS,
  DEEP_ANALYSIS_SYSTEM_ADDITION,
  LIVE_ARTIFACT_SYSTEM_ADDITION,
  buildDeepThinkingSteps,
  getPersonaSystemInstruction,
  resolveHeaderPersonaMeta,
} from './utils/deepThinking';
import { extractLiveArtifactFromText } from './utils/chatArtifacts';
import {
  applyImageStyleToPrompt,
  normalizeImageStylePreset,
} from './utils/imageStyles';
import {
  getVoicePersonaMeta,
  normalizeVoiceModel,
  normalizeVoicePersona,
  normalizeVoicePitch,
  normalizeVoiceRate,
  speakUtteranceWithPersona,
} from './utils/voicePersonas';
import { encodeFramesToGifDataUrl } from './utils/gifEncoder';
import {
  NSFW_AI_REPLY_TEXT,
  formatBanCountdown,
  getBanDurationMsForViolation,
  getFreeImageModelLabel,
  getGenerationBanStorageKey,
  getVideoModelLabel,
  isNsfwGenerationPrompt,
  loadGenerationBanState,
  normalizeFreeImageModel,
  normalizeVideoModel,
} from './utils/generationModeration';
import {
  ORETMIK_COSTS,
  ORETMIK_MAX,
  ORETMIK_PACKS,
  PROMO_DAYS_TOTAL,
  createFreshTokenEconomy,
  createReceiptNumber,
  getDailyGiftStatus,
  getPlanMeta,
  getRegionCurrencyMeta,
  getTokenEconomyStorageKey,
  loadTokenEconomyForProfile,
  type SubscriptionTierId,
  type TokenEconomyState,
  type TokenPackMeta,
  type TokenTransactionRecord,
} from './utils/tokenEconomy';
import {
  SOCIAL_CREDIT_MAX,
  SOCIAL_CREDIT_MIN,
  SOCIAL_CREDIT_NEGATIVE_MILESTONES,
  SOCIAL_CREDIT_POSITIVE_MILESTONES,
  SOCIAL_CREDIT_TEMP_BAN_THRESHOLD,
  applyScorePenaltyWithBanCheck,
  clampSocialCreditScore,
  createFreshSocialCreditState,
  detectSocialCreditViolation,
  evaluatePromocode,
  formatSocialCreditScore,
  getSocialCreditStorageKey,
  loadSocialCreditForProfile,
  type SocialCreditState,
} from './utils/socialCredit';
import { WelcomeScreen } from './components/WelcomeScreen';
import { MessageBubble } from './components/MessageBubble';
import { ChatInput } from './components/ChatInput';
import {
  SettingsScreen,
  type SettingsSubscreen,
} from './components/SettingsScreen';
import { NavigationDrawer } from './components/NavigationDrawer';
import {
  LibraryView,
  ProjectsView,
  ScheduledTasksView,
} from './components/DrawerViews';
import {
  PlansAndStoreView,
  type StoreInitialTab,
  type StorePurchaseItemPayload,
} from './components/PlansAndStoreView';
import { ChestOpeningModal } from './components/ChestOpeningModal';
import {
  JarOpeningModal,
  type ActiveJarSession,
} from './components/JarOpeningModal';
import {
  STORE_CHEST_OFFERS,
  STORE_PROMO_BANANA_CHEST,
  STORE_PROMO_FREE_CHEST_LUCK_MINUS,
  type StoreBundleOfferMeta,
} from './utils/storeCatalog';
import {
  LUCK_BOOSTERS,
  SOCIAL_CREDIT_LUCK_EXCHANGE,
  clampLuck,
  createFreshLootInventory,
  formatLuck,
  getGlassJarSpec,
  getLuckInventoryStorageKey,
  loadLuckAndInventoryForProfile,
  rollJarLoot,
  saveLuckAndInventoryForProfile,
  type LootInventoryState,
} from './utils/luckAndJars';
import {
  STRICT_ORETM_SYSTEM_PROMPT,
  callPollinationsFreeStream,
  createSseTextResponse,
  isCapacitorNative,
  isDeviceTrulyOffline,
  nativeHttpRequest,
  normalizeApiProvider,
  normalizeGeminiModel,
  streamOfflineCoreResponse,
} from './utils/aiServerRouter';
import type { PromocodeRedeemHandlerResult } from './components/PromocodeRedeemPanel';
import { MediaStudioView } from './components/MediaStudioView';
import { CodeStudioView } from './components/CodeStudioView';
import { NotesView } from './components/NotesView';
import { ShoppingListView } from './components/ShoppingListView';
import {
  PROFILE_INTERESTS,
  ProfileView,
  UserAvatarDisplay,
} from './components/ProfileView';
import { TranslatorView } from './components/TranslatorView';
import { WriterStudioView } from './components/WriterStudioView';
import { OretmLogo } from './components/OretmLogo';
import { ForwardChatSheet } from './components/ForwardChatSheet';
import {
  PremiumSheet,
  type CheckoutSelection,
} from './components/PremiumSheet';
import {
  QuotaExhaustedSheet,
  type QuotaModalKind,
} from './components/QuotaExhaustedSheet';
import { SplashScreen } from './components/SplashScreen';
import { WelcomeAuthCard } from './components/WelcomeAuthCard';
import {
  GoogleAuthSheet,
  GoogleLogo,
} from './components/GoogleAuthSheet';
import { VoiceLiveOverlay } from './components/VoiceLiveOverlay';
import {
  AiCameraOverlay,
  type AiCameraMode,
} from './components/AiCameraOverlay';
import { PluginsView } from './components/PluginsView';
import { MusicStudioView } from './components/MusicStudioView';
import { TriLobotryasaModal } from './components/TriLobotryasaModal';
import { ChatGamesModal } from './components/ChatGamesModal';
import { QuickPromptsModal } from './components/QuickPromptsModal';
import { QuoteCardModal } from './components/QuoteCardModal';
import {
  isAtaturkTrigger,
  isTriLobotryasaTrigger,
  matchBrandedReaction,
  parseSponsorCouncilCommand,
} from './utils/brandedReactions';
import {
  AI_SUPERPOWERS,
  SPONSOR_COUNCIL_PROMPT,
  VIP_ALL_PLUGINS,
  buildActivePluginsPrompt,
  buildSponsorCouncilOfflineReply,
  getOretmDynamicMoodStatus,
} from './utils/pluginsAndMusic';
import {
  FORTUNE_EXTRA_SPIN_COST,
  getFortuneWheelStorageKey,
  loadFortuneWheelForProfile,
  type FortuneSegment,
  type FortuneWheelState,
} from './utils/fortuneWheel';
import {
  ATATURK_REWARD_TITLE,
  AVATAR_FRAMES,
  createFreshWinterEventPassState,
  getWinterEventStorageKey,
  loadWinterEventPassForProfile,
  rollChestLoot,
  type AvatarFrameId,
  type ChestTierId,
  type WinterEventPassState,
} from './utils/winterEventPass';
import {
  SEASON1_LEVELS,
  SEASON1_MAX_XP,
  SEASON1_PREMIUM_COST_TOKENS,
  SEASON1_QUESTS,
  createFreshSeason1PassState,
  getSeason1ActionCount,
  getSeason1DateKey,
  getSeason1Progress,
  getSeason1StorageKey,
  loadSeason1PassForProfile,
  normalizeSeason1DailyState,
  saveSeason1PassForProfile,
  type Season1PassState,
  type Season1QuestId,
} from './utils/season1Pass';
import { SeasonPassModal } from './components/SeasonPassModal';
import { CasinoDepnutModal } from './components/CasinoDepnutModal';
import { BrokenSystemOverlay } from './components/BrokenSystemOverlay';
import { AtaturkEasterEggModal } from './components/AtaturkEasterEggModal';
import { IronCrateTeaserModal } from './components/IronCrateTeaserModal';
import { FreibergRpgModal } from './components/FreibergRpgModal';
import { freibergAudio } from './utils/freibergRpgAudio';
import { loadFreibergRpgSave, saveFreibergRpgSave } from './utils/freibergRpgData';
import {
  getSocialCreditTrackStorageKey,
  loadSocialCreditTrackForProfile,
  saveSocialCreditTrackForProfile,
  type SocialCreditTrackMilestone,
  type SocialCreditTrackState,
} from './utils/socialCreditTrack';
import {
  configureSoundEngine,
  installAudioUnlockListeners,
  playAppSound,
  playLegendaryRewardSfx,
  playNormalRewardSfx,
  playSocialCreditEventSound,
  setAppMenuAmbientReason,
  setAppMenuAmbientSuppressed,
  type SocialCreditSoundKind,
  type SoundEffectKind,
} from './utils/soundEngine';
import {
  ChestBrandIcon,
  CloverLuckIcon,
  FrameBrandIcon,
  GlassJarBrandIcon,
  MaterialFeatureIcon,
  OretmikBrandIcon,
  Season1PassIcon,
  SocialCreditBrandIcon,
  TitleBrandIcon,
  TokenBrandIcon,
  VipBrandIcon,
} from './components/BrandIcons';

const PROFILES_STORAGE_KEY = 'oretm_ai_profiles_v1';
const ACTIVE_PROFILE_STORAGE_KEY = 'oretm_ai_active_profile_v1';
const AUTH_ONBOARDING_DONE_KEY = 'oretm_ai_auth_onboarding_done_v1';
const CLIENT_TIMEOUT_MS = 65_000;
const IMAGE_CLIENT_TIMEOUT_MS = 33_000;

const DEFAULT_SETTINGS: AppSettings = {
  provider: 'pollinations',
  model: 'gemini-2.5-flash',
  customApiKey: '',
  openRouterApiKey: '',
  openRouterModel: 'openrouter/free',
  enableGrounding: true,
  temperature: 1.0,
  nickname: '',
  personalityPreset: 'balanced',
  smarterMode: false,
  humorMode: false,
  systemInstruction: '',
  responseStyle: 'detailed',
  responseLanguage: 'ru',
  autoCountryStyle: false,
  memoryEnabled: true,
  memoryFacts: [],
  autoDetectImageCommand: true,
  imageModel: 'flux',
  imageStylePreset: 'none',
  customImageStyle: '',
  videoModel: 'veo-2',
  theme: 'dark',
  accentColor: 'blue',
  specialChatTheme: null,
  chatBackgroundId: null,
  iconStyle: 'material-you',
  logoShape: 'standard',
  fontSize: 'medium',
  fontFamily: 'standard',
  desktopMode: false,
  designSystem: 'material-you',
  bubbleStyle: 'material-you',
  sendAnimation: 'slide',
  replyAnimation: 'fade-slide',
  refreshRateHz: 60,
  animationEffect: 'soft',
  glassBlur: false,
  blurAmount: 18,
  glowEffect: true,
  paperGrain: false,
  prettyEffects: true,
  voiceAutoRead: false,
  voiceRate: 1.0,
  voicePitch: 1.15,
  voicePersona: 'classic-woman',
  voiceModel: 'live',
  voiceLanguage: 'auto',
  voiceDictionary: [],
  voiceDictationHistory: [],
  voiceBackgroundMode: false,
  voiceAutoSendOnPause: true,
  securityPin: '',
  securityPasskeys: [],
  mfaAuthenticatorApp: false,
  mfaSmsEnabled: false,
  mfaSmsPhone: '',
  integrationMapsEnabled: true,
  integrationMusicEnabled: true,
  integrationShoppingEnabled: true,
  integrationCodeStudioEnabled: true,
  integrationNotesEnabled: true,
  integrationEmailConnected: false,
  integrationEmailAddress: '',
  integrationCalendarConnected: false,
  integrationContactsConnected: false,
  integrationWalletWaitlist: false,
  integrationPasswords: [],
  hapticsAndSound: true,
  soundEffectsEnabled: true,
  soundPreset: 'material',
  soundVolume: 0.85,
  musicVolume: 0.65,
  sfxVolume: 0.85,
  socialCreditSoundId: 'up',
  customSocialCreditSound: null,
  loadingStyle: 'minimal',
  shellStyle: 'material-you',
  bubbleRadius: 'standard',
  uiDensity: 'normal',
  animatedBgId: 'aurora-live',
  animatedBgScope: 'off',
  aiDepth: 'balanced',
  oretmPersona: 'classic',
  autoChatTitles: true,
  notifyOnComplete: true,
  incognitoMode: false,
  maskKeysInUi: false,
  lockHistoryOnSignOut: false,
  autoDeleteHistory: false,
  disablePromoRecommendations: false,
  batterySaver60Hz: false,
  longChatOptimization: true,
  chatWindowSize: 80,
  aiSuperpower: 'universal',
  enabledPlugins: ['music-studio', 'live-search'],
  customPlugins: [],
  startWithNewChat: false,
  newChatDefaultMode: 'chat',
  deepAnalysisMode: false,
  artifactMode: false,
};

function createFreshUsage(now = Date.now()): UsageStats {
  return {
    totalMessages: 0,
    openRouterRequests: 0,
    geminiRequests: 0,
    imagesGenerated: 0,
    estimatedChars: 0,
    lastResetAt: now,
    windowRequests: 0,
    windowResetAt: now + WINDOW_DURATION_MS,
    weeklyRequests: 0,
    weeklyResetAt: now + WEEK_DURATION_MS,
  };
}

const IMAGE_COMMAND_REGEX =
  /^(?:пожалуйста[,.\s]+)?(?:нарисуй|сгенерируй(?:\s+мне)?(?:\s+картинку|\s+изображение|\s+фото|\s+арт)?|создай(?:\s+мне)?(?:\s+картинку|\s+изображение|\s+фото|\s+арт)|сделай(?:\s+мне)?(?:\s+картинку|\s+изображение|\s+фото))(?:\s+|$)/i;

function SyncScAudioOnMount({ kind }: { kind: SocialCreditSoundKind }) {
  useLayoutEffect(() => {
    playSocialCreditEventSound(kind);
  }, [kind]);
  return null;
}

function playFeedback(hapticsEnabled: boolean, kind: SoundEffectKind = 'tap') {
  try {
    if (
      hapticsEnabled &&
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function'
    ) {
      navigator.vibrate(
        kind === 'done' ||
          kind === 'advent' ||
          kind === 'purchase' ||
          kind === 'promo' ||
          kind === 'tokens' ||
          kind === 'oretmik'
          ? [8, 22, 8]
          : 8
      );
    }
    playAppSound(kind);
  } catch {
    // Ignore audio/vibration restrictions
  }
}

function createId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createEmptySession(projectId?: string): ChatSession {
  const now = Date.now();
  return {
    id: createId(),
    title: 'Новый чат',
    projectId,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

function deriveSessionTitle(
  messages: ChatMessage[],
  smartEnabled = true
): string {
  const firstUser = messages.find((m) => m.role === 'user');
  if (!firstUser) return 'Новый чат';
  const raw = firstUser.text.trim() || firstUser.attachments?.[0]?.name || 'Новый чат';
  if (!smartEnabled) {
    return raw.length > 42 ? `${raw.slice(0, 42)}…` : raw;
  }
  const cleaned = raw
    .replace(/^(?:привет[,!.\s]*|пожалуйста[,.\s]*|можешь\s+|помоги\s+|расскажи(?:\s+мне)?(?:\s+про)?\s+|объясни(?:\s+мне)?\s+|что такое\s+)/i, '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
  const base = cleaned.length >= 4 ? cleaned : raw;
  const capitalized = base.charAt(0).toUpperCase() + base.slice(1);
  return capitalized.length > 42 ? `${capitalized.slice(0, 42)}…` : capitalized;
}

function loadSavedProfiles(): UserProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is UserProfile =>
        Boolean(p) &&
        typeof p.id === 'string' &&
        typeof p.email === 'string' &&
        typeof p.name === 'string'
    );
  } catch {
    return [];
  }
}

function loadActiveProfile(profiles: UserProfile[]): UserProfile | null {
  try {
    const activeId = localStorage.getItem(ACTIVE_PROFILE_STORAGE_KEY);
    if (!activeId || activeId === 'guest') return null;
    return profiles.find((p) => p.id === activeId) ?? null;
  } catch {
    return null;
  }
}

function getSettingsKey(profileId: string): string {
  return `oretm_ai_settings_v2_${profileId}`;
}
function getSessionsKey(profileId: string): string {
  return `oretm_ai_sessions_v3_${profileId}`;
}
function getLegacyChatKey(profileId: string): string {
  return `oretm_ai_chat_v2_${profileId}`;
}
function getLibraryKey(profileId: string): string {
  return `oretm_ai_library_v1_${profileId}`;
}
function getProjectsKey(profileId: string): string {
  return `oretm_ai_projects_v1_${profileId}`;
}
function getUsageKey(profileId: string): string {
  return `oretm_ai_usage_v1_${profileId}`;
}
function getDailyQuotaKey(profileId: string): string {
  return `oretm_ai_daily_quota_v1_${profileId}`;
}
function getScheduledKey(profileId: string): string {
  return `oretm_ai_scheduled_v1_${profileId}`;
}
function getNotesKey(profileId: string): string {
  return `oretm_ai_notes_v1_${profileId}`;
}
function getShoppingListKey(profileId: string): string {
  return `oretm_ai_shopping_v1_${profileId}`;
}
function getExtendedProfileKey(profileId: string): string {
  return `oretm_ai_extended_profile_v1_${profileId}`;
}

function loadExtendedProfileForProfile(
  profileId: string,
  fallbackProfile?: UserProfile | null,
  fallbackNickname?: string
): UserExtendedProfile {
  try {
    const raw = localStorage.getItem(getExtendedProfileKey(profileId));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserExtendedProfile>;
      return {
        displayName:
          typeof parsed.displayName === 'string'
            ? parsed.displayName
            : fallbackProfile?.name || fallbackNickname || '',
        avatarUrl:
          typeof parsed.avatarUrl === 'string' && parsed.avatarUrl.trim()
            ? parsed.avatarUrl
            : fallbackProfile?.avatarUrl,
        presetAvatarId:
          typeof parsed.presetAvatarId === 'string'
            ? parsed.presetAvatarId
            : undefined,
        age: typeof parsed.age === 'string' ? parsed.age : '',
        bio: typeof parsed.bio === 'string' ? parsed.bio : '',
        interests: Array.isArray(parsed.interests) ? parsed.interests : [],
        profilePrivate: Boolean(parsed.profilePrivate),
        registeredAt:
          typeof parsed.registeredAt === 'number' && Number.isFinite(parsed.registeredAt)
            ? parsed.registeredAt
            : fallbackProfile?.signedInAt || Date.now(),
        crownEquipped:
          typeof parsed.crownEquipped === 'boolean'
            ? parsed.crownEquipped
            : undefined,
        activeProfileThemeId:
          typeof parsed.activeProfileThemeId === 'string' && parsed.activeProfileThemeId
            ? parsed.activeProfileThemeId
            : null,
        activeOrnamentId:
          typeof parsed.activeOrnamentId === 'string' && parsed.activeOrnamentId
            ? parsed.activeOrnamentId
            : null,
        nicknameColorId:
          typeof parsed.nicknameColorId === 'string' && parsed.nicknameColorId
            ? parsed.nicknameColorId
            : null,
      };
    }
  } catch {
    // Fall back below
  }
  return {
    displayName: fallbackProfile?.name || fallbackNickname || '',
    avatarUrl: fallbackProfile?.avatarUrl,
    presetAvatarId: 'aurora',
    age: '',
    bio: '',
    interests: [],
    profilePrivate: false,
    registeredAt: fallbackProfile?.signedInAt || Date.now(),
    activeProfileThemeId: null,
    activeOrnamentId: null,
    nicknameColorId: null,
  };
}

function buildUserProfileContext(
  ext: UserExtendedProfile,
  regionId: string
): string | undefined {
  if (ext.profilePrivate) return undefined;
  const parts: string[] = [];
  if (ext.displayName.trim()) {
    parts.push(`Имя: ${ext.displayName.trim()}`);
  }
  if (ext.age?.trim()) {
    parts.push(`Возраст: ${ext.age.trim()}`);
  }
  const region = getRegionCurrencyMeta(regionId);
  if (region?.countryRu) {
    parts.push(`Регион / страна: ${region.countryRu}`);
  }
  if (ext.interests.length > 0) {
    const labels = ext.interests
      .map((id) => PROFILE_INTERESTS.find((item) => item.id === id)?.label)
      .filter((x): x is string => Boolean(x));
    if (labels.length > 0) {
      parts.push(`Интересы: ${labels.join(', ')}`);
    }
  }
  if (ext.bio.trim()) {
    parts.push(`О себе: ${ext.bio.trim()}`);
  }
  return parts.length > 0 ? parts.join('\n') : undefined;
}

function formatLongBanCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(totalSec / 86_400);
  const remAfterDays = totalSec % 86_400;
  const hrs = Math.floor(remAfterDays / 3600);
  const mins = Math.floor((remAfterDays % 3600) / 60);
  const secs = remAfterDays % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) {
    return `${days} дн. ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

const INITIAL_CODE_DRAFT: CodeDraft = {
  language: 'html',
  filename: 'index.html',
  code: `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: system-ui, sans-serif;
      background: linear-gradient(135deg, #e3f2fd, #f8fbff);
      color: #10203a;
    }
    .card {
      background: #fff;
      padding: 24px 28px;
      border-radius: 24px;
      box-shadow: 0 12px 32px rgba(25, 118, 210, 0.12);
      text-align: center;
    }
    button {
      margin-top: 12px;
      padding: 10px 20px;
      border: 0;
      border-radius: 999px;
      background: #2b59c3;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <h2>ORETM Code Studio</h2>
    <p id="status">Готов к живому предпросмотру</p>
    <button onclick="document.getElementById('status').textContent = 'Кнопка сработала!'">Проверить JS</button>
  </div>
</body>
</html>`,
};

function getLocalDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createFreshDailyQuota(): DailyQuota {
  return {
    date: getLocalDateKey(),
    photoRemaining: PHOTO_DAILY_LIMIT,
    videoRemaining: VIDEO_DAILY_LIMIT,
  };
}

function loadSettingsForProfile(profileId: string): AppSettings {
  try {
    const raw =
      localStorage.getItem(getSettingsKey(profileId)) ||
      (profileId === 'guest' ? localStorage.getItem('oretm_ai_settings_v1') : null);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const temperature =
      typeof parsed.temperature === 'number' &&
      Number.isFinite(parsed.temperature) &&
      parsed.temperature >= 0 &&
      parsed.temperature <= 2
        ? Math.round(parsed.temperature * 10) / 10
        : DEFAULT_SETTINGS.temperature;

    const normalizedModel: AppSettings['model'] = normalizeGeminiModel(
      parsed.model as string | undefined
    );

    const customGeminiKey =
      typeof parsed.customApiKey === 'string' ? parsed.customApiKey : '';
    const openRouterKey =
      typeof parsed.openRouterApiKey === 'string' ? parsed.openRouterApiKey : '';
    const hasGeminiKey = Boolean(
      customGeminiKey.trim() && !customGeminiKey.trim().startsWith('sk-or-')
    );
    const hasOrKey = Boolean(
      openRouterKey.trim() || customGeminiKey.trim().startsWith('sk-or-')
    );

    return {
      ...DEFAULT_SETTINGS,
      provider: normalizeApiProvider(parsed.provider, hasGeminiKey, hasOrKey),
      model: normalizedModel,
      customApiKey: customGeminiKey,
      openRouterApiKey: openRouterKey,
      openRouterModel: (() => {
        const m =
          typeof parsed.openRouterModel === 'string' && parsed.openRouterModel.trim()
            ? parsed.openRouterModel.trim()
            : 'openrouter/free';
        return m;
      })(),
      enableGrounding: parsed.enableGrounding !== false,
      temperature,
      nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '',
      personalityPreset:
        parsed.personalityPreset === 'engineer' ||
        parsed.personalityPreset === 'editor' ||
        parsed.personalityPreset === 'teacher' ||
        parsed.personalityPreset === 'friend'
          ? parsed.personalityPreset
          : 'balanced',
      smarterMode: Boolean(parsed.smarterMode),
      humorMode: Boolean(parsed.humorMode),
      systemInstruction:
        typeof parsed.systemInstruction === 'string' ? parsed.systemInstruction : '',
      responseStyle:
        parsed.responseStyle === 'concise' || parsed.responseStyle === 'friendly'
          ? parsed.responseStyle
          : 'detailed',
      responseLanguage: normalizeLanguage(parsed.responseLanguage),
      autoCountryStyle: (() => {
        try {
          const migKey = `oretm_ai_clean_m3_default_v1_${profileId}`;
          if (!localStorage.getItem(migKey)) {
            localStorage.setItem(migKey, '1');
            return false;
          }
        } catch {
          // Ignore storage error
        }
        return Boolean(parsed.autoCountryStyle);
      })(),
      memoryEnabled: parsed.memoryEnabled !== false,
      memoryFacts: Array.isArray(parsed.memoryFacts) ? parsed.memoryFacts : [],
      autoDetectImageCommand: parsed.autoDetectImageCommand !== false,
      imageModel: normalizeFreeImageModel(parsed.imageModel),
      imageStylePreset: normalizeImageStylePreset(parsed.imageStylePreset),
      customImageStyle:
        typeof parsed.customImageStyle === 'string' ? parsed.customImageStyle : '',
      videoModel: normalizeVideoModel(parsed.videoModel),
      theme:
        parsed.theme === 'light' || parsed.theme === 'system'
          ? parsed.theme
          : 'dark',
      accentColor: normalizeAccentPalette(parsed.accentColor),
      specialChatTheme:
        parsed.specialChatTheme === 'kebab-tea' || parsed.specialChatTheme === 'new-year'
          ? parsed.specialChatTheme
          : null,
      chatBackgroundId:
        typeof parsed.chatBackgroundId === 'string' && parsed.chatBackgroundId
          ? parsed.chatBackgroundId
          : null,
      iconStyle: normalizeIconStyle(parsed.iconStyle),
      logoShape: normalizeLogoShape(parsed.logoShape),
      fontSize:
        parsed.fontSize === 'small' || parsed.fontSize === 'large'
          ? parsed.fontSize
          : 'medium',
      fontFamily: normalizeFontFamily(parsed.fontFamily),
      desktopMode: Boolean(parsed.desktopMode),
      designSystem: normalizeDesignSystem(parsed.designSystem),
      bubbleStyle: normalizeBubbleStyle(parsed.bubbleStyle),
      sendAnimation: normalizeSendAnimation(parsed.sendAnimation),
      replyAnimation: normalizeReplyAnimation(parsed.replyAnimation),
      refreshRateHz: normalizeRefreshRateHz(parsed.refreshRateHz),
      animationEffect: normalizeAnimationEffect(parsed.animationEffect),
      glassBlur: Boolean(parsed.glassBlur),
      blurAmount: normalizeBlurAmount(parsed.blurAmount),
      glowEffect: parsed.glowEffect !== false,
      paperGrain: Boolean(parsed.paperGrain),
      prettyEffects: parsed.prettyEffects !== false,
      voiceAutoRead: Boolean(parsed.voiceAutoRead),
      voiceRate: normalizeVoiceRate(parsed.voiceRate),
      voicePitch:
        parsed.voicePitch !== undefined
          ? normalizeVoicePitch(parsed.voicePitch)
          : DEFAULT_SETTINGS.voicePitch,
      voicePersona: normalizeVoicePersona(parsed.voicePersona),
      voiceModel: normalizeVoiceModel(parsed.voiceModel),
      voiceLanguage:
        parsed.voiceLanguage === 'auto' || !parsed.voiceLanguage
          ? 'auto'
          : normalizeLanguage(parsed.voiceLanguage),
      voiceDictionary: Array.isArray(parsed.voiceDictionary)
        ? parsed.voiceDictionary
        : [],
      voiceDictationHistory: Array.isArray(parsed.voiceDictationHistory)
        ? parsed.voiceDictationHistory.slice(0, 40)
        : [],
      voiceBackgroundMode: Boolean(parsed.voiceBackgroundMode),
      voiceAutoSendOnPause: parsed.voiceAutoSendOnPause !== false,
      securityPin:
        typeof parsed.securityPin === 'string' && /^\d{4}$/.test(parsed.securityPin)
          ? parsed.securityPin
          : '',
      securityPasskeys: Array.isArray(parsed.securityPasskeys)
        ? parsed.securityPasskeys
        : [],
      mfaAuthenticatorApp: Boolean(parsed.mfaAuthenticatorApp),
      mfaSmsEnabled: Boolean(parsed.mfaSmsEnabled),
      mfaSmsPhone: typeof parsed.mfaSmsPhone === 'string' ? parsed.mfaSmsPhone : '',
      integrationMapsEnabled: parsed.integrationMapsEnabled !== false,
      integrationMusicEnabled: parsed.integrationMusicEnabled !== false,
      integrationShoppingEnabled: parsed.integrationShoppingEnabled !== false,
      integrationCodeStudioEnabled: parsed.integrationCodeStudioEnabled !== false,
      integrationNotesEnabled: parsed.integrationNotesEnabled !== false,
      integrationEmailConnected: Boolean(parsed.integrationEmailConnected),
      integrationEmailAddress:
        typeof parsed.integrationEmailAddress === 'string'
          ? parsed.integrationEmailAddress
          : '',
      integrationCalendarConnected: Boolean(parsed.integrationCalendarConnected),
      integrationContactsConnected: Boolean(parsed.integrationContactsConnected),
      integrationWalletWaitlist: Boolean(parsed.integrationWalletWaitlist),
      integrationPasswords: Array.isArray(parsed.integrationPasswords)
        ? parsed.integrationPasswords.filter(
            (item): item is SavedPasswordItem =>
              Boolean(item) &&
              typeof item.id === 'string' &&
              typeof item.site === 'string' &&
              typeof item.username === 'string' &&
              typeof item.password === 'string'
          )
        : [],
      hapticsAndSound: parsed.hapticsAndSound !== false,
      soundEffectsEnabled: parsed.soundEffectsEnabled !== false,
      soundPreset:
        parsed.soundPreset === 'arcade' ||
        parsed.soundPreset === 'crystal' ||
        parsed.soundPreset === 'soft'
          ? parsed.soundPreset
          : 'material',
      soundVolume:
        typeof parsed.soundVolume === 'number' && Number.isFinite(parsed.soundVolume)
          ? Math.max(0, Math.min(1, parsed.soundVolume))
          : 0.85,
      musicVolume:
        typeof parsed.musicVolume === 'number' && Number.isFinite(parsed.musicVolume)
          ? Math.max(0, Math.min(1, parsed.musicVolume))
          : 0.65,
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && Number.isFinite(parsed.sfxVolume)
          ? Math.max(0, Math.min(1, parsed.sfxVolume))
          : typeof parsed.soundVolume === 'number' && Number.isFinite(parsed.soundVolume)
          ? Math.max(0, Math.min(1, parsed.soundVolume))
          : 0.85,
      socialCreditSoundId:
        parsed.socialCreditSoundId === 'high' ||
        parsed.socialCreditSoundId === 'down' ||
        parsed.socialCreditSoundId === 'custom'
          ? parsed.socialCreditSoundId
          : 'up',
      customSocialCreditSound:
        typeof parsed.customSocialCreditSound === 'string' &&
        parsed.customSocialCreditSound.startsWith('data:audio/')
          ? parsed.customSocialCreditSound
          : null,
      loadingStyle: normalizeLoadingStyle(parsed.loadingStyle),
      deepAnalysisMode: Boolean(parsed.deepAnalysisMode),
      artifactMode: Boolean(parsed.artifactMode),
      shellStyle: normalizeShellStyle(
        parsed.shellStyle,
        normalizeDesignSystem(parsed.designSystem)
      ),
      bubbleRadius: normalizeBubbleRadius(parsed.bubbleRadius),
      uiDensity: normalizeUiDensity(parsed.uiDensity),
      animatedBgId:
        parsed.animatedBgId === 'oneshot-rain' ||
        parsed.animatedBgId === 'space-particles' ||
        parsed.animatedBgId === 'hyperos-liquid' ||
        parsed.animatedBgId === 'freiberg-snow' ||
        parsed.animatedBgId === 'cyber-grid-live' ||
        parsed.animatedBgId === 'new-year-snow'
          ? parsed.animatedBgId
          : 'aurora-live',
      animatedBgScope:
        parsed.animatedBgScope === 'profile' ||
        parsed.animatedBgScope === 'chat' ||
        parsed.animatedBgScope === 'system'
          ? parsed.animatedBgScope
          : 'off',
      aiDepth: normalizeAiDepth(parsed.aiDepth),
      oretmPersona: normalizeOretmPersona(parsed.oretmPersona),
      autoChatTitles: parsed.autoChatTitles !== false,
      notifyOnComplete: parsed.notifyOnComplete !== false,
      incognitoMode: Boolean(parsed.incognitoMode),
      maskKeysInUi: Boolean(parsed.maskKeysInUi),
      lockHistoryOnSignOut: Boolean(parsed.lockHistoryOnSignOut),
      autoDeleteHistory: Boolean(parsed.autoDeleteHistory),
      disablePromoRecommendations: Boolean(parsed.disablePromoRecommendations),
      batterySaver60Hz: Boolean(parsed.batterySaver60Hz),
      longChatOptimization: parsed.longChatOptimization !== false,
      chatWindowSize:
        parsed.chatWindowSize === 40 ||
        parsed.chatWindowSize === 80 ||
        parsed.chatWindowSize === 120
          ? parsed.chatWindowSize
          : 80,
      aiSuperpower:
        parsed.aiSuperpower === 'flash' ||
        parsed.aiSuperpower === 'universal' ||
        parsed.aiSuperpower === 'architect' ||
        parsed.aiSuperpower === 'rebel' ||
        parsed.aiSuperpower === 'deepthink'
          ? parsed.aiSuperpower
          : 'universal',
      enabledPlugins: Array.isArray(parsed.enabledPlugins)
        ? parsed.enabledPlugins.filter(
            (id): id is BuiltInPluginId =>
              id === 'music-studio' ||
              id === 'live-search' ||
              id === 'tutor-gdz' ||
              id === 'social-guardian' ||
              id === 'vip-cat' ||
              id === 'sponsor-council'
          )
        : DEFAULT_SETTINGS.enabledPlugins,
      customPlugins: Array.isArray(parsed.customPlugins)
        ? parsed.customPlugins.filter(
            (p): p is CustomPluginItem =>
              Boolean(p) &&
              typeof p.id === 'string' &&
              typeof p.name === 'string' &&
              typeof p.prompt === 'string'
          )
        : [],
      startWithNewChat: Boolean(parsed.startWithNewChat),
      newChatDefaultMode:
        parsed.newChatDefaultMode === 'image' ||
        parsed.newChatDefaultMode === 'video' ||
        parsed.newChatDefaultMode === 'map' ||
        parsed.newChatDefaultMode === 'music' ||
        parsed.newChatDefaultMode === 'shopping' ||
        parsed.newChatDefaultMode === 'gif'
          ? parsed.newChatDefaultMode
          : 'chat',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function parseSmartCardsFromText(rawText: string): {
  mapCard?: MapPlaceCard;
  musicCards?: MusicTrackCard[];
  shoppingCards?: ShoppingProductCard[];
} {
  if (!rawText) return {};
  const result: {
    mapCard?: MapPlaceCard;
    musicCards?: MusicTrackCard[];
    shoppingCards?: ShoppingProductCard[];
  } = {};

  const mapMatch = /```oretm_map\s*([\s\S]*?)```/i.exec(rawText);
  if (mapMatch?.[1]) {
    try {
      const parsed = JSON.parse(mapMatch[1].trim()) as Partial<MapPlaceCard>;
      if (parsed && typeof parsed.name === 'string') {
        const lat = Number(parsed.lat);
        const lon = Number(parsed.lon);
        result.mapCard = {
          name: parsed.name.trim(),
          address: typeof parsed.address === 'string' ? parsed.address.trim() : parsed.name.trim(),
          lat: Number.isFinite(lat) ? lat : 0,
          lon: Number.isFinite(lon) ? lon : 0,
          summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : undefined,
        };
      }
    } catch {
      // Ignore malformed JSON block
    }
  }

  const musicMatch = /```oretm_music\s*([\s\S]*?)```/i.exec(rawText);
  if (musicMatch?.[1]) {
    try {
      const parsed = JSON.parse(musicMatch[1].trim()) as unknown;
      if (Array.isArray(parsed)) {
        const list = parsed
          .filter(
            (item): item is MusicTrackCard =>
              Boolean(item) &&
              typeof (item as MusicTrackCard).title === 'string' &&
              typeof (item as MusicTrackCard).artist === 'string'
          )
          .slice(0, 6);
        if (list.length > 0) result.musicCards = list;
      }
    } catch {
      // Ignore malformed JSON block
    }
  }

  const shopMatch = /```oretm_shopping\s*([\s\S]*?)```/i.exec(rawText);
  if (shopMatch?.[1]) {
    try {
      const parsed = JSON.parse(shopMatch[1].trim()) as unknown;
      if (Array.isArray(parsed)) {
        const list = parsed
          .filter(
            (item): item is ShoppingProductCard =>
              Boolean(item) &&
              typeof (item as ShoppingProductCard).name === 'string' &&
              typeof (item as ShoppingProductCard).store === 'string'
          )
          .slice(0, 6);
        if (list.length > 0) result.shoppingCards = list;
      }
    } catch {
      // Ignore malformed JSON block
    }
  }

  return result;
}

const DIRECT_DEPRECATED_OR_MODELS = new Set([
  'google/gemini-2.0-flash-thinking-exp:free',
  'google/gemini-exp-1206:free',
]);

function buildStandaloneSystemInstruction(payload: Record<string, unknown>): string {
  const parts: string[] = [STRICT_ORETM_SYSTEM_PROMPT];
  if (typeof payload.deviceDateTime === 'string' && payload.deviceDateTime.trim()) {
    parts.push(`Текущая дата и время устройства: ${payload.deviceDateTime.trim()}.`);
  }
  parts.push(
    'Отвечай точно, структурно в Markdown (подзаголовки, списки, таблицы, блоки кода) без пустых вступлений; всегда проверяй логику, расчёты и граничные случаи перед ответом. Всегда выполняй команды пользователя полностью и по существу.'
  );
  parts.push(
    'Отвечай строго на том языке, на котором задан последний вопрос пользователя, без вставки иностранных слов (если пользователь сам не попросил перевод).'
  );
  if (payload.responseStyle === 'concise') {
    parts.push('Формат: отвечай кратко, ёмко и сразу к сути.');
  } else if (payload.responseStyle === 'friendly') {
    parts.push('Формат: общайся тепло, живо и дружелюбно.');
  }
  if (payload.personalityPreset === 'engineer') {
    parts.push('Роль: опытный старший инженер-разработчик.');
  } else if (payload.personalityPreset === 'editor') {
    parts.push('Роль: внимательный редактор и копирайтер.');
  } else if (payload.personalityPreset === 'teacher') {
    parts.push('Роль: терпеливый преподаватель с понятными пошаговыми объяснениями.');
  } else if (payload.personalityPreset === 'friend') {
    parts.push('Роль: отзывчивый умный собеседник.');
  }
  if (payload.smarterMode) {
    parts.push(
      'Режим «Умнее»: глубокий многошаговый анализ задачи, проверка допущений и граничных случаев перед итоговым ответом.'
    );
  }
  if (payload.humorMode) {
    parts.push(
      'Режим юмора: лёгкий остроумный тон и уместные аналогии без потери точности.'
    );
  }
  if (payload.chatMode === 'map') {
    parts.push(
      'Режим «ИИ-Карта»: в конце ответа добавь JSON-блок ```oretm_map\n{"name":"...","address":"...","lat":0,"lon":0,"summary":"..."}\n```.'
    );
  } else if (payload.chatMode === 'music') {
    parts.push(
      'Режим «Поиск музыки»: в конце добавь JSON-массив ```oretm_music\n[{"title":"...","artist":"...","album":"...","mood":"..."}]\n```.'
    );
  } else if (payload.chatMode === 'shopping') {
    parts.push(
      'Режим «Поиск товаров»: в конце добавь JSON-массив ```oretm_shopping\n[{"name":"...","store":"...","priceRange":"...","note":"...","searchQuery":"..."}]\n```.'
    );
  }
  if (typeof payload.nickname === 'string' && payload.nickname.trim()) {
    parts.push(`Имя пользователя: ${payload.nickname.trim()}.`);
  }
  if (typeof payload.aiSuperpower === 'string') {
    const sp = AI_SUPERPOWERS.find((s) => s.id === payload.aiSuperpower);
    if (sp) parts.push(sp.systemPromptAddition);
  }
  const personaInstruction = getPersonaSystemInstruction(
    typeof payload.oretmPersona === 'string'
      ? (payload.oretmPersona as OretmPersonaId)
      : 'classic'
  );
  if (personaInstruction) {
    parts.push(personaInstruction);
  }
  if (payload.aiDepth === 'fast') {
    parts.push('Глубина ответа: БЫСТРО — компактно и сразу к сути.');
  } else if (payload.aiDepth === 'deep' || payload.deepAnalysis) {
    parts.push('Глубина ответа: ГЛУБОКИЙ АНАЛИЗ — подробный разбор, таблицы, плюсы/минусы, нюансы, альтернативы.');
  }
  if (payload.deepAnalysis) {
    parts.push(DEEP_ANALYSIS_SYSTEM_ADDITION);
  }
  if (payload.artifactMode) {
    parts.push(LIVE_ARTIFACT_SYSTEM_ADDITION);
  }
  if (typeof payload.socialCredit === 'number' && Number.isFinite(payload.socialCredit)) {
    const sc = Math.trunc(payload.socialCredit);
    if (sc >= 120) {
      parts.push(`Социальный Кредит пользователя высокий (${sc}): отвечай максимально дружелюбно и подробно.`);
    } else if (sc < 0) {
      parts.push(`Социальный Кредит пользователя отрицательный (${sc}): отвечай сдержанно и прохладно.`);
    }
  }
  if (Array.isArray(payload.memoryFacts) && payload.memoryFacts.length > 0) {
    const facts = payload.memoryFacts
      .filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
      .slice(0, 30);
    if (facts.length > 0) {
      parts.push(`Факты о пользователе:\n- ${facts.join('\n- ')}`);
    }
  }
  if (typeof payload.userProfileContext === 'string' && payload.userProfileContext.trim()) {
    parts.push(payload.userProfileContext.trim());
  }
  if (typeof payload.projectInstruction === 'string' && payload.projectInstruction.trim()) {
    parts.push(`Контекст проекта:\n${payload.projectInstruction.trim()}`);
  }
  if (typeof payload.activePluginsPrompt === 'string' && payload.activePluginsPrompt.trim()) {
    parts.push(`Активные плагины:\n${payload.activePluginsPrompt.trim()}`);
  }
  if (typeof payload.voicePersonaPrompt === 'string' && payload.voicePersonaPrompt.trim()) {
    parts.push(`Голосовой стиль ответа:\n${payload.voicePersonaPrompt.trim()}`);
  }
  if (typeof payload.systemInstruction === 'string' && payload.systemInstruction.trim()) {
    parts.push(`Инструкция пользователя:\n${payload.systemInstruction.trim()}`);
  }
  return parts.join('\n\n');
}

function buildOpenAiContentFromMessage(msg: {
  text?: string;
  attachments?: Array<{ name?: string; mimeType?: string; dataUrl?: string }>;
}): string | Array<{ type: string; text?: string; image_url?: { url: string } }> {
  const atts = Array.isArray(msg.attachments) ? msg.attachments : [];
  if (atts.length === 0) return msg.text || '';

  const parts: Array<{ type: string; text?: string; image_url?: { url: string } }> = [];
  for (const att of atts) {
    if (!att?.dataUrl) continue;
    if (att.mimeType?.startsWith('image/')) {
      parts.push({ type: 'image_url', image_url: { url: att.dataUrl } });
    } else {
      parts.push({ type: 'text', text: `[Прикреплённый файл: ${att.name || 'file'}]` });
    }
  }
  if (msg.text && msg.text.trim()) {
    parts.push({ type: 'text', text: msg.text });
  } else if (parts.length > 0) {
    parts.push({ type: 'text', text: 'Проанализируй прикреплённые материалы.' });
  }
  return parts.length > 0 ? parts : msg.text || '';
}

async function fetchChatWithApkFallback(
  payload: Record<string, unknown>,
  signal: AbortSignal
): Promise<Response> {
  const incomingMessages = Array.isArray(payload.messages)
    ? (payload.messages as Array<{
        role?: string;
        text?: string;
        attachments?: Array<{ name?: string; mimeType?: string; dataUrl?: string }>;
      }>)
    : [];
  const systemText = buildStandaloneSystemInstruction(payload);
  const requestedProvider =
    payload.provider === 'offline' ||
    payload.provider === 'openrouter' ||
    payload.provider === 'gemini' ||
    payload.provider === 'pollinations'
      ? payload.provider
      : 'pollinations';

  // Explicit offline mode: reply locally right away with zero network errors
  if (requestedProvider === 'offline') {
    return streamOfflineCoreResponse(incomingMessages);
  }

  const customRaw = typeof payload.customApiKey === 'string' ? payload.customApiKey.trim() : '';
  const hasUserGeminiKey = Boolean(customRaw && !customRaw.startsWith('sk-or-'));
  const orKey =
    (typeof payload.openRouterApiKey === 'string' && payload.openRouterApiKey.trim()) ||
    (customRaw.startsWith('sk-or-') ? customRaw : '');
  const temperature = typeof payload.temperature === 'number' ? payload.temperature : 1.0;

  // Helper 1: Backend /api/chat (when hosted on server with env keys)
  const tryBackendChat = async (): Promise<Response | null> => {
    try {
      const backendRes = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal,
      });
      const contentType = backendRes.headers.get('content-type') || '';
      if (
        backendRes.ok &&
        !contentType.includes('text/html') &&
        backendRes.body
      ) {
        return backendRes;
      }
      return null;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') throw err;
      return null;
    }
  };

  // Helper 2: Direct Gemini 2.5 Pro/Flash Turbo REST API using user's key
  // Uses native CapacitorHttp :generateContent on Android APK to bypass WebView CORS/SSE limits.
  const tryDirectGemini = async (): Promise<Response | null> => {
    if (!hasUserGeminiKey) return null;
    const preferredGemini = normalizeGeminiModel(
      typeof payload.model === 'string' ? payload.model : 'gemini-2.5-flash'
    );
    const geminiModels = Array.from(
      new Set([preferredGemini, 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro'])
    );
    const geminiBody = {
      systemInstruction: { parts: [{ text: systemText }] },
      contents: incomingMessages.map((m) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [
          ...(Array.isArray(m.attachments)
            ? m.attachments
                .map((att) => {
                  if (!att?.dataUrl) return null;
                  const idx = att.dataUrl.indexOf(',');
                  if (idx === -1) return null;
                  return {
                    inlineData: {
                      mimeType: att.mimeType || 'image/jpeg',
                      data: att.dataUrl.slice(idx + 1),
                    },
                  };
                })
                .filter(Boolean)
            : []),
          { text: m.text || 'Проанализируй вложение.' },
        ],
      })),
    };

    const callGeminiJsonFallback = async (mId: string): Promise<Response | null> => {
      try {
        const res = await nativeHttpRequest({
          url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            mId
          )}:generateContent?key=${encodeURIComponent(customRaw)}`,
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          jsonBody: geminiBody,
          timeoutMs: 25_000,
          parentSignal: signal,
        });
        if (!res.ok) return null;
        const json = JSON.parse(res.rawText) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const fullTxt =
          json.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim() || '';
        if (!fullTxt) return null;
        return createSseTextResponse(fullTxt, mId, 8);
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') throw e;
        return null;
      }
    };

    for (let i = 0; i < geminiModels.length; i++) {
      const mId = geminiModels[i];
      if (isCapacitorNative()) {
        const nativeRes = await callGeminiJsonFallback(mId);
        if (nativeRes) return nativeRes;
        continue;
      }
      try {
        const gRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            mId
          )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(customRaw)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(geminiBody),
            signal,
          }
        );
        if (gRes.ok && gRes.body) {
          const gReader = gRes.body.getReader();
          const encoder = new TextEncoder();
          const decoder = new TextDecoder('utf-8');
          let buf = '';
          const flushGeminiLine = (
            rawLine: string,
            controller: ReadableStreamDefaultController<Uint8Array>
          ) => {
            const trimmed = rawLine.trim();
            if (!trimmed.startsWith('data:')) return;
            const dataStr = trimmed.slice(5).trim();
            if (!dataStr || dataStr === '[DONE]') return;
            try {
              const json = JSON.parse(dataStr) as {
                candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
              };
              const txt = json.candidates?.[0]?.content?.parts
                ?.map((p) => p.text || '')
                .join('');
              if (txt) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: txt })}\n\n`));
              }
            } catch {
              // ignore malformed SSE chunk
            }
          };
          const stream = new ReadableStream<Uint8Array>({
            async start(controller) {
              try {
                while (true) {
                  const { done, value } = await gReader.read();
                  if (done) break;
                  buf += decoder.decode(value, { stream: true });
                  const lines = buf.split('\n');
                  buf = lines.pop() ?? '';
                  for (const line of lines) {
                    flushGeminiLine(line, controller);
                  }
                }
                if (buf.trim()) {
                  flushGeminiLine(buf, controller);
                }
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ modelUsed: mId })}\n\n`)
                );
                controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                controller.close();
              } catch (e) {
                controller.error(e);
              }
            },
          });
          return new Response(stream, {
            status: 200,
            headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
          });
        }
        const jsonFallback = await callGeminiJsonFallback(mId);
        if (jsonFallback) return jsonFallback;
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') throw e;
        const jsonFallback = await callGeminiJsonFallback(mId);
        if (jsonFallback) return jsonFallback;
      }
    }
    return null;
  };

  // Helper 3: Direct OpenRouter fallback chain (only if user provided sk-or- key)
  const tryDirectOpenRouter = async (): Promise<Response | null> => {
    if (!orKey) return null;
    const rawModel =
      typeof payload.openRouterModel === 'string' && payload.openRouterModel.trim()
        ? payload.openRouterModel.trim().replace(/:online$/, '')
        : 'openrouter/auto';
    const normalizedPrimary = DIRECT_DEPRECATED_OR_MODELS.has(rawModel)
      ? 'openrouter/auto'
      : rawModel;
    const candidateModels = Array.from(
      new Set([
        normalizedPrimary,
        'google/gemini-2.0-flash-exp:free',
        'meta-llama/llama-3.3-70b-instruct:free',
        'qwen/qwen-2.5-72b-instruct:free',
        'openrouter/auto',
        'openrouter/free',
        'google/gemma-3-27b-it:free',
        'qwen/qwen2.5-vl-72b-instruct:free',
        'deepseek/deepseek-r1:free',
      ])
    );
    const openAiMessages = [
      ...(systemText ? [{ role: 'system', content: systemText }] : []),
      ...incomingMessages.map((m) => ({
        role: m.role === 'model' ? 'assistant' : 'user',
        content: buildOpenAiContentFromMessage(m),
      })),
    ];

    for (let i = 0; i < candidateModels.length; i++) {
      let usedModel = candidateModels[i];
      let upstreamRes: Response;
      try {
        upstreamRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${orKey}`,
            'HTTP-Referer':
              typeof window !== 'undefined' ? window.location.origin : 'https://oretm-ai.app',
            'X-Title': 'ORETM AI',
          },
          body: JSON.stringify({
            model: usedModel,
            messages: openAiMessages,
            temperature,
            stream: true,
          }),
          signal,
        });
      } catch (fetchErr) {
        if (fetchErr instanceof DOMException && fetchErr.name === 'AbortError') throw fetchErr;
        continue;
      }

      if (!upstreamRes.ok || !upstreamRes.body) continue;

      const upstreamReader = upstreamRes.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      const initialChunks: string[] = [];
      let streamErrorMsg: string | null = null;

      const extractTextsFromLine = (rawLine: string): string[] => {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) return [];
        const dataStr = line.slice(5).trim();
        if (!dataStr || dataStr === '[DONE]') return [];
        try {
          const parsed = JSON.parse(dataStr) as {
            model?: string;
            error?: { message?: string };
            choices?: Array<{
              delta?: { content?: string | null };
              message?: { content?: string | null };
            }>;
          };
          if (parsed.error?.message) {
            streamErrorMsg = parsed.error.message;
            return [];
          }
          if (parsed.model) usedModel = parsed.model;
          const txt =
            parsed.choices?.[0]?.delta?.content ??
            parsed.choices?.[0]?.message?.content ??
            '';
          return txt ? [txt] : [];
        } catch {
          return [];
        }
      };

      let upstreamFinishedEarly = false;
      while (initialChunks.length === 0 && !streamErrorMsg) {
        const { done, value } = await upstreamReader.read();
        if (done) {
          if (buffer.trim()) {
            initialChunks.push(...extractTextsFromLine(buffer));
            buffer = '';
          }
          upstreamFinishedEarly = true;
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const rawLine of lines) {
          initialChunks.push(...extractTextsFromLine(rawLine));
        }
      }

      if (streamErrorMsg || initialChunks.length === 0) {
        try {
          await upstreamReader.cancel();
        } catch {
          // ignore
        }
        continue;
      }

      const encoder = new TextEncoder();
      const normalizedStream = new ReadableStream<Uint8Array>({
        async start(controller) {
          try {
            for (const chunkText of initialChunks) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text: chunkText })}\n\n`)
              );
            }
            if (!upstreamFinishedEarly) {
              while (true) {
                const { done, value } = await upstreamReader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';
                for (const rawLine of lines) {
                  for (const txt of extractTextsFromLine(rawLine)) {
                    controller.enqueue(
                      encoder.encode(`data: ${JSON.stringify({ text: txt })}\n\n`)
                    );
                  }
                }
              }
              if (buffer.trim()) {
                for (const txt of extractTextsFromLine(buffer)) {
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ text: txt })}\n\n`)
                  );
                }
              }
            }
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ modelUsed: usedModel })}\n\n`)
            );
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          } catch (err) {
            controller.error(err);
          }
        },
      });

      return new Response(normalizedStream, {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
      });
    }
    return null;
  };

  // Helper 4: Server 1 — ORETM Cloud Free (Pollinations.ai, works with ZERO API keys)
  const tryPollinationsFree = async (): Promise<Response | null> => {
    return callPollinationsFreeStream(incomingMessages, systemText, temperature, signal);
  };

  // Build ordered Auto-Fallback pipeline (never expose a red 404 error!)
  const pipeline: Array<() => Promise<Response | null>> = [];
  if (requestedProvider === 'openrouter' && orKey) {
    pipeline.push(tryDirectOpenRouter, tryPollinationsFree, tryBackendChat, tryDirectGemini);
  } else if (hasUserGeminiKey) {
    // User entered a Gemini key in Settings -> prioritize Server 2: Gemini 2.5 Turbo
    pipeline.push(tryDirectGemini, tryPollinationsFree, tryBackendChat, tryDirectOpenRouter);
  } else {
    // No personal Gemini key -> always route via stable free Pollinations (model: openai, 2 retries on timeout)
    pipeline.push(tryPollinationsFree, tryBackendChat, tryDirectOpenRouter);
  }

  for (const step of pipeline) {
    if (signal.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const res = await step();
    if (res) return res;
  }

  // Trigger built-in ORETM Offline Core ONLY when the device truly has no internet connection
  const trulyOffline = await isDeviceTrulyOffline(signal);
  if (trulyOffline) {
    return streamOfflineCoreResponse(incomingMessages);
  }

  return new Response(
    JSON.stringify({
      error: 'Серверы ORETM AI перегружены, нажмите Повторить через пару секунд.',
    }),
    {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    }
  );
}

async function fetchImageWithApkFallback(
  params: {
    prompt: string;
    imageModel: FreeImageModelId;
    width: number;
    height: number;
    openRouterApiKey: string;
  },
  signal: AbortSignal
): Promise<{
  ok: boolean;
  status: number;
  data: {
    imageUrl?: string;
    mimeType?: string;
    caption?: string;
    error?: string;
    moderated?: boolean;
  };
}> {
  let backendUnavailable = false;
  try {
    const resp = await fetch('/api/image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal,
    });
    const contentType = resp.headers.get('content-type') || '';
    if (
      resp.status === 404 ||
      resp.status === 405 ||
      contentType.includes('text/html')
    ) {
      backendUnavailable = true;
    } else {
      const data = (await resp.json().catch(() => ({}))) as {
        imageUrl?: string;
        mimeType?: string;
        caption?: string;
        error?: string;
        moderated?: boolean;
      };
      return { ok: resp.ok, status: resp.status, data };
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    backendUnavailable = true;
  }

  if (!backendUnavailable) {
    return {
      ok: false,
      status: 500,
      data: { error: 'Не удалось получить изображение с сервера.' },
    };
  }

  const pollinationsModel =
    params.imageModel === 'turbo'
      ? 'turbo'
      : params.imageModel === 'flux-realism'
      ? 'flux-realism'
      : 'flux';

  const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
    params.prompt
  )}?width=${params.width}&height=${params.height}&nologo=true&model=${encodeURIComponent(
    pollinationsModel
  )}`;

  try {
    const imgRes = await fetch(pollinationsUrl, { signal });
    if (imgRes.ok) {
      const blob = await imgRes.blob();
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve(typeof reader.result === 'string' ? reader.result : pollinationsUrl);
        reader.onerror = () => resolve(pollinationsUrl);
        reader.readAsDataURL(blob);
      });
      return {
        ok: true,
        status: 200,
        data: {
          imageUrl: dataUrl,
          mimeType: blob.type || 'image/jpeg',
        },
      };
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
  }

  return {
    ok: true,
    status: 200,
    data: {
      imageUrl: pollinationsUrl,
      mimeType: 'image/jpeg',
    },
  };
}

function loadSessionsForProfile(profileId: string): ChatSession[] {
  try {
    const raw = localStorage.getItem(getSessionsKey(profileId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const sanitized = parsed
          .filter(
            (s): s is ChatSession =>
              Boolean(s) && typeof s.id === 'string' && Array.isArray(s.messages)
          )
          .map((s) => ({
            ...s,
            title: typeof s.title === 'string' && s.title ? s.title : 'Новый чат',
            isLocked: Boolean(s.isLocked),
            messages: s.messages.filter((m) => m && !m.isError && !m.isVideoGenerating),
          }));
        if (sanitized.length > 0) return sanitized;
      }
    }

    // Migrate legacy single-chat v2 history
    const legacyRaw =
      localStorage.getItem(getLegacyChatKey(profileId)) ||
      (profileId === 'guest' ? localStorage.getItem('oretm_ai_chat_v1') : null);
    if (legacyRaw) {
      const legacyMsgs = JSON.parse(legacyRaw);
      if (Array.isArray(legacyMsgs) && legacyMsgs.length > 0) {
        const cleanMsgs = legacyMsgs.filter(
          (m): m is ChatMessage =>
            Boolean(m) &&
            typeof m.id === 'string' &&
            (m.role === 'user' || m.role === 'model') &&
            typeof m.text === 'string' &&
            !m.isError
        );
        if (cleanMsgs.length > 0) {
          return [
            {
              id: createId(),
              title: deriveSessionTitle(cleanMsgs),
              messages: cleanMsgs,
              createdAt: cleanMsgs[0].createdAt || Date.now(),
              updatedAt: cleanMsgs[cleanMsgs.length - 1].createdAt || Date.now(),
            },
          ];
        }
      }
    }
  } catch {
    // Fallback below
  }
  return [createEmptySession()];
}

function loadLibraryForProfile(profileId: string): LibraryItem[] {
  try {
    const raw = localStorage.getItem(getLibraryKey(profileId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadProjectsForProfile(profileId: string): ProjectItem[] {
  try {
    const raw = localStorage.getItem(getProjectsKey(profileId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadUsageForProfile(profileId: string): UsageStats {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(getUsageKey(profileId));
    if (!raw) return createFreshUsage(now);
    const parsed = JSON.parse(raw) as Partial<UsageStats>;
    const rawWindowReset = Number(parsed.windowResetAt);
    const windowExpired = !Number.isFinite(rawWindowReset) || rawWindowReset <= now;
    const rawWeeklyReset = Number(parsed.weeklyResetAt);
    const weeklyExpired = !Number.isFinite(rawWeeklyReset) || rawWeeklyReset <= now;

    return {
      totalMessages: Number(parsed.totalMessages) || 0,
      openRouterRequests: Number(parsed.openRouterRequests) || 0,
      geminiRequests: Number(parsed.geminiRequests) || 0,
      imagesGenerated: Number(parsed.imagesGenerated) || 0,
      estimatedChars: Number(parsed.estimatedChars) || 0,
      lastResetAt: Number(parsed.lastResetAt) || now,
      windowRequests: windowExpired ? 0 : Number(parsed.windowRequests) || 0,
      windowResetAt: windowExpired ? now + WINDOW_DURATION_MS : rawWindowReset,
      weeklyRequests: weeklyExpired ? 0 : Number(parsed.weeklyRequests) || 0,
      weeklyResetAt: weeklyExpired ? now + WEEK_DURATION_MS : rawWeeklyReset,
    };
  } catch {
    return createFreshUsage(now);
  }
}

function loadScheduledForProfile(profileId: string): ScheduledTask[] {
  try {
    const raw = localStorage.getItem(getScheduledKey(profileId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is ScheduledTask =>
        Boolean(t) &&
        typeof t.id === 'string' &&
        typeof t.title === 'string' &&
        typeof t.prompt === 'string' &&
        typeof t.time === 'string'
    );
  } catch {
    return [];
  }
}

function loadNotesForProfile(profileId: string): KeepNote[] {
  try {
    const raw = localStorage.getItem(getNotesKey(profileId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (n): n is KeepNote =>
        Boolean(n) &&
        typeof n.id === 'string' &&
        typeof n.title === 'string' &&
        typeof n.content === 'string'
    );
  } catch {
    return [];
  }
}

function loadShoppingListForProfile(profileId: string): ShoppingListItem[] {
  try {
    const raw = localStorage.getItem(getShoppingListKey(profileId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ShoppingListItem =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.quantity === 'number'
    );
  } catch {
    return [];
  }
}

function loadDailyQuotaForProfile(profileId: string): DailyQuota {
  const today = getLocalDateKey();
  try {
    const raw = localStorage.getItem(getDailyQuotaKey(profileId));
    if (!raw) return createFreshDailyQuota();
    const parsed = JSON.parse(raw) as Partial<DailyQuota>;
    if (parsed.date !== today) {
      return createFreshDailyQuota();
    }
    const photoRemaining =
      typeof parsed.photoRemaining === 'number' && Number.isFinite(parsed.photoRemaining)
        ? Math.min(PHOTO_DAILY_LIMIT, Math.max(0, Math.floor(parsed.photoRemaining)))
        : PHOTO_DAILY_LIMIT;
    const videoRemaining =
      typeof parsed.videoRemaining === 'number' && Number.isFinite(parsed.videoRemaining)
        ? Math.min(VIDEO_DAILY_LIMIT, Math.max(0, Math.floor(parsed.videoRemaining)))
        : VIDEO_DAILY_LIMIT;
    return {
      date: today,
      photoRemaining,
      videoRemaining,
    };
  } catch {
    return createFreshDailyQuota();
  }
}

function isImageCommand(text: string): boolean {
  return IMAGE_COMMAND_REGEX.test(text.trim());
}

function extractImagePrompt(text: string): string {
  const trimmed = text.trim();
  const stripped = trimmed
    .replace(
      /^(?:пожалуйста[,.\s]+)?(?:нарисуй(?:\s+мне)?|сгенерируй(?:\s+мне)?(?:\s+картинку|\s+изображение|\s+фото|\s+арт)?|создай(?:\s+мне)?(?:\s+картинку|\s+изображение|\s+фото|\s+арт)|сделай(?:\s+мне)?(?:\s+картинку|\s+изображение|\s+фото))[:,\s-]*/i,
      ''
    )
    .trim();
  return stripped.length >= 2 ? stripped : trimmed;
}

interface AppHeaderProps {
  onOpenDrawer: () => void;
  onGoChat: () => void;
  onNewChat: () => void;
  onClearCurrentChat?: () => void;
  hasMessages: boolean;
  logoShape: AppSettings['logoShape'];
  culturalTheme: CulturalThemeMeta | null;
  onOpenSettings: () => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  activeProfile: UserProfile | null;
  extendedProfile?: UserExtendedProfile;
  desktopMode?: boolean;
  incognitoMode?: boolean;
  onToggleIncognito?: () => void;
  isEphemeralMode: boolean;
  onSwitchMemoryMode: (ephemeral: boolean) => void;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onOpenModelSettings: () => void;
  brandMenuCloseRef?: MutableRefObject<(() => void) | null>;
  onBrandMenuOpenChange?: (open: boolean) => void;
  dynamicMoodStatus?: string;
  activeAvatarFrameId?: AvatarFrameId | null;
  showCrown?: boolean;
  onOpenFreibergRpg?: () => void;
}

function AppHeader({
  onOpenDrawer,
  onGoChat,
  onNewChat,
  onClearCurrentChat,
  hasMessages,
  logoShape,
  culturalTheme,
  onOpenSettings,
  onOpenAuth,
  onOpenProfile,
  activeProfile,
  extendedProfile,
  desktopMode = false,
  incognitoMode = false,
  onToggleIncognito,
  isEphemeralMode,
  onSwitchMemoryMode,
  settings,
  onUpdateSettings,
  onOpenModelSettings,
  brandMenuCloseRef,
  onBrandMenuOpenChange,
  dynamicMoodStatus,
  activeAvatarFrameId,
  showCrown = false,
  onOpenFreibergRpg,
}: AppHeaderProps) {
  const { language, t } = useI18n();
  const s = getSettingsI18n(language);
  const f = getFeatureI18n(language);
  const [brandMenuOpen, setBrandMenuOpen] = useState(false);
  const [personaMenuOpen, setPersonaMenuOpen] = useState(false);
  const brandMenuRef = useRef<HTMLDivElement>(null);
  const personaMenuRef = useRef<HTMLDivElement>(null);
  const logoTapTimestampsRef = useRef<number[]>([]);
  const activeHeaderPersona = resolveHeaderPersonaMeta(settings.oretmPersona);

  useEffect(() => {
    onBrandMenuOpenChange?.(brandMenuOpen);
  }, [brandMenuOpen, onBrandMenuOpenChange]);

  useEffect(() => {
    if (!brandMenuCloseRef) return;
    brandMenuCloseRef.current = () => {
      setBrandMenuOpen(false);
      setPersonaMenuOpen(false);
    };
    return () => {
      brandMenuCloseRef.current = null;
    };
  }, [brandMenuCloseRef]);

  useEffect(() => {
    if (!brandMenuOpen && !personaMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        brandMenuRef.current &&
        !brandMenuRef.current.contains(e.target as Node)
      ) {
        setBrandMenuOpen(false);
      }
      if (
        personaMenuRef.current &&
        !personaMenuRef.current.contains(e.target as Node)
      ) {
        setPersonaMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBrandMenuOpen(false);
        setPersonaMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [brandMenuOpen, personaMenuOpen]);

  const culturalLang = incognitoMode ? undefined : culturalTheme?.language;
  const isKazakhHeader = culturalLang === 'kk';
  const isMongolianHeader = culturalLang === 'mn';
  const isRussianHeader = culturalLang === 'ru';
  const isNewYearHeader = !incognitoMode && settings.specialChatTheme === 'new-year';
  const culturalBadgeText =
    !incognitoMode && culturalTheme
      ? s.culturalThemes[culturalTheme.language]?.badge ?? culturalTheme.badgeText
      : null;

  return (
    <header className="m3-glass-bar shrink-0 sticky top-0 z-30 min-h-[calc(3.5rem+max(16px,env(safe-area-inset-top)))] pt-[max(16px,env(safe-area-inset-top))] pb-2 px-3 sm:px-5 bg-[#F7F9FD]/95 dark:bg-[#121318]/95 md:backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.06] flex items-center relative">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {isNewYearHeader && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-4 overflow-hidden flex items-end justify-between px-1"
          >
            <div className="absolute inset-x-0 top-0.5 h-[1.5px] bg-gradient-to-r from-emerald-500/45 via-amber-400/55 to-rose-500/45" />
            {Array.from({ length: 24 }).map((_, idx) => {
              const palette = ['#10B981', '#F59E0B', '#F43F5E', '#38BDF8'];
              const col = palette[idx % palette.length];
              return (
                <span
                  key={idx}
                  className="m3-ny-garland-bulb w-2 h-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: col,
                    boxShadow: `0 0 8px 2px ${col}`,
                    animationDelay: `${(idx % 6) * 0.28}s`,
                  }}
                />
              );
            })}
          </div>
        )}
        {isKazakhHeader && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2.5 opacity-65 dark:opacity-55"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='10' viewBox='0 0 56 10'%3E%3Cpath d='M0 8 Q7 2 14 8 Q21 2 28 8 Q35 2 42 8 Q49 2 56 8' fill='none' stroke='%23E8B931' stroke-width='1.5'/%3E%3Ccircle cx='14' cy='5' r='1.3' fill='%2300AFCA'/%3E%3Ccircle cx='42' cy='5' r='1.3' fill='%2300AFCA'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'repeat-x',
              backgroundPosition: 'bottom center',
            }}
          />
        )}
        {isMongolianHeader && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2.5 opacity-70 dark:opacity-60"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='10' viewBox='0 0 40 10'%3E%3Cpath d='M0 8 H8 V2 H16 V8 H20 V2 H28 V8 H36 V2 H40' fill='none' stroke='%23B87333' stroke-width='1.4'/%3E%3Ccircle cx='12' cy='5' r='1.1' fill='%232C7BB6'/%3E%3Ccircle cx='32' cy='5' r='1.1' fill='%232C7BB6'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'repeat-x',
              backgroundPosition: 'bottom center',
            }}
          />
        )}
        {isRussianHeader && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2.5 opacity-65 dark:opacity-55"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='10' viewBox='0 0 48 10'%3E%3Cpath d='M0 7 C8 1, 16 1, 24 7 C32 1, 40 1, 48 7' fill='none' stroke='%2318479E' stroke-width='1.45'/%3E%3Ccircle cx='12' cy='5.5' r='1.3' fill='%237CB3FF'/%3E%3Ccircle cx='36' cy='5.5' r='1.3' fill='%237CB3FF'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'repeat-x',
              backgroundPosition: 'bottom center',
            }}
          />
        )}
        {!incognitoMode &&
          culturalTheme &&
          !isKazakhHeader &&
          !isMongolianHeader &&
          !isRussianHeader && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] opacity-75"
              style={{
                background: `linear-gradient(90deg, transparent, var(--m3-accent), var(--m3-cultural-secondary, var(--m3-accent)), transparent)`,
              }}
            />
          )}
      </div>
      <div
        className={`mx-auto w-full flex items-center justify-between gap-2 relative z-10 ${
          desktopMode ? 'max-w-5xl' : 'max-w-3xl'
        }`}
      >
        <div className="flex items-center gap-1 sm:gap-2 whitespace-nowrap min-w-0 shrink-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label={t.openMenu}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full items-center justify-center text-[#1A1C22] dark:text-[#F0F2F8] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-[0.94] transition-all shrink-0 ${
              desktopMode ? 'flex md:hidden' : 'flex'
            }`}
          >
            <Menu className="w-5 h-5" />
          </button>

          <div ref={brandMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                const now = Date.now();
                const recent = [...logoTapTimestampsRef.current, now].filter(
                  (ts) => now - ts < 4500
                );
                if (recent.length >= 5) {
                  logoTapTimestampsRef.current = [];
                  setBrandMenuOpen(false);
                  onOpenFreibergRpg?.();
                  return;
                }
                logoTapTimestampsRef.current = recent;
                setBrandMenuOpen((v) => !v);
              }}
              aria-expanded={brandMenuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-1 sm:px-1.5 py-1 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:scale-[0.97] transition-all text-start shrink-0"
            >
              <OretmLogo size={26} withBadgeBackground shape={logoShape} />
              <span className="flex flex-col items-start min-w-0">
                <span className="inline-flex items-center gap-1 font-display text-[14px] sm:text-[16.5px] font-semibold tracking-tight text-[#111318] dark:text-[#F0F2F8] leading-tight whitespace-nowrap">
                  <span>ORETM AI</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 shrink-0 ${
                      brandMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </span>
                {dynamicMoodStatus && (
                  <span className="hidden min-[440px]:block text-[10px] sm:text-[10.5px] font-medium text-[#5A5F72] dark:text-[#9FA4B5] truncate max-w-[140px] sm:max-w-[230px] leading-none mt-0.5">
                    {dynamicMoodStatus}
                  </span>
                )}
              </span>
            </button>

            <AnimatePresence>
              {brandMenuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                  className="fixed sm:absolute start-3 sm:start-0 top-[calc(3.5rem+max(16px,env(safe-area-inset-top))+0.25rem)] sm:top-full sm:mt-2 w-[308px] max-w-[calc(100vw-24px)] max-h-[78dvh] overflow-y-auto chat-scroll rounded-[26px] bg-white dark:bg-[#1E2026] border border-black/[0.08] dark:border-white/[0.1] shadow-[0_16px_44px_rgba(15,23,42,0.18)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.62)] p-3 space-y-2.5 z-50"
                >
                  {/* Memory Mode Segmented Control */}
                  {!incognitoMode ? (
                    <div
                      role="tablist"
                      aria-label={t.withMemory}
                      className="grid grid-cols-2 p-1 rounded-full bg-[#F2F4FA] dark:bg-[#252834] border border-black/[0.05] dark:border-white/[0.06]"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={!isEphemeralMode}
                        onClick={() => onSwitchMemoryMode(false)}
                        style={
                          !isEphemeralMode
                            ? {
                                backgroundColor: 'var(--m3-accent)',
                                color: 'var(--m3-on-accent)',
                              }
                            : undefined
                        }
                        className={`min-h-[34px] px-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 m3-transition ${
                          !isEphemeralMode
                            ? 'shadow-xs'
                            : 'text-[#5A5F72] dark:text-[#9FA4B5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5]'
                        }`}
                      >
                        <Brain className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{t.withMemory}</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isEphemeralMode}
                        onClick={() => onSwitchMemoryMode(true)}
                        style={
                          isEphemeralMode
                            ? {
                                backgroundColor: 'var(--m3-accent)',
                                color: 'var(--m3-on-accent)',
                              }
                            : undefined
                        }
                        className={`min-h-[34px] px-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 m3-transition ${
                          isEphemeralMode
                            ? 'shadow-xs'
                            : 'text-[#5A5F72] dark:text-[#9FA4B5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5]'
                        }`}
                      >
                        <Ghost className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{t.withoutMemory}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="px-3 py-2 rounded-2xl bg-[#24272F] text-[#ECEEF2] text-[11px] font-medium flex items-center gap-2">
                      <Ghost className="w-3.5 h-3.5 text-[#AEB5C2] shrink-0" />
                      <span className="truncate">{f.incognitoActiveHint}</span>
                    </div>
                  )}

                  {/* Quick Navigation Actions */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setBrandMenuOpen(false);
                        onGoChat();
                      }}
                      className="min-h-[40px] px-3 rounded-2xl bg-[#F4F6FB] dark:bg-[#252831] flex items-center gap-2 text-start text-[12.5px] font-medium text-[#1A1C22] dark:text-[#ECEEF2] hover:bg-[#EAEFF8] dark:hover:bg-[#2D313B] m3-transition"
                    >
                      <MessageSquare
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: 'var(--m3-accent-ink)' }}
                      />
                      <span className="truncate">{t.chatTab}</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setBrandMenuOpen(false);
                        onNewChat();
                      }}
                      className="min-h-[40px] px-3 rounded-2xl bg-[#F4F6FB] dark:bg-[#252831] flex items-center gap-2 text-start text-[12.5px] font-medium text-[#1A1C22] dark:text-[#ECEEF2] hover:bg-[#EAEFF8] dark:hover:bg-[#2D313B] m3-transition"
                    >
                      <SquarePen
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: 'var(--m3-accent-ink)' }}
                      />
                      <span className="truncate">{t.newChat}</span>
                    </button>
                  </div>

                  {/* Behavior Toggles */}
                  <div className="space-y-1.5">
                    {onToggleIncognito && (
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={incognitoMode}
                        onClick={() => {
                          onToggleIncognito();
                        }}
                        style={
                          incognitoMode
                            ? {
                                backgroundColor: 'var(--m3-accent-container)',
                                color: 'var(--m3-on-accent-container)',
                              }
                            : undefined
                        }
                        className={`w-full min-h-[46px] px-3 py-1.5 rounded-2xl flex items-center justify-between gap-2 text-start m3-transition ${
                          incognitoMode
                            ? 'font-semibold'
                            : 'bg-[#F4F6FB] dark:bg-[#252831] text-[#1A1C22] dark:text-[#ECEEF2] hover:bg-[#EAEFF8] dark:hover:bg-[#2D313B]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <Ghost
                            className="w-4 h-4 shrink-0 mt-0.5"
                            style={!incognitoMode ? { color: 'var(--m3-accent-ink)' } : undefined}
                          />
                          <div className="min-w-0">
                            <div className="text-[12.5px] leading-tight">
                              {f.incognitoToggleLabel}
                            </div>
                            <div className="text-[10.5px] opacity-75 leading-snug mt-0.5 truncate">
                              {f.incognitoDrawerDesc}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`w-9 h-5 rounded-full p-0.5 flex items-center shrink-0 m3-transition ${
                            incognitoMode
                              ? 'justify-end bg-[#8E96A4]'
                              : 'justify-start bg-black/[0.14] dark:bg-white/[0.18]'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full shadow-2xs ${
                              incognitoMode ? 'bg-[#111317]' : 'bg-white dark:bg-[#D5D9E6]'
                            }`}
                          />
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={settings.smarterMode}
                      onClick={() =>
                        onUpdateSettings({ smarterMode: !settings.smarterMode })
                      }
                      style={
                        settings.smarterMode
                          ? {
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                            }
                          : undefined
                      }
                      className={`w-full min-h-[44px] px-3 py-1.5 rounded-2xl flex items-center justify-between gap-2 text-start m3-transition ${
                        settings.smarterMode
                          ? 'font-semibold'
                          : 'bg-[#F4F6FB] dark:bg-[#252831] text-[#1A1C22] dark:text-[#ECEEF2] hover:bg-[#EAEFF8] dark:hover:bg-[#2D313B]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Lightbulb
                          className="w-4 h-4 shrink-0"
                          style={!settings.smarterMode ? { color: 'var(--m3-accent-ink)' } : undefined}
                        />
                        <div className="min-w-0">
                          <div className="text-[12.5px] leading-tight">{t.smarterMode}</div>
                          <div className="text-[10.5px] opacity-75 leading-snug truncate">
                            {t.smarterModeDesc}
                          </div>
                        </div>
                      </div>
                      <span
                        style={
                          settings.smarterMode
                            ? { backgroundColor: 'var(--m3-accent)', color: 'var(--m3-on-accent)' }
                            : undefined
                        }
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          settings.smarterMode
                            ? ''
                            : 'border border-black/15 dark:border-white/20'
                        }`}
                      >
                        {settings.smarterMode && <Check className="w-3 h-3" />}
                      </span>
                    </button>

                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={settings.humorMode}
                      onClick={() =>
                        onUpdateSettings({ humorMode: !settings.humorMode })
                      }
                      style={
                        settings.humorMode
                          ? {
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                            }
                          : undefined
                      }
                      className={`w-full min-h-[44px] px-3 py-1.5 rounded-2xl flex items-center justify-between gap-2 text-start m3-transition ${
                        settings.humorMode
                          ? 'font-semibold'
                          : 'bg-[#F4F6FB] dark:bg-[#252831] text-[#1A1C22] dark:text-[#ECEEF2] hover:bg-[#EAEFF8] dark:hover:bg-[#2D313B]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Smile
                          className="w-4 h-4 shrink-0"
                          style={!settings.humorMode ? { color: 'var(--m3-accent-ink)' } : undefined}
                        />
                        <div className="min-w-0">
                          <div className="text-[12.5px] leading-tight">{t.humorMode}</div>
                          <div className="text-[10.5px] opacity-75 leading-snug truncate">
                            {t.humorModeDesc}
                          </div>
                        </div>
                      </div>
                      <span
                        style={
                          settings.humorMode
                            ? { backgroundColor: 'var(--m3-accent)', color: 'var(--m3-on-accent)' }
                            : undefined
                        }
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          settings.humorMode
                            ? ''
                            : 'border border-black/15 dark:border-white/20'
                        }`}
                      >
                        {settings.humorMode && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  </div>

                  <div className="h-px bg-black/[0.06] dark:bg-white/[0.07]" />

                  {/* 5 AI Superpowers Thinking Style Switcher */}
                  <div className="space-y-1.5">
                    <div className="px-1 flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                        Режим ИИ (Суперсила)
                      </span>
                      <span className="text-[10.5px] font-semibold inline-flex items-center gap-1" style={{ color: 'var(--m3-accent-ink)' }}>
                        <MaterialFeatureIcon
                          iconKey={AI_SUPERPOWERS.find((sp) => sp.id === settings.aiSuperpower)?.iconKey ?? 'sparkle'}
                          className="w-3 h-3 shrink-0"
                        />
                        <span>{AI_SUPERPOWERS.find((sp) => sp.id === settings.aiSuperpower)?.name ?? 'Universal'}</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-1">
                      {AI_SUPERPOWERS.map((sp) => {
                        const selected = settings.aiSuperpower === sp.id;
                        return (
                          <button
                            key={sp.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={selected}
                            onClick={() => onUpdateSettings({ aiSuperpower: sp.id })}
                            style={
                              selected
                                ? {
                                    backgroundColor: 'var(--m3-accent-container)',
                                    color: 'var(--m3-on-accent-container)',
                                  }
                                : undefined
                            }
                            className={`w-full min-h-[38px] px-2.5 py-1 rounded-xl flex items-center justify-between gap-2 text-start m3-transition ${
                              selected
                                ? 'font-semibold'
                                : 'bg-[#F4F6FB] dark:bg-[#252831] text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-[#EAEFF8] dark:hover:bg-[#2D313B]'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <MaterialFeatureIcon iconKey={sp.iconKey} className="w-3.5 h-3.5 shrink-0" />
                              <span className="text-xs truncate">
                                {sp.name}{' '}
                                <span className="opacity-70 text-[10.5px]">({sp.analogLabel})</span>
                              </span>
                            </span>
                            {selected && (
                              <Check
                                className="w-3.5 h-3.5 shrink-0"
                                style={{ color: 'var(--m3-accent-ink)' }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="h-px bg-black/[0.06] dark:bg-white/[0.07]" />

                  {/* AI Response Depth Selector */}
                  <div className="space-y-1.5">
                    <div className="px-1 flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                        Глубина ответа ИИ
                      </span>
                      <span className="text-[10.5px] font-semibold" style={{ color: 'var(--m3-accent-ink)' }}>
                        {settings.aiDepth === 'fast'
                          ? 'Быстро'
                          : settings.aiDepth === 'deep'
                          ? 'Глубокий анализ'
                          : 'Баланс'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'fast', label: 'Быстро' },
                          { id: 'balanced', label: 'Баланс' },
                          { id: 'deep', label: 'Глубоко' },
                        ] as const
                      ).map((opt) => {
                        const active = settings.aiDepth === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onUpdateSettings({ aiDepth: opt.id })}
                            style={
                              active
                                ? {
                                    backgroundColor: 'var(--m3-accent)',
                                    color: 'var(--m3-on-accent)',
                                  }
                                : undefined
                            }
                            className={`min-h-[34px] px-2 rounded-xl text-[11px] font-semibold m3-transition ${
                              active
                                ? 'shadow-xs'
                                : 'bg-[#F4F6FB] dark:bg-[#252831] text-[#323746] dark:text-[#D5D9E6]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="h-px bg-black/[0.06] dark:bg-white/[0.07]" />

                  {/* Quick Model Switcher */}
                  <div className="space-y-1">
                    <div className="px-1 flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                        {t.quickModelLabel}
                      </span>
                      <span className="text-[10.5px] font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                        {getShortModelChipLabel(settings)}
                      </span>
                    </div>
                    <div className="max-h-[156px] overflow-y-auto space-y-1 chat-scroll">
                      {QUICK_MODELS.map((opt) => {
                        const isSelected =
                          opt.provider === 'openrouter'
                            ? settings.provider === 'openrouter' &&
                              (settings.openRouterModel || 'openrouter/free') ===
                                opt.openRouterModel
                            : opt.provider === 'pollinations' || opt.provider === 'offline'
                            ? settings.provider === opt.provider
                            : settings.provider === 'gemini' &&
                              normalizeGeminiModel(settings.model) ===
                                normalizeGeminiModel(opt.model);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={isSelected}
                            onClick={() => {
                              if (opt.provider === 'openrouter') {
                                onUpdateSettings({
                                  provider: 'openrouter',
                                  openRouterModel: opt.openRouterModel || 'openrouter/free',
                                });
                              } else if (opt.provider === 'pollinations') {
                                onUpdateSettings({ provider: 'pollinations' });
                              } else if (opt.provider === 'offline') {
                                onUpdateSettings({ provider: 'offline' });
                              } else {
                                onUpdateSettings({
                                  provider: 'gemini',
                                  model: opt.model || 'gemini-2.5-flash',
                                });
                              }
                            }}
                            style={
                              isSelected
                                ? {
                                    backgroundColor: 'var(--m3-accent-container)',
                                    color: 'var(--m3-on-accent-container)',
                                  }
                                : undefined
                            }
                            className={`w-full min-h-[36px] px-2.5 rounded-xl flex items-center justify-between gap-2 text-start text-xs m3-transition ${
                              isSelected
                                ? 'font-semibold'
                                : 'text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-[#F4F6FB] dark:hover:bg-[#252836]'
                            }`}
                          >
                            <span className="truncate">{opt.label}</span>
                            {isSelected && (
                              <Check
                                className="w-3.5 h-3.5 shrink-0"
                                style={{ color: 'var(--m3-accent-ink)' }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBrandMenuOpen(false);
                        onOpenModelSettings();
                      }}
                      className="w-full min-h-[38px] px-3 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#262A38] dark:hover:bg-[#303547] text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] flex items-center justify-center gap-1.5 m3-transition"
                    >
                      <Cpu className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                      <span>{t.allModelsSettings}</span>
                    </button>
                  </div>

                  {hasMessages && onClearCurrentChat && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setBrandMenuOpen(false);
                        onClearCurrentChat();
                      }}
                      className="w-full min-h-[40px] px-3 rounded-2xl flex items-center gap-2.5 text-start text-[12.5px] font-medium text-[#8C1D18] dark:text-[#F2B8B5] hover:bg-[#FDECEA]/70 dark:hover:bg-[#49181C]/60 m3-transition"
                    >
                      <Eraser className="w-4 h-4 shrink-0" />
                      <span>Очистить этот чат</span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick AI Personality Switcher */}
          {!incognitoMode && (
            <div ref={personaMenuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  setBrandMenuOpen(false);
                  setPersonaMenuOpen((prev) => !prev);
                }}
                aria-expanded={personaMenuOpen}
                aria-haspopup="menu"
                title="Переключить личность ORETM AI"
                style={
                  activeHeaderPersona.id !== 'standard'
                    ? {
                        backgroundColor: 'var(--m3-accent-container)',
                        color: 'var(--m3-on-accent-container)',
                        borderColor: 'var(--m3-accent)',
                      }
                    : undefined
                }
                className={`inline-flex items-center justify-center gap-1 h-8 w-8 min-[460px]:w-auto min-[460px]:px-3 rounded-full text-[11px] font-semibold border m3-transition active:scale-[0.96] whitespace-nowrap shrink-0 ${
                  activeHeaderPersona.id !== 'standard'
                    ? 'shadow-2xs'
                    : 'bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#1E212B] dark:hover:bg-[#272B38] border-black/[0.06] dark:border-white/[0.08] text-[#323746] dark:text-[#D5D9E6]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" style={activeHeaderPersona.id === 'standard' ? { color: 'var(--m3-accent-ink)' } : undefined} />
                <span className="hidden min-[460px]:inline whitespace-nowrap">
                  {activeHeaderPersona.shortLabel}
                </span>
                <ChevronDown
                  className={`hidden min-[460px]:inline w-3 h-3 opacity-70 transition-transform duration-200 shrink-0 ${
                    personaMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {personaMenuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                    className="fixed sm:absolute start-3 sm:start-0 top-[calc(3.5rem+max(16px,env(safe-area-inset-top))+0.25rem)] sm:top-full sm:mt-2 w-[276px] max-w-[calc(100vw-24px)] rounded-[22px] bg-white dark:bg-[#1E2026] border border-black/[0.08] dark:border-white/[0.1] shadow-[0_16px_40px_rgba(15,23,42,0.18)] dark:shadow-[0_18px_46px_rgba(0,0,0,0.62)] p-2.5 space-y-1.5 z-50"
                  >
                    <div className="px-2 pt-0.5 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-[#5A5F72] dark:text-[#9FA4B5]">
                      Режимы личности ИИ
                    </div>
                    {CHAT_HEADER_PERSONAS.map((persona) => {
                      const selected = activeHeaderPersona.id === persona.id;
                      return (
                        <button
                          key={persona.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={selected}
                          onClick={() => {
                            playFeedback(settings.hapticsAndSound);
                            onUpdateSettings({ oretmPersona: persona.id });
                            setPersonaMenuOpen(false);
                          }}
                          style={
                            selected
                              ? {
                                  backgroundColor: 'var(--m3-accent-container)',
                                  color: 'var(--m3-on-accent-container)',
                                }
                              : undefined
                          }
                          className={`w-full px-2.5 py-2 rounded-2xl flex items-start justify-between gap-2 text-start m3-transition ${
                            selected
                              ? 'font-semibold shadow-2xs'
                              : 'hover:bg-[#F3F6FB] dark:hover:bg-[#262A36] text-[#1A1C22] dark:text-[#E6E1E5]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-[12.5px] leading-tight">
                              {persona.label}
                            </div>
                            <div className="text-[10.5px] opacity-75 leading-snug mt-0.5">
                              {persona.badgeDesc}
                            </div>
                          </div>
                          {selected && (
                            <Check
                              className="w-3.5 h-3.5 shrink-0 mt-0.5"
                              style={{ color: 'var(--m3-accent-ink)' }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {incognitoMode ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#2B2F37] text-[#ECEEF2] border border-white/[0.12] shrink-0">
              <Ghost className="w-3 h-3 text-[#AEB5C2] shrink-0" />
              <span className="hidden min-[440px]:inline">{f.incognitoActiveBadge}</span>
              <span className="min-[440px]:hidden">{f.incognitoToggleLabel}</span>
            </span>
          ) : (
            culturalTheme &&
            culturalBadgeText && (
              <span
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-black/[0.06] dark:border-white/[0.1] shadow-2xs whitespace-nowrap shrink-0"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--m3-accent)' }}
                />
                <span>{culturalBadgeText}</span>
              </span>
            )
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!incognitoMode && (
            <button
              type="button"
              onClick={() => {
                playFeedback(settings.hapticsAndSound, 'done');
                onUpdateSettings({
                  specialChatTheme: isNewYearHeader ? null : 'new-year',
                  autoCountryStyle: false,
                  chatBackgroundId: null,
                });
              }}
              aria-pressed={isNewYearHeader}
              aria-label="Новогодний режим"
              title="Новогодний режим (Снег, гирлянды и зимние пузырьки)"
              className={`inline-flex items-center justify-center gap-1.5 w-8 h-8 min-[480px]:w-auto min-[480px]:px-3 sm:h-10 sm:px-3.5 rounded-full text-xs font-bold transition-all duration-200 active:scale-[0.95] whitespace-nowrap shrink-0 border ${
                isNewYearHeader
                  ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600 text-white border-emerald-300/70 shadow-[0_0_16px_rgba(16,185,129,0.42)]'
                  : 'bg-[#EEF4FB] hover:bg-[#E0ECFA] dark:bg-[#1D2430] dark:hover:bg-[#252E3D] border-sky-400/30 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {isNewYearHeader ? (
                <Snowflake className="w-4 h-4 shrink-0 animate-spin" style={{ animationDuration: '6s' }} />
              ) : (
                <TreePine className="w-4 h-4 shrink-0" />
              )}
              <span className="hidden min-[480px]:inline">Новый год</span>
            </button>
          )}

          {hasMessages && onClearCurrentChat && (
            <button
              type="button"
              onClick={onClearCurrentChat}
              aria-label="Очистить этот чат"
              title="Очистить этот чат"
              className="hidden sm:flex w-10 h-10 rounded-full bg-[#EEF1F8] hover:bg-[#FDECEA] dark:bg-[#1E2028] dark:hover:bg-[#49181C]/70 border border-black/[0.06] dark:border-white/[0.07] text-[#5A5F72] hover:text-[#B3261E] dark:text-[#B5B8C5] dark:hover:text-[#F2B8B5] items-center justify-center active:scale-[0.94] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] shrink-0"
            >
              <Eraser className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onNewChat}
            aria-label={t.newChat}
            title={t.newChat}
            className={`inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:h-10 sm:w-auto sm:px-3.5 rounded-full text-[13px] font-medium transition-all duration-200 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] whitespace-nowrap shrink-0 ${
              hasMessages
                ? 'bg-[#E3E9F6] hover:bg-[#D5DFF2] dark:bg-[#242733] dark:hover:bg-[#2E3241] text-[#1A1C22] dark:text-[#E6E1E5] border border-black/[0.07] dark:border-white/[0.08]'
                : 'bg-[#EEF1F8] hover:bg-[#E5EAF4] dark:bg-[#1B1D25] dark:hover:bg-[#222530] text-[#5A5F72] dark:text-[#B5B8C5] border border-black/[0.05] dark:border-white/[0.05]'
            }`}
          >
            <SquarePen
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--m3-accent-ink)' }}
            />
            <span className="hidden sm:inline">{t.newChat}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.settings}
            title={t.settings}
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#EAEFF8] hover:bg-[#DFE6F4] dark:bg-[#1E2028] dark:hover:bg-[#282B36] border border-black/[0.06] dark:border-white/[0.07] text-[#323746] dark:text-[#D8DCE6] flex items-center justify-center active:scale-[0.94] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {activeProfile || extendedProfile?.avatarUrl || extendedProfile?.displayName ? (
            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="Открыть профиль"
              title={
                extendedProfile?.profilePrivate
                  ? 'Скрытый профиль'
                  : extendedProfile?.displayName || activeProfile?.name || 'Профиль'
              }
              className="rounded-full p-0.5 ring-2 ring-[var(--m3-accent)]/40 active:scale-[0.94] transition-all duration-200 focus-visible:outline-none shrink-0 overflow-visible"
            >
              <UserAvatarDisplay
                name={
                  extendedProfile?.profilePrivate
                    ? 'П'
                    : extendedProfile?.displayName || activeProfile?.name || 'П'
                }
                avatarUrl={extendedProfile?.avatarUrl || activeProfile?.avatarUrl}
                presetAvatarId={extendedProfile?.presetAvatarId}
                frameId={activeAvatarFrameId}
                showCrown={showCrown}
                crownSizeClass="w-3.5 h-3.5 -top-2"
                sizeClass="w-7 h-7 sm:w-9 sm:h-9 text-xs"
                iconSizeClass="w-3.5 h-3.5 sm:w-4 sm:h-4"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center justify-center gap-1.5 w-8 h-8 min-[430px]:w-auto min-[430px]:px-3 sm:h-10 sm:px-3.5 rounded-full bg-white hover:bg-[#F2F5FC] dark:bg-[#222531] dark:hover:bg-[#2B2F3E] border border-black/[0.09] dark:border-white/[0.12] text-[#1A1C22] dark:text-[#F0F2F8] text-xs sm:text-[13px] font-medium shadow-xs active:scale-[0.95] transition-all duration-200 whitespace-nowrap shrink-0"
            >
              <GoogleLogo className="w-4 h-4 shrink-0" />
              <span className="hidden min-[430px]:inline">{t.signIn}</span>
              <span className="hidden sm:inline">{t.withGoogle}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

const QUICK_MODELS: Array<{
  id: string;
  label: string;
  provider: AppSettings['provider'];
  openRouterModel?: string;
  model?: ModelTier;
}> = [
  {
    id: 'cloud-free',
    label: 'ORETM Cloud Free (Без ключа)',
    provider: 'pollinations',
  },
  {
    id: 'gm-flash',
    label: 'Gemini 2.5 Flash Turbo',
    provider: 'gemini',
    model: 'gemini-2.5-flash',
  },
  {
    id: 'gm-pro',
    label: 'Gemini 2.5 Pro',
    provider: 'gemini',
    model: 'gemini-2.5-pro',
  },
  {
    id: 'gm-lite',
    label: 'Gemini 2.5 Flash Lite',
    provider: 'gemini',
    model: 'gemini-2.5-flash-lite',
  },
  {
    id: 'offline-core',
    label: 'ORETM Offline Core (Локально)',
    provider: 'offline',
  },
  {
    id: 'or-auto',
    label: 'OpenRouter · Auto Smart',
    provider: 'openrouter',
    openRouterModel: 'openrouter/auto',
  },
];

function getShortModelChipLabel(settings: AppSettings): string {
  if (settings.provider === 'pollinations') return 'Cloud Free';
  if (settings.provider === 'offline') return 'Offline Core';
  if (settings.provider === 'openrouter') {
    const m = settings.openRouterModel || 'openrouter/auto';
    if (m === 'openrouter/auto') return 'OR · Auto';
    if (m === 'openrouter/free') return 'OR · Free';
    const part = m.split('/').pop() || m;
    return part.replace(/:free$/i, '').slice(0, 18);
  }
  const normalized = normalizeGeminiModel(settings.model);
  if (normalized === 'gemini-2.5-pro') return 'Gemini 2.5 Pro';
  if (normalized === 'gemini-2.5-flash-lite') return '2.5 Flash Lite';
  return 'Gemini 2.5';
}

function ScrollToBottomButton({
  visible,
  onClick,
}: {
  visible: boolean;
  onClick: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="relative z-20 h-0 flex justify-center pointer-events-none">
      <AnimatePresence>
        {visible && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 14, scale: 0.84 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.84 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            onClick={onClick}
            aria-label={t.scrollDown}
            title={t.scrollDown}
            className="m3-glass-surface m3-pretty-card m3-glow-surface m3-gpu pointer-events-auto -translate-y-[54px] w-11 h-11 rounded-full bg-white/95 dark:bg-[#232734]/95 backdrop-blur-md hover:bg-[#EFF4FC] dark:hover:bg-[#2D3243] border border-black/[0.07] dark:border-white/[0.1] shadow-[0_8px_24px_rgba(15,23,42,0.14)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.48)] flex items-center justify-center active:scale-[0.92] m3-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
            style={{ color: 'var(--m3-accent-ink)' }}
          >
            <ArrowDown className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  const [savedProfiles, setSavedProfiles] = useState<UserProfile[]>(() =>
    loadSavedProfiles()
  );
  const [activeProfile, setActiveProfile] = useState<UserProfile | null>(() =>
    loadActiveProfile(loadSavedProfiles())
  );

  const profileId = activeProfile?.id ?? 'guest';

  const [settings, setSettings] = useState<AppSettings>(() =>
    loadSettingsForProfile(profileId)
  );
  const [sessions, setSessions] = useState<ChatSession[]>(() =>
    loadSessionsForProfile(profileId)
  );
  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    const initial = loadSessionsForProfile(profileId);
    return initial[0]?.id ?? createId();
  });
  const [library, setLibrary] = useState<LibraryItem[]>(() =>
    loadLibraryForProfile(profileId)
  );
  const [projects, setProjects] = useState<ProjectItem[]>(() =>
    loadProjectsForProfile(profileId)
  );
  const [usageStats, setUsageStats] = useState<UsageStats>(() =>
    loadUsageForProfile(profileId)
  );
  const [dailyQuota, setDailyQuota] = useState<DailyQuota>(() =>
    loadDailyQuotaForProfile(profileId)
  );
  const [tokenEconomy, setTokenEconomy] = useState<TokenEconomyState>(() =>
    loadTokenEconomyForProfile(profileId)
  );
  const tokenEconomyRef = useRef<TokenEconomyState>(tokenEconomy);
  tokenEconomyRef.current = tokenEconomy;

  const [socialCredit, setSocialCredit] = useState<SocialCreditState>(() =>
    loadSocialCreditForProfile(profileId)
  );
  const socialCreditRef = useRef<SocialCreditState>(socialCredit);
  socialCreditRef.current = socialCredit;

  const [banState, setBanState] = useState<GenerationBanState>(() =>
    loadGenerationBanState(profileId)
  );
  const [fortuneWheelState, setFortuneWheelState] = useState<FortuneWheelState>(() =>
    loadFortuneWheelForProfile(profileId)
  );
  const fortuneWheelRef = useRef<FortuneWheelState>(fortuneWheelState);
  fortuneWheelRef.current = fortuneWheelState;
  const [winterEventState, setWinterEventState] = useState<WinterEventPassState>(() =>
    loadWinterEventPassForProfile(profileId)
  );
  const winterEventRef = useRef<WinterEventPassState>(winterEventState);
  winterEventRef.current = winterEventState;
  const [season1PassState, setSeason1PassState] = useState<Season1PassState>(() =>
    loadSeason1PassForProfile(profileId)
  );
  const season1PassRef = useRef<Season1PassState>(season1PassState);
  season1PassRef.current = season1PassState;
  const [lootInventory, setLootInventory] = useState<LootInventoryState>(() =>
    loadLuckAndInventoryForProfile(profileId)
  );
  const lootInventoryRef = useRef<LootInventoryState>(lootInventory);
  lootInventoryRef.current = lootInventory;
  const [socialCreditTrackState, setSocialCreditTrackState] =
    useState<SocialCreditTrackState>(() => loadSocialCreditTrackForProfile(profileId));
  const socialCreditTrackRef = useRef<SocialCreditTrackState>(socialCreditTrackState);
  socialCreditTrackRef.current = socialCreditTrackState;
  const [freibergRpgOpen, setFreibergRpgOpen] = useState(false);
  const [nowTs, setNowTs] = useState<number>(() => Date.now());
  const [scheduledTasks, setScheduledTasks] = useState<ScheduledTask[]>(() =>
    loadScheduledForProfile(profileId)
  );
  const [notes, setNotes] = useState<KeepNote[]>(() =>
    loadNotesForProfile(profileId)
  );
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>(() =>
    loadShoppingListForProfile(profileId)
  );
  const [extendedProfile, setExtendedProfile] = useState<UserExtendedProfile>(() =>
    loadExtendedProfileForProfile(profileId, activeProfile, settings.nickname)
  );
  const extendedProfileRef = useRef<UserExtendedProfile>(extendedProfile);
  extendedProfileRef.current = extendedProfile;
  const [codeDraft, setCodeDraft] = useState<CodeDraft>(INITIAL_CODE_DRAFT);
  const [visibleMessageLimit, setVisibleMessageLimit] = useState<number>(
    settings.chatWindowSize
  );
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);
  const [avgLatencyMs, setAvgLatencyMs] = useState<number | null>(null);
  const [latencyCount, setLatencyCount] = useState<number>(0);
  const [isEphemeralMode, setIsEphemeralMode] = useState(false);
  const [ephemeralMessages, setEphemeralMessages] = useState<ChatMessage[]>([]);
  const [incognitoMessages, setIncognitoMessages] = useState<ChatMessage[]>([]);
  const [forwardingMessage, setForwardingMessage] = useState<ChatMessage | null>(null);
  const [clearChatModalSessionId, setClearChatModalSessionId] = useState<string | null>(
    null
  );
  const [isClearingChatWithSummary, setIsClearingChatWithSummary] = useState(false);

  const sessionsRef = useRef<ChatSession[]>(sessions);
  sessionsRef.current = sessions;

  const [showSplash, setShowSplash] = useState(true);
  const [activeView, setActiveView] = useState<MainView>('chat');
  const [input, setInput] = useState('');
  const [inputMode, setInputMode] = useState<InputMode>('chat');
  const [attachments, setAttachments] = useState<MediaAttachment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsInitialSubscreen, setSettingsInitialSubscreen] =
    useState<SettingsSubscreen>('root');
  const [isPremiumOpen, setIsPremiumOpen] = useState(false);
  const [checkoutSelection, setCheckoutSelection] =
    useState<CheckoutSelection | null>(null);
  const [quotaModalKind, setQuotaModalKind] = useState<QuotaModalKind | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isWelcomeAuthOpen, setIsWelcomeAuthOpen] = useState(false);
  const [isVoiceLiveOpen, setIsVoiceLiveOpen] = useState(false);
  const [isAiCameraOpen, setIsAiCameraOpen] = useState(false);
  const [focusInputSignal, setFocusInputSignal] = useState(0);
  const [focusDrawerSearchSignal, setFocusDrawerSearchSignal] = useState(0);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [pendingScheduledPrompt, setPendingScheduledPrompt] = useState<string | null>(
    null
  );
  const [unlockedSessionIds, setUnlockedSessionIds] = useState<string[]>([]);
  const [pinModalState, setPinModalState] = useState<{
    mode: 'unlock' | 'toggle-lock';
    sessionId: string;
  } | null>(null);
  const [pinModalDraft, setPinModalDraft] = useState('');
  const [pinModalError, setPinModalError] = useState('');
  const [speciiEasterEggOpen, setSpeciiEasterEggOpen] = useState(false);
  const [triLobotryasaEggOpen, setTriLobotryasaEggOpen] = useState(false);
  const [ataturkEggOpen, setAtaturkEggOpen] = useState(false);
  const [isSeason1PassOpen, setIsSeason1PassOpen] = useState(false);
  const [isCasinoDepnutOpen, setIsCasinoDepnutOpen] = useState(false);
  const [isBrokenSystemOpen, setIsBrokenSystemOpen] = useState(false);
  const [isUiShattered, setIsUiShattered] = useState(false);
  const [isIronCrateTeaserOpen, setIsIronCrateTeaserOpen] = useState(false);
  const [scCatastropheOpen, setScCatastropheOpen] = useState(false);
  const [scMilestoneBanner, setScMilestoneBanner] = useState<{
    id: number;
    title: string;
    subtitle: string;
    tone: 'gold-green' | 'red-alarm';
    soundKind: SocialCreditSoundKind;
  } | null>(null);
  const scMilestoneTimerRef = useRef<number | null>(null);
  const prevScTrackerRef = useRef<{ profileId: string; score: number }>({
    profileId,
    score: socialCredit.score,
  });
  const pendingChestScRevealRef = useRef<{
    prevScore: number;
    currScore: number;
  } | null>(null);
  const [isGamesModalOpen, setIsGamesModalOpen] = useState(false);
  const [isTemplatesModalOpen, setIsTemplatesModalOpen] = useState(false);
  const [quoteCardMessage, setQuoteCardMessage] = useState<ChatMessage | null>(null);
  const [isBrandMenuOpen, setIsBrandMenuOpen] = useState(false);
  const [settingsDepth, setSettingsDepth] = useState(0);
  const settingsBackRef = useRef<(() => boolean) | null>(null);
  const brandMenuCloseRef = useRef<(() => void) | null>(null);
  const pushedHistoryDepthRef = useRef(0);
  const ignorePopCountRef = useRef(0);
  const [storeSubTabOverride, setStoreSubTabOverride] = useState<
    StoreInitialTab | null
  >(null);
  const [storeChestDrop, setStoreChestDrop] = useState<ChestDropSummary | null>(
    null
  );
  const [activeChestBatchTier, setActiveChestBatchTier] =
    useState<ChestTierId | null>(null);
  const [activeJarSession, setActiveJarSession] =
    useState<ActiveJarSession | null>(null);
  const [socialCreditToast, setSocialCreditToast] = useState<{
    id: number;
    text: string;
    tone: 'warning' | 'success' | 'danger' | 'neutral';
    scSoundKind?: SocialCreditSoundKind;
  } | null>(null);
  const socialCreditToastTimerRef = useRef<number | null>(null);

  const showSocialCreditToast = useCallback(
    (
      text: string,
      tone: 'warning' | 'success' | 'danger' | 'neutral' = 'neutral',
      scSoundKind?: SocialCreditSoundKind
    ) => {
      if (socialCreditToastTimerRef.current) {
        window.clearTimeout(socialCreditToastTimerRef.current);
      }
      setSocialCreditToast({ id: Date.now(), text, tone, scSoundKind });
      socialCreditToastTimerRef.current = window.setTimeout(() => {
        setSocialCreditToast(null);
        socialCreditToastTimerRef.current = null;
      }, 4500);
    },
    []
  );

  const banRemainingMs =
    banState.bannedUntil && banState.bannedUntil > nowTs
      ? banState.bannedUntil - nowTs
      : 0;

  const socialCreditBanRemainingMs =
    socialCredit.bannedUntil && socialCredit.bannedUntil > nowTs
      ? socialCredit.bannedUntil - nowTs
      : 0;
  const isCriticalSixMonthBan =
    socialCredit.banKind === 'six_months' && socialCreditBanRemainingMs > 0;
  const isHourlySocialBan =
    socialCredit.banKind === 'hourly' && socialCreditBanRemainingMs > 0;

  const [newYearPlusUntil, setNewYearPlusUntil] = useState<number>(() => {
    try {
      const stored = Number(localStorage.getItem(getNewYearPlusStorageKey(profileId)) || 0);
      return Number.isFinite(stored) ? stored : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const key = getNewYearPlusStorageKey(profileId);
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const stored = Number(raw);
        const valid = Number.isFinite(stored) ? stored : 0;
        setNewYearPlusUntil(valid);
        return;
      }
      if (Date.now() >= NEW_YEAR_2027_TIMESTAMP) {
        const until = Date.now() + NEW_YEAR_PLUS_DURATION_MS;
        localStorage.setItem(key, String(until));
        setNewYearPlusUntil(until);
      } else {
        setNewYearPlusUntil(0);
      }
    } catch {
      setNewYearPlusUntil(0);
    }
  }, [profileId]);

  const isNewYearPlusActive = newYearPlusUntil > nowTs;

  const effectiveSubscriptionTier: SubscriptionTierId =
    tokenEconomy.subscriptionTier === 'basic' && isNewYearPlusActive
      ? 'plus'
      : tokenEconomy.subscriptionTier;

  const effectiveTokenEconomy = useMemo<TokenEconomyState>(
    () =>
      effectiveSubscriptionTier === tokenEconomy.subscriptionTier
        ? tokenEconomy
        : { ...tokenEconomy, subscriptionTier: effectiveSubscriptionTier },
    [tokenEconomy, effectiveSubscriptionTier]
  );

  const isVipActive =
    effectiveSubscriptionTier !== 'basic' ||
    Boolean(fortuneWheelState.vipPluginsUntil && fortuneWheelState.vipPluginsUntil > nowTs);

  const isCrownUnlocked =
    isVipActive ||
    winterEventState.vipPassUnlocked ||
    winterEventState.crownUnlocked ||
    tokenEconomy.ownedItemIds.includes('ornament:crown');

  const isCrownEquippedVisible = Boolean(
    isCrownUnlocked && (extendedProfile.crownEquipped ?? isVipActive)
  );

  const effectiveActiveAvatarFrameId = useMemo<AvatarFrameId | null>(() => {
    if (!winterEventState.activeFrameId) return null;
    if (
      isVipActive ||
      winterEventState.unlockedFrames.includes(winterEventState.activeFrameId)
    ) {
      return winterEventState.activeFrameId;
    }
    return null;
  }, [winterEventState.activeFrameId, winterEventState.unlockedFrames, isVipActive]);

  const dynamicMoodStatus = useMemo(
    () =>
      getOretmDynamicMoodStatus(
        socialCredit.score,
        isVipActive,
        new Date(nowTs)
      ),
    [socialCredit.score, isVipActive, nowTs]
  );

  const culturalTheme = useMemo(
    () =>
      settings.incognitoMode
        ? null
        : getActiveCulturalTheme(settings.responseLanguage, settings.autoCountryStyle),
    [settings.incognitoMode, settings.responseLanguage, settings.autoCountryStyle]
  );

  const f = useMemo(
    () => getFeatureI18n(settings.responseLanguage),
    [settings.responseLanguage]
  );

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const abortReasonRef = useRef<'user' | 'timeout' | null>(null);
  const videoGenCleanupRef = useRef<(() => void) | null>(null);
  const shouldAutoScrollRef = useRef(true);

  const activeSession = useMemo(
    () =>
      sessions.find((s) => s.id === activeSessionId) ??
      sessions[0] ??
      createEmptySession(),
    [sessions, activeSessionId]
  );
  const messages = settings.incognitoMode
    ? incognitoMessages
    : isEphemeralMode
    ? ephemeralMessages
    : (activeSession?.messages ?? []);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeSession.projectId),
    [projects, activeSession.projectId]
  );

  const libraryTotalCount = useMemo(() => {
    let imagesAndFiles = 0;
    const uniqueLinks = new Set<string>();
    for (const s of sessions) {
      for (const m of s.messages) {
        if (m.imageUrl) imagesAndFiles += 1;
        if (Array.isArray(m.attachments)) {
          imagesAndFiles += m.attachments.filter((a) => Boolean(a.dataUrl)).length;
        }
        if (Array.isArray(m.sources)) {
          for (const src of m.sources) {
            if (src.uri) uniqueLinks.add(src.uri);
          }
        }
      }
    }
    return library.length + imagesAndFiles + uniqueLinks.size;
  }, [sessions, library.length]);

  const scheduledCount = useMemo(
    () => scheduledTasks.filter((t) => t.enabled).length,
    [scheduledTasks]
  );

  const updateTargetMessages = useCallback(
    (
      target: { ephemeral: boolean; incognito?: boolean; sessionId: string },
      updater: (prev: ChatMessage[]) => ChatMessage[]
    ) => {
      if (target.incognito) {
        setIncognitoMessages(updater);
        return;
      }
      if (target.ephemeral) {
        setEphemeralMessages(updater);
        return;
      }
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== target.sessionId) return s;
          const nextMessages = updater(s.messages);
          return {
            ...s,
            title: deriveSessionTitle(nextMessages, settings.autoChatTitles),
            messages: nextMessages,
            updatedAt: Date.now(),
          };
        })
      );
    },
    [settings.autoChatTitles]
  );

  // Persist profiles list & active profile ID
  useEffect(() => {
    try {
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(savedProfiles));
      localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, profileId);
    } catch {
      // Ignore storage errors
    }
  }, [savedProfiles, profileId]);

  useEffect(() => {
    try {
      localStorage.setItem(
        getExtendedProfileKey(profileId),
        JSON.stringify(extendedProfile)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [extendedProfile, profileId]);

  const didApplyStartupNewChatRef = useRef(false);
  useEffect(() => {
    if (didApplyStartupNewChatRef.current) return;
    didApplyStartupNewChatRef.current = true;
    if (!settings.startWithNewChat) return;
    setInputMode(settings.newChatDefaultMode ?? 'chat');
    setActiveView('chat');
    if (!settings.incognitoMode && activeSession.messages.length > 0) {
      const next = createEmptySession();
      setSessions((prev) => [next, ...prev]);
      setActiveSessionId(next.id);
    }
  }, [
    activeSession.messages.length,
    settings.incognitoMode,
    settings.newChatDefaultMode,
    settings.startWithNewChat,
  ]);

  useEffect(() => {
    if (activeView !== 'chat') {
      scrollContainerRef.current?.scrollTo({ top: 0 });
      setShowScrollBottom(false);
    }
  }, [activeView]);

  useEffect(() => {
    if (
      !speciiEasterEggOpen &&
      !triLobotryasaEggOpen &&
      !ataturkEggOpen &&
      !isSeason1PassOpen &&
      !isCasinoDepnutOpen &&
      !isIronCrateTeaserOpen &&
      !scCatastropheOpen &&
      !isGamesModalOpen &&
      !isTemplatesModalOpen &&
      !quoteCardMessage &&
      !clearChatModalSessionId &&
      !pinModalState
    ) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (scCatastropheOpen) {
        setScCatastropheOpen(false);
        return;
      }
      if (quoteCardMessage) {
        setQuoteCardMessage(null);
        return;
      }
      if (isGamesModalOpen) {
        setIsGamesModalOpen(false);
        return;
      }
      if (isTemplatesModalOpen) {
        setIsTemplatesModalOpen(false);
        return;
      }
      if (isIronCrateTeaserOpen) {
        setIsIronCrateTeaserOpen(false);
        return;
      }
      if (ataturkEggOpen) {
        setAtaturkEggOpen(false);
        return;
      }
      if (isCasinoDepnutOpen) {
        setIsCasinoDepnutOpen(false);
        return;
      }
      if (isSeason1PassOpen) {
        setIsSeason1PassOpen(false);
        return;
      }
      if (triLobotryasaEggOpen) {
        setTriLobotryasaEggOpen(false);
        return;
      }
      if (speciiEasterEggOpen) {
        setSpeciiEasterEggOpen(false);
        return;
      }
      if (clearChatModalSessionId) {
        if (!isClearingChatWithSummary) {
          setClearChatModalSessionId(null);
        }
        return;
      }
      if (pinModalState) {
        setPinModalState(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    speciiEasterEggOpen,
    triLobotryasaEggOpen,
    ataturkEggOpen,
    isSeason1PassOpen,
    isCasinoDepnutOpen,
    isIronCrateTeaserOpen,
    scCatastropheOpen,
    isGamesModalOpen,
    isTemplatesModalOpen,
    quoteCardMessage,
    clearChatModalSessionId,
    isClearingChatWithSummary,
    pinModalState,
  ]);

  // Unified Native Android Back Button / Edge-Swipe (popstate) Navigation Stack
  const currentOverlayDepth =
    (activeView !== 'chat' ? 1 : 0) +
    (isDrawerOpen ? 1 : 0) +
    (isSettingsOpen ? Math.max(1, settingsDepth) : 0) +
    (isBrandMenuOpen ? 1 : 0) +
    (isAuthOpen ? 1 : 0) +
    (isWelcomeAuthOpen ? 1 : 0) +
    (isPremiumOpen ? 1 : 0) +
    (quotaModalKind ? 1 : 0) +
    (isVoiceLiveOpen ? 1 : 0) +
    (isAiCameraOpen ? 1 : 0) +
    (pinModalState ? 1 : 0) +
    (clearChatModalSessionId ? 1 : 0) +
    (forwardingMessage ? 1 : 0) +
    (speciiEasterEggOpen ? 1 : 0) +
    (triLobotryasaEggOpen ? 1 : 0) +
    (ataturkEggOpen ? 1 : 0) +
    (isSeason1PassOpen ? 1 : 0) +
    (isCasinoDepnutOpen ? 1 : 0) +
    (isIronCrateTeaserOpen ? 1 : 0) +
    (scCatastropheOpen ? 1 : 0) +
    (isGamesModalOpen ? 1 : 0) +
    (isTemplatesModalOpen ? 1 : 0) +
    (quoteCardMessage ? 1 : 0) +
    (storeChestDrop ? 1 : 0) +
    (activeJarSession ? 1 : 0);

  useEffect(() => {
    const pushed = pushedHistoryDepthRef.current;
    if (currentOverlayDepth > pushed) {
      const diff = currentOverlayDepth - pushed;
      for (let i = 0; i < diff; i++) {
        window.history.pushState(
          { modal: true, oretmLayer: pushed + i + 1 },
          ''
        );
      }
      pushedHistoryDepthRef.current = currentOverlayDepth;
    } else if (currentOverlayDepth < pushed) {
      const diff = pushed - currentOverlayDepth;
      pushedHistoryDepthRef.current = currentOverlayDepth;
      ignorePopCountRef.current += diff;
      window.history.go(-diff);
    }
  }, [currentOverlayDepth]);

  const handlePopStateBackRef = useRef<() => void>(() => {});
  handlePopStateBackRef.current = () => {
    if (scCatastropheOpen) {
      setScCatastropheOpen(false);
      return;
    }
    if (activeJarSession) {
      setActiveJarSession(null);
      return;
    }
    if (storeChestDrop) {
      pendingChestScRevealRef.current = null;
      setStoreChestDrop(null);
      setActiveChestBatchTier(null);
      return;
    }
    if (quoteCardMessage) {
      setQuoteCardMessage(null);
      return;
    }
    if (isGamesModalOpen) {
      setIsGamesModalOpen(false);
      return;
    }
    if (isTemplatesModalOpen) {
      setIsTemplatesModalOpen(false);
      return;
    }
    if (isIronCrateTeaserOpen) {
      setIsIronCrateTeaserOpen(false);
      return;
    }
    if (ataturkEggOpen) {
      setAtaturkEggOpen(false);
      return;
    }
    if (isCasinoDepnutOpen) {
      setIsCasinoDepnutOpen(false);
      return;
    }
    if (isSeason1PassOpen) {
      setIsSeason1PassOpen(false);
      return;
    }
    if (triLobotryasaEggOpen) {
      setTriLobotryasaEggOpen(false);
      return;
    }
    if (speciiEasterEggOpen) {
      setSpeciiEasterEggOpen(false);
      return;
    }
    if (pinModalState) {
      setPinModalState(null);
      return;
    }
    if (clearChatModalSessionId) {
      if (!isClearingChatWithSummary) setClearChatModalSessionId(null);
      return;
    }
    if (forwardingMessage) {
      setForwardingMessage(null);
      return;
    }
    if (isPremiumOpen) {
      setIsPremiumOpen(false);
      return;
    }
    if (quotaModalKind) {
      setQuotaModalKind(null);
      return;
    }
    if (isAuthOpen) {
      setIsAuthOpen(false);
      return;
    }
    if (isWelcomeAuthOpen) {
      setIsWelcomeAuthOpen(false);
      return;
    }
    if (isAiCameraOpen) {
      setIsAiCameraOpen(false);
      return;
    }
    if (isVoiceLiveOpen) {
      setIsVoiceLiveOpen(false);
      return;
    }
    if (isBrandMenuOpen) {
      brandMenuCloseRef.current?.();
      return;
    }
    if (isSettingsOpen) {
      const handledInside = settingsBackRef.current?.();
      if (!handledInside) {
        setIsSettingsOpen(false);
      }
      return;
    }
    if (isDrawerOpen) {
      setIsDrawerOpen(false);
      return;
    }
    if (activeView !== 'chat') {
      setStoreSubTabOverride(null);
      setActiveView('chat');
    }
  };

  useEffect(() => {
    const onPopState = () => {
      if (ignorePopCountRef.current > 0) {
        ignorePopCountRef.current -= 1;
        return;
      }
      pushedHistoryDepthRef.current = Math.max(0, pushedHistoryDepthRef.current - 1);
      handlePopStateBackRef.current();
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Extra WebView Pull-to-Refresh guard at top edge
  useEffect(() => {
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        startY = e.touches[0].clientY;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - startY;
      const scroller = scrollContainerRef.current;
      const atTop =
        (scroller ? scroller.scrollTop <= 0 : true) && window.scrollY <= 0;
      if (dy > 8 && atTop && !isDrawerOpen && !isSettingsOpen) {
        // Prevent browser overscroll PTR only when strictly pulling down from top
        const target = e.target as HTMLElement | null;
        if (!target?.closest('[class*="overflow-y-auto"]')) {
          e.preventDefault();
        }
      }
    };
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
    };
  }, [isDrawerOpen, isSettingsOpen]);

  // Apply theme, dynamic accent tokens & persist settings
  useEffect(() => {
    const applyThemeAndAccent = () => {
      const root = document.documentElement;
      const isDark =
        Boolean(settings.incognitoMode) ||
        settings.theme === 'dark' ||
        (settings.theme === 'system' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);

      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      applyAccentCssVariables(
        settings.accentColor,
        isDark,
        settings.responseLanguage,
        settings.autoCountryStyle,
        settings.incognitoMode,
        settings.specialChatTheme
      );
      applyIconStyleAttribute(settings.iconStyle);
      applyLogoShapeAttribute(settings.logoShape);
      applyAppearanceAttributes(settings);

      const langMeta = getLanguageMeta(settings.responseLanguage);
      root.dir = langMeta.rtl ? 'rtl' : 'ltr';
      root.lang = langMeta.bcp47;

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute(
          'content',
          settings.incognitoMode ? '#141519' : isDark ? '#121318' : '#F7F9FD'
        );
      }
    };

    applyThemeAndAccent();

    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (settings.theme === 'system') applyThemeAndAccent();
    };
    mql.addEventListener?.('change', onChange);

    try {
      localStorage.setItem(getSettingsKey(profileId), JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }

    return () => {
      mql.removeEventListener?.('change', onChange);
    };
  }, [settings, profileId]);

  // Persist sessions (debounced during active streaming so first tokens & rendering stay instant)
  useEffect(() => {
    if (settings.incognitoMode) return;
    const persistNow = () => {
      const key = getSessionsKey(profileId);
      const cleaned = sessions.map((s) => ({
        ...s,
        messages: s.messages.filter(
          (m) =>
            !m.isError &&
            !m.isVideoGenerating &&
            (m.text.trim().length > 0 ||
              Boolean(m.imageUrl) ||
              Boolean(m.gifDataUrl) ||
              Boolean(m.gifFrames?.length) ||
              Boolean(m.mapCard) ||
              Boolean(m.musicCards?.length) ||
              Boolean(m.shoppingCards?.length) ||
              (m.attachments && m.attachments.length > 0))
        ),
      }));
      try {
        localStorage.setItem(key, JSON.stringify(cleaned));
      } catch {
        try {
          const lightweight = cleaned.map((s) => ({
            ...s,
            messages: s.messages.map((m) => ({
              ...m,
              imageUrl: undefined,
              gifFrames: undefined,
              gifDataUrl: undefined,
              attachments: m.attachments?.map((att) => ({ ...att, dataUrl: '' })),
              text:
                m.text ||
                (m.imagePrompt ? `Изображение по запросу: «${m.imagePrompt}»` : ''),
            })),
          }));
          localStorage.setItem(key, JSON.stringify(lightweight));
        } catch {
          // Ignore storage quota errors
        }
      }
    };

    if (!isLoading) {
      persistNow();
      return;
    }
    const timer = window.setTimeout(persistNow, 450);
    return () => window.clearTimeout(timer);
  }, [sessions, profileId, settings.incognitoMode, isLoading]);

  // New Year shimmer splash screen on initial launch (2.5s auto-dismiss or immediate skip)
  useEffect(() => {
    const hasDoneOnboarding = (() => {
      try {
        return localStorage.getItem(AUTH_ONBOARDING_DONE_KEY) === '1';
      } catch {
        return true;
      }
    })();

    const delayMs = 2500;
    const timerId = window.setTimeout(() => {
      setShowSplash(false);
      if (!hasDoneOnboarding) {
        setIsWelcomeAuthOpen(true);
      }
    }, delayMs);
    return () => window.clearTimeout(timerId);
  }, []);

  useEffect(() => {
    setVisibleMessageLimit(settings.chatWindowSize);
  }, [activeSession.id, isEphemeralMode, settings.chatWindowSize]);

  // Auto-delete chat history older than 7 days when enabled
  useEffect(() => {
    if (!settings.autoDeleteHistory) return;
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    setSessions((prev) => {
      const hasExpired = prev.some(
        (s) => s.messages.length > 0 && s.updatedAt < cutoff
      );
      if (!hasExpired) return prev;
      const kept = prev.filter((s) => s.messages.length === 0 || s.updatedAt >= cutoff);
      if (kept.length === 0) {
        const fresh = createEmptySession();
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (!kept.some((s) => s.id === activeSessionId)) {
        setActiveSessionId(kept[0].id);
      }
      return kept;
    });
  }, [settings.autoDeleteHistory, activeSessionId]);

  useEffect(() => {
    try {
      localStorage.setItem(getLibraryKey(profileId), JSON.stringify(library));
      localStorage.setItem(getProjectsKey(profileId), JSON.stringify(projects));
      localStorage.setItem(getUsageKey(profileId), JSON.stringify(usageStats));
      localStorage.setItem(getDailyQuotaKey(profileId), JSON.stringify(dailyQuota));
      localStorage.setItem(getTokenEconomyStorageKey(profileId), JSON.stringify(tokenEconomy));
      localStorage.setItem(getScheduledKey(profileId), JSON.stringify(scheduledTasks));
      localStorage.setItem(getNotesKey(profileId), JSON.stringify(notes));
      localStorage.setItem(getShoppingListKey(profileId), JSON.stringify(shoppingList));
    } catch {
      // Ignore
    }
  }, [library, projects, usageStats, dailyQuota, tokenEconomy, scheduledTasks, notes, shoppingList, profileId]);

  // Auto-reset daily quota when a new calendar day starts
  useEffect(() => {
    const syncQuotaDate = () => {
      const today = getLocalDateKey();
      setDailyQuota((prev) =>
        prev.date === today ? prev : createFreshDailyQuota()
      );
    };
    syncQuotaDate();
    window.addEventListener('focus', syncQuotaDate);
    document.addEventListener('visibilitychange', syncQuotaDate);
    return () => {
      window.removeEventListener('focus', syncQuotaDate);
      document.removeEventListener('visibilitychange', syncQuotaDate);
    };
  }, []);

  const switchProfileContext = useCallback((nextProfile: UserProfile | null) => {
    if (abortControllerRef.current) {
      abortReasonRef.current = 'user';
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (videoGenCleanupRef.current) {
      videoGenCleanupRef.current();
      videoGenCleanupRef.current = null;
    }
    setIsLoading(false);
    setIsGeneratingImage(false);
    setAttachments([]);
    setInput('');
    setActiveView('chat');
    setVisibleMessageLimit(60);
    setIsEphemeralMode(false);
    setEphemeralMessages([]);
    setIncognitoMessages([]);
    setUnlockedSessionIds([]);
    setPinModalState(null);
    setPinModalDraft('');
    setPinModalError('');

    const nextId = nextProfile?.id ?? 'guest';
    const nextSettings = loadSettingsForProfile(nextId);
    const nextSessions = loadSessionsForProfile(nextId);
    setActiveProfile(nextProfile);
    setSettings(nextSettings);
    setSessions(nextSessions);
    setActiveSessionId(nextSessions[0]?.id ?? createId());
    setLibrary(loadLibraryForProfile(nextId));
    setProjects(loadProjectsForProfile(nextId));
    setUsageStats(loadUsageForProfile(nextId));
    setDailyQuota(loadDailyQuotaForProfile(nextId));
    setTokenEconomy(loadTokenEconomyForProfile(nextId));
    setSocialCredit(loadSocialCreditForProfile(nextId));
    setBanState(loadGenerationBanState(nextId));
    setFortuneWheelState(loadFortuneWheelForProfile(nextId));
    setWinterEventState(loadWinterEventPassForProfile(nextId));
    setSeason1PassState(loadSeason1PassForProfile(nextId));
    setLootInventory(loadLuckAndInventoryForProfile(nextId));
    setSocialCreditTrackState(loadSocialCreditTrackForProfile(nextId));
    setFreibergRpgOpen(false);
    setStoreChestDrop(null);
    setActiveChestBatchTier(null);
    setActiveJarSession(null);
    setScCatastropheOpen(false);
    setNowTs(Date.now());
    setScheduledTasks(loadScheduledForProfile(nextId));
    setNotes(loadNotesForProfile(nextId));
    setShoppingList(loadShoppingListForProfile(nextId));
    setExtendedProfile(
      loadExtendedProfileForProfile(nextId, nextProfile, nextSettings.nickname)
    );
  }, []);

  // Persist generation ban state per profile
  useEffect(() => {
    try {
      localStorage.setItem(getGenerationBanStorageKey(profileId), JSON.stringify(banState));
    } catch {
      // Ignore storage errors
    }
  }, [banState, profileId]);

  // Persist Fortune Wheel state per profile
  useEffect(() => {
    try {
      localStorage.setItem(
        getFortuneWheelStorageKey(profileId),
        JSON.stringify(fortuneWheelState)
      );
    } catch {
      // Ignore storage errors
    }
  }, [fortuneWheelState, profileId]);

  // Persist Winter Event Pass state per profile
  useEffect(() => {
    try {
      localStorage.setItem(
        getWinterEventStorageKey(profileId),
        JSON.stringify(winterEventState)
      );
    } catch {
      // Ignore storage errors
    }
  }, [winterEventState, profileId]);

  // Persist social credit & redeemed promocodes per profile
  useEffect(() => {
    try {
      localStorage.setItem(
        getSocialCreditStorageKey(profileId),
        JSON.stringify(socialCredit)
      );
    } catch {
      // Ignore storage errors
    }
  }, [socialCredit, profileId]);

  // Persist Season 1 Battle Pass & Luck/Inventory state per profile
  useEffect(() => {
    saveSeason1PassForProfile(profileId, season1PassState);
  }, [season1PassState, profileId]);

  useEffect(() => {
    saveLuckAndInventoryForProfile(profileId, lootInventory);
  }, [lootInventory, profileId]);

  useEffect(() => {
    saveSocialCreditTrackForProfile(profileId, socialCreditTrackState);
  }, [socialCreditTrackState, profileId]);

  // Unlock AudioContext on first user gesture & sync SoundEngine configuration
  useEffect(() => {
    installAudioUnlockListeners();
  }, []);

  useEffect(() => {
    configureSoundEngine({
      soundEffectsEnabled: settings.soundEffectsEnabled,
      hapticsAndSound: settings.hapticsAndSound,
      soundPreset: settings.soundPreset,
      soundVolume: settings.soundVolume,
      sfxVolume: settings.sfxVolume,
      musicVolume: settings.musicVolume,
      socialCreditSoundId: settings.socialCreditSoundId,
      customSocialCreditSound: settings.customSocialCreditSound,
    });
    freibergAudio.setMusicVolume(
      settings.soundEffectsEnabled ? settings.musicVolume : 0
    );
    freibergAudio.setSfxVolume(
      settings.soundEffectsEnabled ? settings.sfxVolume : 0
    );
  }, [
    settings.soundEffectsEnabled,
    settings.hapticsAndSound,
    settings.soundPreset,
    settings.soundVolume,
    settings.sfxVolume,
    settings.musicVolume,
    settings.socialCreditSoundId,
    settings.customSocialCreditSound,
  ]);

  // Main app stays completely silent regarding background music:
  // RPG music runs strictly inside ORETM: Freiberg Quest, and Music Studio plays only on user Play.
  useEffect(() => {
    setAppMenuAmbientSuppressed(true);
  }, []);

  const processSocialCreditTransition = useCallback(
    (
      prevScore: number,
      currScore: number,
      customToastText?: string,
      customToastTone: 'warning' | 'success' | 'danger' | 'neutral' = 'success'
    ) => {
      if (prevScore === currScore) return;
      if (currScore > prevScore) {
        const crossed = [...SOCIAL_CREDIT_POSITIVE_MILESTONES]
          .reverse()
          .find((m) => prevScore < m && currScore >= m);

        if (crossed !== undefined) {
          const now = Date.now();
          setTokenEconomy((prevTok) => {
            const nextBalance = prevTok.balance + 2;
            const planName = getPlanMeta(prevTok.subscriptionTier).name;
            const tx: TokenTransactionRecord = {
              id: createId(),
              receiptNumber: createReceiptNumber(now),
              type: 'gift',
              title: `Рубеж Соц. Кредита: ${formatSocialCreditScore(crossed)}`,
              subtitle: 'Награда Партии (+2 жетона)',
              deltaTokens: 2,
              balanceAfter: nextBalance,
              createdAt: now,
              amountLabel: '+2 ж.',
              planName,
            };
            return {
              ...prevTok,
              balance: nextBalance,
              transactions: [tx, ...(prevTok.transactions ?? [])].slice(0, 120),
            };
          });

          setSocialCreditToast((prevToast) =>
            prevToast?.scSoundKind ? { ...prevToast, scSoundKind: undefined } : prevToast
          );

          if (scMilestoneTimerRef.current) {
            window.clearTimeout(scMilestoneTimerRef.current);
          }
          setScMilestoneBanner({
            id: now,
            title: `МОЛОДЕЦ! Партия гордится тобой! Ты достиг ${formatSocialCreditScore(crossed)} Социального Кредита!`,
            subtitle: '+2 жетона начислено в Кошелёк ORETM AI',
            tone: 'gold-green',
            soundKind: 'high',
          });
          scMilestoneTimerRef.current = window.setTimeout(() => {
            setScMilestoneBanner(null);
            scMilestoneTimerRef.current = null;
          }, 5500);
        } else {
          const tier: SocialCreditSoundKind =
            currScore - prevScore >= 10 || currScore >= 250 ? 'high' : 'up';
          if (customToastText) {
            showSocialCreditToast(customToastText, customToastTone, tier);
          } else {
            setSocialCreditToast((prevToast) => {
              const now = Date.now();
              if (prevToast && now - prevToast.id < 500) {
                return { ...prevToast, scSoundKind: tier };
              }
              if (socialCreditToastTimerRef.current) {
                window.clearTimeout(socialCreditToastTimerRef.current);
              }
              socialCreditToastTimerRef.current = window.setTimeout(() => {
                setSocialCreditToast(null);
                socialCreditToastTimerRef.current = null;
              }, 4500);
              return {
                id: now,
                text: `+${currScore - prevScore} Социального Кредита`,
                tone: 'success',
                scSoundKind: tier,
              };
            });
          }
        }
      } else {
        if (currScore <= SOCIAL_CREDIT_MIN) {
          setSocialCreditToast((prevToast) =>
            prevToast?.scSoundKind ? { ...prevToast, scSoundKind: undefined } : prevToast
          );
          setScCatastropheOpen(true);
          setFortuneWheelState((prevFw) => ({
            ...prevFw,
            unlockedTitles: Array.from(
              new Set([...prevFw.unlockedTitles, 'Враг Партии №1'])
            ),
            activeTitle: 'Враг Партии №1',
          }));
        } else {
          const crossedNeg = [...SOCIAL_CREDIT_NEGATIVE_MILESTONES]
            .sort((a, b) => a - b)
            .find((m) => prevScore > m && currScore <= m);
          if (crossedNeg !== undefined) {
            setSocialCreditToast((prevToast) =>
              prevToast?.scSoundKind ? { ...prevToast, scSoundKind: undefined } : prevToast
            );
            if (scMilestoneTimerRef.current) {
              window.clearTimeout(scMilestoneTimerRef.current);
            }
            setScMilestoneBanner({
              id: Date.now(),
              title: 'ВНИМАНИЕ! Социальный Кредит упал! Партия разочарована!',
              subtitle: `Достигнут рубеж ${formatSocialCreditScore(crossedNeg)} Социального Кредита`,
              tone: 'red-alarm',
              soundKind: 'down',
            });
            scMilestoneTimerRef.current = window.setTimeout(() => {
              setScMilestoneBanner(null);
              scMilestoneTimerRef.current = null;
            }, 5500);
          } else if (customToastText) {
            showSocialCreditToast(customToastText, customToastTone, 'down');
          } else {
            setSocialCreditToast((prevToast) => {
              const now = Date.now();
              if (prevToast && now - prevToast.id < 500) {
                return { ...prevToast, scSoundKind: 'down' };
              }
              if (socialCreditToastTimerRef.current) {
                window.clearTimeout(socialCreditToastTimerRef.current);
              }
              socialCreditToastTimerRef.current = window.setTimeout(() => {
                setSocialCreditToast(null);
                socialCreditToastTimerRef.current = null;
              }, 4500);
              return {
                id: now,
                text: `${currScore - prevScore} Социального Кредита`,
                tone: 'danger',
                scSoundKind: 'down',
              };
            });
          }
        }
      }
    },
    [showSocialCreditToast]
  );

  // Social Credit milestone notifications & synchronous banner/toast sound binding (pre-paint)
  useLayoutEffect(() => {
    const prev = prevScTrackerRef.current;
    if (prev.profileId !== profileId) {
      prevScTrackerRef.current = { profileId, score: socialCredit.score };
      return;
    }
    const prevScore = prev.score;
    const currScore = socialCredit.score;
    if (prevScore === currScore) return;
    prevScTrackerRef.current = { profileId, score: currScore };
    processSocialCreditTransition(prevScore, currScore);
  }, [socialCredit.score, profileId, processSocialCreditTransition]);

  // Periodic 60s clock tick for dynamic header mood & Event Pass countdown
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowTs(Date.now());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Live 1-second timer while Fortune Wheel 10-min VIP is active
  useEffect(() => {
    const vipUntil = fortuneWheelState.vipPluginsUntil;
    if (!vipUntil) return;
    const now = Date.now();
    if (vipUntil <= now) {
      setFortuneWheelState((prev) =>
        prev.vipPluginsUntil ? { ...prev, vipPluginsUntil: null } : prev
      );
      return;
    }
    setNowTs(now);
    const id = window.setInterval(() => {
      const tick = Date.now();
      setNowTs(tick);
      if (tick >= vipUntil) {
        setFortuneWheelState((prev) => ({ ...prev, vipPluginsUntil: null }));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [fortuneWheelState.vipPluginsUntil]);

  // Live 1-second timer while generation ban or social credit ban is active
  useEffect(() => {
    const activeGenUntil = banState.bannedUntil;
    const activeScUntil = socialCredit.bannedUntil;
    if (!activeGenUntil && !activeScUntil) return;

    const handleTick = (tick: number) => {
      setNowTs(tick);
      if (activeGenUntil && tick >= activeGenUntil) {
        setBanState((prev) => ({ ...prev, bannedUntil: null }));
      }
      if (activeScUntil && tick >= activeScUntil) {
        setSocialCredit((prev) => ({
          ...prev,
          score:
            prev.score <= SOCIAL_CREDIT_TEMP_BAN_THRESHOLD
              ? SOCIAL_CREDIT_TEMP_BAN_THRESHOLD + 10
              : prev.score,
          banKind: null,
          bannedUntil: null,
          banReason: null,
        }));
      }
    };

    const now = Date.now();
    if ((activeGenUntil && activeGenUntil <= now) || (activeScUntil && activeScUntil <= now)) {
      handleTick(now);
      return;
    }

    setNowTs(now);
    const intervalId = window.setInterval(() => {
      handleTick(Date.now());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [banState.bannedUntil, socialCredit.bannedUntil]);

  const markOnboardingDone = useCallback(() => {
    try {
      localStorage.setItem(AUTH_ONBOARDING_DONE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSignInNewProfile = useCallback(
    (profile: UserProfile) => {
      playFeedback(settings.hapticsAndSound, 'done');
      markOnboardingDone();
      setSavedProfiles((prev) => {
        const filtered = prev.filter((p) => p.id !== profile.id);
        return [profile, ...filtered];
      });
      switchProfileContext(profile);
      setIsWelcomeAuthOpen(false);
    },
    [markOnboardingDone, settings.hapticsAndSound, switchProfileContext]
  );

  const handleSelectProfile = useCallback(
    (profile: UserProfile) => {
      playFeedback(settings.hapticsAndSound);
      markOnboardingDone();
      switchProfileContext(profile);
      setIsWelcomeAuthOpen(false);
    },
    [markOnboardingDone, settings.hapticsAndSound, switchProfileContext]
  );

  const handleRemoveProfile = useCallback(
    (idToRemove: string) => {
      playFeedback(settings.hapticsAndSound);
      setSavedProfiles((prev) => prev.filter((p) => p.id !== idToRemove));
      try {
        localStorage.removeItem(getSessionsKey(idToRemove));
        localStorage.removeItem(getLegacyChatKey(idToRemove));
        localStorage.removeItem(getSettingsKey(idToRemove));
        localStorage.removeItem(getLibraryKey(idToRemove));
        localStorage.removeItem(getProjectsKey(idToRemove));
        localStorage.removeItem(getUsageKey(idToRemove));
        localStorage.removeItem(getDailyQuotaKey(idToRemove));
        localStorage.removeItem(getTokenEconomyStorageKey(idToRemove));
        localStorage.removeItem(getSocialCreditStorageKey(idToRemove));
        localStorage.removeItem(getGenerationBanStorageKey(idToRemove));
        localStorage.removeItem(getFortuneWheelStorageKey(idToRemove));
        localStorage.removeItem(getWinterEventStorageKey(idToRemove));
        localStorage.removeItem(getSeason1StorageKey(idToRemove));
        localStorage.removeItem(getSocialCreditTrackStorageKey(idToRemove));
        localStorage.removeItem(getScheduledKey(idToRemove));
        localStorage.removeItem(getNotesKey(idToRemove));
        localStorage.removeItem(getShoppingListKey(idToRemove));
        localStorage.removeItem(getExtendedProfileKey(idToRemove));
      } catch {
        // Ignore
      }
      if (activeProfile?.id === idToRemove) {
        switchProfileContext(null);
      }
    },
    [activeProfile, settings.hapticsAndSound, switchProfileContext]
  );

  const handleSignOut = useCallback(() => {
    playFeedback(settings.hapticsAndSound);
    switchProfileContext(null);
  }, [settings.hapticsAndSound, switchProfileContext]);

  const handleSignOutToAuth = useCallback(() => {
    playFeedback(settings.hapticsAndSound);
    switchProfileContext(null);
    setIsSettingsOpen(false);
    setIsWelcomeAuthOpen(true);
  }, [settings.hapticsAndSound, switchProfileContext]);

  const handleDeleteAccount = useCallback(() => {
    playFeedback(settings.hapticsAndSound);
    const targetId = activeProfile?.id ?? 'guest';

    if (activeProfile) {
      setSavedProfiles((prev) => prev.filter((p) => p.id !== targetId));
      switchProfileContext(null);
    } else {
      if (abortControllerRef.current) {
        abortReasonRef.current = 'user';
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      if (videoGenCleanupRef.current) {
        videoGenCleanupRef.current();
        videoGenCleanupRef.current = null;
      }
      const fresh = createEmptySession();
      setIsLoading(false);
      setIsGeneratingImage(false);
      setAttachments([]);
      setInput('');
      setActiveView('chat');
      setVisibleMessageLimit(60);
      setIsEphemeralMode(false);
      setEphemeralMessages([]);
      setIncognitoMessages([]);
      setUnlockedSessionIds([]);
      setSettings(DEFAULT_SETTINGS);
      setSessions([fresh]);
      setActiveSessionId(fresh.id);
      setLibrary([]);
      setProjects([]);
      setNotes([]);
      setShoppingList([]);
      setExtendedProfile(loadExtendedProfileForProfile('guest'));
      setScheduledTasks([]);
      setUsageStats(createFreshUsage());
      setDailyQuota(createFreshDailyQuota());
      setTokenEconomy(createFreshTokenEconomy());
      setSocialCredit(createFreshSocialCreditState());
      setBanState({ violationCount: 0, bannedUntil: null, lastViolationAt: null });
      setFortuneWheelState(loadFortuneWheelForProfile('guest'));
      setWinterEventState(createFreshWinterEventPassState());
      setSeason1PassState(createFreshSeason1PassState());
      setLootInventory(createFreshLootInventory());
      setSocialCreditTrackState({ claimedThresholds: [] });
      setFreibergRpgOpen(false);
      setStoreChestDrop(null);
      setActiveChestBatchTier(null);
      setActiveJarSession(null);
      setScCatastropheOpen(false);
    }

    try {
      localStorage.removeItem(getSessionsKey(targetId));
      localStorage.removeItem(getLegacyChatKey(targetId));
      localStorage.removeItem(getSettingsKey(targetId));
      localStorage.removeItem(getLibraryKey(targetId));
      localStorage.removeItem(getProjectsKey(targetId));
      localStorage.removeItem(getUsageKey(targetId));
      localStorage.removeItem(getDailyQuotaKey(targetId));
      localStorage.removeItem(getTokenEconomyStorageKey(targetId));
      localStorage.removeItem(getSocialCreditStorageKey(targetId));
      localStorage.removeItem(getGenerationBanStorageKey(targetId));
      localStorage.removeItem(getFortuneWheelStorageKey(targetId));
      localStorage.removeItem(getWinterEventStorageKey(targetId));
      localStorage.removeItem(getSeason1StorageKey(targetId));
      localStorage.removeItem(getLuckInventoryStorageKey(targetId));
      localStorage.removeItem(getSocialCreditTrackStorageKey(targetId));
      localStorage.removeItem(getScheduledKey(targetId));
      localStorage.removeItem(getNotesKey(targetId));
      localStorage.removeItem(getShoppingListKey(targetId));
      localStorage.removeItem(getExtendedProfileKey(targetId));
      if (targetId === 'guest') {
        localStorage.removeItem('oretm_ai_settings_v1');
        localStorage.removeItem('oretm_ai_chat_v1');
      }
    } catch {
      // Ignore storage errors
    }

    setIsSettingsOpen(false);
    setIsWelcomeAuthOpen(true);
  }, [activeProfile, settings.hapticsAndSound, switchProfileContext]);

  const handleSaveExtendedProfile = useCallback(
    (next: UserExtendedProfile) => {
      playFeedback(settings.hapticsAndSound, 'done');
      setExtendedProfile(next);
      setSettings((prev) => ({
        ...prev,
        nickname: next.profilePrivate ? '' : next.displayName,
      }));
      if (activeProfile) {
        const updatedUser: UserProfile = {
          ...activeProfile,
          name: next.displayName.trim() || activeProfile.name,
          avatarUrl: next.avatarUrl,
        };
        setActiveProfile(updatedUser);
        setSavedProfiles((prev) =>
          prev.map((p) => (p.id === updatedUser.id ? updatedUser : p))
        );
      }
    },
    [activeProfile, settings.hapticsAndSound]
  );

  const handleToggleCrown = useCallback(() => {
    playFeedback(settings.hapticsAndSound);
    setExtendedProfile((prev) => {
      const currentEquipped = Boolean(prev.crownEquipped ?? isVipActive);
      return {
        ...prev,
        crownEquipped: !currentEquipped,
      };
    });
  }, [isVipActive, settings.hapticsAndSound]);

  const updateSettings = useCallback(
    (partial: Partial<AppSettings>) => {
      playFeedback(settings.hapticsAndSound);
      if (
        partial.incognitoMode !== undefined &&
        partial.incognitoMode !== settings.incognitoMode
      ) {
        if (abortControllerRef.current) {
          abortReasonRef.current = 'user';
          abortControllerRef.current.abort();
          abortControllerRef.current = null;
        }
        if (videoGenCleanupRef.current) {
          videoGenCleanupRef.current();
          videoGenCleanupRef.current = null;
        }
        setIsLoading(false);
        setIsGeneratingImage(false);
        setIncognitoMessages([]);
        setIsEphemeralMode(false);
        setEphemeralMessages([]);
        setShowScrollBottom(false);
      }
      setSettings((prev) => ({ ...prev, ...partial }));
    },
    [settings.hapticsAndSound, settings.incognitoMode]
  );

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior,
    });
  }, []);

  useEffect(() => {
    if (activeView === 'chat' && shouldAutoScrollRef.current && messages.length > 0) {
      scrollToBottom('smooth');
    }
  }, [messages, activeView, scrollToBottom]);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const isScrollable = el.scrollHeight - el.clientHeight > 64;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 96;
    shouldAutoScrollRef.current = nearBottom;
    setShowScrollBottom(
      isScrollable && !nearBottom && messages.length > 0 && activeView === 'chat'
    );
  }, [activeView, messages.length]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      handleScroll();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeSession.id, activeView, isEphemeralMode, messages.length, handleScroll]);

  const handleStop = useCallback(() => {
    playFeedback(settings.hapticsAndSound);
    if (abortControllerRef.current) {
      abortReasonRef.current = 'user';
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (videoGenCleanupRef.current) {
      videoGenCleanupRef.current();
      videoGenCleanupRef.current = null;
    }
    setIsLoading(false);
    setIsGeneratingImage(false);
  }, [settings.hapticsAndSound]);

  useEffect(() => {
    if (
      (inputMode === 'map' && !settings.integrationMapsEnabled) ||
      (inputMode === 'music' && !settings.integrationMusicEnabled) ||
      (inputMode === 'shopping' && !settings.integrationShoppingEnabled)
    ) {
      setInputMode('chat');
    }
  }, [
    inputMode,
    settings.integrationMapsEnabled,
    settings.integrationMusicEnabled,
    settings.integrationShoppingEnabled,
  ]);

  const speakIfAutoEnabled = useCallback(
    (text: string, activeSettings: AppSettings) => {
      if (!activeSettings.voiceAutoRead || !text.trim()) {
        return;
      }
      const effectiveBcp47 =
        activeSettings.voiceLanguage === 'auto'
          ? getLanguageMeta(activeSettings.responseLanguage).bcp47
          : getLanguageMeta(activeSettings.voiceLanguage).bcp47;
      speakUtteranceWithPersona({
        text: text.slice(0, 1200),
        bcp47: effectiveBcp47,
        rate: activeSettings.voiceRate,
        pitch: activeSettings.voicePitch,
        personaId: activeSettings.voicePersona,
        voiceModel: activeSettings.voiceModel,
        dictionary: activeSettings.voiceDictionary,
      });
    },
    []
  );

  const refundPhotoAttempt = useCallback(() => {
    const today = getLocalDateKey();
    setDailyQuota((prev) => {
      const base = prev.date === today ? prev : createFreshDailyQuota();
      return {
        ...base,
        photoRemaining: Math.min(PHOTO_DAILY_LIMIT, base.photoRemaining + 1),
      };
    });
  }, []);

  const refundVideoAttempt = useCallback(() => {
    const today = getLocalDateKey();
    setDailyQuota((prev) => {
      const base = prev.date === today ? prev : createFreshDailyQuota();
      return {
        ...base,
        videoRemaining: Math.min(VIDEO_DAILY_LIMIT, base.videoRemaining + 1),
      };
    });
  }, []);

  const refundOretmiki = useCallback((amount: number) => {
    if (amount <= 0) return;
    const now = Date.now();
    setTokenEconomy((prev) => {
      const nextOretmiki = Math.min(ORETMIK_MAX, (prev.oretmiki ?? 0) + amount);
      const planName = getPlanMeta(prev.subscriptionTier).name;
      const tx: TokenTransactionRecord = {
        id: createId(),
        receiptNumber: createReceiptNumber(now),
        type: 'refund',
        title: 'Автовозврат Оретмиков',
        subtitle: 'Компенсация при сбое или отмене ИИ-генерации',
        deltaTokens: 0,
        balanceAfter: prev.balance,
        deltaOretmiki: amount,
        oretmikiAfter: nextOretmiki,
        createdAt: now,
        amountLabel: `+${amount} Ор.`,
        planName,
      };
      const nextState = {
        ...prev,
        oretmiki: nextOretmiki,
        transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
      };
      tokenEconomyRef.current = nextState;
      return nextState;
    });
  }, []);

  const trySpendOretmiki = useCallback(
    (amount: number, actionLabel: string): boolean => {
      if (amount <= 0) return true;
      const current = tokenEconomyRef.current.oretmiki ?? 0;
      if (current < amount) {
        setQuotaModalKind({
          type: 'oretmiki',
          required: amount,
          balance: current,
          actionLabel,
        });
        return false;
      }
      const now = Date.now();
      setTokenEconomy((prev) => {
        const nextOretmiki = Math.max(0, (prev.oretmiki ?? 0) - amount);
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const tx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'oretmik_spend',
          title: actionLabel,
          subtitle: 'Оплата ИИ-генерации Оретмиками',
          deltaTokens: 0,
          balanceAfter: prev.balance,
          deltaOretmiki: -amount,
          oretmikiAfter: nextOretmiki,
          createdAt: now,
          amountLabel: `-${amount} Ор.`,
          planName,
        };
        const nextState = {
          ...prev,
          oretmiki: nextOretmiki,
          transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
        };
        tokenEconomyRef.current = nextState;
        return nextState;
      });
      return true;
    },
    []
  );

  const awardOretmiki = useCallback(
    (amount: number, title: string, subtitle: string) => {
      if (amount <= 0) return;
      const now = Date.now();
      setTokenEconomy((prev) => {
        const nextOretmiki = Math.min(ORETMIK_MAX, (prev.oretmiki ?? 0) + amount);
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const tx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'oretmik_pack',
          title,
          subtitle,
          deltaTokens: 0,
          balanceAfter: prev.balance,
          deltaOretmiki: amount,
          oretmikiAfter: nextOretmiki,
          createdAt: now,
          amountLabel: `+${amount} Ор.`,
          planName,
        };
        const nextState = {
          ...prev,
          oretmiki: nextOretmiki,
          transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
        };
        tokenEconomyRef.current = nextState;
        return nextState;
      });
    },
    []
  );

  const handleBuyOretmikPackWithTokens = useCallback(
    (packId: string) => {
      const pack = ORETMIK_PACKS.find((p) => p.id === packId);
      if (!pack) return;
      const currentTokens = tokenEconomyRef.current.balance;
      if (currentTokens < pack.tokenExchangePrice) {
        playFeedback(settings.hapticsAndSound, 'tap');
        setQuotaModalKind({
          type: 'tokens',
          required: pack.tokenExchangePrice,
          balance: currentTokens,
          actionLabel: `Обмен: ${pack.title}`,
        });
        return;
      }

      const now = Date.now();
      setTokenEconomy((prev) => {
        if (prev.balance < pack.tokenExchangePrice) return prev;
        const nextBalance = prev.balance - pack.tokenExchangePrice;
        const nextOretmiki = Math.min(
          ORETMIK_MAX,
          (prev.oretmiki ?? 0) + pack.oretmiki
        );
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const tx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'oretmik_exchange',
          title: `Обмен: ${pack.title}`,
          subtitle: `Обмен ${pack.tokenExchangePrice} Жетонов на ${pack.oretmiki} Оретмиков`,
          deltaTokens: -pack.tokenExchangePrice,
          balanceAfter: nextBalance,
          deltaOretmiki: pack.oretmiki,
          oretmikiAfter: nextOretmiki,
          createdAt: now,
          amountLabel: `${pack.tokenExchangePrice} ж. → +${pack.oretmiki} Ор.`,
          planName,
        };
        const nextState = {
          ...prev,
          balance: nextBalance,
          oretmiki: nextOretmiki,
          transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
        };
        tokenEconomyRef.current = nextState;
        return nextState;
      });

      playFeedback(settings.hapticsAndSound, 'oretmik');
      showSocialCreditToast(
        `Получено +${pack.oretmiki} Оретмиков за ${pack.tokenExchangePrice} ж.`,
        'success'
      );
    },
    [settings.hapticsAndSound, showSocialCreditToast]
  );

  const trySpendTokens = useCallback(
    (amount: number, actionLabel: string): boolean => {
      if (amount <= 0) return true;
      const current = tokenEconomyRef.current.balance;
      if (current < amount) {
        setQuotaModalKind({
          type: 'tokens',
          required: amount,
          balance: current,
          actionLabel,
        });
        return false;
      }
      const now = Date.now();
      setTokenEconomy((prev) => {
        const nextBalance = Math.max(0, prev.balance - amount);
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const tx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'spend',
          title: actionLabel,
          subtitle: 'Списание жетонов за инструмент ORETM AI',
          deltaTokens: -amount,
          balanceAfter: nextBalance,
          createdAt: now,
          planName,
        };
        return {
          ...prev,
          balance: nextBalance,
          transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
        };
      });
      return true;
    },
    []
  );

  const handleClaimDailyGift = useCallback(() => {
    const now = Date.now();
    const status = getDailyGiftStatus(tokenEconomyRef.current, now);
    if (!status.available) {
      return { claimed: false, reward: 0 };
    }
    playFeedback(settings.hapticsAndSound, 'tokens');
    playNormalRewardSfx(settings.soundEffectsEnabled);
    setTokenEconomy((prev) => {
      const nextBalance = prev.balance + status.rewardAmount;
      const nextOretmiki = Math.min(
        ORETMIK_MAX,
        (prev.oretmiki ?? 0) + status.oretmikBonus
      );
      const planName = getPlanMeta(prev.subscriptionTier).name;
      const tx: TokenTransactionRecord = {
        id: createId(),
        receiptNumber: createReceiptNumber(now),
        type: 'gift',
        title: `Ежедневный подарок (${status.nextPromoLabel})`,
        subtitle: `Начислено +${status.rewardAmount} ж. и +${status.oretmikBonus} Оретмик`,
        deltaTokens: status.rewardAmount,
        balanceAfter: nextBalance,
        deltaOretmiki: status.oretmikBonus,
        oretmikiAfter: nextOretmiki,
        createdAt: now,
        amountLabel: 'Подарок 0 €',
        planName,
      };
      return {
        ...prev,
        balance: nextBalance,
        oretmiki: nextOretmiki,
        lastDailyGiftAt: now,
        promoDaysClaimed: status.isPromoPeriod
          ? Math.min(PROMO_DAYS_TOTAL, prev.promoDaysClaimed + 1)
          : prev.promoDaysClaimed,
        totalGiftsClaimed: prev.totalGiftsClaimed + 1,
        transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
      };
    });
    return { claimed: true, reward: status.rewardAmount };
  }, [settings.hapticsAndSound, settings.soundEffectsEnabled]);

  const handleClaimNewYearGift = useCallback(
    (gift: NewYearDailyGift) => {
      const now = Date.now();
      playFeedback(settings.hapticsAndSound, 'tokens');
      playNormalRewardSfx(settings.soundEffectsEnabled);
      setTokenEconomy((prev) => {
        const nextBalance = prev.balance + gift.rewardTokens;
        const nextOretmiki = Math.min(
          ORETMIK_MAX,
          (prev.oretmiki ?? 0) + gift.rewardOretmiki
        );
        const nextOwned =
          gift.itemId && !prev.ownedItemIds.includes(gift.itemId)
            ? [...prev.ownedItemIds, gift.itemId]
            : prev.ownedItemIds;
        const tx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'gift',
          title: `Новогодний подарок (${gift.dateLabel})`,
          subtitle: gift.itemLabel
            ? `+${gift.rewardTokens} ж., +${gift.rewardOretmiki} Ор. и ${gift.title}`
            : `+${gift.rewardTokens} ж. и +${gift.rewardOretmiki} Оретмиков`,
          deltaTokens: gift.rewardTokens,
          balanceAfter: nextBalance,
          deltaOretmiki: gift.rewardOretmiki,
          oretmikiAfter: nextOretmiki,
          createdAt: now,
          amountLabel: 'Новогодний дар 0 €',
          planName: getPlanMeta(prev.subscriptionTier).name,
        };
        return {
          ...prev,
          balance: nextBalance,
          oretmiki: nextOretmiki,
          ownedItemIds: nextOwned,
          transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
        };
      });
    },
    [settings.hapticsAndSound, settings.soundEffectsEnabled]
  );

  const handleSelectRegion = useCallback(
    (regionId: string) => {
      playFeedback(settings.hapticsAndSound);
      setTokenEconomy((prev) => ({
        ...prev,
        regionId,
      }));
    },
    [settings.hapticsAndSound]
  );

  const dailyGiftStatus = useMemo(
    () => getDailyGiftStatus(tokenEconomy, nowTs),
    [tokenEconomy, nowTs]
  );

  const registerNsfwViolation = useCallback(() => {
    const now = Date.now();
    const nextCount = banState.violationCount + 1;
    const durationMs = getBanDurationMsForViolation(nextCount);
    const bannedUntil = now + durationMs;
    setNowTs(now);
    setBanState({
      violationCount: nextCount,
      bannedUntil,
      lastViolationAt: now,
    });
    return { nextCount, durationMs, bannedUntil };
  }, [banState.violationCount]);

  const applyRespectPenalty = useCallback(
    (delta = -15, reason = 'Нарушение правил уважения') => {
      const now = Date.now();
      const next = applyScorePenaltyWithBanCheck(
        socialCreditRef.current,
        delta,
        now,
        reason
      );
      socialCreditRef.current = next;
      setSocialCredit(next);
      setNowTs(now);
      playFeedback(settings.hapticsAndSound);
      showSocialCreditToast(
        'Нарушение правил уважения! -15 Социального Кредита',
        'danger'
      );
      return next;
    },
    [settings.hapticsAndSound, showSocialCreditToast]
  );

  const handleRedeemPromocode = useCallback(
    (rawCode: string): PromocodeRedeemHandlerResult => {
      const res = evaluatePromocode(rawCode, socialCreditRef.current);
      if (!res.ok) {
        return { ok: false, message: res.message };
      }

      socialCreditRef.current = res.nextState;
      setSocialCredit(res.nextState);

      if (res.item.deltaTokens !== 0) {
        const now = Date.now();
        setTokenEconomy((prev) => {
          const nextBalance = Math.max(0, prev.balance + res.item.deltaTokens);
          const planName = getPlanMeta(prev.subscriptionTier).name;
          const tx: TokenTransactionRecord = {
            id: createId(),
            receiptNumber: createReceiptNumber(now),
            type: 'promo',
            title: `Промокод «${res.item.displayCode}»`,
            subtitle: res.item.description,
            deltaTokens: res.item.deltaTokens,
            balanceAfter: nextBalance,
            createdAt: now,
            amountLabel: 'Промокод',
            planName,
          };
          return {
            ...prev,
            balance: nextBalance,
            transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
          };
        });
      }

      if (res.item.unlocksKebabTheme) {
        setSettings((prev) => ({
          ...prev,
          specialChatTheme: 'kebab-tea',
          autoCountryStyle: false,
        }));
      }

      playFeedback(settings.hapticsAndSound, 'promo');
      if (res.item.deltaTokens > 0 || res.item.deltaSocialCredit >= 0) {
        playNormalRewardSfx(settings.soundEffectsEnabled);
      }
      showSocialCreditToast(
        res.message,
        res.item.deltaSocialCredit < 0 ? 'warning' : 'success'
      );
      return {
        ok: true,
        message: res.message,
        prankPopupMessage: res.item.prankPopupMessage,
      };
    },
    [settings.hapticsAndSound, settings.soundEffectsEnabled, showSocialCreditToast]
  );

  const handleAwardTokens = useCallback(
    (
      amount: number,
      title: string,
      subtitle: string,
      sfxTier: 'normal' | 'legendary' | 'silent' = 'normal'
    ) => {
      if (amount <= 0) return;
      const now = Date.now();
      playFeedback(settings.hapticsAndSound, 'tokens');
      if (sfxTier === 'legendary') {
        playLegendaryRewardSfx(settings.soundEffectsEnabled);
      } else if (sfxTier === 'normal') {
        playNormalRewardSfx(settings.soundEffectsEnabled);
      }
      setTokenEconomy((prev) => {
        const nextBalance = prev.balance + amount;
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const tx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'gift',
          title,
          subtitle,
          deltaTokens: amount,
          balanceAfter: nextBalance,
          createdAt: now,
          amountLabel: `+${amount} ж.`,
          planName,
        };
        return {
          ...prev,
          balance: nextBalance,
          transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
        };
      });
      showSocialCreditToast(`${title}: +${amount} ж.`, 'success');
    },
    [settings.hapticsAndSound, settings.soundEffectsEnabled, showSocialCreditToast]
  );

  const grantSeason1Xp = useCallback((deltaXp: number) => {
    if (deltaXp <= 0) return;
    setSeason1PassState((prev) => {
      const today = getSeason1DateKey();
      const normalized = normalizeSeason1DailyState(prev, today);
      const nextXp = Math.min(SEASON1_MAX_XP, normalized.xp + Math.trunc(deltaXp));
      if (nextXp === normalized.xp && normalized === prev) return prev;
      return { ...normalized, xp: nextXp };
    });
  }, []);

  const incrementSeason1Quest = useCallback((questId: Season1QuestId, delta = 1) => {
    const spec = SEASON1_QUESTS.find((q) => q.id === questId);
    if (!spec || delta <= 0) return;
    const today = getSeason1DateKey();
    setSeason1PassState((prev) => {
      const normalized = normalizeSeason1DailyState(prev, today);
      if (spec.category === 'daily') {
        const curr = normalized.dailyQuestProgress[questId] ?? 0;
        const next = Math.min(spec.target, curr + delta);
        if (next === curr && normalized === prev) return prev;
        return {
          ...normalized,
          dailyQuestProgress: {
            ...normalized.dailyQuestProgress,
            [questId]: next,
          },
        };
      }
      const curr = normalized.seasonalQuestProgress[questId] ?? 0;
      const next = Math.min(spec.target, curr + delta);
      if (next === curr && normalized === prev) return prev;
      return {
        ...normalized,
        seasonalQuestProgress: {
          ...normalized.seasonalQuestProgress,
          [questId]: next,
        },
      };
    });
  }, []);

  const handleWinQuizRewards = useCallback(
    (payload: {
      tokens: number;
      socialCredit: number;
      luckDelta: number;
      title: string;
      subtitle: string;
    }) => {
      const now = Date.now();
      playFeedback(settings.hapticsAndSound, 'tokens');
      playLegendaryRewardSfx(settings.soundEffectsEnabled);

      if (payload.tokens > 0) {
        setTokenEconomy((prev) => {
          const nextBalance = prev.balance + payload.tokens;
          const planName = getPlanMeta(prev.subscriptionTier).name;
          const tx: TokenTransactionRecord = {
            id: createId(),
            receiptNumber: createReceiptNumber(now),
            type: 'gift',
            title: payload.title,
            subtitle: payload.subtitle,
            deltaTokens: payload.tokens,
            balanceAfter: nextBalance,
            createdAt: now,
            amountLabel: `+${payload.tokens} ж.`,
            planName,
          };
          return {
            ...prev,
            balance: nextBalance,
            transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
          };
        });
      }

      if (payload.socialCredit !== 0) {
        setSocialCredit((prev) => {
          const nextScore = clampSocialCreditScore(prev.score + payload.socialCredit);
          const next = { ...prev, score: nextScore };
          socialCreditRef.current = next;
          return next;
        });
      }

      if (payload.luckDelta !== 0) {
        setLootInventory((prev) => ({
          ...prev,
          luckPercent: clampLuck(prev.luckPercent + payload.luckDelta),
        }));
      }

      const parts = [
        payload.tokens > 0 ? `+${payload.tokens} ж.` : '',
        payload.socialCredit > 0 ? `+${payload.socialCredit} Соц. Кредита` : '',
        payload.luckDelta > 0 ? `+${payload.luckDelta}% Удачи` : '',
      ].filter(Boolean);
      showSocialCreditToast(`${payload.title}: ${parts.join(' · ')}`, 'success');
      incrementSeason1Quest('quiz_win_1', 1);
      grantSeason1Xp(25);
    },
    [
      grantSeason1Xp,
      incrementSeason1Quest,
      settings.hapticsAndSound,
      settings.soundEffectsEnabled,
      showSocialCreditToast,
    ]
  );

  const handleCompleteFortuneSpin = useCallback(
    (segment: FortuneSegment, usedFreeSpin: boolean) => {
      const now = Date.now();
      if (!usedFreeSpin) {
        if (!trySpendTokens(FORTUNE_EXTRA_SPIN_COST, 'Колесо Фортуны ZIORDR')) {
          return;
        }
      }

      if (segment.kind === 'tokens') {
        setTokenEconomy((prev) => {
          const nextBalance = prev.balance + segment.amount;
          const planName = getPlanMeta(prev.subscriptionTier).name;
          const tx: TokenTransactionRecord = {
            id: createId(),
            receiptNumber: createReceiptNumber(now),
            type: 'gift',
            title: `Колесо Фортуны: ${segment.label}`,
            subtitle: 'Розыгрыш ZIORDR в Профиле',
            deltaTokens: segment.amount,
            balanceAfter: nextBalance,
            createdAt: now,
            amountLabel: 'Фортуна',
            planName,
          };
          return {
            ...prev,
            balance: nextBalance,
            transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
          };
        });
      } else if (segment.kind === 'oretmiki') {
        awardOretmiki(
          segment.amount,
          `Колесо Фортуны: ${segment.label}`,
          'Редкий выигрыш в Колесе Фортуны ZIORDR'
        );
      } else if (segment.kind === 'social_credit') {
        setSocialCredit((prev) => ({
          ...prev,
          score: clampSocialCreditScore(prev.score + segment.amount),
        }));
      } else if (segment.kind === 'vip_10m') {
        setSettings((prev) => {
          const merged = Array.from(
            new Set([...prev.enabledPlugins, ...VIP_ALL_PLUGINS])
          );
          return { ...prev, enabledPlugins: merged, enableGrounding: true };
        });
      } else if (segment.kind === 'frame' && segment.frameId) {
        const wonFrameId = segment.frameId;
        setWinterEventState((prev) => ({
          ...prev,
          unlockedFrames: Array.from(new Set([...prev.unlockedFrames, wonFrameId])),
          activeFrameId: prev.activeFrameId ?? wonFrameId,
        }));
      }

      setFortuneWheelState((prev) => {
        const nextUnlocked =
          segment.kind === 'title' && segment.titleValue
            ? Array.from(new Set([...prev.unlockedTitles, segment.titleValue]))
            : prev.unlockedTitles;
        return {
          ...prev,
          lastFreeSpinAt: usedFreeSpin ? now : prev.lastFreeSpinAt,
          totalSpins: prev.totalSpins + 1,
          unlockedTitles: nextUnlocked,
          activeTitle:
            segment.kind === 'title' && segment.titleValue
              ? segment.titleValue
              : prev.activeTitle,
          vipPluginsUntil:
            segment.kind === 'vip_10m'
              ? Math.max(prev.vipPluginsUntil ?? 0, now) + segment.amount
              : prev.vipPluginsUntil,
          lastPrizeLabel: segment.label,
        };
      });

      setNowTs(now);
      playFeedback(
        settings.hapticsAndSound,
        segment.kind === 'oretmiki' ? 'oretmik' : 'done'
      );
      showSocialCreditToast(`Колесо Фортуны: ${segment.label}`, 'success');
    },
    [awardOretmiki, settings.hapticsAndSound, showSocialCreditToast, trySpendTokens]
  );

  const handleSelectFortuneTitle = useCallback(
    (title: string | null) => {
      playFeedback(settings.hapticsAndSound);
      setFortuneWheelState((prev) => ({
        ...prev,
        activeTitle: title,
      }));
    },
    [settings.hapticsAndSound]
  );

  const handleClaimSeason1DailyXp = useCallback(() => {
    const today = getSeason1DateKey();
    if (season1PassRef.current.lastDailyGiftDate === today) return;
    setSeason1PassState((prev) => {
      const norm = normalizeSeason1DailyState(prev, today);
      if (norm.lastDailyGiftDate === today) return prev;
      return {
        ...norm,
        xp: Math.min(SEASON1_MAX_XP, norm.xp + 65),
        lastDailyGiftDate: today,
      };
    });
    playFeedback(settings.hapticsAndSound, 'done');
    playNormalRewardSfx(settings.soundEffectsEnabled);
    showSocialCreditToast('Сезон 1: получено +65 XP за ежедневный вход!', 'success');
  }, [settings.hapticsAndSound, settings.soundEffectsEnabled, showSocialCreditToast]);

  const handleClaimSeason1Quest = useCallback(
    (questId: Season1QuestId) => {
      const spec = SEASON1_QUESTS.find((q) => q.id === questId);
      if (!spec) return;
      const today = getSeason1DateKey();
      const norm = normalizeSeason1DailyState(season1PassRef.current, today);
      const currProg =
        spec.category === 'daily'
          ? norm.dailyQuestProgress[questId] ?? 0
          : norm.seasonalQuestProgress[questId] ?? 0;
      const alreadyClaimed =
        spec.category === 'daily'
          ? Boolean(norm.dailyQuestClaimed[questId])
          : Boolean(norm.seasonalQuestClaimed[questId]);
      if (alreadyClaimed || currProg < spec.target) return;

      setSeason1PassState((prev) => {
        const latest = normalizeSeason1DailyState(prev, today);
        const claimedMap =
          spec.category === 'daily' ? latest.dailyQuestClaimed : latest.seasonalQuestClaimed;
        if (claimedMap[questId]) return prev;
        return {
          ...latest,
          xp: Math.min(SEASON1_MAX_XP, latest.xp + spec.rewardXp),
          ...(spec.category === 'daily'
            ? { dailyQuestClaimed: { ...latest.dailyQuestClaimed, [questId]: true } }
            : { seasonalQuestClaimed: { ...latest.seasonalQuestClaimed, [questId]: true } }),
        };
      });

      if (spec.rewardTokens && spec.rewardTokens > 0) {
        handleAwardTokens(
          spec.rewardTokens,
          `Сезон 1 · Квест «${spec.title}»`,
          `+${spec.rewardXp} XP`,
          'silent'
        );
      }

      playFeedback(settings.hapticsAndSound, 'done');
      playLegendaryRewardSfx(settings.soundEffectsEnabled);
      showSocialCreditToast(
        `Сезон 1: квест «${spec.title}» (+${spec.rewardXp} XP${
          spec.rewardTokens ? ` и +${spec.rewardTokens} ж.` : ''
        })`,
        'success'
      );
    },
    [
      handleAwardTokens,
      settings.hapticsAndSound,
      settings.soundEffectsEnabled,
      showSocialCreditToast,
    ]
  );

  const handleBuySeason1Premium = useCallback(() => {
    if (season1PassRef.current.premiumUnlocked || effectiveSubscriptionTier !== 'basic') {
      return;
    }
    if (tokenEconomyRef.current.balance < SEASON1_PREMIUM_COST_TOKENS) {
      playFeedback(settings.hapticsAndSound, 'tap');
      setQuotaModalKind({
        type: 'tokens',
        required: SEASON1_PREMIUM_COST_TOKENS,
        balance: tokenEconomyRef.current.balance,
        actionLabel: 'Премиум-ветка «СЕЗОН 1: ORETM Pass»',
      });
      return;
    }
    if (
      !trySpendTokens(
        SEASON1_PREMIUM_COST_TOKENS,
        'Боевой Пропуск «СЕЗОН 1» — ORETM Pass'
      )
    ) {
      return;
    }
    setSeason1PassState((prev) => ({
      ...prev,
      premiumUnlocked: true,
    }));
    playFeedback(settings.hapticsAndSound, 'purchase');
    playLegendaryRewardSfx(settings.soundEffectsEnabled);
    showSocialCreditToast(
      'Сезон 1: Премиум-ветка ORETM Pass активирована!',
      'success'
    );
  }, [
    effectiveSubscriptionTier,
    settings.hapticsAndSound,
    settings.soundEffectsEnabled,
    showSocialCreditToast,
    trySpendTokens,
  ]);

  const handleClaimSeason1Reward = useCallback(
    (level: number, track: 'free' | 'premium') => {
      const curr = season1PassRef.current;
      const spec = SEASON1_LEVELS.find((l) => l.level === level);
      if (!spec) return;
      const { level: currentLevel } = getSeason1Progress(curr.xp);
      if (currentLevel < level) return;
      const hasPremium = curr.premiumUnlocked || effectiveSubscriptionTier !== 'basic';
      if (track === 'premium' && !hasPremium) return;
      const alreadyClaimed =
        track === 'free'
          ? curr.claimedFreeLevels.includes(level)
          : curr.claimedPremiumLevels.includes(level);
      if (alreadyClaimed) return;

      const reward = track === 'free' ? spec.freeReward : spec.premiumReward;

      setSeason1PassState((prev) => ({
        ...prev,
        claimedFreeLevels:
          track === 'free'
            ? Array.from(new Set([...prev.claimedFreeLevels, level]))
            : prev.claimedFreeLevels,
        claimedPremiumLevels:
          track === 'premium'
            ? Array.from(new Set([...prev.claimedPremiumLevels, level]))
            : prev.claimedPremiumLevels,
      }));

      if (reward.kind === 'tokens' && reward.amount) {
        handleAwardTokens(
          reward.amount,
          `Сезон 1 · Уровень ${level}`,
          reward.label,
          'silent'
        );
      } else if (reward.kind === 'oretmiki' && reward.amount) {
        awardOretmiki(
          reward.amount,
          `Сезон 1 · Уровень ${level}`,
          reward.label
        );
      } else if (reward.kind === 'social_credit' && reward.amount) {
        const gain = reward.amount;
        setSocialCredit((prev) => ({
          ...prev,
          score: clampSocialCreditScore(prev.score + gain),
        }));
      } else if (reward.kind === 'luck' && reward.amount) {
        const luckGain = reward.amount;
        setLootInventory((prev) => ({
          ...prev,
          luckPercent: clampLuck(prev.luckPercent + luckGain),
        }));
      } else if (reward.kind === 'chest' && reward.chestTier) {
        const cTier = reward.chestTier;
        setLootInventory((prev) => ({
          ...prev,
          chests: {
            ...prev.chests,
            [cTier]: (prev.chests[cTier] ?? 0) + 1,
          },
        }));
      } else if (reward.kind === 'jar' && reward.jarTier) {
        const jTier = reward.jarTier;
        setLootInventory((prev) => ({
          ...prev,
          jars: {
            ...prev.jars,
            [jTier]: (prev.jars[jTier] ?? 0) + 1,
          },
        }));
      } else if (reward.kind === 'frame' && reward.frameId) {
        const fId = reward.frameId;
        setWinterEventState((prev) => ({
          ...prev,
          unlockedFrames: Array.from(new Set([...prev.unlockedFrames, fId])),
          activeFrameId: fId,
        }));
        setTokenEconomy((prev) => ({
          ...prev,
          ownedItemIds: Array.from(new Set([...prev.ownedItemIds, `frame:${fId}`])),
        }));
      } else if (reward.kind === 'title' && reward.titleValue) {
        const tVal = reward.titleValue;
        setFortuneWheelState((prev) => ({
          ...prev,
          unlockedTitles: Array.from(new Set([...prev.unlockedTitles, tVal])),
          activeTitle: tVal,
        }));
      } else if (reward.kind === 'animated_bg' && reward.animatedBgId) {
        const bgId = reward.animatedBgId;
        setTokenEconomy((prev) => ({
          ...prev,
          ownedItemIds: Array.from(
            new Set([...prev.ownedItemIds, `animatedbg:${bgId}`])
          ),
        }));
        setSettings((prev) => ({
          ...prev,
          animatedBgId: bgId,
          animatedBgScope: prev.animatedBgScope === 'off' ? 'system' : prev.animatedBgScope,
        }));
      } else if (reward.kind === 'finale_bundle') {
        const finaleFrame = reward.frameId ?? 'season1-champion';
        const finaleBg = reward.animatedBgId ?? 'season1-neon-grid';
        const finaleTitle = reward.titleValue ?? 'Чемпион Сезона 1';
        if (reward.amount && reward.amount > 0) {
          handleAwardTokens(
            reward.amount,
            `Сезон 1 · Финал (Ур. 30)`,
            reward.label,
            'silent'
          );
        }
        setWinterEventState((prev) => ({
          ...prev,
          unlockedFrames: Array.from(new Set([...prev.unlockedFrames, finaleFrame])),
          activeFrameId: finaleFrame,
        }));
        setFortuneWheelState((prev) => ({
          ...prev,
          unlockedTitles: Array.from(new Set([...prev.unlockedTitles, finaleTitle])),
          activeTitle: finaleTitle,
        }));
        setTokenEconomy((prev) => ({
          ...prev,
          ownedItemIds: Array.from(
            new Set([
              ...prev.ownedItemIds,
              `frame:${finaleFrame}`,
              `animatedbg:${finaleBg}`,
            ])
          ),
        }));
        setSettings((prev) => ({
          ...prev,
          animatedBgId: finaleBg,
          animatedBgScope: 'system',
        }));
      }

      playFeedback(settings.hapticsAndSound, 'done');
      if (level >= 15 || track === 'premium' || reward.kind === 'finale_bundle') {
        playLegendaryRewardSfx(settings.soundEffectsEnabled);
      } else {
        playNormalRewardSfx(settings.soundEffectsEnabled);
      }
      showSocialCreditToast(
        `Сезон 1 (Ур. ${level}): получено «${reward.label}»`,
        'success'
      );
    },
    [
      awardOretmiki,
      effectiveSubscriptionTier,
      handleAwardTokens,
      settings.hapticsAndSound,
      settings.soundEffectsEnabled,
      showSocialCreditToast,
    ]
  );

  const handleEquipAvatarFrame = useCallback(
    (frameId: AvatarFrameId | null) => {
      playFeedback(settings.hapticsAndSound);
      setWinterEventState((prev) => ({
        ...prev,
        activeFrameId: frameId,
      }));
    },
    [settings.hapticsAndSound]
  );

  const handleEquipProfileTheme = useCallback(
    (themeId: string | null) => {
      playFeedback(settings.hapticsAndSound);
      setExtendedProfile((prev) => ({
        ...prev,
        activeProfileThemeId: themeId,
      }));
    },
    [settings.hapticsAndSound]
  );

  const handleEquipOrnament = useCallback(
    (ornamentId: string | null) => {
      playFeedback(settings.hapticsAndSound);
      setExtendedProfile((prev) => ({
        ...prev,
        activeOrnamentId: ornamentId,
      }));
    },
    [settings.hapticsAndSound]
  );

  const handleEquipNicknameColor = useCallback(
    (colorId: string | null) => {
      playFeedback(settings.hapticsAndSound);
      setExtendedProfile((prev) => ({
        ...prev,
        nicknameColorId: colorId,
      }));
    },
    [settings.hapticsAndSound]
  );

  const applyChestDropSideEffects = useCallback(
    (drop: ChestDropSummary, deferScToReveal = true) => {
      if (drop.oretmiki && drop.oretmiki > 0) {
        const gainedOretmiki = drop.oretmiki;
        setTokenEconomy((prev) => ({
          ...prev,
          oretmiki: Math.min(ORETMIK_MAX, (prev.oretmiki ?? 0) + gainedOretmiki),
        }));
      }

      if (drop.ornamentId) {
        const ornId = drop.ornamentId;
        setTokenEconomy((prev) => ({
          ...prev,
          ownedItemIds: Array.from(
            new Set([...prev.ownedItemIds, `ornament:${ornId}`])
          ),
        }));
        setExtendedProfile((prev) => ({
          ...prev,
          activeOrnamentId: prev.activeOrnamentId ?? ornId,
        }));
      }

      if (drop.socialCredit > 0) {
        const prevScore = socialCreditRef.current.score;
        const nextScore = clampSocialCreditScore(prevScore + drop.socialCredit);
        const nextScState = { ...socialCreditRef.current, score: nextScore };
        socialCreditRef.current = nextScState;
        if (deferScToReveal) {
          // Suppress immediate SC sound/banner on purchase; reveal handler triggers it on Chest reveal
          prevScTrackerRef.current = { profileId, score: nextScore };
          pendingChestScRevealRef.current = { prevScore, currScore: nextScore };
        }
        setSocialCredit(nextScState);
      }

      if (drop.title) {
        const droppedTitle = drop.title;
        setFortuneWheelState((prev) => ({
          ...prev,
          unlockedTitles: Array.from(
            new Set([...prev.unlockedTitles, droppedTitle])
          ),
          activeTitle: prev.activeTitle ?? droppedTitle,
        }));
      }

      setWinterEventState((prev) => {
        const dropFrameId =
          drop.frameId && AVATAR_FRAMES.some((f) => f.id === drop.frameId)
            ? (drop.frameId as AvatarFrameId)
            : null;
        return {
          ...prev,
          anthropics: prev.anthropics + drop.anthropics,
          unlockedFrames: dropFrameId
            ? Array.from(new Set([...prev.unlockedFrames, dropFrameId]))
            : prev.unlockedFrames,
          activeFrameId: prev.activeFrameId ?? dropFrameId ?? null,
          crownUnlocked: prev.crownUnlocked || Boolean(drop.crownUnlocked),
        };
      });

      if (drop.luckDelta) {
        const delta = drop.luckDelta;
        setLootInventory((prev) => ({
          ...prev,
          luckPercent: clampLuck(prev.luckPercent + delta),
        }));
      }

      if (drop.profileThemeId || drop.crownUnlocked) {
        setExtendedProfile((prev) => ({
          ...prev,
          activeProfileThemeId:
            prev.activeProfileThemeId ?? drop.profileThemeId ?? null,
          crownEquipped: drop.crownUnlocked ? true : prev.crownEquipped,
        }));
      }
      incrementSeason1Quest('open_loot_1', 1);
      incrementSeason1Quest('open_loot_5', 1);
      grantSeason1Xp(18);
    },
    [grantSeason1Xp, incrementSeason1Quest, profileId]
  );

  const handleChestModalReveal = useCallback(
    (revealedDrop: ChestDropSummary) => {
      const pendingSc = pendingChestScRevealRef.current;
      pendingChestScRevealRef.current = null;
      if (pendingSc && pendingSc.currScore > pendingSc.prevScore) {
        processSocialCreditTransition(
          pendingSc.prevScore,
          pendingSc.currScore,
          `${revealedDrop.chestName}: +${revealedDrop.socialCredit} Социального Кредита`,
          'success'
        );
      }
    },
    [processSocialCreditTransition]
  );

  const applyJarDropEffects = useCallback(
    (drop: JarDropSummary) => {
      const now = Date.now();
      const dropOretmiki = drop.oretmiki ?? 0;
      setTokenEconomy((prev) => {
        const nextBalance = prev.balance + drop.tokens;
        const nextOretmiki = Math.min(
          ORETMIK_MAX,
          (prev.oretmiki ?? 0) + dropOretmiki
        );
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const newTxs: TokenTransactionRecord[] = [];
        if (drop.tokens > 0 || dropOretmiki > 0) {
          newTxs.push({
            id: createId(),
            receiptNumber: createReceiptNumber(now),
            type: 'gift',
            title: `Лут: ${drop.jarName}`,
            subtitle: 'Награда из стеклянной банки ORETM AI',
            deltaTokens: drop.tokens,
            balanceAfter: nextBalance,
            deltaOretmiki: dropOretmiki > 0 ? dropOretmiki : undefined,
            oretmikiAfter: dropOretmiki > 0 ? nextOretmiki : undefined,
            createdAt: now,
            amountLabel:
              dropOretmiki > 0
                ? `+${drop.tokens} ж. +${dropOretmiki} Ор.`
                : `+${drop.tokens} ж.`,
            planName,
          });
        }
        const unlockedItems = [...prev.ownedItemIds];
        if (drop.profileThemeId) unlockedItems.push(`theme:${drop.profileThemeId}`);
        if (drop.crownUnlocked) unlockedItems.push('ornament:crown');
        return {
          ...prev,
          balance: nextBalance,
          oretmiki: nextOretmiki,
          ownedItemIds: Array.from(new Set(unlockedItems)),
          transactions: [...newTxs, ...(prev.transactions ?? [])].slice(0, 120),
        };
      });

      if (drop.socialCredit > 0) {
        // Strict Jar Audio Channel Separation: advance prevScTrackerRef so Glass Jars
        // NEVER trigger Social Credit audio or SC milestone banners — strictly glass sounds only.
        const nextScore = clampSocialCreditScore(
          socialCreditRef.current.score + drop.socialCredit
        );
        const nextScState = { ...socialCreditRef.current, score: nextScore };
        socialCreditRef.current = nextScState;
        prevScTrackerRef.current = { profileId, score: nextScore };
        setSocialCredit(nextScState);
      }

      if (drop.title) {
        const droppedTitle = drop.title;
        setFortuneWheelState((prev) => ({
          ...prev,
          unlockedTitles: Array.from(
            new Set([...prev.unlockedTitles, droppedTitle])
          ),
          activeTitle: prev.activeTitle ?? droppedTitle,
        }));
      }

      setWinterEventState((prev) => {
        const dropFrameId =
          drop.frameId && AVATAR_FRAMES.some((f) => f.id === drop.frameId)
            ? (drop.frameId as AvatarFrameId)
            : null;
        return {
          ...prev,
          anthropics: prev.anthropics + drop.anthropics,
          unlockedFrames: dropFrameId
            ? Array.from(new Set([...prev.unlockedFrames, dropFrameId]))
            : prev.unlockedFrames,
          activeFrameId: prev.activeFrameId ?? dropFrameId ?? null,
          crownUnlocked: prev.crownUnlocked || Boolean(drop.crownUnlocked),
        };
      });

      if (drop.luckDelta) {
        const delta = drop.luckDelta;
        setLootInventory((prev) => ({
          ...prev,
          luckPercent: clampLuck(prev.luckPercent + delta),
        }));
      }

      if (drop.profileThemeId || drop.crownUnlocked) {
        setExtendedProfile((prev) => ({
          ...prev,
          activeProfileThemeId:
            prev.activeProfileThemeId ?? drop.profileThemeId ?? null,
          crownEquipped: drop.crownUnlocked ? true : prev.crownEquipped,
        }));
      }
      incrementSeason1Quest('open_loot_1', 1);
      incrementSeason1Quest('open_loot_5', 1);
      grantSeason1Xp(15);
    },
    [grantSeason1Xp, incrementSeason1Quest, profileId]
  );

  const handleBuyChestWithTokens = useCallback(
    (tier: ChestTierId, quantity = 1) => {
      const qty = Math.max(1, Math.min(25, Math.trunc(quantity)));
      const chest = STORE_CHEST_OFFERS.find((c) => c.tier === tier);
      if (!chest) return;
      const totalCost = chest.tokenPrice * qty;

      if (tokenEconomyRef.current.balance < totalCost) {
        playFeedback(settings.hapticsAndSound, 'tap');
        setQuotaModalKind({
          type: 'tokens',
          required: totalCost,
          balance: tokenEconomyRef.current.balance,
          actionLabel: qty > 1 ? `${chest.name} x${qty}` : chest.name,
        });
        return;
      }

      const drop = rollChestLoot(
        tier,
        winterEventRef.current.unlockedFrames,
        fortuneWheelRef.current.unlockedTitles,
        lootInventoryRef.current.luckPercent
      );
      const now = Date.now();

      setTokenEconomy((prev) => {
        if (prev.balance < totalCost) return prev;
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const balanceAfterBuy = prev.balance - totalCost;
        const buyTx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'chest',
          title: qty > 1 ? `${chest.name} x${qty}` : chest.name,
          subtitle: 'Покупка сундука в магазине ORETM AI',
          deltaTokens: -totalCost,
          balanceAfter: balanceAfterBuy,
          createdAt: now,
          amountLabel: `${totalCost} ж.`,
          planName,
        };
        const nextBalance = balanceAfterBuy + drop.tokens;
        const newTxs: TokenTransactionRecord[] = [];
        if (drop.tokens > 0) {
          newTxs.push({
            id: createId(),
            receiptNumber: createReceiptNumber(now + 1),
            type: 'gift',
            title: `Лут: ${chest.name}`,
            subtitle: 'Награда из открытого сундука',
            deltaTokens: drop.tokens,
            balanceAfter: nextBalance,
            createdAt: now + 1,
            amountLabel: `+${drop.tokens} ж.`,
            planName,
          });
        }
        newTxs.push(buyTx);

        const unlockedItems = [...prev.ownedItemIds];
        if (drop.profileThemeId) {
          unlockedItems.push(`theme:${drop.profileThemeId}`);
        }
        if (drop.ornamentId) {
          unlockedItems.push(`ornament:${drop.ornamentId}`);
        }
        if (drop.crownUnlocked) {
          unlockedItems.push('ornament:crown');
        }

        return {
          ...prev,
          balance: nextBalance,
          ownedItemIds: Array.from(new Set(unlockedItems)),
          transactions: [...newTxs, ...(prev.transactions ?? [])].slice(0, 120),
        };
      });

      if (qty > 1) {
        setLootInventory((prev) => ({
          ...prev,
          chests: {
            ...prev.chests,
            [tier]: (prev.chests[tier] ?? 0) + (qty - 1),
          },
        }));
      }

      applyChestDropSideEffects(drop);
      setActiveChestBatchTier(tier);
      setStoreChestDrop(drop);
    },
    [applyChestDropSideEffects, settings.hapticsAndSound]
  );

  const handleOpenStoredChest = useCallback(
    (tier: ChestTierId) => {
      const count = lootInventoryRef.current.chests[tier] ?? 0;
      if (count <= 0) return;

      const drop = rollChestLoot(
        tier,
        winterEventRef.current.unlockedFrames,
        fortuneWheelRef.current.unlockedTitles,
        lootInventoryRef.current.luckPercent
      );
      const now = Date.now();

      setLootInventory((prev) => ({
        ...prev,
        chests: {
          ...prev.chests,
          [tier]: Math.max(0, (prev.chests[tier] ?? 0) - 1),
        },
      }));

      setTokenEconomy((prev) => {
        const nextBalance = prev.balance + drop.tokens;
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const newTxs: TokenTransactionRecord[] = [];
        if (drop.tokens > 0) {
          newTxs.push({
            id: createId(),
            receiptNumber: createReceiptNumber(now),
            type: 'gift',
            title: `Лут: ${drop.chestName}`,
            subtitle: 'Открыто из инвентаря ORETM AI',
            deltaTokens: drop.tokens,
            balanceAfter: nextBalance,
            createdAt: now,
            amountLabel: `+${drop.tokens} ж.`,
            planName,
          });
        }
        const unlockedItems = [...prev.ownedItemIds];
        if (drop.profileThemeId) unlockedItems.push(`theme:${drop.profileThemeId}`);
        if (drop.ornamentId) unlockedItems.push(`ornament:${drop.ornamentId}`);
        if (drop.crownUnlocked) unlockedItems.push('ornament:crown');
        return {
          ...prev,
          balance: nextBalance,
          ownedItemIds: Array.from(new Set(unlockedItems)),
          transactions: [...newTxs, ...(prev.transactions ?? [])].slice(0, 120),
        };
      });

      applyChestDropSideEffects(drop);
      setActiveChestBatchTier(tier);
      setStoreChestDrop(drop);
    },
    [applyChestDropSideEffects]
  );

  const handleBuyJarWithTokens = useCallback(
    (tier: JarTierId, quantity = 1) => {
      const qty = Math.max(1, Math.min(25, Math.trunc(quantity)));
      const spec = getGlassJarSpec(tier);
      const totalCost = spec.tokenPrice * qty;

      if (tokenEconomyRef.current.balance < totalCost) {
        playFeedback(settings.hapticsAndSound, 'tap');
        setQuotaModalKind({
          type: 'tokens',
          required: totalCost,
          balance: tokenEconomyRef.current.balance,
          actionLabel: qty > 1 ? `${spec.name} x${qty}` : spec.name,
        });
        return;
      }

      const drop = rollJarLoot(
        tier,
        winterEventRef.current.unlockedFrames,
        fortuneWheelRef.current.unlockedTitles,
        lootInventoryRef.current.luckPercent
      );
      const now = Date.now();
      const nextStoredCount =
        (lootInventoryRef.current.jars[tier] ?? 0) + (qty - 1);

      setTokenEconomy((prev) => {
        if (prev.balance < totalCost) return prev;
        const nextBalance = prev.balance - totalCost;
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const buyTx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'chest',
          title: qty > 1 ? `${spec.name} x${qty}` : spec.name,
          subtitle: 'Покупка стеклянной банки в магазине ORETM AI',
          deltaTokens: -totalCost,
          balanceAfter: nextBalance,
          createdAt: now,
          amountLabel: `${totalCost} ж.`,
          planName,
        };
        return {
          ...prev,
          balance: nextBalance,
          transactions: [buyTx, ...(prev.transactions ?? [])].slice(0, 120),
        };
      });

      if (qty > 1) {
        setLootInventory((prev) => ({
          ...prev,
          jars: {
            ...prev.jars,
            [tier]: (prev.jars[tier] ?? 0) + (qty - 1),
          },
        }));
      }

      applyJarDropEffects(drop);
      playFeedback(settings.hapticsAndSound, 'purchase');
      setActiveJarSession({
        tier,
        drop,
        remainingInInventory: nextStoredCount,
      });
    },
    [applyJarDropEffects, settings.hapticsAndSound]
  );

  const handleOpenStoredJar = useCallback(
    (tier: JarTierId) => {
      const count = lootInventoryRef.current.jars[tier] ?? 0;
      if (count <= 0) return;

      const drop = rollJarLoot(
        tier,
        winterEventRef.current.unlockedFrames,
        fortuneWheelRef.current.unlockedTitles,
        lootInventoryRef.current.luckPercent
      );
      const remainingAfter = Math.max(0, count - 1);

      setLootInventory((prev) => ({
        ...prev,
        jars: {
          ...prev.jars,
          [tier]: Math.max(0, (prev.jars[tier] ?? 0) - 1),
        },
      }));

      applyJarDropEffects(drop);
      setActiveJarSession({
        tier,
        drop,
        remainingInInventory: remainingAfter,
      });
    },
    [applyJarDropEffects]
  );

  const handleBuyLuckBoosterWithTokens = useCallback(
    (boosterId: string) => {
      const booster = LUCK_BOOSTERS.find((b) => b.id === boosterId);
      if (!booster) return;

      if (tokenEconomyRef.current.balance < booster.tokenPrice) {
        playFeedback(settings.hapticsAndSound, 'tap');
        setQuotaModalKind({
          type: 'tokens',
          required: booster.tokenPrice,
          balance: tokenEconomyRef.current.balance,
          actionLabel: booster.name,
        });
        return;
      }

      const now = Date.now();
      const nextLuck = clampLuck(
        lootInventoryRef.current.luckPercent + booster.luckGain
      );
      setTokenEconomy((prev) => {
        if (prev.balance < booster.tokenPrice) return prev;
        const nextBalance = prev.balance - booster.tokenPrice;
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const tx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'store_item',
          title: booster.name,
          subtitle: 'Бустер Удачи в магазине ORETM AI',
          deltaTokens: -booster.tokenPrice,
          balanceAfter: nextBalance,
          createdAt: now,
          amountLabel: `${booster.tokenPrice} ж.`,
          planName,
        };
        return {
          ...prev,
          balance: nextBalance,
          transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
        };
      });

      setLootInventory((prev) => ({
        ...prev,
        luckPercent: clampLuck(prev.luckPercent + booster.luckGain),
      }));

      playFeedback(settings.hapticsAndSound, 'luck-up');
      showSocialCreditToast(
        `Удача +${booster.luckGain}%! Текущий уровень: ${formatLuck(nextLuck)}`,
        'success'
      );
    },
    [settings.hapticsAndSound, showSocialCreditToast]
  );

  const handleExchangeSocialCreditForLuck = useCallback(
    (optionId: string) => {
      const opt = SOCIAL_CREDIT_LUCK_EXCHANGE.find((o) => o.id === optionId);
      if (!opt) return;
      if (socialCreditRef.current.score < opt.socialCreditCost) {
        playFeedback(settings.hapticsAndSound, 'tap');
        showSocialCreditToast(
          `Нужно минимум ${opt.socialCreditCost} Соц. Кредита для обмена`,
          'warning'
        );
        return;
      }

      const nextLuck = clampLuck(
        lootInventoryRef.current.luckPercent + opt.luckGain
      );
      setSocialCredit((prev) => ({
        ...prev,
        score: clampSocialCreditScore(prev.score - opt.socialCreditCost),
      }));
      setLootInventory((prev) => ({
        ...prev,
        luckPercent: clampLuck(prev.luckPercent + opt.luckGain),
      }));

      playFeedback(settings.hapticsAndSound, 'luck-up');
      showSocialCreditToast(
        `Обмен: +${opt.luckGain}% Удачи (теперь ${formatLuck(nextLuck)})`,
        'success'
      );
    },
    [settings.hapticsAndSound, showSocialCreditToast]
  );

  const handleClaimSocialCreditMilestone = useCallback(
    (milestone: SocialCreditTrackMilestone) => {
      if (socialCreditRef.current.score < milestone.threshold) {
        playFeedback(settings.hapticsAndSound, 'tap');
        return;
      }
      if (socialCreditTrackRef.current.claimedThresholds.includes(milestone.threshold)) {
        return;
      }

      const now = Date.now();
      setSocialCreditTrackState((prev) => ({
        claimedThresholds: Array.from(
          new Set([...prev.claimedThresholds, milestone.threshold])
        ),
      }));

      const gainTokens = milestone.tokens ?? 0;
      const gainOretmiki = milestone.oretmiki ?? 0;
      if (gainTokens > 0 || gainOretmiki > 0 || milestone.frameId) {
        setTokenEconomy((prev) => {
          const nextBalance = prev.balance + gainTokens;
          const nextOretmiki = Math.min(
            ORETMIK_MAX,
            (prev.oretmiki ?? 0) + gainOretmiki
          );
          const planName = getPlanMeta(prev.subscriptionTier).name;
          const txs: TokenTransactionRecord[] = [];
          if (gainTokens > 0 || gainOretmiki > 0) {
            txs.push({
              id: createId(),
              receiptNumber: createReceiptNumber(now),
              type: 'gift',
              title: `Дорожка Соц. Кредита (${milestone.label})`,
              subtitle: milestone.rewardTitle,
              deltaTokens: gainTokens,
              balanceAfter: nextBalance,
              deltaOretmiki: gainOretmiki > 0 ? gainOretmiki : undefined,
              oretmikiAfter: gainOretmiki > 0 ? nextOretmiki : undefined,
              createdAt: now,
              amountLabel:
                gainOretmiki > 0
                  ? `+${gainTokens} ж. +${gainOretmiki} Ор.`
                  : `+${gainTokens} ж.`,
              planName,
            });
          }
          const ownedIds = milestone.frameId
            ? Array.from(new Set([...prev.ownedItemIds, `frame:${milestone.frameId}`]))
            : prev.ownedItemIds;
          return {
            ...prev,
            balance: nextBalance,
            oretmiki: nextOretmiki,
            ownedItemIds: ownedIds,
            transactions: [...txs, ...(prev.transactions ?? [])].slice(0, 120),
          };
        });
      }

      if (milestone.chestTier || milestone.jarTier || milestone.luckDelta) {
        setLootInventory((prev) => {
          const nextChests = { ...prev.chests };
          if (milestone.chestTier) {
            nextChests[milestone.chestTier] =
              (nextChests[milestone.chestTier] ?? 0) + (milestone.chestCount ?? 1);
          }
          const nextJars = { ...prev.jars };
          if (milestone.jarTier) {
            nextJars[milestone.jarTier] = (nextJars[milestone.jarTier] ?? 0) + 1;
          }
          return {
            ...prev,
            chests: nextChests,
            jars: nextJars,
            luckPercent: clampLuck(prev.luckPercent + (milestone.luckDelta ?? 0)),
          };
        });
      }

      if (milestone.titleValue) {
        const nextTitle = milestone.titleValue;
        setFortuneWheelState((prev) => ({
          ...prev,
          unlockedTitles: Array.from(new Set([...prev.unlockedTitles, nextTitle])),
          activeTitle: prev.activeTitle ?? nextTitle,
        }));
      }

      if (milestone.frameId) {
        const fid = milestone.frameId;
        setWinterEventState((prev) => ({
          ...prev,
          unlockedFrames: Array.from(new Set([...prev.unlockedFrames, fid])),
          activeFrameId: prev.activeFrameId ?? fid,
        }));
      }

      playFeedback(settings.hapticsAndSound, 'chest-reveal');
      playLegendaryRewardSfx(settings.soundEffectsEnabled);
      showSocialCreditToast(
        `Награда за ${milestone.label} Соц. Кредита: ${milestone.rewardTitle}`,
        'success'
      );
    },
    [settings.hapticsAndSound, settings.soundEffectsEnabled, showSocialCreditToast]
  );

  const handleFinalBossFreibergReward = useCallback(() => {
    const alreadyGranted =
      fortuneWheelRef.current.unlockedTitles.includes('THISISNOTTHEENDYET') &&
      tokenEconomyRef.current.ownedItemIds.includes('ornament:pixel-8bit-crown');
    if (alreadyGranted) {
      return;
    }

    const now = Date.now();
    setLootInventory((prev) => ({
      ...prev,
      chests: {
        ...prev.chests,
        silver: (prev.chests.silver ?? 0) + 1,
        german: (prev.chests.german ?? 0) + 1,
        legendary: (prev.chests.legendary ?? 0) + 1,
      },
      jars: {
        ...prev.jars,
        titanium: (prev.jars.titanium ?? 0) + 1,
      },
    }));

    setWinterEventState((prev) => ({
      ...prev,
      unlockedFrames: Array.from(
        new Set([...prev.unlockedFrames, 'pixel-8bit-freiberg' as AvatarFrameId])
      ),
    }));

    setTokenEconomy((prev) => {
      const planName = getPlanMeta(prev.subscriptionTier).name;
      const tx: TokenTransactionRecord = {
        id: createId(),
        receiptNumber: createReceiptNumber(now),
        type: 'gift',
        title: 'ORETM: Freiberg Quest — Победа над ОРЕТМ',
        subtitle: '3 сундука, Титановая банка, 8-Bit рамка, 8-Bit корона и титул THISISNOTTHEENDYET',
        deltaTokens: 0,
        balanceAfter: prev.balance,
        createdAt: now,
        amountLabel: 'Секрет 8-Bit',
        planName,
      };
      return {
        ...prev,
        ownedItemIds: Array.from(
          new Set([
            ...prev.ownedItemIds,
            'frame:pixel-8bit-freiberg',
            'ornament:pixel-8bit-crown',
          ])
        ),
        transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
      };
    });

    setFortuneWheelState((prev) => ({
      ...prev,
      unlockedTitles: Array.from(
        new Set([...prev.unlockedTitles, 'THISISNOTTHEENDYET'])
      ),
    }));

    playFeedback(settings.hapticsAndSound, 'chest-reveal');
    playLegendaryRewardSfx(settings.soundEffectsEnabled);
    showSocialCreditToast(
      'Победа над ОРЕТМ! Получены 3 Сундука, Титановая Банка, 8-Bit сет и титул THISISNOTTHEENDYET!',
      'success'
    );
  }, [settings.hapticsAndSound, settings.soundEffectsEnabled, showSocialCreditToast]);

  const handleDenisExeReward = useCallback(() => {
    const alreadyGranted =
      fortuneWheelRef.current.unlockedTitles.includes('GEOGRAPHY_SURVIVOR') &&
      winterEventRef.current.unlockedFrames.includes('pixel-denis-exe');
    if (alreadyGranted) {
      return;
    }

    const now = Date.now();
    setLootInventory((prev) => ({
      ...prev,
      chests: {
        ...prev.chests,
        silver: (prev.chests.silver ?? 0) + 1,
      },
    }));

    setWinterEventState((prev) => ({
      ...prev,
      unlockedFrames: Array.from(
        new Set([...prev.unlockedFrames, 'pixel-denis-exe' as AvatarFrameId])
      ),
    }));

    setTokenEconomy((prev) => {
      const planName = getPlanMeta(prev.subscriptionTier).name;
      const tx: TokenTransactionRecord = {
        id: createId(),
        receiptNumber: createReceiptNumber(now),
        type: 'gift',
        title: 'ORETM: Freiberg Quest — Победа над Денис.EXE',
        subtitle: 'Титул GEOGRAPHY_SURVIVOR, хоррор-рамка «Денис.EXE 8-Bit» и 1 Редкий сундук',
        deltaTokens: 0,
        balanceAfter: prev.balance,
        createdAt: now,
        amountLabel: 'Секрет EXE',
        planName,
      };
      return {
        ...prev,
        ownedItemIds: Array.from(
          new Set([...prev.ownedItemIds, 'frame:pixel-denis-exe'])
        ),
        transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
      };
    });

    setFortuneWheelState((prev) => ({
      ...prev,
      unlockedTitles: Array.from(
        new Set([...prev.unlockedTitles, 'GEOGRAPHY_SURVIVOR'])
      ),
    }));

    playFeedback(settings.hapticsAndSound, 'chest-reveal');
    playLegendaryRewardSfx(settings.soundEffectsEnabled);
    showSocialCreditToast(
      'Выжил против Денис.EXE! Получен титул GEOGRAPHY_SURVIVOR, хоррор-рамка «Денис.EXE 8-Bit» и Редкий сундук!',
      'success'
    );
  }, [settings.hapticsAndSound, settings.soundEffectsEnabled, showSocialCreditToast]);

  const handleTriggerBrokenSystem = useCallback(() => {
    if (isBrokenSystemOpen) return;
    setIsBrokenSystemOpen(true);
  }, [isBrokenSystemOpen]);

  const handleCompleteBrokenSystem = useCallback(() => {
    setIsBrokenSystemOpen(false);
    setIsUiShattered(false);

    const alreadyUnlocked =
      fortuneWheelRef.current.unlockedTitles.includes('SYSTEM_BREAKER');

    if (!alreadyUnlocked) {
      setFortuneWheelState((prev) => ({
        ...prev,
        unlockedTitles: Array.from(
          new Set([...prev.unlockedTitles, 'SYSTEM_BREAKER'])
        ),
        activeTitle: 'SYSTEM_BREAKER',
      }));
      playFeedback(settings.hapticsAndSound, 'done');
      showSocialCreditToast(
        'Система восстановлена! Открыт и надет секретный титул «SYSTEM_BREAKER»!',
        'success'
      );
    } else {
      playFeedback(settings.hapticsAndSound, 'done');
      showSocialCreditToast('Система успешно восстановлена!', 'success');
    }
  }, [settings.hapticsAndSound, showSocialCreditToast]);

  const handleClaimFreeLuckMinusPromo = useCallback(() => {
    const curr = lootInventoryRef.current;
    const now = Date.now();
    if (curr.promoFreeLuckMinusClaimed || now > curr.promoFreeLuckMinusDeadline) {
      return;
    }

    const nextLuck = clampLuck(
      curr.luckPercent + STORE_PROMO_FREE_CHEST_LUCK_MINUS.luckDelta
    );
    const drop = rollChestLoot(
      'bronze',
      winterEventRef.current.unlockedFrames,
      fortuneWheelRef.current.unlockedTitles,
      nextLuck
    );

    setLootInventory((prev) => ({
      ...prev,
      promoFreeLuckMinusClaimed: true,
      luckPercent: clampLuck(
        prev.luckPercent + STORE_PROMO_FREE_CHEST_LUCK_MINUS.luckDelta
      ),
    }));

    setTokenEconomy((prev) => {
      const nextBalance = prev.balance + drop.tokens;
      const planName = getPlanMeta(prev.subscriptionTier).name;
      const tx: TokenTransactionRecord = {
        id: createId(),
        receiptNumber: createReceiptNumber(now),
        type: 'promo',
        title: `${STORE_PROMO_FREE_CHEST_LUCK_MINUS.title}: ${drop.chestName}`,
        subtitle: 'Бесплатная акция (-1% Удачи)',
        deltaTokens: drop.tokens,
        balanceAfter: nextBalance,
        createdAt: now,
        amountLabel: drop.tokens > 0 ? `+${drop.tokens} ж.` : 'Акция 0 €',
        planName,
      };
      const unlockedItems = [...prev.ownedItemIds];
      if (drop.profileThemeId) unlockedItems.push(`theme:${drop.profileThemeId}`);
      if (drop.ornamentId) unlockedItems.push(`ornament:${drop.ornamentId}`);
      if (drop.crownUnlocked) unlockedItems.push('ornament:crown');
      return {
        ...prev,
        balance: nextBalance,
        ownedItemIds: Array.from(new Set(unlockedItems)),
        transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
      };
    });

    applyChestDropSideEffects(drop);
    setActiveChestBatchTier('bronze');
    setStoreChestDrop(drop);
    playFeedback(settings.hapticsAndSound, 'luck-down');
    showSocialCreditToast(
      `Халявный сундук получен! Удача изменилась на -1% (${formatLuck(nextLuck)})`,
      'warning'
    );
  }, [applyChestDropSideEffects, settings.hapticsAndSound, showSocialCreditToast]);

  const handleBuyBananaPromoWithTokens = useCallback(() => {
    const now = Date.now();
    if (now > lootInventoryRef.current.promoBananaDeadline) return;
    const price = STORE_PROMO_BANANA_CHEST.tokenPrice;
    if (tokenEconomyRef.current.balance < price) {
      playFeedback(settings.hapticsAndSound, 'tap');
      setQuotaModalKind({
        type: 'tokens',
        required: price,
        balance: tokenEconomyRef.current.balance,
        actionLabel: STORE_PROMO_BANANA_CHEST.title,
      });
      return;
    }

    const drop = rollChestLoot(
      'banana',
      winterEventRef.current.unlockedFrames,
      fortuneWheelRef.current.unlockedTitles,
      lootInventoryRef.current.luckPercent
    );

    setLootInventory((prev) => ({
      ...prev,
      promoBananaClaimedCount: prev.promoBananaClaimedCount + 1,
    }));

    setTokenEconomy((prev) => {
      if (prev.balance < price) return prev;
      const planName = getPlanMeta(prev.subscriptionTier).name;
      const afterBuy = prev.balance - price;
      const totalGain = STORE_PROMO_BANANA_CHEST.bonusTokens + drop.tokens;
      const nextBalance = afterBuy + totalGain;
      const buyTx: TokenTransactionRecord = {
        id: createId(),
        receiptNumber: createReceiptNumber(now),
        type: 'promo',
        title: STORE_PROMO_BANANA_CHEST.title,
        subtitle: 'Лимитированная акция дня в магазине ORETM AI',
        deltaTokens: -price,
        balanceAfter: afterBuy,
        createdAt: now,
        amountLabel: `${price} ж.`,
        planName,
      };
      const lootTx: TokenTransactionRecord = {
        id: createId(),
        receiptNumber: createReceiptNumber(now + 1),
        type: 'gift',
        title: 'Бонус + Лут Бананового Сундука',
        subtitle: `+${STORE_PROMO_BANANA_CHEST.bonusTokens} ж. акция и +${drop.tokens} ж. сундук`,
        deltaTokens: totalGain,
        balanceAfter: nextBalance,
        createdAt: now + 1,
        amountLabel: `+${totalGain} ж.`,
        planName,
      };
      const unlockedItems = [...prev.ownedItemIds];
      if (drop.profileThemeId) unlockedItems.push(`theme:${drop.profileThemeId}`);
      if (drop.ornamentId) unlockedItems.push(`ornament:${drop.ornamentId}`);
      if (drop.crownUnlocked) unlockedItems.push('ornament:crown');
      return {
        ...prev,
        balance: nextBalance,
        ownedItemIds: Array.from(new Set(unlockedItems)),
        transactions: [lootTx, buyTx, ...(prev.transactions ?? [])].slice(0, 120),
      };
    });

    applyChestDropSideEffects(drop);
    setActiveChestBatchTier('banana');
    setStoreChestDrop(drop);
    playFeedback(settings.hapticsAndSound, 'banana');
    showSocialCreditToast(
      `Банановый Сундук открыт! +${STORE_PROMO_BANANA_CHEST.bonusTokens} бонусных ж.`,
      'success'
    );
  }, [applyChestDropSideEffects, settings.hapticsAndSound, showSocialCreditToast]);

  const handleBuyStoreBundle = useCallback(
    (bundle: StoreBundleOfferMeta) => {
      if (tokenEconomyRef.current.balance < bundle.tokenPrice) {
        playFeedback(settings.hapticsAndSound, 'tap');
        setQuotaModalKind({
          type: 'tokens',
          required: bundle.tokenPrice,
          balance: tokenEconomyRef.current.balance,
          actionLabel: bundle.title,
        });
        return;
      }

      const now = Date.now();
      const bonusOr = bundle.grantOretmiki ?? 0;

      setTokenEconomy((prev) => {
        if (prev.balance < bundle.tokenPrice) return prev;
        const nextBalance = prev.balance - bundle.tokenPrice;
        const nextOretmiki = Math.min(
          ORETMIK_MAX,
          (prev.oretmiki ?? 0) + bonusOr
        );
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const tx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'promo',
          title: `Набор «${bundle.title}»`,
          subtitle: bundle.subtitle,
          deltaTokens: -bundle.tokenPrice,
          balanceAfter: nextBalance,
          deltaOretmiki: bonusOr > 0 ? bonusOr : undefined,
          oretmikiAfter: bonusOr > 0 ? nextOretmiki : undefined,
          createdAt: now,
          amountLabel: `${bundle.tokenPrice} ж.`,
          planName,
        };
        return {
          ...prev,
          balance: nextBalance,
          oretmiki: nextOretmiki,
          transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
        };
      });

      setLootInventory((prev) => {
        const nextChests = { ...prev.chests };
        for (const [tierKey, qty] of Object.entries(bundle.grantChests ?? {})) {
          const tier = tierKey as ChestTierId;
          if (qty && qty > 0) {
            nextChests[tier] = (nextChests[tier] ?? 0) + qty;
          }
        }
        const nextJars = { ...prev.jars };
        for (const [jarKey, qty] of Object.entries(bundle.grantJars ?? {})) {
          const tier = jarKey as JarTierId;
          if (qty && qty > 0) {
            nextJars[tier] = (nextJars[tier] ?? 0) + qty;
          }
        }
        return {
          ...prev,
          chests: nextChests,
          jars: nextJars,
          luckPercent:
            bundle.grantLuck && bundle.grantLuck !== 0
              ? clampLuck(prev.luckPercent + bundle.grantLuck)
              : prev.luckPercent,
        };
      });

      playFeedback(settings.hapticsAndSound, 'purchase');
      playNormalRewardSfx(settings.soundEffectsEnabled);
      showSocialCreditToast(
        `Набор «${bundle.title}» зачислен в Инвентарь и на баланс!`,
        'success'
      );
    },
    [settings.hapticsAndSound, settings.soundEffectsEnabled, showSocialCreditToast]
  );

  const handleBuyOrEquipStoreItem = useCallback(
    (payload: StorePurchaseItemPayload) => {
      const ownedIds = tokenEconomyRef.current.ownedItemIds;
      const isAlreadyOwned =
        ownedIds.includes(payload.itemId) ||
        (payload.kind === 'nickname-color' && payload.tokenPrice === 0) ||
        (payload.kind === 'frame' &&
          (isVipActive ||
            winterEventRef.current.unlockedFrames.includes(payload.frameId))) ||
        (payload.kind === 'title' &&
          fortuneWheelRef.current.unlockedTitles.includes(payload.titleValue)) ||
        (payload.kind === 'ornament' &&
          Boolean(payload.isCrown) &&
          (isVipActive ||
            winterEventRef.current.vipPassUnlocked ||
            winterEventRef.current.crownUnlocked));

      const applyEquipped = (toggleOffIfActive: boolean) => {
        if (payload.kind === 'profile-theme') {
          setExtendedProfile((prev) => ({
            ...prev,
            activeProfileThemeId:
              toggleOffIfActive && prev.activeProfileThemeId === payload.themeId
                ? null
                : payload.themeId,
          }));
        } else if (payload.kind === 'nickname-color') {
          setExtendedProfile((prev) => ({
            ...prev,
            nicknameColorId:
              toggleOffIfActive && prev.nicknameColorId === payload.colorId
                ? null
                : payload.colorId,
          }));
        } else if (payload.kind === 'chat-bg') {
          const isSame = settings.chatBackgroundId === payload.bgId;
          updateSettings({
            chatBackgroundId:
              toggleOffIfActive && isSame ? null : payload.bgId,
            specialChatTheme: null,
            autoCountryStyle: false,
          });
        } else if (payload.kind === 'animated-bg') {
          const isSame =
            settings.animatedBgId === payload.bgId &&
            settings.animatedBgScope !== 'off';
          updateSettings({
            animatedBgId: payload.bgId,
            animatedBgScope:
              toggleOffIfActive && isSame
                ? 'off'
                : settings.animatedBgScope === 'off'
                ? 'system'
                : settings.animatedBgScope,
          });
        } else if (payload.kind === 'bubble-style') {
          const isSame = settings.bubbleStyle === payload.styleId;
          updateSettings({
            bubbleStyle:
              toggleOffIfActive && isSame ? 'material-you' : payload.styleId,
          });
        } else if (payload.kind === 'ornament') {
          if (payload.isCrown) {
            if (toggleOffIfActive) {
              handleToggleCrown();
            } else {
              setWinterEventState((prev) => ({ ...prev, crownUnlocked: true }));
              setExtendedProfile((prev) => ({ ...prev, crownEquipped: true }));
            }
          } else {
            setExtendedProfile((prev) => ({
              ...prev,
              activeOrnamentId:
                toggleOffIfActive &&
                prev.activeOrnamentId === payload.ornamentId
                  ? null
                  : payload.ornamentId,
            }));
          }
        } else if (payload.kind === 'frame') {
          setWinterEventState((prev) => ({
            ...prev,
            unlockedFrames: Array.from(
              new Set([...prev.unlockedFrames, payload.frameId])
            ),
            activeFrameId:
              toggleOffIfActive && prev.activeFrameId === payload.frameId
                ? null
                : payload.frameId,
          }));
        } else if (payload.kind === 'title') {
          setFortuneWheelState((prev) => ({
            ...prev,
            unlockedTitles: Array.from(
              new Set([...prev.unlockedTitles, payload.titleValue])
            ),
            activeTitle:
              toggleOffIfActive && prev.activeTitle === payload.titleValue
                ? null
                : payload.titleValue,
          }));
        }
      };

      if (isAlreadyOwned) {
        playFeedback(settings.hapticsAndSound);
        applyEquipped(true);
        return;
      }

      const payWithOretmiki =
        payload.kind === 'animated-bg' &&
        payload.payWith === 'oretmiki' &&
        typeof payload.oretmikPrice === 'number' &&
        payload.oretmikPrice > 0;

      if (payWithOretmiki && payload.kind === 'animated-bg') {
        const orCost = payload.oretmikPrice ?? 2;
        const currentOretmiki = tokenEconomyRef.current?.oretmiki ?? 0;
        if (currentOretmiki < orCost) {
          playFeedback(settings.hapticsAndSound, 'tap');
          setQuotaModalKind({
            type: 'oretmiki',
            required: orCost,
            balance: currentOretmiki,
            actionLabel: payload.name,
          });
          return;
        }
        const now = Date.now();
        setTokenEconomy((prev) => {
          const prevOr = prev.oretmiki ?? 0;
          if (prevOr < orCost) return prev;
          const nextOr = prevOr - orCost;
          const planName = getPlanMeta(prev.subscriptionTier).name;
          const tx: TokenTransactionRecord = {
            id: createId(),
            receiptNumber: createReceiptNumber(now),
            type: 'store_item',
            title: payload.name,
            subtitle: 'Покупка живого фона за Оретмики',
            deltaTokens: 0,
            deltaOretmiki: -orCost,
            balanceAfter: prev.balance,
            oretmikiAfter: nextOr,
            createdAt: now,
            amountLabel: `${orCost} Ор.`,
            planName,
          };
          return {
            ...prev,
            oretmiki: nextOr,
            ownedItemIds: Array.from(
              new Set([...(prev.ownedItemIds ?? []), payload.itemId])
            ),
            transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
          };
        });
        applyEquipped(false);
        playFeedback(settings.hapticsAndSound, 'purchase');
        playNormalRewardSfx(settings.soundEffectsEnabled);
        showSocialCreditToast(`Куплено за Оретмики и включено: ${payload.name}`, 'success');
        return;
      }

      if ((tokenEconomyRef.current?.balance ?? 0) < payload.tokenPrice) {
        playFeedback(settings.hapticsAndSound, 'tap');
        setQuotaModalKind({
          type: 'tokens',
          required: payload.tokenPrice,
          balance: tokenEconomyRef.current?.balance ?? 0,
          actionLabel: payload.name,
        });
        return;
      }

      const now = Date.now();
      setTokenEconomy((prev) => {
        if ((prev.balance ?? 0) < payload.tokenPrice) return prev;
        const nextBalance = prev.balance - payload.tokenPrice;
        const planName = getPlanMeta(prev.subscriptionTier).name;
        const tx: TokenTransactionRecord = {
          id: createId(),
          receiptNumber: createReceiptNumber(now),
          type: 'store_item',
          title: payload.name,
          subtitle: 'Покупка стиля в магазине ORETM AI',
          deltaTokens: -payload.tokenPrice,
          balanceAfter: nextBalance,
          createdAt: now,
          amountLabel: `${payload.tokenPrice} ж.`,
          planName,
        };
        return {
          ...prev,
          balance: nextBalance,
          ownedItemIds: Array.from(
            new Set([...(prev.ownedItemIds ?? []), payload.itemId])
          ),
          transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
        };
      });

      applyEquipped(false);
      playFeedback(settings.hapticsAndSound, 'purchase');
      playNormalRewardSfx(settings.soundEffectsEnabled);
      showSocialCreditToast(`Куплено и применено: ${payload.name}`, 'success');
    },
    [
      handleToggleCrown,
      isVipActive,
      settings.animatedBgId,
      settings.animatedBgScope,
      settings.bubbleStyle,
      settings.chatBackgroundId,
      settings.hapticsAndSound,
      settings.soundEffectsEnabled,
      showSocialCreditToast,
      updateSettings,
    ]
  );

  const handleTriggerAtaturkEasterEgg = useCallback(() => {
    playFeedback(settings.hapticsAndSound, 'done');
    setAtaturkEggOpen(true);
    if (!winterEventRef.current.ataturkClaimed) {
      setWinterEventState((prev) => ({
        ...prev,
        ataturkClaimed: true,
      }));
      handleAwardTokens(
        10,
        'Пасхалка: Мустафа Кемаль Ататюрк',
        'Историческая награда ZIORDR Studio'
      );
      setSocialCredit((prev) => ({
        ...prev,
        score: clampSocialCreditScore(prev.score + 10),
      }));
      setFortuneWheelState((prev) => ({
        ...prev,
        unlockedTitles: Array.from(
          new Set([...prev.unlockedTitles, ATATURK_REWARD_TITLE])
        ),
        activeTitle: prev.activeTitle ?? ATATURK_REWARD_TITLE,
      }));
    }
  }, [handleAwardTokens, settings.hapticsAndSound]);

  const generateVideoResponse = useCallback(
    (
      assistantMsgId: string,
      activeSettings: AppSettings,
      target: { ephemeral: boolean; sessionId: string }
    ) => {
      setIsLoading(true);
      setIsGeneratingImage(false);
      shouldAutoScrollRef.current = true;
      const selectedVideoLabel = getVideoModelLabel(activeSettings.videoModel);

      let settled = false;
      const timerId = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        videoGenCleanupRef.current = null;
        refundVideoAttempt();
        refundOretmiki(ORETMIK_COSTS.video);
        if (activeSettings.notifyOnComplete) {
          playFeedback(activeSettings.hapticsAndSound, 'done');
        }
        updateTargetMessages(target, (prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? {
                  ...msg,
                  isVideoGenerating: false,
                  isBetaNotice: true,
                  text: `Генерация видео (${selectedVideoLabel}) в бета-тесте: видео-серверы сейчас перегружены на бесплатном тарифе. Попытка и ${ORETMIK_COSTS.video} Оретмика возвращены на баланс`,
                }
              : msg
          )
        );
        setIsLoading(false);
      }, 3000);

      videoGenCleanupRef.current = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timerId);
        refundVideoAttempt();
        refundOretmiki(ORETMIK_COSTS.video);
        updateTargetMessages(target, (prev) =>
          prev.filter((msg) => msg.id !== assistantMsgId)
        );
      };
    },
    [refundOretmiki, refundVideoAttempt, updateTargetMessages]
  );

  const generateImageResponse = useCallback(
    async (
      promptText: string,
      assistantMsgId: string,
      activeSettings: AppSettings,
      target: { ephemeral: boolean; sessionId: string }
    ) => {
      const controller = new AbortController();
      abortControllerRef.current = controller;
      abortReasonRef.current = null;
      setIsLoading(true);
      setIsGeneratingImage(true);
      shouldAutoScrollRef.current = true;

      const cleanPrompt = extractImagePrompt(promptText);
      const styledPrompt = applyImageStyleToPrompt(
        cleanPrompt,
        activeSettings.imageStylePreset,
        activeSettings.customImageStyle
      );
      const timeoutId = window.setTimeout(() => {
        abortReasonRef.current = 'timeout';
        controller.abort();
      }, IMAGE_CLIENT_TIMEOUT_MS);

      try {
        const { ok, status, data } = await fetchImageWithApkFallback(
          {
            prompt: styledPrompt,
            imageModel: activeSettings.imageModel,
            width: 1024,
            height: 1024,
            openRouterApiKey: activeSettings.openRouterApiKey,
          },
          controller.signal
        );

        window.clearTimeout(timeoutId);

        if (data.moderated) {
          refundPhotoAttempt();
          refundOretmiki(ORETMIK_COSTS.image);
          registerNsfwViolation();
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    text: NSFW_AI_REPLY_TEXT,
                    isError: false,
                  }
                : msg
            )
          );
          return;
        }

        if (!ok || !data.imageUrl) {
          throw new Error(
            data.error ||
              `HTTP ${status}: не удалось сгенерировать изображение.`
          );
        }

        if (activeSettings.notifyOnComplete) {
          playFeedback(activeSettings.hapticsAndSound, 'done');
        }
        setUsageStats((prev) => ({
          ...prev,
          imagesGenerated: prev.imagesGenerated + 1,
        }));
        updateTargetMessages(target, (prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? {
                  ...msg,
                  imageUrl: data.imageUrl,
                  imageMimeType: data.mimeType || 'image/jpeg',
                  imagePrompt: cleanPrompt,
                  modelUsed: getFreeImageModelLabel(activeSettings.imageModel),
                  text: data.caption || '',
                }
              : msg
          )
        );
      } catch (err) {
        window.clearTimeout(timeoutId);
        refundPhotoAttempt();
        refundOretmiki(ORETMIK_COSTS.image);
        if (err instanceof DOMException && err.name === 'AbortError') {
          if (abortReasonRef.current === 'user') {
            updateTargetMessages(target, (prev) =>
              prev.filter(
                (msg) => !(msg.id === assistantMsgId && !msg.imageUrl && !msg.text)
              )
            );
            return;
          }
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    text: `Таймаут ожидания: сервис генерации изображений не ответил вовремя. Попытка и ${ORETMIK_COSTS.image} Оретмик возвращены на баланс.`,
                    isError: true,
                    errorType: 'image',
                  }
                : msg
            )
          );
          return;
        }

        const message =
          err instanceof Error
            ? `${err.message} (${ORETMIK_COSTS.image} Оретмик возвращён на баланс)`
            : `Ошибка генерации изображения. ${ORETMIK_COSTS.image} Оретмик возвращён на баланс.`;
        updateTargetMessages(target, (prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, text: message, isError: true, errorType: 'image' }
              : msg
          )
        );
      } finally {
        window.clearTimeout(timeoutId);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        abortReasonRef.current = null;
        setIsLoading(false);
        setIsGeneratingImage(false);
      }
    },
    [refundOretmiki, refundPhotoAttempt, registerNsfwViolation, updateTargetMessages]
  );

  const generateGifResponse = useCallback(
    async (
      promptText: string,
      assistantMsgId: string,
      activeSettings: AppSettings,
      target: { ephemeral: boolean; sessionId: string }
    ) => {
      const controller = new AbortController();
      abortControllerRef.current = controller;
      abortReasonRef.current = null;
      setIsLoading(true);
      setIsGeneratingImage(true);
      shouldAutoScrollRef.current = true;

      const cleanPrompt = extractImagePrompt(promptText);
      const styledPrompt = applyImageStyleToPrompt(
        cleanPrompt,
        activeSettings.imageStylePreset,
        activeSettings.customImageStyle
      );
      const timeoutId = window.setTimeout(() => {
        abortReasonRef.current = 'timeout';
        controller.abort();
      }, 38_000);

      try {
        const frameTags = [
          'animation keyframe 1 of 3, starting pose',
          'animation keyframe 2 of 3, dynamic mid-action motion',
          'animation keyframe 3 of 3, expressive looping finale',
        ];

        const frameResults = await Promise.all(
          frameTags.map((tag) =>
            fetchImageWithApkFallback(
              {
                prompt: `${styledPrompt}, ${tag}, consistent character and scene`,
                imageModel: activeSettings.imageModel,
                width: 512,
                height: 512,
                openRouterApiKey: activeSettings.openRouterApiKey,
              },
              controller.signal
            )
          )
        );

        window.clearTimeout(timeoutId);

        if (frameResults.some((r) => r.data.moderated)) {
          refundPhotoAttempt();
          refundOretmiki(ORETMIK_COSTS.gif);
          registerNsfwViolation();
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    text: NSFW_AI_REPLY_TEXT,
                    isError: false,
                  }
                : msg
            )
          );
          return;
        }

        const validFrames = frameResults
          .filter((r) => r.ok && typeof r.data.imageUrl === 'string' && r.data.imageUrl.length > 0)
          .map((r) => r.data.imageUrl as string);

        if (validFrames.length === 0) {
          const firstErr = frameResults.find((r) => r.data.error)?.data.error;
          throw new Error(
            firstErr || 'Не удалось сгенерировать кадры GIF. Попробуйте ещё раз.'
          );
        }

        const gifDataUrl = await encodeFramesToGifDataUrl(validFrames, {
          width: 360,
          height: 360,
          delayCs: 38,
        });

        if (activeSettings.notifyOnComplete) {
          playFeedback(activeSettings.hapticsAndSound, 'done');
        }
        setUsageStats((prev) => ({
          ...prev,
          imagesGenerated: prev.imagesGenerated + 1,
        }));
        updateTargetMessages(target, (prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? {
                  ...msg,
                  modeTag: 'gif',
                  gifFrames: validFrames,
                  gifDataUrl: gifDataUrl || undefined,
                  imagePrompt: cleanPrompt,
                  modelUsed: getFreeImageModelLabel(activeSettings.imageModel),
                  text: '',
                }
              : msg
          )
        );
      } catch (err) {
        window.clearTimeout(timeoutId);
        refundPhotoAttempt();
        refundOretmiki(ORETMIK_COSTS.gif);
        if (err instanceof DOMException && err.name === 'AbortError') {
          if (abortReasonRef.current === 'user') {
            updateTargetMessages(target, (prev) =>
              prev.filter(
                (msg) => !(msg.id === assistantMsgId && !msg.gifFrames?.length && !msg.text)
              )
            );
            return;
          }
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    text: `Таймаут ожидания GIF: сервис не успел подготовить кадры вовремя. Попытка и ${ORETMIK_COSTS.gif} Оретмика возвращены на баланс.`,
                    isError: true,
                    errorType: 'gif',
                  }
                : msg
            )
          );
          return;
        }
        const message =
          err instanceof Error
            ? `${err.message} (${ORETMIK_COSTS.gif} Оретмика возвращены на баланс)`
            : `Ошибка генерации GIF-анимации. ${ORETMIK_COSTS.gif} Оретмика возвращены на баланс.`;
        updateTargetMessages(target, (prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, text: message, isError: true, errorType: 'gif' }
              : msg
          )
        );
      } finally {
        window.clearTimeout(timeoutId);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        abortReasonRef.current = null;
        setIsLoading(false);
        setIsGeneratingImage(false);
      }
    },
    [refundOretmiki, refundPhotoAttempt, registerNsfwViolation, updateTargetMessages]
  );

  const streamAssistantResponse = useCallback(
    async (
      conversationHistory: ChatMessage[],
      assistantMsgId: string,
      activeSettings: AppSettings,
      target: { ephemeral: boolean; incognito?: boolean; sessionId: string },
      projectInstruction?: string,
      chatMode: 'chat' | 'map' | 'music' | 'shopping' = 'chat',
      extraOptions?: {
        extraPluginPrompt?: string;
        sponsorOfflineFallbackQuestion?: string;
        deepAnalysis?: boolean;
        artifactMode?: boolean;
      }
    ) => {
      const controller = new AbortController();
      abortControllerRef.current = controller;
      abortReasonRef.current = null;
      setIsLoading(true);
      setIsGeneratingImage(false);
      shouldAutoScrollRef.current = true;
      const effectiveDeepAnalysis =
        extraOptions?.deepAnalysis ?? Boolean(activeSettings.deepAnalysisMode);
      const effectiveArtifactMode =
        extraOptions?.artifactMode ?? Boolean(activeSettings.artifactMode);
      const showThinkingPhase = effectiveDeepAnalysis || effectiveArtifactMode;
      const thinkingStartedAt = performance.now();

      let timeoutId: number | null = null;
      const resetClientTimeout = () => {
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        timeoutId = window.setTimeout(() => {
          abortReasonRef.current = 'timeout';
          controller.abort();
        }, CLIENT_TIMEOUT_MS);
      };
      const clearClientTimeout = () => {
        if (timeoutId !== null) {
          window.clearTimeout(timeoutId);
          timeoutId = null;
        }
      };

      resetClientTimeout();

      const lastUserPromptText =
        [...conversationHistory].reverse().find((m) => m.role === 'user')?.text ?? '';
      const geocodePromise: Promise<{
        found?: boolean;
        name?: string;
        address?: string;
        lat?: number;
        lon?: number;
      } | null> =
        chatMode === 'map' && lastUserPromptText.trim()
          ? fetch(`/api/geocode?q=${encodeURIComponent(lastUserPromptText.trim())}`, {
              signal: controller.signal,
            })
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null)
          : Promise.resolve(null);

      try {
        const recentWindow = conversationHistory
          .filter(
            (m) =>
              !m.isError &&
              (m.text.trim().length > 0 ||
                Boolean(m.imagePrompt) ||
                (m.attachments && m.attachments.some((a) => Boolean(a.dataUrl))))
          )
          .slice(-20);

        const payloadMessages = recentWindow.map((m, idx) => {
          const keepFullAttachments = idx >= recentWindow.length - 2;
          const attachmentNote =
            !keepFullAttachments && m.attachments && m.attachments.length > 0
              ? `\n[Ранее прикреплены файлы: ${m.attachments.map((a) => a.name).join(', ')}]`
              : '';
          const baseText = m.text.trim()
            ? `${m.text}${attachmentNote}`
            : m.imagePrompt
            ? `Сгенерировано изображение по запросу: «${m.imagePrompt}»`
            : attachmentNote.trim();

          return {
            role: m.role,
            text: baseText,
            attachments: keepFullAttachments
              ? m.attachments
                  ?.filter((att) => Boolean(att.dataUrl))
                  .map((att) => ({
                    name: att.name,
                    mimeType: att.mimeType,
                    dataUrl: att.dataUrl,
                  }))
              : undefined,
          };
        });

        setUsageStats((prev) => {
          const now = Date.now();
          const windowExpired = !prev.windowResetAt || prev.windowResetAt <= now;
          const weeklyExpired = !prev.weeklyResetAt || prev.weeklyResetAt <= now;
          return {
            ...prev,
            totalMessages: prev.totalMessages + 1,
            openRouterRequests:
              activeSettings.provider === 'openrouter'
                ? prev.openRouterRequests + 1
                : prev.openRouterRequests,
            geminiRequests:
              activeSettings.provider === 'gemini'
                ? prev.geminiRequests + 1
                : prev.geminiRequests,
            windowRequests: (windowExpired ? 0 : prev.windowRequests) + 1,
            windowResetAt: windowExpired
              ? now + WINDOW_DURATION_MS
              : prev.windowResetAt,
            weeklyRequests: (weeklyExpired ? 0 : prev.weeklyRequests) + 1,
            weeklyResetAt: weeklyExpired
              ? now + WEEK_DURATION_MS
              : prev.weeklyResetAt,
          };
        });

        const targetSessionTopic =
          !target.ephemeral && !target.incognito
            ? sessionsRef.current.find((s) => s.id === target.sessionId)
                ?.topicMemoryNote
            : undefined;
        const effectiveProjectInstruction = [
          projectInstruction?.trim(),
          targetSessionTopic
            ? `Контекст прошлой беседы в этом чате (пользователь очистил историю сообщений, но сохранил память о теме): ${targetSessionTopic}`
            : undefined,
        ]
          .filter(Boolean)
          .join('\n\n') || undefined;

        const deviceLocale = getLanguageMeta(activeSettings.responseLanguage).bcp47;
        const requestStartedAt = performance.now();
        let latencyRecorded = false;
        const recordFirstByteLatency = () => {
          if (latencyRecorded) return;
          latencyRecorded = true;
          const elapsedMs = Math.max(1, Math.round(performance.now() - requestStartedAt));
          setLastLatencyMs(elapsedMs);
          setLatencyCount((prevCount) => {
            const nextCount = prevCount + 1;
            setAvgLatencyMs((prevAvg) =>
              prevAvg === null
                ? elapsedMs
                : Math.round((prevAvg * prevCount + elapsedMs) / nextCount)
            );
            return nextCount;
          });
        };

        const basePluginsPrompt = buildActivePluginsPrompt(
          activeSettings.enabledPlugins,
          activeSettings.customPlugins
        );
        const activePluginsPrompt = [
          extraOptions?.extraPluginPrompt?.trim(),
          basePluginsPrompt,
        ]
          .filter(Boolean)
          .join('\n\n');

        const thinkingStepsPlanned = showThinkingPhase
          ? buildDeepThinkingSteps(lastUserPromptText, {
              personaId: activeSettings.oretmPersona,
              artifactMode: effectiveArtifactMode,
            })
          : [];
        if (showThinkingPhase && thinkingStepsPlanned.length > 0) {
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    isThinking: true,
                    deepAnalysis: effectiveDeepAnalysis,
                    artifactMode: effectiveArtifactMode,
                    personaId: activeSettings.oretmPersona,
                    thinkingSteps: [thinkingStepsPlanned[0]],
                  }
                : msg
            )
          );
          thinkingStepsPlanned.slice(1).forEach((stepText, idx) => {
            window.setTimeout(() => {
              if (controller.signal.aborted) return;
              updateTargetMessages(target, (prev) =>
                prev.map((msg) =>
                  msg.id === assistantMsgId && msg.isThinking
                    ? {
                        ...msg,
                        thinkingSteps: thinkingStepsPlanned.slice(0, idx + 2),
                      }
                    : msg
                )
              );
            }, 560 * (idx + 1));
          });
        }

        const response = await fetchChatWithApkFallback(
          {
            messages: payloadMessages,
            provider: activeSettings.provider,
            model: activeSettings.model,
            customApiKey: activeSettings.customApiKey,
            openRouterApiKey: activeSettings.openRouterApiKey,
            openRouterModel: activeSettings.openRouterModel,
            enableGrounding:
              activeSettings.enableGrounding ||
              activeSettings.enabledPlugins.includes('live-search'),
            deviceDateTime: new Date().toLocaleString(deviceLocale),
            systemInstruction: activeSettings.systemInstruction,
            personalityPreset: activeSettings.personalityPreset,
            nickname: activeSettings.nickname,
            memoryFacts:
              !target.ephemeral && !target.incognito && activeSettings.memoryEnabled
                ? activeSettings.memoryFacts.map((f) => f.text)
                : [],
            projectInstruction: effectiveProjectInstruction,
            responseStyle: activeSettings.responseStyle,
            responseLanguage: activeSettings.responseLanguage,
            smarterMode: activeSettings.smarterMode || effectiveDeepAnalysis,
            humorMode: activeSettings.humorMode,
            chatMode,
            temperature: activeSettings.temperature,
            socialCredit: socialCreditRef.current.score,
            aiSuperpower: activeSettings.aiSuperpower,
            aiDepth: effectiveDeepAnalysis ? 'deep' : activeSettings.aiDepth,
            oretmPersona: activeSettings.oretmPersona,
            deepAnalysis: effectiveDeepAnalysis,
            artifactMode: effectiveArtifactMode,
            activePluginsPrompt: activePluginsPrompt || undefined,
            userProfileContext:
              !target.ephemeral && !target.incognito
                ? buildUserProfileContext(
                    extendedProfileRef.current,
                    tokenEconomyRef.current.regionId
                  )
                : undefined,
          },
          controller.signal
        );

        if (showThinkingPhase) {
          const minThinkingMs = 2200;
          const elapsedThinking = performance.now() - thinkingStartedAt;
          if (elapsedThinking < minThinkingMs && !controller.signal.aborted) {
            await new Promise<void>((resolve) => {
              const waitTimer = window.setTimeout(resolve, minThinkingMs - elapsedThinking);
              controller.signal.addEventListener(
                'abort',
                () => {
                  window.clearTimeout(waitTimer);
                  resolve();
                },
                { once: true }
              );
            });
          }
          const finalThinkingDuration = Math.max(
            2100,
            Math.round(performance.now() - thinkingStartedAt)
          );
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    isThinking: false,
                    thinkingSteps: thinkingStepsPlanned,
                    thinkingDurationMs: finalThinkingDuration,
                    thinkingSummary: `Проанализировано ${thinkingStepsPlanned.length} ключевых этапов перед формированием ответа.`,
                  }
                : msg
            )
          );
        }

        if (!response.ok) {
          let errText = `HTTP ${response.status}: ошибка соединения с сервером.`;
          try {
            const errJson = await response.json();
            if (typeof errJson?.error === 'string' && errJson.error.trim()) {
              errText = errJson.error;
            }
          } catch {
            // Keep HTTP status fallback
          }
          throw new Error(errText);
        }

        recordFirstByteLatency();

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Поток ответа сервера недоступен.');
        }

        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let accumulatedText = '';
        let displayedLength = 0;
        let rafId: number | null = null;
        let streamFinished = false;
        let collectedSources: GroundingSource[] = [];

        let lastCommitTs = 0;
        const RAF_BATCH_INTERVAL_MS = 40;

        const commitDisplayedSlice = (nextLen: number) => {
          const clampedLen = Math.min(accumulatedText.length, Math.max(0, nextLen));
          if (clampedLen === displayedLength) return;
          displayedLength = clampedLen;
          const snapshot = accumulatedText.slice(0, clampedLen);
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId ? { ...msg, text: snapshot } : msg
            )
          );
        };

        const cancelSmoothRaf = () => {
          if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
          }
        };

        const stepSmoothDrain = (ts: number) => {
          rafId = null;
          if (controller.signal.aborted) {
            commitDisplayedSlice(accumulatedText.length);
            return;
          }
          const backlog = accumulatedText.length - displayedLength;
          if (backlog <= 0) return;

          // Batch DOM & Markdown updates every 40 ms inside rAF for silky 120 FPS
          if (!streamFinished && lastCommitTs > 0 && ts - lastCommitTs < RAF_BATCH_INTERVAL_MS) {
            rafId = window.requestAnimationFrame(stepSmoothDrain);
            return;
          }
          lastCommitTs = ts;

          const charsPerTick = streamFinished
            ? Math.max(48, Math.ceil(backlog * 0.55))
            : backlog > 320
            ? Math.ceil(backlog * 0.35)
            : backlog > 100
            ? 28
            : backlog > 32
            ? 14
            : Math.min(backlog, 10);

          commitDisplayedSlice(displayedLength + charsPerTick);
          if (displayedLength < accumulatedText.length) {
            rafId = window.requestAnimationFrame(stepSmoothDrain);
          }
        };

        const scheduleSmoothDrain = () => {
          if (rafId === null && displayedLength < accumulatedText.length) {
            rafId = window.requestAnimationFrame(stepSmoothDrain);
          }
        };

        const processLine = (rawLine: string) => {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) return;
          const dataStr = line.slice(5).trim();
          if (!dataStr || dataStr === '[DONE]') return;

          let parsed: {
            text?: string;
            sources?: GroundingSource[];
            modelUsed?: string;
            error?: string;
          };
          try {
            parsed = JSON.parse(dataStr);
          } catch {
            return;
          }

          if (parsed.error) {
            throw new Error(parsed.error);
          }
          if (parsed.text) {
            accumulatedText += parsed.text;
            scheduleSmoothDrain();
          }
          if (Array.isArray(parsed.sources) && parsed.sources.length > 0) {
            collectedSources = parsed.sources;
            updateTargetMessages(target, (prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, sources: collectedSources }
                  : msg
              )
            );
          }
          if (parsed.modelUsed) {
            updateTargetMessages(target, (prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? { ...msg, modelUsed: parsed.modelUsed }
                  : msg
              )
            );
          }
        };

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            resetClientTimeout();
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';

            for (const rawLine of lines) {
              processLine(rawLine);
            }
          }

          if (buffer.trim()) {
            processLine(buffer);
          }
          streamFinished = true;
        } finally {
          cancelSmoothRaf();
        }

        if (accumulatedText && displayedLength !== accumulatedText.length) {
          commitDisplayedSlice(accumulatedText.length);
        }

        clearClientTimeout();

        if (!accumulatedText.trim()) {
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    text: 'Модель вернула пустой ответ. Попробуйте выбрать другую бесплатную модель OpenRouter или повторите запрос.',
                    isError: true,
                    errorType: 'chat',
                  }
                : msg
            )
          );
        } else {
          const parsedSmart = parseSmartCardsFromText(accumulatedText);
          let resolvedMapCard = parsedSmart.mapCard;

          if (chatMode === 'map') {
            const geo = await geocodePromise;
            if (
              geo?.found &&
              typeof geo.lat === 'number' &&
              typeof geo.lon === 'number' &&
              Number.isFinite(geo.lat) &&
              Number.isFinite(geo.lon)
            ) {
              resolvedMapCard = {
                name: resolvedMapCard?.name || geo.name || lastUserPromptText.trim(),
                address: resolvedMapCard?.address || geo.address || geo.name || '',
                lat: geo.lat,
                lon: geo.lon,
                summary: resolvedMapCard?.summary,
              };
            } else if (!resolvedMapCard && lastUserPromptText.trim()) {
              resolvedMapCard = {
                name: lastUserPromptText.trim(),
                address: lastUserPromptText.trim(),
                lat: 52.52,
                lon: 13.405,
              };
            }
          }

          const detectedArtifact = extractLiveArtifactFromText(accumulatedText, {
            idSeed: assistantMsgId,
            artifactModeHint: effectiveArtifactMode,
          });

          if (
            resolvedMapCard ||
            parsedSmart.musicCards ||
            parsedSmart.shoppingCards ||
            detectedArtifact
          ) {
            updateTargetMessages(target, (prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? {
                      ...msg,
                      modeTag: chatMode !== 'chat' ? chatMode : msg.modeTag,
                      mapCard: resolvedMapCard ?? msg.mapCard,
                      musicCards: parsedSmart.musicCards ?? msg.musicCards,
                      shoppingCards: parsedSmart.shoppingCards ?? msg.shoppingCards,
                      artifactData: detectedArtifact ?? msg.artifactData,
                    }
                  : msg
              )
            );
          }

          if (activeSettings.notifyOnComplete) {
            playFeedback(activeSettings.hapticsAndSound, 'done');
          }
          setUsageStats((prev) => ({
            ...prev,
            estimatedChars: prev.estimatedChars + accumulatedText.length,
          }));
          speakIfAutoEnabled(accumulatedText, activeSettings);
        }
      } catch (err) {
        clearClientTimeout();
        if (err instanceof DOMException && err.name === 'AbortError') {
          if (abortReasonRef.current === 'user') {
            updateTargetMessages(target, (prev) =>
              prev.filter((msg) => !(msg.id === assistantMsgId && !msg.text.trim()))
            );
            return;
          }
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    text: 'Таймаут ожидания ответа. Проверьте ключ API или переключитесь на OpenRouter (openrouter/free) в Настройках → «Модель и API».',
                    isError: true,
                    errorType: 'chat',
                  }
                : msg
            )
          );
          return;
        }

        if (extraOptions?.sponsorOfflineFallbackQuestion !== undefined) {
          const fallbackCouncil = buildSponsorCouncilOfflineReply(
            extraOptions.sponsorOfflineFallbackQuestion
          );
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId
                ? {
                    ...msg,
                    text: fallbackCouncil,
                    modelUsed: 'Совет Спонсоров',
                    isError: false,
                  }
                : msg
            )
          );
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : 'Непредвиденная ошибка при обращении к API.';
        updateTargetMessages(target, (prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, text: message, isError: true, errorType: 'chat' }
              : msg
          )
        );
      } finally {
        clearClientTimeout();
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        abortReasonRef.current = null;
        setIsLoading(false);
      }
    },
    [speakIfAutoEnabled, updateTargetMessages]
  );

  const handleAddAttachments = useCallback(
    (files: MediaAttachment[]) => {
      playFeedback(settings.hapticsAndSound);
      setInputMode('chat');
      setAttachments((prev) => [...prev, ...files].slice(0, 4));
    },
    [settings.hapticsAndSound]
  );

  const handleRemoveAttachment = useCallback(
    (id: string) => {
      playFeedback(settings.hapticsAndSound);
      setAttachments((prev) => prev.filter((item) => item.id !== id));
    },
    [settings.hapticsAndSound]
  );

  const handleSendMessage = useCallback(
    async (
      overrideText?: string,
      sendOverrides?: { deepAnalysis?: boolean; artifactMode?: boolean }
    ) => {
      const textToSend = (overrideText ?? input).trim();
      const activeAttachments = overrideText ? [] : attachments;
      if ((!textToSend && activeAttachments.length === 0) || isLoading) return;
      const nextSettingsForSend: AppSettings = sendOverrides
        ? {
            ...settings,
            ...(typeof sendOverrides.deepAnalysis === 'boolean'
              ? { deepAnalysisMode: sendOverrides.deepAnalysis }
              : {}),
            ...(typeof sendOverrides.artifactMode === 'boolean'
              ? { artifactMode: sendOverrides.artifactMode }
              : {}),
          }
        : settings;
      if (sendOverrides) {
        updateSettings({
          ...(typeof sendOverrides.deepAnalysis === 'boolean'
            ? { deepAnalysisMode: sendOverrides.deepAnalysis }
            : {}),
          ...(typeof sendOverrides.artifactMode === 'boolean'
            ? { artifactMode: sendOverrides.artifactMode }
            : {}),
        });
      }

      if (textToSend === '/Специииии!') {
        playFeedback(settings.hapticsAndSound);
        if (!overrideText) {
          setInput('');
          setAttachments([]);
        }
        setSpeciiEasterEggOpen(true);
        return;
      }

      if (isTriLobotryasaTrigger(textToSend)) {
        playFeedback(settings.hapticsAndSound, 'done');
        if (!overrideText) {
          setInput('');
          setAttachments([]);
        }
        setTriLobotryasaEggOpen(true);
        return;
      }

      if (isAtaturkTrigger(textToSend)) {
        if (!overrideText) {
          setInput('');
          setAttachments([]);
        }
        handleTriggerAtaturkEasterEgg();
        return;
      }

      const normalizedSecretCmd = textToSend.toLowerCase();
      if (
        normalizedSecretCmd === '/freiberg' ||
        normalizedSecretCmd === '8bit' ||
        normalizedSecretCmd === '/8bit'
      ) {
        playFeedback(settings.hapticsAndSound, 'done');
        if (!overrideText) {
          setInput('');
          setAttachments([]);
        }
        setFreibergRpgOpen(true);
        return;
      }

      const nowCheck = Date.now();
      if (
        socialCreditRef.current.bannedUntil &&
        socialCreditRef.current.bannedUntil > nowCheck
      ) {
        return;
      }

      if (textToSend) {
        const violation = detectSocialCreditViolation(textToSend);
        if (violation.violated) {
          const nextCredit = applyRespectPenalty(
            -15,
            violation.kind === 'nsfw'
              ? 'NSFW-запрос (-15 Социального Кредита)'
              : 'Нарушение правил уважения'
          );
          if (
            nextCredit.bannedUntil &&
            nextCredit.bannedUntil > nowCheck
          ) {
            if (!overrideText) {
              setInput('');
              setAttachments([]);
            }
            if (nextCredit.banKind === 'hourly') {
              const target = {
                ephemeral: isEphemeralMode,
                incognito: settings.incognitoMode,
                sessionId: activeSession.id,
              };
              const cleanHistory = messages.filter((m) => !m.isError);
              updateTargetMessages(target, () => [
                ...cleanHistory,
                {
                  id: createId(),
                  role: 'user',
                  text: textToSend,
                  createdAt: nowCheck,
                },
                {
                  id: createId(),
                  role: 'model',
                  text: 'Нарушение правил уважения! -15 Социального Кредита. Ваш рейтинг упал до -100 или ниже — отправка сообщений и генерация заблокированы на 1 час.',
                  createdAt: nowCheck + 1,
                },
              ]);
            }
            return;
          }
        }
      }

      setActiveView('chat');
      playFeedback(settings.hapticsAndSound, 'send');

      const shouldGenerateVideo =
        activeAttachments.length === 0 && inputMode === 'video';
      const shouldGenerateGif =
        !shouldGenerateVideo && activeAttachments.length === 0 && inputMode === 'gif';
      const shouldGenerateImage =
        !shouldGenerateVideo &&
        !shouldGenerateGif &&
        activeAttachments.length === 0 &&
        (inputMode === 'image' ||
          (inputMode === 'chat' &&
            settings.autoDetectImageCommand &&
            isImageCommand(textToSend)));

      const activeChatMode: 'chat' | 'map' | 'music' | 'shopping' =
        inputMode === 'map' || inputMode === 'music' || inputMode === 'shopping'
          ? inputMode
          : 'chat';

      if (shouldGenerateVideo || shouldGenerateImage || shouldGenerateGif) {
        const now = Date.now();
        if (banState.bannedUntil && banState.bannedUntil > now) {
          const remainingText = formatBanCountdown(banState.bannedUntil - now);
          const target = {
            ephemeral: isEphemeralMode,
            incognito: settings.incognitoMode,
            sessionId: activeSession.id,
          };
          const cleanHistory = messages.filter((m) => !m.isError);
          const userMsg: ChatMessage = {
            id: createId(),
            role: 'user',
            text: textToSend,
            createdAt: now,
          };
          const blockedMsg: ChatMessage = {
            id: createId(),
            role: 'model',
            text: formatTemplate(f.banRemainingMsg, { time: remainingText }),
            createdAt: now + 1,
          };
          updateTargetMessages(target, () => [...cleanHistory, userMsg, blockedMsg]);
          if (!overrideText) {
            setInput('');
            setAttachments([]);
          }
          return;
        }

        if (isNsfwGenerationPrompt(textToSend)) {
          registerNsfwViolation();
          const target = {
            ephemeral: isEphemeralMode,
            incognito: settings.incognitoMode,
            sessionId: activeSession.id,
          };
          const cleanHistory = messages.filter((m) => !m.isError);
          const userMsg: ChatMessage = {
            id: createId(),
            role: 'user',
            text: textToSend,
            createdAt: now,
          };
          const nsfwReply: ChatMessage = {
            id: createId(),
            role: 'model',
            text: NSFW_AI_REPLY_TEXT,
            createdAt: now + 1,
          };
          updateTargetMessages(target, () => [...cleanHistory, userMsg, nsfwReply]);
          if (!overrideText) {
            setInput('');
            setAttachments([]);
          }
          return;
        }
      }

      const today = getLocalDateKey();
      const effectiveQuota =
        dailyQuota.date === today ? dailyQuota : createFreshDailyQuota();

      if (shouldGenerateVideo) {
        if (effectiveQuota.videoRemaining <= 0) {
          setDailyQuota(effectiveQuota);
          setQuotaModalKind({ type: 'video' });
          return;
        }
        if (!trySpendOretmiki(ORETMIK_COSTS.video, 'Видеогенерация')) {
          return;
        }
        setDailyQuota({
          date: today,
          photoRemaining: effectiveQuota.photoRemaining,
          videoRemaining: effectiveQuota.videoRemaining - 1,
        });
      } else if (shouldGenerateImage || shouldGenerateGif) {
        if (effectiveQuota.photoRemaining <= 0) {
          setDailyQuota(effectiveQuota);
          setQuotaModalKind({ type: 'photo' });
          return;
        }
        const cost = shouldGenerateGif ? ORETMIK_COSTS.gif : ORETMIK_COSTS.image;
        const label = shouldGenerateGif ? 'Создать GIF' : 'Создать картинку';
        if (!trySpendOretmiki(cost, label)) {
          return;
        }
        setDailyQuota({
          date: today,
          photoRemaining: effectiveQuota.photoRemaining - 1,
          videoRemaining: effectiveQuota.videoRemaining,
        });
      }

      const messageModeTag: InputMode | undefined = shouldGenerateGif
        ? 'gif'
        : activeChatMode !== 'chat'
        ? activeChatMode
        : undefined;

      const userMessage: ChatMessage = {
        id: createId(),
        role: 'user',
        text: textToSend,
        modeTag: messageModeTag,
        attachments: activeAttachments.length > 0 ? activeAttachments : undefined,
        createdAt: Date.now(),
      };

      const assistantPlaceholder: ChatMessage = {
        id: createId(),
        role: 'model',
        text: '',
        modeTag: messageModeTag,
        isVideoGenerating: shouldGenerateVideo,
        deepAnalysis: nextSettingsForSend.deepAnalysisMode,
        artifactMode: nextSettingsForSend.artifactMode,
        personaId: nextSettingsForSend.oretmPersona,
        createdAt: Date.now(),
      };

      const cleanHistory = messages.filter((m) => !m.isError);
      const nextHistory = [...cleanHistory, userMessage];
      const target = {
        ephemeral: isEphemeralMode,
        incognito: settings.incognitoMode,
        sessionId: activeSession.id,
      };

      updateTargetMessages(target, () => [...nextHistory, assistantPlaceholder]);
      incrementSeason1Quest('ai_chat_3', 1);
      incrementSeason1Quest('ai_chat_15', 1);
      grantSeason1Xp(12);
      if (!overrideText) {
        setInput('');
        setAttachments([]);
      }

      if (shouldGenerateVideo) {
        generateVideoResponse(assistantPlaceholder.id, settings, target);
      } else if (shouldGenerateGif) {
        await generateGifResponse(textToSend, assistantPlaceholder.id, settings, target);
      } else if (shouldGenerateImage) {
        await generateImageResponse(textToSend, assistantPlaceholder.id, settings, target);
      } else {
        const sponsorCmd =
          activeAttachments.length === 0 && activeChatMode === 'chat'
            ? parseSponsorCouncilCommand(textToSend)
            : { isCommand: false, question: '' };

        if (sponsorCmd.isCommand) {
          grantSeason1Xp(10);
          if (!sponsorCmd.question) {
            const councilText = buildSponsorCouncilOfflineReply('');
            updateTargetMessages(target, (prev) =>
              prev.map((msg) =>
                msg.id === assistantPlaceholder.id
                  ? {
                      ...msg,
                      text: councilText,
                      modelUsed: 'Совет Спонсоров',
                    }
                  : msg
              )
            );
            if (settings.notifyOnComplete) {
              playFeedback(settings.hapticsAndSound, 'done');
            }
            speakIfAutoEnabled(councilText, settings);
          } else {
            const sponsorHistory = nextHistory.map((m) =>
              m.id === userMessage.id
                ? { ...m, text: `Совет Спонсоров: ${sponsorCmd.question}` }
                : m
            );
            await streamAssistantResponse(
              sponsorHistory,
              assistantPlaceholder.id,
              settings,
              target,
              isEphemeralMode || settings.incognitoMode ? undefined : activeProject?.instruction,
              activeChatMode,
              {
                extraPluginPrompt: SPONSOR_COUNCIL_PROMPT,
                sponsorOfflineFallbackQuestion: sponsorCmd.question,
              }
            );
          }
          return;
        }

        const brandedMatch =
          activeAttachments.length === 0 && activeChatMode === 'chat'
            ? matchBrandedReaction(textToSend)
            : null;
        if (brandedMatch) {
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantPlaceholder.id
                ? {
                    ...msg,
                    text: brandedMatch.replyText,
                    modelUsed: 'ORETM Lore',
                  }
                : msg
            )
          );
          if (settings.notifyOnComplete) {
            playFeedback(settings.hapticsAndSound, 'done');
          }
          speakIfAutoEnabled(brandedMatch.replyText, settings);
        } else {
          await streamAssistantResponse(
            nextHistory,
            assistantPlaceholder.id,
            nextSettingsForSend,
            target,
            isEphemeralMode || settings.incognitoMode ? undefined : activeProject?.instruction,
            activeChatMode,
            {
              deepAnalysis: nextSettingsForSend.deepAnalysisMode,
              artifactMode: nextSettingsForSend.artifactMode,
            }
          );
        }
      }
    },
    [
      input,
      attachments,
      inputMode,
      isLoading,
      messages,
      isEphemeralMode,
      activeSession.id,
      settings,
      dailyQuota,
      banState.bannedUntil,
      activeProject?.instruction,
      f.banRemainingMsg,
      registerNsfwViolation,
      applyRespectPenalty,
      trySpendOretmiki,
      updateTargetMessages,
      generateVideoResponse,
      generateGifResponse,
      generateImageResponse,
      streamAssistantResponse,
      incrementSeason1Quest,
      handleTriggerAtaturkEasterEgg,
      speakIfAutoEnabled,
      updateSettings,
    ]
  );

  const handleRetryLast = useCallback(
    async (failedErrorType?: 'chat' | 'image' | 'video' | 'gif') => {
      if (isLoading) return;
      if (
        socialCreditRef.current.bannedUntil &&
        socialCreditRef.current.bannedUntil > Date.now()
      ) {
        return;
      }
      playFeedback(settings.hapticsAndSound);
      const cleanHistory = messages.filter((m) => !m.isError);
      if (cleanHistory.length === 0) return;

      const lastUserMsg = [...cleanHistory].reverse().find((m) => m.role === 'user');
      const shouldRetryGif =
        failedErrorType === 'gif' || lastUserMsg?.modeTag === 'gif';
      const shouldRetryImage =
        !shouldRetryGif &&
        (failedErrorType === 'image' ||
          (lastUserMsg &&
            !lastUserMsg.attachments?.length &&
            settings.autoDetectImageCommand &&
            isImageCommand(lastUserMsg.text)));

      const retryChatMode: 'chat' | 'map' | 'music' | 'shopping' =
        lastUserMsg?.modeTag === 'map' ||
        lastUserMsg?.modeTag === 'music' ||
        lastUserMsg?.modeTag === 'shopping'
          ? lastUserMsg.modeTag
          : 'chat';

      if (shouldRetryImage || shouldRetryGif) {
        const now = Date.now();
        if (banState.bannedUntil && banState.bannedUntil > now) {
          const remainingText = formatBanCountdown(banState.bannedUntil - now);
          const target = {
            ephemeral: isEphemeralMode,
            incognito: settings.incognitoMode,
            sessionId: activeSession.id,
          };
          updateTargetMessages(target, () => [
            ...cleanHistory,
            {
              id: createId(),
              role: 'model',
              text: formatTemplate(f.banRemainingMsg, { time: remainingText }),
              createdAt: now,
            },
          ]);
          return;
        }
        if (lastUserMsg && isNsfwGenerationPrompt(lastUserMsg.text)) {
          registerNsfwViolation();
          const target = {
            ephemeral: isEphemeralMode,
            incognito: settings.incognitoMode,
            sessionId: activeSession.id,
          };
          updateTargetMessages(target, () => [
            ...cleanHistory,
            {
              id: createId(),
              role: 'model',
              text: NSFW_AI_REPLY_TEXT,
              createdAt: now,
            },
          ]);
          return;
        }
        const today = getLocalDateKey();
        const effectiveQuota =
          dailyQuota.date === today ? dailyQuota : createFreshDailyQuota();
        if (effectiveQuota.photoRemaining <= 0) {
          setDailyQuota(effectiveQuota);
          setQuotaModalKind({ type: 'photo' });
          return;
        }
        const cost = shouldRetryGif ? ORETMIK_COSTS.gif : ORETMIK_COSTS.image;
        const label = shouldRetryGif ? 'Создать GIF' : 'Создать картинку';
        if (!trySpendOretmiki(cost, label)) {
          return;
        }
        setDailyQuota({
          date: today,
          photoRemaining: effectiveQuota.photoRemaining - 1,
          videoRemaining: effectiveQuota.videoRemaining,
        });
      }

      const assistantPlaceholder: ChatMessage = {
        id: createId(),
        role: 'model',
        text: '',
        modeTag: shouldRetryGif
          ? 'gif'
          : retryChatMode !== 'chat'
          ? retryChatMode
          : undefined,
        createdAt: Date.now(),
      };
      const target = {
        ephemeral: isEphemeralMode,
        incognito: settings.incognitoMode,
        sessionId: activeSession.id,
      };

      updateTargetMessages(target, () => [...cleanHistory, assistantPlaceholder]);

      if (shouldRetryGif) {
        await generateGifResponse(
          lastUserMsg?.text || '',
          assistantPlaceholder.id,
          settings,
          target
        );
      } else if (shouldRetryImage) {
        await generateImageResponse(
          lastUserMsg?.text || '',
          assistantPlaceholder.id,
          settings,
          target
        );
      } else {
        await streamAssistantResponse(
          cleanHistory,
          assistantPlaceholder.id,
          settings,
          target,
          isEphemeralMode || settings.incognitoMode ? undefined : activeProject?.instruction,
          retryChatMode
        );
      }
    },
    [
      isLoading,
      messages,
      isEphemeralMode,
      activeSession.id,
      settings,
      dailyQuota,
      banState.bannedUntil,
      activeProject?.instruction,
      f.banRemainingMsg,
      registerNsfwViolation,
      trySpendOretmiki,
      updateTargetMessages,
      generateGifResponse,
      generateImageResponse,
      streamAssistantResponse,
    ]
  );

  const handleEditUserMessage = useCallback(
    async (messageId: string, nextText: string) => {
      if (isLoading) return;
      const idx = messages.findIndex((m) => m.id === messageId);
      if (idx === -1) return;
      playFeedback(settings.hapticsAndSound);

      const editedMsg: ChatMessage = {
        ...messages[idx],
        text: nextText,
        createdAt: Date.now(),
      };
      const nextHistory = [
        ...messages.slice(0, idx).filter((m) => !m.isError),
        editedMsg,
      ];
      const shouldGenerateGif = editedMsg.modeTag === 'gif';
      const shouldGenerateImage =
        !shouldGenerateGif &&
        !editedMsg.attachments?.length &&
        settings.autoDetectImageCommand &&
        isImageCommand(nextText);
      const editChatMode: 'chat' | 'map' | 'music' | 'shopping' =
        editedMsg.modeTag === 'map' ||
        editedMsg.modeTag === 'music' ||
        editedMsg.modeTag === 'shopping'
          ? editedMsg.modeTag
          : 'chat';

      if (shouldGenerateImage || shouldGenerateGif) {
        const now = Date.now();
        if (banState.bannedUntil && banState.bannedUntil > now) {
          const remainingText = formatBanCountdown(banState.bannedUntil - now);
          const target = {
            ephemeral: isEphemeralMode,
            incognito: settings.incognitoMode,
            sessionId: activeSession.id,
          };
          updateTargetMessages(target, () => [
            ...nextHistory,
            {
              id: createId(),
              role: 'model',
              text: formatTemplate(f.banRemainingMsg, { time: remainingText }),
              createdAt: now,
            },
          ]);
          return;
        }
        if (isNsfwGenerationPrompt(nextText)) {
          registerNsfwViolation();
          const target = {
            ephemeral: isEphemeralMode,
            incognito: settings.incognitoMode,
            sessionId: activeSession.id,
          };
          updateTargetMessages(target, () => [
            ...nextHistory,
            {
              id: createId(),
              role: 'model',
              text: NSFW_AI_REPLY_TEXT,
              createdAt: now,
            },
          ]);
          return;
        }
        const today = getLocalDateKey();
        const effectiveQuota =
          dailyQuota.date === today ? dailyQuota : createFreshDailyQuota();
        if (effectiveQuota.photoRemaining <= 0) {
          setDailyQuota(effectiveQuota);
          setQuotaModalKind({ type: 'photo' });
          return;
        }
        const cost = shouldGenerateGif ? ORETMIK_COSTS.gif : ORETMIK_COSTS.image;
        const label = shouldGenerateGif ? 'Создать GIF' : 'Создать картинку';
        if (!trySpendOretmiki(cost, label)) {
          return;
        }
        setDailyQuota({
          date: today,
          photoRemaining: effectiveQuota.photoRemaining - 1,
          videoRemaining: effectiveQuota.videoRemaining,
        });
      }

      const assistantPlaceholder: ChatMessage = {
        id: createId(),
        role: 'model',
        text: '',
        modeTag: editedMsg.modeTag,
        createdAt: Date.now(),
      };
      const target = {
        ephemeral: isEphemeralMode,
        incognito: settings.incognitoMode,
        sessionId: activeSession.id,
      };
      updateTargetMessages(target, () => [...nextHistory, assistantPlaceholder]);

      if (shouldGenerateGif) {
        await generateGifResponse(nextText, assistantPlaceholder.id, settings, target);
      } else if (shouldGenerateImage) {
        await generateImageResponse(nextText, assistantPlaceholder.id, settings, target);
      } else {
        await streamAssistantResponse(
          nextHistory,
          assistantPlaceholder.id,
          settings,
          target,
          isEphemeralMode || settings.incognitoMode ? undefined : activeProject?.instruction,
          editChatMode
        );
      }
    },
    [
      isLoading,
      messages,
      settings,
      dailyQuota,
      banState.bannedUntil,
      isEphemeralMode,
      activeSession.id,
      activeProject?.instruction,
      f.banRemainingMsg,
      registerNsfwViolation,
      trySpendOretmiki,
      updateTargetMessages,
      generateGifResponse,
      generateImageResponse,
      streamAssistantResponse,
    ]
  );

  const handleResendUserMessage = useCallback(
    async (messageId: string) => {
      if (isLoading) return;
      const idx = messages.findIndex((m) => m.id === messageId);
      if (idx === -1) return;
      playFeedback(settings.hapticsAndSound);

      const targetMsg = messages[idx];
      const nextHistory = [
        ...messages.slice(0, idx).filter((m) => !m.isError),
        targetMsg,
      ];
      const shouldGenerateGif = targetMsg.modeTag === 'gif';
      const shouldGenerateImage =
        !shouldGenerateGif &&
        !targetMsg.attachments?.length &&
        settings.autoDetectImageCommand &&
        isImageCommand(targetMsg.text);
      const resendChatMode: 'chat' | 'map' | 'music' | 'shopping' =
        targetMsg.modeTag === 'map' ||
        targetMsg.modeTag === 'music' ||
        targetMsg.modeTag === 'shopping'
          ? targetMsg.modeTag
          : 'chat';

      if (shouldGenerateImage || shouldGenerateGif) {
        const now = Date.now();
        if (banState.bannedUntil && banState.bannedUntil > now) {
          const remainingText = formatBanCountdown(banState.bannedUntil - now);
          const target = {
            ephemeral: isEphemeralMode,
            incognito: settings.incognitoMode,
            sessionId: activeSession.id,
          };
          updateTargetMessages(target, () => [
            ...nextHistory,
            {
              id: createId(),
              role: 'model',
              text: formatTemplate(f.banRemainingMsg, { time: remainingText }),
              createdAt: now,
            },
          ]);
          return;
        }
        if (isNsfwGenerationPrompt(targetMsg.text)) {
          registerNsfwViolation();
          const target = {
            ephemeral: isEphemeralMode,
            incognito: settings.incognitoMode,
            sessionId: activeSession.id,
          };
          updateTargetMessages(target, () => [
            ...nextHistory,
            {
              id: createId(),
              role: 'model',
              text: NSFW_AI_REPLY_TEXT,
              createdAt: now,
            },
          ]);
          return;
        }
        const today = getLocalDateKey();
        const effectiveQuota =
          dailyQuota.date === today ? dailyQuota : createFreshDailyQuota();
        if (effectiveQuota.photoRemaining <= 0) {
          setDailyQuota(effectiveQuota);
          setQuotaModalKind({ type: 'photo' });
          return;
        }
        const cost = shouldGenerateGif ? ORETMIK_COSTS.gif : ORETMIK_COSTS.image;
        const label = shouldGenerateGif ? 'Создать GIF' : 'Создать картинку';
        if (!trySpendOretmiki(cost, label)) {
          return;
        }
        setDailyQuota({
          date: today,
          photoRemaining: effectiveQuota.photoRemaining - 1,
          videoRemaining: effectiveQuota.videoRemaining,
        });
      }

      const assistantPlaceholder: ChatMessage = {
        id: createId(),
        role: 'model',
        text: '',
        modeTag: targetMsg.modeTag,
        createdAt: Date.now(),
      };
      const target = {
        ephemeral: isEphemeralMode,
        incognito: settings.incognitoMode,
        sessionId: activeSession.id,
      };
      updateTargetMessages(target, () => [...nextHistory, assistantPlaceholder]);

      if (shouldGenerateGif) {
        await generateGifResponse(
          targetMsg.text,
          assistantPlaceholder.id,
          settings,
          target
        );
      } else if (shouldGenerateImage) {
        await generateImageResponse(
          targetMsg.text,
          assistantPlaceholder.id,
          settings,
          target
        );
      } else {
        await streamAssistantResponse(
          nextHistory,
          assistantPlaceholder.id,
          settings,
          target,
          isEphemeralMode || settings.incognitoMode ? undefined : activeProject?.instruction,
          resendChatMode
        );
      }
    },
    [
      isLoading,
      messages,
      settings,
      dailyQuota,
      banState.bannedUntil,
      isEphemeralMode,
      activeSession.id,
      activeProject?.instruction,
      f.banRemainingMsg,
      registerNsfwViolation,
      trySpendOretmiki,
      updateTargetMessages,
      generateGifResponse,
      generateImageResponse,
      streamAssistantResponse,
    ]
  );

  const handleDeleteUserMessage = useCallback(
    (messageId: string) => {
      playFeedback(settings.hapticsAndSound);
      const target = {
        ephemeral: isEphemeralMode,
        incognito: settings.incognitoMode,
        sessionId: activeSession.id,
      };
      updateTargetMessages(target, (prev) => prev.filter((m) => m.id !== messageId));
    },
    [
      activeSession.id,
      isEphemeralMode,
      settings.hapticsAndSound,
      settings.incognitoMode,
      updateTargetMessages,
    ]
  );

  const handleRegenerateAssistantMessage = useCallback(
    async (assistantMsg: ChatMessage) => {
      if (isLoading) return;
      const idx = messages.findIndex((m) => m.id === assistantMsg.id);
      if (idx === -1) return;
      playFeedback(settings.hapticsAndSound);
      const precedingHistory = messages
        .slice(0, idx)
        .filter((m) => !m.isError);
      if (precedingHistory.length === 0) return;

      const placeholder: ChatMessage = {
        id: createId(),
        role: 'model',
        text: '',
        modeTag: assistantMsg.modeTag,
        createdAt: Date.now(),
      };
      const target = {
        ephemeral: isEphemeralMode,
        incognito: settings.incognitoMode,
        sessionId: activeSession.id,
      };
      updateTargetMessages(target, () => [...precedingHistory, placeholder]);

      const mode =
        assistantMsg.modeTag === 'map' ||
        assistantMsg.modeTag === 'music' ||
        assistantMsg.modeTag === 'shopping'
          ? assistantMsg.modeTag
          : 'chat';
      await streamAssistantResponse(
        precedingHistory,
        placeholder.id,
        settings,
        target,
        isEphemeralMode || settings.incognitoMode ? undefined : activeProject?.instruction,
        mode
      );
    },
    [
      activeProject?.instruction,
      activeSession.id,
      isEphemeralMode,
      isLoading,
      messages,
      settings,
      streamAssistantResponse,
      updateTargetMessages,
    ]
  );

  const handleTransformAssistantMessage = useCallback(
    async (assistantMsg: ChatMessage, transformMode: 'simplify' | 'elaborate') => {
      if (isLoading) return;
      playFeedback(settings.hapticsAndSound);
      const instructionPrompt =
        transformMode === 'simplify'
          ? `Перепиши свой предыдущий ответ максимально просто, коротко и понятно простыми словами (главная суть в 3–5 пунктах):\n\n${assistantMsg.text}`
          : `Раскрой тему своего предыдущего ответа намного подробнее: добавь важные детали, практические примеры, нюансы и пошаговый план:\n\n${assistantMsg.text}`;

      const userFollowUp: ChatMessage = {
        id: createId(),
        role: 'user',
        text:
          transformMode === 'simplify'
            ? 'Упрости предыдущий ответ'
            : 'Раскрой подробнее предыдущий ответ',
        createdAt: Date.now(),
      };
      const placeholder: ChatMessage = {
        id: createId(),
        role: 'model',
        text: '',
        createdAt: Date.now(),
      };
      const cleanHistory = messages.filter((m) => !m.isError);
      const target = {
        ephemeral: isEphemeralMode,
        incognito: settings.incognitoMode,
        sessionId: activeSession.id,
      };
      updateTargetMessages(target, () => [...cleanHistory, userFollowUp, placeholder]);

      const modelHistory = [
        ...cleanHistory,
        { ...userFollowUp, text: instructionPrompt },
      ];
      await streamAssistantResponse(
        modelHistory,
        placeholder.id,
        settings,
        target,
        isEphemeralMode || settings.incognitoMode ? undefined : activeProject?.instruction,
        'chat'
      );
    },
    [
      activeProject?.instruction,
      activeSession.id,
      isEphemeralMode,
      isLoading,
      messages,
      settings,
      streamAssistantResponse,
      updateTargetMessages,
    ]
  );

  const handleForwardToSession = useCallback(
    async (targetSessionId: string | 'new', msg: ChatMessage) => {
      playFeedback(settings.hapticsAndSound);
      handleStop();
      setIsEphemeralMode(false);
      setEphemeralMessages([]);
      setIncognitoMessages([]);
      if (settings.incognitoMode) {
        setSettings((prev) => ({ ...prev, incognitoMode: false }));
      }
      setActiveView('chat');

      const forwardedUserMsg: ChatMessage = {
        id: createId(),
        role: 'user',
        text: msg.text,
        attachments: msg.attachments,
        createdAt: Date.now(),
      };
      const assistantPlaceholder: ChatMessage = {
        id: createId(),
        role: 'model',
        text: '',
        createdAt: Date.now(),
      };

      if (targetSessionId === 'new') {
        const newSessionId = createId();
        const nextHistory = [forwardedUserMsg];
        const nextSession: ChatSession = {
          id: newSessionId,
          title: deriveSessionTitle(nextHistory),
          messages: [forwardedUserMsg, assistantPlaceholder],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setSessions((prev) => [nextSession, ...prev]);
        setActiveSessionId(newSessionId);
        await streamAssistantResponse(
          nextHistory,
          assistantPlaceholder.id,
          settings,
          { ephemeral: false, sessionId: newSessionId }
        );
        return;
      }

      const existing = sessions.find((s) => s.id === targetSessionId);
      const cleanExisting = (existing?.messages ?? []).filter((m) => !m.isError);
      const nextHistory = [...cleanExisting, forwardedUserMsg];
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetSessionId
            ? {
                ...s,
                title: deriveSessionTitle(nextHistory),
                messages: [...nextHistory, assistantPlaceholder],
                updatedAt: Date.now(),
              }
            : s
        )
      );
      setActiveSessionId(targetSessionId);
      const targetProj = projects.find((p) => p.id === existing?.projectId);
      await streamAssistantResponse(
        nextHistory,
        assistantPlaceholder.id,
        settings,
        { ephemeral: false, sessionId: targetSessionId },
        targetProj?.instruction
      );
    },
    [handleStop, projects, sessions, settings, streamAssistantResponse]
  );

  const handleSwitchMemoryMode = useCallback(
    (nextEphemeral: boolean) => {
      if (nextEphemeral === isEphemeralMode) return;
      playFeedback(settings.hapticsAndSound);
      handleStop();
      setIsEphemeralMode(nextEphemeral);
      setEphemeralMessages([]);
      setShowScrollBottom(false);
    },
    [handleStop, isEphemeralMode, settings.hapticsAndSound]
  );

  const handleNewChat = useCallback(
    (projectId?: string) => {
      playFeedback(settings.hapticsAndSound);
      handleStop();
      setInput('');
      setAttachments([]);
      setInputMode(settings.newChatDefaultMode ?? 'chat');
      setShowScrollBottom(false);
      setActiveView('chat');

      if (settings.incognitoMode) {
        setIncognitoMessages([]);
        return;
      }

      const wasEphemeral = isEphemeralMode;
      setIsEphemeralMode(false);
      setEphemeralMessages([]);

      // Keep current non-empty session safely in history; only reuse if already empty
      if (
        !wasEphemeral &&
        activeSession.messages.length === 0 &&
        activeSession.projectId === projectId
      ) {
        return;
      }
      const next = createEmptySession(projectId);
      setSessions((prev) => [next, ...prev]);
      setActiveSessionId(next.id);
    },
    [
      activeSession.messages.length,
      activeSession.projectId,
      handleStop,
      isEphemeralMode,
      settings.hapticsAndSound,
      settings.incognitoMode,
      settings.newChatDefaultMode,
    ]
  );

  const handleDeleteSession = useCallback(
    (sessionId: string) => {
      playFeedback(settings.hapticsAndSound);
      setSessions((prev) => {
        const remaining = prev.filter((s) => s.id !== sessionId);
        if (remaining.length === 0) {
          const fresh = createEmptySession();
          setActiveSessionId(fresh.id);
          return [fresh];
        }
        if (sessionId === activeSessionId) {
          setActiveSessionId(remaining[0].id);
        }
        return remaining;
      });
    },
    [activeSessionId, settings.hapticsAndSound]
  );

  const handleImportFullBackup = useCallback(
    (payload: unknown): { ok: boolean; message: string } => {
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        return {
          ok: false,
          message: 'Файл не является корректной резервной копией ORETM AI.',
        };
      }
      const data = payload as Record<string, unknown>;
      const rawSessions = Array.isArray(data.sessions) ? data.sessions : null;
      const rawLibrary = Array.isArray(data.library) ? data.library : null;
      const rawProjects = Array.isArray(data.projects) ? data.projects : null;
      const rawNotes = Array.isArray(data.notes) ? data.notes : null;
      const rawSettings =
        data.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)
          ? (data.settings as Partial<AppSettings>)
          : null;
      const rawExtProfile =
        data.extendedProfile &&
        typeof data.extendedProfile === 'object' &&
        !Array.isArray(data.extendedProfile)
          ? (data.extendedProfile as Partial<UserExtendedProfile>)
          : null;

      if (
        !rawSessions &&
        !rawLibrary &&
        !rawProjects &&
        !rawNotes &&
        !rawSettings &&
        !rawExtProfile
      ) {
        return {
          ok: false,
          message: 'В файле не найдено разделов для восстановления.',
        };
      }

      let restoredChats = 0;
      if (rawSessions) {
        const validSessions = rawSessions
          .filter(
            (s): s is ChatSession =>
              Boolean(s) &&
              typeof s === 'object' &&
              typeof (s as ChatSession).id === 'string' &&
              Array.isArray((s as ChatSession).messages)
          )
          .map((s) => ({
            ...s,
            title: typeof s.title === 'string' && s.title.trim() ? s.title : 'Чат из копии',
            createdAt:
              typeof s.createdAt === 'number' && Number.isFinite(s.createdAt)
                ? s.createdAt
                : Date.now(),
            updatedAt:
              typeof s.updatedAt === 'number' && Number.isFinite(s.updatedAt)
                ? s.updatedAt
                : Date.now(),
            messages: s.messages.filter(
              (m): m is ChatMessage =>
                Boolean(m) &&
                typeof m === 'object' &&
                typeof m.id === 'string' &&
                (m.role === 'user' || m.role === 'model')
            ),
          }));
        if (validSessions.length > 0) {
          setSessions(validSessions);
          setActiveSessionId(validSessions[0].id);
          restoredChats = validSessions.length;
        }
      }

      if (rawLibrary) {
        const validLib = rawLibrary.filter(
          (item): item is LibraryItem =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as LibraryItem).id === 'string' &&
            typeof (item as LibraryItem).content === 'string'
        );
        setLibrary(validLib);
      }

      if (rawProjects) {
        const validProj = rawProjects.filter(
          (item): item is ProjectItem =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as ProjectItem).id === 'string' &&
            typeof (item as ProjectItem).name === 'string'
        );
        setProjects(validProj);
      }

      if (rawNotes) {
        const validNotes = rawNotes.filter(
          (item): item is KeepNote =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as KeepNote).id === 'string' &&
            typeof (item as KeepNote).title === 'string'
        );
        setNotes(validNotes);
      }

      if (rawExtProfile) {
        setExtendedProfile((prev) => ({
          ...prev,
          ...rawExtProfile,
          interests: Array.isArray(rawExtProfile.interests)
            ? rawExtProfile.interests
            : prev.interests,
        }));
      }

      if (rawSettings) {
        const {
          customApiKey: _ignoredGemini,
          openRouterApiKey: _ignoredOr,
          ...safeSettingsPatch
        } = rawSettings;
        updateSettings(safeSettingsPatch);
      }

      playFeedback(settings.hapticsAndSound, 'done');
      return {
        ok: true,
        message: `Восстановлено чатов: ${restoredChats}, заметок: ${rawNotes?.length ?? 0}, проектов: ${rawProjects?.length ?? 0}.`,
      };
    },
    [settings.hapticsAndSound, updateSettings]
  );

  const handleClearAllChats = useCallback(() => {
    playFeedback(settings.hapticsAndSound);
    handleStop();
    const fresh = createEmptySession();
    setSessions([fresh]);
    setActiveSessionId(fresh.id);
    setEphemeralMessages([]);
    setIncognitoMessages([]);
    setActiveView('chat');
    try {
      localStorage.removeItem(getSessionsKey(profileId));
      localStorage.removeItem(getLegacyChatKey(profileId));
    } catch {
      // Ignore
    }
  }, [handleStop, profileId, settings.hapticsAndSound]);

  const handleDeleteAllData = useCallback(() => {
    playFeedback(settings.hapticsAndSound);
    handleStop();
    const fresh = createEmptySession();
    setSessions([fresh]);
    setActiveSessionId(fresh.id);
    setEphemeralMessages([]);
    setIncognitoMessages([]);
    setIsEphemeralMode(false);
    setLibrary([]);
    setProjects([]);
    setNotes([]);
    setShoppingList([]);
    setScheduledTasks([]);
    setUsageStats(createFreshUsage());
    setDailyQuota(createFreshDailyQuota());
    setTokenEconomy(createFreshTokenEconomy());
    setSocialCredit(createFreshSocialCreditState());
    setSeason1PassState(createFreshSeason1PassState());
    setScCatastropheOpen(false);
    setSettings((prev) => ({
      ...prev,
      customApiKey: '',
      openRouterApiKey: '',
      memoryFacts: [],
      specialChatTheme: null,
    }));
    setActiveView('chat');
    try {
      localStorage.removeItem(getSessionsKey(profileId));
      localStorage.removeItem(getLegacyChatKey(profileId));
      localStorage.removeItem(getLibraryKey(profileId));
      localStorage.removeItem(getProjectsKey(profileId));
      localStorage.removeItem(getUsageKey(profileId));
      localStorage.removeItem(getDailyQuotaKey(profileId));
      localStorage.removeItem(getTokenEconomyStorageKey(profileId));
      localStorage.removeItem(getSocialCreditStorageKey(profileId));
      localStorage.removeItem(getSeason1StorageKey(profileId));
      localStorage.removeItem(getScheduledKey(profileId));
      localStorage.removeItem(getNotesKey(profileId));
      localStorage.removeItem(getShoppingListKey(profileId));
    } catch {
      // Ignore
    }
  }, [handleStop, profileId, settings.hapticsAndSound]);

  const handleClearGeneratedImages = useCallback(() => {
    playFeedback(settings.hapticsAndSound);
    setSessions((prev) =>
      prev.map((s) => ({
        ...s,
        messages: s.messages.map((m) =>
          m.imageUrl || m.gifFrames?.length || m.gifDataUrl
            ? {
                ...m,
                imageUrl: undefined,
                gifFrames: undefined,
                gifDataUrl: undefined,
                text:
                  m.text ||
                  (m.imagePrompt
                    ? `Изображение удалено из кэша («${m.imagePrompt}»)`
                    : 'Изображение удалено из кэша'),
              }
            : m
        ),
      }))
    );
  }, [settings.hapticsAndSound]);

  const handleClearTemporaryCache = useCallback(async (): Promise<{
    freedBytes: number;
  }> => {
    playFeedback(settings.hapticsAndSound, 'done');
    let freedBytes = 0;

    try {
      const dictationSize = new Blob([
        JSON.stringify(settings.voiceDictationHistory ?? []),
      ]).size;
      if (dictationSize > 4) {
        freedBytes += dictationSize;
        updateSettings({ voiceDictationHistory: [] });
      }
    } catch {
      // Ignore blob size errors
    }

    try {
      if (typeof sessionStorage !== 'undefined') {
        for (let i = 0; i < sessionStorage.length; i += 1) {
          const key = sessionStorage.key(i);
          if (key) {
            freedBytes += (sessionStorage.getItem(key)?.length ?? 0) * 2;
          }
        }
        sessionStorage.clear();
      }
    } catch {
      // Ignore sessionStorage restrictions
    }

    try {
      let removedErrorBytes = 0;
      setSessions((prev) =>
        prev.map((s) => {
          const kept = s.messages.filter((m) => {
            if (m.isError) {
              removedErrorBytes += (m.text?.length ?? 0) * 2 + 128;
              return false;
            }
            return true;
          });
          return kept.length === s.messages.length ? s : { ...s, messages: kept };
        })
      );
      freedBytes += removedErrorBytes;
    } catch {
      // Ignore session cleanup errors
    }

    try {
      if (typeof window !== 'undefined' && 'caches' in window) {
        const cacheNames = await window.caches.keys();
        for (const name of cacheNames) {
          const cache = await window.caches.open(name);
          const requests = await cache.keys();
          freedBytes += requests.length * 16_384;
          await window.caches.delete(name);
        }
      }
    } catch {
      // Ignore CacheStorage restrictions
    }

    return { freedBytes };
  }, [settings.hapticsAndSound, settings.voiceDictationHistory, updateSettings]);

  const handleSaveToLibrary = useCallback(
    (text: string) => {
      playFeedback(settings.hapticsAndSound, 'done');
      const firstLine = text.trim().split('\n')[0].replace(/[#*`]/g, '').trim();
      const title =
        firstLine.length > 48 ? `${firstLine.slice(0, 48)}…` : firstLine || 'Ответ ORETM AI';
      setLibrary((prev) => [
        {
          id: createId(),
          title,
          content: text,
          createdAt: Date.now(),
          kind: 'answer',
        },
        ...prev,
      ]);
    },
    [settings.hapticsAndSound]
  );

  const askAiSingleTurn = useCallback(
    async (
      prompt: string,
      extraAttachments?: MediaAttachment[],
      voicePersonaPrompt?: string
    ): Promise<string> => {
      if (
        socialCreditRef.current.bannedUntil &&
        socialCreditRef.current.bannedUntil > Date.now()
      ) {
        throw new Error('Отправка запросов временно заблокирована из-за низкого Социального Кредита.');
      }
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

      try {
        setUsageStats((prev) => {
          const now = Date.now();
          const windowExpired = !prev.windowResetAt || prev.windowResetAt <= now;
          const weeklyExpired = !prev.weeklyResetAt || prev.weeklyResetAt <= now;
          return {
            ...prev,
            totalMessages: prev.totalMessages + 1,
            openRouterRequests:
              settings.provider === 'openrouter'
                ? prev.openRouterRequests + 1
                : prev.openRouterRequests,
            geminiRequests:
              settings.provider === 'gemini'
                ? prev.geminiRequests + 1
                : prev.geminiRequests,
            windowRequests: (windowExpired ? 0 : prev.windowRequests) + 1,
            windowResetAt: windowExpired ? now + WINDOW_DURATION_MS : prev.windowResetAt,
            weeklyRequests: (weeklyExpired ? 0 : prev.weeklyRequests) + 1,
            weeklyResetAt: weeklyExpired ? now + WEEK_DURATION_MS : prev.weeklyResetAt,
          };
        });

        const recentVoiceContext =
          !isEphemeralMode && !settings.incognitoMode
            ? messages
                .filter((m) => !m.isError && m.text.trim().length > 0)
                .slice(-19)
                .map((m) => ({ role: m.role, text: m.text }))
            : [];

        const activePluginsPrompt = buildActivePluginsPrompt(
          settings.enabledPlugins,
          settings.customPlugins
        );

        const response = await fetchChatWithApkFallback(
          {
            messages: [
              ...recentVoiceContext,
              {
                role: 'user',
                text: prompt,
                attachments: extraAttachments
                  ?.filter((att) => Boolean(att.dataUrl))
                  .map((att) => ({
                    name: att.name,
                    mimeType: att.mimeType,
                    dataUrl: att.dataUrl,
                  })),
              },
            ],
            provider: settings.provider,
            model: settings.model,
            customApiKey: settings.customApiKey,
            openRouterApiKey: settings.openRouterApiKey,
            openRouterModel: settings.openRouterModel,
            enableGrounding:
              settings.enableGrounding ||
              settings.enabledPlugins.includes('live-search'),
            deviceDateTime: new Date().toLocaleString(
              getLanguageMeta(settings.responseLanguage).bcp47
            ),
            systemInstruction: settings.systemInstruction,
            personalityPreset: settings.personalityPreset,
            nickname: settings.nickname,
            memoryFacts:
              !isEphemeralMode && !settings.incognitoMode && settings.memoryEnabled
                ? settings.memoryFacts.map((f) => f.text)
                : [],
            responseStyle: settings.responseStyle,
            responseLanguage: settings.responseLanguage,
            smarterMode: settings.smarterMode,
            humorMode: settings.humorMode,
            voicePersonaPrompt,
            temperature: settings.temperature,
            socialCredit: socialCreditRef.current.score,
            aiSuperpower: settings.aiSuperpower,
            activePluginsPrompt: activePluginsPrompt || undefined,
            userProfileContext:
              !isEphemeralMode && !settings.incognitoMode
                ? buildUserProfileContext(
                    extendedProfileRef.current,
                    tokenEconomyRef.current.regionId
                  )
                : undefined,
          },
          controller.signal
        );

        if (!response.ok) {
          let errText = `HTTP ${response.status}: ошибка ответа сервера.`;
          try {
            const errJson = await response.json();
            if (typeof errJson?.error === 'string' && errJson.error.trim()) {
              errText = errJson.error;
            }
          } catch {
            // Keep HTTP status fallback
          }
          throw new Error(errText);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Поток ответа сервера недоступен.');
        }

        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let accumulatedText = '';

        const parseLine = (rawLine: string) => {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) return;
          const dataStr = line.slice(5).trim();
          if (!dataStr || dataStr === '[DONE]') return;
          let parsed: { text?: string; error?: string };
          try {
            parsed = JSON.parse(dataStr);
          } catch {
            return;
          }
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.text) accumulatedText += parsed.text;
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const rawLine of lines) {
            parseLine(rawLine);
          }
        }
        if (buffer.trim()) parseLine(buffer);

        window.clearTimeout(timeoutId);

        if (!accumulatedText.trim()) {
          throw new Error('Модель вернула пустой ответ.');
        }

        setUsageStats((prev) => ({
          ...prev,
          estimatedChars: prev.estimatedChars + accumulatedText.length,
        }));

        return accumulatedText;
      } catch (err) {
        window.clearTimeout(timeoutId);
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw new Error('Таймаут ожидания ответа ИИ. Попробуйте ещё раз.');
        }
        throw err instanceof Error ? err : new Error('Ошибка при обращении к ИИ.');
      }
    },
    [settings]
  );

  const askAiWithOretmikCost = useCallback(
    async (
      cost: number,
      actionLabel: string,
      prompt: string,
      extraAttachments?: MediaAttachment[]
    ): Promise<string> => {
      if (!trySpendOretmiki(cost, actionLabel)) {
        throw new Error(
          `Недостаточно Оретмиков для «${actionLabel}» (нужно ${cost} Ор.).`
        );
      }
      try {
        return await askAiSingleTurn(prompt, extraAttachments);
      } catch (err) {
        refundOretmiki(cost);
        const msg =
          err instanceof Error ? err.message : 'Ошибка сервера ORETM AI.';
        throw new Error(`${msg} (${cost} Оретмик возвращён на баланс)`);
      }
    },
    [askAiSingleTurn, refundOretmiki, trySpendOretmiki]
  );

  const handleVoiceLiveTurn = useCallback(
    async (userText: string, cameraFrameDataUrl?: string): Promise<string> => {
      const target = {
        ephemeral: isEphemeralMode,
        incognito: settings.incognitoMode,
        sessionId: activeSession.id,
      };
      const cleanSpoken = userText.trim();
      if (cleanSpoken && !settings.incognitoMode) {
        setSettings((prev) => {
          const prevFirst = prev.voiceDictationHistory[0];
          if (
            prevFirst &&
            prevFirst.text === cleanSpoken &&
            Date.now() - prevFirst.createdAt < 4000
          ) {
            return prev;
          }
          return {
            ...prev,
            voiceDictationHistory: [
              {
                id: createId(),
                text: cleanSpoken,
                createdAt: Date.now(),
                persona: prev.voicePersona,
              },
              ...prev.voiceDictationHistory,
            ].slice(0, 40),
          };
        });
      }

      const attachmentsForTurn: MediaAttachment[] | undefined = cameraFrameDataUrl
        ? [
            {
              id: createId(),
              name: 'camera-live.jpg',
              mimeType: 'image/jpeg',
              size: cameraFrameDataUrl.length,
              dataUrl: cameraFrameDataUrl,
            },
          ]
        : undefined;

      const userMsg: ChatMessage = {
        id: createId(),
        role: 'user',
        text: userText,
        createdAt: Date.now(),
        attachments: attachmentsForTurn,
      };
      updateTargetMessages(target, (prev) => [...prev, userMsg]);

      const basePersonaPrompt = getVoicePersonaMeta(
        settings.voicePersona
      ).voicePromptStyle;
      const dictionaryHint =
        settings.voiceDictionary.length > 0
          ? ` Учитывай пользовательский словарь терминов/имён: ${settings.voiceDictionary
              .slice(0, 20)
              .map((d) =>
                d.pronunciation ? `${d.word} (${d.pronunciation})` : d.word
              )
              .join(', ')}.`
          : '';
      const voicePersonaPrompt = `${basePersonaPrompt}${dictionaryHint}`;

      const voiceReply = await askAiSingleTurn(
        userText,
        attachmentsForTurn,
        voicePersonaPrompt
      );
      const assistantMsg: ChatMessage = {
        id: createId(),
        role: 'model',
        text: voiceReply,
        createdAt: Date.now(),
      };
      updateTargetMessages(target, (prev) => [...prev, assistantMsg]);
      return voiceReply;
    },
    [
      activeSession.id,
      askAiSingleTurn,
      isEphemeralMode,
      settings.incognitoMode,
      settings.voiceDictionary,
      settings.voicePersona,
      updateTargetMessages,
    ]
  );

  const handleAiCameraAnalyze = useCallback(
    async ({
      dataUrl,
      mode,
      modeLabel,
      userQuestion,
      onStreamUpdate,
      signal,
    }: {
      dataUrl: string;
      mode: AiCameraMode;
      modeLabel: string;
      userQuestion: string;
      onStreamUpdate: (partialText: string, sources?: GroundingSource[]) => void;
      signal: AbortSignal;
    }): Promise<{ text: string; sources?: GroundingSource[] }> => {
      playFeedback(settings.hapticsAndSound);
      if (!trySpendOretmiki(ORETMIK_COSTS.aiCamera, 'ИИ-камера')) {
        throw new Error(
          `Недостаточно Оретмиков для ИИ-камеры (нужно ${ORETMIK_COSTS.aiCamera} Ор.).`
        );
      }
      const oretmikiCharged = true;

      const target = {
        ephemeral: isEphemeralMode,
        incognito: settings.incognitoMode,
        sessionId: activeSession.id,
      };

      const cameraAttachment: MediaAttachment = {
        id: createId(),
        name: `ai-camera-${mode}.jpg`,
        mimeType: 'image/jpeg',
        size: dataUrl.length,
        dataUrl,
      };

      const userMsg: ChatMessage = {
        id: createId(),
        role: 'user',
        text: userQuestion,
        cameraModeLabel: modeLabel,
        attachments: [cameraAttachment],
        createdAt: Date.now(),
      };

      const assistantMsgId = createId();
      const assistantPlaceholder: ChatMessage = {
        id: assistantMsgId,
        role: 'model',
        text: '',
        cameraModeLabel: modeLabel,
        createdAt: Date.now() + 1,
      };

      const cleanHistory = messages.filter((m) => !m.isError);
      const nextHistory = [...cleanHistory, userMsg];
      updateTargetMessages(target, () => [...nextHistory, assistantPlaceholder]);

      const recentContext = nextHistory.slice(-20).map((m, idx, arr) => ({
        role: m.role,
        text: m.text,
        attachments:
          idx === arr.length - 1
            ? m.attachments?.map((att) => ({
                name: att.name,
                mimeType: att.mimeType,
                dataUrl: att.dataUrl,
              }))
            : undefined,
      }));

      const controller = new AbortController();
      const onExternalAbort = () => controller.abort();
      signal.addEventListener('abort', onExternalAbort, { once: true });
      const timeoutId = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

      try {
        setUsageStats((prev) => {
          const now = Date.now();
          const windowExpired = !prev.windowResetAt || prev.windowResetAt <= now;
          const weeklyExpired = !prev.weeklyResetAt || prev.weeklyResetAt <= now;
          return {
            ...prev,
            totalMessages: prev.totalMessages + 1,
            openRouterRequests: prev.openRouterRequests + 1,
            windowRequests: (windowExpired ? 0 : prev.windowRequests) + 1,
            windowResetAt: windowExpired ? now + WINDOW_DURATION_MS : prev.windowResetAt,
            weeklyRequests: (weeklyExpired ? 0 : prev.weeklyRequests) + 1,
            weeklyResetAt: weeklyExpired ? now + WEEK_DURATION_MS : prev.weeklyResetAt,
          };
        });

        const activePluginsPrompt = buildActivePluginsPrompt(
          settings.enabledPlugins,
          settings.customPlugins
        );

        const response = await fetchChatWithApkFallback(
          {
            messages: recentContext,
            provider: settings.provider,
            model: settings.model,
            customApiKey: settings.customApiKey,
            openRouterApiKey: settings.openRouterApiKey,
            openRouterModel: settings.openRouterModel,
            preferOpenRouterVision: true,
            enableGrounding:
              settings.enableGrounding ||
              settings.enabledPlugins.includes('live-search'),
            deviceDateTime: new Date().toLocaleString(
              getLanguageMeta(settings.responseLanguage).bcp47
            ),
            systemInstruction: settings.systemInstruction,
            personalityPreset: settings.personalityPreset,
            nickname: settings.nickname,
            memoryFacts:
              !target.ephemeral && !target.incognito && settings.memoryEnabled
                ? settings.memoryFacts.map((f) => f.text)
                : [],
            projectInstruction:
              target.ephemeral || target.incognito ? undefined : activeProject?.instruction,
            responseStyle: settings.responseStyle,
            responseLanguage: settings.responseLanguage,
            smarterMode: settings.smarterMode,
            humorMode: settings.humorMode,
            temperature: settings.temperature,
            socialCredit: socialCreditRef.current.score,
            aiSuperpower: settings.aiSuperpower,
            activePluginsPrompt: activePluginsPrompt || undefined,
          },
          controller.signal
        );

        if (!response.ok) {
          let errText = `HTTP ${response.status}: ошибка анализа изображения.`;
          try {
            const errJson = await response.json();
            if (typeof errJson?.error === 'string' && errJson.error.trim()) {
              errText = errJson.error;
            }
          } catch {
            // keep status text
          }
          throw new Error(errText);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Поток ответа сервера недоступен.');
        }

        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let accumulatedText = '';
        let collectedSources: GroundingSource[] = [];
        let imgRafId: number | null = null;
        let lastImgCommitTs = 0;

        const flushImgUpdate = (force = false) => {
          const nowTsLocal = performance.now();
          if (!force && lastImgCommitTs > 0 && nowTsLocal - lastImgCommitTs < 40) {
            if (imgRafId === null) {
              imgRafId = window.requestAnimationFrame(() => {
                imgRafId = null;
                flushImgUpdate(false);
              });
            }
            return;
          }
          lastImgCommitTs = nowTsLocal;
          onStreamUpdate(accumulatedText, collectedSources);
          updateTargetMessages(target, (prev) =>
            prev.map((msg) =>
              msg.id === assistantMsgId ? { ...msg, text: accumulatedText } : msg
            )
          );
        };

        const processLine = (rawLine: string) => {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) return;
          const dataStr = line.slice(5).trim();
          if (!dataStr || dataStr === '[DONE]') return;
          let parsed: {
            text?: string;
            sources?: GroundingSource[];
            modelUsed?: string;
            error?: string;
          };
          try {
            parsed = JSON.parse(dataStr);
          } catch {
            return;
          }
          if (parsed.error) throw new Error(parsed.error);
          if (parsed.text) {
            accumulatedText += parsed.text;
            flushImgUpdate(false);
          }
          if (Array.isArray(parsed.sources) && parsed.sources.length > 0) {
            collectedSources = parsed.sources;
            onStreamUpdate(accumulatedText, collectedSources);
            updateTargetMessages(target, (prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId ? { ...msg, sources: collectedSources } : msg
              )
            );
          }
          if (parsed.modelUsed) {
            updateTargetMessages(target, (prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId ? { ...msg, modelUsed: parsed.modelUsed } : msg
              )
            );
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const rawLine of lines) {
            processLine(rawLine);
          }
        }
        if (buffer.trim()) processLine(buffer);
        if (imgRafId !== null) {
          window.cancelAnimationFrame(imgRafId);
          imgRafId = null;
        }
        if (accumulatedText) flushImgUpdate(true);

        window.clearTimeout(timeoutId);
        if (!accumulatedText.trim()) {
          throw new Error('Модель вернула пустой ответ по изображению.');
        }

        if (settings.notifyOnComplete) {
          playFeedback(settings.hapticsAndSound, 'done');
        }
        return { text: accumulatedText, sources: collectedSources };
      } catch (err) {
        window.clearTimeout(timeoutId);
        if (oretmikiCharged) {
          refundOretmiki(ORETMIK_COSTS.aiCamera);
        }
        const msg =
          err instanceof Error ? err.message : 'Не удалось распознать изображение.';
        updateTargetMessages(target, (prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, text: msg, isError: true, errorType: 'chat' } : m
          )
        );
        throw new Error(msg);
      } finally {
        window.clearTimeout(timeoutId);
        signal.removeEventListener('abort', onExternalAbort);
      }
    },
    [
      activeProject?.instruction,
      activeSession.id,
      isEphemeralMode,
      messages,
      refundOretmiki,
      settings,
      trySpendOretmiki,
      updateTargetMessages,
    ]
  );

  const handleOpenInCodeStudio = useCallback(
    (code: string, rawLang: string) => {
      playFeedback(settings.hapticsAndSound);
      const norm = rawLang.toLowerCase().trim();
      let language: CodeLanguage = 'html';
      let filename = 'index.html';

      if (norm === 'css' || norm === 'scss') {
        language = 'css';
        filename = 'style.css';
      } else if (
        norm === 'js' ||
        norm === 'javascript' ||
        norm === 'ts' ||
        norm === 'typescript' ||
        norm === 'jsx' ||
        norm === 'tsx'
      ) {
        language = 'javascript';
        filename = 'script.js';
      } else if (norm === 'py' || norm === 'python') {
        language = 'python';
        filename = 'main.py';
      }

      setCodeDraft({ language, code, filename });
      setActiveView('code-studio');
    },
    [settings.hapticsAndSound]
  );

  const handleAttachEditedPhotoToChat = useCallback(
    (attachment: MediaAttachment) => {
      playFeedback(settings.hapticsAndSound, 'done');
      setInputMode('chat');
      setAttachments((prev) => [...prev, attachment].slice(0, 4));
      setActiveView('chat');
    },
    [settings.hapticsAndSound]
  );

  const handleCreateNote = useCallback(
    (title: string, content: string, color: NoteColor, pinned: boolean) => {
      playFeedback(settings.hapticsAndSound, 'done');
      const now = Date.now();
      setNotes((prev) => [
        {
          id: createId(),
          title,
          content,
          color,
          pinned,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ]);
    },
    [settings.hapticsAndSound]
  );

  const handleUpdateNote = useCallback(
    (
      id: string,
      patch: Partial<Pick<KeepNote, 'title' | 'content' | 'color' | 'pinned'>>
    ) => {
      playFeedback(settings.hapticsAndSound);
      setNotes((prev) =>
        prev.map((note) =>
          note.id === id ? { ...note, ...patch, updatedAt: Date.now() } : note
        )
      );
    },
    [settings.hapticsAndSound]
  );

  const handleDeleteNote = useCallback(
    (id: string) => {
      playFeedback(settings.hapticsAndSound);
      setNotes((prev) => prev.filter((note) => note.id !== id));
    },
    [settings.hapticsAndSound]
  );

  const handleSendNoteToChat = useCallback(
    (promptText: string) => {
      setInputMode('chat');
      setActiveView('chat');
      void handleSendMessage(promptText);
    },
    [handleSendMessage]
  );

  const handleCreateScheduledTask = useCallback(
    (
      title: string,
      prompt: string,
      time: string,
      frequency: ScheduleFrequency
    ) => {
      playFeedback(settings.hapticsAndSound, 'done');
      setScheduledTasks((prev) => [
        {
          id: createId(),
          title,
          prompt,
          time,
          frequency,
          enabled: true,
          createdAt: Date.now(),
        },
        ...prev,
      ]);
    },
    [settings.hapticsAndSound]
  );

  const handleToggleScheduledTask = useCallback(
    (id: string) => {
      playFeedback(settings.hapticsAndSound);
      setScheduledTasks((prev) =>
        prev.map((task) =>
          task.id === id ? { ...task, enabled: !task.enabled } : task
        )
      );
    },
    [settings.hapticsAndSound]
  );

  const handleDeleteScheduledTask = useCallback(
    (id: string) => {
      playFeedback(settings.hapticsAndSound);
      setScheduledTasks((prev) => prev.filter((task) => task.id !== id));
    },
    [settings.hapticsAndSound]
  );

  const handleRunScheduledTask = useCallback(
    (task: ScheduledTask) => {
      if (isLoading) return;
      const now = Date.now();
      const today = getLocalDateKey();
      setScheduledTasks((prev) =>
        prev.map((item) =>
          item.id === task.id
            ? {
                ...item,
                lastRunAt: now,
                lastRunDate: today,
                enabled: item.frequency === 'once' ? false : item.enabled,
              }
            : item
        )
      );
      setInputMode('chat');
      if (messages.length > 0) {
        handleNewChat();
        setPendingScheduledPrompt(task.prompt);
      } else {
        setActiveView('chat');
        void handleSendMessage(task.prompt);
      }
    },
    [handleNewChat, handleSendMessage, isLoading, messages.length]
  );

  useEffect(() => {
    if (!pendingScheduledPrompt || isLoading) return;
    if (activeView !== 'chat' || messages.length > 0) return;
    const promptToRun = pendingScheduledPrompt;
    setPendingScheduledPrompt(null);
    void handleSendMessage(promptToRun);
  }, [activeView, handleSendMessage, isLoading, messages.length, pendingScheduledPrompt]);

  // Trigger enabled scheduled tasks when local HH:MM matches while app is open
  useEffect(() => {
    const checkDueTasks = () => {
      if (isLoading || showSplash) return;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const today = getLocalDateKey();
      const dayOfWeek = now.getDay(); // 0=Sun..6=Sat

      const due = scheduledTasks.find((task) => {
        if (!task.enabled || task.time !== currentHHMM) return false;
        if (task.lastRunDate === today) return false;
        if (task.frequency === 'weekdays' && (dayOfWeek === 0 || dayOfWeek === 6)) {
          return false;
        }
        if (task.frequency === 'weekly') {
          const createdDay = new Date(task.createdAt).getDay();
          if (dayOfWeek !== createdDay) return false;
        }
        return true;
      });

      if (due) {
        handleRunScheduledTask(due);
      }
    };

    const intervalId = window.setInterval(checkDueTasks, 30_000);
    return () => window.clearInterval(intervalId);
  }, [handleRunScheduledTask, isLoading, scheduledTasks, showSplash]);

  const handleSelectSessionWithPinCheck = useCallback(
    (sid: string) => {
      const targetSession = sessions.find((s) => s.id === sid);
      if (
        targetSession?.isLocked &&
        settings.securityPin &&
        !unlockedSessionIds.includes(sid)
      ) {
        setPinModalState({ mode: 'unlock', sessionId: sid });
        setPinModalDraft('');
        setPinModalError('');
        return;
      }
      if (settings.incognitoMode) {
        updateSettings({ incognitoMode: false });
      }
      setIsEphemeralMode(false);
      setEphemeralMessages([]);
      setActiveSessionId(sid);
      setActiveView('chat');
    },
    [
      sessions,
      settings.incognitoMode,
      settings.securityPin,
      unlockedSessionIds,
      updateSettings,
    ]
  );

  const handleToggleLockSession = useCallback(
    (sid: string) => {
      if (!settings.securityPin) {
        setSettingsInitialSubscreen('security');
        setIsSettingsOpen(true);
        return;
      }
      const targetSession = sessions.find((s) => s.id === sid);
      if (!targetSession) return;
      if (targetSession.isLocked) {
        setPinModalState({ mode: 'toggle-lock', sessionId: sid });
        setPinModalDraft('');
        setPinModalError('');
        return;
      }
      playFeedback(settings.hapticsAndSound);
      setSessions((prev) =>
        prev.map((s) => (s.id === sid ? { ...s, isLocked: true } : s))
      );
      setUnlockedSessionIds((prev) => prev.filter((id) => id !== sid));
    },
    [sessions, settings.hapticsAndSound, settings.securityPin]
  );

  const handleConfirmPinModal = () => {
    if (!pinModalState) return;
    if (pinModalDraft !== settings.securityPin) {
      setPinModalError(f.securityPinWrongError);
      return;
    }
    playFeedback(settings.hapticsAndSound, 'done');
    const { mode, sessionId } = pinModalState;
    if (mode === 'unlock') {
      setUnlockedSessionIds((prev) =>
        prev.includes(sessionId) ? prev : [...prev, sessionId]
      );
      if (settings.incognitoMode) {
        updateSettings({ incognitoMode: false });
      }
      setIsEphemeralMode(false);
      setEphemeralMessages([]);
      setActiveSessionId(sessionId);
      setActiveView('chat');
    } else {
      setSessions((prev) =>
        prev.map((s) => (s.id === sessionId ? { ...s, isLocked: false } : s))
      );
    }
    setPinModalState(null);
    setPinModalDraft('');
    setPinModalError('');
  };

  const isActiveSessionLocked =
    !settings.incognitoMode &&
    !isEphemeralMode &&
    Boolean(activeSession.isLocked) &&
    Boolean(settings.securityPin) &&
    !unlockedSessionIds.includes(activeSession.id);

  const drawerSharedProps = {
    isOpen: isDrawerOpen,
    onClose: () => setIsDrawerOpen(false),
    activeView,
    onSelectView: (view: MainView) => {
      playFeedback(settings.hapticsAndSound, 'tab');
      setStoreSubTabOverride(null);
      setActiveView(view);
    },
    activeInputMode: inputMode,
    onActivateSmartMode: (nextMode: InputMode) => {
      playFeedback(settings.hapticsAndSound);
      setInputMode(nextMode);
      setActiveView('chat');
    },
    onOpenImageStyles: () => {
      playFeedback(settings.hapticsAndSound);
      setSettingsInitialSubscreen('image-styles');
      setIsSettingsOpen(true);
    },
    onOpenAnimations: () => {
      playFeedback(settings.hapticsAndSound);
      setSettingsInitialSubscreen('animations');
      setIsSettingsOpen(true);
    },
    sessions,
    activeSessionId: activeSession.id,
    onSelectSession: handleSelectSessionWithPinCheck,
    onNewChat: () => handleNewChat(),
    onDeleteSession: handleDeleteSession,
    onClearAllChats: handleClearAllChats,
    onOpenCustomize: () => {
      setSettingsInitialSubscreen('customize');
      setIsSettingsOpen(true);
    },
    onOpenNews: () => {
      setSettingsInitialSubscreen('news');
      setIsSettingsOpen(true);
    },
    onOpenWhatsNew: () => {
      setSettingsInitialSubscreen('whats-new');
      setIsSettingsOpen(true);
    },
    onOpenSettings: () => {
      setSettingsInitialSubscreen('root');
      setIsSettingsOpen(true);
    },
    onOpenGoogleAuth: () => setIsAuthOpen(true),
    activeProfile,
    extendedProfile,
    libraryTotalCount,
    scheduledCount,
    projectsCount: projects.length,
    notesCount: notes.length,
    shoppingListCount: shoppingList.filter((i) => !i.checked).length,
    onRequestClearChat: (sessionId: string) => {
      playFeedback(settings.hapticsAndSound);
      setClearChatModalSessionId(sessionId);
    },
    refreshRateHz: settings.refreshRateHz,
    animationEffect: settings.animationEffect,
    hasSecurityPin: Boolean(settings.securityPin),
    unlockedSessionIds,
    onToggleLockSession: handleToggleLockSession,
    integrationMapsEnabled: settings.integrationMapsEnabled,
    integrationMusicEnabled: settings.integrationMusicEnabled,
    integrationShoppingEnabled: settings.integrationShoppingEnabled,
    integrationCodeStudioEnabled: settings.integrationCodeStudioEnabled,
    integrationNotesEnabled: settings.integrationNotesEnabled,
    incognitoMode: settings.incognitoMode,
    onToggleIncognito: () =>
      updateSettings({ incognitoMode: !settings.incognitoMode }),
    tokenBalance: tokenEconomy.balance,
    oretmikBalance: tokenEconomy.oretmiki,
    subscriptionTier: effectiveSubscriptionTier,
    socialCreditScore: socialCredit.score,
    unlockedOneShotSticker: socialCredit.unlockedOneShotSticker,
    unlockedFourthLobotryasBadge: socialCredit.unlockedFourthLobotryasBadge,
    dailyGiftAvailable: dailyGiftStatus.available,
    dailyGiftReward: dailyGiftStatus.rewardAmount,
    onClaimDailyGift: () => {
      handleClaimDailyGift();
    },
    onOpenAiCamera: () => {
      playFeedback(settings.hapticsAndSound);
      setIsAiCameraOpen(true);
    },
    season1Level: getSeason1Progress(season1PassState.xp).level,
    season1Actions: getSeason1ActionCount(
      season1PassState,
      season1PassState.premiumUnlocked || effectiveSubscriptionTier !== 'basic',
      new Date(nowTs)
    ),
    onOpenSeason1Pass: () => {
      playFeedback(settings.hapticsAndSound);
      setIsSeason1PassOpen(true);
    },
    onOpenStoreOretmiki: () => {
      playFeedback(settings.hapticsAndSound, 'tab');
      setStoreSubTabOverride('oretmiki');
      setActiveView('store');
    },
    onOpenIronCrateTeaser: () => {
      playFeedback(settings.hapticsAndSound);
      setIsIronCrateTeaserOpen(true);
    },
    activeAvatarFrameId: effectiveActiveAvatarFrameId,
    showCrown: isCrownEquippedVisible,
    focusSearchSignal: focusDrawerSearchSignal,
  };

  const handleConfirmClearChat = async (mode: 'full' | 'keep-topic') => {
    if (!clearChatModalSessionId || isClearingChatWithSummary) return;
    const targetId = clearChatModalSessionId;
    playFeedback(settings.hapticsAndSound, mode === 'keep-topic' ? 'done' : 'tap');
    handleStop();

    if (settings.incognitoMode) {
      setIncognitoMessages([]);
      setClearChatModalSessionId(null);
      return;
    }
    if (isEphemeralMode) {
      setEphemeralMessages([]);
      setClearChatModalSessionId(null);
      return;
    }

    const targetSession = sessionsRef.current.find((s) => s.id === targetId);
    if (!targetSession) {
      setClearChatModalSessionId(null);
      return;
    }

    if (mode === 'full') {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === targetId
            ? {
                ...s,
                title: 'Новый чат',
                topicMemoryNote: undefined,
                messages: [],
                updatedAt: Date.now(),
              }
            : s
        )
      );
      setClearChatModalSessionId(null);
      return;
    }

    // mode === 'keep-topic'
    setIsClearingChatWithSummary(true);
    const meaningful = targetSession.messages
      .filter((m) => !m.isError && m.text.trim().length > 0)
      .slice(-16);

    const fallbackTopic = (() => {
      const userLines = meaningful
        .filter((m) => m.role === 'user')
        .map((m) => m.text.trim())
        .slice(-3);
      if (userLines.length === 0) return targetSession.title || 'Предыдущая беседа';
      const joined = userLines.join(' · ');
      return joined.length > 180 ? `${joined.slice(0, 180)}…` : joined;
    })();

    let topicSummary = fallbackTopic;
    if (meaningful.length > 0) {
      try {
        const transcript = meaningful
          .map(
            (m) =>
              `${m.role === 'user' ? 'Пользователь' : 'Ассистент'}: ${m.text
                .trim()
                .slice(0, 400)}`
          )
          .join('\n');
        const summaryPrompt = `Кратко (в 2–3 предложениях, без заголовков) сформулируй главную тему, контекст и важные детали этого диалога, чтобы можно было продолжить обсуждение с чистого листа:\n\n${transcript}`;
        const aiSummary = await askAiSingleTurn(summaryPrompt);
        if (aiSummary && aiSummary.trim()) {
          topicSummary = aiSummary.trim().slice(0, 360);
        }
      } catch {
        // Fallback summary already prepared
      }
    }

    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              title: 'Новый чат',
              topicMemoryNote: topicSummary,
              messages: [],
              updatedAt: Date.now(),
            }
          : s
      )
    );

    if (settings.memoryEnabled && !settings.incognitoMode && !isEphemeralMode) {
      const factText = `Тема прошлого чата: ${topicSummary}`;
      setSettings((prev) => {
        if (prev.memoryFacts.some((f) => f.text === factText)) return prev;
        return {
          ...prev,
          memoryFacts: [
            { id: createId(), text: factText, createdAt: Date.now() },
            ...prev.memoryFacts,
          ].slice(0, 50),
        };
      });
    }

    setIsClearingChatWithSummary(false);
    setClearChatModalSessionId(null);
  };

  return (
    <LanguageProvider language={settings.responseLanguage}>
      <div
        data-app-shell="true"
        className={`cultural-canvas-bg h-[100dvh] w-full flex flex-col ${
          settings.desktopMode ? 'md:flex-row' : ''
        } ${
          scCatastropheOpen ? 'sc-catastrophe-shake' : ''
        } ${
          isUiShattered ? 'opacity-0 pointer-events-none' : 'opacity-100'
        } bg-[#F7F9FD] dark:bg-[#121318] text-[#1A1C22] dark:text-[#E6E1E5] overflow-hidden transition-[colors,opacity] duration-250 ease-out`}
      >
        {!settings.incognitoMode &&
          !settings.batterySaver60Hz &&
          (settings.specialChatTheme === 'new-year' ||
            ((tokenEconomy.ownedItemIds ?? []).includes(`animatedbg:${settings.animatedBgId}`) &&
              (settings.animatedBgScope === 'system' ||
                (settings.animatedBgScope === 'chat' && activeView === 'chat')))) && (
            <AnimatedBackdrop
              id={settings.specialChatTheme === 'new-year' ? 'new-year-snow' : settings.animatedBgId}
              className={
                settings.specialChatTheme === 'new-year'
                  ? 'fixed inset-0 z-20 pointer-events-none'
                  : 'fixed inset-0 z-0 pointer-events-none'
              }
              opacity={settings.specialChatTheme === 'new-year' ? 0.98 : 0.9}
            />
          )}
        <div aria-hidden="true" className="paper-grain-overlay" />

        {/* Persistent Docked Left Sidebar in Desktop Mode */}
        {settings.desktopMode && <NavigationDrawer {...drawerSharedProps} docked />}

        <div className="flex-1 min-w-0 flex flex-col h-[100dvh] overflow-hidden relative z-10">
        {/* Top App Bar (Material You Android 15) */}
        <AppHeader
          onOpenDrawer={() => {
            playFeedback(settings.hapticsAndSound);
            setIsDrawerOpen(true);
          }}
          onGoChat={() => setActiveView('chat')}
          onNewChat={() => handleNewChat()}
          onClearCurrentChat={() => {
            playFeedback(settings.hapticsAndSound);
            setClearChatModalSessionId(activeSession.id);
          }}
          hasMessages={messages.length > 0}
          logoShape={settings.logoShape}
          culturalTheme={culturalTheme}
          onOpenSettings={() => {
            playFeedback(settings.hapticsAndSound);
            setSettingsInitialSubscreen('root');
            setIsSettingsOpen(true);
          }}
          onOpenAuth={() => {
            playFeedback(settings.hapticsAndSound);
            setIsAuthOpen(true);
          }}
          onOpenProfile={() => {
            playFeedback(settings.hapticsAndSound);
            setActiveView('profile');
          }}
          activeProfile={activeProfile}
          extendedProfile={extendedProfile}
          desktopMode={settings.desktopMode}
          incognitoMode={settings.incognitoMode}
          onToggleIncognito={() =>
            updateSettings({ incognitoMode: !settings.incognitoMode })
          }
          isEphemeralMode={isEphemeralMode}
          onSwitchMemoryMode={handleSwitchMemoryMode}
          settings={settings}
          onUpdateSettings={updateSettings}
          brandMenuCloseRef={brandMenuCloseRef}
          onBrandMenuOpenChange={setIsBrandMenuOpen}
          onOpenModelSettings={() => {
            playFeedback(settings.hapticsAndSound);
            setSettingsInitialSubscreen('model');
            setIsSettingsOpen(true);
          }}
          dynamicMoodStatus={dynamicMoodStatus}
          activeAvatarFrameId={effectiveActiveAvatarFrameId}
          showCrown={isCrownEquippedVisible}
          onOpenFreibergRpg={() => {
            playFeedback(settings.hapticsAndSound, 'done');
            incrementSeason1Quest('freiberg_visit_1', 1);
            grantSeason1Xp(15);
            setFreibergRpgOpen(true);
          }}
        />

      {/* Main Viewport */}
      <main
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="relative z-10 flex-1 overflow-y-auto chat-scroll"
      >
        {activeView === 'library' && (
          <LibraryView
            sessions={sessions}
            items={library}
            onBackToChat={() => setActiveView('chat')}
            onOpenSession={handleSelectSessionWithPinCheck}
            onStartImageMode={() => {
              setInputMode('image');
              setActiveView('chat');
            }}
            onAddPrompt={(title, content) =>
              setLibrary((prev) => [
                {
                  id: createId(),
                  title,
                  content,
                  createdAt: Date.now(),
                  kind: 'prompt',
                },
                ...prev,
              ])
            }
            onDeleteItem={(id) =>
              setLibrary((prev) => prev.filter((item) => item.id !== id))
            }
            onUseInChat={(text) => {
              setInput(text);
              setActiveView('chat');
            }}
          />
        )}

        {(activeView === 'plans' || activeView === 'store') && (
          <PlansAndStoreView
            initialTab={
              storeSubTabOverride ?? (activeView === 'store' ? 'store' : 'plans')
            }
            onTabChange={(tab) => {
              if (tab === 'plans' || tab === 'store') {
                setStoreSubTabOverride(null);
                setActiveView(tab);
              } else {
                setStoreSubTabOverride(tab);
              }
            }}
            tokenEconomy={effectiveTokenEconomy}
            socialCredit={socialCredit}
            winterEventState={winterEventState}
            fortuneWheelState={fortuneWheelState}
            lootInventory={lootInventory}
            extendedProfile={extendedProfile}
            activeGoogleProfile={activeProfile}
            settings={settings}
            activeAvatarFrameId={effectiveActiveAvatarFrameId}
            isVipActive={isVipActive}
            isCrownUnlocked={isCrownUnlocked}
            isKebabThemeActive={settings.specialChatTheme === 'kebab-tea'}
            isNewYearThemeActive={settings.specialChatTheme === 'new-year'}
            onBackToChat={() => {
              setStoreSubTabOverride(null);
              setActiveView('chat');
            }}
            onClaimDailyGift={handleClaimDailyGift}
            onSelectRegion={handleSelectRegion}
            onCheckoutPlan={(tierId: SubscriptionTierId) => {
              playFeedback(settings.hapticsAndSound);
              setCheckoutSelection({ kind: 'plan', tierId });
              setIsPremiumOpen(true);
            }}
            onCheckoutPack={(pack: TokenPackMeta) => {
              playFeedback(settings.hapticsAndSound);
              setCheckoutSelection({ kind: 'pack', pack });
              setIsPremiumOpen(true);
            }}
            onCheckoutSelection={(selection) => {
              playFeedback(settings.hapticsAndSound);
              setCheckoutSelection(selection);
              setIsPremiumOpen(true);
            }}
            onBuyChestWithTokens={handleBuyChestWithTokens}
            onBuyJarWithTokens={handleBuyJarWithTokens}
            onOpenStoredChest={handleOpenStoredChest}
            onOpenStoredJar={handleOpenStoredJar}
            onBuyOretmikPackWithTokens={handleBuyOretmikPackWithTokens}
            onOpenIronCrateTeaser={() => {
              playFeedback(settings.hapticsAndSound);
              setIsIronCrateTeaserOpen(true);
            }}
            onBuyLuckBoosterWithTokens={handleBuyLuckBoosterWithTokens}
            onExchangeSocialCreditForLuck={handleExchangeSocialCreditForLuck}
            onClaimFreeLuckMinusPromo={handleClaimFreeLuckMinusPromo}
            onBuyBananaPromoWithTokens={handleBuyBananaPromoWithTokens}
            onBuyStoreBundle={handleBuyStoreBundle}
            onBuyOrEquipStoreItem={handleBuyOrEquipStoreItem}
            onRedeemPromocode={handleRedeemPromocode}
            onToggleKebabTheme={() =>
              updateSettings({
                specialChatTheme:
                  settings.specialChatTheme === 'kebab-tea'
                    ? null
                    : 'kebab-tea',
                chatBackgroundId: null,
                autoCountryStyle: false,
              })
            }
            onToggleNewYearTheme={() =>
              updateSettings({
                specialChatTheme:
                  settings.specialChatTheme === 'new-year'
                    ? null
                    : 'new-year',
                chatBackgroundId: null,
                autoCountryStyle: false,
              })
            }
            profileKey={profileId}
            isNewYearPlusActive={isNewYearPlusActive}
            onClaimNewYearGift={handleClaimNewYearGift}
          />
        )}

        {activeView === 'scheduled' && (
          <ScheduledTasksView
            tasks={scheduledTasks}
            onBackToChat={() => setActiveView('chat')}
            onCreateTask={handleCreateScheduledTask}
            onToggleTask={handleToggleScheduledTask}
            onRunTaskNow={handleRunScheduledTask}
            onDeleteTask={handleDeleteScheduledTask}
          />
        )}

        {activeView === 'projects' && (
          <ProjectsView
            projects={projects}
            activeProjectId={activeSession.projectId}
            onBackToChat={() => setActiveView('chat')}
            onCreateProject={(name, description, instruction) =>
              setProjects((prev) => [
                {
                  id: createId(),
                  name,
                  description,
                  instruction,
                  createdAt: Date.now(),
                },
                ...prev,
              ])
            }
            onDeleteProject={(id) =>
              setProjects((prev) => prev.filter((p) => p.id !== id))
            }
            onStartProjectChat={(projectId) => handleNewChat(projectId)}
          />
        )}

        {activeView === 'media-studio' && (
          <MediaStudioView
            sessions={sessions}
            onBackToChat={() => setActiveView('chat')}
            onAttachEditedPhotoToChat={handleAttachEditedPhotoToChat}
            onAskAiAboutMedia={askAiSingleTurn}
            onAskAiPhotoEnhance={(prompt, atts) =>
              askAiWithOretmikCost(
                ORETMIK_COSTS.photoEnhance,
                'Улучшение фото',
                prompt,
                atts
              )
            }
            oretmikBalance={tokenEconomy.oretmiki}
            onOpenStore={() => {
              setStoreSubTabOverride('oretmiki');
              setActiveView('store');
            }}
          />
        )}

        {activeView === 'code-studio' && (
          <CodeStudioView
            draft={codeDraft}
            onChangeDraft={setCodeDraft}
            onBackToChat={() => setActiveView('chat')}
            onAskAiForCode={(prompt) =>
              askAiWithOretmikCost(
                ORETMIK_COSTS.codeStudio,
                'Код в Code Studio',
                prompt
              )
            }
            oretmikBalance={tokenEconomy.oretmiki}
            onOpenStore={() => {
              setStoreSubTabOverride('oretmiki');
              setActiveView('store');
            }}
          />
        )}

        {activeView === 'notes' && (
          <NotesView
            notes={notes}
            onBackToChat={() => setActiveView('chat')}
            onCreateNote={handleCreateNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
            onSendNoteToChat={handleSendNoteToChat}
          />
        )}

        {activeView === 'shopping-list' && (
          <ShoppingListView
            items={shoppingList}
            regionId={tokenEconomy.regionId}
            onChangeItems={setShoppingList}
            onBackToChat={() => setActiveView('chat')}
            onAskAiForShopping={askAiSingleTurn}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            key={profileId}
            profile={extendedProfile}
            activeGoogleProfile={activeProfile}
            regionId={tokenEconomy.regionId}
            usageStats={usageStats}
            subscriptionTier={effectiveSubscriptionTier}
            tokenBalance={tokenEconomy.balance}
            oretmikBalance={tokenEconomy.oretmiki}
            socialCreditScore={socialCredit.score}
            unlockedOneShotSticker={socialCredit.unlockedOneShotSticker}
            unlockedFourthLobotryasBadge={socialCredit.unlockedFourthLobotryasBadge}
            fortuneWheelState={fortuneWheelState}
            winterEventState={winterEventState}
            activeAvatarFrameId={effectiveActiveAvatarFrameId}
            isVipActive={isVipActive}
            isCrownUnlocked={isCrownUnlocked}
            ownedItemIds={tokenEconomy.ownedItemIds}
            onToggleCrown={handleToggleCrown}
            onEquipProfileTheme={handleEquipProfileTheme}
            onEquipOrnament={handleEquipOrnament}
            onEquipNicknameColor={handleEquipNicknameColor}
            season1PassState={season1PassState}
            onOpenSeason1Pass={() => {
              playFeedback(settings.hapticsAndSound);
              setIsSeason1PassOpen(true);
            }}
            onOpenDepnutCasino={() => {
              playFeedback(settings.hapticsAndSound, 'done');
              setIsCasinoDepnutOpen(true);
            }}
            onTriggerBrokenSystem={handleTriggerBrokenSystem}
            onEquipAvatarFrame={handleEquipAvatarFrame}
            onCompleteFortuneSpin={handleCompleteFortuneSpin}
            onSelectFortuneTitle={handleSelectFortuneTitle}
            onFortuneInsufficientTokens={() =>
              setQuotaModalKind({
                type: 'tokens',
                required: FORTUNE_EXTRA_SPIN_COST,
                balance: tokenEconomy.balance,
                actionLabel: 'Дополнительное вращение Колеса Фортуны',
              })
            }
            onSaveProfile={handleSaveExtendedProfile}
            onSelectRegion={handleSelectRegion}
            onOpenGoogleAuth={() => setIsAuthOpen(true)}
            onOpenPlans={() => {
              setStoreSubTabOverride(null);
              setActiveView('plans');
            }}
            onOpenStore={() => {
              setStoreSubTabOverride(null);
              setActiveView('store');
            }}
            onOpenStoreOretmiki={() => {
              setStoreSubTabOverride('oretmiki');
              setActiveView('store');
            }}
            onOpenStoreStyle={() => {
              setStoreSubTabOverride('style');
              setActiveView('store');
            }}
            onOpenStoreChests={() => {
              setStoreSubTabOverride('chests');
              setActiveView('store');
            }}
            onOpenIronCrateTeaser={() => {
              playFeedback(settings.hapticsAndSound);
              setIsIronCrateTeaserOpen(true);
            }}
            lootInventory={lootInventory}
            onOpenStoredChest={handleOpenStoredChest}
            onOpenStoredJar={handleOpenStoredJar}
            onExchangeSocialCreditForLuck={handleExchangeSocialCreditForLuck}
            socialCreditTrackState={socialCreditTrackState}
            onClaimSocialCreditMilestone={handleClaimSocialCreditMilestone}
            onOpenFreibergRpg={() => {
              playFeedback(settings.hapticsAndSound, 'done');
              incrementSeason1Quest('freiberg_visit_1', 1);
              grantSeason1Xp(15);
              setFreibergRpgOpen(true);
            }}
            onOpenPromocodes={() => {
              setStoreSubTabOverride('promocodes');
              setActiveView('store');
            }}
            language={settings.responseLanguage}
            onChangeLanguage={(lang) => updateSettings({ responseLanguage: lang })}
            animatedBgId={settings.animatedBgId}
            animatedBgScope={
              (tokenEconomy.ownedItemIds ?? []).includes(`animatedbg:${settings.animatedBgId}`)
                ? settings.animatedBgScope
                : 'off'
            }
            shellStyle={settings.shellStyle}
            onToggleShellStyle={(shellStyle) => updateSettings({ shellStyle })}
            isNewYearThemeActive={settings.specialChatTheme === 'new-year'}
            onToggleNewYearTheme={() =>
              updateSettings({
                specialChatTheme:
                  settings.specialChatTheme === 'new-year' ? null : 'new-year',
                chatBackgroundId: null,
                autoCountryStyle: false,
              })
            }
            onChangeAnimatedBg={(animatedBgId, scope) => {
              const isOwned = (tokenEconomy.ownedItemIds ?? []).includes(
                `animatedbg:${animatedBgId}`
              );
              if (!isOwned && scope !== 'off') {
                setStoreSubTabOverride('style');
                setActiveView('store');
                return;
              }
              updateSettings({
                animatedBgId,
                ...(scope ? { animatedBgScope: scope } : {}),
              });
            }}
            onBackToChat={() => setActiveView('chat')}
          />
        )}

        {activeView === 'translator' && (
          <TranslatorView
            defaultTargetLanguage={
              settings.responseLanguage === 'ru' ? 'en' : settings.responseLanguage
            }
            voiceRate={settings.voiceRate}
            voicePitch={settings.voicePitch}
            voicePersona={settings.voicePersona}
            voiceModel={settings.voiceModel}
            onBackToChat={() => setActiveView('chat')}
            onAskAiTranslate={(prompt, atts) => {
              incrementSeason1Quest('ai_chat_3', 1);
              incrementSeason1Quest('ai_chat_15', 1);
              grantSeason1Xp(10);
              return askAiSingleTurn(prompt, atts);
            }}
            onOpenInChat={(text) => {
              setInput(text);
              setActiveView('chat');
            }}
          />
        )}

        {activeView === 'writer-studio' && (
          <WriterStudioView
            languageBcp47={getLanguageMeta(settings.responseLanguage).bcp47}
            voiceRate={settings.voiceRate}
            voicePitch={settings.voicePitch}
            voicePersona={settings.voicePersona}
            voiceModel={settings.voiceModel}
            onBackToChat={() => setActiveView('chat')}
            onAskAiWrite={(prompt) => askAiSingleTurn(prompt)}
            onSaveToNotes={(title, content) =>
              handleCreateNote(title, content, 'default', false)
            }
            onOpenInChat={(text) => {
              setInput(text);
              setActiveView('chat');
            }}
          />
        )}

        {activeView === 'plugins' && (
          <PluginsView
            enabledPlugins={settings.enabledPlugins}
            customPlugins={settings.customPlugins}
            isVipActive={isVipActive}
            onToggleBuiltInPlugin={(pluginId) => {
              playFeedback(settings.hapticsAndSound);
              const willEnable = !settings.enabledPlugins.includes(pluginId);
              if (willEnable) {
                grantSeason1Xp(10);
              }
              const nextEnabled = willEnable
                ? [...settings.enabledPlugins, pluginId]
                : settings.enabledPlugins.filter((id) => id !== pluginId);
              updateSettings({
                enabledPlugins: nextEnabled,
                ...(pluginId === 'live-search'
                  ? { enableGrounding: nextEnabled.includes('live-search') }
                  : {}),
              });
            }}
            onAddCustomPlugin={(draft) => {
              playFeedback(settings.hapticsAndSound, 'done');
              grantSeason1Xp(15);
              const item: CustomPluginItem = {
                ...draft,
                id: createId(),
                enabled: true,
                createdAt: Date.now(),
              };
              updateSettings({
                customPlugins: [item, ...settings.customPlugins],
              });
            }}
            onToggleCustomPlugin={(id) => {
              playFeedback(settings.hapticsAndSound);
              const target = settings.customPlugins.find((p) => p.id === id);
              if (target && !target.enabled) {
                grantSeason1Xp(10);
              }
              updateSettings({
                customPlugins: settings.customPlugins.map((p) =>
                  p.id === id ? { ...p, enabled: !p.enabled } : p
                ),
              });
            }}
            onDeleteCustomPlugin={(id) => {
              playFeedback(settings.hapticsAndSound);
              updateSettings({
                customPlugins: settings.customPlugins.filter((p) => p.id !== id),
              });
            }}
            onOpenMusicStudio={() => {
              playFeedback(settings.hapticsAndSound);
              setActiveView('music-studio');
            }}
            onBackToChat={() => setActiveView('chat')}
          />
        )}

        {activeView === 'music-studio' && (
          <MusicStudioView
            onBackToChat={() => setActiveView('chat')}
            onAskAiLyrics={(lyricsPrompt) =>
              askAiWithOretmikCost(
                ORETMIK_COSTS.musicTrack,
                'Создание трека в Музыкальной студии',
                lyricsPrompt
              )
            }
            onTrackCreated={() => grantSeason1Xp(20)}
            oretmikBalance={tokenEconomy.oretmiki}
            musicVolume={settings.soundEffectsEnabled ? settings.musicVolume : 0}
            onMusicVolumeChange={(nextVol) => updateSettings({ musicVolume: nextVol })}
            onOpenStore={() => {
              setStoreSubTabOverride('oretmiki');
              setActiveView('store');
            }}
          />
        )}

        {activeView === 'chat' && isActiveSessionLocked && (
          <div className="h-full flex items-center justify-center p-6">
            <div className="max-w-sm w-full rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-6 text-center space-y-4 shadow-[0_12px_36px_rgba(15,23,42,0.08)]">
              <div
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
              >
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  {f.securityPinUnlockTitle}
                </h2>
                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                  {activeSession.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPinModalState({ mode: 'unlock', sessionId: activeSession.id });
                  setPinModalDraft('');
                  setPinModalError('');
                }}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="w-full min-h-[46px] rounded-full text-sm font-semibold active:scale-[0.98] transition-transform"
              >
                {f.securityPinEnterLabel}
              </button>
            </div>
          </div>
        )}

        {activeView === 'chat' && !isActiveSessionLocked && (
          <>
            {messages.length === 0 ? (
              <WelcomeScreen
                onSelectPrompt={(prompt, opts) => handleSendMessage(prompt, opts)}
                activePersona={settings.oretmPersona}
                nickname={settings.nickname}
                isEphemeralMode={isEphemeralMode || settings.incognitoMode}
                incognitoMode={settings.incognitoMode}
                projectName={
                  isEphemeralMode || settings.incognitoMode
                    ? undefined
                    : activeProject?.name
                }
                desktopMode={settings.desktopMode}
                topicMemoryNote={activeSession.topicMemoryNote}
                onClearTopicMemory={() =>
                  setSessions((prev) =>
                    prev.map((s) =>
                      s.id === activeSession.id
                        ? { ...s, topicMemoryNote: undefined }
                        : s
                    )
                  )
                }
              />
            ) : (
              <div
                className={`mx-auto w-full px-3.5 sm:px-6 pt-4 pb-8 space-y-4 ${
                  settings.desktopMode ? 'max-w-4xl lg:max-w-5xl' : 'max-w-3xl'
                }`}
              >
                {settings.longChatOptimization && messages.length > visibleMessageLimit && (
                  <div className="flex justify-center pb-1">
                    <button
                      type="button"
                      onClick={() => {
                        playFeedback(settings.hapticsAndSound);
                        setVisibleMessageLimit((n) => n + settings.chatWindowSize);
                      }}
                      className="h-9 px-4 rounded-full bg-white dark:bg-[#1E2028] hover:bg-[#EDF3FC] dark:hover:bg-[#262936] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D8DCE6] shadow-xs active:scale-[0.96] transition-all"
                    >
                      {formatTemplate(f.showEarlierMessages, {
                        count: String(messages.length - visibleMessageLimit),
                      })}
                    </button>
                  </div>
                )}
                {(settings.longChatOptimization && messages.length > visibleMessageLimit
                  ? messages.slice(-visibleMessageLimit)
                  : messages
                ).map((msg, index, arr) => {
                  const isLast = index === arr.length - 1;
                  return (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      fontSize={settings.fontSize}
                      voiceRate={settings.voiceRate}
                      voicePitch={settings.voicePitch}
                      voicePersona={settings.voicePersona}
                      voiceModel={settings.voiceModel}
                      voiceLanguage={settings.voiceLanguage}
                      voiceDictionary={settings.voiceDictionary}
                      designSystem={settings.designSystem}
                      bubbleStyle={settings.bubbleStyle}
                      loadingStyle={settings.loadingStyle}
                      sendAnimation={settings.sendAnimation}
                      replyAnimation={settings.replyAnimation}
                      refreshRateHz={settings.refreshRateHz}
                      animationEffect={settings.animationEffect}
                      glassBlur={settings.glassBlur}
                      glowEffect={settings.glowEffect}
                      prettyEffects={settings.prettyEffects}
                      isStreaming={
                        isLoading &&
                        isLast &&
                        msg.role === 'model' &&
                        !isGeneratingImage &&
                        !msg.isVideoGenerating
                      }
                      isImageGenerating={
                        isLoading && isLast && msg.role === 'model' && isGeneratingImage
                      }
                      onRetry={msg.isError ? handleRetryLast : undefined}
                      onSaveToLibrary={
                        msg.role === 'model' && !msg.isError && !msg.isBetaNotice
                          ? handleSaveToLibrary
                          : undefined
                      }
                      onOpenInCodeStudio={handleOpenInCodeStudio}
                      onEditUserMessage={handleEditUserMessage}
                      onResendUserMessage={handleResendUserMessage}
                      onForwardUserMessage={setForwardingMessage}
                      onDeleteUserMessage={handleDeleteUserMessage}
                      onOpenQuoteCard={
                        msg.role === 'model' &&
                        !msg.isError &&
                        !msg.isBetaNotice &&
                        !msg.imageUrl &&
                        msg.text.trim().length > 0
                          ? setQuoteCardMessage
                          : undefined
                      }
                      onRegenerate={
                        msg.role === 'model' &&
                        !msg.isError &&
                        !msg.isBetaNotice &&
                        !msg.imageUrl &&
                        msg.text.trim().length > 0
                          ? handleRegenerateAssistantMessage
                          : undefined
                      }
                      onTransformMessage={
                        msg.role === 'model' &&
                        !msg.isError &&
                        !msg.isBetaNotice &&
                        !msg.imageUrl &&
                        msg.text.trim().length > 0
                          ? handleTransformAssistantMessage
                          : undefined
                      }
                    />
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Floating Scroll-to-Bottom FAB (Material You) */}
      <ScrollToBottomButton
        visible={showScrollBottom && activeView === 'chat' && !isActiveSessionLocked}
        onClick={() => {
          playFeedback(settings.hapticsAndSound);
          shouldAutoScrollRef.current = true;
          scrollToBottom('smooth');
          setShowScrollBottom(false);
        }}
      />

      {/* Bottom Floating Media Bar + Input Capsule (shown in Chat view) */}
      {activeView === 'chat' && !isActiveSessionLocked && (
        <div className="relative z-10">
          <ChatInput
            value={input}
            onChange={setInput}
            mode={inputMode}
            onSelectMode={(nextMode) => {
              playFeedback(settings.hapticsAndSound);
              setInputMode(nextMode);
            }}
            onOpenTool={(view) => {
              playFeedback(settings.hapticsAndSound);
              setActiveView(view);
            }}
            dailyQuota={dailyQuota}
            onOpenQuotaExhausted={(kind) => {
              playFeedback(settings.hapticsAndSound);
              setQuotaModalKind({ type: kind });
            }}
            onOpenPremium={() => {
              playFeedback(settings.hapticsAndSound);
              setCheckoutSelection({ kind: 'plan', tierId: 'premium' });
              setIsPremiumOpen(true);
            }}
            imageModel={settings.imageModel}
            onSelectImageModel={(imageModel) => updateSettings({ imageModel })}
            imageStylePreset={settings.imageStylePreset}
            onOpenImageStyles={() => {
              playFeedback(settings.hapticsAndSound);
              setSettingsInitialSubscreen('image-styles');
              setIsSettingsOpen(true);
            }}
            videoModel={settings.videoModel}
            onSelectVideoModel={(videoModel) => updateSettings({ videoModel })}
            banRemainingMs={banRemainingMs}
            banViolationCount={banState.violationCount}
            chatBannedRemainingMs={isHourlySocialBan ? socialCreditBanRemainingMs : 0}
            attachments={attachments}
            onAddAttachments={handleAddAttachments}
            onRemoveAttachment={handleRemoveAttachment}
            onSend={() => handleSendMessage()}
            onStop={handleStop}
            onOpenVoiceLive={() => {
              playFeedback(settings.hapticsAndSound);
              setIsVoiceLiveOpen(true);
            }}
            onOpenAiCamera={() => {
              playFeedback(settings.hapticsAndSound);
              setIsAiCameraOpen(true);
            }}
            desktopMode={settings.desktopMode}
            focusInputSignal={focusInputSignal}
            isLoading={isLoading}
            integrationMapsEnabled={settings.integrationMapsEnabled}
            integrationMusicEnabled={settings.integrationMusicEnabled}
            integrationShoppingEnabled={settings.integrationShoppingEnabled}
            integrationCodeStudioEnabled={settings.integrationCodeStudioEnabled}
            integrationNotesEnabled={settings.integrationNotesEnabled}
            tokenBalance={tokenEconomy.balance}
            oretmikBalance={tokenEconomy.oretmiki}
            voiceLanguage={settings.voiceLanguage}
            onOpenStore={() => {
              setStoreSubTabOverride(null);
              setActiveView('store');
            }}
            onOpenStoreOretmiki={() => {
              setStoreSubTabOverride('oretmiki');
              setActiveView('store');
            }}
            onOpenGames={() => {
              playFeedback(settings.hapticsAndSound);
              setIsGamesModalOpen(true);
            }}
            onOpenTemplates={() => {
              playFeedback(settings.hapticsAndSound);
              setIsTemplatesModalOpen(true);
            }}
            onQuickPrompt={(prompt) => handleSendMessage(prompt)}
            deepAnalysisEnabled={settings.deepAnalysisMode}
            onToggleDeepAnalysis={() =>
              updateSettings({ deepAnalysisMode: !settings.deepAnalysisMode })
            }
            artifactModeEnabled={settings.artifactMode}
            onToggleArtifactMode={() =>
              updateSettings({ artifactMode: !settings.artifactMode })
            }
          />
        </div>
      )}

      </div>

      {/* Slide-over Navigation Drawer */}
      <NavigationDrawer {...drawerSharedProps} />

      {/* Forward Message to Another Chat Sheet */}
      <ForwardChatSheet
        message={forwardingMessage}
        sessions={sessions}
        activeSessionId={activeSession.id}
        isEphemeralMode={isEphemeralMode || settings.incognitoMode}
        onClose={() => setForwardingMessage(null)}
        onForwardToSession={handleForwardToSession}
      />

      {/* Full-Screen Android 15 Material You Multi-Level Settings */}
      <SettingsScreen
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        isBlockingModalOpen={
          isAuthOpen ||
          isPremiumOpen ||
          Boolean(quotaModalKind) ||
          speciiEasterEggOpen ||
          triLobotryasaEggOpen ||
          ataturkEggOpen ||
          isSeason1PassOpen ||
          isCasinoDepnutOpen ||
          isIronCrateTeaserOpen ||
          scCatastropheOpen
        }
        initialSubscreen={settingsInitialSubscreen}
        settings={settings}
        onUpdateSettings={updateSettings}
        onStartNewChat={() => handleNewChat()}
        onOpenChatSearch={() => {
          setIsSettingsOpen(false);
          setIsDrawerOpen(true);
          setFocusDrawerSearchSignal((n) => n + 1);
        }}
        onSelectChatSession={handleSelectSessionWithPinCheck}
        activeProfile={activeProfile}
        extendedProfile={extendedProfile}
        onOpenProfile={() => setActiveView('profile')}
        onOpenGoogleAuth={() => setIsAuthOpen(true)}
        onSignOut={handleSignOut}
        onSignOutToAuth={handleSignOutToAuth}
        onDeleteAccount={handleDeleteAccount}
        onOpenPremium={() => {
          setCheckoutSelection({ kind: 'plan', tierId: 'premium' });
          setIsPremiumOpen(true);
        }}
        onClearAllChats={handleClearAllChats}
        onClearGeneratedImages={handleClearGeneratedImages}
        onDeleteAllData={handleDeleteAllData}
        sessions={sessions}
        library={library}
        projects={projects}
        notes={notes}
        usageStats={usageStats}
        dailyQuota={dailyQuota}
        onResetUsageStats={() => setUsageStats(createFreshUsage())}
        unlockedSessionIds={unlockedSessionIds}
        onToggleLockSession={handleToggleLockSession}
        tokenEconomy={effectiveTokenEconomy}
        onSelectRegion={handleSelectRegion}
        onOpenPlansOrStore={(tab) => {
          setStoreSubTabOverride(null);
          setActiveView(tab);
        }}
        onOpenAnimatedBgStore={() => {
          setIsSettingsOpen(false);
          setStoreSubTabOverride('style');
          setActiveView('store');
        }}
        onCheckoutPlan={(tierId) => {
          playFeedback(settings.hapticsAndSound);
          setCheckoutSelection({ kind: 'plan', tierId });
          setIsPremiumOpen(true);
        }}
        onCheckoutPack={(pack) => {
          playFeedback(settings.hapticsAndSound);
          setCheckoutSelection({ kind: 'pack', pack });
          setIsPremiumOpen(true);
        }}
        onClaimDailyGift={() => {
          handleClaimDailyGift();
        }}
        socialCredit={socialCredit}
        onRedeemPromocode={handleRedeemPromocode}
        lastLatencyMs={lastLatencyMs}
        avgLatencyMs={avgLatencyMs}
        latencyCount={latencyCount}
        onClearTemporaryCache={handleClearTemporaryCache}
        backActionRef={settingsBackRef}
        onDepthChange={setSettingsDepth}
        onTriggerAtaturkEasterEgg={handleTriggerAtaturkEasterEgg}
        activeAvatarFrameId={effectiveActiveAvatarFrameId}
        showCrown={isCrownEquippedVisible}
        onImportFullBackup={handleImportFullBackup}
      />

      {/* Google Account Sign-In Sheet */}
      <GoogleAuthSheet
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        savedProfiles={savedProfiles}
        activeProfile={activeProfile}
        onSelectProfile={handleSelectProfile}
        onSignInNew={handleSignInNewProfile}
        onRemoveProfile={handleRemoveProfile}
      />

      {/* Daily Quota / Insufficient Tokens or Oretmiki Dialog */}
      <QuotaExhaustedSheet
        modal={quotaModalKind}
        regionId={tokenEconomy.regionId}
        dailyGiftAvailable={dailyGiftStatus.available}
        dailyGiftReward={dailyGiftStatus.rewardAmount}
        onClaimDailyGift={() => {
          handleClaimDailyGift();
        }}
        onClose={() => setQuotaModalKind(null)}
        onOpenPremium={() => {
          setCheckoutSelection({ kind: 'plan', tierId: 'premium' });
          setIsPremiumOpen(true);
        }}
        onOpenStore={(subTab) => {
          setIsAiCameraOpen(false);
          setStoreSubTabOverride(subTab ?? null);
          setActiveView('store');
        }}
      />

      {/* Material You Checkout / Payment Unavailable Sheet */}
      <PremiumSheet
        isOpen={isPremiumOpen}
        onClose={() => setIsPremiumOpen(false)}
        selection={checkoutSelection}
        regionId={tokenEconomy.regionId}
        onOpenStoreView={(tab) => {
          setStoreSubTabOverride(null);
          setActiveView(tab);
        }}
      />

      {/* Fullscreen Gemini Live Voice & Vision Assistant */}
      <VoiceLiveOverlay
        isOpen={isVoiceLiveOpen}
        voiceRate={settings.voiceRate}
        voicePitch={settings.voicePitch}
        voicePersona={settings.voicePersona}
        voiceModel={settings.voiceModel}
        voiceLanguage={settings.voiceLanguage}
        voiceDictionary={settings.voiceDictionary}
        voiceAutoSendOnPause={settings.voiceAutoSendOnPause}
        onChangeVoicePersona={(voicePersona) => updateSettings({ voicePersona })}
        onClose={() => setIsVoiceLiveOpen(false)}
        onWriteMessage={() => {
          setIsVoiceLiveOpen(false);
          setActiveView('chat');
          setFocusInputSignal((n) => n + 1);
        }}
        onAskVoiceTurn={handleVoiceLiveTurn}
      />

      {/* Fullscreen AI Camera (Google Lens / Объектив Style) */}
      <AiCameraOverlay
        isOpen={isAiCameraOpen}
        fontSize={settings.fontSize}
        oretmikBalance={tokenEconomy.oretmiki}
        onOpenStoreOretmiki={() => {
          setIsAiCameraOpen(false);
          setStoreSubTabOverride('oretmiki');
          setActiveView('store');
        }}
        onClose={() => setIsAiCameraOpen(false)}
        onAnalyzeCapture={handleAiCameraAnalyze}
        onContinueInChat={() => {
          setIsAiCameraOpen(false);
          setActiveView('chat');
          shouldAutoScrollRef.current = true;
        }}
      />

      {/* 4-Digit Chat PIN Unlock Modal (Material You) */}
      <AnimatePresence>
        {pinModalState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={f.securityPinUnlockTitle}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="w-full max-w-xs rounded-[28px] bg-white dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    style={{
                      backgroundColor: 'var(--m3-accent-container)',
                      color: 'var(--m3-on-accent-container)',
                    }}
                    className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0"
                  >
                    <Lock className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                    {f.securityPinUnlockTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPinModalState(null);
                    setPinModalDraft('');
                    setPinModalError('');
                  }}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="block text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                  {f.securityPinEnterLabel}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  maxLength={4}
                  value={pinModalDraft}
                  onChange={(e) => {
                    setPinModalDraft(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setPinModalError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleConfirmPinModal();
                  }}
                  placeholder="••••"
                  className="w-full h-12 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.1] text-center font-mono text-xl tracking-[0.45em] focus:outline-none focus:ring-2 focus:ring-[var(--m3-accent)]"
                />
                {pinModalError && (
                  <p className="text-xs text-[#D93025] text-center">{pinModalError}</p>
                )}
              </div>

              <button
                type="button"
                onClick={handleConfirmPinModal}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="w-full min-h-[44px] rounded-full text-sm font-semibold active:scale-[0.98] transition-transform"
              >
                OK
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Per-Chat Clear Dialog (Full Clear vs Keep Topic Memory) */}
      <AnimatePresence>
        {clearChatModalSessionId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!isClearingChatWithSummary) setClearChatModalSessionId(null);
            }}
            className="fixed inset-0 z-[75] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Очистить этот чат"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }}
              transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    style={{
                      backgroundColor: 'var(--m3-accent-container)',
                      color: 'var(--m3-on-accent-container)',
                    }}
                    className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                  >
                    <Eraser className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                      Очистить этот чат
                    </h3>
                    <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                      Выберите способ очистки сообщений
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isClearingChatWithSummary}
                  onClick={() => setClearChatModalSessionId(null)}
                  aria-label="Закрыть"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-40"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={isClearingChatWithSummary}
                  onClick={() => handleConfirmClearChat('full')}
                  className="w-full min-h-[54px] px-4 py-3 rounded-[20px] bg-[#FDECEA]/85 hover:bg-[#FDECEA] dark:bg-[#49181C]/70 dark:hover:bg-[#49181C]/90 border border-[#D93025]/25 text-start flex items-center gap-3 active:scale-[0.98] m3-transition disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4 text-[#B3261E] dark:text-[#F2B8B5] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#8C1D18] dark:text-[#FFDAD6]">
                      Очистить полностью
                    </div>
                    <div className="text-[11px] text-[#8C1D18]/80 dark:text-[#FFDAD6]/80">
                      Удалит все сообщения и начнёт диалог с нуля
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isClearingChatWithSummary}
                  onClick={() => handleConfirmClearChat('keep-topic')}
                  style={{
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                    borderColor: 'var(--m3-accent)',
                  }}
                  className="w-full min-h-[54px] px-4 py-3 rounded-[20px] border text-start flex items-center gap-3 active:scale-[0.98] m3-transition disabled:opacity-65"
                >
                  <Brain className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">
                      {isClearingChatWithSummary
                        ? 'Сохраняю суть беседы...'
                        : 'Очистить чат, но оставить память о теме'}
                    </div>
                    <div className="text-[11px] opacity-80">
                      ИИ запомнит главную суть разговора в чистом чате
                    </div>
                  </div>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Secret /Специииии! Fullscreen Chat Easter Egg */}
      <AnimatePresence>
        {speciiEasterEggOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSpeciiEasterEggOpen(false)}
            className="fixed inset-0 z-[95] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 12, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="relative w-full max-w-lg rounded-[32px] p-5 sm:p-6 bg-[#131915] text-white border border-emerald-400/25 shadow-2xl flex flex-col items-center text-center gap-4 max-h-[92dvh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setSpeciiEasterEggOpen(false)}
                aria-label="Закрыть"
                className="absolute top-3.5 end-3.5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <img
                src="/assets/aistudio/file_00000000c61881f4bd1369c78c9f1934_66b09e6d.png"
                alt="СПЕЦИИИИИИИИ!!!"
                referrerPolicy="no-referrer"
                className="w-full max-h-[54vh] rounded-[24px] object-contain bg-black/40 border border-white/10"
              />

              <div className="space-y-1.5 px-2">
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-amber-300 drop-shadow">
                  СПЕЦИИИИИИИИ!!!
                </h2>
                <p className="text-2xl sm:text-3xl font-extrabold text-emerald-300">
                  斯皮伊伊普斯!
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSpeciiEasterEggOpen(false)}
                className="w-full h-12 rounded-full bg-emerald-400 text-emerald-950 font-bold text-sm hover:bg-emerald-300 active:scale-[0.98] transition-all"
              >
                Вернуться в чат
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Secret "Три Лоботряса" Fullscreen Easter Egg */}
      <TriLobotryasaModal
        isOpen={triLobotryasaEggOpen}
        onClose={() => setTriLobotryasaEggOpen(false)}
        buttonLabel="Вернуться в чат"
      />

      {/* Secret Mustafa Kemal Atatürk Historical Easter Egg */}
      <AtaturkEasterEggModal
        isOpen={ataturkEggOpen}
        alreadyClaimed={winterEventState.ataturkClaimed}
        onClose={() => setAtaturkEggOpen(false)}
      />

      {/* Season 1: Пробуждение ORETM Battle Pass Modal */}
      <SeasonPassModal
        isOpen={isSeason1PassOpen}
        onClose={() => setIsSeason1PassOpen(false)}
        passState={season1PassState}
        tokenBalance={tokenEconomy.balance}
        hasPaidSubscription={effectiveSubscriptionTier !== 'basic'}
        onClaimDailyXp={handleClaimSeason1DailyXp}
        onClaimQuest={handleClaimSeason1Quest}
        onClaimReward={handleClaimSeason1Reward}
        onBuyPremiumPass={handleBuySeason1Premium}
      />

      {/* Secret /depnut Casino ORETM (777) Modal */}
      <CasinoDepnutModal
        isOpen={isCasinoDepnutOpen}
        profileId={profileId}
        onClose={() => setIsCasinoDepnutOpen(false)}
        onEarnCoin={() => {
          const currSave = loadFreibergRpgSave(profileId);
          saveFreibergRpgSave(profileId, {
            ...currSave,
            coins: (currSave.coins ?? 0) + 1,
          });
          showSocialCreditToast(
            '777! +1 монетка зачислена в игру ORETM: Freiberg Quest!',
            'success'
          );
        }}
        onPlaySound={(kind) => playAppSound(kind)}
      />

      {/* Upcoming Event Teaser Modal: Железный Ящик (15 000 HP) */}
      <IronCrateTeaserModal
        isOpen={isIronCrateTeaserOpen}
        onClose={() => setIsIronCrateTeaserOpen(false)}
        unlockTargetTs={tokenEconomy.firstLaunchAt + 30 * 24 * 60 * 60 * 1000}
      />

      {/* Store Fullscreen Animated Chest Opening Modal */}
      <ChestOpeningModal
        drop={storeChestDrop}
        remainingInInventory={
          activeChestBatchTier
            ? lootInventory.chests[activeChestBatchTier] ?? 0
            : 0
        }
        onReveal={handleChestModalReveal}
        onOpenNext={handleOpenStoredChest}
        onClose={() => {
          pendingChestScRevealRef.current = null;
          setStoreChestDrop(null);
          setActiveChestBatchTier(null);
        }}
      />

      {/* Interactive Tap-to-Crack Glass Jar Modal */}
      <JarOpeningModal
        session={activeJarSession}
        onClose={() => setActiveJarSession(null)}
        onOpenNext={handleOpenStoredJar}
      />

      {/* Secret 8-bit Pixel RPG: ORETM Freiberg Quest */}
      <FreibergRpgModal
        open={freibergRpgOpen}
        profileId={profileId}
        musicVolume={settings.soundEffectsEnabled ? settings.musicVolume : 0}
        sfxVolume={
          settings.soundEffectsEnabled ? settings.sfxVolume : 0
        }
        onClose={() => setFreibergRpgOpen(false)}
        onFinalBossDefeated={handleFinalBossFreibergReward}
        onDenisExeDefeated={handleDenisExeReward}
      />

      {/* Chat Mini-Games Modal */}
      <ChatGamesModal
        isOpen={isGamesModalOpen}
        onClose={() => setIsGamesModalOpen(false)}
        onWinTokens={(amount, reason) =>
          handleAwardTokens(amount, `Мини-игра: ${reason}`, 'Победа в мини-игре ORETM AI')
        }
        onWinQuizRewards={handleWinQuizRewards}
        onPlayRound={() => {
          incrementSeason1Quest('minigame_1', 1);
          grantSeason1Xp(15);
        }}
      />

      {/* Quick Prompts Templates Modal */}
      <QuickPromptsModal
        isOpen={isTemplatesModalOpen}
        onClose={() => setIsTemplatesModalOpen(false)}
        onSendPrompt={(promptText) => {
          setIsTemplatesModalOpen(false);
          setInputMode('chat');
          setActiveView('chat');
          void handleSendMessage(promptText);
        }}
        onInsertPrompt={(promptText) => {
          setIsTemplatesModalOpen(false);
          setInputMode('chat');
          setActiveView('chat');
          setInput(promptText);
          setFocusInputSignal((n) => n + 1);
        }}
      />

      {/* Telegram Quote Card Generator Modal */}
      <QuoteCardModal
        message={quoteCardMessage}
        onClose={() => setQuoteCardMessage(null)}
      />

      {/* One-Time Material You First-Run Auth Card */}
      <WelcomeAuthCard
        isOpen={isWelcomeAuthOpen}
        logoShape={settings.logoShape}
        currentLanguage={settings.responseLanguage}
        onSelectLanguage={(responseLanguage) => {
          updateSettings({ responseLanguage });
        }}
        savedProfiles={savedProfiles}
        onSignInProfile={handleSignInNewProfile}
        onContinueAsGuest={() => {
          playFeedback(settings.hapticsAndSound);
          markOnboardingDone();
          if (activeProfile) {
            switchProfileContext(null);
          }
          setIsWelcomeAuthOpen(false);
        }}
      />

      {/* New Year Winter Startup Splash Screen */}
      <SplashScreen
        visible={showSplash}
        logoShape={settings.logoShape}
        onDismiss={() => {
          setShowSplash(false);
          try {
            if (localStorage.getItem(AUTH_ONBOARDING_DONE_KEY) !== '1') {
              setIsWelcomeAuthOpen(true);
            }
          } catch {
            // ignore
          }
        }}
      />

      {/* Social Credit & Promocodes Floating Toast */}
      <AnimatePresence>
        {socialCreditToast && (
          <motion.div
            key={socialCreditToast.id}
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            role="status"
            aria-live="polite"
            className="fixed top-[max(1rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-[115] w-[calc(100%-2rem)] max-w-md pointer-events-auto"
          >
            <div
              className={`rounded-2xl px-4 py-3 border shadow-xl backdrop-blur-xl flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold ${
                socialCreditToast.tone === 'danger'
                  ? 'bg-[#FCE8E6]/95 dark:bg-[#49181C]/95 border-[#D93025]/45 text-[#8C1D18] dark:text-[#FFDAD6]'
                  : socialCreditToast.tone === 'warning'
                  ? 'bg-amber-50/95 dark:bg-amber-950/90 border-amber-500/40 text-amber-900 dark:text-amber-100'
                  : socialCreditToast.tone === 'success'
                  ? 'bg-emerald-50/95 dark:bg-emerald-950/90 border-emerald-500/40 text-emerald-900 dark:text-emerald-100'
                  : 'bg-white/95 dark:bg-[#1B1D26]/95 border-black/10 dark:border-white/15 text-[#111318] dark:text-[#F0F2F8]'
              }`}
            >
              {socialCreditToast.scSoundKind && (
                <SyncScAudioOnMount kind={socialCreditToast.scSoundKind} />
              )}
              <div className="flex items-center gap-2.5 min-w-0">
                {(() => {
                  const text = socialCreditToast.text;
                  if (/\bVIP\b/i.test(text)) {
                    return <VipBrandIcon className="w-5 h-5 shrink-0" />;
                  }
                  if (/удач/i.test(text)) {
                    return <CloverLuckIcon className="w-5 h-5 text-emerald-500 shrink-0" />;
                  }
                  if (/(банк|оскол)/i.test(text)) {
                    return <GlassJarBrandIcon tier="dense" className="w-5 h-5 shrink-0" />;
                  }
                  if (/банан/i.test(text)) {
                    return <ChestBrandIcon tier="banana" className="w-5 h-5 shrink-0" />;
                  }
                  if (/(сезон\s*1|боевой пропуск)/i.test(text)) {
                    return <Season1PassIcon className="w-5 h-5 shrink-0" />;
                  }
                  if (/оретмик/i.test(text)) {
                    return <OretmikBrandIcon className="w-5 h-5 shrink-0" />;
                  }
                  if (/сундук/i.test(text)) {
                    return <ChestBrandIcon tier="bronze" className="w-5 h-5 shrink-0" />;
                  }
                  if (/Титул/i.test(text)) {
                    return <TitleBrandIcon className="w-5 h-5 shrink-0" />;
                  }
                  if (/Рамк/i.test(text)) {
                    return <FrameBrandIcon className="w-5 h-5 shrink-0" />;
                  }
                  if (/(жетон|\+\s*\d+\s*ж\.|\b\d+\s*ж\.)/i.test(text)) {
                    return <TokenBrandIcon className="w-5 h-5 shrink-0" />;
                  }
                  return <SocialCreditBrandIcon className="w-5 h-5 shrink-0" />;
                })()}
                <span className="leading-snug">{socialCreditToast.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setSocialCreditToast(null)}
                aria-label="Закрыть уведомление"
                className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Critical 6-Month Fullscreen Red Lock Screen (<= -10 000 000 000 000) */}
      {isCriticalSixMonthBan && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label="Доступ заблокирован"
          className="fixed inset-0 z-[130] bg-gradient-to-b from-[#4B090D] via-[#7A1016] to-[#3B0609] text-white flex items-center justify-center p-5 select-none"
        >
          <div className="w-full max-w-md rounded-[32px] bg-black/35 backdrop-blur-xl border border-red-300/30 p-6 sm:p-8 text-center space-y-5 shadow-2xl">
            <div className="w-20 h-20 rounded-3xl mx-auto bg-red-500/25 border border-red-300/40 flex items-center justify-center">
              <ShieldAlert className="w-10 h-10 text-red-200" />
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/30 border border-red-300/35 text-xs font-mono font-bold tabular-nums">
                  <SocialCreditBrandIcon className="w-4 h-4 shrink-0" />
                  <span>{formatSocialCreditScore(socialCredit.score)}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/45 border border-red-200/45 text-xs font-bold text-red-50">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Очень ужасная репутация</span>
                </div>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold leading-snug text-white">
                Вы потеряли всё уважение ИИ! Критический минус Социального Кредита. Доступ заблокирован на 6 месяцев
              </h2>
            </div>

            <div className="rounded-2xl bg-black/35 border border-red-300/25 px-4 py-3.5 space-y-1">
              <div className="text-xs uppercase tracking-wider text-red-200/80 font-semibold">
                Осталось до разблокировки
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-extrabold tabular-nums text-red-100">
                {formatLongBanCountdown(socialCreditBanRemainingMs)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Social Credit Milestone Celebratory / Alarm Banner */}
      <AnimatePresence>
        {scMilestoneBanner && (
          <motion.div
            key={scMilestoneBanner.id}
            initial={{ opacity: 0, y: -28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            role="status"
            aria-live="assertive"
            className="fixed top-[calc(max(1rem,env(safe-area-inset-top))+3.75rem)] left-1/2 -translate-x-1/2 z-[122] w-[calc(100%-1.75rem)] max-w-lg pointer-events-auto"
          >
            <SyncScAudioOnMount kind={scMilestoneBanner.soundKind} />
            <div
              className={`rounded-[24px] px-4 py-3.5 border-2 shadow-2xl backdrop-blur-xl flex items-start justify-between gap-3 ${
                scMilestoneBanner.tone === 'gold-green'
                  ? 'bg-gradient-to-r from-emerald-900/95 via-emerald-800/95 to-amber-700/95 border-amber-300/75 text-white'
                  : 'bg-gradient-to-r from-red-950/95 via-red-800/95 to-rose-900/95 border-red-300/80 text-white animate-pulse'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-black/25 border border-white/25 flex items-center justify-center shrink-0">
                  <SocialCreditBrandIcon className="w-6 h-6" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs sm:text-sm font-extrabold leading-snug">
                    {scMilestoneBanner.title}
                  </div>
                  <div className="text-[11px] font-semibold opacity-90">
                    {scMilestoneBanner.subtitle}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setScMilestoneBanner(null)}
                aria-label="Закрыть рубеж"
                className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/15 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Catastrophe Fullscreen Red Alarm (-999 999 999 999 Social Credit) */}
      <AnimatePresence>
        {scCatastropheOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="alertdialog"
            aria-modal="true"
            aria-label="Катастрофа Социального Кредита"
            className="fixed inset-0 z-[140] bg-gradient-to-b from-red-950 via-[#7F0909] to-black text-white flex items-center justify-center p-4 sm:p-6 select-none overflow-y-auto"
          >
            <SyncScAudioOnMount kind="down" />
            <motion.div
              initial={{ scale: 0.88, y: 18 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="w-full max-w-md rounded-[32px] bg-black/55 border-2 border-red-400/75 p-6 sm:p-7 text-center space-y-5 shadow-[0_0_60px_rgba(239,68,68,0.65)]"
            >
              <div className="w-20 h-20 rounded-3xl mx-auto bg-red-600/35 border-2 border-red-300/75 flex items-center justify-center animate-bounce">
                <ShieldAlert className="w-11 h-11 text-red-100" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/35 border border-red-300/50 text-xs font-mono font-extrabold tabular-nums text-red-100">
                  <SocialCreditBrandIcon className="w-4 h-4 shrink-0" />
                  <span>-999 999 999 999</span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-black leading-snug text-red-50">
                  КАТАСТРОФА! -999 999 999 999 СОЦИАЛЬНОГО КРЕДИТА! Миска риса и кошка-жена аннулированы навсегда!
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-amber-200">
                  Присвоен и экипирован особый титул профиля: «Враг Партии №1»
                </p>
              </div>

              <button
                type="button"
                onClick={() => setScCatastropheOpen(false)}
                className="w-full min-h-[48px] rounded-full bg-red-500 hover:bg-red-400 text-white font-extrabold text-sm shadow-lg active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Понял, сирена принята</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>

      {/* Secret /broken Interactive 3D/2D Shatter Physics Easter Egg */}
      <BrokenSystemOverlay
        isOpen={isBrokenSystemOpen}
        soundEnabled={settings.soundEffectsEnabled}
        onShatteredChange={setIsUiShattered}
        onComplete={handleCompleteBrokenSystem}
      />
    </LanguageProvider>
  );
}
