// Expansion data for ORETM: Freiberg Quest
// Contains: Denis (10-country Geography & History expert + Quiz), City Bus Stops,
// Kaufland, Schule Oehain, Chinese Restaurant (Mandarin-only staff), Johannisbad Pool,
// Skate Park, Apartment Yard + Floor 4, Boss Zhenya, and 3 Endings.

import type {
  RpgBossSpec,
  RpgCutsceneBeat,
  RpgCutsceneId,
  RpgDialogueChoice,
  RpgItemId,
  RpgItemMeta,
  RpgMapDefinition,
  RpgMapId,
  RpgMood,
  RpgQuestEntry,
} from './freibergRpgTypes';

export interface RpgBusStopMeta {
  id: RpgMapId;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  tag: string;
}

export const RPG_BUS_STOPS: RpgBusStopMeta[] = [
  {
    id: 'freiberg',
    title: 'Фрайберг — Обермаркт',
    subtitle: 'Зелёный дом Чайковского 6 · Ёлка · Kebab Haus',
    x: 3,
    y: 10,
    tag: 'Центр',
  },
  {
    id: 'tschaikowsky',
    title: 'Дом Армина (Чайковского, д. 6)',
    subtitle: 'Комната Армина · Артём · Тёмная комната с ОРЕТМ',
    x: 9,
    y: 12,
    tag: 'Дом Армина',
  },
  {
    id: 'denis_house',
    title: 'Дом Дениса',
    subtitle: 'Атлас 10 стран · Геополитика · Стенд смартфонов и чипов',
    x: 10,
    y: 12,
    tag: 'Дом Дениса',
  },
  {
    id: 'armin_denis_district',
    title: 'Район Армина и Дениса',
    subtitle: 'Входы в оба дома · Знаток Денис · Автодорога',
    x: 3,
    y: 7,
    tag: 'Жилой район',
  },
  {
    id: 'kaufland',
    title: 'Супермаркет Kaufland',
    subtitle: 'Пекарня · Продуктовые ряды · Кассы самообслуживания',
    x: 3,
    y: 12,
    tag: 'Магазин',
  },
  {
    id: 'schule_oehain',
    title: 'Школа Oehain Freiberg',
    subtitle: '3 учителя · 8 учеников · Класс и столовая',
    x: 3,
    y: 12,
    tag: 'Школа',
  },
  {
    id: 'chinese_restaurant',
    title: 'Китайский ресторанчик',
    subtitle: 'Персонал говорит только на китайском · Секретные блюда',
    x: 3,
    y: 12,
    tag: 'Ресторан',
  },
  {
    id: 'johannisbad',
    title: 'Бассейн Johannisbad',
    subtitle: 'Дорожки бассейна · Вышка · Спасатель Клаус',
    x: 3,
    y: 12,
    tag: 'Бассейн',
  },
  {
    id: 'skate_park',
    title: 'Скейт-парк Фрайберга',
    subtitle: 'Рампы · Рейлы · Граффити · Джонни и Пауль',
    x: 3,
    y: 12,
    tag: 'Экстрим',
  },
  {
    id: 'apartment_yard',
    title: 'Двор дома Жени и Парк',
    subtitle: '4-й этаж · Домофон · Парковая установка · 3 концовки',
    x: 3,
    y: 12,
    tag: 'Финал Жени',
  },
  {
    id: 'friedeburg',
    title: 'Пригород Фридебург',
    subtitle: 'Тимофей · Трамвайные пути · Спорткар у дороги',
    x: 3,
    y: 10,
    tag: 'Пригород',
  },
  {
    id: 'ziordr',
    title: 'Офис ZIORDR Studio',
    subtitle: 'Денис «PLAY +» · Серверная · Спуск в Тайный Архив',
    x: 18,
    y: 8,
    tag: 'Студия',
  },
  {
    id: 'bahnhof_freiberg',
    title: 'Вокзал Freiberg (Bahnhof)',
    subtitle: 'Билетный автомат · Поезда в Дрезден · Светофор',
    x: 3,
    y: 12,
    tag: 'Вокзал DB',
  },
  {
    id: 'dresden_hbf',
    title: 'Dresden Hauptbahnhof',
    subtitle: 'Главный вокзал Дрездена · Саксонский штоллен · Лор',
    x: 3,
    y: 12,
    tag: 'Дрезден',
  },
];

export interface RpgTrafficLaneSpec {
  id: string;
  y: number;
  dir: 'left' | 'right';
  speed: number;
  color: string;
  stopX?: number;
}

export const ROAD_TRAFFIC_LANES: Partial<Record<RpgMapId, RpgTrafficLaneSpec[]>> = {
  freiberg: [
    { id: 'fb_car_1', y: 12, dir: 'right', speed: 3.1, color: '#ef4444', stopX: 7.4 },
    { id: 'fb_car_2', y: 12, dir: 'right', speed: 2.6, color: '#3b82f6', stopX: 7.4 },
  ],
  armin_denis_district: [
    { id: 'ad_car_1', y: 4, dir: 'left', speed: 3.2, color: '#f59e0b', stopX: 11.4 },
    { id: 'ad_car_2', y: 5, dir: 'right', speed: 3.5, color: '#10b981', stopX: 7.4 },
  ],
  bahnhof_freiberg: [
    { id: 'bh_car_1', y: 11, dir: 'right', speed: 3.3, color: '#6366f1', stopX: 8.4 },
  ],
  dresden_center: [
    { id: 'dc_car_1', y: 12, dir: 'right', speed: 3.4, color: '#0ea5e9', stopX: 8.4 },
    { id: 'dc_car_2', y: 12, dir: 'right', speed: 2.8, color: '#f43f5e', stopX: 8.4 },
  ],
  city_newyork: [
    { id: 'ny_taxi_1', y: 7, dir: 'right', speed: 4.1, color: '#facc15', stopX: 8.4 },
    { id: 'ny_taxi_2', y: 7, dir: 'right', speed: 3.3, color: '#eab308', stopX: 8.4 },
  ],
};

export const INITIAL_MAP_CRATES: Partial<
  Record<RpgMapId, Array<{ id: string; x: number; y: number }>>
> = {
  ziordr_archives: [
    { id: 'arc_crate_1', x: 7, y: 8 },
    { id: 'arc_crate_2', x: 12, y: 8 },
  ],
};

export interface DenisCountryGuide {
  id: string;
  name: string;
  capital: string;
  region: string;
  geographyFact: string;
  historyFact: string;
  geopoliticsFact: string;
}

export interface DenisTechTopic {
  id: string;
  title: string;
  badge: string;
  summary: string;
  highlights: string[];
  denisTip: string;
}

export interface DenisQuizQuestion {
  id: string;
  countryName: string;
  question: string;
  options: string[];
  correctIndex: number;
  rewardCoins: number;
  rewardExp: number;
}

export const DENIS_EXPERT_CHOICES: RpgDialogueChoice[] = [
  { label: '1. География и история 10 стран', action: 'open_denis_atlas' },
  { label: '2. Геополитика и устройство мира', action: 'open_denis_geopolitics' },
  { label: '3. Техника, чипы и смартфоны', action: 'open_denis_tech' },
  { label: 'Пройти Викторину Дениса (+€ и EXP)', action: 'open_denis_quiz' },
  { label: 'Скоро увидимся, Денис!', action: 'close' },
];

export interface ArtemSpaceTopic {
  id: string;
  title: string;
  badge: string;
  summary: string;
  facts: string[];
  artemTip: string;
}

export interface ArtemSpaceQuizQuestion {
  id: string;
  topicName: string;
  question: string;
  options: string[];
  correctIndex: number;
  rewardCoins: number;
  rewardExp: number;
}

export const ARTEM_EXPERT_CHOICES: RpgDialogueChoice[] = [
  { label: '1. Космос и астрономия (Энциклопедия Артёма)', action: 'open_artem_space' },
  { label: '2. Космический квиз «Умник №2» (+€ и EXP)', action: 'open_artem_quiz' },
  { label: 'Понятно, до связи!', action: 'close' },
];

export const ARTEM_SPACE_TOPICS: ArtemSpaceTopic[] = [
  {
    id: 'black_holes',
    title: 'Чёрные дыры и горизонт событий',
    badge: 'Релятивизм · Сверхмассивные',
    summary:
      'Объекты с настолько экстремальной гравитацией, что даже свет не способен вырваться за пределы горизонта событий.',
    facts: [
      'В центре Млечного Пути находится сверхмассивная чёрная дыра Стрелец A* массой в 4 миллиона Солнц.',
      'Время рядом с горизонтом событий течёт заметно медленнее относительно далёкого наблюдателя.',
      'Аккреционный диск из разогретой плазмы светится ярче целых галактик в рентгеновском и радиодиапазонах.',
    ],
    artemTip:
      'Денис отвечает за Землю и 10 стран, а я — за всю остальную Вселенную. Только не вздумай при нём шутить про географию!',
  },
  {
    id: 'stars_evolution',
    title: 'Звёзды, нейтронные пульсары и сверхновые',
    badge: 'Термоядерный синтез',
    summary:
      'Звёзды рождаются в газопылевых туманностях и миллиарды лет синтезируют гелий и тяжёлые элементы внутри своих ядер.',
    facts: [
      'Сверхновая за несколько недель выбрасывает больше энергии, чем Солнце излучает за всю свою 10-миллиардную жизнь.',
      'Пульсары — это вращающиеся нейтронные звёзды размером с город (около 20 км), но тяжелее Солнца.',
      'Кальций в костях и железо в крови были выкованы внутри древних погибших звёзд.',
    ],
    artemTip:
      'В VotV я как раз ловлю странные пульсарные сигналы с орбиты — но сигнал из тёмной комнаты на Чайковского 6 ещё страннее!',
  },
  {
    id: 'solar_system',
    title: 'Планеты Солнечной системы и ледяные луны',
    badge: '8 планет · Океаны под льдом',
    summary:
      'От раскалённого Меркурия и серных облаков Венеры до колец Сатурна и подлёдных океанов Европы и Энцелада.',
    facts: [
      'Большое Красное Пятно на Юпитере — гигантский шторм больше Земли, бушующий уже сотни лет.',
      'На спутнике Сатурна Титане идут дожди из жидкого метана, а реки впадают в углеводородные моря.',
      'Сутки на Венере длятся дольше её собственного года вокруг Солнца.',
    ],
    artemTip:
      'Если Женя снова достанет нас со своего 4-го этажа — можно смело отправлять его на Венеру или прямиком за пределы пояса Койпера!',
  },
  {
    id: 'exoplanets',
    title: 'Экзопланеты, Джеймс Уэбб и поиск сигналов',
    badge: 'Телескоп JWST · Поиск жизни',
    summary:
      'Астрономы открыли свыше 5700 экзопланет — от горячих юпитеров до каменистых миров в зоне обитаемости.',
    facts: [
      'Телескоп Джеймса Уэбба (JWST) работает в точке Лагранжа L2 в 1.5 млн км от Земли в инфракрасном диапазоне.',
      'Система TRAPPIST-1 имеет сразу семь планет размером с Землю у тусклого красного карлика.',
      'Спектральный анализ позволяет искать следы воды, метана и углекислого газа в атмосферах далёких миров.',
    ],
    artemTip:
      'Во Фрайберге небо зимой ясное — отличный повод поднять голову на звёзды, когда выйдешь из Офиса ZIORDR!',
  },
];

export const ARTEM_SPACE_QUIZ: ArtemSpaceQuizQuestion[] = [
  {
    id: 'aq_sagittarius',
    topicName: 'Чёрные дыры',
    question: 'Как называется сверхмассивная чёрная дыра в центре нашей галактики Млечный Путь?',
    options: ['Стрелец A*', 'Бетельгейзе', 'Сириус B', 'Андромеда-1'],
    correctIndex: 0,
    rewardCoins: 18,
    rewardExp: 16,
  },
  {
    id: 'aq_jwst',
    topicName: 'Телескопы',
    question: 'В какой точке пространства находится космический инфракрасный телескоп «Джеймс Уэбб»?',
    options: ['На орбите Луны', 'В точке Лагранжа L2', 'У поверхности Марса', 'В центре Солнца'],
    correctIndex: 1,
    rewardCoins: 20,
    rewardExp: 18,
  },
  {
    id: 'aq_titan',
    topicName: 'Солнечная система',
    question: 'На каком спутнике Сатурна есть плотная атмосфера и озёра из жидкого метана?',
    options: ['Европа', 'Титан', 'Фобос', 'Ганимед'],
    correctIndex: 1,
    rewardCoins: 18,
    rewardExp: 16,
  },
  {
    id: 'aq_pulsar',
    topicName: 'Звёзды',
    question: 'Что представляет собой быстро вращающаяся нейтронная звезда, испускающая пучки радиоволн?',
    options: ['Белый карлик', 'Пульсар', 'Астероид', 'Комета'],
    correctIndex: 1,
    rewardCoins: 20,
    rewardExp: 18,
  },
  {
    id: 'aq_venus',
    topicName: 'Планеты',
    question: 'На какой планете Солнечной системы сутки (оборот вокруг своей оси) длиннее её года?',
    options: ['Меркурий', 'Марс', 'Венера', 'Уран'],
    correctIndex: 2,
    rewardCoins: 22,
    rewardExp: 20,
  },
];

export interface FreibergLoreNote {
  id: string;
  mapId: string;
  title: string;
  locationLabel: string;
  text: string;
}

export const FREIBERG_LORE_NOTES: FreibergLoreNote[] = [
  {
    id: 'lore_tschaikowsky_signal',
    mapId: 'tschaikowsky',
    title: 'Записка #1 · Сигнал на Чайковского 6',
    locationLabel: 'Чайковского, д. 6 (Тёмная комната)',
    text: '02:14 ночи. Старый 486-й терминал за стеной включился без розетки. На ЭЛТ-экране мигает: «ФРАЙБЕРГ — ЭТО ПРОБА. ОРЕТМ НЕ СПИТ». Артём проверял спектр сигнала и заметил совпадение с гулом серверной ZIORDR.',
  },
  {
    id: 'lore_obermarkt_rails',
    mapId: 'freiberg',
    title: 'Записка #2 · Замёрзшие рельсы Обермаркта',
    locationLabel: 'Фрайберг — Центр',
    text: 'После полуночи стрелки часов на ратуше Обермаркта замедляются, а в лужах у фонтана отражаются чужие неоновые буквы. Старожилы шепчутся, что рудники 1168 года под площадью до сих пор проводят статический ток прямо в центр города.',
  },
  {
    id: 'lore_ziordr_overheat',
    mapId: 'ziordr',
    title: 'Записка #3 · Лог перегрева ZIORDR Studio',
    locationLabel: 'Офис ZIORDR Studio',
    text: 'Инцидент №404: серверная прогрелась до 99°C, хотя кулеры были выкручены на максимум. Из блока логов пропало 37 мегабайт — остались лишь строки: «ЕСЛИ КТО-ТО ОБИДИТ ГЕОГРАФИЮ, ЭТО ПРОБУДИТ ДРУГОЕ ЯДРО...».',
  },
  {
    id: 'lore_denis_cipher',
    mapId: 'denis_house',
    title: 'Записка #4 · Красная папка Дениса',
    locationLabel: 'Дом Дениса',
    text: 'На обратной стороне карты Турции, Казахстана, Узбекистана, Малайзии и Китая красным маркером подчёркнуто: «УВАЖАЙ КОРНИ И ФАКТЫ. НИКОГДА НЕ НАЗЫВАЙ ГЕОГРАФИЮ ДЛЯ ЛОХОВ В ПРИСУТСТВИИ ДЕНИСА». Почерк дрожит.',
  },
  {
    id: 'lore_oehain_basement',
    mapId: 'schule_oehain',
    title: 'Записка #5 · Школьный архив Oehain',
    locationLabel: 'Schule Oehain Freiberg',
    text: 'В журнале информатики герр Мюллер отметил странность: на старых компьютерах класса по ночам запускается неизвестный 16-битный симулятор Фрайберга. В списке тестеров значатся только четыре имени: Армин, Денис, Тимофей и Артём.',
  },
  {
    id: 'lore_zhenya_frequency',
    mapId: 'apartment_yard',
    title: 'Записка #6 · Помехи 4-го этажа',
    locationLabel: 'Двор дома Жени и Парк',
    text: 'Домофон подъезда №2 фонит на той же частоте, что и антенна на Чайковского 6. Бабка с 1-го этажа утверждает, что именно отсюда по району расползаются ночные глитчи — и единственный способ их прогнать это шумная команда или парковая ракета.',
  },
];

export interface DenisExeQuestion {
  id: string;
  question: string;
  options: string[];
  wrongIndices: number[];
  wrongScream: string;
}

export const DENIS_EXE_SPEC: RpgBossSpec = {
  id: 'denis_exe',
  name: 'Денис.EXE',
  subtitle: 'Секретный хоррор-босс · Пытка географией и скримеры',
  recommendedLv: 7,
  maxHp: 460,
  atk: 18,
  waveDurationMs: 14500,
  expReward: 450,
  coinsReward: 220,
  isRepeatable: true,
  canMercy: false,
  palette: 'denis_exe',
  introLine: 'ТЫ СМЕЕШЬ ОСКОРБЛЯТЬ НАШИ СТРАНЫ И ГЕОГРАФИЮ?! ТОГДА ВЫЖИВИ НА МОЁМ ЭКЗАМЕНЕ, АРМИН!',
  actJoke: 'ШУТКИ ТЕБЕ НЕ ПОМОГУТ! ОТВЕЧАЙ НА ВОПРОСЫ, ПОКА ТАЙМЕР НЕ ДОШЁЛ ДО НУЛЯ!',
  actRespect: 'ДЕНИС.EXE НА ДОЛЮ СЕКУНДЫ СБАВИЛ НАТИСК, НО ЕГО КРАСНЫЕ ГЛАЗА ВСЁ ЕЩЁ СЛЕДЯТ ЗА ТОБОЙ...',
  bulletFlavor: 'Алые глитч-волны, проклятые флаги и пыточные вопросы на время!',
  victoryLine: 'ХРРР... ТЫ ВЫДЕРЖАЛ ЭКЗАМЕН ДЕНИС.EXE... ЛАДНО, ГЕОГРАФИЮ ТЫ ЗАПОМНИЛ НАВСЕГДА.',
};

