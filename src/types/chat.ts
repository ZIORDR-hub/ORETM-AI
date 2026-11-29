export type ModelTier = 'gemini-3.5-flash-lite' | 'gemini-3.5-flash' | 'gemini-3.5-pro';
export type ApiProvider = 'gemini' | 'openrouter';

export type OpenRouterModelId =
  | 'openrouter/free'
  | 'google/gemini-2.0-flash-exp:free'
  | 'meta-llama/llama-3.3-70b-instruct:free'
  | 'deepseek/deepseek-r1:free'
  | string;

export type InputMode = 'chat' | 'image' | 'video' | 'map' | 'music' | 'shopping' | 'gif';
export type ThemeMode = 'dark' | 'light' | 'system';
export type AccentPalette = 'blue' | 'green' | 'purple' | 'pink' | 'orange' | 'banana';
export type IconStyleOption = 'material-you' | 'tonal' | 'outlined';
export type LogoShapeOption = 'standard' | 'flower';
export type VoicePersonaId =
  | 'classic-woman'
  | 'man'
  | 'robot'
  | 'child'
  | 'spongebob'
  | 'patrick'
  | 'president'
  | 'british'
  | 'news-anchor'
  | 'whisper'
  | 'cyber-ai';

export type VoiceModelOption = 'live' | 'enhanced' | 'standard';

export interface VoiceDictionaryEntry {
  id: string;
  word: string;
  pronunciation?: string;
}

export interface VoiceDictationEntry {
  id: string;
  text: string;
  createdAt: number;
  persona?: VoicePersonaId;
}

export interface SecurityPasskeyItem {
  id: string;
  label: string;
  createdAt: number;
}

export interface SavedPasswordItem {
  id: string;
  site: string;
  username: string;
  password: string;
  createdAt: number;
}

export type ImageStylePresetId =
  | 'none'
  | 'custom'
  | 'stickers'
  | 'schema'
  | 'timeline'
  | 'anime'
  | 'graffiti'
  | 'graphics'
  | 'handdrawn'
  | 'pencil'
  | 'pen'
  | 'cartoon'
  | 'cutaway'
  | 'threeD'
  | 'upscale'
  | 'retro90s'
  | 'cyberpunk'
  | 'pixelart'
  | 'watercolor'
  | 'cinematic';

export type DesignSystemOption =
  | 'material-you'
  | 'ios-liquid-glass'
  | 'hyperos'
  | 'harmonyos';
export type BubbleStyleOption =
  | 'material-you'
  | 'messenger'
  | 'minimal'
  | 'glass'
  | 'soft'
  | 'sharp'
  | 'classic';
export type SendAnimationOption = 'slide' | 'pop' | 'fade-scale' | 'glide' | 'none';
export type ReplyAnimationOption =
  | 'fade-slide'
  | 'fade-scale'
  | 'type-glow'
  | 'pop'
  | 'none';
export type RefreshRateOption = 60 | 90 | 120 | 144;
export type AnimationEffectOption = 'soft' | 'pleasant' | 'smooth' | 'flat' | 'classic';

export type FreeImageModelId = 'flux' | 'flux-realism' | 'turbo';
export type PremiumImageModelId = 'imagen-3' | 'midjourney-6.1' | 'dall-e-3' | 'flux-pro-1.1';
export type ImageModelId = FreeImageModelId | PremiumImageModelId;
export type VideoModelId =
  | 'veo-2'
  | 'sora'
  | 'kling-1.6-pro'
  | 'runway-gen-3'
  | 'luma-dream-machine';

