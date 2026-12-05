import type {
  AiSuperpowerId,
  BuiltInPluginId,
  CustomPluginItem,
  MusicGenreId,
} from '../types/chat';

export interface AiSuperpowerMeta {
  id: AiSuperpowerId;
  iconKey: string;
  name: string;
  analogLabel: string;
  shortDesc: string;
  systemPromptAddition: string;
}

export const AI_SUPERPOWERS: AiSuperpowerMeta[] = [
  {
    id: 'flash',
    iconKey: 'zap',
    name: 'Flash',
    analogLabel: 'как Gemini',
    shortDesc: 'Молниеносные и чёткие ответы без воды',
    systemPromptAddition:
      'Стиль мышления Flash: отвечай максимально быстро, ёмко, структурированно и сразу переходи к делу.',
  },
  {
    id: 'universal',
    iconKey: 'sparkle',
    name: 'Universal',
    analogLabel: 'как ChatGPT',
    shortDesc: 'Сбалансированный универсальный интеллект',
    systemPromptAddition:
      'Стиль мышления Universal: сочетай ясность, дружелюбный тон, чёткие шаги и практические примеры для любой задачи.',
  },
  {
    id: 'architect',
    iconKey: 'terminal',
    name: 'Architect',
    analogLabel: 'как Claude',
    shortDesc: 'Глубокий инженерный подход, чистый код и нюансы',
    systemPromptAddition:
      'Стиль мышления Architect: действуй как ведущий системный архитектор. Пиши производственно чистый код, анализируй edge-кейсы, производительность и архитектуру.',
  },
  {
    id: 'rebel',
    iconKey: 'fire',
    name: 'Rebel',
    analogLabel: 'как Grok',
    shortDesc: 'Дерзкий, остроумный и живой характер',
    systemPromptAddition:
      'Стиль мышления Rebel: будь смелым, харизматичным, с острым юмором и нестандартным взглядом на вещи, сохраняя фактическую точность и безопасность.',
  },
  {
    id: 'deepthink',
    iconKey: 'brain',
    name: 'DeepThink',
    analogLabel: 'как DeepSeek',
    shortDesc: 'Пошаговая дедукция, логика и самопроверка',
    systemPromptAddition:
      'Стиль мышления DeepThink: перед выдачей вывода тщательно разбери задачу по шагам, проверь вычисления, логические связки и скрытые допущения.',
  },
];

export function getAiSuperpowerMeta(id?: AiSuperpowerId): AiSuperpowerMeta {
  return AI_SUPERPOWERS.find((s) => s.id === id) ?? AI_SUPERPOWERS[1];
}

export interface BuiltInPluginMeta {
  id: BuiltInPluginId;
  iconKey: string;
  title: string;
  badge: string;
  description: string;
  chatInstruction?: string;
  actionView?: 'music-studio';
}

export const SPONSOR_COUNCIL_PROMPT = `Режим «Совет Спонсоров»: ответь на запрос пользователя в формате заседания Совета в нескольких отдельных блоках по очереди от лица каждого участника (каждый блок оформляй с заголовком-строкой жирно):
1) **ORETM AI:** — по делу, логично, как умная турецко-немецкая нейросеть.
2) **Артём (главный спонсор-дед):** — мудрый, немного ворчливый как дед, с отсылками к играм (VotV, OneShot) и жизненному опыту.
3) **Тимофей (Каказявра):** — хаотично-весёлый, с юмором и неожиданными комментариями в духе Каказявры.
4) **Реджеп (богатый турок):** — вальяжно, с размахом, бизнес-советом и турецким колоритом.
5) **Мехмед:** — коротко, чётко, позитивно и по-дружески.
6) **Макс (шутник из Казахстана):** — искромётно, с казахским юмором, мемами и подколом, что может перевернуть даже Берлин.
В самом конце подведи короткий **Итог Совета:** с практическим выводом для пользователя.`;

export function buildSponsorCouncilOfflineReply(question: string): string {
  const cleanQ = question.trim();
  const topicLabel = cleanQ ? `по вопросу «${cleanQ}»` : 'в полном составе';
  return `### Заседание Совета Спонсоров (${topicLabel})

> **ORETM AI:**
> Анализирую ситуацию объективно: главное — системный подход, минимум лишних движений и ставка на реальный результат${cleanQ ? ` в теме «${cleanQ}»` : ''}.

> **Артём (главный спонсор-дед):**
> Ох, молодёжь вечно торопится... Слушайте деда: сначала проверьте всё три раза, сделайте бэкап, заварите чай и не шалите, как в прошлый раз в OneShot.

> **Тимофей (Каказявра):**
> Ахаха, да ладно вам душнить! Берём и делаем красиво с первого захода — если что, скажем, что это фича от Каказявры.

> **Реджеп (богатый турок):**
> Друзья, о чём спор? Главное — статус, качество и чтобы всё выглядело дорого, по-турецки душевно! Если надо — расширяем масштаб!

> **Мехмед:**
> Поддерживаю! Тема годная, план рабочий — спокойно берёмся и доводим до идеала без суеты.

> **Макс (шутник из Казахстана):**
> Салам, Совет! Вы тут рассуждаете, а я уже успел на S-Bahn в Берлин сгонять, всех рассмешить и придумать план Б! Короче, двигаем вперёд!

**Итог Совета:** Действуй уверенно, слушай логику ORETM, добавь мудрости Артёма и драйва от всей команды ZIORDR!`;
}

