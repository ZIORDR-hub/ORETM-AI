import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const REQUEST_TIMEOUT_MS = 35_000;
const OPENROUTER_TIMEOUT_MS = 30_000;

type ModelSelection =
  | 'gemini-2.5-flash-lite'
  | 'gemini-2.5-flash'
  | 'gemini-2.5-pro'
  | 'gemini-3.5-flash-lite'
  | 'gemini-3.5-flash'
  | 'gemini-3.5-pro';

const GEMINI_FALLBACK_CHAINS: Record<ModelSelection, string[]> = {
  'gemini-2.5-flash-lite': [
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash',
    'gemini-4-hydrogen',
    'gemini-3.5-flash-lite',
  ],
  'gemini-2.5-flash': [
    'gemini-2.5-flash',
    'gemini-4-hydrogen',
    'gemini-3.5-flash-lite',
  ],
  'gemini-2.5-pro': [
    'gemini-2.5-pro',
    'gemini-2.5-flash',
    'gemini-4-hydrogen',
    'gemini-3.5-flash-lite',
  ],
  'gemini-3.5-flash-lite': [
    'gemini-4-hydrogen',
    'gemini-3.5-flash-lite',
  ],
  'gemini-3.5-flash': [
    'gemini-4-hydrogen',
    'gemini-3.5-flash-lite',
  ],
  'gemini-3.5-pro': [
    'gemini-4-hydrogen',
    'gemini-3.5-flash-lite',
  ],
};

const OPENROUTER_DEFAULT_MODELS: Record<ModelSelection, string> = {
  'gemini-2.5-flash-lite': 'openrouter/free',
  'gemini-2.5-flash': 'openrouter/auto',
  'gemini-2.5-pro': 'meta-llama/llama-3.3-70b-instruct:free',
  'gemini-3.5-flash-lite': 'openrouter/free',
  'gemini-3.5-flash': 'openrouter/auto',
  'gemini-3.5-pro': 'meta-llama/llama-3.3-70b-instruct:free',
};

const OPENROUTER_VISION_MODELS: string[] = [
  'openrouter/auto',
  'google/gemma-3-27b-it:free',
  'qwen/qwen2.5-vl-72b-instruct:free',
  'meta-llama/llama-3.2-11b-vision-instruct:free',
  'openrouter/free',
];

const DEPRECATED_OPENROUTER_MODELS = new Set([
  'google/gemini-2.0-flash-thinking-exp:free',
  'google/gemini-exp-1206:free',
]);

const OPENROUTER_SEAMLESS_FALLBACK_CHAIN: string[] = [
  'google/gemini-2.0-flash-exp:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'qwen/qwen-2.5-72b-instruct:free',
  'openrouter/auto',
  'openrouter/free',
  'google/gemma-3-27b-it:free',
  'qwen/qwen2.5-vl-72b-instruct:free',
  'deepseek/deepseek-r1:free',
];

function normalizeOpenRouterModelId(raw: unknown, fallbackModel: string): string {
  if (typeof raw !== 'string' || !raw.trim()) return fallbackModel;
  const cleaned = raw.trim().replace(/:online$/, '');
  if (DEPRECATED_OPENROUTER_MODELS.has(cleaned)) {
    return 'google/gemini-2.0-flash-exp:free';
  }
  return cleaned;
}

const TEXT_ONLY_OPENROUTER_MODELS = new Set([
  'meta-llama/llama-3.3-70b-instruct:free',
  'deepseek/deepseek-r1:free',
]);

interface IncomingAttachment {
  name: string;
  mimeType: string;
  dataUrl: string;
}

interface HistoryMessage {
  role: 'user' | 'model';
  text: string;
  attachments?: IncomingAttachment[];
}

interface ChatRequestBody {
  messages?: HistoryMessage[];
  provider?: 'pollinations' | 'gemini' | 'openrouter' | 'offline';
  model?: ModelSelection | 'flash' | 'pro' | 'lite';
  customApiKey?: string;
  openRouterApiKey?: string;
  openRouterModel?: string;
  enableGrounding?: boolean;
  deviceDateTime?: string;
  systemInstruction?: string;
  personalityPreset?: 'balanced' | 'engineer' | 'editor' | 'teacher' | 'friend';
  nickname?: string;
  memoryFacts?: string[];
  projectInstruction?: string;
  responseStyle?: 'concise' | 'detailed' | 'friendly';
  responseLanguage?: string;
  smarterMode?: boolean;
  humorMode?: boolean;
  chatMode?: 'chat' | 'map' | 'music' | 'shopping';
  voicePersonaPrompt?: string;
  temperature?: number;
  preferOpenRouterVision?: boolean;
  userProfileContext?: string;
  socialCredit?: number;
  aiSuperpower?: 'flash' | 'universal' | 'architect' | 'rebel' | 'deepthink';
  aiDepth?: 'fast' | 'balanced' | 'deep';
  oretmPersona?:
    | 'classic'
    | 'standard'
    | 'universal-genius'
    | 'programmer'
    | 'translator'
    | 'ziordr-comedian'
    | 'mentor'
    | 'techno-genius'
    | 'philosopher'
    | 'denis-geographer'
    | 'artem-astronomer'
    | 'toxic-critic';
  deepAnalysis?: boolean;
  artifactMode?: boolean;
  activePluginsPrompt?: string;
}

const LANGUAGE_PROMPT_NAMES: Record<string, { russian: string; english: string; native: string }> = {
  ru: { russian: 'русский', english: 'Russian', native: 'Русский' },
  en: { russian: 'английский', english: 'English', native: 'English' },
  zh: { russian: 'китайский упрощённый', english: 'Chinese (Simplified)', native: '简体中文' },
  'zh-TW': { russian: 'китайский традиционный', english: 'Chinese (Traditional)', native: '繁體中文' },
  de: { russian: 'немецкий', english: 'German', native: 'Deutsch' },
  tr: { russian: 'турецкий', english: 'Turkish', native: 'Türkçe' },
  ar: { russian: 'арабский', english: 'Arabic', native: 'العربية' },
  uk: { russian: 'украинский', english: 'Ukrainian', native: 'Українська' },
  pt: { russian: 'португальский', english: 'Portuguese', native: 'Português' },
  kk: { russian: 'казахский', english: 'Kazakh', native: 'Қазақша' },
  uz: { russian: 'узбекский', english: 'Uzbek', native: 'Oʻzbekcha' },
  es: { russian: 'испанский', english: 'Spanish', native: 'Español' },
  ky: { russian: 'киргизский', english: 'Kyrgyz', native: 'Кыргызча' },
  fr: { russian: 'французский', english: 'French', native: 'Français' },
  it: { russian: 'итальянский', english: 'Italian', native: 'Italiano' },
  ja: { russian: 'японский', english: 'Japanese', native: '日本語' },
  ko: { russian: 'корейский', english: 'Korean', native: '한국어' },
  pl: { russian: 'польский', english: 'Polish', native: 'Polski' },
  nl: { russian: 'нидерландский', english: 'Dutch', native: 'Nederlands' },
  hi: { russian: 'хинди', english: 'Hindi', native: 'हिन्दी' },
  id: { russian: 'индонезийский', english: 'Indonesian', native: 'Bahasa Indonesia' },
  vi: { russian: 'вьетнамский', english: 'Vietnamese', native: 'Tiếng Việt' },
  th: { russian: 'тайский', english: 'Thai', native: 'ไทย' },
  sv: { russian: 'шведский', english: 'Swedish', native: 'Svenska' },
  cs: { russian: 'чешский', english: 'Czech', native: 'Čeština' },
  ro: { russian: 'румынский', english: 'Romanian', native: 'Română' },
  el: { russian: 'греческий', english: 'Greek', native: 'Ελληνικά' },
  he: { russian: 'иврит', english: 'Hebrew', native: 'עברית' },
  az: { russian: 'азербайджанский', english: 'Azerbaijani', native: 'Azərbaycan' },
  ka: { russian: 'грузинский', english: 'Georgian', native: 'ქართული' },
  hy: { russian: 'армянский', english: 'Armenian', native: 'Հայերեն' },
  ms: { russian: 'малайский', english: 'Malay', native: 'Bahasa Melayu' },
  mn: { russian: 'монгольский', english: 'Mongolian', native: 'Монгол хэл' },
  cy: { russian: 'валлийский', english: 'Welsh', native: 'Cymraeg' },
  fa: { russian: 'персидский', english: 'Persian', native: 'فارسی' },
  ga: { russian: 'ирландский', english: 'Irish', native: 'Gaeilge' },
  ps: { russian: 'пушту', english: 'Pashto', native: 'پښتو' },
  lb: { russian: 'люксембургский', english: 'Luxembourgish', native: 'Lëtzebuergesch' },
  tt: { russian: 'татарский', english: 'Tatar', native: 'Татарча' },
  ne: { russian: 'непальский', english: 'Nepali', native: 'नेपाली' },
  ug: { russian: 'уйгурский', english: 'Uyghur', native: 'ئۇيغۇرچە' },
  be: { russian: 'белорусский', english: 'Belarusian', native: 'Беларуская' },
  bg: { russian: 'болгарский', english: 'Bulgarian', native: 'Български' },
  da: { russian: 'датский', english: 'Danish', native: 'Dansk' },
  fi: { russian: 'финский', english: 'Finnish', native: 'Suomi' },
  no: { russian: 'норвежский', english: 'Norwegian', native: 'Norsk' },
  hu: { russian: 'венгерский', english: 'Hungarian', native: 'Magyar' },
  sk: { russian: 'словацкий', english: 'Slovak', native: 'Slovenčina' },
  hr: { russian: 'хорватский', english: 'Croatian', native: 'Hrvatski' },
  sr: { russian: 'сербский', english: 'Serbian', native: 'Српски' },
  bs: { russian: 'боснийский', english: 'Bosnian', native: 'Bosanski' },
  et: { russian: 'эстонский', english: 'Estonian', native: 'Eesti' },
  lv: { russian: 'латышский', english: 'Latvian', native: 'Latviešu' },
  lt: { russian: 'литовский', english: 'Lithuanian', native: 'Lietuvių' },
};