export type PersonalityPreset = 'balanced' | 'engineer' | 'editor' | 'teacher' | 'friend';
export type ResponseStyle = 'concise' | 'detailed' | 'friendly';
export type ResponseLanguage =
  | 'ru'
  | 'en'
  | 'zh'
  | 'zh-TW'
  | 'de'
  | 'tr'
  | 'ar'
  | 'uk'
  | 'pt'
  | 'kk'
  | 'uz'
  | 'es'
  | 'ky'
  | 'fr'
  | 'it'
  | 'ja'
  | 'ko'
  | 'pl'
  | 'nl'
  | 'hi'
  | 'id'
  | 'vi'
  | 'th'
  | 'sv'
  | 'cs'
  | 'ro'
  | 'el'
  | 'he'
  | 'az'
  | 'ka'
  | 'hy'
  | 'ms'
  | 'mn'
  | 'cy'
  | 'fa'
  | 'ga'
  | 'ps'
  | 'lb'
  | 'tt'
  | 'ne'
  | 'ug'
  | 'be'
  | 'bg'
  | 'da'
  | 'fi'
  | 'no'
  | 'hu'
  | 'sk'
  | 'hr'
  | 'sr'
  | 'bs'
  | 'et'
  | 'lv'
  | 'lt';
export type FontSizeOption = 'small' | 'medium' | 'large';
export type AppFontFamily =
  | 'standard'
  | 'mi-sans'
  | 'classic'
  | 'tech'
  | 'rounded'
  | 'elegant';
export type MainView =
  | 'chat'
  | 'library'
  | 'plans'
  | 'store'
  | 'scheduled'
  | 'projects'
  | 'media-studio'
  | 'code-studio'
  | 'notes'
  | 'shopping-list'
  | 'profile'
  | 'translator'
  | 'writer-studio';

export type ProfileInterestId =
  | 'study'
  | 'games'
  | 'coding'
  | 'music'
  | 'creativity';

export interface UserExtendedProfile {
  displayName: string;
  avatarUrl?: string;
  presetAvatarId?: string;
  age?: string;
  bio: string;
  interests: ProfileInterestId[];
  profilePrivate: boolean;
  registeredAt: number;
}

export type WriterStyleId = 'official' | 'friendly' | 'creative' | 'academic';
export type WriterTemplateId = 'email' | 'document' | 'poetry' | 'homework' | 'social';

export type NoteColor = 'default' | 'sky' | 'mint' | 'sand' | 'lavender' | 'coral';

export interface KeepNote {
  id: string;
  title: string;
  content: string;
  color: NoteColor;
  pinned?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface MediaAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
}

export interface MapPlaceCard {
  name: string;
  address: string;
  lat: number;
  lon: number;
  summary?: string;
}

export interface MusicTrackCard {
  title: string;
  artist: string;
  album?: string;
  mood?: string;
}