export const VIP_ALL_PLUGINS: BuiltInPluginId[] = [
  'music-studio',
  'live-search',
  'tutor-gdz',
  'social-guardian',
  'vip-cat',
  'sponsor-council',
];

export function getOretmDynamicMoodStatus(
  socialCreditScore: number,
  isVipActive: boolean,
  now: Date = new Date()
): string {
  if (socialCreditScore < 0) {
    return 'Следит за Социальным Кредитом';
  }
  const hour = now.getHours();
  const minuteSlot = Math.floor(now.getMinutes() / 15); // rotates every 15 mins smoothly

  if (isVipActive && minuteSlot % 2 === 1) {
    return 'В VIP-вайбе ZIORDR';
  }

  if (hour >= 6 && hour < 12) {
    const morning = [
      'Пьёт турецкий чай',
      'Считает Антропики',
      'Готовит свежие промпты',
      'Следит за Социальным Кредитом',
    ];
    return morning[minuteSlot % morning.length];
  }
  if (hour >= 12 && hour < 18) {
    const day = [
      'Вайбит в Берлине',
      'Считает Антропики',
      'Совещается со спонсорами',
      'Пьёт турецкий чай',
    ];
    return day[minuteSlot % day.length];
  }
  if (hour >= 18 && hour < 23) {
    const evening = [
      'Вайбит в Берлине',
      'Пишет бит в студии',
      'Считает Антропики',
      'Следит за Социальным Кредитом',
    ];
    return evening[minuteSlot % evening.length];
  }
  const night = [
    'Ночной код в Берлине',
    'Пьёт крепкий турецкий чай',
    'Считает Антропики',
    'Ловит S-Bahn по ночному городу',
  ];
  return night[minuteSlot % night.length];
}

export const BUILT_IN_PLUGINS: BuiltInPluginMeta[] = [
  {
    id: 'music-studio',
    iconKey: 'music',
    title: 'ORETM Music Studio',
    badge: 'Студия',
    description:
      'Генератор текстов песен, обложек и многодорожечный Web Audio бит-синтезатор с живым эквалайзером.',
    actionView: 'music-studio',
  },
  {
    id: 'live-search',
    iconKey: 'globe',
    title: 'Live Search',
    badge: 'Веб-радар',
    description:
      'Усиленный поиск актуальных новостей, курсов, документации и проверенных веб-источников.',
    chatInstruction:
      'Плагин Live Search: для фактов, новостей и цифр обязательно сверяйся с актуальным веб-контекстом и приводи проверенные источники.',
  },
  {
    id: 'tutor-gdz',
    iconKey: 'graduation',
    title: 'Репетитор и ГДЗ',
    badge: 'Учёба',
    description:
      'Пошаговый разбор домашних заданий, формул, задач по математике, физике и языкам с проверкой ответа.',
    chatInstruction:
      'Плагин Репетитор и ГДЗ: объясняй любые учебные задания и задачи строго по шагам (Дано -> Формула/Правило -> Пошаговое решение -> Проверка ответа), чтобы ученик легко понял тему.',
  },
  {
    id: 'social-guardian',
    iconKey: 'shield',
    title: 'Хранитель Социального Кредита',
    badge: 'Репутация',
    description:
      'Добавляет фирменный контроль вежливости и тематические комментарии о рейтинге Социального Кредита.',
    chatInstruction:
      'Плагин Хранитель Социального Кредита: мягко поощряй вежливость пользователя и иногда добавляй короткую отсылку к рейтингу Социального Кредита ORETM AI.',
  },
  {
    id: 'vip-cat',
    iconKey: 'cat-ears',
    title: 'VIP Кото-ИИ',
    badge: 'Характер',
    description:
      'Активирует уютный режим Кото-ИИ с лёгким кошачьим шармом в духе Рыжика и Моритца.',
    chatInstruction:
      'Плагин VIP Кото-ИИ: добавляй в общение тёплый уютный вайб Кото-ИИ (иногда лёгкое «мяу» в уместный момент), оставаясь точным и полезным.',
  },
  {
    id: 'sponsor-council',
    iconKey: 'crown',
    title: 'Совет Спонсоров',
    badge: 'Совет',
    description:
      'ORETM, Артём, Тимофей, Реджеп, Мехмед и Макс (KZ) отвечают на вопрос командой в фирменных ролях. Также команда /совет.',
    chatInstruction: SPONSOR_COUNCIL_PROMPT,
  },
];