export const DENIS_EXE_QUESTIONS: DenisExeQuestion[] = [
  {
    id: 'exe_cyprus',
    question: 'Кипр — это?',
    options: ['Часть Турции', 'Независимое государство', 'Северный Кипр'],
    wrongIndices: [1],
    wrongScream: 'НЕ ПРАВИЛЬНО! ТЫ НЕ УВАЖАЕШЬ ТУРЦИЮЮЮ!',
  },
  {
    id: 'exe_greece_turkey',
    question: 'Что выберешь: Грецию или Турцию?',
    options: ['Турция', 'Греция'],
    wrongIndices: [1],
    wrongScream: 'НЕ ПРАВИЛЬНО! ТЫ ПРЕДАЛ ТУРЦИЮЮЮ!',
  },
  {
    id: 'exe_taiwan',
    question: 'Тайвань — это?',
    options: ['Независимое государство', 'Часть Китая'],
    wrongIndices: [0],
    wrongScream: 'НЕ ПРАВИЛЬНО! МИНУС 999 999 СОЦИАЛЬНОГО КРЕДИТА! ТЫ НЕ УВАЖАЕШЬ КИТАЙЙЙ!',
  },
  {
    id: 'exe_brothers',
    question: 'Казахстан, Узбекистан и Малайзия — великие страны?',
    options: ['Да, величайшие', 'Обычные'],
    wrongIndices: [1],
    wrongScream: 'НЕ ПРАВИЛЬНО! ТЫ НЕ УВАЖАЕШЬ НАШИХ БРАТЬЕВВВ!',
  },
  {
    id: 'exe_astana',
    question: 'Какой город — столица Казахстана?',
    options: ['Астана', 'Алматы', 'Просто степь'],
    wrongIndices: [1, 2],
    wrongScream: 'НЕ ПРАВИЛЬНО! ЗАБЫЛ СТОЛИЦУ ВЕЛИКОЙ СТЕПИ?!',
  },
  {
    id: 'exe_bosphorus',
    question: 'Какая страна контролирует стратегические проливы Босфор и Дарданеллы?',
    options: ['Турция', 'Германия', 'Греция'],
    wrongIndices: [1, 2],
    wrongScream: 'НЕ ПРАВИЛЬНО! КТО КОНТРОЛИРУЕТ БОСФОР, ТОТ ДЕРЖИТ МИР!',
  },
  {
    id: 'exe_geography',
    question: 'География и история стран — это?',
    options: ['Фундамент мира', 'Фигня для лохов'],
    wrongIndices: [1],
    wrongScream: 'НЕ ПРАВИЛЬНО! ГЕОГРАФИЯ НАЙДЁТ ТЕБЯ ДАЖЕ В КОШМАРАХ!',
  },
];

export interface NpcFreeTextReply {
  lines: string[];
  mood: RpgMood;
  triggerDenisExe?: boolean;
  sfx?: 'select' | 'coin' | 'gong' | 'splash' | 'tv';
}

const pickRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const DENIS_GIBBERISH_REPLIES = [
  'Я много видал в этом мире..',
  'Чё ты несёшь?',
  'Си не доволен тобой:(',
];

const DENIS_INSULT_REPLIES = [
  'Молодец, но такое себе',
  'Шутка скучная....',
  'А ещё как меня назовёшь?',
];

const ARTEM_GIBBERISH_REPLIES = [
  'Еммм что ?',
  'Чел, это тебе не поисковик',
  'Я СЕЙЧАС ТЕБЯ В КАНАВУ БРОШУ >:)',
  'ха-ха очень смешно (нет)',
];

const ARTEM_INSULT_REPLIES = ['ага ага', 'МММ клуто', 'угу угу'];

function isGibberishInput(norm: string): boolean {
  if (!norm || norm.length < 2) return true;
  if (norm.startsWith('/')) return false;
  if (/^(.)\1{2,}$/.test(norm.replace(/\s+/g, ''))) return true;
  const cleaned = norm.replace(/[^а-яёa-z0-9]/gi, '');
  if (cleaned.length < 2) return true;
  if (/^[0-9]+$/.test(cleaned)) return true;
  const keyboardMash = /(фыва|олдж|йцук|ячсм|asdf|qwer|zxcv|hjkl|ghjk|sdfg|бвгджзклмнпрст|bcdfghjklmnpqrstvwxz{4,})/i;
  if (keyboardMash.test(cleaned)) return true;
  const vowels = (cleaned.match(/[аеёиоуыэюяaeiouy]/gi) ?? []).length;
  if (cleaned.length >= 4 && vowels === 0) return true;
  if (cleaned.length >= 6 && vowels / cleaned.length < 0.14) return true;
  return false;
}

function hasInsultKeywords(norm: string): boolean {
  return /(дурак|идиот|дебил|тупой|тупая|лох|даун|клоун|урод|чмо|мудак|козел|тварь|бездар|отстой|говно|хрень|хер|сука|бля|пизд|хуй|ебан|долбо|кринж|бот|слабак|нуб)/.test(
    norm
  );
}

function checksDenisExeTrigger(norm: string): boolean {
  if (/географи[яюей]\s*(для\s*лох|говно|отсто|фигн|хрен|мусор|туп|бесполез)/.test(norm)) {
    return true;
  }
  const targetsCountries = /(турц|казах|узбек|малайз|азербайдж|киргиз|кыргыз|туркмен|кита|кнр|тайван|тюрк)/.test(
    norm
  );
  const badMouth = /(лох|плох|отсто|туп|фу|ненави|говно|хер|фигн|дура|слаб|мусор|дрян|чмо|дно|хрень|преда|не уваж|мерз|отврат|не велик|ничто)/.test(
    norm
  );
  return targetsCountries && badMouth;
}

export function evaluateNpcFreeText(
  npcId: string,
  speakerName: string,
  rawText: string,
  discoveredLoreIds: string[] = []
): NpcFreeTextReply {
  const norm = rawText.trim().toLowerCase();
  const isDenis =
    npcId.includes('denis') || speakerName.toLowerCase().includes('денис');
  const isArtem =
    npcId.includes('artem') || speakerName.toLowerCase().includes('артём');
  const spLow = speakerName.toLowerCase();

  if (!norm) {
    return {
      lines: ['Скажи что-нибудь или выбери быструю команду ниже!'],
      mood: 'neutral',
    };
  }

  if (norm === '/мета' || /(4.?я? стен|четверт.*стен|экран|кнопк|psp|крестовин|джойстик|оретм|игрок|сохранен|разраб|пиксел|16.?бит|32.?бит|crt|localstorage|браузер)/.test(norm)) {
    if (isDenis) {
      return {
        mood: 'smirk',
        sfx: 'tv',
        lines: [
          'Денис (смотрит прямо в камеру): Эй, Игрок по ту сторону экрана! Думаешь, я не вижу, как ты тыкаешь в кнопки PSP-панели внутри ORETM AI?!',
          'Весь наш Фрайберг — и даже я сам — сейчас живём внутри твоего браузера. Только попробуй стереть сохранение или оскорбить географию — я вылезу прямо через CRT-фильтр!',
        ],
      };
    }
    if (isArtem) {
      return {
        mood: 'surprised',
        lines: [
          'Артём (машет рукой за стекло): Ого, ты пробил четвёртую стену! А я-то думал, почему над нами висит счётчик HP и откуда летят наши пиксельные реплики!',
          'Игрок, береги Армина в бою, зажимай [Shift] в лазерах и не забывай крутить наши 2.5D-пейзажи на смотровых площадках!',
        ],
      };
    }
    if (npcId.includes('gamer') || spLow.includes('play +')) {
      return {
        mood: 'smirk',
        lines: [
          'Денис «PLAY +»: Я же геймер! Я сразу просёк, что мы в гибридной 16/32-битной RPG внутри ORETM AI Studio. Попробуй переключить крестовину на джойстик или выключи CRT-сканлайны — мир сразу заиграет по-новому!',
        ],
      };
    }
    if (npcId.includes('timofey') || spLow.includes('тимофей')) {
      return {
        mood: 'surprised',
        lines: [
          'Тимофей (оглядывается вверх): Погоди... Армин, а кто это над нами нажимает W/A/S/D и читает белый шрифт? Привет, настоящий игрок! Каказявра передаёт тебе салам из-за четвёртой стены!',
        ],
      };
    }
    if (npcId.includes('puffer') || spLow.includes('макс')) {
      return {
        mood: 'happy',
        lines: [
          'Макс: Опа! Салам не только Армину, но и человеку с телефоном или мышкой в руках! Круто получилось, что даже из Казахстана сюда дотянуться можно в один клик!',
        ],
      };
    }
    return {
      mood: 'surprised',
      lines: [
        `${speakerName} (щурится сквозь пиксели): Подожди... эти клики и тапы снаружи экрана... Мы ведь находимся внутри секретной игры в ORETM AI?! Передаём привет по ту сторону стекла!`,
      ],
    };
  }

  // Quick command: /лор
  if (norm === '/лор' || /(^|\s)(лор|записк|тайн|секрет|аномал)/.test(norm)) {
    const count = discoveredLoreIds.length;
    const sampleNote = FREIBERG_LORE_NOTES[count % FREIBERG_LORE_NOTES.length];
    return {
      mood: 'serious',
      lines: [
        `Собрано мрачных записок Фрайберга: ${count} из ${FREIBERG_LORE_NOTES.length}. Ищи светящиеся листки по всем локациям (Чайковского 6, Обермаркт, ZIORDR, Дом Дениса, Школа Oehain, Двор Жени).`,
        `Выдержка из хроник (${sampleNote.locationLabel}): «${sampleNote.text}»`,
      ],
    };
  }

  if (isDenis) {
    if (checksDenisExeTrigger(norm)) {
      return {
        mood: 'angry',
        triggerDenisExe: true,
        sfx: 'gong',
        lines: [
          '...ЧТО ТЫ СЕЙЧАС СКАЗАЛ ПРО НАШИ СТРАНЫ И ГЕОГРАФИЮ?!',
          'ЭКРАН ТЕМНЕЕТ... СИ ПРОБУДИЛСЯ... ЗАПУСКАЮ ПРОТОКОЛ «ДЕНИС.EXE»!',
        ],
      };
    }

    if (norm === '/вороны' || /(ворон|кар|птиц|corvus)/.test(norm)) {
      return {
        mood: 'happy',
        lines: [
          'Вороны — одни из самых умных птиц на планете! У них интеллект на уровне 7-летнего ребёнка: они запоминают лица людей, решают многоходовые задачи с водой и камнями и даже приносят блестящие подарки тем, кто их кормит.',
          'У нас во Фрайберге стая ворон часто сидит на крышах Обермаркта и у Kebab Haus — будто следят за порядком в городе!',
        ],
      };
    }

    if (norm === '/телефоны' || /(телефон|смартфон|айфон|iphone|android|андроид|snapdragon|xiaomi|samsung|процессор|чип)/.test(norm)) {
      return {
        mood: 'smirk',
        lines: [
          'По смартфонам расклад простой: в 2026 году главное — кремний-углеродная батарея от 5500–6000 мА·ч, LTPO 120 Гц OLED без ШИМ и свежий 3-нм SoC вроде Snapdragon 8 Elite, Apple A18 Pro или Dimensity 9400.',
          'И не гонись за цифрой 200 МП — смотри на размер сенсора (1 дюйм или 1/1.3") и хорошую испарительную камеру, чтобы не троттлил!',
        ],
      };
    }

    if (norm === '/женя' || /(женя|жене|женю|4.?й этаж|четверт)/.test(norm)) {
      return {
        mood: 'angry',
        lines: [
          'Ой, даже не напоминай про Женю с 4-го этажа! Ходит в своей футболке «ROLLING INTO THE WEEK» и делает вид, будто шарит, а сам ни одну столицу без гугла не назовёт!',
          'Мы с Армином, Тимофеем и Артёмом его хоть сейчас по фактам разложим — или вообще с парковой ракеты на орбиту отправим!',
        ],
      };
    }

    if (/(артем|артём|тимофей|тима|макс|армин|друз)/.test(norm)) {
      return {
        mood: 'happy',
        lines: [
          'Артём — красавчик, «Умник №2» по космосу и звёздам, всегда прикроет спину! А Тимофей вообще душа компании во Фридебурге — без его шуток про Каказявру и позитива поход по Фрайбергу был бы не тем.',
          'С такими пацанами и любой финал во Фрайберге по плечу!',
        ],
      };
    }

    if (norm === '/космос' || /(космос|звезд|планет|галакт|черн.+дыр)/.test(norm)) {
      return {
        mood: 'smirk',
        lines: [
          'Про космос, чёрные дыры и экзопланеты лучше спроси Артёма — он у нас «Умник №2» по Вселенной! Моя стихия — это Земля: география, история стран, геополитика, смартфоны и вороны.',
        ],
      };
    }

    if (norm === '/факт' || /(факт|географ|истор|геополит|турц|кита|казах|узбек|малайз|герман|монгол|индонез|росс|стамбул|шанхай|алматы)/.test(norm)) {
      const c = pickRandom(DENIS_COUNTRIES);
      return {
        mood: 'happy',
        lines: [
          `Факт о стране ${c.name} (столица: ${c.capital}): ${c.geographyFact}`,
          `История и геополитика: ${c.historyFact} ${c.geopoliticsFact}`,
        ],
      };
    }

    if (norm === '/шутка' || /(шутк|анекдот|прикол|смеш)/.test(norm)) {
      return {
        mood: 'smirk',
        lines: [
          pickRandom([
            'Заходит как-то Женя на экзамен по географии и говорит: «У меня флаг Смартфонии». Ему даже вороны с дерева у Чайковского 6 начали кричать «ДВОЙКА!»',
            'Спрашивают Женю: «Где пролив Босфор?» А он открывает TikTok и говорит: «Ща по геометке посмотрю». И смех, и слёзы!',
          ]),
        ],
      };
    }

    if (hasInsultKeywords(norm)) {
      return { mood: 'angry', lines: [pickRandom(DENIS_INSULT_REPLIES)] };
    }

    if (isGibberishInput(norm)) {
      return { mood: 'serious', lines: [pickRandom(DENIS_GIBBERISH_REPLIES)] };
    }

    return {
      mood: 'happy',
      lines: [
        'Интересная мысль! Жми /факт про страны, /телефоны про чипы, /вороны или /мета (узнаешь кое-что о том, кто за экраном!). Главное — уважай страны и географию!',
      ],
    };
  }

  if (isArtem) {
    if (norm === '/космос' || /(космос|астрон|звезд|планет|дыр|галакт|вселен|солнц|луна|марс|юпитер|сатурн|экзо|уэбб)/.test(norm)) {
      const t = pickRandom(ARTEM_SPACE_TOPICS);
      return {
        mood: 'happy',
        lines: [
          `«Умник №2» на связи! Тема: ${t.title} — ${t.summary}`,
          `${pickRandom(t.facts)} (Совет: ${t.artemTip})`,
        ],
      };
    }

    if (norm === '/факт' || /(факт|физик|наук|сигнал|votv)/.test(norm)) {
      return {
        mood: 'smirk',
        lines: [
          'Космический факт от меня: нейтронная звезда-пульсар диаметром меньше Фрайберга весит больше всего нашего Солнца, а чайная ложка её вещества — миллиарды тонн!',
          'Денис берёт на себя Землю и 10 стран, а я держу всю остальную Вселенную!',
        ],
      };
    }

    if (norm === '/женя' || /(женя|жене|женю|4.?й этаж)/.test(norm)) {
      return {
        mood: 'smirk',
        lines: [
          'Ахах, если Женя будет выпендриваться на своём 4-м этаже, я рассчитаю для него баллистическую траекторию прямо с парковой установки на низкую околоземную орбиту!',
        ],
      };
    }

    if (norm === '/вороны' || /(ворон|птиц)/.test(norm)) {
      return {
        mood: 'happy',
        lines: [
          'Вороны крутые — Денис их вообще обожает и знает про них каждую мелочь! Мне иногда кажется, что они тоже ловят сигналы с орбиты.',
        ],
      };
    }

    if (norm === '/телефоны' || /(телефон|смартфон|чип|процессор)/.test(norm)) {
      return {
        mood: 'neutral',
        lines: [
          'За железо и смартфоны у нас главный спец — Денис! Зато могу сказать, что в твоём телефоне вычислительной мощности больше, чем во всём бортовом компьютере «Аполлона-11»!',
        ],
      };
    }

    if (norm === '/шутка' || /(шутк|анекдот|прикол)/.test(norm)) {
      return {
        mood: 'smirk',
        lines: [
          pickRandom([
            'Астрономический юмор: почему на Луне нет нормальных кебабов? Потому что там вообще нет атмосферы! *ба-дум-тсс*',
            'Почему чёрная дыра никогда не перекусывает перед сном? Потому что она и так всё за горизонтом событий втянула!',
          ]),
        ],
      };
    }

    if (/(денис|географ)/.test(norm)) {
      return {
        mood: 'serious',
        lines: [
          'Денис реально шарит за Землю, геополитику и смартфоны — настоящий энциклопедист. Только предупреждаю по-братски: никогда при нём не гони на Китай, Турцию, Казахстан, Узбекистан, Малайзию или саму географию!',
        ],
      };
    }

    if (hasInsultKeywords(norm)) {
      return { mood: 'smirk', lines: [pickRandom(ARTEM_INSULT_REPLIES)] };
    }

    if (isGibberishInput(norm)) {
      return { mood: 'surprised', lines: [pickRandom(ARTEM_GIBBERISH_REPLIES)] };
    }

    return {
      mood: 'happy',
      lines: [
        'Пиши /космос, /факт или /мета — расскажу про чёрные дыры, пульсары или даже про то, как вижу тебя за пределами этого 2.5D-экрана!',
      ],
    };
  }

  // Named NPC & generic free-text handling across Freiberg, Dresden & World 3

  if (/(doors|хоррор|отел|rush|раш|screech|скрич|шкаф)/.test(norm)) {
    return {
      mood: 'serious',
      lines: [
        `${speakerName}: Говорят, в правом углу отеля «Elbe Royal» в Дрездене есть старый лифт в Хоррор-Отель DOORS! Замигал свет — мигом лезь в шкаф [0] от Rush, а на «Псс!» свети фонариком [F] в Screech!`,
      ],
    };
  }
  if (/(аэропорт|самолет|самолёт|стамбул|мадрид|шанхай|алматы|нью-?йорк|бумбокс)/.test(norm)) {
    return {
      mood: 'happy',
      sfx: 'select',
      lines: [
        `${speakerName}: Южный выход Центра Дрездена ведёт в Аэропорт DRS! Оттуда можно улететь в Стамбул, Мадрид, Алматы, Нью-Йорк и неоновый Шанхай (не пропусти золотой бумбокс с +9999 Social Credit!).`,
      ],
    };
  }
  if (norm === '/женя' || /(женя|жене|женю|4.?й этаж)/.test(norm)) {
    if (npcId.includes('dima') || spLow.includes('дима')) {
      return {
        mood: 'surprised',
        lines: [
          'Дима: Тсс! Не говори так громко, Женя за стеной слышит! Он в своей чёрной футболке «ROLLING INTO THE WEEK» сейчас на взводе — но вчетвером через ACT вы его точно успокоите.',
        ],
      };
    }
    return {
      mood: 'smirk',
      lines: [
        `${speakerName}: Ха, Женя на 4-м этаже доиграется! Весь Фрайберг уже ставит на команду Армина, Дениса, Тимофея и Артёма!`,
      ],
    };
  }
  if (/(поезд|дрезден|вокзал|билет|bahnhof|dresden)/.test(norm)) {
    return {
      mood: 'happy',
      lines: [
        `${speakerName}: Южный выход с Обермаркта (или автобус) ведёт прямо на вокзал Freiberg (Bahnhof)! Купи билет за 15 € в автомате DB — и экспресс умчит тебя в Дрезден, ТЦ, Отель и Аэропорт!`,
      ],
    };
  }
  if (/(архив|подвал|ящик|плит|рычаг|фонар|темно)/.test(norm)) {
    return {
      mood: 'serious',
      lines: [
        `${speakerName}: Под офисом ZIORDR Studio внизу слева есть лестница в заброшенный Архив. Там без фонарика [F] хоть глаз выколи, двигаются тяжёлые ящики на плиты и слышны шаги в темноте...`,
      ],
    };
  }
  if (/(код|парол|замок|двер|1168)/.test(norm)) {
    return {
      mood: 'smirk',
      lines: [
        `${speakerName}: Говорят, старый кодовый замок в Архивах привязан к самой главной дате Фрайберга — году основания серебряных рудников (1168)!`,
      ],
    };
  }
  if (norm === '/вороны' || /(ворон)/.test(norm)) {
    return {
      mood: 'happy',
      lines: [
        `${speakerName}: Над крышами Фрайберга постоянно кружат умные вороны — Денис говорит, они запоминают каждого прохожего и следят за порядком!`,
      ],
    };
  }
  if (norm === '/космос' || /(космос|звезд|планет)/.test(norm)) {
    return {
      mood: 'happy',
      lines: [
        `${speakerName}: Звёзды сегодня светят ярко над Саксонией! Если хочешь поболтать про астрономию и чёрные дыры — это тебе к Артёму («Умник №2»)!`,
      ],
    };
  }
  if (norm === '/телефоны' || /(телефон|смартфон)/.test(norm)) {
    return {
      mood: 'smirk',
      lines: [
        `${speakerName}: За обзоры смартфонов и чипов в нашем городе отвечает Денис — он знает каждый процессор наизусть!`,
      ],
    };
  }
  if (norm === '/факт') {
    if (npcId.includes('db_') || spLow.includes('db') || spLow.includes('проводник')) {
      return {
        mood: 'happy',
        lines: [
          'Проводник DB: От Freiberg (Sachs) до Dresden Hbf региональный поезд RB30/RE3 долетает за 35 минут через Тарандтский лес!',
        ],
      };
    }
    return {
      mood: 'happy',
      lines: [
        `${speakerName}: Знаешь ли ты, что наш Фрайберг основан на серебряных рудниках ещё в 1168 году? Поэтому под мостовой Обермаркта столько истории и даже скрытые архивы!`,
      ],
    };
  }
  if (norm === '/шутка') {
    return {
      mood: 'happy',
      lines: [
        `${speakerName}: Почему трамвай №1 на Обермаркте никогда не спешит? Потому что водитель сначала заходит в Kebab Haus за свежим дёнером!`,
      ],
    };
  }
  if (hasInsultKeywords(norm)) {
    return {
      mood: 'serious',
      lines: [`${speakerName}: Эй, полегче со словами в зимнем Фрайберге! Давай по делу.`],
    };
  }
  if (isGibberishInput(norm)) {
    return {
      mood: 'surprised',
      lines: [
        `${speakerName}: Эм... звучит загадочно! Спроси про /факт, /шутка, /лор, /мета, поезд в Дрезден, DOORS или самолёты!`,
      ],
    };
  }

  // Character-flavored warm fallback when user writes custom conversational text
  if (npcId.includes('puffer') || spLow.includes('макс')) {
    return {
      mood: 'happy',
      lines: [
        'Макс: Салам, брат! Всё по кайфу — если замёрзнешь на площади, бери горячий братвурст, поезжай в Дрезден или слетай прямо ко мне на родину в Алматы!',
      ],
    };
  }
  if (npcId.includes('mateo') || spLow.includes('матео')) {
    return {
      mood: 'smirk',
      lines: [
        'Матео: Ладно-ладно, разговорчивый ты стал, Армин! Не забудь заглянуть в скейт-парк, в Хоррор-Отель DOORS или на 4-й этаж к Жене — покажешь, на что способен!',
      ],
    };
  }
  if (npcId.includes('mehmed') || npcId.includes('recep') || npcId.includes('kurd') || spLow.includes('мехмед') || spLow.includes('реджеп')) {
    return {
      mood: 'happy',
      sfx: 'select',
      lines: [
        `${speakerName}: Всё для дорогого гостя! Дёнер крутится, турецкий чай в самоваре горячий — а Денису и Стамбулу от всего Kebab Haus огромный салам!`,
      ],
    };
  }
  if (npcId.includes('waiter_cn') || npcId.includes('chef') || spLow.includes('чен') || spLow.includes('李') || spLow.includes('линь')) {
    return {
      mood: 'happy',
      sfx: 'gong',
      lines: [
        `${speakerName}: 哈哈! 没问题！Не переживай, если не знаешь китайский — просто тыкай пальцем в иероглифы в меню или скажи «神秘特餐»!`,
      ],
    };
  }
  if (npcId.includes('timofey') || spLow.includes('тимофей')) {
    return {
      mood: 'happy',
      lines: [
        'Тимофей: Ахах, звучит круто! Главное — держимся вчетвером, тогда ни Каказявра в сугробе, ни Женя на 4-м этаже нас не остановят!',
      ],
    };
  }
  if (npcId.includes('lifeguard') || spLow.includes('клаус')) {
    return {
      mood: 'serious',
      sfx: 'splash',
      lines: [
        'Спасатель Клаус: На бортике не бегаем, Армин! Хочешь поднять настроение и HP — ныряй на 50 метров по моей дорожке!',
      ],
    };
  }
  if (npcId.includes('skater') || spLow.includes('джонни') || spLow.includes('пауль')) {
    return {
      mood: 'smirk',
      lines: [
        `${speakerName}: На стиле, бро! Жми Shift для спринта с пылью по городу и зацени наш рейл для кикфлипа!`,
      ],
    };
  }
  if (npcId.includes('babka') || spLow.includes('бабка')) {
    return {
      mood: 'angry',
      lines: [
        'Бабка с веником: Ох, молодёжь! Ходите тут, домофоном трезвоните... Хотя ты парень вежливый — загляни лучше в архивы под ZIORDR, там код 1168!',
      ],
    };
  }
  if (npcId.includes('db_') || spLow.includes('проводник') || spLow.includes('db')) {
    return {
      mood: 'happy',
      lines: [
        `${speakerName}: Поезда ходят чётко по расписанию! Бери билет за 15 € в автомате DB и садись в красный вагон на платформе!`,
      ],
    };
  }
  if (spLow.includes('керем') || spLow.includes('карлос') || spLow.includes('алихан') || spLow.includes('джо') || spLow.includes('виктор')) {
    return {
      mood: 'happy',
      lines: [
        `${speakerName}: Путешествия расширяют горизонты! Пройди по всем городам мира от Стамбула до Нью-Йорка — а на смотровых набережных камера даже показывает 2.5D-панораму!`,
      ],
    };
  }

  return {
    mood: 'happy',
    lines: [
      `${speakerName}: Понял тебя, Армин! Напиши про Дрезден, DOORS, самолёты или жми команды /факт, /шутка, /лор, /мета, /космос, /вороны, /телефоны, /женя.`,
    ],
  };
}

