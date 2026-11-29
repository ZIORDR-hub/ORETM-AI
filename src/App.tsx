import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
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
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PHOTO_DAILY_LIMIT,
  VIDEO_DAILY_LIMIT,
  WEEK_DURATION_MS,
  WINDOW_DURATION_MS,
  type AppSettings,
  type ChatMessage,
  type ChatSession,
  type CodeDraft,
  type CodeLanguage,
  type DailyQuota,
  type FreeImageModelId,
  type GenerationBanState,
  type GroundingSource,
  type InputMode,
  type KeepNote,
  type LibraryItem,
  type MainView,
  type MapPlaceCard,
  type MediaAttachment,
  type ModelTier,
  type MusicTrackCard,
  type NoteColor,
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
  normalizeAnimationEffect,
  normalizeBlurAmount,
  normalizeBubbleStyle,
  normalizeDesignSystem,
  normalizeFontFamily,
  normalizeRefreshRateHz,
  normalizeReplyAnimation,
  normalizeSendAnimation,
} from './utils/appearanceEngine';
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
  PROMO_DAYS_TOTAL,
  TOKEN_COSTS,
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
  SOCIAL_CREDIT_TEMP_BAN_THRESHOLD,
  applyScorePenaltyWithBanCheck,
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
import { PlansAndStoreView } from './components/PlansAndStoreView';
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

const PROFILES_STORAGE_KEY = 'oretm_ai_profiles_v1';
const ACTIVE_PROFILE_STORAGE_KEY = 'oretm_ai_active_profile_v1';
const AUTH_ONBOARDING_DONE_KEY = 'oretm_ai_auth_onboarding_done_v1';
const CLIENT_TIMEOUT_MS = 27_000;
const IMAGE_CLIENT_TIMEOUT_MS = 33_000;