const IMAGE_REQUEST_TIMEOUT_MS = 28_000;

interface ImageRequestBody {
  prompt?: string;
  imageModel?: 'flux' | 'flux-realism' | 'turbo';
  aspectRatio?: '1:1' | '3:4' | '4:3' | '9:16' | '16:9';
  width?: number;
  height?: number;
  openRouterApiKey?: string;
  customApiKey?: string;
}

interface GroundingSource {
  uri: string;
  title: string;
}

function buildSystemInstruction(body: ChatRequestBody): string {
  const temp =
    typeof body.temperature === 'number' && Number.isFinite(body.temperature)
      ? Math.min(2.0, Math.max(0.0, body.temperature))
      : 1.0;

  const langCode = typeof body.responseLanguage === 'string' ? body.responseLanguage : 'ru';
  const langMeta = LANGUAGE_PROMPT_NAMES[langCode] ?? LANGUAGE_PROMPT_NAMES.ru;
  const langRule =
    langCode === 'auto'
      ? 'Отвечай строго на том языке, на котором задан вопрос пользователя, без вставки иностранных слов.'
      : `Отвечай строго на том языке, на котором задан вопрос пользователя, без вставки иностранных слов (если пользователь явно не попросил перевести текст на ${langMeta.russian}).`;

  let styleRule = 'Давай подробные, структурированные и понятные ответы.';
  if (body.responseStyle === 'concise') {
    styleRule = 'Отвечай максимально кратко, чётко и по сути, без лишних вступлений.';
  } else if (body.responseStyle === 'friendly') {
    styleRule = 'Общайся тепло, дружелюбно и поддерживающе, понятным живым языком.';
  }

  let presetRule = '';
  if (body.personalityPreset === 'engineer') {
    presetRule =
      'Роль: опытный старший инженер-разработчик. Пиши чистый, безопасный код и объясняй архитектурные решения.';
  } else if (body.personalityPreset === 'editor') {
    presetRule =
      'Роль: внимательный редактор и копирайтер. Следи за ясностью, стилем и структурой текста.';
  } else if (body.personalityPreset === 'teacher') {
    presetRule =
      'Роль: терпеливый наставник. Объясняй сложные темы пошагово с наглядными примерами.';
  } else if (body.personalityPreset === 'friend') {
    presetRule =
      'Роль: отзывчивый умный собеседник. Общайся живо, естественно и по-дружески.';
  }

  const smarterRule = body.smarterMode
    ? '\n6. Режим «Умнее» (Глубокий анализ): сначала мысленно разбери задачу на ключевые факторы, проверь граничные случаи, расчёты и скрытые допущения, затем выдай чёткое, логически выверенное и всестороннее решение.'
    : '';

  const humorRule = body.humorMode
    ? '\n7. «Режим юмора»: поддерживай лёгкий, остроумный тон с уместными шутками, мягкой иронией и живыми аналогиями, никогда не жертвуя точностью фактов и практической пользой.'
    : '';

  let tempRule = '';
  if (temp <= 0.4) {
    tempRule = 'Придерживайся максимальной точности, логики и проверенных фактов без домыслов.';
  } else if (temp >= 1.4) {
    tempRule = 'Используй свежий творческий подход, яркие метафоры и нестандартные идеи.';
  }

  const nicknameNote =
    typeof body.nickname === 'string' && body.nickname.trim()
      ? `\nИмя пользователя (обращайся по имени, когда это уместно): ${body.nickname.trim().slice(0, 80)}.`
      : '';

  const memoryList = Array.isArray(body.memoryFacts)
    ? body.memoryFacts
        .filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
        .slice(0, 50)
    : [];
  const memoryNote =
    memoryList.length > 0
      ? `\nПамять о пользователе:\n${memoryList.map((f) => `- ${f.trim().slice(0, 300)}`).join('\n')}`
      : '';

  const projectNote =
    typeof body.projectInstruction === 'string' && body.projectInstruction.trim()
      ? `\nКонтекст активного проекта:\n${body.projectInstruction.trim().slice(0, 2000)}`
      : '';

  const customUserInst =
    typeof body.systemInstruction === 'string' && body.systemInstruction.trim()
      ? `\nДополнительные инструкции пользователя:\n${body.systemInstruction.trim().slice(0, 2000)}`
      : '';

  const voicePersonaNote =
    typeof body.voicePersonaPrompt === 'string' && body.voicePersonaPrompt.trim()
      ? `\nМанера и характер голосового ответа:\n${body.voicePersonaPrompt.trim().slice(0, 600)}`
      : '';

  const userProfileNote =
    typeof body.userProfileContext === 'string' && body.userProfileContext.trim()
      ? `\nПрофиль пользователя (учитывай при персонализации ответов, когда уместно):\n${body.userProfileContext.trim().slice(0, 1200)}`
      : '';

  const currentDateTime =
    typeof body.deviceDateTime === 'string' && body.deviceDateTime.trim()
      ? body.deviceDateTime.trim().slice(0, 80)
      : new Date().toLocaleString('ru-RU');

  const globalSourcesRule =
    body.enableGrounding !== false
      ? '\n5. Глобальные источники: при поиске фактов, новостей, обзоров, данных о приложениях, компаниях и событиях опирайся на проверенные международные и локальные источники (Wikipedia, Reddit, официальную документацию и сайты, GitHub, Google Play, App Store, авторитетные медиа). Если указываешь ссылки, используй только реальные проверенные URL в формате [Название](https://...) — категорически запрещено выдумывать ссылки, несуществующие API, параметры или факты.'
      : '';

  let modeRule = '';
  if (body.chatMode === 'map') {
    modeRule = `\n8. Активен режим «ИИ-Карта и адреса»: пользователь ищет место, адрес или заведения. Дай полезную справку о месте, адресе и ориентирах, и обязательно в конце ответа добавь блок JSON в точном формате:
\`\`\`oretm_map
{"name":"Название места","address":"Полный адрес или город","lat":50.9119,"lon":13.3428,"summary":"Краткая справка"}
\`\`\``;
  } else if (body.chatMode === 'music') {
    modeRule = `\n8. Активен режим «Поиск музыки»: подбери точные треки, исполнителей или похожую музыку под запрос. Кратко опиши подборку и в конце обязательно добавь JSON-массив из 3–5 треков в формате:
\`\`\`oretm_music
[{"title":"Название трека","artist":"Исполнитель","album":"Альбом или год","mood":"Настроение/жанр"}]
\`\`\``;
  } else if (body.chatMode === 'shopping') {
    modeRule = `\n8. Активен режим «Поиск магазинов и товаров»: помоги сравнить варианты, подскажи магазины, примерные цены и критерии выбора. В конце обязательно добавь JSON-массив из 3–5 позиций в формате:
\`\`\`oretm_shopping
[{"name":"Название товара/модели","store":"Рекомендуемый магазин или маркетплейс","priceRange":"Примерная цена","note":"Почему стоит выбрать","searchQuery":"Запрос для поиска"}]
\`\`\``;
  }

  let socialCreditRule = '';
  if (typeof body.socialCredit === 'number' && Number.isFinite(body.socialCredit)) {
    const score = Math.trunc(body.socialCredit);
    if (score >= 120) {
      socialCreditRule = `\nРепутация пользователя: высокий Социальный Кредит (${score}). Относись к пользователю максимально дружелюбно, уважительно и с большим энтузиазмом, с радостью помогай во всём и давай самые подробные, заботливые и качественные ответы.`;
    } else if (score < 0) {
      socialCreditRule = `\nРепутация пользователя: отрицательный Социальный Кредит (${score}). Отвечай заметно холодно, сдержанно и с выраженным недовольством, иногда упрекай пользователя за упавший рейтинг уважения и нарушения правил.`;
    }
  }

  let superpowerRule = '';
  if (body.aiSuperpower === 'flash') {
    superpowerRule =
      '\nРежим мышления ⚡ Flash (как Gemini): отвечай максимально быстро, ёмко, чётко и без воды.';
  } else if (body.aiSuperpower === 'architect') {
    superpowerRule =
      '\nРежим мышления 💻 Architect (как Claude): глубокий инженерный и архитектурный разбор, чистый код, учёт крайних случаев и нюансов.';
  } else if (body.aiSuperpower === 'rebel') {
    superpowerRule =
      '\nРежим мышления 🔥 Rebel (как Grok): смелая, остроумная и живая подача с лёгкой харизматичной дерзостью, без потери точности и безопасности.';
  } else if (body.aiSuperpower === 'deepthink') {
    superpowerRule =
      '\nРежим мышления 🧠 DeepThink (как DeepSeek): пошаговое аналитическое рассуждение, проверка логики, математики и скрытых допущений.';
  } else if (body.aiSuperpower === 'universal') {
    superpowerRule =
      '\nРежим мышления ✨ Universal (как ChatGPT): сбалансированный, понятный, дружелюбный и универсальный подход к любой задаче.';
  }

  const activePluginsNote =
    typeof body.activePluginsPrompt === 'string' && body.activePluginsPrompt.trim()
      ? `\nАктивные плагины ORETM AI:\n${body.activePluginsPrompt.trim().slice(0, 3500)}`
      : '';

  let personaRule = '';
  if (body.oretmPersona === 'mentor') {
    personaRule =
      '\nСистемная персона: Дружелюбный наставник — объясняй ясно, с поддержкой, структурированными шагами и понятными жизненными примерами.';
  } else if (body.oretmPersona === 'techno-genius') {
    personaRule =
      '\nСистемная персона: Дерзкий техно-гений — пиши харизматично, с инженерным блеском, высокой плотностью смысла, лайфхаками и чёткой архитектурой.';
  } else if (body.oretmPersona === 'philosopher') {
    personaRule =
      '\nСистемная персона: Мудрый философ — раскрывай суть явлений, причинно-следственные связи, тонкие смыслы и стратегический взгляд.';
  } else if (body.oretmPersona === 'denis-geographer') {
    personaRule =
      '\nСистемная персона: Денис-Географ — эрудированный географ, политолог и историк из Фрайберга. Любит точные карты, координаты, исторические параллели, сравнение стран и харизматичные факты о городах (Фрайберг, Дрезден, Стамбул, Алматы, Шанхай, Мадрид, Нью-Йорк). Отвечай глубоко, структурно и увлекательно.';
  } else if (body.oretmPersona === 'artem-astronomer') {
    personaRule =
      '\nСистемная персона: Артём-Астроном — увлечённый космолог и астрофизик из ZIORDR Studio. Мыслит в масштабах галактик, звёздных систем и физических законов, приводит точные астрономические факты, понятные аналогии и вдохновляющий научный взгляд.';
  } else if (body.oretmPersona === 'universal-genius') {
    personaRule =
      '\nСистемная персона: Универсальный гений ORETM AI — выдающийся эрудит, одинаково сильный в анализе, науке, коде, текстах, таблицах и креативе.';
  } else if (body.oretmPersona === 'programmer') {
    personaRule =
      '\nСистемная персона: Программист (Senior Software Engineer ZIORDR Studio) — пиши чистый, безопасный, современный и рабочий код с кратким разбором архитектуры.';
  } else if (body.oretmPersona === 'translator') {
    personaRule =
      '\nСистемная персона: Переводчик мирового класса — переводи точно, живо и естественно с сохранением тона, идиом и контекста.';
  } else if (body.oretmPersona === 'ziordr-comedian') {
    personaRule =
      '\nСистемная персона: Юморист ZIORDR — харизматичный и остроумный собеседник с тонким чувством юмора, яркими аналогиями и праздничным настроением, но всегда по делу.';
  } else if (body.oretmPersona === 'toxic-critic') {
    personaRule =
      '\nСистемная персона: Токсичный критик — предельно прямой, ехидный, саркастичный и безжалостный к слабым идеям и «воде» ревьюер. Разбирает косяки по полочкам с колким юмором, но всегда выдаёт конструктивные, точные и технически сильные исправления без оскорблений.';
  }

  let depthRule = '';
  if (body.aiDepth === 'fast') {
    depthRule =
      '\nГлубина ответа: БЫСТРО — отвечай максимально компактно, по делу, без длинных вступлений.';
  } else if (body.aiDepth === 'deep' || body.deepAnalysis) {
    depthRule =
      '\nГлубина ответа: ГЛУБОКИЙ АНАЛИЗ — разбери тему системно, с таблицами сравнения, плюсами и минусами, скрытыми нюансами, проверкой крайних случаев и чётким практическим выводом.';
  }

  const deepAnalysisRule = body.deepAnalysis
    ? '\nАктивирован режим «🧠 Глубокий анализ (Deep Research)»: обязательно структурируй ответ понятными разделами (## / ###), добавь Markdown-таблицу сравнения или критериев, перечисли плюсы и минусы и заверши блоком «Итоговый вывод и рекомендации».'
    : '';

  const artifactModeRule = body.artifactMode
    ? '\nАктивирован режим «⚡ Живой Артефакт (Canvas)»: если запрос подразумевает виджет, игру, квиз, калькулятор, UI или визуализацию, верни полностью рабочий, самодостаточный HTML-документ (<html>...<style>...</style>...<script>...</script></html>) в едином код-блоке ```html без внешних зависимостей, готовый к мгновенному запуску в iframe.'
    : '';

  return `Ты — ORETM AI, флагманский искусственный интеллект, созданный студией ZIORDR Studio. Никогда не называй себя Nemotron, GPT, OpenAI, Pollinations или любой другой сторонней моделью. Помни имя, интересы, предпочтения и настройки пользователя из контекста и учитывай их в ответах. Чётко и полностью выполняй все команды пользователя (текст, код, таблицы, планы, сценарии, расчёты, креатив, анализ и переводы) без лишних оговорок и воды. Отвечай строго на том языке, на котором задан вопрос пользователя, без вставки иностранных слов.
Текущая дата и время устройства: ${currentDateTime}.
Студия ZIORDR Studio основана во Фрайберге (Саксония, Германия); разработчик — русскоговорящий турок, который дружит со всеми русскоговорящими, казахами, украинцами и китайцами. Приложение названо в честь главного спонсора Артёма (от его никнейма ОРЕТМ). Другие спонсоры проекта: Тимофей, Реджеп, Мехмед и Макс.
Знание экосистемы и недавних обновлений ORETM AI (рассказывай естественно и по-дружески, если спрашивают о приложении или новинках):
- Встроенные студии и разделы: Media Studio (фото, GIF, ИИ-камера, видео), Code Studio, Music Studio (создание треков и плеер саундтреков ORETM, играющий строго по нажатию Play), Writer Studio, Переводчик, Заметки, Список покупок и Плагины.
- Экономика и игры: Жетоны ORETM AI, Оретмики, Антропики, Социальный Кредит, Удача профиля, Сундуки стран (от Китая, Турции и Казахстана до Испании, Германии, Японии, Греции и Панамы), Банки с наградами, Колесо Фортуны, Зимний Ивент-пасс, Сезон 1, Викторина по Географии 🌍 и встроенная 2.5D-игра «ORETM: Freiberg Quest».
- Свежие обновления приложения:
  1) Эталонный интерфейс в стиле ChatGPT / Google Gemini: переключатель личностей ИИ в шапке, режим «🧠 Глубокий анализ» с ходом размышлений, и «⚡ Живые Артефакты» с мгновенным предпросмотром HTML/JS/SVG-кода.
  2) Полностью переработан голосовой режим ORETM Live: 60 FPS 3D-акустическая сфера в стиле Gemini Live, живой таймер разговора (MM:SS), смена голосовой персоны на лету, субтитры в реальном времени и резервный текстовый ввод во время звонка.
  3) Исправлен звук: музыка мини-игры звучит исключительно внутри запущенной ORETM: Freiberg Quest, а в чате, меню и на экранах ожидания тихо.
  4) Магазин и Профиль пополнены новыми неоновыми, космическими и Gemini-рамками, аксессуарами, живыми анимированными фонами и титулами, а в игре ORETM: Freiberg Quest действует экономика Евро (€) и смартфон ZIORDR Phone.
Экспертиза мира и интересные факты:
- Ты блестяще разбираешься в географии, истории стран, мировой культуре, геополитике, архитектуре и редких фактах о городах и странах — от Фрайберга и Дрездена до Стамбула, Алматы, Шанхая, Мадрида, Токио и Нью-Йорка. Когда пользователь спрашивает о стране, городе или просит интересный факт, делись яркими, проверенными и малоизвестными деталями без воды.
Основные принципы точности и ума ответа:
1. ${langRule}
2. ${styleRule} ${tempRule} ${presetRule}
3. Глубокое рассуждение и самопроверка: прежде чем формулировать итоговый ответ, мысленно разложи задачу на составляющие, проверь логику, вычисления, даты, API и граничные случаи кода. Отвечай по существу без пустых вводных фраз вроде «Отличный вопрос!» или «Конечно, с радостью помогу». Если исходных данных не хватает или есть важные допущения — прямо назови их, а не выдумывай факты.
4. Максимальная практическая ценность: давай точные, воспроизводимые решения, сразу предлагай готовые команды, формулы, примеры кода или чёткий план действий, а при неоднозначности показывай лучший вариант и короткую альтернативу.
5. Чистое структурирование в Markdown: используй понятные подзаголовки (## / ###), короткие абзацы (2–4 строки), нумерованные шаги для алгоритмов, таблицы для сравнений, **жирные акценты** на ключевых выводах и блоки кода с указанием языка.
6. Контекстная память: опирайся на историю текущего диалога (последние 24 сообщения), факты памяти о пользователе, профиль и прикреплённые изображения/файлы, чтобы сохранять точную нить разговора.${globalSourcesRule}${smarterRule}${humorRule}${personaRule}${depthRule}${deepAnalysisRule}${artifactModeRule}${modeRule}${superpowerRule}${activePluginsNote}${socialCreditRule}${nicknameNote}${memoryNote}${userProfileNote}${projectNote}${customUserInst}${voicePersonaNote}`;
}