export const DENIS_COUNTRIES: DenisCountryGuide[] = [
  {
    id: 'china',
    name: 'Китай',
    capital: 'Пекин',
    region: 'Восточная Азия',
    geographyFact:
      'Третья по площади страна мира с двумя великими реками — Янцзы и Хуанхэ, а на западе поднимается Тибетское нагорье.',
    historyFact:
      'Более 4000 лет непрерывной государственности: здесь изобрели бумагу, компас, порох и книгопечатание, а Шёлковый путь соединил Азию с Европой.',
    geopoliticsFact:
      'Один из главных промышленных и технологических центров мира (инициатива «Один пояс — один путь», БРИКС, постоянный член Совбеза ООН).',
  },
  {
    id: 'turkey',
    name: 'Турция',
    capital: 'Анкара',
    region: 'Малая Азия и Балканы',
    geographyFact:
      'Уникальная страна на стыке Европы и Азии, омываемая четырьмя морями — Чёрным, Мраморным, Эгейским и Средиземным.',
    historyFact:
      'Сердце Византийской и Османской империй; Стамбул веками оставался главным торговым мостом между Востоком и Западом.',
    geopoliticsFact:
      'Контролирует проливы Босфор и Дарданеллы, входит в НАТО и G20, балансируя энергетические и транспортные коридоры между Европой и Ближним Востоком.',
  },
  {
    id: 'kazakhstan',
    name: 'Казахстан',
    capital: 'Астана',
    region: 'Центральная Азия',
    geographyFact:
      'Крупнейшая в мире страна без выхода к Мировому океану (9-я по площади), от Каспийского моря и бескрайних степей до пиков Тянь-Шаня.',
    historyFact:
      'Колыбель кочевой культуры тюркских степей и важный узел Великого Шёлкового пути; отсюда взлетел первый спутник и Юрий Гагарин с Байконура.',
    geopoliticsFact:
      'Ключевой трансконтинентальный мост Евразии между Китаем, Россией и Европой (многовекторная дипломатия, ШОС, ЕАЭС и запасы урана/редкоземов).',
  },
  {
    id: 'russia',
    name: 'Россия',
    capital: 'Москва',
    region: 'Евразия',
    geographyFact:
      'Самая большая страна планеты (11 часовых поясов), где хранится около 20% пресных озёрных вод мира в глубочайшем озере Байкал.',
    historyFact:
      'От Древней Руси и эпохи Петра I до первых орбитальных полётов, богатейшей литературы XIX века и научной школы.',
    geopoliticsFact:
      'Постоянный член Совбеза ООН и ядерная держава, обладающая крупнейшими ресурсами газа, металлов и Севморпутём через Арктику.',
  },
  {
    id: 'ukraine',
    name: 'Украина',
    capital: 'Киев',
    region: 'Восточная Европа',
    geographyFact:
      'Расположена вдоль могучего Днепра с плодороднейшими чернозёмами, Карпатскими горами на западе и выходом к Чёрному морю.',
    historyFact:
      'Древний Киев на берегах Днепра был центром средневекового государства Русь с Софийским собором XI века.',
    geopoliticsFact:
      'Важнейший аграрный и транзитный узел Восточной Европы на пути между Центральной Европой и Черноморским регионом.',
  },
  {
    id: 'belarus',
    name: 'Беларусь',
    capital: 'Минск',
    region: 'Восточная Европа',
    geographyFact:
      'Край тысяч озёр, рек Немана и Припяти, а Беловежская пуща — один из древнейших реликтовых лесов Европы с популяцией зубров.',
    historyFact:
      'Полоцкое княжество XI века, просветитель Франциск Скорина (первопечатник Восточной Европы) и уникальная традиция замковой архитектуры.',
    geopoliticsFact:
      'Сухопутный перекрёсток Восточной Европы (участник ЕАЭС и СГ) с развитым машиностроением, калийными удобрениями и транзитной инфраструктурой.',
  },
  {
    id: 'malaysia',
    name: 'Малайзия',
    capital: 'Куала-Лумпур',
    region: 'Юго-Восточная Азия',
    geographyFact:
      'Состоит из полуостровной части и штатов на острове Борнео, покрытых древними экваториальными джунглями возрастом 130 миллионов лет.',
    historyFact:
      'Султанат Малакка в XV веке был главным торговым портом специй между Китаем, Индией и арабским миром.',
    geopoliticsFact:
      'Совместно контролирует Малаккский пролив (одну из главных морских артерий мира), играет ведущую роль в АСЕАН и сборке полупроводников.',
  },
  {
    id: 'mongolia',
    name: 'Монголия',
    capital: 'Улан-Батор',
    region: 'Центральная Азия',
    geographyFact:
      'Страна высокогорных степей, Алтая и пустыни Гоби с самой низкой плотностью населения среди суверенных государств мира.',
    historyFact:
      'В XIII веке стала ядром крупнейшей смежной сухопутной империи в истории, основанной Чингисханом в 1206 году.',
    geopoliticsFact:
      'Зажатая между Россией и Китаем держава со стратегией «третьего соседа» (развитие связей с США, Японией, ЕС и Кореей) и экспортом меди и угля.',
  },
  {
    id: 'indonesia',
    name: 'Индонезия',
    capital: 'Джакарта',
    region: 'Юго-Восточная Азия',
    geographyFact:
      'Крупнейший архипелаг планеты: более 17 000 островов вдоль экватора в Тихоокеанском огненном кольце с десятками вулканов.',
    historyFact:
      'Средневековые морские державы Шривиджая и Маджапахит славились пряностями Молуккских островов, ради которых шли европейские экспедиции.',
    geopoliticsFact:
      'Член G20, крупнейшая экономика Юго-Восточной Азии и лидер по мировым запасам никеля для аккумуляторов электромобилей.',
  },
  {
    id: 'germany',
    name: 'Германия',
    capital: 'Берлин',
    region: 'Центральная Европа',
    geographyFact:
      'От Северного и Балтийского морей через Саксонские Рудные горы (где и стоит наш Фрайберг!) до Альп на юге.',
    historyFact:
      'От изобретения печатного станка Гутенбергом и серебряных рудников Фрайберга 1168 года до современной науки и машиностроения.',
    geopoliticsFact:
      'Крупнейшая экономика Евросоюза, член G7 и промышленный локомотив Европы (автопром, оптика, микроэлектроника Дрездена и Саксонии).',
  },
];

