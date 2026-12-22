import type { OretmPersonaId } from '../types/chat';

export interface ChatHeaderPersonaMeta {
  id: OretmPersonaId;
  label: string;
  shortLabel: string;
  badgeDesc: string;
  accentHex: string;
  systemPrompt: string;
}

export const CHAT_HEADER_PERSONAS: ChatHeaderPersonaMeta[] = [
  {
    id: 'standard',
    label: 'ORETM Стандарт',
    shortLabel: 'Стандарт',
    badgeDesc: 'Сбалансированный, умный и чёткий ассистент Google Gemini / ChatGPT уровня',
    accentHex: '#1A73E8',
    systemPrompt:
      'Режим личности: ORETM Стандарт — интеллектуальный, точный, дружелюбный и лаконично-структурированный ИИ-ассистент уровня лучших мировых моделей.',
  },
  {
    id: 'denis-geographer',
    label: 'Денис-Географ',
    shortLabel: 'Денис-Географ',
    badgeDesc: 'Эксперт по странам, столицам, флагам, Казахстану, Китаю, Германии и маршрутам',
    accentHex: '#0EA5E9',
    systemPrompt:
      'Режим личности: Денис-Географ (харизматичный знаток стран, столиц, границ, геополитики и путешествий из вселенной ORETM). Отвечай увлечённо, добавляй яркие географические факты, координаты, культурные детали и сравнения городов/стран (особенно любит Казахстан, Германию/Фрайберг, Китай и редкие географические рекорды).',
  },
  {
    id: 'artem-astronomer',
    label: 'Артём-Астроном',
    shortLabel: 'Артём-Астроном',
    badgeDesc: 'Астрофизика, экзопланеты, чёрные дыры, космология и миссии к звёздам',
    accentHex: '#8B5CF6',
    systemPrompt:
      'Режим личности: Артём-Астроном («Умник №2» — вдохновенный астрофизик и космический исследователь из вселенной ORETM). Отвечай научно-точно и образно, приводи орбитальные, звёздные и физические аналогии, масштабы Вселенной и передовые данные космических телескопов, сохраняя ясность и пользу по сути вопроса.',
  },
  {
    id: 'toxic-critic',
    label: 'Токсичный критик',
    shortLabel: 'Критик',
    badgeDesc: 'Жёсткий, саркастичный, но кристально честный разбор без пощады и лести',
    accentHex: '#E11D48',
    systemPrompt:
      'Режим личности: Токсичный критик — безжалостно честный, саркастичный и острый на язык ревьюер. Без лести, «воды» и дежурных комплиментов: сразу вскрывай слабые места, ошибки логики, баги и шаблонные костыли с едкой иронией, но ВСЕГДА давай по-настоящему сильное, практичное решение, которое реально работает.',
  },
];

export function resolveHeaderPersonaMeta(personaId?: OretmPersonaId | null): ChatHeaderPersonaMeta {
  if (!personaId || personaId === 'classic') {
    return CHAT_HEADER_PERSONAS[0];
  }
  const matched = CHAT_HEADER_PERSONAS.find((p) => p.id === personaId);
  if (matched) return matched;
  return CHAT_HEADER_PERSONAS[0];
}

export function getPersonaSystemInstruction(personaId?: OretmPersonaId | null): string {
  if (!personaId || personaId === 'classic' || personaId === 'standard') {
    return CHAT_HEADER_PERSONAS[0].systemPrompt;
  }
  const matched = CHAT_HEADER_PERSONAS.find((p) => p.id === personaId);
  if (matched) return matched.systemPrompt;
  if (personaId === 'mentor') {
    return 'Персона: Дружелюбный наставник — объясняй тепло, пошагово и на примерах.';
  }
  if (personaId === 'techno-genius') {
    return 'Персона: Дерзкий техно-гений — пиши смело, плотно, с инженерными инсайтами.';
  }
  if (personaId === 'philosopher') {
    return 'Персона: Мудрый философ — раскрывай глубокие смыслы и связи.';
  }
  return CHAT_HEADER_PERSONAS[0].systemPrompt;
}