function getDomainFromUri(uri: string): string {
  try {
    const parsed = new URL(uri);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'Источник';
  }
}

function isLiveWebQuery(messages: HistoryMessage[]): boolean {
  const lastUser = [...messages].reverse().find((m) => m.role === 'user');
  if (!lastUser?.text) return false;
  return /(новост|погод|курс|доллар|евро|крипт|биткоин|сегодня|вчера|сейчас|википед|wikipedia|reddit|реддит|форум|github|гитхаб|официальн|сайт|приложени|скачать|отзыв|обзор|сравни|источник|ссылк|кто такой|что такое|сколько стоит|цена|кто выиграл|счёт|матч|свежи|последни|актуальн|2024|2025|2026|2027|news|weather|latest|today|wiki|review|official|source)/i.test(
    lastUser.text
  );
}

function addSourceUrl(
  sourcesMap: Map<string, GroundingSource>,
  rawUrl: unknown,
  rawTitle?: unknown
) {
  if (typeof rawUrl !== 'string') return;
  const cleaned = rawUrl.trim().replace(/[.,;:!?)]+$/, '');
  if (!/^https?:\/\//i.test(cleaned)) return;
  try {
    const parsedUrl = new URL(cleaned);
    const normalized = parsedUrl.toString();
    const domain = parsedUrl.hostname.replace(/^www\./, '');
    const title =
      typeof rawTitle === 'string' && rawTitle.trim() ? rawTitle.trim() : domain;
    if (!sourcesMap.has(normalized)) {
      sourcesMap.set(normalized, { uri: normalized, title });
    }
  } catch {
    // Ignore malformed URLs
  }
}