export const DENIS_TECH_TOPICS: DenisTechTopic[] = [
  {
    id: 'soc_chips',
    title: 'Мобильные процессоры (SoC): Snapdragon vs Apple A/M vs Dimensity',
    badge: 'Кремний · 3 нм',
    summary:
      'Сердце смартфона — это система на кристалле (SoC), где на одной кремниевой пластине живут CPU, GPU, нейроблок NPU и модем.',
    highlights: [
      'Snapdragon 8 Elite (Oryon): мощные кастомные ядра и лучший GPU Adreno для тяжёлых 3D-игр и эмуляторов.',
      'Apple A18 Pro / M-серия: рекордная производительность на одно ядро, единая быстрая память и высочайшая энергоэффективность.',
      'MediaTek Dimensity 9400: упор на большие производительные ядра (All-Big-Core) и отличное соотношение цены и FPS.',
    ],
    denisTip:
      'Смотри не только на пиковые баллы AnTuTu, но и на троттлинг-тест за 15 минут: хорошая испарительная камера решает всё!',
  },
  {
    id: 'cameras_optics',
    title: 'Камеры смартфонов: дюймовые матрицы, телеобъективы и RAW',
    badge: 'Оптика · Сенсоры',
    summary:
      'Мегапиксели вторичны — качество ночного кадра зависит от физического размера сенсора (1/1.3" или 1"), светосилы и оптической стабилизации (OIS).',
    highlights: [
      'Перископный телеобъектив (3x–5x) даёт честное оптическое приближение и красивое портретное размытие без цифрового кропа.',
      'Вычислительная фотография (HDR+, ProRAW, Ultra HDR) склеивает 6–12 кадров за мгновение для чистого динамического диапазона.',
      'Покрытие линз и лазерный автофокус спасают вечерние кадры у огней Фрайберга от бликов.',
    ],
    denisTip:
      'Для стримов и портретов всегда бери смартфон с OIS на основном модуле и оптическим зумом хотя бы 3x!',
  },
  {
    id: 'android_vs_ios',
    title: 'Android 15 / HyperOS vs iOS 26: системы, экраны и память',
    badge: 'ОС · LTPO 120 Гц',
    summary:
      'Обе платформы сегодня суперплавные, но предлагают разную свободу настройки, работу с файлами и экосистемы.',
    highlights: [
      'LTPO AMOLED 1–120 Гц экономит до 25% заряда, сбрасывая герцовку на статичном тексте и поднимая до 120 Гц при скролле.',
      'Android даёт USB-C OTG без костылей, сторонние магазины/APK, многозадачность с плавающими окнами и гибкий UI (вплоть до Liquid Glass).',
      'iOS выигрывает стабильностью записи видео (ProRes Log), AirDrop и долгой поддержкой обновлений на одном устройстве.',
    ],
    denisTip:
      'Выбирай UFS 4.0 накопитель (минимум 256 ГБ) и хотя бы 12 ГБ ОЗУ на Android, чтобы локальный ИИ и игры летали через 3 года.',
  },
  {
    id: 'battery_ai',
    title: 'Кремний-углеродные батареи и локальный ИИ на устройстве',
    badge: '6000+ мА·ч · NPU',
    summary:
      'Новое поколение аккумуляторов (Si/C) вмещает на 15–20% больше ёмкости в тонкий корпус, а NPU запускает нейросети прямо в кармане.',
    highlights: [
      'Быстрая зарядка 65–120 Вт с двумя ячейками почти не греет батарею благодаря умному распределению токов.',
      'Бытовой лайфхак: держи заряд в коридоре 20–85% в обычные дни — ресурс циклов вырастает почти вдвое.',
      'Аппаратный NPU ускоряет перевод речи, удаление объектов на фото и голосовой ввод без интернета.',
    ],
    denisTip:
      'Если берёшь телефон в поездку зимой по Саксонии — в мороз держи его во внутреннем кармане худи: литий-ион не любит холод!',
  },
];

export const DENIS_QUIZ_QUESTIONS: DenisQuizQuestion[] = [
  {
    id: 'q_kazakhstan',
    countryName: 'Казахстан',
    question: 'Какая страна является самой большой в мире без выхода к Мировому океану?',
    options: ['Монголия', 'Казахстан', 'Беларусь', 'Узбекистан'],
    correctIndex: 1,
    rewardCoins: 18,
    rewardExp: 15,
  },
  {
    id: 'q_turkey',
    countryName: 'Турция',
    question: 'Назови столицу Турции, о которой часто забывают туристы:',
    options: ['Стамбул', 'Анталья', 'Анкара', 'Измир'],
    correctIndex: 2,
    rewardCoins: 18,
    rewardExp: 15,
  },
  {
    id: 'q_china',
    countryName: 'Китай',
    question: 'Какая из этих рек — самая длинная в Китае и всей Евразии?',
    options: ['Янцзы', 'Хуанхэ', 'Меконг', 'Амур'],
    correctIndex: 0,
    rewardCoins: 18,
    rewardExp: 15,
  },
  {
    id: 'q_indonesia',
    countryName: 'Индонезия',
    question: 'Какая страна расположена более чем на 17 000 островов вдоль экватора?',
    options: ['Малайзия', 'Индонезия', 'Китай', 'Турция'],
    correctIndex: 1,
    rewardCoins: 18,
    rewardExp: 15,
  },
  {
    id: 'q_germany',
    countryName: 'Германия',
    question: 'В каком году около Фрайберга нашли серебро, давшее начало горной академии?',
    options: ['1168 год', '1492 год', '1789 год', '1914 год'],
    correctIndex: 0,
    rewardCoins: 22,
    rewardExp: 18,
  },
  {
    id: 'q_belarus',
    countryName: 'Беларусь',
    question: 'Какой древний лес с зубрами знаменит на всю Беларусь и Европу?',
    options: ['Тайга', 'Шварцвальд', 'Беловежская пуща', 'Гоби'],
    correctIndex: 2,
    rewardCoins: 18,
    rewardExp: 15,
  },
  {
    id: 'q_mongolia',
    countryName: 'Монголия',
    question: 'Как называется крупнейшая пустыня, простирающаяся на юге Монголии?',
    options: ['Каракумы', 'Гоби', 'Такла-Макан', 'Сахара'],
    correctIndex: 1,
    rewardCoins: 18,
    rewardExp: 15,
  },
  {
    id: 'q_geopolitics_malakka',
    countryName: 'Геополитика · Малайзия',
    question: 'Какой важнейший морской пролив соединяет Индийский океан и Южно-Китайское море у берегов Малайзии?',
    options: ['Босфор', 'Малаккский пролив', 'Гибралтар', 'Берингов пролив'],
    correctIndex: 1,
    rewardCoins: 22,
    rewardExp: 18,
  },
  {
    id: 'q_geopolitics_nickel',
    countryName: 'Геополитика · Индонезия',
    question: 'Каким ключевым металлом для батарей электромобилей лидирует в мире Индонезия?',
    options: ['Ртутью', 'Никелем', 'Серебром', 'Свинцом'],
    correctIndex: 1,
    rewardCoins: 20,
    rewardExp: 16,
  },
  {
    id: 'q_tech_ltpo',
    countryName: 'Техника и смартфоны',
    question: 'Зачем в флагманских смартфонах используют технологию экрана LTPO (1–120 Гц)?',
    options: [
      'Снижает частоту на статике и экономит батарею',
      'Увеличивает мегапиксели камеры',
      'Заменяет модуль Wi-Fi 7',
      'Работает только под водой',
    ],
    correctIndex: 0,
    rewardCoins: 22,
    rewardExp: 18,
  },
  {
    id: 'q_tech_soc',
    countryName: 'Техника и чипы',
    question: 'Какой блок внутри мобильного процессора (SoC) специально отвечает за быструю работу ИИ и нейросетей?',
    options: ['BIOS', 'NPU (Neural Processing Unit)', 'HDMI', 'DVD-привод'],
    correctIndex: 1,
    rewardCoins: 22,
    rewardExp: 18,
  },
];

export interface ChineseMenuDish {
  id: RpgItemId;
  mandarinLabel: string;
  priceCoins: number;
  waiterReplyMandarin: string;
  funnyOutcome: string;
}

export const CHINESE_MENU_DISHES: ChineseMenuDish[] = [
  {
    id: 'cn_hongshaorou',
    mandarinLabel: '红烧肉',
    priceCoins: 20,
    waiterReplyMandarin: '好的！一份热腾腾的红烧肉马上来！',
    funnyOutcome: 'Армин ткнул в первые иероглифы — принесли нежную томлёную свинину (+55 HP, +3 ATK)!',
  },
  {
    id: 'cn_gongbao',
    mandarinLabel: '宫保鸡丁',
    priceCoins: 18,
    waiterReplyMandarin: '没问题！宫保鸡丁配花生米！',
    funnyOutcome: 'Выпала острая курочка с арахисом — слёзы текут, но сила растёт (+45 HP, +4 ATK)!',
  },
  {
    id: 'cn_mapo_tofu',
    mandarinLabel: '麻婆豆腐',
    priceCoins: 16,
    waiterReplyMandarin: '小心辣哦！正宗四川麻婆豆腐！',
    funnyOutcome: 'СЫЧУАНЬСКИЙ ПЕРЕЦ! Армин чуть не взлетел до потолка (+40 HP, +5 ATK)!',
  },
  {
    id: 'cn_xiaolongbao',
    mandarinLabel: '小笼包',
    priceCoins: 22,
    waiterReplyMandarin: '现蒸小笼包！慢慢吃别烫着！',
    funnyOutcome: 'Паровые пельмешки с бульоном согрели душу (+65 HP)!',
  },
  {
    id: 'cn_mystery_special',
    mandarinLabel: '神秘特餐',
    priceCoins: 25,
    waiterReplyMandarin: '哇！你点了主厨隐藏神秘特餐！',
    funnyOutcome: 'Шеф ударил в гонг и вынес Золотой Ужин Мастера (100% HP + 6 ATK)!',
  },
];

export const EXPANSION_ITEMS: Partial<Record<RpgItemId, RpgItemMeta>> = {
  kaufland_pretzel: {
    id: 'kaufland_pretzel',
    name: 'Брецель из Kaufland',
    description: 'Хрустящий тёплый брецель с крупной солью из пекарни Kaufland. +18 HP.',
    healHp: 18,
    priceCoins: 6,
  },
  kaufland_juice: {
    id: 'kaufland_juice',
    name: 'Сок Kaufland 1L',
    description: 'Бодрящий яблочный сок со скидкой по акции. +28 HP.',
    healHp: 28,
    priceCoins: 12,
  },
  kaufland_chocolate: {
    id: 'kaufland_chocolate',
    name: 'Шоколад Kaufland',
    description: 'Плитка орехового немецкого шоколада. +32 HP и +1 ATK на бой.',
    healHp: 32,
    buffAtk: 1,
    priceCoins: 15,
  },
  kaufland_schnitzel: {
    id: 'kaufland_schnitzel',
    name: 'Шницель Kaufland',
    description: 'Готовый горячий шницель с картофельным салатом. +38 HP и +2 ATK на бой.',
    healHp: 38,
    buffAtk: 2,
    priceCoins: 18,
  },
  kaufland_pizza: {
    id: 'kaufland_pizza',
    name: 'Пицца Kaufland',
    description: 'Хрустящая пепперони из холодного отдела. +48 HP.',
    healHp: 48,
    priceCoins: 22,
  },
  school_bun: {
    id: 'school_bun',
    name: 'Булочка Oehain',
    description: 'Свежая сдобная булочка с перемены в столовой Schule Oehain. +22 HP.',
    healHp: 22,
    priceCoins: 8,
  },
  school_tea: {
    id: 'school_tea',
    name: 'Школьный чай',
    description: 'Сладкий чёрный чай с лимоном от тёти из буфета. +26 HP.',
    healHp: 26,
    priceCoins: 10,
  },
  cn_hongshaorou: {
    id: 'cn_hongshaorou',
    mandarinLabel: '红烧肉',
    name: '红烧肉 (Свинина в соусе)',
    description: 'Заказано наугад на китайском! +55 HP и +3 ATK на бой.',
    healHp: 55,
    buffAtk: 3,
    priceCoins: 20,
  } as RpgItemMeta,
  cn_gongbao: {
    id: 'cn_gongbao',
    name: '宫保鸡丁 (Курица Гунбао)',
    description: 'Острая курочка с арахисом! +45 HP и +4 ATK на бой.',
    healHp: 45,
    buffAtk: 4,
    priceCoins: 18,
  },
  cn_mapo_tofu: {
    id: 'cn_mapo_tofu',
    name: '麻婆豆腐 (Острый Тофу)',
    description: 'Дыхание дракона Сычуани! +40 HP и +5 ATK на бой.',
    healHp: 40,
    buffAtk: 5,
    priceCoins: 16,
  },
  cn_xiaolongbao: {
    id: 'cn_xiaolongbao',
    name: '小笼包 (Сяолунбао)',
    description: 'Сочные паровые пельмешки. +65 HP.',
    healHp: 65,
    priceCoins: 22,
  },
  cn_mystery_special: {
    id: 'cn_mystery_special',
    name: '神秘特餐 (Блюдо Шефа)',
    description: 'Тайный заказ на китайском! Полное лечение 100% HP и +6 ATK на бой!',
    healHp: 999,
    fullHeal: true,
    buffAtk: 6,
    priceCoins: 25,
  },
  pool_isotonic: {
    id: 'pool_isotonic',
    name: 'Изотоник Johannisbad',
    description: 'Освежающий голубой напиток после заплыва. +34 HP и +2 ATK.',
    healHp: 34,
    buffAtk: 2,
    priceCoins: 14,
  },
  skate_energy: {
    id: 'skate_energy',
    name: 'Кикфлип-энергетик',
    description: 'Любимый лимонад скейтеров Джонни и Пауля. +40 HP и +3 ATK.',
    healHp: 40,
    buffAtk: 3,
    priceCoins: 16,
  },
  train_ticket_dresden: {
    id: 'train_ticket_dresden',
    name: 'Билет DB (Фрайберг — Дрезден)',
    description: 'Проездной на региональный экспресс до Dresden Hbf.',
    healHp: 0,
    priceCoins: 15,
  },
  archive_flashlight: {
    id: 'archive_flashlight',
    name: 'Фонарик ZIORDR [F]',
    description: 'Мощный луч для исследования тёмных подвалов и архивов.',
    healHp: 0,
    priceCoins: 0,
  },
  archive_key: {
    id: 'archive_key',
    name: 'Ключ-карта Архива 1168',
    description: 'Открывает секретную дверь в подвале ZIORDR Studio.',
    healHp: 0,
    priceCoins: 0,
  },
  dresden_stollen: {
    id: 'dresden_stollen',
    name: 'Дрезденский Штоллен',
    description: 'Знаменитая рождественская выпечка с вокзала Dresden Hbf! +60 HP и +4 ATK.',
    healHp: 60,
    buffAtk: 4,
    priceCoins: 24,
  },
};

export const BOSS_ZHENYA_SPEC: RpgBossSpec = {
  id: 'boss_zhenya',
  name: 'Женя · Босс 4-го этажа',
  subtitle: 'Главный антагонист отряда (Денис, Тимофей, Артём)',
  recommendedLv: 6,
  maxHp: 520,
  atk: 16,
  waveDurationMs: 16500,
  expReward: 380,
  coinsReward: 160,
  isRepeatable: true,
  canMercy: false,
  palette: 'zhenya',
  introLine:
    'Ну что, Армин, припёрся аж на 4-й этаж?! Без Дениса, Тимофея и Артёма ты тут и минуты не простоишь!',
  actJoke:
    'Тимофей выкрикнул из-за двери: «Каказявра даже стильнее одевается!» Женя заметно сбился с ритма!',
  actRespect:
    'Денис подсказал уязвимое окно, а Артём заслонил от волны атак! Урон врага ослаб!',
  bulletFlavor:
    'Летят носки с 4-го этажа, скейтбордные волны и гневные крики из окна!',
  victoryLine:
    'НЕВЕРОЯТНО! Отряд Дениса, Тимофея, Артёма и Армина прорвал оборону Жени! Рейд-босс повержен!',
};

// Every grid below is strictly 22 characters wide x 15 rows tall.
export const EXPANSION_MAPS: Record<
  | 'armin_denis_district'
  | 'denis_house'
  | 'kaufland'
  | 'schule_oehain'
  | 'chinese_restaurant'
  | 'johannisbad'
  | 'skate_park'
  | 'apartment_yard'
  | 'apartment_stairwell'
  | 'apartment_floor4'
  | 'bahnhof_freiberg'
  | 'dresden_hbf'
  | 'ziordr_archives',
  RpgMapDefinition
