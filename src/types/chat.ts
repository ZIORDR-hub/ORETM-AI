export type ModelTier =
  | 'gemini-2.5-flash-lite'
  | 'gemini-2.5-flash'
  | 'gemini-2.5-pro'
  | 'gemini-3.5-flash-lite'
  | 'gemini-3.5-flash'
  | 'gemini-3.5-pro';
export type ApiProvider = 'pollinations' | 'gemini' | 'openrouter' | 'offline';

export type OpenRouterModelId =
  | 'openrouter/auto'
  | 'openrouter/free'
  | 'meta-llama/llama-3.3-70b-instruct:free'
  | 'deepseek/deepseek-r1:free'
  | string;

export type InputMode = 'chat' | 'image' | 'video' | 'map' | 'music' | 'shopping' | 'gif';
export type ThemeMode = 'dark' | 'light' | 'system';
export type AccentPalette = 'blue' | 'green' | 'purple' | 'pink' | 'orange' | 'banana' | 'frost' | 'crimson';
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
export type ShellStyleOption = 'dola-dark' | 'material-you' | 'liquid-glass';
export type BubbleRadiusOption = 'sharp' | 'standard' | 'smooth';
export type UiDensityOption = 'compact' | 'normal' | 'spacious';
export type AiDepthOption = 'fast' | 'balanced' | 'deep';
export type OretmPersonaId =
  | 'classic'
  | 'standard'
  | 'universal-genius'
  | 'programmer'
  | 'translator'
  | 'ziordr-comedian'
  | 'denis-geographer'
  | 'artem-astronomer'
  | 'toxic-critic'
  | 'mentor'
  | 'techno-genius'
  | 'philosopher';
export type SocialCreditSoundId = 'up' | 'high' | 'down' | 'custom';
export type AnimatedBgId =
  | 'aurora-live'
  | 'oneshot-rain'
  | 'space-particles'
  | 'hyperos-liquid'
  | 'freiberg-snow'
  | 'cyber-grid-live'
  | 'new-year-snow'
  | 'season1-neon-grid'
  | 'gemini-mesh'
  | 'cyberpunk-synth-rain'
  | 'golden-stardust'
  | 'emerald-pulse';
export type AnimatedBgScope = 'off' | 'profile' | 'chat' | 'system';
export type BubbleStyleOption =
  | 'material-you'
  | 'messenger'
  | 'minimal'
  | 'glass'
  | 'neon'
  | 'cyberpunk'
  | 'gradient'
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
  | 'elegant'
  | 'handwritten';
export type LoadingStyleOption = 'minimal' | 'neon-wave' | 'ziordr-pulse' | 'matrix';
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
  | 'writer-studio'
  | 'plugins'
  | 'music-studio';

export type AiSuperpowerId = 'flash' | 'universal' | 'architect' | 'rebel' | 'deepthink';

export type BuiltInPluginId =
  | 'music-studio'
  | 'live-search'
  | 'tutor-gdz'
  | 'social-guardian'
  | 'vip-cat'
  | 'sponsor-council';

export interface CustomPluginItem {
  id: string;
  name: string;
  icon: string;
  description: string;
  prompt: string;
  enabled: boolean;
  createdAt: number;
}

export type MusicGenreId =
  | 'phonk'
  | 'lofi'
  | 'pop'
  | 'cyberpunk'
  | 'rap'
  | 'turkish-beat';

export interface GeneratedMusicTrack {
  id: string;
  title: string;
  prompt: string;
  genre: MusicGenreId;
  bpm: number;
  lyrics: string;
  createdAt: number;
}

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
  crownEquipped?: boolean;
  activeProfileThemeId?: string | null;
  activeOrnamentId?: string | null;
  nicknameColorId?: string | null;
  registeredAt: number;
}

export type SoundPresetOption = 'material' | 'arcade' | 'crystal' | 'soft';

export type JarTierId = 'plain' | 'dense' | 'tinted' | 'titanium';

export interface ChestDropSummary {
  chestName: string;
  chestTier?:
    | 'bronze'
    | 'silver'
    | 'legendary'
    | 'banana'
    | 'chinese'
    | 'turkish'
    | 'kazakh'
    | 'spanish'
    | 'italian'
    | 'polish'
    | 'german'
    | 'greek'
    | 'portuguese'
    | 'romanian'
    | 'mongolian'
    | 'uzbek'
    | 'japanese'
    | 'malaysian'
    | 'indonesian'
    | 'panamanian';
  tokens: number;
  socialCredit: number;
  anthropics: number;
  oretmiki?: number;
  luckDelta?: number;
  title?: string;
  frameId?: string;
  profileThemeId?: string;
  profileThemeName?: string;
  ornamentId?: string;
  ornamentName?: string;
  crownUnlocked?: boolean;
  isEmptyConsolation?: boolean;
}

export interface JarDropSummary {
  jarTier: JarTierId;
  jarName: string;
  tokens: number;
  socialCredit: number;
  anthropics: number;
  oretmiki?: number;
  luckDelta: number;
  title?: string;
  frameId?: string;
  profileThemeId?: string;
  profileThemeName?: string;
  crownUnlocked?: boolean;
  isEmptyConsolation?: boolean;
  rarityLabel: string;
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

export interface LiveArtifactData {
  id: string;
  title: string;
  html: string;
  rawCode: string;
  language: 'html' | 'svg' | 'web';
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
  deepAnalysis?: boolean;
  artifactMode?: boolean;
  isThinking?: boolean;
  thinkingSteps?: string[];
  thinkingSummary?: string;
  thinkingDurationMs?: number;
  personaId?: OretmPersonaId;
  artifactData?: LiveArtifactData;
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
  specialChatTheme?: 'kebab-tea' | 'new-year' | null;
  iconStyle: IconStyleOption;
  logoShape: LogoShapeOption;
  fontSize: FontSizeOption;
  fontFamily: AppFontFamily;
  desktopMode: boolean;
  designSystem: DesignSystemOption;
  bubbleStyle: BubbleStyleOption;
  chatBackgroundId?: string | null;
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
  soundEffectsEnabled: boolean;
  soundPreset: SoundPresetOption;
  soundVolume: number;
  musicVolume: number;
  sfxVolume: number;
  socialCreditSoundId: SocialCreditSoundId;
  customSocialCreditSound: string | null;
  loadingStyle: LoadingStyleOption;
  shellStyle: ShellStyleOption;
  bubbleRadius: BubbleRadiusOption;
  uiDensity: UiDensityOption;
  animatedBgId: AnimatedBgId;
  animatedBgScope: AnimatedBgScope;
  aiDepth: AiDepthOption;
  oretmPersona: OretmPersonaId;
  autoChatTitles: boolean;
  notifyOnComplete: boolean;
  incognitoMode: boolean;
  maskKeysInUi: boolean;
  lockHistoryOnSignOut: boolean;
  autoDeleteHistory: boolean;
  disablePromoRecommendations: boolean;
  batterySaver60Hz: boolean;
  longChatOptimization: boolean;
  chatWindowSize: 40 | 80 | 120;
  aiSuperpower: AiSuperpowerId;
  enabledPlugins: BuiltInPluginId[];
  customPlugins: CustomPluginItem[];
  startWithNewChat?: boolean;
  newChatDefaultMode?: InputMode;
  deepAnalysisMode?: boolean;
  artifactMode?: boolean;
}