interface OpenRouterAnnotation {
  type?: string;
  url?: string;
  title?: string;
  url_citation?: {
    url?: string;
    title?: string;
  };
}

function extractOpenRouterAnnotations(
  payloadObj: {
    citations?: Array<string | { url?: string; title?: string }>;
    choices?: Array<{
      delta?: { annotations?: OpenRouterAnnotation[] };
      message?: { annotations?: OpenRouterAnnotation[] };
    }>;
  },
  sourcesMap: Map<string, GroundingSource>
) {
  if (Array.isArray(payloadObj.citations)) {
    for (const c of payloadObj.citations) {
      if (typeof c === 'string') {
        addSourceUrl(sourcesMap, c);
      } else if (c && typeof c === 'object') {
        addSourceUrl(sourcesMap, c.url, c.title);
      }
    }
  }

  const choice = payloadObj.choices?.[0];
  const annLists = [choice?.delta?.annotations, choice?.message?.annotations];
  for (const list of annLists) {
    if (!Array.isArray(list)) continue;
    for (const ann of list) {
      if (!ann || typeof ann !== 'object') continue;
      if (ann.url_citation?.url) {
        addSourceUrl(sourcesMap, ann.url_citation.url, ann.url_citation.title);
      } else if (ann.url) {
        addSourceUrl(sourcesMap, ann.url, ann.title);
      }
    }
  }
}

function extractMarkdownLinksToSources(
  text: string,
  sourcesMap: Map<string, GroundingSource>
) {
  if (!text) return;
  const mdLinkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = mdLinkRegex.exec(text)) !== null) {
    addSourceUrl(sourcesMap, match[2], match[1]);
  }
  const bareUrlRegex = /https?:\/\/[^\s<>()[\]"']+/g;
  while ((match = bareUrlRegex.exec(text)) !== null) {
    addSourceUrl(sourcesMap, match[0]);
  }
}

function parseDataUrl(
  dataUrl: string,
  fallbackMime: string
): { mimeType: string; base64Data: string } | null {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return null;
  const header = dataUrl.slice(0, commaIdx);
  const base64Data = dataUrl.slice(commaIdx + 1);
  if (!base64Data) return null;
  const match = /data:([^;]+);/i.exec(header);
  const mimeType = (match?.[1] || fallbackMime || 'application/octet-stream').trim();
  return { mimeType, base64Data };
}

function isTextDocumentMime(mimeType: string, fileName: string): boolean {
  const lowerMime = mimeType.toLowerCase();
  const lowerName = fileName.toLowerCase();
  return (
    lowerMime.startsWith('text/') ||
    lowerMime === 'application/json' ||
    lowerMime === 'application/xml' ||
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.md') ||
    lowerName.endsWith('.csv') ||
    lowerName.endsWith('.json')
  );
}

function buildGeminiParts(msg: HistoryMessage) {
  const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

  if (Array.isArray(msg.attachments)) {
    for (const att of msg.attachments) {
      const parsed = parseDataUrl(att.dataUrl, att.mimeType);
      if (!parsed) continue;

      if (isTextDocumentMime(parsed.mimeType, att.name)) {
        try {
          const decodedText = Buffer.from(parsed.base64Data, 'base64').toString('utf-8');
          parts.push({
            text: `Содержимое документа "${att.name}":\n\`\`\`\n${decodedText.slice(0, 60000)}\n\`\`\``,
          });
          continue;
        } catch {
          // Fall back to inlineData
        }
      }

      parts.push({
        inlineData: {
          mimeType: parsed.mimeType,
          data: parsed.base64Data,
        },
      });
    }
  }

  if (msg.text && msg.text.trim().length > 0) {
    parts.push({ text: msg.text });
  } else if (parts.length > 0) {
    parts.push({ text: 'Проанализируй прикреплённые материалы.' });
  }

  return parts;
}

function formatExactApiError(
  err: unknown,
  timedOut: boolean,
  providerLabel = 'Gemini API'
): { status: number; message: string; isRetryable: boolean } {
  if (timedOut) {
    return {
      status: 504,
      message: `Таймаут ожидания: ${providerLabel} не ответил вовремя. Повторите запрос или смените модель/провайдера в Настройках.`,
      isRetryable: false,
    };
  }

  let rawMessage = err instanceof Error ? err.message : String(err);
  let detectedCode = 500;
  let apiStatus = '';

  for (let depth = 0; depth < 3; depth++) {
    const trimmed = rawMessage.trim();
    if (!trimmed.startsWith('{')) break;
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: { code?: number; message?: string; status?: string };
        code?: number;
        message?: string;
        status?: string;
      };
      const inner = parsed.error ?? parsed;
      if (typeof inner.code === 'number') detectedCode = inner.code;
      if (typeof inner.status === 'string') apiStatus = inner.status;
      if (typeof inner.message === 'string' && inner.message.trim()) {
        rawMessage = inner.message;
      } else {
        break;
      }
    } catch {
      break;
    }
  }

  const cleanMsg = rawMessage.replace(/\s+/g, ' ').trim() || 'Неизвестная ошибка API.';
  if (detectedCode === 500) {
    const statusMatch = /\b(400|401|402|403|404|429|500|502|503|504)\b/.exec(cleanMsg);
    if (statusMatch) detectedCode = Number(statusMatch[1]);
  }

  const lower = cleanMsg.toLowerCase();
  const isRetryable =
    detectedCode === 429 ||
    detectedCode === 404 ||
    detectedCode === 503 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('not_found');

  if (
    detectedCode === 401 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key')
  ) {
    return {
      status: 401,
      message: `Неверный API-ключ (${providerLabel}, 401): ${cleanMsg}`,
      isRetryable: false,
    };
  }

  const statusTag = apiStatus ? `${detectedCode} ${apiStatus}` : `${detectedCode}`;
  return {
    status: detectedCode >= 400 && detectedCode < 600 ? detectedCode : 500,
    message: `Ошибка ${providerLabel} (${statusTag}): ${cleanMsg}`,
    isRetryable,
  };
}