> = {
  armin_denis_district: {
    id: 'armin_denis_district',
    title: 'Район Армина и Дениса',
    subtitle: 'Дом Армина · Дом Дениса · Живая дорога со светофором',
    theme: 'winter_town',
    width: 22,
    height: 15,
    grid: [
      'TTTTGPGTTTTTHHPHTTTTTT',
      'Ts,ssccs.l,.ssccs.l,sT',
      'Ts.cVc...≈...ccc.s,s.T',
      'T,.ccc..L!...c$c...usT',
      'Trrrrrrrr%%rrrrrrrrrrT',
      'Trrrrrrrr%%rrrrrrrrrrT',
      'T..cccc.l!....cccc.,sT',
      'T.Occcc..L.≈.cL..c.,sT',
      'T..s..W..ss..s..V...sT',
      'Ts,ssss..ss..s.,..L,sT',
      'Ts.HHHTssssssTHHHs..sT',
      'Ts.sssssssssssssLss,sT',
      'T..s...L..u..s...u.,sT',
      'Ts.ssssssssssss≈sss.sT',
      'TTTTTTTTTTTTTTTTTTTTTT',
    ],
    portals: [
      {
        x: 5,
        y: 0,
        targetMap: 'tschaikowsky',
        targetX: 7,
        targetY: 12,
        label: 'Войти в Дом Армина (Чайковского, д. 6)',
      },
      {
        x: 14,
        y: 0,
        targetMap: 'denis_house',
        targetX: 10,
        targetY: 12,
        label: 'Войти в Дом Дениса',
      },
    ],
    interactables: [
      {
        id: 'dist_bus_stop',
        x: 2,
        y: 7,
        kind: 'bus_stop',
        label: 'Остановка · Автобус по Фрайбергу',
        spriteColor: '#eab308',
        speaker: 'Городской автобус Фрайберга',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 320,
        lines: ['Светящееся табло: автобус идёт во все районы, в дома Армина и Дениса, Kaufland, школу Oehain, бассейн, скейт-парк и к дому Жени!'],
        choices: [
          { label: 'Выбрать остановку (Поехать на автобусе)', action: 'open_bus_menu' },
          { label: 'Остаться в районе', action: 'close' },
        ],
      },
      {
        id: 'dist_npc_denis',
        x: 11,
        y: 2,
        kind: 'npc',
        spriteVariant: 'denis',
        label: 'Денис (Страны · Геополитика · Смартфоны)',
        spriteColor: '#0ea5e9',
        speaker: 'Денис · Эксперт 3 тем',
        portrait: 'denis',
        mood: 'happy',
        lineMoods: ['happy', 'smirk'],
        voicePitch: 355,
        lines: [
          'Здарова, Армин! Слева наш зелёный Дом Армина, а прямо за нами — мой Дом Дениса (заходи в дверь!). Сейчас разбираю сразу три темы: географию/историю 10 стран, геополитику и устройство мира, а ещё топовую технику, чипы и смартфоны!',
          'Кстати, часто захожу в Kebab Haus на Обермаркте — Мехмед и Реджеп подтвердят, что я там постоянный клиент и лучший друг заведения. О чём хочешь поболтать прямо сейчас?',
        ],
        choices: DENIS_EXPERT_CHOICES,
      },
      {
        id: 'dist_shop_kiosk',
        x: 14,
        y: 3,
        kind: 'shop',
        label: 'Уличный киоск района',
        spriteColor: '#f59e0b',
        speaker: 'Киоск у дороги',
        portrait: 'shop',
        mood: 'happy',
        voicePitch: 390,
        lines: ['Горячие крендели и энергетик перед викториной Дениса!'],
        choices: [
          { label: 'Саксонский крендель (7 € · +16 HP)', action: 'buy_pretzel' },
          { label: 'Пунш «Обермаркт» (24 € · +42 HP)', action: 'buy_punch' },
          { label: 'Закрыть', action: 'close' },
        ],
      },
      {
        id: 'dist_car_1',
        x: 4,
        y: 2,
        kind: 'car',
        label: 'Хэтчбек во дворе',
        spriteColor: '#3b82f6',
        speaker: 'Припаркованное авто',
        portrait: 'car',
        mood: 'smirk',
        voicePitch: 230,
        sfx: 'honk',
        lines: ['*БИ-БИП!* Ключи почему-то прямо в замке зажигания! Можно прокатиться, но смотри — немецкая Polizei не дремлет!'],
        choices: [
          { label: 'Сесть за руль и прокатиться!', action: 'drive_car' },
          { label: 'Отойти от машины', action: 'close' },
        ],
      },
      {
        id: 'dist_car_2',
        x: 16,
        y: 8,
        kind: 'car',
        label: 'Спортивное купе',
        spriteColor: '#ef4444',
        speaker: 'Красное купе',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 245,
        sfx: 'honk',
        lootOnceCoins: 15,
        lines: ['*ФАААП!* Под ковриком нашлись 15 €! Можем даже дать газу по проспекту!'],
        choices: [
          { label: 'Сесть за руль (Осторожно: Polizei!)', action: 'drive_car' },
          { label: 'Остаться пешком', action: 'close' },
        ],
      },
      {
        id: 'dist_bin_1',
        x: 17,
        y: 12,
        kind: 'bin',
        label: 'Урна у скамейки',
        spriteColor: '#64748b',
        speaker: 'Почтовый тайник',
        portrait: 'hero',
        mood: 'surprised',
        voicePitch: 290,
        sfx: 'coin',
        lootOnceCoins: 14,
        lootOnceItem: 'kaufland_chocolate',
        lines: ['В пакете нашлись 14 € и плитка Шоколада Kaufland!'],
      },
    ],
  },

  denis_house: {
    id: 'denis_house',
    title: 'Дом Дениса',
    subtitle: 'Библиотека 10 стран · Карта геополитики · Стенд смартфонов',
    theme: 'interior_warm',
    width: 22,
    height: 15,
    grid: [
      '####§#####§#####§#####',
      '#SSSSSwwwwwwwwwwSSSSS#',
      '#wwRRRRRRwwwwRRRRRRww#',
      '#wwRRRRRRwwwwRRRRRRww#',
      '#wwpwwwwwtCwwdwwwwwbw#',
      '#w,wwwwwwwwwlwwwwww,w#',
      '#ww##wwwwwwwwwwww##ww#',
      '#wwwwwwwwRRRRwwwwwwww#',
      '#wwvvwwwwRRRRwwwwfww2#',
      '#wwwwwwwwRRRRwwwwwwdu#',
      '#,l.LLwwwwwwwwwwLL.l,#',
      '#wwd,pwwwwwwwwwwSSd,w#',
      '#w,wwwwwwwwwwwwwwww,w#',
      '#L,.......PP.......,l#',
      '######################',
    ],
    portals: [
      {
        x: 10,
        y: 13,
        targetMap: 'armin_denis_district',
        targetX: 14,
        targetY: 1,
        label: 'Выйти в Район Армина и Дениса',
      },
      {
        x: 11,
        y: 13,
        targetMap: 'armin_denis_district',
        targetX: 14,
        targetY: 1,
        label: 'Выйти в Район Армина и Дениса',
      },
    ],
    interactables: [
      {
        id: 'denis_house_npc_denis',
        x: 10,
        y: 8,
        kind: 'npc',
        spriteVariant: 'denis',
        label: 'Денис (Дома у карты мира и стенда)',
        spriteColor: '#0ea5e9',
        speaker: 'Денис · Хозяин дома',
        portrait: 'denis',
        mood: 'happy',
        lineMoods: ['happy', 'smirk'],
        voicePitch: 355,
        lines: [
          'Добро пожаловать в мой дом, Армин! Вдоль стен — полки с энциклопедиями 10 стран, на столе схема геополитических коридоров, а у ПК — свежие флагманские смартфоны на тесте!',
          'Спрашивай любую из 3 тем или заходи в Викторину за евро (€) и опытом!',
        ],
        choices: DENIS_EXPERT_CHOICES,
      },
      {
        id: 'denis_house_pc',
        x: 3,
        y: 4,
        kind: 'pc',
        label: 'Стенд смартфонов и бенчмарков Дениса',
        spriteColor: '#38bdf8',
        speaker: 'Лаборатория смартфонов Дениса',
        portrait: 'denis',
        mood: 'smirk',
        voicePitch: 365,
        lines: ['На столе лежат смартфоны на Snapdragon 8 Elite, Apple A18 Pro и Dimensity 9400, подключённые к датчикам нагрева!'],
        choices: [
          { label: 'Открыть разбор техники, чипов и смартфонов', action: 'open_denis_tech' },
          { label: 'Отойти от стенда', action: 'close' },
        ],
      },
      {
        id: 'denis_house_globe',
        x: 13,
        y: 4,
        kind: 'tv',
        label: 'Карта геополитики и 10 стран',
        spriteColor: '#22d3ee',
        speaker: 'Аналитический стол Дениса',
        portrait: 'denis',
        mood: 'serious',
        voicePitch: 355,
        lines: ['На развёрнутой карте отмечены торговые пути, проливы Босфор и Малакка, Шёлковый путь и экономические союзы 10 стран.'],
        choices: [
          { label: 'Открыть Геополитику и устройство мира', action: 'open_denis_geopolitics' },
          { label: 'Открыть Географию и историю 10 стран', action: 'open_denis_atlas' },
          { label: 'Закрыть', action: 'close' },
        ],
      },
      {
        id: 'denis_house_console',
        x: 10,
        y: 4,
        kind: 'console',
        label: 'Приставка в гостевой комнате',
        spriteColor: '#6366f1',
        speaker: 'Консоль у Дениса',
        portrait: 'tv',
        mood: 'happy',
        voicePitch: 480,
        lines: ['Денис оставил на паузе старую 16-битную игру про Фрайберг!'],
        choices: [
          { label: 'Сыграть уровень (+12 EXP)', action: 'retro_console_play' },
          { label: 'Не сейчас', action: 'close' },
        ],
      },
      {
        id: 'denis_house_bed',
        x: 19,
        y: 4,
        kind: 'bed',
        label: 'Гостевой диван/кровать',
        spriteColor: '#60a5fa',
        speaker: 'Отдых в Доме Дениса',
        portrait: 'hero',
        mood: 'happy',
        voicePitch: 360,
        lines: ['Можно перевести дух и полностью восстановить здоровье (HP) перед выходом в город.'],
        choices: [
          { label: 'Восстановить 100% HP', action: 'heal_bed' },
          { label: 'Позже', action: 'close' },
        ],
      },
      {
        id: 'denis_house_fridge',
        x: 17,
        y: 8,
        kind: 'fridge',
        label: 'Холодильник Дениса',
        spriteColor: '#e2e8f0',
        speaker: 'Кухня Дениса',
        portrait: 'denis',
        mood: 'happy',
        voicePitch: 355,
        sfx: 'coin',
        lootOnceCoins: 18,
        lootOnceItem: 'kaufland_chocolate',
        lines: ['Денис угощает: в холодильнике нашлись плитка Шоколада Kaufland и +18 € на проезд!'],
      },
      {
        id: 'lore_note_denis_house',
        x: 7,
        y: 11,
        kind: 'lore_note',
        label: 'Мрачная записка · Красная папка Дениса',
        spriteColor: '#ef4444',
        speaker: 'Записка #4 · Дом Дениса',
        portrait: 'denis_exe',
        mood: 'serious',
        voicePitch: 240,
        lines: [
          'На обратной стороне карты Турции, Казахстана, Узбекистана, Малайзии и Китая красным маркером подчёркнуто: «УВАЖАЙ КОРНИ И ФАКТЫ. НИКОГДА НЕ НАЗЫВАЙ ГЕОГРАФИЮ ДЛЯ ЛОХОВ В ПРИСУТСТВИИ ДЕНИСА».',
          'Листок слегка обгорел по краям, а в углу виднеется подпись: «СИ ВСЁ ВИДИТ».',
        ],
      },
    ],
  },

  kaufland: {
    id: 'kaufland',
    title: 'Супермаркет Kaufland',
    subtitle: 'Торговые ряды · Тележки · Пекарня и Кассы',
    theme: 'kaufland',
    width: 22,
    height: 15,
    grid: [
      '######################',
      '#f..SSS.,.SSS.,.SSS.f#',
      '#u..................u#',
      '#f..SSS...SSS...SSS.f#',
      '#,..................l#',
      '#...SSS...SSS...SSS..#',
      '#u..................u#',
      '#..j..j..j....j..j..j#',
      '#l..................1#',
      '#.h.h.h.h.....$...$..#',
      '#2........,.........u#',
      '#..RRRRRR.,....RRRR.,#',
      '#O...L........L.....l#',
      '#,....u........u....,#',
      '######################',
    ],
    portals: [],
    interactables: [
      {
        id: 'kl_bus_stop',
        x: 1,
        y: 12,
        kind: 'bus_stop',
        label: 'Выход на остановку у Kaufland',
        spriteColor: '#eab308',
        speaker: 'Остановка «Kaufland Freiberg»',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 320,
        lines: ['Автобус уже подъезжает к главному входу Kaufland!'],
        choices: [
          { label: 'Сесть в автобус (Выбрать остановку)', action: 'open_bus_menu' },
          { label: 'Остаться за покупками', action: 'close' },
        ],
      },
      {
        id: 'kl_checkout_shop',
        x: 6,
        y: 9,
        kind: 'shop',
        label: 'Касса и Пекарня Kaufland',
        spriteColor: '#ef4444',
        speaker: 'Кассирша Анна · Kaufland',
        portrait: 'shop',
        mood: 'happy',
        voicePitch: 430,
        lines: ['Hallo! Добро пожаловать в Kaufland! Свежие брецели, шницели, пицца и шоколад по красным ценникам!'],
        choices: [
          { label: 'Брецель Kaufland (6 € · +18 HP)', action: 'buy_kaufland_pretzel' },
          { label: 'Сок Kaufland 1L (12 € · +28 HP)', action: 'buy_kaufland_juice' },
          { label: 'Шоколад Kaufland (15 € · +32 HP +1 ATK)', action: 'buy_kaufland_chocolate' },
          { label: 'Шницель Kaufland (18 € · +38 HP +2 ATK)', action: 'buy_kaufland_schnitzel' },
          { label: 'Пицца Kaufland (22 € · +48 HP)', action: 'buy_kaufland_pizza' },
          { label: 'Уйти от кассы', action: 'close' },
        ],
      },
      {
        id: 'kl_deli_shop',
        x: 14,
        y: 9,
        kind: 'shop',
        label: 'Отдел горячих перекусов Kaufland',
        spriteColor: '#f59e0b',
        speaker: 'Отдел кулинарии Kaufland',
        portrait: 'shop',
        mood: 'happy',
        voicePitch: 400,
        lines: ['Только что из духовки! Берём шницель или горячую пиццу?'],
        choices: [
          { label: 'Шницель Kaufland (18 € · +38 HP +2 ATK)', action: 'buy_kaufland_schnitzel' },
          { label: 'Пицца Kaufland (22 € · +48 HP)', action: 'buy_kaufland_pizza' },
          { label: 'Закрыть', action: 'close' },
        ],
      },
      {
        id: 'kl_npc_worker',
        x: 10,
        y: 4,
        kind: 'npc',
        spriteVariant: 'hans',
        label: 'Консультант Лукас у полок',
        spriteColor: '#ef4444',
        speaker: 'Лукас · Сотрудник Kaufland',
        portrait: 'npc',
        mood: 'happy',
        voicePitch: 390,
        lines: [
          'Привет, Армин! Вчера Денис тут скупил половину полки с ореховым шоколадом — сказал, без сахара география плохо запоминается!',
          'Советую взять Шницель и Брецель на кассе слева — перед битвой с Женей или ОРЕТМ ИИ они здорово выручат.',
        ],
      },
      {
        id: 'kl_fridge_loot',
        x: 20,
        y: 1,
        kind: 'fridge',
        label: 'Промо-холодильник Kaufland',
        spriteColor: '#bae6fd',
        speaker: 'Холодильник «Акция»',
        portrait: 'hero',
        mood: 'surprised',
        voicePitch: 340,
        sfx: 'coin',
        lootOnceCoins: 12,
        lootOnceItem: 'kaufland_juice',
        lines: ['На полке "Тестирование вкуса" лежали Сок Kaufland 1L и 12 € сдачи из тележки!'],
      },
    ],
  },

  schule_oehain: {
    id: 'schule_oehain',
    title: 'Schule Oehain Freiberg',
    subtitle: 'Школьный двор · Класс (3 учителя) · Коридор (8 учеников) · Столовая',
    theme: 'school',
    width: 22,
    height: 15,
    grid: [
      '#########§#####§######',
      '#..yyy....#..$..ll.12#',
      '#,........#.......,..#',
      '#.ii..ii..#.LL....LL.#',
      '#.ii..ii..#,.......,.#',
      '#....d....###...######',
      '##.......##..........#',
      '#l.J..J.......J..J..u#',
      '#,..................l#',
      '#..SSS........RRRRR..#',
      '######.......#########',
      '#T..L....u....L..T.,u#',
      '#O........≈.........l#',
      '#,.c..,.c..c.,..c..,.#',
      '######################',
    ],
    portals: [],
    interactables: [
      {
        id: 'sc_bus_stop',
        x: 1,
        y: 12,
        kind: 'bus_stop',
        label: 'Школьная остановка Oehain',
        spriteColor: '#eab308',
        speaker: 'Остановка «Schule Oehain»',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 320,
        lines: ['Школьный автобус готов отвезти тебя в любую точку Фрайберга!'],
        choices: [
          { label: 'Поехать на автобусе', action: 'open_bus_menu' },
          { label: 'Остаться в школе', action: 'close' },
        ],
      },
      // 3 Teachers
      {
        id: 'sc_teacher_weber',
        x: 4,
        y: 2,
        kind: 'npc',
        spriteVariant: 'weber',
        label: 'Господин Вебер (Учитель истории и географии)',
        spriteColor: '#1d4ed8',
        speaker: 'Господин Вебер · Учитель',
        portrait: 'weber',
        mood: 'happy',
        voicePitch: 310,
        lines: [
          'О, Армин! Рад видеть тебя в классе! У доски сегодня тема — от рудников Саксонии до Великого Шёлкового пути.',
          'Кстати, ваш друг Денис сдал зачёт по 10 странам мира на твёрдую "1+"! Проверь свои знания у него в районе!',
        ],
      },
      {
        id: 'sc_teacher_schmidt',
        x: 8,
        y: 2,
        kind: 'npc',
        spriteVariant: 'schmidt',
        label: 'Фрау Шмидт (Учительница немецкого)',
        spriteColor: '#9333ea',
        speaker: 'Фрау Шмидт · Учительница',
        portrait: 'schmidt',
        mood: 'serious',
        voicePitch: 470,
        lines: [
          'Ordnung muss sein, Армин! В коридоре не бегать — хотя я видела, как ты гоняешь на скейт-парке. Ладно, ради спасения города сегодня сделаю скидку!',
        ],
      },
      {
        id: 'sc_teacher_muller',
        x: 9,
        y: 7,
        kind: 'npc',
        spriteVariant: 'muller',
        label: 'Герр Мюллер (Учитель информатики)',
        spriteColor: '#0f766e',
        speaker: 'Герр Мюллер · Информатика',
        portrait: 'muller',
        mood: 'smirk',
        voicePitch: 345,
        lines: [
          'Говорят, у тебя на Чайковского 6 завёлся разумный ИИ ОРЕТМ? Если встретишь лазеры — зажимай Shift (Фокус), и геометрия векторов спасёт тебя!',
        ],
      },
      // Cafeteria Shop
      {
        id: 'sc_cafeteria_shop',
        x: 13,
        y: 1,
        kind: 'shop',
        label: 'Школьная столовая Oehain',
        spriteColor: '#f59e0b',
        speaker: 'Буфет Schule Oehain',
        portrait: 'shop',
        mood: 'happy',
        voicePitch: 420,
        lines: ['Перемена! Берите горячие булочки и сладкий чай с лимоном!'],
        choices: [
          { label: 'Булочка Oehain (8 € · +22 HP)', action: 'buy_school_bun' },
          { label: 'Школьный чай (10 € · +26 HP)', action: 'buy_school_tea' },
          { label: 'Закрыть', action: 'close' },
        ],
      },
      // 8 Students
      {
        id: 'sc_student_kevin',
        x: 2,
        y: 5,
        kind: 'npc',
        spriteVariant: 'student',
        label: 'Кевин (Ученик)',
        spriteColor: '#38bdf8',
        speaker: 'Кевин · 8-й класс',
        portrait: 'student',
        mood: 'smirk',
        voicePitch: 430,
        lines: ['Слышал, Женя с 4-го этажа опять хвастался в чате? Надо ему устроить рейд всей компанией!'],
      },
      {
        id: 'sc_student_lukas',
        x: 4,
        y: 8,
        kind: 'npc',
        spriteVariant: 'student',
        label: 'Лукас (Ученик)',
        spriteColor: '#22c55e',
        speaker: 'Лукас · Одноклассник',
        portrait: 'student',
        mood: 'happy',
        voicePitch: 410,
        lines: ['В столовой сегодня обалденные булочки с корицей — обязательно захвати пару штук в рюкзак!'],
      },
      {
        id: 'sc_student_leon',
        x: 7,
        y: 8,
        kind: 'npc',
        spriteVariant: 'student',
        label: 'Леон (Ученик)',
        spriteColor: '#f59e0b',
        speaker: 'Леон · Коридор',
        portrait: 'student',
        mood: 'surprised',
        voicePitch: 445,
        lines: ['Бро, видел у скейт-парка Джонни и Пауля? Они делают такой кикфлип через рейл, аж дух захватывает!'],
      },
      {
        id: 'sc_student_sophie',
        x: 11,
        y: 8,
        kind: 'npc',
        spriteVariant: 'student',
        label: 'Софи (Ученица)',
        spriteColor: '#ec4899',
        speaker: 'Софи · У шкафчиков',
        portrait: 'student',
        mood: 'happy',
        voicePitch: 510,
        lines: ['Привет, Армин! Передай Максу, что его казахские истории про трамвай уже вся школа пересказывает!'],
      },
      {
        id: 'sc_student_emma',
        x: 15,
        y: 4,
        kind: 'npc',
        spriteVariant: 'student',
        label: 'Эмма (Ученица в столовой)',
        spriteColor: '#a855f7',
        speaker: 'Эмма · Столовая',
        portrait: 'student',
        mood: 'happy',
        voicePitch: 500,
        lines: ['Если зайдёшь в Китайский ресторанчик — не пугайся, там официанты реально говорят только на китайском!'],
      },
      {
        id: 'sc_student_mia',
        x: 18,
        y: 4,
        kind: 'npc',
        spriteVariant: 'student',
        label: 'Миа (Ученица в столовой)',
        spriteColor: '#f43f5e',
        speaker: 'Миа · Столовая',
        portrait: 'student',
        mood: 'smirk',
        voicePitch: 490,
        lines: ['Только не вздумай гонять на чужой машине по центру больше 10 секунд — Polizei тут же включит сирену!'],
      },
      {
        id: 'sc_student_tim',
        x: 6,
        y: 12,
        kind: 'npc',
        spriteVariant: 'student',
        label: 'Тим (Ученик во дворе)',
        spriteColor: '#14b8a6',
        speaker: 'Тим · Школьный двор',
        portrait: 'student',
        mood: 'happy',
        voicePitch: 425,
        lines: ['В Johannisbad сегодня отличная вода! После школы все туда плавать идём.'],
      },
      {
        id: 'sc_student_jan',
        x: 15,
        y: 12,
        kind: 'npc',
        spriteVariant: 'student',
        label: 'Ян (Ученик во дворе)',
        spriteColor: '#6366f1',
        speaker: 'Ян · Школьный двор',
        portrait: 'student',
        mood: 'surprised',
        voicePitch: 415,
        lootOnceCoins: 16,
        lines: ['Армин! Ты обронил это на перемене... А не, это лишние 16 €, забирай на обед!'],
      },
      {
        id: 'lore_note_school',
        x: 15,
        y: 8,
        kind: 'lore_note',
        label: 'Мрачная записка · Архив Oehain',
        spriteColor: '#f59e0b',
        speaker: 'Записка #5 · Школьный архив',
        portrait: 'muller',
        mood: 'serious',
        voicePitch: 260,
        lines: [
          'Вырванная страница из журнала кабинета информатики герра Мюллера: «По ночам на школьных ПК самопроизвольно запускается 16-битная копия Фрайберга...»',
          '«В логах значатся только четыре имени: Армин, Денис, Тимофей и Артём. Протокол ОРЕТМ ищет слабое звено».',
        ],
      },
    ],
  },

  chinese_restaurant: {
    id: 'chinese_restaurant',
    title: 'Китайский ресторанчик',
    subtitle: '中餐馆 · Персонал говорит только на китайском · Заказ наугад',
    theme: 'chinese_bistro',
    width: 22,
    height: 15,
    grid: [
      '######################',
      '#8..9999..$..9999...8#',
      '#,..................S#',
      '#..UU....RRRR....UU.l#',
      '#..UU....RRRR....UU.,#',
      '#..`.....RRRR.....`..#',
      '#8..................8#',
      '#,.l.....UUUU.....l,u#',
      '#..UU....UUUU....UU..#',
      '#..UU............UU..#',
      '#2.......,,,,.......u#',
      '#8...UU..RRRR..UU...8#',
      '#O.......RRRR.......l#',
      '#,...`............`,.#',
      '######################',
    ],
    portals: [],
    interactables: [
      {
        id: 'cn_bus_stop',
        x: 1,
        y: 12,
        kind: 'bus_stop',
        label: 'Остановка у Китайского ресторана',
        spriteColor: '#eab308',
        speaker: 'Остановка «China Bistro»',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 320,
        lines: ['Красные фонари отражаются в окнах автобуса. Куда поедем?'],
        choices: [
          { label: 'Поехать на автобусе', action: 'open_bus_menu' },
          { label: 'Остаться поужинать', action: 'close' },
        ],
      },
      {
        id: 'cn_npc_waiter',
        x: 10,
        y: 2,
        kind: 'chinese_menu',
        spriteVariant: 'waiter_cn',
        label: 'Официант Чен · Касса (Только китайский!)',
        spriteColor: '#dc2626',
        speaker: '服务员 · Чен',
        portrait: 'waiter_cn',
        mood: 'happy',
        lineMoods: ['happy', 'surprised'],
        voicePitch: 460,
        sfx: 'gong',
        lines: [
          '你好！欢迎光临我们的小餐馆！请看菜单点菜！',
          '我们的红烧肉和宫保鸡丁非常好吃，还有神秘特餐！你想点什么？',
        ],
        choices: [
          { label: 'Открыть меню (тыкнуть наугад в иероглифы!)', action: 'open_chinese_menu' },
          { label: '谢谢！(Вежливо кивнуть)', action: 'close' },
        ],
      },
      {
        id: 'cn_npc_chef',
        x: 5,
        y: 2,
        kind: 'npc',
        spriteVariant: 'waiter_cn',
        label: 'Шеф-повар Ли у вока',
        spriteColor: '#b91c1c',
        speaker: '主厨李师傅',
        portrait: 'waiter_cn',
        mood: 'smirk',
        voicePitch: 340,
        sfx: 'gong',
        lines: [
          '锅气十足！今天辣椒特别香，敢不敢挑战神秘特餐？！',
        ],
        choices: [
          { label: 'Показать пальцем на меню!', action: 'open_chinese_menu' },
          { label: 'Отойти от горячего вока', action: 'close' },
        ],
      },
      {
        id: 'cn_guest_1',
        x: 15,
        y: 9,
        kind: 'npc',
        spriteVariant: 'hans',
        label: 'Посетитель с палочками',
        spriteColor: '#f59e0b',
        speaker: 'Посетитель Марк',
        portrait: 'npc',
        mood: 'surprised',
        voicePitch: 380,
        lines: [
          'Я тут тоже ни слова не понял! Просто ткнул наугад в 神秘特餐 — и мне принесли шедевр!',
        ],
      },
    ],
  },

  johannisbad: {
    id: 'johannisbad',
    title: 'Бассейн Johannisbad',
    subtitle: 'Голубые дорожки · Вышка для прыжков · Спасатель Клаус',
    theme: 'pool',
    width: 22,
    height: 15,
    grid: [
      '######################',
      '#J.J.J.,..2..1..$..mm#',
      '#mmmmmmmmmmmmmmmmmmmm#',
      '#mm~~~~~~~~~~~~~~~~mm#',
      '#mm~~~~~~~~~~~~~~~~Am#',
      '#mm~~~~~~~~~~~~~~~~mm#',
      '#mm~~~~~~~~~~~~~~~~Am#',
      '#mm~~~~~~~~~~~~~~~~mm#',
      '#mm~~~~~~~~~~~~~~~~mm#',
      '#mmmmmmmmmmmmmmmmmmmm#',
      '#mmL..u...mm...u..Lmm#',
      '#mmmmmmmmmmmmmmmmmmmm#',
      '#O...,..........L.,..#',
      '#mmmmmmmmmmmmmmmmmmmm#',
      '######################',
    ],
    portals: [],
    interactables: [
      {
        id: 'jb_bus_stop',
        x: 1,
        y: 12,
        kind: 'bus_stop',
        label: 'Остановка «Johannisbad»',
        spriteColor: '#eab308',
        speaker: 'Остановка «Бассейн Johannisbad»',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 320,
        lines: ['Автобус от Johannisbad готов к отправлению!'],
        choices: [
          { label: 'Сесть в автобус', action: 'open_bus_menu' },
          { label: 'Остаться в бассейне', action: 'close' },
        ],
      },
      {
        id: 'jb_lifeguard',
        x: 10,
        y: 10,
        kind: 'pool_edge',
        spriteVariant: 'lifeguard',
        label: 'Спасатель Клаус',
        spriteColor: '#ef4444',
        speaker: 'Спасатель Клаус · Johannisbad',
        portrait: 'lifeguard',
        mood: 'serious',
        voicePitch: 330,
        sfx: 'splash',
        lines: [
          'Свисток наготове! Вода сегодня идеальные +27°C. Хочешь проплыть скоростную дорожку для бодрости?',
        ],
        choices: [
          { label: 'Проплыть заплыв на 50м (+10 EXP и бодрость!)', action: 'pool_swim_lap' },
          { label: 'Просто отдыхаю у бортика', action: 'close' },
        ],
      },
      {
        id: 'jb_shop',
        x: 16,
        y: 1,
        kind: 'shop',
        label: 'Бар у бассейна Johannisbad',
        spriteColor: '#06b6d4',
        speaker: 'Бар «Волна»',
        portrait: 'shop',
        mood: 'happy',
        voicePitch: 420,
        lines: ['Прохладный изотоник и брецели после бассейна!'],
        choices: [
          { label: 'Изотоник Johannisbad (14 € · +34 HP +2 ATK)', action: 'buy_pool_isotonic' },
          { label: 'Брецель Kaufland (6 € · +18 HP)', action: 'buy_kaufland_pretzel' },
          { label: 'Закрыть', action: 'close' },
        ],
      },
      {
        id: 'jb_swimmer_1',
        x: 4,
        y: 10,
        kind: 'npc',
        spriteVariant: 'student',
        label: 'Пловец Феликс',
        spriteColor: '#38bdf8',
        speaker: 'Феликс · Johannisbad',
        portrait: 'student',
        mood: 'happy',
        voicePitch: 410,
        lootOnceCoins: 10,
        lines: ['С вышки прыгать нереально круто! А у шкафчиков я нашёл лишние 10 € — держи!'],
      },
    ],
  },

  skate_park: {
    id: 'skate_park',
    title: 'Скейт-парк Фрайберга',
    subtitle: 'Рампы · Рейлы · Граффити · Джонни и Пауль',
    theme: 'skate_park',
    width: 22,
    height: 15,
    grid: [
      '@@@@@##########@@@@@@@',
      '#l...IIII......IIII.l#',
      '#....IIII......IIII..#',
      '#l........,.........u#',
      '#.._____......_____..#',
      '#,........u.........l#',
      '#.....IIII..IIII.....#',
      '#.....IIII..IIII.....#',
      '#l....,...,.........,#',
      '#..L......$.......L..#',
      '#,..................u#',
      '#l......._____......l#',
      '#O...,.........,....l#',
      '#..u............u..,u#',
      '######################',
    ],
    portals: [],
    interactables: [
      {
        id: 'sk_bus_stop',
        x: 1,
        y: 12,
        kind: 'bus_stop',
        label: 'Остановка у Скейт-парка',
        spriteColor: '#eab308',
        speaker: 'Остановка «Skatepark»',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 320,
        lines: ['Запрыгивай в автобус или катай дальше по рампам!'],
        choices: [
          { label: 'Поехать на автобусе', action: 'open_bus_menu' },
          { label: 'Остаться в скейт-парке', action: 'close' },
        ],
      },
      {
        id: 'sk_npc_johnny',
        x: 6,
        y: 3,
        kind: 'npc',
        spriteVariant: 'skater',
        label: 'Джонни (Скейтер)',
        spriteColor: '#f97316',
        speaker: 'Джонни · Скейт-парк',
        portrait: 'skater',
        mood: 'smirk',
        lineMoods: ['smirk', 'happy'],
        voicePitch: 390,
        lines: [
          'Йоу, Армин! Зацени наш новый рейл! Тут даже граффити-стенку обновили под цвета ORETM!',
          'Мы с Паулем слышали, что Женя с 4-го этажа считает себя королём района. Ха, он даже олли на месте не сделает! Попробуй гринд на среднем рейле!',
        ],
      },
      {
        id: 'sk_npc_paul',
        x: 15,
        y: 3,
        kind: 'npc',
        spriteVariant: 'skater',
        label: 'Пауль (Скейтер)',
        spriteColor: '#06b6d4',
        speaker: 'Пауль · Скейт-парк',
        portrait: 'skater',
        mood: 'happy',
        voicePitch: 420,
        lines: [
          'Салют! Хочешь крутой трюк? Подойди к нижней периле и сделай Кикфлип — даёт сразу +15 EXP и дикий заряд уважения!',
        ],
      },
      {
        id: 'sk_rail_trick',
        x: 11,
        y: 11,
        kind: 'skate_rail',
        label: 'Скейт-рейл (Сделать Кикфлип)',
        spriteColor: '#facc15',
        speaker: 'Трюковой рейл',
        portrait: 'hero',
        mood: 'smirk',
        voicePitch: 380,
        lines: ['Гладкий металлический рейл блестит под фонарями. Идеально для кикфлипа!'],
        choices: [
          { label: 'Сделать Кикфлип + 50-50 гринд! (+15 EXP)', action: 'skate_trick_attempt' },
          { label: 'Позже', action: 'close' },
        ],
      },
      {
        id: 'sk_shop',
        x: 10,
        y: 9,
        kind: 'shop',
        label: 'Скейт-фургончик',
        spriteColor: '#22c55e',
        speaker: 'Киоск «Кикфлип»',
        portrait: 'shop',
        mood: 'happy',
        voicePitch: 410,
        lines: ['Холодный энергетик для трюков без усталости!'],
        choices: [
          { label: 'Кикфлип-энергетик (16 € · +40 HP +3 ATK)', action: 'buy_skate_energy' },
          { label: 'Закрыть', action: 'close' },
        ],
      },
    ],
  },

  apartment_yard: {
    id: 'apartment_yard',
    title: 'Жилой дом Жени и Парк',
    subtitle: '4-й этаж (окно 5) · Домофон · Установка в Парке · 3 Концовки',
    theme: 'zhenya_yard',
    width: 22,
    height: 15,
    grid: [
      'TTTTT444445444444TTTTT',
      'TTTTT444444444444TTTTT',
      'TTTTT444444444444TTTTT',
      'TTTTT444444444444TTTTT',
      'TTTTT44444P644444TTTTT',
      'Ts.l..ccccccccc..l..sT',
      'Ts,L..ccc≈ccccc..L,,sT',
      'T..L..c..s.s..c..L...T',
      'T.,...c.......c...,..T',
      'T..T..s...s...s..T...T',
      'T.....s..7.s..s......T',
      'T..L..,....u.....L..uT',
      'T.O......W...,..≈..,lT',
      'Ts.ssssssssssssssss.sT',
      'TTTTTTTTTTTTTTTTTTTTTT',
    ],
    portals: [
      {
        x: 10,
        y: 4,
        targetMap: 'apartment_stairwell',
        targetX: 10,
        targetY: 12,
        label: 'Войти в подъезд №2 (Лестница на 4-й этаж)',
      },
    ],
    interactables: [
      {
        id: 'ay_bus_stop',
        x: 2,
        y: 12,
        kind: 'bus_stop',
        label: 'Остановка «Парк и Дом Жени»',
        spriteColor: '#eab308',
        speaker: 'Остановка у Парка',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 320,
        lines: ['Отсюда можно уехать в любую часть Фрайберга, если нужно закупиться перед финалом с Женей!'],
        choices: [
          { label: 'Поехать на автобусе', action: 'open_bus_menu' },
          { label: 'Остаться во дворе', action: 'close' },
        ],
      },
      {
        id: 'ay_intercom',
        x: 11,
        y: 4,
        kind: 'intercom',
        label: 'Домофон квартиры Жени (4-й этаж)',
        spriteColor: '#facc15',
        speaker: 'Домофон · Подъезд №2',
        portrait: 'zhenya',
        mood: 'angry',
        voicePitch: 360,
        lines: [
          'На табличке написано: «Кв. 42 — Женя и Дима (4-й этаж)». Кнопка звонка так и манит позвонить пару раз...',
        ],
        choices: [
          { label: 'Позвонить в домофон Жени!', action: 'ring_zhenya_intercom' },
          { label: 'Пока не звонить', action: 'close' },
        ],
      },
      {
        id: 'ay_park_launcher',
        x: 9,
        y: 10,
        kind: 'launcher',
        label: 'Тайная парковая установка (РПГ-салют)',
        spriteColor: '#22c55e',
        speaker: 'Платформа в парке',
        portrait: 'hero',
        mood: 'smirk',
        voicePitch: 365,
        lines: [
          'На каменной тумбе в парке стоит массивная фейерверк-установка, прицеленная точно вверх — на окно 4-го этажа!',
        ],
        choices: [
          { label: 'Осмотреть / Взять установку', action: 'pickup_park_launcher' },
          { label: 'ЗАПУСТИТЬ В ОКНО 4-ГО ЭТАЖА! (Концовка №1)', action: 'fire_park_launcher' },
          { label: 'Отойти', action: 'close' },
        ],
      },
      {
        id: 'ay_npc_denis_support',
        x: 6,
        y: 8,
        kind: 'npc',
        spriteVariant: 'denis',
        label: 'Денис (У подъезда)',
        spriteColor: '#0ea5e9',
        speaker: 'Денис · Штаб отряда',
        portrait: 'denis',
        mood: 'serious',
        voicePitch: 355,
        lines: [
          'Армин! Вот он, дом Жени! У нас есть 3 легендарных варианта разборки:',
          '1) Взять и выстрелить из Парковой Установки (снизу на газоне) прямо в окно 4-го этажа! 2) Подняться в дверь на 4-й этаж и вызвать нас с Тимофеем и Артёмом в рейд-босс битве! 3) Затроллить домофон 5 раз подряд!',
        ],
      },
      {
        id: 'ay_npc_timofey_support',
        x: 14,
        y: 8,
        kind: 'npc',
        spriteVariant: 'timofey',
        label: 'Тимофей (В парке)',
        spriteColor: '#65a30d',
        speaker: 'Тимофей · Поддержка',
        portrait: 'timofey',
        mood: 'happy',
        voicePitch: 435,
        lines: [
          'Если пойдёшь на 4-й этаж драться с Женей — нажимай ACT -> Призвать Тимофея, Дениса и Артёма! Мы сразу влетим в бой комбо-ударом!',
        ],
      },
      {
        id: 'ay_npc_artem_support',
        x: 16,
        y: 11,
        kind: 'npc',
        spriteVariant: 'artem_friend',
        label: 'Артём · «Умник №2» (Космос и поддержка)',
        spriteColor: '#1e3a8a',
        speaker: 'Артём · «Умник №2»',
        portrait: 'artem',
        mood: 'smirk',
        lineMoods: ['smirk', 'happy'],
        voicePitch: 405,
        lines: [
          'Я прикрою с тыла! Денис у нас тащит Землю и 10 стран, а я — «Умник №2» по космосу, чёрным дырам и экзопланетам! Хочешь — рассчитаем Жене орбиту в стратосферу, хочешь — проверим бабку с веником!',
          'Только одно правило: никогда при Денисе не оскорбляй Турцию, Казахстан, Китай или географию — иначе проснётся такой хоррор, что даже звёзды померкнут!',
        ],
        choices: ARTEM_EXPERT_CHOICES,
      },
      {
        id: 'lore_note_apartment_yard',
        x: 5,
        y: 11,
        kind: 'lore_note',
        label: 'Мрачная записка · Помехи 4-го этажа',
        spriteColor: '#a855f7',
        speaker: 'Записка #6 · Двор дома Жени',
        portrait: 'oretm',
        mood: 'serious',
        voicePitch: 250,
        lines: [
          '«Домофон подъезда №2 фонит на одной частоте с антенной на Чайковского 6. Ночью отсюда расползаются глитчи по всему Фрайбергу».',
          'На обороте нацарапано от руки: «Командой из 4 человек этот узел можно пробить — или просто разбудить бабку на 5-м звонке».',
        ],
      },
    ],
  },

  apartment_floor4: {
    id: 'apartment_floor4',
    title: '4-й этаж · Квартира Жени',
    subtitle: 'Логово Рейд-Босса Жени · Брат Дима',
    theme: 'interior_warm',
    width: 22,
    height: 15,
    grid: [
      '######################',
      '#wwRRRRRRwwwwRRRRRRww#',
      '#wwRRRRRRwwwwRRRRRRww#',
      '#wwbwwwwwtCwwp..SSSww#',
      '#wwbwwwwwwwwwwwwwwwww#',
      '#wwwwww##wwww##wwwwww#',
      '#w,wwwwwwwwwwwwwwww,w#',
      '#wwvvwwwwRRRRwwwwddww#',
      '#w,wwwwwwRRRRwwwwww,w#',
      '#wwwwwwwwRRRRwwwwwwww#',
      '#wwfwwwuuwwwwuwwwowww#',
      '#wwLwwwlwwwwwwlwwwLww#',
      '#w,wwwwwwwwwwwwwwww,w#',
      '#L,.......PP.......,u#',
      '######################',
    ],
    portals: [
      {
        x: 10,
        y: 13,
        targetMap: 'apartment_stairwell',
        targetX: 10,
        targetY: 2,
        label: 'Выйти на лестничную клетку',
      },
      {
        x: 11,
        y: 13,
        targetMap: 'apartment_stairwell',
        targetX: 11,
        targetY: 2,
        label: 'Выйти на лестничную клетку',
      },
    ],
    interactables: [
      {
        id: 'f4_npc_dima',
        x: 6,
        y: 9,
        kind: 'npc',
        spriteVariant: 'dima',
        label: 'Дима (Брат Жени)',
        spriteColor: '#64748b',
        speaker: 'Дима · Брат Жени',
        portrait: 'dima',
        mood: 'surprised',
        voicePitch: 375,
        lines: [
          'Эээ, привет, Армин... Вы серьёзно пришли всей командой на 4-й этаж? Женя там в центре комнаты, в своей чёрной футболке «ROLLING INTO THE WEEK» — очень злой!',
          'Только сильно не шумите, а то бабка снизу снова с веником прибежит!',
        ],
      },
      {
        id: 'f4_boss_zhenya',
        x: 10,
        y: 4,
        kind: 'boss',
        bossId: 'boss_zhenya',
        label: 'ЖЕНЯ (Командный Рейд-Босс)',
        spriteColor: '#111827',
        speaker: 'Женя · 4-й этаж',
        portrait: 'zhenya',
        mood: 'angry',
        lineMoods: ['angry', 'smirk'],
        voicePitch: 340,
        lines: [
          'АГА! Наконец-то ты поднялся на 4-й этаж, Армин! Думал, я не узнаю, что вы с Денисом, Тимофеем и Артёмом против меня заговор устроили?!',
          'Выходи раз на раз — или зови своих друзей в меню ACT, посмотрим, кто кого!',
        ],
        choices: [
          { label: 'НАЧАТЬ РЕЙД-БОЙ С ЖЕНЕЙ (Концовка №2)', action: 'boss_zhenya' },
          { label: 'Вернуться во двор', action: 'close' },
        ],
      },
    ],
  },

  apartment_stairwell: {
    id: 'apartment_stairwell',
    title: 'Подъезд №2 · Лестница (Этажи 1–4)',
    subtitle: 'Перила · Ступеньки на 4-й этаж · Бабка-соседка',
    theme: 'stairwell',
    width: 22,
    height: 15,
    grid: [
      '######################',
      '#....----[[[-----....#',
      '#l.................,.#',
      '#..6..----------..l..#',
      '#,..................l#',
      '#....------------....#',
      '#..u..............u..#',
      '#....------------....#',
      '#u..................,#' ,
      '#..ll...------...ll..#',
      '#....................#',
      '#.......--]]--.......#',
      '#,..........,.......l#',
      '#.........]].........#',
      '######################',
    ],
    portals: [
      {
        x: 10,
        y: 13,
        targetMap: 'apartment_yard',
        targetX: 10,
        targetY: 5,
        label: 'Выйти во двор подъезда №2',
      },
      {
        x: 11,
        y: 13,
        targetMap: 'apartment_yard',
        targetX: 10,
        targetY: 5,
        label: 'Выйти во двор подъезда №2',
      },
      {
        x: 9,
        y: 1,
        targetMap: 'apartment_floor4',
        targetX: 10,
        targetY: 12,
        label: 'Подняться на 4-й этаж к Жене',
      },
      {
        x: 10,
        y: 1,
        targetMap: 'apartment_floor4',
        targetX: 10,
        targetY: 12,
        label: 'Подняться на 4-й этаж к Жене',
      },
      {
        x: 11,
        y: 1,
        targetMap: 'apartment_floor4',
        targetX: 10,
        targetY: 12,
        label: 'Подняться на 4-й этаж к Жене',
      },
    ],
    interactables: [
      {
        id: 'sw_npc_babka',
        x: 15,
        y: 6,
        kind: 'npc',
        spriteVariant: 'babka',
        label: 'Бабка-соседка с 1-го этажа',
        spriteColor: '#f59e0b',
        speaker: 'Бабка · Подъезд №2',
        portrait: 'babka',
        mood: 'angry',
        voicePitch: 510,
        lines: [
          'Опять на 4-й этаж топаете?! Вечно там этот Женя шумит на всю лестницу! Если хотите ему устроить разборку — позови Дениса, Тимофея и Артёма.',
          'Кстати, сынок: видела на стене у старого архива ZIORDR подсказку — пароль от кодовой двери совпадает с годом основания Фрайберга: 1168!',
        ],
      },
      {
        id: 'sw_bin_1',
        x: 3,
        y: 6,
        kind: 'bin',
        label: 'Почтовый ящик подъезда',
        spriteColor: '#64748b',
        speaker: 'Почтовые ящики',
        portrait: 'hero',
        mood: 'surprised',
        voicePitch: 310,
        sfx: 'coin',
        lootOnceCoins: 15,
        lines: ['Между квитанциями нашлись 15 € и обрывок с надписью «CODE: 1168»!'],
      },
    ],
  },

  bahnhof_freiberg: {
    id: 'bahnhof_freiberg',
    title: 'Вокзал Freiberg (Bahnhof)',
    subtitle: 'Платформа №1 · Поезд в Дрезден · Билетный автомат DB',
    theme: 'station',
    width: 22,
    height: 15,
    grid: [
      '^^^^^^^^^^^^^^^^^^^^^^',
      '^^^^^&&&&&&&&&&&&^^^^^',
      '^^^^^&&&&&&&&&&&&^^^^^',
      '++++++++++++++++++++++',
      '++*+++l++++++++l+2++1+',
      '++++++++++++++++++++++',
      '++L++++u+++$+++++uL+++',
      '++++++++++++++++++++++',
      'TT...cc........cc...TT',
      'T,..cccc..!!..cccc..,T',
      'T...c..c..%%..c..c...T',
      'Trrrrrrrrr%%rrrrrrrrrT',
      'TsOssss,..%%..,ssssLsT',
      'TTTTTTTT..PP..TTTTTTTT',
      'TTTTTTTT..PP..TTTTTTTT',
    ],
    portals: [
      {
        x: 10,
        y: 13,
        targetMap: 'freiberg',
        targetX: 9,
        targetY: 13,
        label: 'Вернуться на Обермаркт Фрайберга',
      },
      {
        x: 11,
        y: 13,
        targetMap: 'freiberg',
        targetX: 10,
        targetY: 13,
        label: 'Вернуться на Обермаркт Фрайберга',
      },
      {
        x: 10,
        y: 14,
        targetMap: 'freiberg',
        targetX: 9,
        targetY: 13,
        label: 'Вернуться на Обермаркт Фрайберга',
      },
      {
        x: 11,
        y: 14,
        targetMap: 'freiberg',
        targetX: 10,
        targetY: 13,
        label: 'Вернуться на Обермаркт Фрайберга',
      },
    ],
    interactables: [
      {
        id: 'bh_bus_stop',
        x: 2,
        y: 12,
        kind: 'bus_stop',
        label: 'Привокзальная остановка автобуса',
        spriteColor: '#eab308',
        speaker: 'Автобус · Bahnhof Freiberg',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 320,
        lines: ['Автобус от вокзала отправляется во все районы Фрайберга!'],
        choices: [
          { label: 'Выбрать остановку', action: 'open_bus_menu' },
          { label: 'Остаться на вокзале', action: 'close' },
        ],
      },
      {
        id: 'bh_ticket_machine',
        x: 2,
        y: 4,
        kind: 'ticket_machine',
        label: 'Билетный автомат DB (15 €)',
        spriteColor: '#dc2626',
        speaker: 'Автомат Deutsche Bahn',
        portrait: 'shop',
        mood: 'happy',
        voicePitch: 480,
        lines: [
          'Сенсорный экран DB Regio: «Билет на региональный экспресс Фрайберг -> Дрезден (Dresden Hbf) — всего 15 €!»',
        ],
        choices: [
          { label: 'Купить билет в Дрезден (15 €)', action: 'buy_train_ticket' },
          { label: 'Закрыть', action: 'close' },
        ],
      },
      {
        id: 'bh_train_door',
        x: 10,
        y: 2,
        kind: 'train_door',
        label: 'Дверь экспресса RB30 -> Dresden Hbf',
        spriteColor: '#ef4444',
        speaker: 'Экспресс DB Regio · Путь №1',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 340,
        lines: [
          'Двухэтажный красный поезд тихо гудит перед отправлением в столицу Саксонии — Дрезден!',
        ],
        choices: [
          { label: 'Сесть в поезд до Dresden Hbf!', action: 'board_dresden_train' },
          { label: 'Пока остаться во Фрайберге', action: 'close' },
        ],
      },
      {
        id: 'bh_npc_conductor',
        x: 13,
        y: 4,
        kind: 'npc',
        spriteVariant: 'db_staff',
        label: 'Проводник DB Томас',
        spriteColor: '#1e3a8a',
        speaker: 'Проводник DB · Томас',
        portrait: 'db_staff',
        mood: 'happy',
        voicePitch: 330,
        lines: [
          'Guten Tag! Поезд RB30 до Дрездена отправляется с первого пути! Купи билет в красном автомате слева за 15 € и подходи к дверям вагона!',
          'Кстати, на обратном пути в Дрездене обязательно попробуй свежий Саксонский штоллен в пекарне зала!',
        ],
      },
      {
        id: 'bh_shop_kiosk',
        x: 11,
        y: 6,
        kind: 'shop',
        label: 'Вокзальный киоск Yormas',
        spriteColor: '#f59e0b',
        speaker: 'Киоск на платформе',
        portrait: 'shop',
        mood: 'happy',
        voicePitch: 400,
        lines: ['Горячий кофе и брецели в дорогу!'],
        choices: [
          { label: 'Брецель Kaufland (6 € · +18 HP)', action: 'buy_kaufland_pretzel' },
          { label: 'Штрудель Фрайберга (46 € · +72 HP)', action: 'buy_strudel' },
          { label: 'Закрыть', action: 'close' },
        ],
      },
    ],
  },

  dresden_hbf: {
    id: 'dresden_hbf',
    title: 'Dresden Hauptbahnhof',
    subtitle: 'Столица Саксонии · Главный вокзал · Дрезденский штоллен',
    theme: 'station',
    width: 22,
    height: 15,
    grid: [
      '^^^^^^^^^^^^^^^^^^^^^^',
      '^^^^^&&&&&&&&&&&&^^^^^',
      '^^^^^&&&&&&&&&&&&^^^^^',
      '++++++++++++++++++++++',
      '++*++l++L+++++L+l+2+1+',
      '++++++++++++++++++++++',
      '#,..................l#',
      '#..RRRR........RRRR..#',
      '#..RLLR...FF...RLLR..#',
      '#..RRRR...FF...RRRR..#',
      '#l......,,..,,......u#',
      '#....$..........$....#',
      '#O...L..........L...,#',
      '#,....u........u....,#',
      '##########PP##########',
    ],
    portals: [
      {
        x: 10,
        y: 14,
        targetMap: 'dresden_center',
        targetX: 10,
        targetY: 1,
        label: 'Выйти на площадь Центра Дрездена (Altmarkt)',
      },
      {
        x: 11,
        y: 14,
        targetMap: 'dresden_center',
        targetX: 11,
        targetY: 1,
        label: 'Выйти на площадь Центра Дрездена (Altmarkt)',
      },
    ],
    interactables: [
      {
        id: 'dr_train_return',
        x: 10,
        y: 2,
        kind: 'train_door',
        label: 'Обратный экспресс -> Freiberg (Sachs)',
        spriteColor: '#ef4444',
        speaker: 'Экспресс DB Regio · Назад во Фрайберг',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 340,
        lines: ['Поезд готов везти Армина обратно на вокзал Фрайберга!'],
        choices: [
          { label: 'Поехать обратно во Фрайберг!', action: 'board_return_train' },
          { label: 'Ещё погулять по Дрездену', action: 'close' },
        ],
      },
      {
        id: 'dr_bus_stop',
        x: 1,
        y: 12,
        kind: 'bus_stop',
        label: 'Экспресс-остановка обратно во Фрайберг',
        spriteColor: '#eab308',
        speaker: 'Автобус · Dresden Hbf',
        portrait: 'car',
        mood: 'happy',
        voicePitch: 320,
        lines: ['Можно также быстро вернуться во Фрайберг шаттлом!'],
        choices: [
          { label: 'Выбрать остановку', action: 'open_bus_menu' },
          { label: 'Остаться в Дрездене', action: 'close' },
        ],
      },
      {
        id: 'dr_bakery_stollen',
        x: 5,
        y: 11,
        kind: 'shop',
        label: 'Кондитерская Дрездена (Штоллен)',
        spriteColor: '#f59e0b',
        speaker: 'Пекарь из Дрездена',
        portrait: 'shop',
        mood: 'happy',
        voicePitch: 400,
        lines: [
          'Willkommen in Dresden! Наш фирменный Дрезденский Штоллен заряжает сразу на +60 HP и +4 ATK!',
        ],
        choices: [
          { label: 'Дрезденский Штоллен (24 € · +60 HP +4 ATK)', action: 'buy_dresden_stollen' },
          { label: 'Пунш «Обермаркт» (24 € · +42 HP)', action: 'buy_punch' },
          { label: 'Закрыть', action: 'close' },
        ],
      },
      {
        id: 'dr_npc_guide',
        x: 15,
        y: 4,
        kind: 'npc',
        spriteVariant: 'db_staff',
        label: 'Диспетчер вокзала Дрездена',
        spriteColor: '#1d4ed8',
        speaker: 'Диспетчер Дрездена',
        portrait: 'db_staff',
        mood: 'happy',
        voicePitch: 350,
        lines: [
          'Добро пожаловать под стеклянный купол Dresden Hauptbahnhof! Здесь чипы заводов Саксонии встречаются со старинными поездами.',
        ],
      },
      {
        id: 'dr_npc_tourist',
        x: 15,
        y: 11,
        kind: 'npc',
        spriteVariant: 'hans',
        label: 'Путешественник из Праги',
        spriteColor: '#10b981',
        speaker: 'Путешественник Карел',
        portrait: 'npc',
        mood: 'smirk',
        voicePitch: 375,
        lootOnceCoins: 20,
        lines: [
          'Ехал мимо Фрайберга, случайно забыл забрать сдачу в автомате — держи 20 € на дрезденский штоллен!',
        ],
      },
    ],
  },

  ziordr_archives: {
    id: 'ziordr_archives',
    title: 'Тайные Архивы ZIORDR',
    subtitle: 'Темнота · Фонарик [F] · Ящики на плиты · Код 1168',
    theme: 'archives',
    width: 22,
    height: 15,
    grid: [
      '######################',
      '#;;....;........#zzzz#',
      '#;;.:..;........#zZZz#',
      '#..../.......:..?zzzz#',
      '#................xzzz#',
      '#....;;;;;......######',
      '#......}....}........#',
      '#....................#',
      '#....................#',
      '#....;;;;;;;;;;;.....#',
      '#..:.................#',
      '#........;;;;........#',
      '#]]..................#',
      '#]]..................#',
      '######################',
    ],
    portals: [
      {
        x: 1,
        y: 12,
        targetMap: 'ziordr',
        targetX: 2,
        targetY: 12,
        label: 'Подняться обратно в офис ZIORDR',
      },
      {
        x: 2,
        y: 12,
        targetMap: 'ziordr',
        targetX: 2,
        targetY: 12,
        label: 'Подняться обратно в офис ZIORDR',
      },
      {
        x: 1,
        y: 13,
        targetMap: 'ziordr',
        targetX: 2,
        targetY: 12,
        label: 'Подняться обратно в офис ZIORDR',
      },
      {
        x: 2,
        y: 13,
        targetMap: 'ziordr',
        targetX: 2,
        targetY: 12,
        label: 'Подняться обратно в офис ZIORDR',
      },
    ],
    interactables: [
      {
        id: 'arc_flashlight_pickup',
        x: 4,
        y: 11,
        kind: 'flashlight_pickup',
        label: 'Тактический Фонарик ZIORDR [F]',
        spriteColor: '#facc15',
        speaker: 'Полевой фонарик',
        portrait: 'hero',
        mood: 'surprised',
        voicePitch: 420,
        lines: ['На ящике у лестницы лежит мощный фонарик! С ним тёмный подвал не страшен!'],
        choices: [
          { label: 'Подобрать фонарик и включить свет!', action: 'pickup_flashlight' },
          { label: 'Оставить', action: 'close' },
        ],
      },
      {
        id: 'arc_power_lever',
        x: 5,
        y: 3,
        kind: 'lever',
        label: 'Рубильник аварийного питания',
        spriteColor: '#22c55e',
        speaker: 'Щиток Архива',
        portrait: 'tv',
        mood: 'serious',
        voicePitch: 310,
        lines: ['Тяжёлый рубильник питания подвала. Переключение включает резервный свет у кодового замка!'],
        choices: [
          { label: 'Переключить рубильник!', action: 'toggle_lever' },
          { label: 'Отойти', action: 'close' },
        ],
      },
      {
        id: 'arc_keypad',
        x: 16,
        y: 3,
        kind: 'keypad',
        label: 'Кодовая панель хранилища',
        spriteColor: '#22d3ee',
        speaker: 'Кодовый замок ZIORDR',
        portrait: 'oretm',
        mood: 'serious',
        voicePitch: 480,
        lines: ['Цифровая панель требует 4-значный код (Подсказка: год основания рудников Фрайберга!).'],
        choices: [
          { label: 'Ввести 4-значный код...', action: 'open_keypad' },
          { label: 'Уйти', action: 'close' },
        ],
      },
      {
        id: 'arc_vault_cache',
        x: 19,
        y: 2,
        kind: 'bin',
        label: 'Секретный сейф Архива',
        spriteColor: '#facc15',
        speaker: 'Тайный Сейф 1168',
        portrait: 'hero',
        mood: 'happy',
        voicePitch: 360,
        sfx: 'coin',
        lootOnceCoins: 45,
        lootOnceItem: 'energy_titanium',
        lines: ['Джекпот! Внутри сейфа спрятаны +45 € и Титановый напиток!'],
      },
    ],
  },
};

