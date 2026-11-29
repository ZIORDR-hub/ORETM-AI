import type { ResponseLanguage } from '../types/chat';

export interface LanguageMeta {
  id: ResponseLanguage;
  nativeName: string;
  russianName: string;
  englishName: string;
  bcp47: string;
  rtl?: boolean;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { id: 'ru', nativeName: 'Русский', russianName: 'Русский', englishName: 'Russian', bcp47: 'ru-RU' },
  { id: 'en', nativeName: 'English', russianName: 'Английский', englishName: 'English', bcp47: 'en-US' },
  { id: 'zh', nativeName: '简体中文', russianName: 'Китайский Упрощённый', englishName: 'Chinese (Simplified)', bcp47: 'zh-CN' },
  { id: 'zh-TW', nativeName: '繁體中文', russianName: 'Китайский Традиционный', englishName: 'Chinese (Traditional)', bcp47: 'zh-TW' },
  { id: 'de', nativeName: 'Deutsch', russianName: 'Немецкий', englishName: 'German', bcp47: 'de-DE' },
  { id: 'tr', nativeName: 'Türkçe', russianName: 'Турецкий', englishName: 'Turkish', bcp47: 'tr-TR' },
  { id: 'ar', nativeName: 'العربية', russianName: 'Арабский', englishName: 'Arabic', bcp47: 'ar-SA', rtl: true },
  { id: 'uk', nativeName: 'Українська', russianName: 'Украинский', englishName: 'Ukrainian', bcp47: 'uk-UA' },
  { id: 'pt', nativeName: 'Português', russianName: 'Португальский', englishName: 'Portuguese', bcp47: 'pt-PT' },
  { id: 'kk', nativeName: 'Қазақша', russianName: 'Казахский', englishName: 'Kazakh', bcp47: 'kk-KZ' },
  { id: 'uz', nativeName: 'Oʻzbekcha', russianName: 'Узбекский', englishName: 'Uzbek', bcp47: 'uz-UZ' },
  { id: 'es', nativeName: 'Español', russianName: 'Испанский', englishName: 'Spanish', bcp47: 'es-ES' },
  { id: 'ky', nativeName: 'Кыргызча', russianName: 'Киргизский', englishName: 'Kyrgyz', bcp47: 'ky-KG' },
  { id: 'fr', nativeName: 'Français', russianName: 'Французский', englishName: 'French', bcp47: 'fr-FR' },
  { id: 'it', nativeName: 'Italiano', russianName: 'Итальянский', englishName: 'Italian', bcp47: 'it-IT' },
  { id: 'ja', nativeName: '日本語', russianName: 'Японский', englishName: 'Japanese', bcp47: 'ja-JP' },
  { id: 'ko', nativeName: '한국어', russianName: 'Корейский', englishName: 'Korean', bcp47: 'ko-KR' },
  { id: 'pl', nativeName: 'Polski', russianName: 'Польский', englishName: 'Polish', bcp47: 'pl-PL' },
  { id: 'nl', nativeName: 'Nederlands', russianName: 'Нидерландский', englishName: 'Dutch', bcp47: 'nl-NL' },
  { id: 'hi', nativeName: 'हिन्दी', russianName: 'Хинди', englishName: 'Hindi', bcp47: 'hi-IN' },
  { id: 'id', nativeName: 'Bahasa Indonesia', russianName: 'Индонезийский', englishName: 'Indonesian', bcp47: 'id-ID' },
  { id: 'vi', nativeName: 'Tiếng Việt', russianName: 'Вьетнамский', englishName: 'Vietnamese', bcp47: 'vi-VN' },
  { id: 'th', nativeName: 'ไทย', russianName: 'Тайский', englishName: 'Thai', bcp47: 'th-TH' },
  { id: 'sv', nativeName: 'Svenska', russianName: 'Шведский', englishName: 'Swedish', bcp47: 'sv-SE' },
  { id: 'cs', nativeName: 'Čeština', russianName: 'Чешский', englishName: 'Czech', bcp47: 'cs-CZ' },
  { id: 'ro', nativeName: 'Română', russianName: 'Румынский', englishName: 'Romanian', bcp47: 'ro-RO' },
  { id: 'el', nativeName: 'Ελληνικά', russianName: 'Греческий', englishName: 'Greek', bcp47: 'el-GR' },
  { id: 'he', nativeName: 'עברית', russianName: 'Иврит', englishName: 'Hebrew', bcp47: 'he-IL', rtl: true },
  { id: 'az', nativeName: 'Azərbaycan', russianName: 'Азербайджанский', englishName: 'Azerbaijani', bcp47: 'az-AZ' },
  { id: 'ka', nativeName: 'ქართული', russianName: 'Грузинский', englishName: 'Georgian', bcp47: 'ka-GE' },
  { id: 'hy', nativeName: 'Հայերեն', russianName: 'Армянский', englishName: 'Armenian', bcp47: 'hy-AM' },
  { id: 'ms', nativeName: 'Bahasa Melayu', russianName: 'Малайский', englishName: 'Malay', bcp47: 'ms-MY' },
  { id: 'mn', nativeName: 'Монгол хэл', russianName: 'Монгольский', englishName: 'Mongolian', bcp47: 'mn-MN' },
  { id: 'cy', nativeName: 'Cymraeg', russianName: 'Валлийский', englishName: 'Welsh', bcp47: 'cy-GB' },
  { id: 'fa', nativeName: 'فارسی', russianName: 'Персидский', englishName: 'Persian', bcp47: 'fa-IR', rtl: true },
  { id: 'ga', nativeName: 'Gaeilge', russianName: 'Ирландский', englishName: 'Irish', bcp47: 'ga-IE' },
  { id: 'ps', nativeName: 'پښتو', russianName: 'Пушту', englishName: 'Pashto', bcp47: 'ps-AF', rtl: true },
  { id: 'lb', nativeName: 'Lëtzebuergesch', russianName: 'Люксембургский', englishName: 'Luxembourgish', bcp47: 'lb-LU' },
  { id: 'tt', nativeName: 'Татарча', russianName: 'Татарский', englishName: 'Tatar', bcp47: 'tt-RU' },
  { id: 'ne', nativeName: 'नेपाली', russianName: 'Непальский', englishName: 'Nepali', bcp47: 'ne-NP' },
  { id: 'ug', nativeName: 'ئۇيغۇرچە', russianName: 'Уйгурский', englishName: 'Uyghur', bcp47: 'ug-CN', rtl: true },
  { id: 'be', nativeName: 'Беларуская', russianName: 'Белорусский', englishName: 'Belarusian', bcp47: 'be-BY' },
  { id: 'bg', nativeName: 'Български', russianName: 'Болгарский', englishName: 'Bulgarian', bcp47: 'bg-BG' },
  { id: 'da', nativeName: 'Dansk', russianName: 'Датский', englishName: 'Danish', bcp47: 'da-DK' },
  { id: 'fi', nativeName: 'Suomi', russianName: 'Финский', englishName: 'Finnish', bcp47: 'fi-FI' },
  { id: 'no', nativeName: 'Norsk', russianName: 'Норвежский', englishName: 'Norwegian', bcp47: 'nb-NO' },
  { id: 'hu', nativeName: 'Magyar', russianName: 'Венгерский', englishName: 'Hungarian', bcp47: 'hu-HU' },
  { id: 'sk', nativeName: 'Slovenčina', russianName: 'Словацкий', englishName: 'Slovak', bcp47: 'sk-SK' },
  { id: 'hr', nativeName: 'Hrvatski', russianName: 'Хорватский', englishName: 'Croatian', bcp47: 'hr-HR' },
  { id: 'sr', nativeName: 'Српски', russianName: 'Сербский', englishName: 'Serbian', bcp47: 'sr-RS' },
  { id: 'bs', nativeName: 'Bosanski', russianName: 'Боснийский', englishName: 'Bosnian', bcp47: 'bs-BA' },
  { id: 'et', nativeName: 'Eesti', russianName: 'Эстонский', englishName: 'Estonian', bcp47: 'et-EE' },
  { id: 'lv', nativeName: 'Latviešu', russianName: 'Латышский', englishName: 'Latvian', bcp47: 'lv-LV' },
  { id: 'lt', nativeName: 'Lietuvių', russianName: 'Литовский', englishName: 'Lithuanian', bcp47: 'lt-LT' },
];