const DEFAULT_SETTINGS: AppSettings = {
  provider: 'gemini',
  model: 'gemini-3.5-flash-lite',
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
  autoCountryStyle: true,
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
  notifyOnComplete: true,
  incognitoMode: false,
  maskKeysInUi: false,
  lockHistoryOnSignOut: false,
  autoDeleteHistory: false,
  disablePromoRecommendations: false,
  batterySaver60Hz: false,
  longChatOptimization: true,
  chatWindowSize: 80,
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

function playFeedback(enabled: boolean, kind: 'tap' | 'done' = 'tap') {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(kind === 'done' ? [6, 20, 6] : 8);
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(kind === 'done' ? 660 : 480, ctx.currentTime);
    gain.gain.setValueAtTime(0.018, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 120);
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

function deriveSessionTitle(messages: ChatMessage[]): string {
  const firstUser = messages.find((m) => m.role === 'user');
  if (!firstUser) return 'Новый чат';
  const raw = firstUser.text.trim() || firstUser.attachments?.[0]?.name || 'Новый чат';
  return raw.length > 42 ? `${raw.slice(0, 42)}…` : raw;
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

    const rawModel = parsed.model as string | undefined;
    const normalizedModel: AppSettings['model'] =
      rawModel === 'gemini-3.5-pro' || rawModel === 'pro'
        ? 'gemini-3.5-pro'
        : rawModel === 'gemini-3.5-flash'
        ? 'gemini-3.5-flash'
        : 'gemini-3.5-flash-lite';

    const openRouterKey =
      typeof parsed.openRouterApiKey === 'string' ? parsed.openRouterApiKey : '';

    return {
      ...DEFAULT_SETTINGS,
      provider:
        parsed.provider === 'openrouter'
          ? 'openrouter'
          : parsed.provider === 'gemini'
          ? 'gemini'
          : openRouterKey
          ? 'openrouter'
          : 'gemini',
      model: normalizedModel,
      customApiKey: typeof parsed.customApiKey === 'string' ? parsed.customApiKey : '',
      openRouterApiKey: openRouterKey,
      openRouterModel:
        typeof parsed.openRouterModel === 'string' && parsed.openRouterModel.trim()
          ? parsed.openRouterModel
          : 'openrouter/free',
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
      autoCountryStyle: parsed.autoCountryStyle !== false,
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
        parsed.specialChatTheme === 'kebab-tea' ? 'kebab-tea' : null,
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

function loadSessionsForProfile(profileId: string): ChatSession[] {
  try {
    const raw = localStorage.getItem(getSessionsKey(profileId));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
          .filter(
            (s): s is ChatSession =>
              Boolean(s) && typeof s.id === 'string' && Array.isArray(s.messages)
          )
          .map((s) => ({
            ...s,
            isLocked: Boolean(s.isLocked),
            messages: s.messages.filter((m) => m && !m.isError && !m.isVideoGenerating),
          }));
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
}: AppHeaderProps) {
  const { language, t } = useI18n();
  const s = getSettingsI18n(language);
  const f = getFeatureI18n(language);
  const [brandMenuOpen, setBrandMenuOpen] = useState(false);
  const brandMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!brandMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        brandMenuRef.current &&
        !brandMenuRef.current.contains(e.target as Node)
      ) {
        setBrandMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBrandMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [brandMenuOpen]);

  const culturalLang = incognitoMode ? undefined : culturalTheme?.language;
  const isKazakhHeader = culturalLang === 'kk';
  const isMongolianHeader = culturalLang === 'mn';
  const isRussianHeader = culturalLang === 'ru';
  const culturalBadgeText =
    !incognitoMode && culturalTheme
      ? s.culturalThemes[culturalTheme.language]?.badge ?? culturalTheme.badgeText
      : null;

  return (
    <header className="m3-glass-bar shrink-0 sticky top-0 z-30 min-h-[calc(3.5rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] px-2.5 sm:px-5 py-1.5 bg-[#F7F9FD]/85 dark:bg-[#121318]/85 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.06] flex items-center relative">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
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
        <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0 min-w-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label={t.openMenu}
            className={`w-10 h-10 rounded-full items-center justify-center text-[#1A1C22] dark:text-[#F0F2F8] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-[0.94] transition-all shrink-0 ${
              desktopMode ? 'flex md:hidden' : 'flex'
            }`}
          >
            <Menu className="w-5 h-5" />
          </button>

          <div ref={brandMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setBrandMenuOpen((v) => !v)}
              aria-expanded={brandMenuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1.5 sm:gap-2 font-display text-[15px] sm:text-[17px] font-semibold tracking-tight text-[#111318] dark:text-[#F0F2F8] px-1.5 py-1 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.06] active:scale-[0.97] transition-all"
            >
              <OretmLogo size={28} withBadgeBackground shape={logoShape} />
              <span>ORETM AI</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 ${
                  brandMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {brandMenuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                  className="fixed sm:absolute start-3 sm:start-0 top-[calc(3.6rem+env(safe-area-inset-top))] sm:top-full sm:mt-2 w-[308px] max-w-[calc(100vw-24px)] max-h-[78dvh] overflow-y-auto chat-scroll rounded-[26px] bg-white dark:bg-[#1E2026] border border-black/[0.08] dark:border-white/[0.1] shadow-[0_16px_44px_rgba(15,23,42,0.18)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.62)] p-3 space-y-2.5 z-50"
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
                            : settings.provider === 'gemini' &&
                              settings.model === opt.model;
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
                              } else {
                                onUpdateSettings({
                                  provider: 'gemini',
                                  model: opt.model || 'gemini-3.5-flash-lite',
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
                className="hidden min-[390px]:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-black/[0.06] dark:border-white/[0.1] shadow-2xs"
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
          {hasMessages && onClearCurrentChat && (
            <button
              type="button"
              onClick={onClearCurrentChat}
              aria-label="Очистить этот чат"
              title="Очистить этот чат"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#EEF1F8] hover:bg-[#FDECEA] dark:bg-[#1E2028] dark:hover:bg-[#49181C]/70 border border-black/[0.06] dark:border-white/[0.07] text-[#5A5F72] hover:text-[#B3261E] dark:text-[#B5B8C5] dark:hover:text-[#F2B8B5] flex items-center justify-center active:scale-[0.94] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] shrink-0"
            >
              <Eraser className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onNewChat}
            aria-label={t.newChat}
            title={t.newChat}
            className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-10 w-9 sm:w-auto sm:px-3.5 rounded-full text-[13px] font-medium transition-all duration-200 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] whitespace-nowrap shrink-0 ${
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
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#EAEFF8] hover:bg-[#DFE6F4] dark:bg-[#1E2028] dark:hover:bg-[#282B36] border border-black/[0.06] dark:border-white/[0.07] text-[#323746] dark:text-[#D8DCE6] flex items-center justify-center active:scale-[0.94] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] shrink-0"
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
              className="rounded-full p-0.5 ring-2 ring-[var(--m3-accent)]/40 active:scale-[0.94] transition-all duration-200 focus-visible:outline-none shrink-0"
            >
              <UserAvatarDisplay
                name={
                  extendedProfile?.profilePrivate
                    ? 'П'
                    : extendedProfile?.displayName || activeProfile?.name || 'П'
                }
                avatarUrl={extendedProfile?.avatarUrl || activeProfile?.avatarUrl}
                presetAvatarId={extendedProfile?.presetAvatarId}
                sizeClass="w-8 h-8 sm:w-9 sm:h-9 text-xs"
                iconSizeClass="w-4 h-4"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full bg-white hover:bg-[#F2F5FC] dark:bg-[#222531] dark:hover:bg-[#2B2F3E] border border-black/[0.09] dark:border-white/[0.12] text-[#1A1C22] dark:text-[#F0F2F8] text-xs sm:text-[13px] font-medium shadow-xs active:scale-[0.95] transition-all duration-200 whitespace-nowrap shrink-0"
            >
              <GoogleLogo className="w-4 h-4 shrink-0" />
              <span className="hidden min-[380px]:inline">{t.signIn}</span>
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
    id: 'or-free',
    label: 'OpenRouter · Auto Free',
    provider: 'openrouter',
    openRouterModel: 'openrouter/free',
  },
  {
    id: 'or-gemini',
    label: 'OpenRouter · Gemini 2.0 Flash',
    provider: 'openrouter',
    openRouterModel: 'google/gemini-2.0-flash-exp:free',
  },
  {
    id: 'or-deepseek',
    label: 'OpenRouter · DeepSeek R1',
    provider: 'openrouter',
    openRouterModel: 'deepseek/deepseek-r1:free',
  },
  {
    id: 'gm-lite',
    label: 'Gemini 3.5 Flash Lite',
    provider: 'gemini',
    model: 'gemini-3.5-flash-lite',
  },
  {
    id: 'gm-flash',
    label: 'Gemini 3.5 Flash',
    provider: 'gemini',
    model: 'gemini-3.5-flash',
  },
  {
    id: 'gm-pro',
    label: 'Gemini 3.5 Pro',
    provider: 'gemini',
    model: 'gemini-3.5-pro',
  },
];

function getShortModelChipLabel(settings: AppSettings): string {
  if (settings.provider === 'openrouter') {
    const m = settings.openRouterModel || 'openrouter/free';
    if (m === 'openrouter/free') return 'OR · Free';
    const part = m.split('/').pop() || m;
    return part.replace(/:free$/i, '').slice(0, 18);
  }
  if (settings.model === 'gemini-3.5-pro') return 'Gemini Pro';
  if (settings.model === 'gemini-3.5-flash') return 'Gemini Flash';
  return 'Flash Lite';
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
  const [storeSubTabOverride, setStoreSubTabOverride] = useState<
    'plans' | 'store' | 'promocodes' | 'receipts' | null
  >(null);
  const [socialCreditToast, setSocialCreditToast] = useState<{
    id: number;
    text: string;
    tone: 'warning' | 'success' | 'danger' | 'neutral';
  } | null>(null);
  const socialCreditToastTimerRef = useRef<number | null>(null);

  const showSocialCreditToast = useCallback(
    (
      text: string,
      tone: 'warning' | 'success' | 'danger' | 'neutral' = 'neutral'
    ) => {
      if (socialCreditToastTimerRef.current) {
        window.clearTimeout(socialCreditToastTimerRef.current);
      }
      setSocialCreditToast({ id: Date.now(), text, tone });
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
    : activeSession.messages;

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
            title: deriveSessionTitle(nextMessages),
            messages: nextMessages,
            updatedAt: Date.now(),
          };
        })
      );
    },
    []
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

  useEffect(() => {
    if (activeView !== 'chat') {
      scrollContainerRef.current?.scrollTo({ top: 0 });
      setShowScrollBottom(false);
    }
  }, [activeView]);

  useEffect(() => {
    if (!speciiEasterEggOpen && !clearChatModalSessionId && !pinModalState) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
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
    clearChatModalSessionId,
    isClearingChatWithSummary,
    pinModalState,
  ]);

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

  // Multilingual shimmer splash screen on initial launch + one-time first-run auth card
  useEffect(() => {
    const hasDoneOnboarding = (() => {
      try {
        return localStorage.getItem(AUTH_ONBOARDING_DONE_KEY) === '1';
      } catch {
        return true;
      }
    })();

    const delayMs = hasDoneOnboarding ? 2400 : 3800;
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

  const refundTokens = useCallback((amount: number) => {
    if (amount <= 0) return;
    const now = Date.now();
    setTokenEconomy((prev) => {
      const nextBalance = prev.balance + amount;
      const planName = getPlanMeta(prev.subscriptionTier).name;
      const tx: TokenTransactionRecord = {
        id: createId(),
        receiptNumber: createReceiptNumber(now),
        type: 'refund',
        title: 'Автовозврат жетонов',
        subtitle: 'Компенсация при сбое или отмене генерации',
        deltaTokens: amount,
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
  }, []);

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
    playFeedback(settings.hapticsAndSound, 'done');
    setTokenEconomy((prev) => {
      const nextBalance = prev.balance + status.rewardAmount;
      const planName = getPlanMeta(prev.subscriptionTier).name;
      const tx: TokenTransactionRecord = {
        id: createId(),
        receiptNumber: createReceiptNumber(now),
        type: 'gift',
        title: `Ежедневный подарок (${status.nextPromoLabel})`,
        subtitle: 'Начисление по программе ежедневных бонусов',
        deltaTokens: status.rewardAmount,
        balanceAfter: nextBalance,
        createdAt: now,
        amountLabel: 'Подарок 0 €',
        planName,
      };
      return {
        ...prev,
        balance: nextBalance,
        lastDailyGiftAt: now,
        promoDaysClaimed: status.isPromoPeriod
          ? Math.min(PROMO_DAYS_TOTAL, prev.promoDaysClaimed + 1)
          : prev.promoDaysClaimed,
        totalGiftsClaimed: prev.totalGiftsClaimed + 1,
        transactions: [tx, ...(prev.transactions ?? [])].slice(0, 120),
      };
    });
    return { claimed: true, reward: status.rewardAmount };
  }, [settings.hapticsAndSound]);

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
        'Нарушение правил уважения! -15 Социального Кредита 📉',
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

      playFeedback(settings.hapticsAndSound, 'done');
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
    [settings.hapticsAndSound, showSocialCreditToast]
  );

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
        refundTokens(TOKEN_COSTS.video);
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
                  text: `Генерация видео (${selectedVideoLabel}) в бета-тесте: видео-серверы сейчас перегружены на бесплатном тарифе. Попытка и ${TOKEN_COSTS.video} жетонов возвращены на баланс`,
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
        refundTokens(TOKEN_COSTS.video);
        updateTargetMessages(target, (prev) =>
          prev.filter((msg) => msg.id !== assistantMsgId)
        );
      };
    },
    [refundTokens, refundVideoAttempt, updateTargetMessages]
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
        const response = await fetch('/api/image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: styledPrompt,
            imageModel: activeSettings.imageModel,
            width: 1024,
            height: 1024,
            openRouterApiKey: activeSettings.openRouterApiKey,
          }),
          signal: controller.signal,
        });

        window.clearTimeout(timeoutId);

        let data: {
          imageUrl?: string;
          mimeType?: string;
          caption?: string;
          error?: string;
          moderated?: boolean;
        } = {};
        try {
          data = await response.json();
        } catch {
          throw new Error(`HTTP ${response.status}: некорректный ответ сервера.`);
        }

        if (data.moderated) {
          refundPhotoAttempt();
          refundTokens(TOKEN_COSTS.image);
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

        if (!response.ok || !data.imageUrl) {
          throw new Error(
            data.error ||
              `HTTP ${response.status}: не удалось сгенерировать изображение.`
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
        refundTokens(TOKEN_COSTS.image);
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
                    text: `Таймаут ожидания: сервис генерации изображений не ответил вовремя. Попытка и ${TOKEN_COSTS.image} жетона возвращены на баланс.`,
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
            ? `${err.message} (${TOKEN_COSTS.image} жетона возвращены на баланс)`
            : `Ошибка генерации изображения. ${TOKEN_COSTS.image} жетона возвращены на баланс.`;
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
    [refundPhotoAttempt, refundTokens, registerNsfwViolation, updateTargetMessages]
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
          frameTags.map(async (tag) => {
            const resp = await fetch('/api/image', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                prompt: `${styledPrompt}, ${tag}, consistent character and scene`,
                imageModel: activeSettings.imageModel,
                width: 512,
                height: 512,
                openRouterApiKey: activeSettings.openRouterApiKey,
              }),
              signal: controller.signal,
            });
            const data = (await resp.json().catch(() => ({}))) as {
              imageUrl?: string;
              error?: string;
              moderated?: boolean;
            };
            return { ok: resp.ok, status: resp.status, data };
          })
        );

        window.clearTimeout(timeoutId);

        if (frameResults.some((r) => r.data.moderated)) {
          refundPhotoAttempt();
          refundTokens(TOKEN_COSTS.gif);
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
        refundTokens(TOKEN_COSTS.gif);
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
                    text: `Таймаут ожидания GIF: сервис не успел подготовить кадры вовремя. Попытка и ${TOKEN_COSTS.gif} жетона возвращены на баланс.`,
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
            ? `${err.message} (${TOKEN_COSTS.gif} жетона возвращены на баланс)`
            : `Ошибка генерации GIF-анимации. ${TOKEN_COSTS.gif} жетона возвращены на баланс.`;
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
    [refundPhotoAttempt, refundTokens, registerNsfwViolation, updateTargetMessages]
  );

  const streamAssistantResponse = useCallback(
    async (
      conversationHistory: ChatMessage[],
      assistantMsgId: string,
      activeSettings: AppSettings,
      target: { ephemeral: boolean; incognito?: boolean; sessionId: string },
      projectInstruction?: string,
      chatMode: 'chat' | 'map' | 'music' | 'shopping' = 'chat'
    ) => {
      const controller = new AbortController();
      abortControllerRef.current = controller;
      abortReasonRef.current = null;
      setIsLoading(true);
      setIsGeneratingImage(false);
      shouldAutoScrollRef.current = true;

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

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: payloadMessages,
            provider: activeSettings.provider,
            model: activeSettings.model,
            customApiKey: activeSettings.customApiKey,
            openRouterApiKey: activeSettings.openRouterApiKey,
            openRouterModel: activeSettings.openRouterModel,
            enableGrounding: activeSettings.enableGrounding,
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
            smarterMode: activeSettings.smarterMode,
            humorMode: activeSettings.humorMode,
            chatMode,
            temperature: activeSettings.temperature,
            socialCredit: socialCreditRef.current.score,
            userProfileContext:
              !target.ephemeral && !target.incognito
                ? buildUserProfileContext(
                    extendedProfileRef.current,
                    tokenEconomyRef.current.regionId
                  )
                : undefined,
          }),
          signal: controller.signal,
        });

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
        let collectedSources: GroundingSource[] = [];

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
            updateTargetMessages(target, (prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId ? { ...msg, text: accumulatedText } : msg
              )
            );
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

          if (resolvedMapCard || parsedSmart.musicCards || parsedSmart.shoppingCards) {
            updateTargetMessages(target, (prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId
                  ? {
                      ...msg,
                      modeTag: chatMode !== 'chat' ? chatMode : msg.modeTag,
                      mapCard: resolvedMapCard ?? msg.mapCard,
                      musicCards: parsedSmart.musicCards ?? msg.musicCards,
                      shoppingCards: parsedSmart.shoppingCards ?? msg.shoppingCards,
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
    async (overrideText?: string) => {
      const textToSend = (overrideText ?? input).trim();
      const activeAttachments = overrideText ? [] : attachments;
      if ((!textToSend && activeAttachments.length === 0) || isLoading) return;

      if (textToSend === '/Специииии!') {
        playFeedback(settings.hapticsAndSound);
        if (!overrideText) {
          setInput('');
          setAttachments([]);
        }
        setSpeciiEasterEggOpen(true);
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
                  text: 'Нарушение правил уважения! -15 Социального Кредита 📉. Ваш рейтинг упал до -100 или ниже — отправка сообщений и генерация заблокированы на 1 час.',
                  createdAt: nowCheck + 1,
                },
              ]);
            }
            return;
          }
        }
      }

      setActiveView('chat');
      playFeedback(settings.hapticsAndSound);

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
        if (!trySpendTokens(TOKEN_COSTS.video, 'Видеогенерация')) {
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
        const cost = shouldGenerateGif ? TOKEN_COSTS.gif : TOKEN_COSTS.image;
        const label = shouldGenerateGif ? 'Создать GIF' : 'Создать картинку';
        if (!trySpendTokens(cost, label)) {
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
        await streamAssistantResponse(
          nextHistory,
          assistantPlaceholder.id,
          settings,
          target,
          isEphemeralMode || settings.incognitoMode ? undefined : activeProject?.instruction,
          activeChatMode
        );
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
      trySpendTokens,
      updateTargetMessages,
      generateVideoResponse,
      generateGifResponse,
      generateImageResponse,
      streamAssistantResponse,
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
        const cost = shouldRetryGif ? TOKEN_COSTS.gif : TOKEN_COSTS.image;
        const label = shouldRetryGif ? 'Создать GIF' : 'Создать картинку';
        if (!trySpendTokens(cost, label)) {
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
      trySpendTokens,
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
        const cost = shouldGenerateGif ? TOKEN_COSTS.gif : TOKEN_COSTS.image;
        const label = shouldGenerateGif ? 'Создать GIF' : 'Создать картинку';
        if (!trySpendTokens(cost, label)) {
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
      trySpendTokens,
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
        const cost = shouldGenerateGif ? TOKEN_COSTS.gif : TOKEN_COSTS.image;
        const label = shouldGenerateGif ? 'Создать GIF' : 'Создать картинку';
        if (!trySpendTokens(cost, label)) {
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
      trySpendTokens,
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
      setInputMode('chat');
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

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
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
            enableGrounding: settings.enableGrounding,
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
            userProfileContext:
              !isEphemeralMode && !settings.incognitoMode
                ? buildUserProfileContext(
                    extendedProfileRef.current,
                    tokenEconomyRef.current.regionId
                  )
                : undefined,
          }),
          signal: controller.signal,
        });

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

  const askAiWithTokenCost = useCallback(
    async (
      cost: number,
      actionLabel: string,
      prompt: string,
      extraAttachments?: MediaAttachment[]
    ): Promise<string> => {
      if (!trySpendTokens(cost, actionLabel)) {
        throw new Error(
          `Недостаточно жетонов для «${actionLabel}» (нужно ${cost} ж.).`
        );
      }
      try {
        return await askAiSingleTurn(prompt, extraAttachments);
      } catch (err) {
        refundTokens(cost);
        const msg =
          err instanceof Error ? err.message : 'Ошибка сервера ORETM AI.';
        throw new Error(`${msg} (${cost} жетон возвращён на баланс)`);
      }
    },
    [askAiSingleTurn, refundTokens, trySpendTokens]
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

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: recentContext,
            provider: settings.provider,
            model: settings.model,
            customApiKey: settings.customApiKey,
            openRouterApiKey: settings.openRouterApiKey,
            openRouterModel: settings.openRouterModel,
            preferOpenRouterVision: true,
            enableGrounding: settings.enableGrounding,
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
          }),
          signal: controller.signal,
        });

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
            onStreamUpdate(accumulatedText, collectedSources);
            updateTargetMessages(target, (prev) =>
              prev.map((msg) =>
                msg.id === assistantMsgId ? { ...msg, text: accumulatedText } : msg
              )
            );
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
      settings,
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
    subscriptionTier: tokenEconomy.subscriptionTier,
    socialCreditScore: socialCredit.score,
    unlockedOneShotSticker: socialCredit.unlockedOneShotSticker,
    dailyGiftAvailable: dailyGiftStatus.available,
    dailyGiftReward: dailyGiftStatus.rewardAmount,
    onClaimDailyGift: () => {
      handleClaimDailyGift();
    },
    onOpenAiCamera: () => {
      playFeedback(settings.hapticsAndSound);
      setIsAiCameraOpen(true);
    },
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
        className={`cultural-canvas-bg h-[100dvh] w-full flex flex-col ${
          settings.desktopMode ? 'md:flex-row' : ''
        } bg-[#F7F9FD] dark:bg-[#121318] text-[#1A1C22] dark:text-[#E6E1E5] overflow-hidden transition-colors duration-250 ease-out`}
      >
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
          onOpenModelSettings={() => {
            playFeedback(settings.hapticsAndSound);
            setSettingsInitialSubscreen('model');
            setIsSettingsOpen(true);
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
            tokenEconomy={tokenEconomy}
            socialCredit={socialCredit}
            isKebabThemeActive={settings.specialChatTheme === 'kebab-tea'}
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
            onRedeemPromocode={handleRedeemPromocode}
            onToggleKebabTheme={() =>
              updateSettings({
                specialChatTheme:
                  settings.specialChatTheme === 'kebab-tea'
                    ? null
                    : 'kebab-tea',
                autoCountryStyle: false,
              })
            }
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
              askAiWithTokenCost(TOKEN_COSTS.photoEnhance, 'Улучшение фото', prompt, atts)
            }
            tokenBalance={tokenEconomy.balance}
            onOpenStore={() => {
              setStoreSubTabOverride(null);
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
              askAiWithTokenCost(TOKEN_COSTS.codeStudio, 'Код в Code Studio', prompt)
            }
            tokenBalance={tokenEconomy.balance}
            onOpenStore={() => {
              setStoreSubTabOverride(null);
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
            subscriptionTier={tokenEconomy.subscriptionTier}
            tokenBalance={tokenEconomy.balance}
            socialCreditScore={socialCredit.score}
            unlockedOneShotSticker={socialCredit.unlockedOneShotSticker}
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
            onOpenPromocodes={() => {
              setStoreSubTabOverride('promocodes');
              setActiveView('store');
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
            onAskAiTranslate={(prompt, atts) => askAiSingleTurn(prompt, atts)}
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
                onSelectPrompt={(prompt) => handleSendMessage(prompt)}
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
            onOpenStore={() => {
              setStoreSubTabOverride(null);
              setActiveView('store');
            }}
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
          speciiEasterEggOpen
        }
        initialSubscreen={settingsInitialSubscreen}
        settings={settings}
        onUpdateSettings={updateSettings}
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
        tokenEconomy={tokenEconomy}
        onSelectRegion={handleSelectRegion}
        onOpenPlansOrStore={(tab) => {
          setStoreSubTabOverride(null);
          setActiveView(tab);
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

      {/* Daily Quota / Insufficient Tokens Dialog */}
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
        onOpenStore={() => {
          setStoreSubTabOverride(null);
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

      {/* Multilingual Shimmer Welcome Splash Screen */}
      <SplashScreen visible={showSplash} logoShape={settings.logoShape} />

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
              <span className="leading-snug">{socialCreditToast.text}</span>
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
                  <span>信 {formatSocialCreditScore(socialCredit.score)}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/45 border border-red-200/45 text-xs font-bold text-red-50">
                  <span>Очень ужасная репутация ⚠️</span>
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
      </div>
    </LanguageProvider>
  );
}