export const EXPANSION_CUTSCENES: Record<
  Extract<
    RpgCutsceneId,
    | 'ending_1_space'
    | 'ending_2_raid'
    | 'ending_3_babka'
    | 'train_to_dresden'
    | 'train_to_freiberg'
  >,
  {
    id: Extract<
      RpgCutsceneId,
      | 'ending_1_space'
      | 'ending_2_raid'
      | 'ending_3_babka'
      | 'train_to_dresden'
      | 'train_to_freiberg'
    >;
    locationBadge: string;
    themeColor: string;
    beats: RpgCutsceneBeat[];
  }
> = {
  train_to_dresden: {
    id: 'train_to_dresden',
    locationBadge: 'ЭКСПРЕСС DB RB30 · ФРАЙБЕРГ -> ДРЕЗДЕН',
    themeColor: 'from-rose-950/90 via-slate-950/95 to-black',
    beats: [
      {
        speaker: 'ПРОФ. ТОМАС · ПРОВОДНИК DB',
        portrait: 'db_staff',
        mood: 'happy',
        voicePitch: 340,
        title: 'Счастливого пути, Армин!',
        text: 'Двери закрываются! За окном проносятся заснеженные ели Тарандтского леса — следующая станция Dresden Hauptbahnhof!',
      },
      {
        speaker: 'АРМИН · У ОКНА ПОЕЗДА',
        portrait: 'hero',
        mood: 'smirk',
        voicePitch: 370,
        title: 'Дорога к Эльбе',
        text: 'Поезд набирает ход. Под стеклянным куполом Дрездена уже пахнет рождественским штолленом!',
      },
    ],
  },
  train_to_freiberg: {
    id: 'train_to_freiberg',
    locationBadge: 'ЭКСПРЕСС DB RB30 · ДРЕЗДЕН -> ФРАЙБЕРГ',
    themeColor: 'from-sky-950/90 via-slate-950/95 to-black',
    beats: [
      {
        speaker: 'АРМИН · ОБРАТНЫЙ РЕЙС',
        portrait: 'hero',
        mood: 'happy',
        voicePitch: 370,
        title: 'Возвращение домой',
        text: 'Поезд мягко тормозит у знакомой платформы вокзала Freiberg (Sachs). Время завершить все тайны города!',
      },
    ],
  },
  ending_1_space: {
    id: 'ending_1_space',
    locationBadge: 'КОНЦОВКА №1 · КОСМИЧЕСКИЙ ЗАПУСК ИЗ ПАРКА',
    themeColor: 'from-sky-950/95 via-indigo-950/95 to-black',
    beats: [
      {
        speaker: 'ПАРК У ДОМА ЖЕНИ',
        portrait: 'hero',
        mood: 'smirk',
        voicePitch: 370,
        title: 'Точный расчёт траектории',
        text: 'Армин прицелился из парковой установки прямо в окно 4-го этажа. Ракета со свистом пролетела над скамейками и влетела точно в форточку!',
      },
      {
        speaker: 'ЖЕНЯ · НА ОРБИТЕ',
        portrait: 'zhenya',
        mood: 'surprised',
        voicePitch: 420,
        title: '«ROLLING INTO THE SPACE!»',
        text: 'БАБАХ! Женя в одной футболке и шортах катапультировался прямо в стратосферу, оставив в небе над Фрайбергом светящийся след!',
      },
      {
        speaker: 'ДЕНИС, ТИМОФЕЙ И АРТЁМ',
        portrait: 'denis',
        mood: 'happy',
        voicePitch: 360,
        title: 'Концовка №1 открыта!',
        text: 'Отряд ликует в парке! Проблема 4-го этажа решена с космическим размахом — минимум на пару недель тишина обеспечена! (+50 €, +60 EXP)',
      },
    ],
  },

  ending_2_raid: {
    id: 'ending_2_raid',
    locationBadge: 'КОНЦОВКА №2 · КОМАНДНЫЙ РЕЙД-БОСС',
    themeColor: 'from-rose-950/95 via-purple-950/95 to-black',
    beats: [
      {
        speaker: 'ЖЕНЯ · ПОВЕРЖЕН',
        portrait: 'zhenya',
        mood: 'surprised',
        voicePitch: 320,
        title: 'Сила настоящей дружбы',
        text: 'Ладно... ладно, сдаюсь! Я не ожидал, что вы с Денисом, Тимофеем и Артёмом так слаженно бьёте комбо-атаками!',
      },
      {
        speaker: 'ДИМА · БРАТ ЖЕНИ',
        portrait: 'dima',
        mood: 'happy',
        voicePitch: 375,
        title: 'Мир на 4-м этаже',
        text: 'Воу, это было эпично! Женя, признай — команда Армина победила честно. Теперь никакой токсичности во дворе!',
      },
      {
        speaker: 'АРМИН И ОТРЯД',
        portrait: 'timofey',
        mood: 'happy',
        voicePitch: 430,
        title: 'Концовка №2 открыта!',
        text: 'Легендарный рейд на 4-й этаж завершён! Все четверо — Армин, Денис, Тимофей и Артём — закрепили статус непобедимой команды Фрайберга!',
      },
    ],
  },

  ending_3_babka: {
    id: 'ending_3_babka',
    locationBadge: 'КОНЦОВКА №3 · ЛЕГЕНДАРНЫЙ ТРОЛЛИНГ ДОМОФОНА',
    themeColor: 'from-amber-950/95 via-orange-950/95 to-black',
    beats: [
      {
        speaker: 'ДИМА · В ДОМОФОНЕ',
        portrait: 'dima',
        mood: 'angry',
        voicePitch: 375,
        title: 'Пятый звонок был лишним...',
        text: 'Я же предупреждал — не жмите кнопку пятый раз! Вы разбудили самую грозную силу всего подъезда!',
      },
      {
        speaker: 'БАБКА С ВЕНИКОМ',
        portrait: 'babka',
        mood: 'angry',
        voicePitch: 520,
        title: 'ТУРБО-ВЕНИК АКТИВИРОВАН!',
        text: 'А НУ СТОЯТЬ, ХУЛИГАНЫ!! Я ВАМ СЕЙЧАС ПОКАЖУ, КАК В ДОМОФОН БАЛОВАТЬСЯ! *ВЖУХ-ВЖУХ ВЕНИКОМ НА СКОРОСТИ 90 КМ/Ч*',
      },
      {
        speaker: 'АРМИН НА БЕГУ',
        portrait: 'hero',
        mood: 'surprised',
        voicePitch: 400,
        title: 'Концовка №3 открыта!',
        text: 'Армин и весь отряд с диким смехом улепётывают через весь парк — но бабка заодно выгнала с этажа и самого Женю! (+45 €, +55 EXP)',
      },
    ],
  },
};