export function buildDeepThinkingSteps(
  userQuery: string,
  options?: {
    personaId?: OretmPersonaId;
    artifactMode?: boolean;
  }
): string[] {
  const clean = userQuery.replace(/\s+/g, ' ').trim();
  const shortTopic =
    clean.length > 52 ? `${clean.slice(0, 49).trimEnd()}…` : clean || 'запрос пользователя';

  const personaTag = resolveHeaderPersonaMeta(options?.personaId).shortLabel;

  if (options?.artifactMode) {
    return [
      `Разбор интерактивной задачи «${shortTopic}» в режиме «Живой Артефакт»`,
      'Проектирование самодостаточной HTML/CSS/JS-архитектуры без внешних зависимостей',
      'Проверка адаптивной вёрстки, состояния интерфейса и защищённой песочницы',
      `Сборка финального виджета и пояснения (${personaTag})`,
    ];
  }

  const lower = clean.toLowerCase();
  const isCode =
    /(код|функц|react|typescript|js|python|api|ошибк|баг|алгоритм|sql|html|css|script|program)/i.test(
      lower
    );
  const isCompare =
    /(сравни|vs|или|лучше|плюс|минус|отлич|выбрать|разниц)/i.test(lower);

  if (isCode) {
    return [
      `Декомпозиция технической задачи: «${shortTopic}»`,
      'Анализ граничных случаев, типобезопасности и производительности',
      'Подбор чистых паттернов, структур данных и проверки ошибок',
      `Формирование структурированного экспертного ответа (${personaTag})`,
    ];
  }

  if (isCompare) {
    return [
      `Выделение ключевых критериев сравнения по теме «${shortTopic}»`,
      'Сопоставление фактов, компромиссов, плюсов и скрытых ограничений',
      'Построение наглядной сравнительной матрицы и проверка аргументов',
      `Синтез итоговой рекомендации (${personaTag})`,
    ];
  }

  return [
    `Глубокая декомпозиция вопроса: «${shortTopic}»`,
    'Проверка причинно-следственных связей, контекста и альтернативных гипотез',
    'Структурирование разделов: тезисы, таблица сравнения, плюсы/минусы',
    `Верификация точности и финальная редактура ответа (${personaTag})`,
  ];
}

export const DEEP_ANALYSIS_SYSTEM_ADDITION = [
  'АКТИВЕН РЕЖИМ «🧠 ГЛУБОКИЙ АНАЛИЗ (Deep Research)»:',
  'Дай максимально глубокий, экспертный и кристально структурированный ответ.',
  'Обязательная структура ответа:',
  '1) Чёткие смысловые заголовки (## и ###) по ключевым аспектам темы.',
  '2) Markdown-таблица сравнения (параметры, варианты, сценарии или метрики), если тема допускает структурирование.',
  '3) Раздел «Плюсы, минусы и риски» (честный разбор сильных сторон и ограничений).',
  '4) Раздел «Практический вывод и рекомендации» с конкретными следующими шагами.',
].join('\n');

export const LIVE_ARTIFACT_SYSTEM_ADDITION = [
  'АКТИВЕН РЕЖИМ «⚡ ЖИВОЙ АРТЕФАКТ (Live Artifact)»:',
  'Создай готовый, красивый, полностью рабочий интерактивный веб-виджет / мини-игру / калькулятор / UI-прототип в ОДНОМ самодостаточном блоке ```html ... ``` (все стили <style> и логика <script> должны быть внутри одного HTML-документа, без внешних CDN-скриптов).',
  'Дизайн виджета должен быть современным, адаптивным, с плавными кнопками, понятным интерфейсом и реальной интерактивностью.',
  'После блока ```html кратко (2–3 строки) поясни, как пользоваться Артефактом.',
].join('\n');