export interface ShoppingProductCard {
  name: string;
  store: string;
  priceRange?: string;
  note?: string;
  searchQuery?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: number;
  modeTag?: InputMode;
  attachments?: MediaAttachment[];
  imageUrl?: string;
  imageMimeType?: string;
  imagePrompt?: string;
  gifFrames?: string[];
  gifDataUrl?: string;
  mapCard?: MapPlaceCard;
  musicCards?: MusicTrackCard[];
  shoppingCards?: ShoppingProductCard[];
  sources?: GroundingSource[];
  modelUsed?: string;
  isError?: boolean;
  errorType?: 'chat' | 'image' | 'video' | 'gif';
  isVideoGenerating?: boolean;
  isBetaNotice?: boolean;
  cameraModeLabel?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  projectId?: string;
  isLocked?: boolean;
  topicMemoryNote?: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface ShoppingListItem {
  id: string;
  name: string;
  price: number | null;
  quantity: number;
  checked: boolean;
  createdAt: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  authProvider?: 'google' | 'email';
  avatarUrl?: string;
  avatarColor?: string;
  signedInAt?: number;
}

export interface MemoryFact {
  id: string;
  text: string;
  createdAt: number;
}

export interface LibraryItem {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  kind: 'answer' | 'prompt';
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  instruction: string;
  createdAt: number;
}

export type ScheduleFrequency = 'daily' | 'weekdays' | 'weekly' | 'once';

export interface ScheduledTask {
  id: string;
  title: string;
  prompt: string;
  time: string; // HH:MM
  frequency: ScheduleFrequency;
  enabled: boolean;
  createdAt: number;
  lastRunAt?: number;
  lastRunDate?: string; // YYYY-MM-DD local date
}

export interface UsageStats {
  totalMessages: number;
  openRouterRequests: number;
  geminiRequests: number;
  imagesGenerated: number;
  estimatedChars: number;
  lastResetAt: number;
  windowRequests: number;
  windowResetAt: number;
  weeklyRequests: number;
  weeklyResetAt: number;
}

export interface DailyQuota {
  date: string; // YYYY-MM-DD local calendar day
  photoRemaining: number;
  videoRemaining: number;
}

export interface GenerationBanState {
  violationCount: number;
  bannedUntil: number | null;
  lastViolationAt: number | null;
}

export const PHOTO_DAILY_LIMIT = 5;
export const VIDEO_DAILY_LIMIT = 2;

export const WINDOW_MESSAGE_LIMIT = 45;
export const WEEKLY_MESSAGE_LIMIT = 250;
export const WINDOW_DURATION_MS = 3 * 60 * 60 * 1000;
export const WEEK_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export type CodeLanguage = 'html' | 'css' | 'javascript' | 'python';

export interface CodeDraft {
  language: CodeLanguage;
  filename: string;
  code: string;
}

export interface AppSettings {
  provider: ApiProvider;
  model: ModelTier;
  customApiKey: string;
  openRouterApiKey: string;
  openRouterModel: OpenRouterModelId;
  enableGrounding: boolean;
  temperature: number;
  nickname: string;
  personalityPreset: PersonalityPreset;
  smarterMode: boolean;
  humorMode: boolean;
  systemInstruction: string;
  responseStyle: ResponseStyle;
  responseLanguage: ResponseLanguage;
  autoCountryStyle: boolean;
  memoryEnabled: boolean;
  memoryFacts: MemoryFact[];
  autoDetectImageCommand: boolean;
  imageModel: FreeImageModelId;
  imageStylePreset: ImageStylePresetId;
  customImageStyle: string;
  videoModel: VideoModelId;
  theme: ThemeMode;
  accentColor: AccentPalette;
  specialChatTheme?: 'kebab-tea' | null;
  iconStyle: IconStyleOption;
  logoShape: LogoShapeOption;
  fontSize: FontSizeOption;
  fontFamily: AppFontFamily;
  desktopMode: boolean;
  designSystem: DesignSystemOption;
  bubbleStyle: BubbleStyleOption;
  sendAnimation: SendAnimationOption;
  replyAnimation: ReplyAnimationOption;
  refreshRateHz: RefreshRateOption;
  animationEffect: AnimationEffectOption;
  glassBlur: boolean;
  blurAmount: number;
  glowEffect: boolean;
  paperGrain: boolean;
  prettyEffects: boolean;
  voiceAutoRead: boolean;
  voiceRate: number;
  voicePitch: number;
  voicePersona: VoicePersonaId;
  voiceModel: VoiceModelOption;
  voiceLanguage: 'auto' | ResponseLanguage;
  voiceDictionary: VoiceDictionaryEntry[];
  voiceDictationHistory: VoiceDictationEntry[];
  voiceBackgroundMode: boolean;
  voiceAutoSendOnPause: boolean;
  securityPin: string;
  securityPasskeys: SecurityPasskeyItem[];
  mfaAuthenticatorApp: boolean;
  mfaSmsEnabled: boolean;
  mfaSmsPhone: string;
  integrationMapsEnabled: boolean;
  integrationMusicEnabled: boolean;
  integrationShoppingEnabled: boolean;
  integrationCodeStudioEnabled: boolean;
  integrationNotesEnabled: boolean;
  integrationEmailConnected: boolean;
  integrationEmailAddress: string;
  integrationCalendarConnected: boolean;
  integrationContactsConnected: boolean;
  integrationWalletWaitlist: boolean;
  integrationPasswords: SavedPasswordItem[];
  hapticsAndSound: boolean;
  notifyOnComplete: boolean;
  incognitoMode: boolean;
  maskKeysInUi: boolean;
  lockHistoryOnSignOut: boolean;
  autoDeleteHistory: boolean;
  disablePromoRecommendations: boolean;
  batterySaver60Hz: boolean;
  longChatOptimization: boolean;
  chatWindowSize: 40 | 80 | 120;
}