const LANGUAGE_MAP: Record<ResponseLanguage, LanguageMeta> = SUPPORTED_LANGUAGES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ResponseLanguage, LanguageMeta>
);

export function getLanguageMeta(lang: ResponseLanguage): LanguageMeta {
  return LANGUAGE_MAP[lang] ?? SUPPORTED_LANGUAGES[0];
}

export function normalizeLanguage(raw: unknown): ResponseLanguage {
  if (typeof raw === 'string' && raw in LANGUAGE_MAP) {
    return raw as ResponseLanguage;
  }
  return 'ru';
}

export interface TranslationDict {
  // Header & top controls
  openMenu: string;
  newChat: string;
  settings: string;
  signIn: string;
  withGoogle: string;
  signInGoogle: string;

  // Memory & Quick Mode Bar
  withMemory: string;
  withoutMemory: string;
  ephemeralBanner: string;
  quickMenuTitle: string;
  quickModelLabel: string;
  smarterMode: string;
  smarterModeDesc: string;
  humorMode: string;
  humorModeDesc: string;
  allModelsSettings: string;

  // Splash & Welcome
  splashWelcome: string;
  welcomeGreeting: string;
  welcomeGreetingNamed: string; // uses {name}
  welcomeSubtitle: string;
  welcomeEphemeralSubtitle: string;
  welcomeProjectSubtitle: string; // uses {project}
  promptExplain: string;
  promptCode: string;
  promptImage: string;
  promptLetter: string;