export function buildActivePluginsPrompt(
  enabledPlugins: BuiltInPluginId[],
  customPlugins: CustomPluginItem[]
): string {
  const parts: string[] = [];
  for (const id of enabledPlugins) {
    const meta = BUILT_IN_PLUGINS.find((p) => p.id === id);
    if (meta?.chatInstruction) {
      parts.push(meta.chatInstruction);
    }
  }
  for (const custom of customPlugins) {
    if (custom.enabled && custom.prompt.trim()) {
      parts.push(
        `Пользовательский плагин «${custom.name}»: ${custom.prompt.trim()}`
      );
    }
  }
  return parts.join('\n');
}

export function buildCustomPluginExportCode(
  plugin: CustomPluginItem,
  format: 'js' | 'json'
): string {
  if (format === 'json') {
    return JSON.stringify(
      {
        schema: 'oretm-plugin/v1',
        id: plugin.id,
        name: plugin.name,
        icon: plugin.icon,
        description: plugin.description,
        instruction: plugin.prompt,
        enabled: plugin.enabled,
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
  }
  return `// ORETM AI Custom Plugin Module (${plugin.name})
export default {
  id: ${JSON.stringify(plugin.id)},
  name: ${JSON.stringify(plugin.name)},
  icon: ${JSON.stringify(plugin.icon)},
  description: ${JSON.stringify(plugin.description)},
  version: "1.0.0",
  applySystemInstruction(ctx) {
    return ${JSON.stringify(plugin.prompt)};
  },
};
`;
}

export interface MusicGenreMeta {
  id: MusicGenreId;
  label: string;
  iconKey: string;
  bpm: number;
  gradient: [string, string];
  bassNotes: number[]; // MIDI notes
  leadNotes: number[]; // MIDI notes
  moodDesc: string;
}

export const MUSIC_GENRES: MusicGenreMeta[] = [
  {
    id: 'phonk',
    label: 'Фонк',
    iconKey: 'fire',
    bpm: 132,
    gradient: ['#7C2D12', '#DC2626'],
    bassNotes: [36, 36, 39, 34], // C2, Eb2, Bb1
    leadNotes: [72, 75, 79, 75, 74, 72, 70, 72], // Cowbell minor motif
    moodDesc: 'Агрессивный дрифт-бас и коубелл',
  },
  {
    id: 'lofi',
    label: 'Lo-Fi',
    iconKey: 'coffee',
    bpm: 78,
    gradient: ['#312E81', '#0EA5E9'],
    bassNotes: [45, 41, 48, 43], // Am - F - C - G
    leadNotes: [69, 72, 76, 74, 72, 69, 67, 72],
    moodDesc: 'Тёплые виниловые аккорды для учёбы',
  },
  {
    id: 'pop',
    label: 'Поп',
    iconKey: 'sparkle',
    bpm: 116,
    gradient: ['#BE185D', '#7C3AED'],
    bassNotes: [48, 43, 45, 41], // C - G - Am - F
    leadNotes: [72, 76, 79, 76, 81, 79, 76, 74],
    moodDesc: 'Яркий танцевальный грув и синт-лид',
  },
  {
    id: 'cyberpunk',
    label: 'Киберпанк',
    iconKey: 'zap',
    bpm: 124,
    gradient: ['#0F172A', '#06B6D4'],
    bassNotes: [38, 38, 41, 43], // D minor synthwave driving bass
    leadNotes: [62, 69, 65, 74, 62, 70, 69, 65],
    moodDesc: 'Неоновый ретровейв и арпеджио',
  },
  {
    id: 'rap',
    label: 'Рэп',
    iconKey: 'mic',
    bpm: 94,
    gradient: ['#1E293B', '#F59E0B'],
    bassNotes: [40, 40, 43, 38], // E minor 808
    leadNotes: [64, 67, 71, 67, 64, 62, 64, 67],
    moodDesc: 'Качающий 808-й суббас и чёткий снэйр',
  },
  {
    id: 'turkish-beat',
    label: 'Турецкий бит',
    iconKey: 'turkey',
    bpm: 106,
    gradient: ['#991B1B', '#F97316'],
    bassNotes: [40, 41, 40, 38], // Phrygian dominant E - F - E - D
    leadNotes: [64, 65, 68, 69, 68, 65, 64, 62], // Hijaz makam flair
    moodDesc: 'Восточный макам Хиджаз и плотный грув',
  },
];

export function getMusicGenreMeta(id: MusicGenreId): MusicGenreMeta {
  return MUSIC_GENRES.find((g) => g.id === id) ?? MUSIC_GENRES[0];
}

export function buildFallbackLyrics(prompt: string, genre: MusicGenreMeta): string {
  const topic = prompt.trim() || 'ночной город и звёзды';
  return `[Куплет 1]
Огни мерцают в ритме ${genre.bpm} BPM,
Включаем звук — на фоне «${topic}»,
Неоновый сигнал летит сквозь тишину,
Лови волну, мы открываем глубину.

[Припев]
ORETM в деле — это ${genre.label} на максимум!
Бас качает сердце, убирая лишний шум.
Пульсирует мелодия, сияет каждый бит,
Пока этот трек на повторе звучит!

[Куплет 2]
Сквозь километры кода, ветра и огни,
В кармане студия — твори и не тяни.
От Стамбула до Берлина чистый резонанс,
Включай эквалайзер, это твой звёздный час!`;
}