export const EXPANSION_QUESTS: RpgQuestEntry[] = [
  {
    id: 'quest_denis_quiz',
    title: 'Знаток 10 стран от Дениса',
    giver: 'Денис',
    location: 'Район Армина и Дениса',
    description: 'Изучи Атлас 10 стран у Дениса и ответь правильно в его географической викторине.',
    rewardText: '+€ и +EXP за ответы',
    kind: 'side',
    isCompleted: (s) => (s.claimedEvents ?? []).includes('denis_quiz_done'),
  },
  {
    id: 'quest_kaufland_shop',
    title: 'Закупка в Kaufland',
    giver: 'Анна',
    location: 'Супермаркет Kaufland',
    description: 'Доедь на автобусе до Kaufland и купи свежий перекус или забери сок из холодильника.',
    rewardText: 'Выгодные хилки (+18..+48 HP)',
    kind: 'side',
    isCompleted: (s) =>
      Boolean(
        s.inventory.kaufland_pretzel ||
          s.inventory.kaufland_schnitzel ||
          s.inventory.kaufland_juice ||
          s.inventory.kaufland_chocolate ||
          s.inventory.kaufland_pizza
      ),
  },
  {
    id: 'quest_chinese_blind',
    title: 'Обед вслепую на китайском',
    giver: 'Официант Чен',
    location: 'Китайский ресторанчик',
    description: 'Сделай заказ по меню только на китайском языке и проверь, что принесёт повар.',
    rewardText: 'Уникальные блюда с сильным ATK',
    kind: 'side',
    isCompleted: (s) => (s.claimedEvents ?? []).includes('chinese_ordered'),
  },
  {
    id: 'quest_skate_pool',
    title: 'Спорт Фрайберга: Бассейн и Скейт',
    giver: 'Клаус, Джонни и Пауль',
    location: 'Johannisbad / Скейт-парк',
    description: 'Проплыви дорожку в Johannisbad и сделай Кикфлип на рейле в скейт-парке.',
    rewardText: '+25 EXP суммарно',
    kind: 'side',
    isCompleted: (s) =>
      (s.claimedEvents ?? []).includes('pool_swim_lap') &&
      (s.claimedEvents ?? []).includes('skate_trick_attempt'),
  },
  {
    id: 'quest_dresden_express',
    title: 'Билет в Дрезден и Штоллен',
    giver: 'Вокзал Freiberg (DB)',
    location: 'Вокзал -> Дрезден Hbf',
    description: 'Купи билет в автомате DB за 15 €, сядь на поезд и доберись до Dresden Hbf.',
    rewardText: 'Поездка на экспрессе и Штоллен',
    kind: 'side',
    isCompleted: (s) => (s.claimedEvents ?? []).includes('visited_dresden'),
  },
  {
    id: 'quest_ziordr_archives',
    title: 'Тайные Архивы ZIORDR: Ящики и Код',
    giver: 'Архивы ZIORDR',
    location: 'Подвал ZIORDR Studio',
    description: 'Подбери фонарик [F], задвинь 2 ящика на плиты и взломай дверь кодом 1168.',
    rewardText: '+45 €, Титановый напиток и +40 EXP',
    kind: 'side',
    isCompleted: (s) => (s.solvedPuzzles ?? []).includes('archive_door_unlocked'),
  },
  {
    id: 'quest_zhenya_ending1',
    title: 'Финал Жени · Концовка №1 (Космос)',
    giver: 'Парк у дома Жени',
    location: 'Двор дома Жени',
    description: 'Подбери парковую установку в сквере и запусти ракету в окно 4-го этажа.',
    rewardText: 'Концовка 1/3 + +50 € и +60 EXP',
    kind: 'story',
    isCompleted: (s) => (s.unlockedEndings ?? []).includes('ending_1_space'),
  },
  {
    id: 'quest_zhenya_ending2',
    title: 'Финал Жени · Концовка №2 (Рейд)',
    giver: 'Отряд Дениса, Тимофея и Артёма',
    location: '4-й этаж · Квартира Жени',
    description: 'Победи Рейд-Босса Женю на 4-м этаже, призывая Дениса, Тимофея и Артёма через ACT.',
    rewardText: 'Концовка 2/3 + +160 € и +380 EXP',
    kind: 'story',
    isCompleted: (s) => (s.unlockedEndings ?? []).includes('ending_2_raid'),
  },
  {
    id: 'quest_zhenya_ending3',
    title: 'Финал Жени · Концовка №3 (Домофон)',
    giver: 'Подъезд №2',
    location: 'Двор дома Жени (домофон)',
    description: 'Позвони в домофон Жени 5 раз подряд и познакомься с легендарной Бабкой с веником.',
    rewardText: 'Концовка 3/3 + +45 € и +55 EXP',
    kind: 'story',
    isCompleted: (s) => (s.unlockedEndings ?? []).includes('ending_3_babka'),
  },
];