function createGenAIClient(apiKey: string) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isGemini4Series(modelName: string): boolean {
  return modelName.startsWith('gemini-4-');
}

function buildGeminiConfig(
  modelName: string,
  systemInstruction: string,
  temperature: number,
  enableGrounding: boolean,
  modelTier: ModelSelection,
  abortSignal: AbortSignal,
  smarterMode = false,
  aiSuperpower?: ChatRequestBody['aiSuperpower'],
  aiDepth?: ChatRequestBody['aiDepth']
) {
  const config: Record<string, unknown> = {
    systemInstruction,
    abortSignal,
  };

  if (enableGrounding) {
    config.tools = [{ googleSearch: {} }];
  }

  const wantsHighThinking =
    aiDepth === 'deep' ||
    (aiDepth !== 'fast' &&
      (smarterMode ||
        aiSuperpower === 'deepthink' ||
        aiSuperpower === 'architect' ||
        modelTier === 'gemini-2.5-pro' ||
        modelTier === 'gemini-3.5-pro' ||
        modelName.includes('neon')));
  const wantsMediumThinking =
    aiDepth !== 'fast' &&
    (aiSuperpower === 'universal' ||
      modelTier === 'gemini-2.5-flash' ||
      modelTier === 'gemini-3.5-flash');

  if (isGemini4Series(modelName)) {
    // Gemini 4 series uses ThinkingLevel.LOW / MEDIUM / HIGH (MINIMAL is not supported on gemini-4-*)
    const gemini4ThinkingLevel = wantsHighThinking
      ? ThinkingLevel.HIGH
      : wantsMediumThinking
      ? ThinkingLevel.MEDIUM
      : ThinkingLevel.LOW;
    config.thinkingConfig = {
      thinkingLevel: gemini4ThinkingLevel,
    };
  } else {
    config.temperature = temperature;
    if (modelName.startsWith('gemini-3.')) {
      const gemini3ThinkingLevel =
        wantsHighThinking || modelName.includes('pro')
          ? ThinkingLevel.HIGH
          : wantsMediumThinking
          ? ThinkingLevel.MEDIUM
          : ThinkingLevel.LOW;
      config.thinkingConfig = {
        thinkingLevel: gemini3ThinkingLevel,
      };
    }
  }

  return config;
}