  // Chat Input & Collapsible Toolbar
  askPlaceholder: string;
  imagePlaceholder: string;
  videoPlaceholder: string;
  photo: string;
  video: string;
  file: string;
  createImage: string;
  videoAi: string;
  mediaStudio: string;
  code: string;
  notes: string;
  quotaLeftToday: string; // uses {remaining} and {limit}
  premium: string;
  offlineNotice: string;
  scrollDown: string;
  openTools: string;
  hideTools: string;
  send: string;
  stop: string;

  // Navigation Drawer
  toolsSection: string;
  library: string;
  plans: string;
  scheduled: string;
  customizeOretm: string;
  projects: string;
  news: string;
  whatsNew: string;
  chatHistory: string;
  searchChats: string;
  nothingFound: string;
  chatsAppearHere: string;
  clearAllChats: string;
  clearAllConfirm: string;
  cancel: string;
  clear: string;
  chatTab: string;
  guestProfile: string;
  installApp: string;
  deleteChat: string;

  // Message Bubble & Actions
  sources: string;
  copy: string;
  copied: string;
  share: string;
  download: string;
  speak: string;
  stopSpeak: string;
  saveToLibrary: string;
  retry: string;
  editText: string;
  resend: string;
  forward: string;
  deleteMsg: string;
  saveAndSend: string;
  drawingImage: string;
  renderingVideo: string;

  // Settings & Language Picker
  settingsTitle: string;
  searchSettings: string;
  back: string;
  groupAccount: string;
  groupPersonalization: string;
  groupGeneral: string;
  groupNews: string;
  groupPrivacy: string;
  groupAbout: string;
  accountTitle: string;
  switchAccountTitle: string;
  upgradePremiumTitle: string;
  customizationTitle: string;
  customizeOretmTitle: string;
  generalTitle: string;
  modelAndApiTitle: string;
  usageLimitsTitle: string;
  voiceTitle: string;
  notificationsTitle: string;
  newsTitle: string;
  whatsNewTitle: string;
  chatPrivacyTitle: string;
  dataAccessTitle: string;
  personalizedAdsTitle: string;
  privacyPolicyTitle: string;
  securityTitle: string;
  storageTitle: string;
  historyDataTitle: string;
  aboutTitle: string;
  personalityAndStyle: string;
  presetBalanced: string;
  presetEngineer: string;
  presetEditor: string;
  presetTeacher: string;
  presetFriend: string;
  systemInstruction: string;
  systemInstructionPlaceholder: string;
  languageLabel: string;
  languageSearchPlaceholder: string;
  languageAiHint: string;
  appearanceLabel: string;
  themeSystem: string;
  themeDark: string;
  themeLight: string;
  nicknameLabel: string;
  nicknamePlaceholder: string;
  responseFormatLabel: string;
  styleConcise: string;
  styleDetailed: string;
  styleFriendly: string;
  textSizeLabel: string;
  sizeSmall: string;
  sizeMedium: string;
  sizeLarge: string;
}