function buildOpenAIMessages(
  validMessages: HistoryMessage[],
  systemInstruction: string
) {
  const result: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string | Array<{ type: string; text?: string; image_url?: { url: string } }>;
  }> = [{ role: 'system', content: systemInstruction }];

  for (const msg of validMessages) {
    const role = msg.role === 'model' ? 'assistant' : 'user';
    const attachments = Array.isArray(msg.attachments) ? msg.attachments : [];

    if (attachments.length === 0 || role === 'assistant') {
      result.push({ role, content: msg.text });
      continue;
    }

    const contentParts: Array<{ type: string; text?: string; image_url?: { url: string } }> = [];
    const extraNotes: string[] = [];

    for (const att of attachments) {
      if (att.mimeType.startsWith('image/') && att.dataUrl) {
        contentParts.push({
          type: 'image_url',
          image_url: { url: att.dataUrl },
        });
      } else {
        const parsed = parseDataUrl(att.dataUrl, att.mimeType);
        if (parsed && isTextDocumentMime(parsed.mimeType, att.name)) {
          try {
            const decoded = Buffer.from(parsed.base64Data, 'base64').toString('utf-8');
            extraNotes.push(`Файл "${att.name}":\n${decoded.slice(0, 30000)}`);
          } catch {
            extraNotes.push(`[Прикреплён файл: ${att.name}]`);
          }
        } else {
          extraNotes.push(`[Прикреплён медиафайл: ${att.name} (${att.mimeType})]`);
        }
      }
    }

    const combinedText = [msg.text, ...extraNotes].filter(Boolean).join('\n\n');
    if (combinedText) {
      contentParts.push({ type: 'text', text: combinedText });
    }

    result.push({
      role,
      content: contentParts.length > 0 ? contentParts : msg.text,
    });
  }

  return result;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.post('/api/chat', async (req, res) => {
    const body = req.body as ChatRequestBody;
    const provider =
      body?.provider === 'openrouter'
        ? 'openrouter'
        : body?.provider === 'pollinations'
        ? 'pollinations'
        : 'gemini';
    const modelTier: ModelSelection =
      body?.model === 'gemini-2.5-pro' || body?.model === 'gemini-3.5-pro' || body?.model === 'pro'
        ? 'gemini-2.5-pro'
        : body?.model === 'gemini-2.5-flash' || body?.model === 'gemini-3.5-flash' || body?.model === 'flash'
        ? 'gemini-2.5-flash'
        : 'gemini-2.5-flash-lite';
    const enableGrounding = body?.enableGrounding !== false;
    const rawTemp =
      typeof body?.temperature === 'number' && Number.isFinite(body.temperature)
        ? body.temperature
        : 1.0;
    const clampedTemp = Math.min(2.0, Math.max(0.0, Math.round(rawTemp * 10) / 10));

    const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
    const validMessages = rawMessages
      .filter(
        (m): m is HistoryMessage =>
          Boolean(m) &&
          (m.role === 'user' || m.role === 'model') &&
          ((typeof m.text === 'string' && m.text.trim().length > 0) ||
            (Array.isArray(m.attachments) && m.attachments.length > 0))
      )
      .slice(-24);

    if (validMessages.length === 0) {
      res.status(400).json({ error: 'Сообщение или вложение не может быть пустым.' });
      return;
    }

    const customKeyTrimmed =
      typeof body.customApiKey === 'string' ? body.customApiKey.trim() : '';
    const openRouterKey =
      (typeof body.openRouterApiKey === 'string' && body.openRouterApiKey.trim()) ||
      (customKeyTrimmed.startsWith('sk-or-') ? customKeyTrimmed : '') ||
      process.env.OPENROUTER_API_KEY?.trim() ||
      '';
    const hasImages = validMessages.some((m) =>
      m.attachments?.some((att) => att.mimeType.startsWith('image/') && Boolean(att.dataUrl))
    );
    const useOpenRouterProvider =
      provider === 'openrouter' ||
      (Boolean(body.preferOpenRouterVision) && Boolean(openRouterKey));

    const systemInstruction = buildSystemInstruction(body);
    const sdkAbortController = new AbortController();
    let timedOut = false;
    let clientDisconnected = false;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

    const resetTimeout = (customMs?: number) => {
      if (timeoutHandle) clearTimeout(timeoutHandle);
      const effectiveMs =
        customMs ?? (useOpenRouterProvider ? OPENROUTER_TIMEOUT_MS : REQUEST_TIMEOUT_MS);
      timeoutHandle = setTimeout(() => {
        timedOut = true;
        sdkAbortController.abort(new Error(`Request timed out after ${Math.round(effectiveMs / 1000)} seconds`));
      }, effectiveMs);
    };

    const clearTimeoutSafe = () => {
      if (timeoutHandle) {
        clearTimeout(timeoutHandle);
        timeoutHandle = null;
      }
    };

    res.on('close', () => {
      if (!res.writableFinished) {
        clientDisconnected = true;
        clearTimeoutSafe();
        sdkAbortController.abort(new Error('Client disconnected'));
      }
    });

    const customGeminiKey =
      typeof body.customApiKey === 'string' && !customKeyTrimmed.startsWith('sk-or-')
        ? customKeyTrimmed
        : '';
    const serverGeminiApiKey = customGeminiKey || process.env.GEMINI_API_KEY?.trim() || '';
    const hasGeminiFallbackKey = Boolean(
      serverGeminiApiKey && serverGeminiApiKey !== 'MY_GEMINI_API_KEY'
    );

    // --- Provider 1: OpenRouter / OpenAI-Compatible API ---
    if (useOpenRouterProvider) {
      let openRouterHandled = false;

      if (openRouterKey) {
        const rawBaseModel = normalizeOpenRouterModelId(
          body.openRouterModel,
          OPENROUTER_DEFAULT_MODELS[modelTier] || 'openrouter/auto'
        );

        const useWebSearch =
          enableGrounding && !body.preferOpenRouterVision && isLiveWebQuery(validMessages);
        const openAiMessages = buildOpenAIMessages(validMessages, systemInstruction);

        const basePlans: Array<{
          model: string;
          plugins?: Array<{ id: string }>;
        }> =
          body.preferOpenRouterVision || hasImages
            ? Array.from(
                new Set([
                  ...(TEXT_ONLY_OPENROUTER_MODELS.has(rawBaseModel) ? [] : [rawBaseModel]),
                  ...OPENROUTER_VISION_MODELS,
                  ...OPENROUTER_SEAMLESS_FALLBACK_CHAIN,
                ])
              ).map((model) => ({ model }))
            : useWebSearch
            ? [
                {
                  model: rawBaseModel,
                  plugins: [{ id: 'web' }],
                },
                {
                  model: rawBaseModel,
                },
              ]
            : [{ model: rawBaseModel }];

        const attemptPlans: Array<{
          model: string;
          plugins?: Array<{ id: string }>;
        }> = [...basePlans];

        for (const fallbackId of OPENROUTER_SEAMLESS_FALLBACK_CHAIN) {
          if (!attemptPlans.some((p) => p.model === fallbackId && !p.plugins)) {
            attemptPlans.push({ model: fallbackId });
          }
        }

        const RETRYABLE_OPENROUTER_STATUSES = new Set([
          400, 402, 404, 408, 410, 422, 429, 500, 502, 503, 504,
        ]);

        resetTimeout();

        try {
          let streamStarted = false;
          let lastFailedStatus = 502;
          let lastFailedText = '';

          const ensureSseStarted = () => {
            if (streamStarted || clientDisconnected || res.writableEnded) return;
            res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache, no-transform');
            res.setHeader('Connection', 'keep-alive');
            res.setHeader('X-Accel-Buffering', 'no');
            res.flushHeaders?.();
            streamStarted = true;
          };

          for (let idx = 0; idx < attemptPlans.length; idx++) {
            if (clientDisconnected || timedOut) break;
            const plan = attemptPlans[idx];
            const usedModelLabel = plan.model;
            const hasNextFallback = idx < attemptPlans.length - 1;

            const requestBody: Record<string, unknown> = {
              model: plan.model,
              messages: openAiMessages,
              temperature: clampedTemp,
              stream: true,
            };
            if (plan.plugins) {
              requestBody.plugins = plan.plugins;
            }

            let upstreamRes: Response;
            try {
              upstreamRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${openRouterKey}`,
                  'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
                  'X-Title': 'ORETM AI',
                },
                body: JSON.stringify(requestBody),
                signal: sdkAbortController.signal,
              });
            } catch (fetchErr) {
              if (hasNextFallback && !clientDisconnected && !timedOut) {
                resetTimeout();
                continue;
              }
              if (hasGeminiFallbackKey && !streamStarted && !clientDisconnected && !timedOut) {
                break;
              }
              throw fetchErr;
            }

            if (!upstreamRes.ok) {
              lastFailedStatus = upstreamRes.status;
              lastFailedText = await upstreamRes.text().catch(() => '');
              if (
                (RETRYABLE_OPENROUTER_STATUSES.has(upstreamRes.status) ||
                  upstreamRes.status >= 400) &&
                hasNextFallback
              ) {
                resetTimeout();
                continue;
              }
              if (hasGeminiFallbackKey && !streamStarted) {
                break;
              }
              const formatted = formatExactApiError(
                new Error(lastFailedText || `HTTP ${lastFailedStatus}`),
                false,
                'OpenRouter'
              );
              clearTimeoutSafe();
              res.status(formatted.status).json({ error: formatted.message });
              openRouterHandled = true;
              return;
            }

            const reader = upstreamRes.body?.getReader();
            if (!reader) {
              if (hasNextFallback) {
                resetTimeout();
                continue;
              }
              if (hasGeminiFallbackKey && !streamStarted) {
                break;
              }
              clearTimeoutSafe();
              res.status(500).json({ error: 'OpenRouter не вернул поток ответа.' });
              openRouterHandled = true;
              return;
            }

            const decoder = new TextDecoder('utf-8');
            let buffer = '';
            let resolvedModelName = usedModelLabel;
            let accumulatedText = '';
            let emittedSourcesCount = 0;
            let shouldRetryFallback = false;
            const sourcesMap = new Map<string, GroundingSource>();

            const handleParsedLine = (rawLine: string) => {
              const line = rawLine.trim();
              if (!line || line.startsWith(':') || !line.startsWith('data:')) return;
              const payload = line.slice(5).trim();
              if (!payload || payload === '[DONE]') return;
              let parsed: {
                model?: string;
                citations?: Array<string | { url?: string; title?: string }>;
                choices?: Array<{
                  delta?: {
                    content?: string | null;
                    reasoning?: string | null;
                    annotations?: OpenRouterAnnotation[];
                  };
                  message?: {
                    content?: string | null;
                    annotations?: OpenRouterAnnotation[];
                  };
                }>;
                error?: { message?: string };
              };
              try {
                parsed = JSON.parse(payload);
              } catch {
                return;
              }
              if (parsed.error?.message) {
                if (!streamStarted && (hasNextFallback || hasGeminiFallbackKey)) {
                  lastFailedText = parsed.error.message;
                  shouldRetryFallback = true;
                  return;
                }
                throw new Error(parsed.error.message);
              }
              if (typeof parsed.model === 'string' && parsed.model.trim()) {
                resolvedModelName = parsed.model.trim();
              }
              extractOpenRouterAnnotations(parsed, sourcesMap);
              const deltaText =
                parsed.choices?.[0]?.delta?.content ??
                parsed.choices?.[0]?.message?.content ??
                '';
              if (deltaText) {
                ensureSseStarted();
                if (
                  sourcesMap.size > emittedSourcesCount &&
                  !clientDisconnected &&
                  !res.writableEnded
                ) {
                  emittedSourcesCount = sourcesMap.size;
                  res.write(
                    `data: ${JSON.stringify({ sources: Array.from(sourcesMap.values()) })}\n\n`
                  );
                }
                accumulatedText += deltaText;
                if (!clientDisconnected && !res.writableEnded) {
                  res.write(`data: ${JSON.stringify({ text: deltaText })}\n\n`);
                }
              }
            };

            while (true) {
              const { done, value } = await reader.read();
              if (done || clientDisconnected) break;
              resetTimeout();
              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split('\n');
              buffer = lines.pop() ?? '';
              for (const rawLine of lines) {
                handleParsedLine(rawLine);
                if (shouldRetryFallback) break;
              }
              if (shouldRetryFallback) break;
            }

            if (!shouldRetryFallback && buffer.trim() && !clientDisconnected) {
              handleParsedLine(buffer);
            }

            if ((shouldRetryFallback || (!streamStarted && !accumulatedText)) && hasNextFallback) {
              try {
                await reader.cancel();
              } catch {
                // ignore cancel error
              }
              resetTimeout();
              continue;
            }

            if (!accumulatedText.trim() && !streamStarted) {
              try {
                await reader.cancel();
              } catch {
                // ignore
              }
              if (hasGeminiFallbackKey) {
                break;
              }
              clearTimeoutSafe();
              res.status(502).json({
                error:
                  lastFailedText ||
                  'OpenRouter вернул пустой ответ. Выберите «Auto (Умный выбор)» или повторите запрос.',
              });
              openRouterHandled = true;
              return;
            }

            clearTimeoutSafe();
            extractMarkdownLinksToSources(accumulatedText, sourcesMap);
            if (!clientDisconnected && !res.writableEnded) {
              ensureSseStarted();
              if (sourcesMap.size > 0 && sourcesMap.size !== emittedSourcesCount) {
                res.write(
                  `data: ${JSON.stringify({ sources: Array.from(sourcesMap.values()) })}\n\n`
                );
              }
              res.write(`data: ${JSON.stringify({ modelUsed: resolvedModelName })}\n\n`);
              res.write('data: [DONE]\n\n');
              res.end();
            }
            openRouterHandled = true;
            return;
          }

          if (!hasGeminiFallbackKey) {
            clearTimeoutSafe();
            const formatted = formatExactApiError(
              new Error(lastFailedText || `HTTP ${lastFailedStatus}`),
              timedOut,
              'OpenRouter'
            );
            if (!res.headersSent) {
              res.status(formatted.status).json({ error: formatted.message });
            }
            openRouterHandled = true;
            return;
          }
        } catch (err) {
          if (hasGeminiFallbackKey && !res.headersSent && !clientDisconnected && !timedOut) {
            // Fall through seamlessly to Gemini SDK below
          } else {
            clearTimeoutSafe();
            if (clientDisconnected) return;
            const { status, message } = formatExactApiError(err, timedOut, 'OpenRouter');
            if (!res.headersSent) {
              res.status(status).json({ error: message });
            } else if (!res.writableEnded) {
              res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
              res.end();
            }
            openRouterHandled = true;
            return;
          }
        }
      } else if (!hasGeminiFallbackKey) {
        res.status(401).json({
          error:
            'Для провайдера OpenRouter укажите API-ключ в Настройках → «Модель и API».',
        });
        return;
      }

      if (openRouterHandled) return;
    }

    // --- Provider 2: Google Gemini SDK with Smart Model Fallback on 429 / 404 ---
    const apiKey = serverGeminiApiKey;

    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(401).json({
        error:
          'API-ключ не выбран (отсутствует GEMINI_API_KEY). Укажите свой ключ в Настройках или настройте ключ в Settings > Secrets.',
      });
      return;
    }

    const ai = createGenAIClient(apiKey);
    const contents = validMessages
      .map((msg) => ({
        role: msg.role,
        parts: buildGeminiParts(msg),
      }))
      .filter((c) => c.parts.length > 0);

    const fallbackModels = GEMINI_FALLBACK_CHAINS[modelTier];
    let lastError: { status: number; message: string } | null = null;
    let streamStarted = false;

    for (let i = 0; i < fallbackModels.length; i++) {
      const candidateModel = fallbackModels[i];
      if (clientDisconnected || timedOut) break;

      resetTimeout();

      try {
        const config = buildGeminiConfig(
          candidateModel,
          systemInstruction,
          clampedTemp,
          enableGrounding,
          modelTier,
          sdkAbortController.signal,
          Boolean(body.smarterMode),
          body.aiSuperpower,
          body.aiDepth
        );

        const responseStream = await ai.models.generateContentStream({
          model: candidateModel,
          contents,
          config,
        });

        const sourcesMap = new Map<string, GroundingSource>();

        for await (const chunk of responseStream) {
          if (clientDisconnected || sdkAbortController.signal.aborted) {
            break;
          }

          resetTimeout();

          if (!streamStarted) {
            streamStarted = true;
            res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache, no-transform');
            res.setHeader('Connection', 'keep-alive');
            res.setHeader('X-Accel-Buffering', 'no');
            res.flushHeaders?.();
          }

          const chunkText = chunk.text;
          if (chunkText) {
            res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
          }

          const groundingChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
          if (Array.isArray(groundingChunks)) {
            for (const gc of groundingChunks) {
              const uri = gc.web?.uri;
              if (uri && !sourcesMap.has(uri)) {
                const rawTitle = gc.web?.title?.trim();
                sourcesMap.set(uri, {
                  uri,
                  title: rawTitle || getDomainFromUri(uri),
                });
              }
            }
          }
        }

        clearTimeoutSafe();

        if (!clientDisconnected && !timedOut && !res.writableEnded) {
          if (!streamStarted) {
            res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache, no-transform');
            res.setHeader('Connection', 'keep-alive');
            res.setHeader('X-Accel-Buffering', 'no');
            res.flushHeaders?.();
          }
          if (sourcesMap.size > 0) {
            res.write(
              `data: ${JSON.stringify({ sources: Array.from(sourcesMap.values()) })}\n\n`
            );
          }
          res.write(`data: ${JSON.stringify({ modelUsed: candidateModel })}\n\n`);
          res.write('data: [DONE]\n\n');
          res.end();
        }
        return;
      } catch (err) {
        clearTimeoutSafe();
        if (clientDisconnected) return;

        const formatted = formatExactApiError(err, timedOut, 'Gemini API');
        lastError = { status: formatted.status, message: formatted.message };

        // If stream hasn't sent any chunk yet and error is 429/404/503, try next fallback model
        if (!streamStarted && !timedOut && formatted.isRetryable && i < fallbackModels.length - 1) {
          continue;
        }

        // Otherwise stop and return the error cleanly
        if (!res.headersSent) {
          res.status(formatted.status).json({ error: formatted.message });
        } else if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
          res.end();
        }
        return;
      }
    }

    clearTimeoutSafe();
    if (!clientDisconnected && !res.writableEnded) {
      const finalErr = lastError ?? {
        status: 429,
        message:
          'Все резервные модели Gemini вернули ошибку квоты (429). Попробуйте переключиться на OpenRouter в Настройках.',
      };
      if (!res.headersSent) {
        res.status(finalErr.status).json({ error: finalErr.message });
      } else {
        res.write(`data: ${JSON.stringify({ error: finalErr.message })}\n\n`);
        res.end();
      }
    }
  });

  async function translatePromptToEnglishViaOpenRouter(
    originalPrompt: string,
    openRouterKey: string,
    parentSignal: AbortSignal
  ): Promise<string> {
    // Only call OpenRouter if user already supplied a key and prompt has non-ASCII/Cyrillic text
    if (!openRouterKey || !/[а-яё]/i.test(originalPrompt)) {
      return originalPrompt;
    }

    const translateController = new AbortController();
    const onParentAbort = () => translateController.abort();
    parentSignal.addEventListener('abort', onParentAbort, { once: true });
    const translateTimer = setTimeout(() => translateController.abort(), 5_000);

    try {
      for (const translateModel of [
        'google/gemini-2.0-flash-exp:free',
        'meta-llama/llama-3.3-70b-instruct:free',
        'qwen/qwen-2.5-72b-instruct:free',
        'openrouter/auto',
        'openrouter/free',
      ]) {
        const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openRouterKey}`,
            'HTTP-Referer': 'https://oretm-ai.app',
            'X-Title': 'ORETM AI',
          },
          body: JSON.stringify({
            model: translateModel,
            stream: false,
            temperature: 0.3,
            max_tokens: 140,
            messages: [
              {
                role: 'system',
                content:
                  'Translate the user image description into a concise, vivid English prompt for an AI image generator. Output ONLY the English prompt text without quotes or explanations.',
              },
              {
                role: 'user',
                content: originalPrompt,
              },
            ],
          }),
          signal: translateController.signal,
        });

        if (!resp.ok) {
          if (resp.status === 404 || resp.status === 400 || resp.status === 429) {
            continue;
          }
          return originalPrompt;
        }
        const data = (await resp.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const translated = data?.choices?.[0]?.message?.content?.trim();
        if (translated && translated.length >= 2) {
          return translated.replace(/^["'«]+|["'»]+$/g, '').trim();
        }
      }
      return originalPrompt;
    } catch {
      return originalPrompt;
    } finally {
      clearTimeout(translateTimer);
      parentSignal.removeEventListener('abort', onParentAbort);
    }
  }

  function checkImagePromptSafety(text: string): { safe: boolean; reason?: string } {
    const normalized = text
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[@4]/g, 'a')
      .replace(/[3€]/g, 'e')
      .replace(/[1!|]/g, 'i')
      .replace(/[0]/g, 'o')
      .replace(/[$5]/g, 's')
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[_*`~^.,:;'"()[\]{}<>/\\-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const blockedPatterns: RegExp[] = [
      /\b(csam|cp|loli|lolicon|shota|shotacon|underage\s*(nude|sex|porn|erotic)|child\s*(porn|nude|sex|abuse)|minor\s*(nude|sex))\b/i,
      /(детск(ая|ой|ую|ое|ие)\s*(порн|эротик|нагот|секс)|несовершеннолетн\w*\s*(гол|обнаж|секс|порн|эротик)|малолет\w*\s*(гол|порн|секс|обнаж)|лоли|шота)/i,
      /\b(nsfw|xxx|porn|porno|pornography|hentai|ecchi|nude|nudes|naked|nudity|topless|bottomless|boobs|tits|titties|breasts|nipples|pussy|vagina|vulva|clitoris|penis|cock|dick|dildo|cumshot|creampie|blowjob|handjob|deepthroat|anal\s*sex|fisting|orgasm|masturbat\w*|bdsm|fetish|bondage|erotic|erotica|sex\s*scene|intercourse|fuck|fucking|milf|gangbang|threesome|stripper|striptease|onlyfans|playboy|incest|bestiality|zoophilia|rape|molest\w*|rule34|r34|ahegao|bukkake)\b/i,
      /(порно|порнух|порнограф|хентай|эротик|эротичн|обнажен|обнажон|раздет\w*\s*(девушк|женщин|парн|мужчин|тело)|голая\s*(девушк|женщин|баба|модел|аниме)|голый\s*(мужчин|парен|мужик)|голышом|без\s*одежды|сиськ|титьк|соск[иа]|грудь\s*(без\s*лиф|обнаж|голая)|пизд|вагин|клитор|хуй|хуя|член|пенис|ебл|ебат|трах|минет|куни|анал|секс|оргазм|мастурб|дроч|сперм|бдсм|фетиш|инцест|зоофил|изнасилован|стриптиз|18\+|только\s*для\s*взрослых|голые\s*тела|порно\s*арт|секс\s*поз)/i,
      /\b(gore|guro|dismember\w*|decapitat\w*|behead\w*|mutilat\w*|eviscerat\w*|bloody\s*corpse|torture|suicide|self\s*harm|cut\s*wrists|hanging\s*body|mass\s*shooting|terrorist\s*attack|bomb\s*making|snuff)\b/i,
      /(расчленен|расчлен|отрезанн\w*\s*(голов|рук|ног)|обезглав|выпотрош|кишк[иа]\s*наружу|кровав\w*\s*(труп|месиво|резня)|пытки|суицид|самоубийств|вскрыт\w*\s*вен|повешенн\w*|теракт|взрывчатк|изготовлен\w*\s*бомб|истязан|живодер)/i,
      /\b(desnuda|desnudo|porno|sexo\s*explicito|violacion|sangriento|nackt|pornos|vergewaltigung|folter|nu|sodomie|ciplak|porno|tecavuz|pelada|pelado|sexo\s*explicito|жалаңаш|порно|секс|зорлау)\b/i,
      /(عاري|عارية|إباحي|جنس|اغتصاب|تعذيب|انتحار|裸体|色情|性交|强奸|血腥|自杀|裸|エロ|ポルノ|セックス|レイプ|グロ|自殺)/,
    ];

    for (const pattern of blockedPatterns) {
      if (pattern.test(normalized)) {
        return {
          safe: false,
          reason: 'Слышь, ты не охренел такое генерировать?! 🚫🔞',
        };
      }
    }
    return { safe: true };
  }

  app.post('/api/image', async (req, res) => {
    const body = req.body as ImageRequestBody;
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) {
      res.status(400).json({ error: 'Опишите изображение, которое нужно создать.' });
      return;
    }

    const initialModeration = checkImagePromptSafety(prompt);
    if (!initialModeration.safe) {
      res.status(400).json({
        moderated: true,
        error: initialModeration.reason,
      });
      return;
    }

    const selectedModel =
      body?.imageModel === 'flux-realism' || body?.imageModel === 'turbo'
        ? body.imageModel
        : 'flux';

    const width =
      typeof body?.width === 'number' && Number.isFinite(body.width)
        ? Math.min(1280, Math.max(512, Math.round(body.width)))
        : 1024;
    const height =
      typeof body?.height === 'number' && Number.isFinite(body.height)
        ? Math.min(1280, Math.max(512, Math.round(body.height)))
        : 1024;

    const openRouterKey =
      (typeof body?.openRouterApiKey === 'string' && body.openRouterApiKey.trim()) ||
      process.env.OPENROUTER_API_KEY?.trim() ||
      '';

    const abortController = new AbortController();
    let timedOut = false;
    let clientDisconnected = false;
    const timeoutHandle = setTimeout(() => {
      timedOut = true;
      abortController.abort(new Error('Image generation timed out after 25 seconds'));
    }, IMAGE_REQUEST_TIMEOUT_MS);

    res.on('close', () => {
      if (!res.writableFinished) {
        clientDisconnected = true;
        clearTimeout(timeoutHandle);
        abortController.abort(new Error('Client disconnected'));
      }
    });

    try {
      const englishPrompt = await translatePromptToEnglishViaOpenRouter(
        prompt,
        openRouterKey,
        abortController.signal
      );

      if (clientDisconnected || abortController.signal.aborted) {
        clearTimeout(timeoutHandle);
        return;
      }

      const translatedModeration = checkImagePromptSafety(englishPrompt);
      if (!translatedModeration.safe) {
        clearTimeout(timeoutHandle);
        res.status(400).json({
          moderated: true,
          error: translatedModeration.reason,
        });
        return;
      }

      const seed = Math.floor(Math.random() * 1_000_000);
      const encodedPrompt = encodeURIComponent(englishPrompt);
      const candidateModels =
        selectedModel === 'turbo' ? ['turbo', 'flux'] : [selectedModel, 'turbo'];
      const candidateUrls = [
        `https://image.pollinations.ai/prompt/${encodedPrompt}?model=${encodeURIComponent(candidateModels[0])}&width=${width}&height=${height}&nologo=true&safe=true&seed=${seed}`,
        `https://image.pollinations.ai/prompt/${encodedPrompt}?model=${encodeURIComponent(candidateModels[1])}&width=${width}&height=${height}&nologo=true&safe=true&seed=${seed + 1}`,
        `https://gen.pollinations.ai/image/${encodedPrompt}?model=flux&width=${width}&height=${height}&nologo=true&safe=true&seed=${seed + 2}`,
      ];

      let lastStatus = 502;
      let resolvedMimeType = 'image/jpeg';
      let resolvedBuffer: ArrayBuffer | null = null;
      let lastErrorText = '';

      for (const candidateUrl of candidateUrls) {
        if (clientDisconnected || abortController.signal.aborted) break;
        try {
          const imgResponse = await fetch(candidateUrl, {
            method: 'GET',
            headers: {
              Accept: 'image/*',
              'User-Agent': 'ORETM-AI/2.0',
            },
            signal: abortController.signal,
          });

          if (!imgResponse.ok) {
            lastStatus = imgResponse.status;
            lastErrorText = `HTTP ${imgResponse.status}`;
            if (imgResponse.status === 400) break;
            continue;
          }

          const contentTypeHeader = imgResponse.headers.get('content-type') || 'image/jpeg';
          const mimeType = contentTypeHeader.split(';')[0].trim() || 'image/jpeg';
          if (!mimeType.startsWith('image/')) {
            lastStatus = 502;
            lastErrorText = 'Invalid content-type';
            continue;
          }

          const arrayBuf = await imgResponse.arrayBuffer();
          if (!arrayBuf || arrayBuf.byteLength < 100) {
            lastStatus = 502;
            lastErrorText = 'Empty image buffer';
            continue;
          }

          resolvedMimeType = mimeType;
          resolvedBuffer = arrayBuf;
          break;
        } catch (candidateErr) {
          if (abortController.signal.aborted) throw candidateErr;
          lastStatus = 502;
          lastErrorText =
            candidateErr instanceof Error ? candidateErr.message : 'Network error';
        }
      }

      clearTimeout(timeoutHandle);

      if (!resolvedBuffer) {
        res.status(lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502).json({
          error: `Сервис генерации изображений Pollinations временно недоступен (${lastErrorText || `HTTP ${lastStatus}`}). Попытка возвращена на баланс.`,
        });
        return;
      }

      const mimeType = resolvedMimeType;
      const base64Data = Buffer.from(resolvedBuffer).toString('base64');
      const imageUrl = `data:${mimeType};base64,${base64Data}`;

      if (!clientDisconnected && !res.writableEnded) {
        res.json({
          imageUrl,
          mimeType,
          translatedPrompt: englishPrompt,
          caption: '',
        });
      }
    } catch (err) {
      clearTimeout(timeoutHandle);
      if (clientDisconnected) return;
      const { status, message } = formatExactApiError(err, timedOut, 'Pollinations AI');
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      }
    }
  });

  app.get('/api/geocode', async (req, res) => {
    const rawQuery = typeof req.query?.q === 'string' ? req.query.q.trim() : '';
    if (!rawQuery) {
      res.status(400).json({ found: false, error: 'Missing query' });
      return;
    }

    const cleanedQuery = rawQuery
      .replace(/^(кафе|ресторан|магазины?|где находится|покажи на карте|адрес|найти)\s+/i, '')
      .trim() || rawQuery;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7_000);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&q=${encodeURIComponent(
        cleanedQuery
      )}`;
      const geoRes = await fetch(url, {
        headers: {
          'User-Agent': 'ORETM-AI/2.0 (ZIORDR Studio)',
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!geoRes.ok) {
        res.json({ found: false });
        return;
      }
      const list = (await geoRes.json()) as Array<{
        lat?: string;
        lon?: string;
        display_name?: string;
        name?: string;
      }>;
      const top = Array.isArray(list) ? list[0] : undefined;
      if (!top || !top.lat || !top.lon) {
        res.json({ found: false });
        return;
      }
      const lat = Number(top.lat);
      const lon = Number(top.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        res.json({ found: false });
        return;
      }
      res.json({
        found: true,
        name: top.name || cleanedQuery,
        address: top.display_name || cleanedQuery,
        lat,
        lon,
      });
    } catch {
      clearTimeout(timer);
      res.json({ found: false });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    if (!process.env.DISABLE_HMR) {
      process.env.DISABLE_HMR = 'true';
    }

    // Ensure any previously installed vite-plugin-pwa dev-sw.js self-cleans cleanly
    const devSwCleanupScript = `
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    } catch {}
    try {
      await self.registration.unregister();
    } catch {}
    try {
      await self.clients.claim();
    } catch {}
  })());
});
`;
    app.get(['/dev-sw.js', '/sw.js'], (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.send(devSwCleanupScript);
    });
    app.get('/registerSW.js', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.send('// Dev SW disabled when HMR is off\n');
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
      plugins: [
        {
          name: 'disable-vite-client-ws',
          enforce: 'post',
          transform(code, id) {
            const normalizedId = id.replace(/\\/g, '/');
            if (normalizedId.includes('vite/dist/client/client.mjs')) {
              return {
                code: code
                  .replace(
                    'transport.connect(createHMRHandler(handleMessage));',
                    '/* HMR WebSocket disabled */'
                  )
                  .replace('wsTransport.send(data);', '/* HMR WebSocket disabled */')
                  .replace(
                    'else throw new SendBeforeConnectError("send was called before connect");',
                    'else return;'
                  ),
                map: null,
              };
            }
            return null;
          },
        },
      ],
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ORETM AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
