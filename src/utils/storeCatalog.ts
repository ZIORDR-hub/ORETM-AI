import type { AnimatedBgId, BubbleStyleOption } from '../types/chat';
import type { AvatarFrameId, ChestTierId } from './winterEventPass';

export interface StoreChestOfferMeta {
  tier: ChestTierId;
  name: string;
  shortTitle: string;
  rarityLabel: string;
  tagline: string;
  tokenPrice: number;
  eurPrice: number;
  cardGradient: string;
  accentHex: string;
  glowRgba: string;
  badgeText: string;
  lootHighlights: string[];
}

export const STORE_CHEST_OFFERS: StoreChestOfferMeta[] = [
  {
    tier: 'bronze',
    name: 'Бронзовый сундук',
    shortTitle: 'Обычный',
    rarityLabel: 'Обычный',
    tagline: 'Жетоны, Социальный Кредит и Антропики (редко — титул или утешительный +1 ж.)',
    tokenPrice: 32,
    eurPrice: 2.49,
    cardGradient:
      'linear-gradient(135deg, rgba(217,119,6,0.14) 0%, rgba(180,83,9,0.06) 100%)',
    accentHex: '#D97706',
    glowRgba: 'rgba(217, 119, 6, 0.35)',
    badgeText: 'Базовый лут',
    lootHighlights: [
      '1–4 Жетона ORETM AI (или утешительный +1 ж.)',
      '4–10 Социального Кредита',
      '2–5 Антропиков для Ивент-пасса',
      '~11% шанс на титул, 4% на Оретмик',
    ],
  },
  {
    tier: 'silver',
    name: 'Серебряный сундук',
    shortTitle: 'Редкий',
    rarityLabel: 'Редкий',
    tagline: 'Сбалансированный дроп ресурсов, шанс ~22% на титул или рамку профиля',
    tokenPrice: 78,
    eurPrice: 5.99,
    cardGradient:
      'linear-gradient(135deg, rgba(14,165,233,0.16) 0%, rgba(100,116,139,0.08) 100%)',
    accentHex: '#0284C7',
    glowRgba: 'rgba(56, 189, 248, 0.42)',
    badgeText: 'Редкий шанс',
    lootHighlights: [
      '2–5 Жетонов ORETM AI',
      '8–16 Социального Кредита и 4–8 Антропиков',
      '~22% шанс на редкий титул или рамку',
      '10% шанс на 1 Оретмик и +1% Удачи',
    ],
  },
  {
    tier: 'legendary',
    name: 'Легендарный ZIORDR',
    shortTitle: 'Легендарный',
    rarityLabel: 'Легендарный',
    tagline: 'Топовый сундук: повышенный шанс на рамки, темы профиля, корону и Оретмики',
    tokenPrice: 195,
    eurPrice: 14.99,
    cardGradient:
      'linear-gradient(135deg, rgba(245,158,11,0.20) 0%, rgba(139,92,246,0.14) 100%)',
    accentHex: '#F59E0B',
    glowRgba: 'rgba(245, 158, 11, 0.52)',
    badgeText: 'Хит ZIORDR',
    lootHighlights: [
      '5–10 Жетонов ORETM AI и шанс на 1–2 Оретмика',
      '16–36 Социального Кредита и 6–12 Антропиков',
      '~34% шанс на редкую рамку, тему или титул',
      'Шанс на Корону и до +2% Удачи',
    ],
  },
  {
    tier: 'chinese',
    name: 'Китайский Сундук',
    shortTitle: 'Тематический',
    rarityLabel: 'Эпический',
    tagline: 'Гарантированный Социальный Кредит (+15..+55), императорские стили и Оретмик',
    tokenPrice: 88,
    eurPrice: 6.49,
    cardGradient:
      'linear-gradient(135deg, rgba(220,38,38,0.18) 0%, rgba(245,158,11,0.12) 100%)',
    accentHex: '#DC2626',
    glowRgba: 'rgba(220, 38, 38, 0.45)',
    badgeText: 'Поднебесная',
    lootHighlights: [
      'Гарантировано +15..+55 Социального Кредита',
      '3–6 Жетонов, 4–9 Антропиков и 14% шанс на Оретмик',
      'Шанс ~25% на украшения «Красный Фонарик» / «Нефритовый Дракон»',
      'Рамка «Багровый Китай» и титулы «龙之传人», «派对骄傲», «黄金长城»',
    ],
  },
  {
    tier: 'turkish',
    name: 'Турецкий Сундук',
    shortTitle: 'Тематический',
    rarityLabel: 'Эпический',
    tagline: 'Алая символика Босфора, редкие украшения, нативные титулы и шанс на Оретмик',
    tokenPrice: 92,
    eurPrice: 6.79,
    cardGradient:
      'linear-gradient(135deg, rgba(225,29,72,0.18) 0%, rgba(251,113,133,0.10) 100%)',
    accentHex: '#E11D48',
    glowRgba: 'rgba(225, 29, 72, 0.45)',
    badgeText: 'Босфор',
    lootHighlights: [
      '3–6 Жетонов ORETM AI и шанс на 1 Оретмик',
      '10–22 Социального Кредита и 4–9 Антропиков',
      'Шанс ~25% на украшения «Турецкая Феска» / «Амулет Назар»',
      'Рамка «Звезда Босфора» и титулы «Efsane», «Boğaz Sultanı»',
    ],
  },
  {
    tier: 'kazakh',
    name: 'Казахский Сундук',
    shortTitle: 'Тематический',
    rarityLabel: 'Эпический',
    tagline: 'Золото Великой Степи, бирюзовые орнаменты, Беркут и Домбра Мастера',
    tokenPrice: 96,
    eurPrice: 7.19,
    cardGradient:
      'linear-gradient(135deg, rgba(14,165,233,0.18) 0%, rgba(250,204,21,0.14) 100%)',
    accentHex: '#0284C7',
    glowRgba: 'rgba(14, 165, 233, 0.45)',
    badgeText: 'Великая Степь',
    lootHighlights: [
      '3–6 Жетонов ORETM AI и 15% шанс на 1 Оретмик',
      '10–24 Социального Кредита и 5–9 Антропиков',
      'Шанс ~26% на «Золотой Беркут» / «Домбра Мастера»',
      'Рамка «Золотой Орнамент» и титулы «Батыр», «Дала Аңызы»',
    ],
  },
  {
    tier: 'spanish',
    name: 'Испанский Сундук',
    shortTitle: 'Европа',
    rarityLabel: 'Эпический',
    tagline: 'Жаркая фиеста Мадрида, ало-золотые реликвии, титулы и редкие украшения',
    tokenPrice: 102,
    eurPrice: 7.49,
    cardGradient:
      'linear-gradient(135deg, rgba(220,38,38,0.18) 0%, rgba(250,204,21,0.14) 100%)',
    accentHex: '#DC2626',
    glowRgba: 'rgba(234, 88, 12, 0.45)',
    badgeText: 'Испания',
    lootHighlights: [
      '3–6 Жетонов ORETM AI и шанс на 1 Оретмик',
      '10–24 Социального Кредита и 5–9 Антропиков',
      'Шанс ~26% на «Испанский Веер» / «Роза Фламенко»',
      'Рамка «Испанская Фиеста» и тема «Солнечная Фиеста»',
    ],
  },
  {
    tier: 'italian',
    name: 'Итальянский Сундук',
    shortTitle: 'Европа',
    rarityLabel: 'Эпический',
    tagline: 'Искусство Ренессанса, венецианская маска, римский лавр и редкие стили',
    tokenPrice: 108,
    eurPrice: 7.99,
    cardGradient:
      'linear-gradient(135deg, rgba(22,163,74,0.16) 0%, rgba(220,38,38,0.12) 100%)',
    accentHex: '#16A34A',
    glowRgba: 'rgba(22, 163, 74, 0.44)',
    badgeText: 'Италия',
    lootHighlights: [
      '3–6 Жетонов ORETM AI и 17% шанс на Оретмик',
      '12–26 Социального Кредита и 5–10 Антропиков',
      'Шанс ~27% на «Венецианская Маска» / «Римский Венок»',
      'Рамка «Венецианский Мрамор» и титул «Maestro di Roma»',
    ],
  },
  {
    tier: 'polish',
    name: 'Польский Сундук',
    shortTitle: 'Европа',
    rarityLabel: 'Эпический',
    tagline: 'Балтийский янтарь, бело-алые крылья гусар и благородные польские награды',
    tokenPrice: 112,
    eurPrice: 8.29,
    cardGradient:
      'linear-gradient(135deg, rgba(225,29,72,0.16) 0%, rgba(245,158,11,0.14) 100%)',
    accentHex: '#E11D48',
    glowRgba: 'rgba(225, 29, 72, 0.44)',
    badgeText: 'Польша',
    lootHighlights: [
      '3–6 Жетонов ORETM AI и 18% шанс на Оретмик',
      '12–26 Социального Кредита и 5–10 Антропиков',
      'Шанс ~27% на «Перо Гусара» / «Балтийский Янтарь»',
      'Рамка «Балтийский Янтарь» и титул «Husarz ZIORDR»',
    ],
  },
  {
    tier: 'german',
    name: 'Немецкий Сундук',
    shortTitle: 'Европа',
    rarityLabel: 'Эпический',
    tagline: 'Инженерная точность Баухауса, атмосфера Фрайберга и альпийский эдельвейс',
    tokenPrice: 124,
    eurPrice: 8.99,
    cardGradient:
      'linear-gradient(135deg, rgba(51,65,85,0.20) 0%, rgba(245,158,11,0.14) 100%)',
    accentHex: '#D97706',
    glowRgba: 'rgba(245, 158, 11, 0.46)',
    badgeText: 'Германия',
    lootHighlights: [
      '4–7 Жетонов и 22% шанс на 1 Оретмик',
      '14–28 Социального Кредита и 6–11 Антропиков',
      'Шанс ~28% на «Механизм Баухауса» / «Альпийский Эдельвейс»',
      'Рамка «Баухаус Механика» и титул «Freiberg Legende»',
    ],
  },
  {
    tier: 'greek',
    name: 'Греческий Сундук',
    shortTitle: 'Европа',
    rarityLabel: 'Легендарный',
    tagline: 'Эллинская мраморная казна Олимпа с редким шансом на Оретмик и Корону',
    tokenPrice: 135,
    eurPrice: 9.49,
    cardGradient:
      'linear-gradient(135deg, rgba(2,132,199,0.20) 0%, rgba(56,189,248,0.12) 100%)',
    accentHex: '#0284C7',
    glowRgba: 'rgba(14, 165, 233, 0.50)',
    badgeText: 'Греция · Олимп',
    lootHighlights: [
      '4–7 Жетонов и 25% шанс на 1 Оретмик',
      '15–32 Социального Кредита и +1% к Удаче',
      'Шанс ~29% на «Венок Олимпа» / «Амфора Афин» + Корону',
      'Рамка «Лавр Олимпа» и титул «Σοφός του Ολύμπου»',
    ],
  },
  {
    tier: 'portuguese',
    name: 'Португальский Сундук',
    shortTitle: 'Европа',
    rarityLabel: 'Эпический',
    tagline: 'Морской компас Лиссабона, изумруд Атлантики и синева плитки азулежу',
    tokenPrice: 98,
    eurPrice: 6.99,
    cardGradient:
      'linear-gradient(135deg, rgba(21,128,61,0.18) 0%, rgba(220,38,38,0.12) 100%)',
    accentHex: '#15803D',
    glowRgba: 'rgba(21, 128, 61, 0.44)',
    badgeText: 'Португалия',
    lootHighlights: [
      '3–6 Жетонов ORETM AI и шанс на 1 Оретмик',
      '11–24 Социального Кредита и 5–10 Антропиков',
      'Шанс ~26% на «Компас Васко» / «Плитка Азулежу»',
      'Рамка «Компас Лиссабона» и титул «Navegador de Lisboa»',
    ],
  },
  {
    tier: 'romanian',
    name: 'Румынский Сундук',
    shortTitle: 'Европа',
    rarityLabel: 'Эпический',
    tagline: 'Сокровища Карпатских гор, кобальт Дуная и рубиновые амулеты Брашова',
    tokenPrice: 100,
    eurPrice: 7.29,
    cardGradient:
      'linear-gradient(135deg, rgba(29,78,216,0.18) 0%, rgba(250,204,21,0.12) 100%)',
    accentHex: '#1D4ED8',
    glowRgba: 'rgba(29, 78, 216, 0.44)',
    badgeText: 'Румыния',
    lootHighlights: [
      '3–6 Жетонов ORETM AI и шанс на 1 Оретмик',
      '11–24 Социального Кредита и 5–10 Антропиков',
      'Шанс ~26% на «Щит Карпат» / «Рубин Трансильвании»',
      'Рамка «Корона Карпат» и титул «Regele Carpaților»',
    ],
  },
  {
    tier: 'mongolian',
    name: 'Монгольский Сундук',
    shortTitle: 'Азия',
    rarityLabel: 'Эпический',
    tagline: 'Золотой символ Соёмбо, вечное голубое небо и дух степных всадников',
    tokenPrice: 106,
    eurPrice: 7.69,
    cardGradient:
      'linear-gradient(135deg, rgba(185,28,28,0.18) 0%, rgba(37,99,235,0.14) 100%)',
    accentHex: '#B91C1C',
    glowRgba: 'rgba(185, 28, 28, 0.44)',
    badgeText: 'Монголия',
    lootHighlights: [
      '3–6 Жетонов ORETM AI и 18% шанс на Оретмик',
      '12–26 Социального Кредита и 5–10 Антропиков',
      'Шанс ~27% на «Пламя Соёмбо» / «Степной Скакун»',
      'Рамка «Сияние Соёмбо» и титул «Мөнх Тэнгэр»',
    ],
  },
  {
    tier: 'uzbek',
    name: 'Узбекский Сундук',
    shortTitle: 'Азия',
    rarityLabel: 'Эпический',
    tagline: 'Бирюзовые купола Самарканда, мозаика Регистана и золотая пиала шёлкового пути',
    tokenPrice: 110,
    eurPrice: 7.99,
    cardGradient:
      'linear-gradient(135deg, rgba(2,132,199,0.18) 0%, rgba(22,163,74,0.14) 100%)',
    accentHex: '#0284C7',
    glowRgba: 'rgba(2, 132, 199, 0.44)',
    badgeText: 'Узбекистан',
    lootHighlights: [
      '3–6 Жетонов ORETM AI и 18% шанс на Оретмик',
      '12–26 Социального Кредита и 5–10 Антропиков',
      'Шанс ~27% на «Лазурь Регистана» / «Пиала Самарканда»',
      'Рамка «Купол Самарканда» и титул «Samarqand Yulduzi»',
    ],
  },
  {
    tier: 'japanese',
    name: 'Японский Сундук',
    shortTitle: 'Азия',
    rarityLabel: 'Легендарный',
    tagline: 'Цветущая сакура Киото, алый диск рассвета, оригами-журавлик и редкий дроп',
    tokenPrice: 132,
    eurPrice: 9.29,
    cardGradient:
      'linear-gradient(135deg, rgba(244,114,182,0.18) 0%, rgba(225,29,72,0.12) 100%)',
    accentHex: '#E11D48',
    glowRgba: 'rgba(244, 114, 182, 0.48)',
    badgeText: 'Япония',
    lootHighlights: [
      '4–7 Жетонов и 24% шанс на 1 Оретмик',
      '14–30 Социального Кредита и 6–11 Антропиков',
      'Шанс ~29% на «Ветвь Сакуры» / «Журавлик Оригами»',
      'Рамка «Лепесток Сакуры» и титул «桜の伝説»',
    ],
  },
  {
    tier: 'malaysian',
    name: 'Малайский Сундук',
    shortTitle: 'Азия',
    rarityLabel: 'Эпический',
    tagline: '14-лучевая звезда Малакки, алый гибискус Бунга Райя и огни Куала-Лумпура',
    tokenPrice: 115,
    eurPrice: 8.39,
    cardGradient:
      'linear-gradient(135deg, rgba(29,78,216,0.18) 0%, rgba(250,204,21,0.14) 100%)',
    accentHex: '#1D4ED8',
    glowRgba: 'rgba(29, 78, 216, 0.45)',
    badgeText: 'Малайзия',
    lootHighlights: [
      '3–6 Жетонов ORETM AI и 19% шанс на Оретмик',
      '12–28 Социального Кредита и 5–10 Антропиков',
      'Шанс ~27% на «Бунга Райя» / «14-Лучевая Звезда»',
      'Рамка «Звезда Малакки» и титул «Bintang Melaka»',
    ],
  },
  {
    tier: 'indonesian',
    name: 'Индонезийский Сундук',
    shortTitle: 'Азия',
    rarityLabel: 'Эпический',
    tagline: 'Золотая Гаруда, узоры батика Бали и сокровища тысячи тропических островов',
    tokenPrice: 118,
    eurPrice: 8.59,
    cardGradient:
      'linear-gradient(135deg, rgba(220,38,38,0.18) 0%, rgba(245,158,11,0.12) 100%)',
    accentHex: '#DC2626',
    glowRgba: 'rgba(220, 38, 38, 0.45)',
    badgeText: 'Индонезия',
    lootHighlights: [
      '3–7 Жетонов ORETM AI и 20% шанс на Оретмик',
      '12–28 Социального Кредита и 5–10 Антропиков',
      'Шанс ~28% на «Золотая Гаруда» / «Храмовый Батик»',
      'Рамка «Крыло Гаруды» и титул «Sayap Garuda»',
    ],
  },
  {
    tier: 'panamanian',
    name: 'Панамский Сундук',
    shortTitle: 'Америка',
    rarityLabel: 'Эпический',
    tagline: 'Мост между двумя океанами, звёзды перешейка и легендарный компас шлюзов',
    tokenPrice: 120,
    eurPrice: 8.79,
    cardGradient:
      'linear-gradient(135deg, rgba(37,99,235,0.18) 0%, rgba(220,38,38,0.14) 100%)',
    accentHex: '#2563EB',
    glowRgba: 'rgba(37, 99, 235, 0.45)',
    badgeText: 'Панама',
    lootHighlights: [
      '3–7 Жетонов ORETM AI и 20% шанс на Оретмик',
      '13–28 Социального Кредита и 5–10 Антропиков',
      'Шанс ~28% на «Звёзды Перешейка» / «Шлюз Океанов»',
      'Рамка «Две Звезды Панамы» и титул «Estrella de Panamá»',
    ],
  },
];

export const STORE_PROMO_TOKENS_ORETMIKI = {
  id: 'bundle-10t-5oretmik',
  title: '10 Жетонов + 5 Оретмиков',
  subtitle: 'Премиум-набор для ИИ-генераций фото, GIF, музыки и видео',
  eurPrice: 4.99,
  oldEurPrice: 9.99,
  discountBadge: 'АКЦИЯ ИИ',
  tokens: 10,
  oretmiki: 5,
  features: [
    '5 Оретмиков для генерации картинок, GIF, ИИ-камеры и видео',
    '10 Жетонов ORETM AI для сундуков и кастомизации',
    'Мгновенное начисление и чек ZIORDR Studio',
  ],
};

export interface StoreBundleOfferMeta {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  tokenPrice: number;
  oldTokenPrice: number;
  iconKey: string;
  accentHex: string;
  flashDurationHours?: number;
  grantChests: Partial<Record<ChestTierId, number>>;
  grantJars?: Partial<Record<'plain' | 'dense' | 'tinted' | 'titanium', number>>;
  grantOretmiki?: number;
  grantLuck?: number;
  highlights: string[];
}

export const STORE_BUNDLE_OFFERS: StoreBundleOfferMeta[] = [
  {
    id: 'bundle-geo-explorer',
    title: 'Набор Гео-Исследователя',
    subtitle: 'Три страновых сундука из путешествий + Оретмики и Удача',
    badgeText: 'ФЛЕШ-АКЦИЯ · -35%',
    tokenPrice: 185,
    oldTokenPrice: 285,
    iconKey: 'chest-german',
    accentHex: '#D97706',
    flashDurationHours: 48,
    grantChests: { german: 1, turkish: 1, kazakh: 1 },
    grantOretmiki: 2,
    grantLuck: 2,
    highlights: [
      'Немецкий + Турецкий + Казахстанский сундуки в Инвентарь',
      '+2 Оретмика сразу на баланс генераций',
      '+2% постоянной Удачи профиля',
    ],
  },
  {
    id: 'bundle-luck-mega-starter',
    title: 'Мега-Набор Удачи и Сундуков',
    subtitle: 'Усиление шансов редкого лута, сундуки, банка и Оретмики',
    badgeText: 'ВЫГОДА · -32%',
    tokenPrice: 135,
    oldTokenPrice: 198,
    iconKey: 'clover',
    accentHex: '#059669',
    flashDurationHours: 72,
    grantChests: { silver: 1, bronze: 1 },
    grantJars: { tinted: 1 },
    grantOretmiki: 2,
    grantLuck: 4,
    highlights: [
      'Серебряный + Бронзовый сундуки и Тонированная банка',
      '+4% постоянной Удачи профиля для редких наград',
      '+2 Оретмика сразу для ИИ-студий',
    ],
  },
  {
    id: 'bundle-titanium-reserve',
    title: 'Титановый Резерв ИИ',
    subtitle: 'Бронированная банка нового поколения + премиум Оретмики и Удача',
    badgeText: 'ХИТ · -24%',
    tokenPrice: 105,
    oldTokenPrice: 138,
    iconKey: 'jar-titanium',
    accentHex: '#6366F1',
    grantChests: {},
    grantJars: { titanium: 1 },
    grantOretmiki: 2,
    grantLuck: 3,
    highlights: [
      '1 Титановая Банка (5–10 Жетонов и редкий шанс на Оретмики)',
      '+2 Оретмика сразу на баланс генераций',
      '+3% постоянной Удачи профиля',
    ],
  },
  {
    id: 'bundle-euro-expedition',
    title: 'Большой Евро-Набор',
    subtitle: 'Три коллекционных европейских сундука в одном выгодном пакете',
    badgeText: 'ВЫГОДА -28%',
    tokenPrice: 245,
    oldTokenPrice: 345,
    iconKey: 'chest-greek',
    accentHex: '#0284C7',
    grantChests: { spanish: 1, italian: 1, greek: 1 },
    grantOretmiki: 1,
    highlights: [
      'Испанский + Итальянский + Греческий сундуки в Инвентарь',
      '+1 бонусный Оретмик для ИИ-студий',
      'Высокий шанс собрать европейские рамки и украшения',
    ],
  },
  {
    id: 'bundle-oretmik-booster',
    title: 'Буст Оретмиков и Лута',
    subtitle: 'Оптимальный набор для ИИ-творчества, банок и редких наград',
    badgeText: 'ПАКЕТ · -24%',
    tokenPrice: 118,
    oldTokenPrice: 155,
    iconKey: 'oretmik',
    accentHex: '#0D9488',
    grantChests: { silver: 1 },
    grantJars: { dense: 1 },
    grantOretmiki: 3,
    highlights: [
      '+3 Оретмика моментально для фото, видео и музыки',
      '1 Серебряный сундук + 1 Плотная Банка в Инвентарь',
      'Шанс выбить редкую рамку и титул при открытии',
    ],
  },
];

export const PRANK_OFFER_DURATION_MS = 5 * 24 * 60 * 60 * 1000;

export const STORE_FEATURED_BUNDLE = {
  id: 'bundle-25t-2bronze',
  title: '25 Жетонов + 2 Бронзовых сундука',
  subtitle: 'Стартовый супер-набор магазина ORETM AI',
  eurPrice: 4.99,
  oldEurPrice: 9.99,
  discountBadge: 'СКИДКА',
  features: [
    '25 Жетонов ORETM AI сразу на баланс',
    '2 Бронзовых (Обычных) сундука с ресурсами и наградами',
    'Официальный электронный чек с печатью ZIORDR Studio',
  ],
};

export const STORE_VIP_PASS_PROMO = {
  id: 'vip-pass-1399',
  title: 'VIP-Пропуск (Ивент-пасс + Премиум)',
  subtitle: 'VIP-доступ к наградам, Короне над аватаркой и бонусам ZIORDR Studio',
  eurPrice: 22.99,
  oldEurPrice: 24.99,
  discountBadge: 'ВЫГОДА -8%',
  features: [
    'Полный VIP-трек наград Зимнего Сезона ORETM AI',
    'Корона над аватаркой и все светящиеся рамки профиля',
    'Приоритетная поддержка и фирменные бонусы ZIORDR Studio',
  ],
};

export const STORE_PRANK_OFFER = {
  id: 'prank-minus-9999',
  title: '-100 Жетонов и -100 Социального рейтинга',
  eurPrice: -9999,
  priceLabel: '-9999€',
  warningTitle: 'Операция заблокирована ORETM AI',
  warningText:
    'Ты чё, хочешь уйти в минус и обрушить свой Социальный Кредит?! Нельзя купить!',
};

export const STORE_PROMO_FREE_CHEST_LUCK_MINUS = {
  id: 'promo-free-luck-minus',
  title: 'Халявный Сундук с Удачей -1',
  subtitle: 'Бесплатный Бронзовый сундук прямо сейчас, но ценой -1% Удачи',
  luckDelta: -1,
  badgeText: 'БЕСПЛАТНО · 3 ДНЯ',
};

export const STORE_PROMO_BANANA_CHEST = {
  id: 'promo-banana-chest',
  title: 'Банановый Сундук + 2 Жетона',
  subtitle: 'Эксклюзивный жёлтый сундук с тропическими наградами, титулом и темой «Золотой Банан»',
  eurPrice: 2.99,
  tokenPrice: 54,
  bonusTokens: 2,
  badgeText: 'СУПЕР-АКЦИЯ · 24 ЧАСА',
  features: [
    '1 Банановый Сундук (3–7 ж., Соц. Кредит, шанс на титул и тему «Золотой Банан»)',
    '+2 Жетона ORETM AI моментальным бонусом',
    'Лимитированное предложение действует 1 день',
  ],
};

export const NEW_YEAR_STORE_BUNDLE: StoreBundleOfferMeta = {
  id: 'bundle-new-year-2026',
  title: 'Новогодний Набор Фрайберга',
  subtitle: 'Премиальный зимний комплект: Золотая Банка, 2 Сундука и Оретмики',
  badgeText: 'НОВЫЙ ГОД · -38%',
  tokenPrice: 120,
  oldTokenPrice: 195,
  accentHex: '#0F766E',
  iconKey: 'frost',
  highlights: [
    '2 Серебряных Сундука + 1 Титановая Банка',
    '+2 Оретмика на баланс ИИ-генераций',
    '+4% Удачи для зимних открытий',
  ],
  grantChests: { silver: 2 },
  grantJars: { titanium: 1 },
  grantOretmiki: 2,
  grantLuck: 4,
};

export interface StoreProfileThemeMeta {
  id: string;
  itemId: string;
  name: string;
  subtitle: string;
  rarity: 'Редкая' | 'Эпическая' | 'Легендарная';
  tokenPrice: number;
  eurPrice: number;
  bannerGradient: string;
  cardSurfaceGradient: string;
  cardDarkSurfaceGradient: string;
  accentColor: string;
  ringColor: string;
  iconKey: string;
  effectLabel: string;
}

export const STORE_PROFILE_THEMES: StoreProfileThemeMeta[] = [
  {
    id: 'nitro-amethyst',
    itemId: 'theme:nitro-amethyst',
    name: 'Аметистовый Нитро',
    subtitle: 'Переливающийся фиолетовый баннер и сияние Nitro',
    rarity: 'Редкая',
    tokenPrice: 90,
    eurPrice: 4.99,
    bannerGradient: 'linear-gradient(125deg, #581C87 0%, #9333EA 52%, #EC4899 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(243,232,255,0.92) 0%, rgba(255,255,255,0.98) 58%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(59,7,100,0.48) 0%, rgba(24,25,38,0.98) 58%)',
    accentColor: '#A855F7',
    ringColor: 'rgba(168, 85, 247, 0.45)',
    iconKey: 'gem',
    effectLabel: 'Сияние Nitro',
  },
  {
    id: 'nitro-cyber-neon',
    itemId: 'theme:nitro-cyber-neon',
    name: 'Неон Найт-Сити',
    subtitle: 'Электрик-голубой и фуксия для фанатов киберпанка',
    rarity: 'Эпическая',
    tokenPrice: 120,
    eurPrice: 6.49,
    bannerGradient: 'linear-gradient(125deg, #0EA5E9 0%, #2563EB 45%, #F43F5E 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(224,242,254,0.92) 0%, rgba(255,255,255,0.98) 58%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(12,74,110,0.52) 0%, rgba(20,23,36,0.98) 58%)',
    accentColor: '#06B6D4',
    ringColor: 'rgba(6, 182, 212, 0.5)',
    iconKey: 'zap',
    effectLabel: 'Кибер-отблеск',
  },
  {
    id: 'nitro-emerald-matrix',
    itemId: 'theme:nitro-emerald-matrix',
    name: 'Изумрудная Элита',
    subtitle: 'Премиальный изумрудно-золотой профиль высокого Кредита',
    rarity: 'Эпическая',
    tokenPrice: 135,
    eurPrice: 6.99,
    bannerGradient: 'linear-gradient(125deg, #065F46 0%, #10B981 55%, #F59E0B 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(209,250,229,0.9) 0%, rgba(255,255,255,0.98) 58%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(6,78,59,0.52) 0%, rgba(21,26,34,0.98) 58%)',
    accentColor: '#10B981',
    ringColor: 'rgba(16, 185, 129, 0.48)',
    iconKey: 'dragon',
    effectLabel: 'Аура репутации',
  },
  {
    id: 'nitro-crimson-eclipse',
    itemId: 'theme:nitro-crimson-eclipse',
    name: 'Багровое Затмение',
    subtitle: 'Глубокий обсидиан с рубиново-янтарным горизонтом',
    rarity: 'Эпическая',
    tokenPrice: 155,
    eurPrice: 7.99,
    bannerGradient: 'linear-gradient(125deg, #7F1D1D 0%, #E11D48 52%, #F97316 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(255,228,230,0.92) 0%, rgba(255,255,255,0.98) 58%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(136,19,55,0.5) 0%, rgba(24,22,30,0.98) 58%)',
    accentColor: '#F43F5E',
    ringColor: 'rgba(244, 63, 94, 0.48)',
    iconKey: 'fire',
    effectLabel: 'Пламенная кайма',
  },
  {
    id: 'nitro-ziordr-cosmos',
    itemId: 'theme:nitro-ziordr-cosmos',
    name: 'Космос ZIORDR Legend',
    subtitle: 'Эксклюзивная анимированная галактика с золотыми искрами',
    rarity: 'Легендарная',
    tokenPrice: 220,
    eurPrice: 9.99,
    bannerGradient:
      'linear-gradient(125deg, #1E1B4B 0%, #4F46E5 38%, #A855F7 72%, #F59E0B 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(224,231,255,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(49,46,129,0.58) 0%, rgba(19,21,34,0.98) 60%)',
    accentColor: '#F59E0B',
    ringColor: 'rgba(245, 158, 11, 0.56)',
    iconKey: 'cosmos',
    effectLabel: 'Легендарный блеск',
  },
  {
    id: 'nitro-winter-tale',
    itemId: 'theme:nitro-winter-tale',
    name: 'Зимняя Сказка',
    subtitle: 'Морозно-небесный баннер с северным сиянием и кристаллами',
    rarity: 'Эпическая',
    tokenPrice: 110,
    eurPrice: 5.99,
    bannerGradient:
      'linear-gradient(125deg, #0284C7 0%, #38BDF8 45%, #E0F2FE 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(224,242,254,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(12,74,110,0.56) 0%, rgba(19,22,34,0.98) 60%)',
    accentColor: '#38BDF8',
    ringColor: 'rgba(56, 189, 248, 0.5)',
    iconKey: 'frost',
    effectLabel: 'Иней Nitro',
  },
  {
    id: 'nitro-royal-ruby',
    itemId: 'theme:nitro-royal-ruby',
    name: 'Королевский Рубин',
    subtitle: 'Бархатный бордово-золотой баннер высшего сословия',
    rarity: 'Легендарная',
    tokenPrice: 195,
    eurPrice: 9.49,
    bannerGradient:
      'linear-gradient(125deg, #4C0519 0%, #BE123C 52%, #F59E0B 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(255,228,230,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(136,19,55,0.58) 0%, rgba(22,19,28,0.98) 60%)',
    accentColor: '#E11D48',
    ringColor: 'rgba(225, 29, 72, 0.56)',
    iconKey: 'crown',
    effectLabel: 'Рубиновый блеск',
  },
  {
    id: 'nitro-banana-gold',
    itemId: 'theme:nitro-banana-gold',
    name: 'Золотой Банан',
    subtitle: 'Солнечно-жёлтый тропический баннер из Бананового Сундука',
    rarity: 'Легендарная',
    tokenPrice: 145,
    eurPrice: 7.49,
    bannerGradient:
      'linear-gradient(125deg, #CA8A04 0%, #FACC15 52%, #F59E0B 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(254,249,195,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(113,63,18,0.58) 0%, rgba(24,22,18,0.98) 60%)',
    accentColor: '#EAB308',
    ringColor: 'rgba(234, 179, 8, 0.58)',
    iconKey: 'banana',
    effectLabel: 'Банановый блеск',
  },
  {
    id: 'nitro-spanish-fiesta',
    itemId: 'theme:nitro-spanish-fiesta',
    name: 'Солнечная Фиеста',
    subtitle: 'Страстный испанский закат с золотым сиянием Мадрида',
    rarity: 'Эпическая',
    tokenPrice: 140,
    eurPrice: 7.29,
    bannerGradient:
      'linear-gradient(125deg, #991B1B 0%, #DC2626 48%, #FACC15 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(254,226,226,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(127,29,29,0.58) 0%, rgba(24,18,20,0.98) 60%)',
    accentColor: '#DC2626',
    ringColor: 'rgba(220, 38, 38, 0.56)',
    iconKey: 'chest-spanish',
    effectLabel: 'Жар Фиесты',
  },
  {
    id: 'nitro-italian-renaissance',
    itemId: 'theme:nitro-italian-renaissance',
    name: 'Итальянский Ренессанс',
    subtitle: 'Изумруд Тосканы и королевский мрамор Венеции',
    rarity: 'Эпическая',
    tokenPrice: 145,
    eurPrice: 7.49,
    bannerGradient:
      'linear-gradient(125deg, #15803D 0%, #0EA5E9 52%, #DC2626 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(220,252,231,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(20,83,45,0.56) 0%, rgba(20,22,28,0.98) 60%)',
    accentColor: '#16A34A',
    ringColor: 'rgba(22, 163, 74, 0.54)',
    iconKey: 'chest-italian',
    effectLabel: 'Фреска Мастера',
  },
  {
    id: 'nitro-polish-amber',
    itemId: 'theme:nitro-polish-amber',
    name: 'Польский Янтарь',
    subtitle: 'Балтийский янтарный свет на бархате алой короны',
    rarity: 'Эпическая',
    tokenPrice: 145,
    eurPrice: 7.49,
    bannerGradient:
      'linear-gradient(125deg, #9F1239 0%, #E11D48 48%, #F59E0B 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(255,228,230,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(136,19,55,0.56) 0%, rgba(24,18,24,0.98) 60%)',
    accentColor: '#E11D48',
    ringColor: 'rgba(225, 29, 72, 0.54)',
    iconKey: 'chest-polish',
    effectLabel: 'Янтарный отблеск',
  },
  {
    id: 'nitro-german-bauhaus',
    itemId: 'theme:nitro-german-bauhaus',
    name: 'Баухаус Премиум',
    subtitle: 'Строгий антрацит с золотыми и алыми акцентами инженерии',
    rarity: 'Эпическая',
    tokenPrice: 155,
    eurPrice: 7.89,
    bannerGradient:
      'linear-gradient(125deg, #0F172A 0%, #B91C1C 52%, #F59E0B 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(241,245,249,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(30,41,59,0.68) 0%, rgba(17,19,26,0.98) 60%)',
    accentColor: '#F59E0B',
    ringColor: 'rgba(245, 158, 11, 0.56)',
    iconKey: 'chest-german',
    effectLabel: 'Баухаус-стиль',
  },
  {
    id: 'nitro-greek-olympus',
    itemId: 'theme:nitro-greek-olympus',
    name: 'Сияние Олимпа',
    subtitle: 'Небесная лазурь Эгейского моря и античный мрамор Афин',
    rarity: 'Легендарная',
    tokenPrice: 175,
    eurPrice: 8.69,
    bannerGradient:
      'linear-gradient(125deg, #0369A1 0%, #0EA5E9 52%, #E0F2FE 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(224,242,254,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(7,89,133,0.6) 0%, rgba(15,23,36,0.98) 60%)',
    accentColor: '#0284C7',
    ringColor: 'rgba(14, 165, 233, 0.58)',
    iconKey: 'chest-greek',
    effectLabel: 'Аура Олимпа',
  },
  {
    id: 'nitro-titanium-forge',
    itemId: 'theme:nitro-titanium-forge',
    name: 'Титановая Кузница',
    subtitle: 'Матовый индиго-титан с циановыми неоновыми швами',
    rarity: 'Легендарная',
    tokenPrice: 185,
    eurPrice: 8.99,
    bannerGradient:
      'linear-gradient(125deg, #1E1B4B 0%, #4338CA 52%, #06B6D4 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(224,231,255,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(49,46,129,0.62) 0%, rgba(15,18,32,0.98) 60%)',
    accentColor: '#6366F1',
    ringColor: 'rgba(99, 102, 241, 0.58)',
    iconKey: 'jar-titanium',
    effectLabel: 'Титановый щит',
  },
  {
    id: 'nitro-nordic-glacier',
    itemId: 'theme:nitro-nordic-glacier',
    name: 'Скандинавский Ледник',
    subtitle: 'Чистый фиорд, мята полярного льда и воздушный Material You',
    rarity: 'Эпическая',
    tokenPrice: 130,
    eurPrice: 6.49,
    bannerGradient:
      'linear-gradient(125deg, #0F766E 0%, #0EA5E9 55%, #A7F3D0 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(204,251,241,0.92) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(17,94,89,0.56) 0%, rgba(17,22,28,0.98) 60%)',
    accentColor: '#14B8A6',
    ringColor: 'rgba(20, 184, 166, 0.52)',
    iconKey: 'frost',
    effectLabel: 'Кристальный лёд',
  },
  {
    id: 'nitro-velvet-sunset',
    itemId: 'theme:nitro-velvet-sunset',
    name: 'Бархатный Закат',
    subtitle: 'Шёлковый вечерний градиент сакуры, сливы и тёплой меди',
    rarity: 'Эпическая',
    tokenPrice: 185,
    eurPrice: 8.99,
    bannerGradient:
      'linear-gradient(125deg, #701A75 0%, #DB2777 54%, #F97316 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(252,231,243,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(131,24,67,0.58) 0%, rgba(24,18,26,0.98) 60%)',
    accentColor: '#EC4899',
    ringColor: 'rgba(236, 72, 153, 0.54)',
    iconKey: 'sparkle',
    effectLabel: 'Закатный шёлк',
  },
  {
    id: 'nitro-portuguese-atlantic',
    itemId: 'theme:nitro-portuguese-atlantic',
    name: 'Атлантика Лиссабона',
    subtitle: 'Изумрудные волны океана и золотой горизонт Португалии',
    rarity: 'Эпическая',
    tokenPrice: 175,
    eurPrice: 8.49,
    bannerGradient: 'linear-gradient(125deg, #15803D 0%, #FACC15 52%, #DC2626 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(220,252,231,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(20,83,45,0.58) 0%, rgba(18,24,22,0.98) 60%)',
    accentColor: '#15803D',
    ringColor: 'rgba(21, 128, 61, 0.52)',
    iconKey: 'chest-portuguese',
    effectLabel: 'Бриз Лиссабона',
  },
  {
    id: 'nitro-romanian-carpathian',
    itemId: 'theme:nitro-romanian-carpathian',
    name: 'Карпатский Рассвет',
    subtitle: 'Глубокий кобальт гор и королевское золото Карпат',
    rarity: 'Эпическая',
    tokenPrice: 175,
    eurPrice: 8.49,
    bannerGradient: 'linear-gradient(125deg, #1D4ED8 0%, #FACC15 52%, #DC2626 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(219,234,254,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(30,58,138,0.58) 0%, rgba(20,20,30,0.98) 60%)',
    accentColor: '#1D4ED8',
    ringColor: 'rgba(29, 78, 216, 0.52)',
    iconKey: 'chest-romanian',
    effectLabel: 'Ореол Карпат',
  },
  {
    id: 'nitro-mongolian-sky',
    itemId: 'theme:nitro-mongolian-sky',
    name: 'Вечное Небо',
    subtitle: 'Синева бескрайней степи и золотой свет Соёмбо',
    rarity: 'Эпическая',
    tokenPrice: 180,
    eurPrice: 8.79,
    bannerGradient: 'linear-gradient(125deg, #B91C1C 0%, #2563EB 52%, #FACC15 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(219,234,254,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(127,29,29,0.56) 0%, rgba(18,22,32,0.98) 60%)',
    accentColor: '#B91C1C',
    ringColor: 'rgba(185, 28, 28, 0.54)',
    iconKey: 'chest-mongolian',
    effectLabel: 'Свет Соёмбо',
  },
  {
    id: 'nitro-uzbek-registan',
    itemId: 'theme:nitro-uzbek-registan',
    name: 'Узоры Регистана',
    subtitle: 'Бирюзовая майолика Самарканда и золото Шёлкового пути',
    rarity: 'Эпическая',
    tokenPrice: 185,
    eurPrice: 8.99,
    bannerGradient: 'linear-gradient(125deg, #0284C7 0%, #16A34A 52%, #F59E0B 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(224,242,254,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(12,74,110,0.58) 0%, rgba(16,24,28,0.98) 60%)',
    accentColor: '#0284C7',
    ringColor: 'rgba(2, 132, 199, 0.54)',
    iconKey: 'chest-uzbek',
    effectLabel: 'Бирюза Востока',
  },
  {
    id: 'nitro-japanese-sakura',
    itemId: 'theme:nitro-japanese-sakura',
    name: 'Сакура Киото',
    subtitle: 'Розовые лепестки сакуры и утреннее солнце Японии',
    rarity: 'Легендарная',
    tokenPrice: 215,
    eurPrice: 10.49,
    bannerGradient: 'linear-gradient(125deg, #BE123C 0%, #F472B6 54%, #FDF2F8 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(252,231,243,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(136,19,55,0.58) 0%, rgba(25,18,26,0.98) 60%)',
    accentColor: '#EC4899',
    ringColor: 'rgba(244, 114, 182, 0.58)',
    iconKey: 'chest-japanese',
    effectLabel: 'Лепестки сакуры',
  },
  {
    id: 'nitro-malaysian-tropics',
    itemId: 'theme:nitro-malaysian-tropics',
    name: 'Сияние Куала-Лумпура',
    subtitle: 'Вечерняя лазурь Малакки и 14-лучевая золотая звезда',
    rarity: 'Эпическая',
    tokenPrice: 185,
    eurPrice: 8.99,
    bannerGradient: 'linear-gradient(125deg, #1E3A8A 0%, #FACC15 52%, #DC2626 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(219,234,254,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(30,58,138,0.6) 0%, rgba(17,21,32,0.98) 60%)',
    accentColor: '#2563EB',
    ringColor: 'rgba(37, 99, 235, 0.54)',
    iconKey: 'chest-malaysian',
    effectLabel: 'Сияние звёзд',
  },
  {
    id: 'nitro-indonesian-archipelago',
    itemId: 'theme:nitro-indonesian-archipelago',
    name: 'Сокровища Бали',
    subtitle: 'Алые паруса архипелага и золотой блеск Гаруды',
    rarity: 'Эпическая',
    tokenPrice: 190,
    eurPrice: 9.29,
    bannerGradient: 'linear-gradient(125deg, #B91C1C 0%, #F59E0B 52%, #0EA5E9 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(254,226,226,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(127,29,29,0.58) 0%, rgba(22,19,24,0.98) 60%)',
    accentColor: '#DC2626',
    ringColor: 'rgba(220, 38, 38, 0.54)',
    iconKey: 'chest-indonesian',
    effectLabel: 'Золотой батик',
  },
  {
    id: 'nitro-panamanian-oceans',
    itemId: 'theme:nitro-panamanian-oceans',
    name: 'Два Океана Панамы',
    subtitle: 'Встреча Атлантики и Тихого океана на Панамском перешейке',
    rarity: 'Эпическая',
    tokenPrice: 190,
    eurPrice: 9.29,
    bannerGradient: 'linear-gradient(125deg, #1D4ED8 0%, #38BDF8 48%, #DC2626 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(224,242,254,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(30,64,175,0.58) 0%, rgba(17,22,32,0.98) 60%)',
    accentColor: '#2563EB',
    ringColor: 'rgba(37, 99, 235, 0.56)',
    iconKey: 'chest-panamanian',
    effectLabel: 'Океанский бриз',
  },
  {
    id: 'nitro-liquid-hyperos',
    itemId: 'theme:nitro-liquid-hyperos',
    name: 'Звезда HyperOS / Liquid',
    subtitle: 'Кристальный глянец iOS 26 с радужным переливом стекла',
    rarity: 'Легендарная',
    tokenPrice: 195,
    eurPrice: 8.99,
    bannerGradient: 'linear-gradient(125deg, #0EA5E9 0%, #6366F1 50%, #EC4899 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(224,242,254,0.92) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(30,58,138,0.58) 0%, rgba(16,20,34,0.98) 60%)',
    accentColor: '#38BDF8',
    ringColor: 'rgba(56, 189, 248, 0.58)',
    iconKey: 'liquid-glass',
    effectLabel: 'Жидкое стекло',
  },
  {
    id: 'nitro-new-year-festive',
    itemId: 'theme:nitro-new-year-festive',
    name: 'Новогодняя Ночь',
    subtitle: 'Глубокое зимнее небо, хвойный блеск и золотые огни гирлянд',
    rarity: 'Легендарная',
    tokenPrice: 165,
    eurPrice: 7.49,
    bannerGradient: 'linear-gradient(125deg, #07192E 0%, #0F766E 52%, #E11D48 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(204,251,241,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(15,118,110,0.56) 0%, rgba(10,18,30,0.98) 60%)',
    accentColor: '#10B981',
    ringColor: 'rgba(16, 185, 129, 0.6)',
    iconKey: 'frost',
    effectLabel: 'Новый Год',
  },
  {
    id: 'nitro-gemini-expressive',
    itemId: 'theme:nitro-gemini-expressive',
    name: 'Google Gemini Aurora',
    subtitle: 'Эталонный градиент Material 3 Expressive в оттенках Gemini',
    rarity: 'Легендарная',
    tokenPrice: 180,
    eurPrice: 7.99,
    bannerGradient: 'linear-gradient(125deg, #1A73E8 0%, #4285F4 35%, #9B72CB 70%, #D96570 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(232,240,254,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(26,115,232,0.52) 0%, rgba(17,19,24,0.98) 60%)',
    accentColor: '#4285F4',
    ringColor: 'rgba(66, 133, 244, 0.58)',
    iconKey: 'sparkle',
    effectLabel: 'Gemini Expressive',
  },
  {
    id: 'nitro-deep-nebula',
    itemId: 'theme:nitro-deep-nebula',
    name: 'Глубокая Туманность',
    subtitle: 'Космическое свечение звёздных скоплений Андромеды',
    rarity: 'Легендарная',
    tokenPrice: 175,
    eurPrice: 7.79,
    bannerGradient: 'linear-gradient(125deg, #1E1B4B 0%, #6366F1 48%, #A855F7 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(224,231,255,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(79,70,229,0.55) 0%, rgba(14,16,30,0.98) 60%)',
    accentColor: '#818CF8',
    ringColor: 'rgba(129, 140, 248, 0.58)',
    iconKey: 'cosmos',
    effectLabel: 'Космос',
  },
  {
    id: 'nitro-cyber-tokyo',
    itemId: 'theme:nitro-cyber-tokyo',
    name: 'Кибер-Токио 2099',
    subtitle: 'Дождливые неоновые кварталы и фиолетовые вывески',
    rarity: 'Эпическая',
    tokenPrice: 150,
    eurPrice: 6.79,
    bannerGradient: 'linear-gradient(125deg, #090D1A 0%, #EC4899 52%, #22D3EE 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(252,231,243,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(190,24,93,0.5) 0%, rgba(15,17,28,0.98) 60%)',
    accentColor: '#EC4899',
    ringColor: 'rgba(236, 72, 153, 0.55)',
    iconKey: 'cyber',
    effectLabel: 'Неон Токио',
  },
  {
    id: 'nitro-solar-nova',
    itemId: 'theme:nitro-solar-nova',
    name: 'Солнечная Нова',
    subtitle: 'Вспышка сверхновой в золотых и янтарных тонах',
    rarity: 'Эпическая',
    tokenPrice: 145,
    eurPrice: 6.49,
    bannerGradient: 'linear-gradient(125deg, #7C2D12 0%, #EA580C 50%, #FACC15 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(255,237,213,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(194,65,12,0.52) 0%, rgba(22,18,16,0.98) 60%)',
    accentColor: '#F59E0B',
    ringColor: 'rgba(245, 158, 11, 0.55)',
    iconKey: 'fire',
    effectLabel: 'Сверхновая',
  },
  {
    id: 'nitro-quantum-cyan',
    itemId: 'theme:nitro-quantum-cyan',
    name: 'Квантовый Горизонт',
    subtitle: 'Холодный технологичный дизайн для инженеров кода',
    rarity: 'Редкая',
    tokenPrice: 115,
    eurPrice: 5.29,
    bannerGradient: 'linear-gradient(125deg, #0F172A 0%, #0284C7 55%, #2DD4BF 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(207,250,254,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(14,116,144,0.52) 0%, rgba(15,23,42,0.98) 60%)',
    accentColor: '#06B6D4',
    ringColor: 'rgba(6, 182, 212, 0.54)',
    iconKey: 'cpu',
    effectLabel: 'Квант',
  },
  {
    id: 'nitro-stellar-graphite',
    itemId: 'theme:nitro-stellar-graphite',
    name: 'Звёздный Обсидиан',
    subtitle: 'Строгий титановый графит с платиновым отблеском',
    rarity: 'Редкая',
    tokenPrice: 105,
    eurPrice: 4.99,
    bannerGradient: 'linear-gradient(125deg, #18181B 0%, #3F3F46 55%, #94A3B8 100%)',
    cardSurfaceGradient:
      'linear-gradient(180deg, rgba(241,245,249,0.94) 0%, rgba(255,255,255,0.98) 60%)',
    cardDarkSurfaceGradient:
      'linear-gradient(180deg, rgba(63,63,70,0.52) 0%, rgba(16,16,20,0.98) 60%)',
    accentColor: '#94A3B8',
    ringColor: 'rgba(148, 163, 184, 0.5)',
    iconKey: 'shield',
    effectLabel: 'Обсидиан',
  },
];

export interface StoreAnimatedBgMeta {
  id: AnimatedBgId;
  itemId: string;
  name: string;
  subtitle: string;
  badge: string;
  tokenPrice: number;
  oretmikPrice: number;
  eurPrice: number;
  previewAccent: string;
}

export const STORE_ANIMATED_BACKGROUNDS: StoreAnimatedBgMeta[] = [
  {
    id: 'aurora-live',
    itemId: 'animatedbg:aurora-live',
    name: 'Северное сияние (Live)',
    subtitle: 'Мягкие переливающиеся ленты авроры позади интерфейса',
    badge: 'Live Glass',
    tokenPrice: 55,
    oretmikPrice: 2,
    eurPrice: 2.49,
    previewAccent: '#10B981',
  },
  {
    id: 'oneshot-rain',
    itemId: 'animatedbg:oneshot-rain',
    name: 'Дождь OneShot (Live)',
    subtitle: 'Неоновые капли за стеклом и фосфорное свечение ночи',
    badge: 'OneShot',
    tokenPrice: 70,
    oretmikPrice: 3,
    eurPrice: 3.29,
    previewAccent: '#8B5CF6',
  },
  {
    id: 'hyperos-liquid',
    itemId: 'animatedbg:hyperos-liquid',
    name: 'Жидкое стекло HyperOS 4',
    subtitle: 'Объёмные стеклянные сферы iOS 26 / HyperOS 4 в движении',
    badge: 'iOS 26 / HyperOS',
    tokenPrice: 95,
    oretmikPrice: 4,
    eurPrice: 4.49,
    previewAccent: '#38BDF8',
  },
  {
    id: 'space-particles',
    itemId: 'animatedbg:space-particles',
    name: 'Космос и частицы',
    subtitle: 'Глубокий дрейф мерцающей звёздной пыли',
    badge: 'Cosmos',
    tokenPrice: 115,
    oretmikPrice: 4,
    eurPrice: 5.29,
    previewAccent: '#6366F1',
  },
  {
    id: 'freiberg-snow',
    itemId: 'animatedbg:freiberg-snow',
    name: 'Ночной снег Фрайберга',
    subtitle: 'Тёплый свет фонарей Обермаркта и плавный снегопад',
    badge: 'Freiberg Quest',
    tokenPrice: 125,
    oretmikPrice: 5,
    eurPrice: 5.79,
    previewAccent: '#F59E0B',
  },
  {
    id: 'cyber-grid-live',
    itemId: 'animatedbg:cyber-grid-live',
    name: 'Неоновая матрица ZIORDR',
    subtitle: 'Динамичная сетка с движущимися световыми импульсами',
    badge: 'ZIORDR Lab',
    tokenPrice: 145,
    oretmikPrice: 6,
    eurPrice: 6.49,
    previewAccent: '#22D3EE',
  },
  {
    id: 'new-year-snow',
    itemId: 'animatedbg:new-year-snow',
    name: 'Новогодний снегопад',
    subtitle: 'Мягкие хрустальные снежинки и тёплые огни гирлянд поверх фона',
    badge: 'New Year',
    tokenPrice: 90,
    oretmikPrice: 3,
    eurPrice: 3.99,
    previewAccent: '#10B981',
  },
  {
    id: 'gemini-mesh',
    itemId: 'animatedbg:gemini-mesh',
    name: 'Волны Gemini Mesh',
    subtitle: 'Переливающиеся градиентные орбы в эстетике Google Gemini',
    badge: 'Gemini 2.5',
    tokenPrice: 120,
    oretmikPrice: 4,
    eurPrice: 5.29,
    previewAccent: '#4285F4',
  },
  {
    id: 'cyberpunk-synth-rain',
    itemId: 'animatedbg:cyberpunk-synth-rain',
    name: 'Синтвейв-Дождь 2099',
    subtitle: 'Неоновые струи дождя цвета мадженты и кибер-циана',
    badge: 'Synthwave',
    tokenPrice: 135,
    oretmikPrice: 5,
    eurPrice: 5.99,
    previewAccent: '#EC4899',
  },
  {
    id: 'golden-stardust',
    itemId: 'animatedbg:golden-stardust',
    name: 'Золотая Звёздная Пыль',
    subtitle: 'Парящие золотые искры и тёплый престиж в каждом чате',
    badge: 'Prestige Gold',
    tokenPrice: 160,
    oretmikPrice: 6,
    eurPrice: 7.29,
    previewAccent: '#F59E0B',
  },
  {
    id: 'emerald-pulse',
    itemId: 'animatedbg:emerald-pulse',
    name: 'Изумрудный Пульс',
    subtitle: 'Свежие бирюзово-изумрудные волны живого градиента',
    badge: 'Emerald Flow',
    tokenPrice: 95,
    oretmikPrice: 3,
    eurPrice: 4.29,
    previewAccent: '#10B981',
  },
];

export function getStoreProfileTheme(
  id?: string | null
): StoreProfileThemeMeta | null {
  if (!id) return null;
  return STORE_PROFILE_THEMES.find((t) => t.id === id) ?? null;
}

export interface StoreChatBgMeta {
  id: string;
  itemId: string;
  name: string;
  subtitle: string;
  tokenPrice: number;
  eurPrice: number;
  previewGradient: string;
  iconKey: string;
}

export const STORE_CHAT_BACKGROUNDS: StoreChatBgMeta[] = [
  {
    id: 'aurora-mesh',
    itemId: 'chatbg:aurora-mesh',
    name: 'Северное Сияние',
    subtitle: 'Мягкие переливы синего и бирюзового в окне чата',
    tokenPrice: 85,
    eurPrice: 4.99,
    previewGradient:
      'radial-gradient(circle at 20% 20%, rgba(56,189,248,0.45), transparent 55%), radial-gradient(circle at 80% 80%, rgba(16,185,129,0.38), transparent 55%), linear-gradient(135deg, #0F172A, #1E293B)',
    iconKey: 'cosmos',
  },
  {
    id: 'cyber-grid',
    itemId: 'chatbg:cyber-grid',
    name: 'Кибер-Сетка',
    subtitle: 'Футуристичная неоновая сетка на фоне сообщений',
    tokenPrice: 115,
    eurPrice: 5.99,
    previewGradient:
      'linear-gradient(135deg, #090D1A 0%, #1E1B4B 60%, #701A75 100%)',
    iconKey: 'cyber',
  },
  {
    id: 'neon-pulse',
    itemId: 'chatbg:neon-pulse',
    name: 'Неоновый Импульс',
    subtitle: 'Светящиеся пурпурно-голубые волны позади чата',
    tokenPrice: 130,
    eurPrice: 6.99,
    previewGradient:
      'radial-gradient(circle at 30% 25%, rgba(236,72,153,0.42), transparent 55%), radial-gradient(circle at 75% 75%, rgba(6,182,212,0.42), transparent 55%), linear-gradient(135deg, #111827, #1E1B4B)',
    iconKey: 'sparkle',
  },
  {
    id: 'midnight-silk',
    itemId: 'chatbg:midnight-silk',
    name: 'Ночной Шёлк',
    subtitle: 'Глубокий бархатистый графит с индиго-акцентами',
    tokenPrice: 140,
    eurPrice: 7.49,
    previewGradient:
      'radial-gradient(circle at 75% 20%, rgba(99,102,241,0.34), transparent 55%), linear-gradient(145deg, #0B0F1A 0%, #1F2438 100%)',
    iconKey: 'crescent',
  },
  {
    id: 'sunset-horizon',
    itemId: 'chatbg:sunset-horizon',
    name: 'Закатный Градиент',
    subtitle: 'Тёплая пастель рассвета для уютных диалогов',
    tokenPrice: 165,
    eurPrice: 8.49,
    previewGradient:
      'radial-gradient(circle at 25% 20%, rgba(251,146,60,0.45), transparent 55%), radial-gradient(circle at 80% 80%, rgba(236,72,153,0.38), transparent 55%), linear-gradient(135deg, #27172C, #3B1F2B)',
    iconKey: 'fire',
  },
  {
    id: 'starlight-dust',
    itemId: 'chatbg:starlight-dust',
    name: 'Звёздная Пыль',
    subtitle: 'Глубокий космос с мерцающими россыпями индиго и фиолетового',
    tokenPrice: 120,
    eurPrice: 6.49,
    previewGradient:
      'radial-gradient(circle at 18% 25%, rgba(139,92,246,0.45), transparent 55%), radial-gradient(circle at 85% 70%, rgba(56,189,248,0.4), transparent 55%), linear-gradient(135deg, #090D1A, #1A1636)',
    iconKey: 'star',
  },
  {
    id: 'emerald-matrix',
    itemId: 'chatbg:emerald-matrix',
    name: 'Изумрудная Матрица',
    subtitle: 'Неоново-зелёный поток данных позади переписки',
    tokenPrice: 150,
    eurPrice: 7.99,
    previewGradient:
      'radial-gradient(circle at 22% 20%, rgba(16,185,129,0.45), transparent 55%), radial-gradient(circle at 80% 80%, rgba(20,184,166,0.38), transparent 55%), linear-gradient(135deg, #061A14, #0F2F25)',
    iconKey: 'emerald',
  },
  {
    id: 'spanish-sunset',
    itemId: 'chatbg:spanish-sunset',
    name: 'Испанский Закат',
    subtitle: 'Тёплая терракотово-золотая атмосфера Мадрида',
    tokenPrice: 125,
    eurPrice: 6.79,
    previewGradient:
      'radial-gradient(circle at 22% 22%, rgba(220,38,38,0.45), transparent 55%), radial-gradient(circle at 80% 78%, rgba(250,204,21,0.4), transparent 55%), linear-gradient(135deg, #2D0C0E, #451A03)',
    iconKey: 'chest-spanish',
  },
  {
    id: 'italian-marble',
    itemId: 'chatbg:italian-marble',
    name: 'Итальянский Мрамор',
    subtitle: 'Лёгкое сияние тосканского триколора в окне чата',
    tokenPrice: 130,
    eurPrice: 6.99,
    previewGradient:
      'radial-gradient(circle at 20% 20%, rgba(22,163,74,0.42), transparent 55%), radial-gradient(circle at 82% 80%, rgba(220,38,38,0.36), transparent 55%), linear-gradient(135deg, #0E1F18, #27151A)',
    iconKey: 'chest-italian',
  },
  {
    id: 'polish-amber',
    itemId: 'chatbg:polish-amber',
    name: 'Балтийский Янтарь',
    subtitle: 'Уютные янтарные и рубиновые отблески Польши',
    tokenPrice: 130,
    eurPrice: 6.99,
    previewGradient:
      'radial-gradient(circle at 22% 22%, rgba(245,158,11,0.44), transparent 55%), radial-gradient(circle at 80% 78%, rgba(225,29,72,0.38), transparent 55%), linear-gradient(135deg, #24130D, #311020)',
    iconKey: 'chest-polish',
  },
  {
    id: 'german-grid',
    itemId: 'chatbg:german-grid',
    name: 'Сетка Баухаус',
    subtitle: 'Чёткая геометрическая сетка с золотым акцентом',
    tokenPrice: 140,
    eurPrice: 7.29,
    previewGradient:
      'radial-gradient(circle at 75% 22%, rgba(245,158,11,0.42), transparent 55%), linear-gradient(135deg, #0F172A, #1E293B)',
    iconKey: 'chest-german',
  },
  {
    id: 'greek-aegean',
    itemId: 'chatbg:greek-aegean',
    name: 'Эгейская Лазурь',
    subtitle: 'Свежий морской бриз Олимпа позади диалога',
    tokenPrice: 150,
    eurPrice: 7.69,
    previewGradient:
      'radial-gradient(circle at 24% 18%, rgba(14,165,233,0.48), transparent 55%), radial-gradient(circle at 80% 82%, rgba(56,189,248,0.42), transparent 55%), linear-gradient(135deg, #082032, #0C3A5B)',
    iconKey: 'chest-greek',
  },
  {
    id: 'titanium-mesh',
    itemId: 'chatbg:titanium-mesh',
    name: 'Титановая Матрица',
    subtitle: 'Инженерная индиго-сетка с неоновым циановым свечением',
    tokenPrice: 190,
    eurPrice: 8.49,
    previewGradient:
      'radial-gradient(circle at 75% 20%, rgba(99,102,241,0.46), transparent 55%), radial-gradient(circle at 20% 80%, rgba(34,211,238,0.38), transparent 55%), linear-gradient(135deg, #0D1025, #1E1B4B)',
    iconKey: 'jar-titanium',
  },
  {
    id: 'glacier-drift',
    itemId: 'chatbg:glacier-drift',
    name: 'Полярный Дрейф',
    subtitle: 'Спокойная арктическая пастель в стиле Material You',
    tokenPrice: 135,
    eurPrice: 6.99,
    previewGradient:
      'radial-gradient(circle at 25% 25%, rgba(125,211,252,0.42), transparent 55%), radial-gradient(circle at 80% 80%, rgba(167,243,208,0.34), transparent 55%), linear-gradient(135deg, #082026, #0F353F)',
    iconKey: 'frost',
  },
  {
    id: 'velvet-dusk',
    itemId: 'chatbg:velvet-dusk',
    name: 'Бархатные Сумерки',
    subtitle: 'Уютная вечерняя дымка мадженты и глубокого фиолетового',
    tokenPrice: 195,
    eurPrice: 8.99,
    previewGradient:
      'radial-gradient(circle at 25% 20%, rgba(236,72,153,0.42), transparent 55%), radial-gradient(circle at 80% 80%, rgba(139,92,246,0.44), transparent 55%), linear-gradient(135deg, #1E1028, #2E1339)',
    iconKey: 'sparkle',
  },
  {
    id: 'portuguese-atlantic',
    itemId: 'chatbg:portuguese-atlantic',
    name: 'Атлантика Лиссабона',
    subtitle: 'Глубокие изумрудно-золотые отблески португальского побережья',
    tokenPrice: 185,
    eurPrice: 8.49,
    previewGradient:
      'radial-gradient(circle at 20% 20%, rgba(21,128,61,0.45), transparent 55%), radial-gradient(circle at 80% 80%, rgba(250,204,21,0.34), transparent 55%), linear-gradient(135deg, #071F13, #1F1114)',
    iconKey: 'chest-portuguese',
  },
  {
    id: 'romanian-carpathian',
    itemId: 'chatbg:romanian-carpathian',
    name: 'Ночные Карпаты',
    subtitle: 'Синева горных пиков с мягким золотым отблеском',
    tokenPrice: 185,
    eurPrice: 8.49,
    previewGradient:
      'radial-gradient(circle at 22% 20%, rgba(29,78,216,0.46), transparent 55%), radial-gradient(circle at 80% 80%, rgba(220,38,38,0.34), transparent 55%), linear-gradient(135deg, #0C1838, #251018)',
    iconKey: 'chest-romanian',
  },
  {
    id: 'mongolian-sky',
    itemId: 'chatbg:mongolian-sky',
    name: 'Звёздная Степь Монголии',
    subtitle: 'Вечное голубое небо и багряный закат над степью',
    tokenPrice: 190,
    eurPrice: 8.79,
    previewGradient:
      'radial-gradient(circle at 24% 20%, rgba(37,99,235,0.46), transparent 55%), radial-gradient(circle at 78% 80%, rgba(185,28,28,0.36), transparent 55%), linear-gradient(135deg, #0E172E, #2A0F14)',
    iconKey: 'chest-mongolian',
  },
  {
    id: 'uzbek-registan',
    itemId: 'chatbg:uzbek-registan',
    name: 'Мозаика Самарканда',
    subtitle: 'Спокойный лазурный фон восточной архитектуры Регистана',
    tokenPrice: 195,
    eurPrice: 8.99,
    previewGradient:
      'radial-gradient(circle at 22% 22%, rgba(2,132,199,0.46), transparent 55%), radial-gradient(circle at 80% 78%, rgba(22,163,74,0.36), transparent 55%), linear-gradient(135deg, #072230, #0C261D)',
    iconKey: 'chest-uzbek',
  },
  {
    id: 'japanese-sakura',
    itemId: 'chatbg:japanese-sakura',
    name: 'Сакура Киото',
    subtitle: 'Нежные лепестки сакуры на тёмном шёлке ночного Киото',
    tokenPrice: 225,
    eurPrice: 10.49,
    previewGradient:
      'radial-gradient(circle at 25% 20%, rgba(244,114,182,0.46), transparent 55%), radial-gradient(circle at 80% 80%, rgba(225,29,72,0.38), transparent 55%), linear-gradient(135deg, #210B17, #1A1024)',
    iconKey: 'chest-japanese',
  },
  {
    id: 'malaysian-tropics',
    itemId: 'chatbg:malaysian-tropics',
    name: 'Огни Малакки',
    subtitle: 'Ночной силуэт Куала-Лумпура с золотыми звёздами',
    tokenPrice: 195,
    eurPrice: 8.99,
    previewGradient:
      'radial-gradient(circle at 20% 22%, rgba(29,78,216,0.46), transparent 55%), radial-gradient(circle at 80% 80%, rgba(250,204,21,0.36), transparent 55%), linear-gradient(135deg, #091330, #23180C)',
    iconKey: 'chest-malaysian',
  },
  {
    id: 'indonesian-archipelago',
    itemId: 'chatbg:indonesian-archipelago',
    name: 'Архипелаг Бали',
    subtitle: 'Тропический закат над океаном тысячи островов',
    tokenPrice: 200,
    eurPrice: 9.29,
    previewGradient:
      'radial-gradient(circle at 22% 20%, rgba(220,38,38,0.42), transparent 55%), radial-gradient(circle at 80% 80%, rgba(14,165,233,0.38), transparent 55%), linear-gradient(135deg, #260D12, #0A202E)',
    iconKey: 'chest-indonesian',
  },
  {
    id: 'panamanian-oceans',
    itemId: 'chatbg:panamanian-oceans',
    name: 'Два Океана Панамы',
    subtitle: 'Свечение Карибского моря и Тихого океана позади чата',
    tokenPrice: 200,
    eurPrice: 9.29,
    previewGradient:
      'radial-gradient(circle at 20% 20%, rgba(37,99,235,0.46), transparent 55%), radial-gradient(circle at 82% 80%, rgba(220,38,38,0.36), transparent 55%), linear-gradient(135deg, #091936, #240D15)',
    iconKey: 'chest-panamanian',
  },
  {
    id: 'new-year-night',
    itemId: 'chatbg:new-year-night',
    name: 'Зимний Сочельник',
    subtitle: 'Глубокая зимняя ночь, хвойный изумруд и тёплое золотое сияние',
    tokenPrice: 120,
    eurPrice: 5.99,
    previewGradient:
      'radial-gradient(circle at 20% 20%, rgba(16,185,129,0.45), transparent 55%), radial-gradient(circle at 80% 78%, rgba(245,158,11,0.38), transparent 55%), linear-gradient(135deg, #071224, #0B2624)',
    iconKey: 'frost',
  },
  {
    id: 'gemini-aurora',
    itemId: 'chatbg:gemini-aurora',
    name: 'Gemini Аврора',
    subtitle: 'Воздушные переливы синего, фиолетового и розового Material 3',
    tokenPrice: 135,
    eurPrice: 6.29,
    previewGradient:
      'radial-gradient(circle at 18% 20%, rgba(66,133,244,0.48), transparent 55%), radial-gradient(circle at 82% 28%, rgba(155,114,203,0.46), transparent 55%), linear-gradient(135deg, #10172A, #1B1834)',
    iconKey: 'sparkle',
  },
  {
    id: 'google-material-wave',
    itemId: 'chatbg:google-material-wave',
    name: 'Волна Material You',
    subtitle: 'Гармоничные пастельные полусферы Google Blue и Emerald',
    tokenPrice: 115,
    eurPrice: 5.49,
    previewGradient:
      'radial-gradient(circle at 20% 18%, rgba(26,115,232,0.46), transparent 55%), radial-gradient(circle at 84% 80%, rgba(52,168,83,0.42), transparent 55%), linear-gradient(135deg, #0C1628, #0D211D)',
    iconKey: 'layers',
  },
  {
    id: 'deep-nebula',
    itemId: 'chatbg:deep-nebula',
    name: 'Глубокая Туманность',
    subtitle: 'Космическое звёздное поле в ультрамарине и индиго',
    tokenPrice: 145,
    eurPrice: 6.79,
    previewGradient:
      'radial-gradient(circle at 24% 22%, rgba(99,102,241,0.5), transparent 56%), radial-gradient(circle at 80% 78%, rgba(168,85,247,0.46), transparent 56%), linear-gradient(135deg, #080B1C, #1C1338)',
    iconKey: 'cosmos',
  },
  {
    id: 'cyber-tokyo',
    itemId: 'chatbg:cyber-tokyo',
    name: 'Неон Токио',
    subtitle: 'Контрастная сетка мегаполиса будущего с фуксией и цианом',
    tokenPrice: 150,
    eurPrice: 6.99,
    previewGradient:
      'radial-gradient(circle at 22% 22%, rgba(236,72,153,0.48), transparent 55%), radial-gradient(circle at 80% 78%, rgba(34,211,238,0.46), transparent 55%), linear-gradient(135deg, #0B0F1F, #230F28)',
    iconKey: 'cyber',
  },
  {
    id: 'cosmic-prism',
    itemId: 'chatbg:cosmic-prism',
    name: 'Космическая Призма',
    subtitle: 'Мягкое рассеянное преломление света позади ленты сообщений',
    tokenPrice: 130,
    eurPrice: 5.99,
    previewGradient:
      'radial-gradient(circle at 25% 20%, rgba(14,165,233,0.46), transparent 55%), radial-gradient(circle at 78% 78%, rgba(217,70,239,0.42), transparent 55%), linear-gradient(135deg, #0A1526, #1F122B)',
    iconKey: 'gem',
  },
  {
    id: 'stellar-obsidian',
    itemId: 'chatbg:stellar-obsidian',
    name: 'Звёздный Обсидиан',
    subtitle: 'Минималистичный ночной графит с холодной лунной дымкой',
    tokenPrice: 110,
    eurPrice: 4.99,
    previewGradient:
      'radial-gradient(circle at 50% 18%, rgba(148,163,184,0.34), transparent 56%), radial-gradient(circle at 80% 82%, rgba(56,189,248,0.32), transparent 55%), linear-gradient(135deg, #0E1016, #181C26)',
    iconKey: 'shield',
  },
  {
    id: 'new-year-starlight-2027',
    itemId: 'chatbg:new-year-starlight-2027',
    name: 'Сияние Звезды 2027',
    subtitle: 'Праздничный небесно-голубой градиент с морозными огнями',
    tokenPrice: 120,
    eurPrice: 5.49,
    previewGradient:
      'radial-gradient(circle at 22% 20%, rgba(181,220,255,0.58), transparent 55%), radial-gradient(circle at 78% 76%, rgba(37,99,235,0.52), transparent 55%), linear-gradient(135deg, #081A38, #12366E)',
    iconKey: 'star',
  },
  {
    id: 'frost-aurora-2027',
    itemId: 'chatbg:frost-aurora-2027',
    name: 'Ледяное Сияние',
    subtitle: 'Хрустальный северный фон с мятной и голубой дымкой',
    tokenPrice: 135,
    eurPrice: 5.99,
    previewGradient:
      'radial-gradient(circle at 26% 18%, rgba(103,232,249,0.48), transparent 54%), radial-gradient(circle at 76% 80%, rgba(52,211,153,0.36), transparent 56%), linear-gradient(135deg, #061822, #0E3042)',
    iconKey: 'snowflake',
  },
  {
    id: 'champagne-confetti-2027',
    itemId: 'chatbg:champagne-confetti-2027',
    name: 'Золотое Конфетти 2027',
    subtitle: 'Тёплые новогодние огни на глубоком бархатном фоне',
    tokenPrice: 145,
    eurPrice: 6.49,
    previewGradient:
      'radial-gradient(circle at 25% 24%, rgba(251,191,36,0.45), transparent 52%), radial-gradient(circle at 78% 72%, rgba(244,63,94,0.38), transparent 56%), linear-gradient(135deg, #180C1E, #2E1328)',
    iconKey: 'gift',
  },
];

export interface StoreBubbleOfferMeta {
  styleId: BubbleStyleOption;
  itemId: string;
  name: string;
  subtitle: string;
  tokenPrice: number;
  eurPrice: number;
  swatchClass: string;
  iconKey: string;
}

export const STORE_BUBBLE_OFFERS: StoreBubbleOfferMeta[] = [
  {
    styleId: 'minimal',
    itemId: 'bubble:minimal',
    name: 'Минимализм',
    subtitle: 'Чистые контурные карточки без лишних теней',
    tokenPrice: 135,
    eurPrice: 6.49,
    swatchClass: 'border border-black/15 dark:border-white/20 bg-white dark:bg-[#1E202B] rounded-2xl',
    iconKey: 'style',
  },
  {
    styleId: 'glass',
    itemId: 'bubble:glass',
    name: 'Стекло (Liquid Glass)',
    subtitle: 'Полупрозрачные матовые пузыри с глубоким размытием',
    tokenPrice: 165,
    eurPrice: 7.49,
    swatchClass: 'border border-white/40 bg-sky-500/20 backdrop-blur-md rounded-3xl',
    iconKey: 'jar-plain',
  },
  {
    styleId: 'gradient',
    itemId: 'bubble:gradient',
    name: 'Градиенты',
    subtitle: 'Плавные многоцветные переливы в каждом сообщении',
    tokenPrice: 210,
    eurPrice: 9.49,
    swatchClass: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white rounded-3xl',
    iconKey: 'rainbow',
  },
  {
    styleId: 'neon',
    itemId: 'bubble:neon',
    name: 'Неон',
    subtitle: 'Яркий неоновый контур и деликатное свечение пузырей',
    tokenPrice: 245,
    eurPrice: 10.99,
    swatchClass: 'border-2 border-cyan-400 bg-slate-900 text-cyan-100 shadow-[0_0_14px_rgba(34,211,238,0.45)] rounded-2xl',
    iconKey: 'zap',
  },
  {
    styleId: 'cyberpunk',
    itemId: 'bubble:cyberpunk',
    name: 'Киберпанк',
    subtitle: 'Техно-скошенные углы и контрастная синтвейв-кайма',
    tokenPrice: 295,
    eurPrice: 12.99,
    swatchClass: 'border-2 border-fuchsia-500 bg-[#140B24] text-fuchsia-100 shadow-[0_0_14px_rgba(217,70,239,0.45)] rounded-lg',
    iconKey: 'cyber',
  },
];

export interface StoreOrnamentMeta {
  id: string;
  itemId: string;
  name: string;
  subtitle: string;
  tokenPrice: number;
  eurPrice: number;
  iconKey: string;
  pillGradient: string;
  isCrown?: boolean;
  exclusiveOnly?: boolean;
}

export const STORE_ORNAMENTS: StoreOrnamentMeta[] = [
  {
    id: 'crown',
    itemId: 'ornament:crown',
    name: 'Корона над аватаркой',
    subtitle: 'Фирменный золотой аксессуар поверх круглой аватарки',
    tokenPrice: 135,
    eurPrice: 5.99,
    iconKey: 'crown',
    pillGradient: 'linear-gradient(135deg, #F59E0B 0%, #FDE047 100%)',
    isCrown: true,
  },
  {
    id: 'neon-rim',
    itemId: 'ornament:neon-rim',
    name: 'Неоновый ободок Neo-Ring',
    subtitle: 'Светящийся электрический значок статуса в профиле',
    tokenPrice: 98,
    eurPrice: 4.49,
    iconKey: 'zap',
    pillGradient: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)',
  },
  {
    id: 'nitro-gem',
    itemId: 'ornament:nitro-gem',
    name: 'Значок Мецената ZIORDR',
    subtitle: 'Эксклюзивный кристальный бейдж коллекционера',
    tokenPrice: 145,
    eurPrice: 6.49,
    iconKey: 'gem',
    pillGradient: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
  },
  {
    id: 'cyber-wings',
    itemId: 'ornament:cyber-wings',
    name: 'Холо-Крылья ИИ',
    subtitle: 'Футуристичная эмблема элиты ORETM AI в профиле',
    tokenPrice: 195,
    eurPrice: 8.99,
    iconKey: 'wings',
    pillGradient: 'linear-gradient(135deg, #10B981 0%, #0EA5E9 100%)',
  },
  {
    id: 'cool-glasses',
    itemId: 'ornament:cool-glasses',
    name: 'Кибер-Очки',
    subtitle: 'Стильный аксессуар уверенности поверх профиля и чата',
    tokenPrice: 105,
    eurPrice: 4.79,
    iconKey: 'glasses',
    pillGradient: 'linear-gradient(135deg, #1E293B 0%, #0EA5E9 100%)',
  },
  {
    id: 'angel-halo',
    itemId: 'ornament:angel-halo',
    name: 'Нимб Ангела',
    subtitle: 'Сияющее золотое кольцо чистого Социального Кредита',
    tokenPrice: 140,
    eurPrice: 6.29,
    iconKey: 'halo',
    pillGradient: 'linear-gradient(135deg, #FDE047 0%, #38BDF8 100%)',
  },
  {
    id: 'cat-ears',
    itemId: 'ornament:cat-ears',
    name: 'Кошачьи Ушки',
    subtitle: 'Милый праздничный аксессуар на вашу аватарку',
    tokenPrice: 112,
    eurPrice: 4.99,
    iconKey: 'cat-ears',
    pillGradient: 'linear-gradient(135deg, #EC4899 0%, #F472B6 100%)',
  },
  {
    id: 'chinese-lantern',
    itemId: 'ornament:chinese-lantern',
    name: 'Красный Фонарик',
    subtitle: 'Талисман удачи и процветания из Китайского Сундука',
    tokenPrice: 125,
    eurPrice: 5.49,
    iconKey: 'fire',
    pillGradient: 'linear-gradient(135deg, #DC2626 0%, #F59E0B 100%)',
  },
  {
    id: 'jade-dragon',
    itemId: 'ornament:jade-dragon',
    name: 'Нефритовый Дракон',
    subtitle: 'Императорский знак чести и высокого Социального Кредита',
    tokenPrice: 145,
    eurPrice: 6.49,
    iconKey: 'dragon',
    pillGradient: 'linear-gradient(135deg, #059669 0%, #F59E0B 100%)',
  },
  {
    id: 'turkish-fez',
    itemId: 'ornament:turkish-fez',
    name: 'Турецкая Феска',
    subtitle: 'Стильный праздничный головной убор поверх аватарки',
    tokenPrice: 128,
    eurPrice: 5.79,
    iconKey: 'crescent',
    pillGradient: 'linear-gradient(135deg, #BE123C 0%, #E11D48 100%)',
  },
  {
    id: 'nazar-amulet',
    itemId: 'ornament:nazar-amulet',
    name: 'Амулет Назар',
    subtitle: 'Защитный кристалл синего глаза из Турецкого Сундука',
    tokenPrice: 135,
    eurPrice: 5.99,
    iconKey: 'gem',
    pillGradient: 'linear-gradient(135deg, #1D4ED8 0%, #38BDF8 100%)',
  },
  {
    id: 'golden-berkut',
    itemId: 'ornament:golden-berkut',
    name: 'Золотой Беркут',
    subtitle: 'Крылатый символ свободы из Казахского Сундука',
    tokenPrice: 148,
    eurPrice: 6.69,
    iconKey: 'wings',
    pillGradient: 'linear-gradient(135deg, #0EA5E9 0%, #FACC15 100%)',
  },
  {
    id: 'master-dombra',
    itemId: 'ornament:master-dombra',
    name: 'Домбра Мастера',
    subtitle: 'Музыкальное украшение кочевой легенды степи',
    tokenPrice: 130,
    eurPrice: 5.89,
    iconKey: 'star',
    pillGradient: 'linear-gradient(135deg, #0284C7 0%, #F59E0B 100%)',
  },
  {
    id: 'spanish-fan',
    itemId: 'ornament:spanish-fan',
    name: 'Испанский Веер',
    subtitle: 'Ажурный веер фиесты из Испанского Сундука',
    tokenPrice: 132,
    eurPrice: 5.99,
    iconKey: 'chest-spanish',
    pillGradient: 'linear-gradient(135deg, #DC2626 0%, #FACC15 100%)',
  },
  {
    id: 'flamenco-rose',
    itemId: 'ornament:flamenco-rose',
    name: 'Роза Фламенко',
    subtitle: 'Алый символ страстного танца Мадрида',
    tokenPrice: 138,
    eurPrice: 6.19,
    iconKey: 'fire',
    pillGradient: 'linear-gradient(135deg, #B91C1C 0%, #FB7185 100%)',
  },
  {
    id: 'venetian-mask',
    itemId: 'ornament:venetian-mask',
    name: 'Венецианская Маска',
    subtitle: 'Золотая маска карнавала из Итальянского Сундука',
    tokenPrice: 142,
    eurPrice: 6.39,
    iconKey: 'chest-italian',
    pillGradient: 'linear-gradient(135deg, #16A34A 0%, #FACC15 100%)',
  },
  {
    id: 'roman-laurel',
    itemId: 'ornament:roman-laurel',
    name: 'Римский Венок',
    subtitle: 'Золотой венок триумфа мастеров Италии',
    tokenPrice: 145,
    eurPrice: 6.49,
    iconKey: 'wings',
    pillGradient: 'linear-gradient(135deg, #15803D 0%, #F59E0B 100%)',
  },
  {
    id: 'hussar-wing',
    itemId: 'ornament:hussar-wing',
    name: 'Перо Гусара',
    subtitle: 'Бело-алое крыло чести из Польского Сундука',
    tokenPrice: 142,
    eurPrice: 6.39,
    iconKey: 'chest-polish',
    pillGradient: 'linear-gradient(135deg, #E11D48 0%, #F8FAFC 100%)',
  },
  {
    id: 'amber-crest',
    itemId: 'ornament:amber-crest',
    name: 'Балтийский Янтарь',
    subtitle: 'Сияющий солнечный самоцвет Польши',
    tokenPrice: 148,
    eurPrice: 6.59,
    iconKey: 'gem',
    pillGradient: 'linear-gradient(135deg, #D97706 0%, #FDE047 100%)',
  },
  {
    id: 'bauhaus-gear',
    itemId: 'ornament:bauhaus-gear',
    name: 'Механизм Баухауса',
    subtitle: 'Точный инженерный хронограф из Немецкого Сундука',
    tokenPrice: 152,
    eurPrice: 6.79,
    iconKey: 'chest-german',
    pillGradient: 'linear-gradient(135deg, #1E293B 0%, #F59E0B 100%)',
  },
  {
    id: 'alpine-edelweiss',
    itemId: 'ornament:alpine-edelweiss',
    name: 'Альпийский Эдельвейс',
    subtitle: 'Редкий горный цветок вершин Баварии',
    tokenPrice: 146,
    eurPrice: 6.49,
    iconKey: 'sparkle',
    pillGradient: 'linear-gradient(135deg, #0284C7 0%, #E2E8F0 100%)',
  },
  {
    id: 'olympus-wreath',
    itemId: 'ornament:olympus-wreath',
    name: 'Венок Олимпа',
    subtitle: 'Античный лавр победителей из Греческого Сундука',
    tokenPrice: 162,
    eurPrice: 7.29,
    iconKey: 'chest-greek',
    pillGradient: 'linear-gradient(135deg, #0284C7 0%, #FACC15 100%)',
  },
  {
    id: 'marble-amphora',
    itemId: 'ornament:marble-amphora',
    name: 'Амфора Афин',
    subtitle: 'Мраморная реликвия с золотым меандром Эллады',
    tokenPrice: 152,
    eurPrice: 6.89,
    iconKey: 'star',
    pillGradient: 'linear-gradient(135deg, #0369A1 0%, #BAE6FD 100%)',
  },
  {
    id: 'portuguese-compass',
    itemId: 'ornament:portuguese-compass',
    name: 'Компас Васко',
    subtitle: 'Золотой навигатор мореплавателей из Португальского Сундука',
    tokenPrice: 138,
    eurPrice: 6.19,
    iconKey: 'chest-portuguese',
    pillGradient: 'linear-gradient(135deg, #15803D 0%, #FACC15 100%)',
  },
  {
    id: 'azulejo-crest',
    itemId: 'ornament:azulejo-crest',
    name: 'Плитка Азулежу',
    subtitle: 'Сине-белый узор Лиссабона на вашей аватарке',
    tokenPrice: 136,
    eurPrice: 6.09,
    iconKey: 'gem',
    pillGradient: 'linear-gradient(135deg, #0284C7 0%, #E0F2FE 100%)',
  },
  {
    id: 'carpathian-shield',
    itemId: 'ornament:carpathian-shield',
    name: 'Щит Карпат',
    subtitle: 'Гербовый щит горных вершин из Румынского Сундука',
    tokenPrice: 140,
    eurPrice: 6.29,
    iconKey: 'chest-romanian',
    pillGradient: 'linear-gradient(135deg, #1D4ED8 0%, #FACC15 100%)',
  },
  {
    id: 'dracula-ruby',
    itemId: 'ornament:dracula-ruby',
    name: 'Рубин Трансильвании',
    subtitle: 'Таинственный рубиновый кристалл древнего замка Бран',
    tokenPrice: 148,
    eurPrice: 6.69,
    iconKey: 'ruby',
    pillGradient: 'linear-gradient(135deg, #9F1239 0%, #F43F5E 100%)',
  },
  {
    id: 'soyombo-sun',
    itemId: 'ornament:soyombo-sun',
    name: 'Пламя Соёмбо',
    subtitle: 'Золотой символ солнца и луны из Монгольского Сундука',
    tokenPrice: 146,
    eurPrice: 6.49,
    iconKey: 'chest-mongolian',
    pillGradient: 'linear-gradient(135deg, #B91C1C 0%, #FACC15 100%)',
  },
  {
    id: 'steppe-horsemen',
    itemId: 'ornament:steppe-horsemen',
    name: 'Степной Скакун',
    subtitle: 'Небесно-золотой знак скорости и свободы Монголии',
    tokenPrice: 142,
    eurPrice: 6.39,
    iconKey: 'wings',
    pillGradient: 'linear-gradient(135deg, #2563EB 0%, #FACC15 100%)',
  },
  {
    id: 'samarkand-dome',
    itemId: 'ornament:samarkand-dome',
    name: 'Лазурь Регистана',
    subtitle: 'Драгоценный купол Самарканда из Узбекского Сундука',
    tokenPrice: 148,
    eurPrice: 6.59,
    iconKey: 'chest-uzbek',
    pillGradient: 'linear-gradient(135deg, #0284C7 0%, #16A34A 100%)',
  },
  {
    id: 'golden-piala',
    itemId: 'ornament:golden-piala',
    name: 'Пиала Самарканда',
    subtitle: 'Изящный восточный талисман гостеприимства',
    tokenPrice: 140,
    eurPrice: 6.29,
    iconKey: 'star',
    pillGradient: 'linear-gradient(135deg, #16A34A 0%, #FACC15 100%)',
  },
  {
    id: 'sakura-branch',
    itemId: 'ornament:sakura-branch',
    name: 'Ветвь Сакуры',
    subtitle: 'Цветущая нежная веточка сакуры из Японского Сундука',
    tokenPrice: 165,
    eurPrice: 7.49,
    iconKey: 'chest-japanese',
    pillGradient: 'linear-gradient(135deg, #F472B6 0%, #E11D48 100%)',
  },
  {
    id: 'origami-crane',
    itemId: 'ornament:origami-crane',
    name: 'Журавлик Оригами',
    subtitle: 'Бумажный символ удачи и долголетия из Киото',
    tokenPrice: 155,
    eurPrice: 6.99,
    iconKey: 'sparkle',
    pillGradient: 'linear-gradient(135deg, #F8FAFC 0%, #FB7185 100%)',
  },
  {
    id: 'hibiscus-bloom',
    itemId: 'ornament:hibiscus-bloom',
    name: 'Бунга Райя',
    subtitle: 'Тропический алый гибискус из Малайского Сундука',
    tokenPrice: 150,
    eurPrice: 6.79,
    iconKey: 'chest-malaysian',
    pillGradient: 'linear-gradient(135deg, #DC2626 0%, #FACC15 100%)',
  },
  {
    id: 'bintang-emblem',
    itemId: 'ornament:bintang-emblem',
    name: '14-Лучевая Звезда',
    subtitle: 'Сияющая золотая звезда королевства Малайзия',
    tokenPrice: 152,
    eurPrice: 6.89,
    iconKey: 'star',
    pillGradient: 'linear-gradient(135deg, #1D4ED8 0%, #FACC15 100%)',
  },
  {
    id: 'garuda-crest',
    itemId: 'ornament:garuda-crest',
    name: 'Золотая Гаруда',
    subtitle: 'Крылатый герб архипелага из Индонезийского Сундука',
    tokenPrice: 156,
    eurPrice: 6.99,
    iconKey: 'chest-indonesian',
    pillGradient: 'linear-gradient(135deg, #DC2626 0%, #F59E0B 100%)',
  },
  {
    id: 'bali-lotus',
    itemId: 'ornament:bali-lotus',
    name: 'Храмовый Батик',
    subtitle: 'Сакральный орнамент островов Бали и Ява',
    tokenPrice: 148,
    eurPrice: 6.59,
    iconKey: 'sparkle',
    pillGradient: 'linear-gradient(135deg, #B91C1C 0%, #FDE047 100%)',
  },
  {
    id: 'panama-stars',
    itemId: 'ornament:panama-stars',
    name: 'Звёзды Перешейка',
    subtitle: 'Синяя и алая звёзды из Панамского Сундука',
    tokenPrice: 154,
    eurPrice: 6.89,
    iconKey: 'chest-panamanian',
    pillGradient: 'linear-gradient(135deg, #2563EB 0%, #DC2626 100%)',
  },
  {
    id: 'canal-compass',
    itemId: 'ornament:canal-compass',
    name: 'Шлюз Океанов',
    subtitle: 'Морской хронометр между двумя великими океанами',
    tokenPrice: 150,
    eurPrice: 6.79,
    iconKey: 'zap',
    pillGradient: 'linear-gradient(135deg, #0284C7 0%, #F8FAFC 100%)',
  },
  {
    id: 'titanium-visor',
    itemId: 'ornament:titanium-visor',
    name: 'Титановый Визор',
    subtitle: 'Футуристичный неоновый визор поверх аватарки',
    tokenPrice: 175,
    eurPrice: 7.79,
    iconKey: 'jar-titanium',
    pillGradient: 'linear-gradient(135deg, #4338CA 0%, #22D3EE 100%)',
  },
  {
    id: 'cyber-headset',
    itemId: 'ornament:cyber-headset',
    name: 'Студийные Наушники ИИ',
    subtitle: 'Минималистичная гарнитура музыкальной студии ORETM',
    tokenPrice: 138,
    eurPrice: 6.19,
    iconKey: 'music',
    pillGradient: 'linear-gradient(135deg, #0F172A 0%, #10B981 100%)',
  },
  {
    id: 'lotus-crown',
    itemId: 'ornament:lotus-crown',
    name: 'Диадема Лотоса',
    subtitle: 'Нежный кристальный лотос гармонии над аватаркой',
    tokenPrice: 168,
    eurPrice: 7.49,
    iconKey: 'sparkle',
    pillGradient: 'linear-gradient(135deg, #EC4899 0%, #A855F7 100%)',
  },
  {
    id: 'liquid-prism',
    itemId: 'ornament:liquid-prism',
    name: 'Призма Жидкого Стекла',
    subtitle: 'Кристальный переливающийся бейдж оболочки iOS 26 / HyperOS 4',
    tokenPrice: 145,
    eurPrice: 6.49,
    iconKey: 'liquid-glass',
    pillGradient: 'linear-gradient(135deg, #38BDF8 0%, #818CF8 55%, #EC4899 100%)',
  },
  {
    id: 'pixel-8bit-crown',
    itemId: 'ornament:pixel-8bit-crown',
    name: '8-Bit Корона Фрайберга',
    subtitle: 'Секретный пиксельный аксессуар за победу над боссом ОРЕТМ в RPG',
    tokenPrice: 999,
    eurPrice: 99.99,
    iconKey: 'game',
    pillGradient: 'linear-gradient(135deg, #22C55E 0%, #FACC15 100%)',
    exclusiveOnly: true,
  },
  {
    id: 'gemini-prism-pin',
    itemId: 'ornament:gemini-prism-pin',
    name: 'Значок Gemini Spark',
    subtitle: 'Сияющая четырёхлучевая звезда Google Gemini у вашего аватара',
    tokenPrice: 125,
    eurPrice: 5.49,
    iconKey: 'sparkle',
    pillGradient: 'linear-gradient(135deg, #1A73E8 0%, #9B72CB 60%, #D96570 100%)',
  },
  {
    id: 'pixel-aviators',
    itemId: 'ornament:pixel-aviators',
    name: 'Неоновые Авиаторы',
    subtitle: 'Стильные зеркальные кибер-очки с лазурным бликом',
    tokenPrice: 110,
    eurPrice: 4.99,
    iconKey: 'glasses',
    pillGradient: 'linear-gradient(135deg, #0F172A 0%, #06B6D4 100%)',
  },
  {
    id: 'studio-pro-phones',
    itemId: 'ornament:studio-pro-phones',
    name: 'Наушники Music Studio',
    subtitle: 'Профессиональный золотой аудио-бейдж для ценителей звука',
    tokenPrice: 120,
    eurPrice: 5.29,
    iconKey: 'music',
    pillGradient: 'linear-gradient(135deg, #1E1B4B 0%, #F59E0B 100%)',
  },
  {
    id: 'royal-sapphire-crown',
    itemId: 'ornament:royal-sapphire-crown',
    name: 'Сапфировая Диадема',
    subtitle: 'Благородная королевская тиара с глубоким синим самоцветом',
    tokenPrice: 175,
    eurPrice: 7.79,
    iconKey: 'crown',
    pillGradient: 'linear-gradient(135deg, #1D4ED8 0%, #38BDF8 55%, #FACC15 100%)',
  },
  {
    id: 'neon-glitch-halo',
    itemId: 'ornament:neon-glitch-halo',
    name: 'Голографический Нимб',
    subtitle: 'Кибер-нимб с эффектом цифрового сияния над аватаром',
    tokenPrice: 155,
    eurPrice: 6.99,
    iconKey: 'halo',
    pillGradient: 'linear-gradient(135deg, #22D3EE 0%, #EC4899 100%)',
  },
  {
    id: 'cosmos-orbit-ring',
    itemId: 'ornament:cosmos-orbit-ring',
    name: 'Планетарный Спутник',
    subtitle: 'Орбитальная планета с кольцом на углу вашего профиля',
    tokenPrice: 140,
    eurPrice: 6.29,
    iconKey: 'cosmos',
    pillGradient: 'linear-gradient(135deg, #312E81 0%, #A855F7 100%)',
  },
  {
    id: 'earth-explorer-pin',
    itemId: 'ornament:earth-explorer-pin',
    name: 'Значок Путешественника',
    subtitle: 'Глобус первооткрывателя для победителей Викторины по Географии',
    tokenPrice: 95,
    eurPrice: 4.29,
    iconKey: 'globe',
    pillGradient: 'linear-gradient(135deg, #0284C7 0%, #10B981 100%)',
  },
  {
    id: 'diamond-star-crest',
    itemId: 'ornament:diamond-star-crest',
    name: 'Бриллиантовый Герб',
    subtitle: 'Кристальный алмаз высшей чистоты для коллекционеров ZIORDR',
    tokenPrice: 185,
    eurPrice: 8.29,
    iconKey: 'gem',
    pillGradient: 'linear-gradient(135deg, #0EA5E9 0%, #BAE6FD 50%, #6366F1 100%)',
  },
  {
    id: 'cyber-visor-pro',
    itemId: 'ornament:cyber-visor-pro',
    name: 'Неоновый Визор Pro',
    subtitle: 'Световой AR-визор прямо поверх линии глаз вашей аватарки',
    tokenPrice: 115,
    eurPrice: 5.19,
    iconKey: 'cyber',
    pillGradient: 'linear-gradient(135deg, #06B6D4 0%, #8B5CF6 100%)',
  },
  {
    id: 'gemini-crown-orb',
    itemId: 'ornament:gemini-crown-orb',
    name: 'Корона Gemini Spark',
    subtitle: 'Эксклюзивная сияющая диадема с 4-лучевой звездой над аватаром',
    tokenPrice: 225,
    eurPrice: 9.99,
    iconKey: 'sparkle',
    pillGradient: 'linear-gradient(135deg, #4285F4 0%, #9B72CB 50%, #FACC15 100%)',
  },
  {
    id: 'golden-aura-ring',
    itemId: 'ornament:golden-aura-ring',
    name: 'Золотая Аура',
    subtitle: 'Мягкое солнечное сияние престижа вокруг портрета профиля',
    tokenPrice: 170,
    eurPrice: 7.49,
    iconKey: 'crown',
    pillGradient: 'linear-gradient(135deg, #F59E0B 0%, #FDE047 100%)',
  },
  {
    id: 'pixel-shades-retro',
    itemId: 'ornament:pixel-shades-retro',
    name: 'Пиксельные Очки 8-Bit',
    subtitle: 'Культовые квадратные очки с бликом из Freiberg Quest',
    tokenPrice: 65,
    eurPrice: 2.99,
    iconKey: 'glasses',
    pillGradient: 'linear-gradient(135deg, #0F172A 0%, #38BDF8 100%)',
  },
  {
    id: 'emerald-clover-pin',
    itemId: 'ornament:emerald-clover-pin',
    name: 'Клевер Удачи €',
    subtitle: 'Аккуратный изумрудный значок везения для новых профилей',
    tokenPrice: 55,
    eurPrice: 2.49,
    iconKey: 'star',
    pillGradient: 'linear-gradient(135deg, #10B981 0%, #34D399 100%)',
  },
  {
    id: 'neon-cat-headphones',
    itemId: 'ornament:neon-cat-headphones',
    name: 'Кибер-Ушки с Наушниками',
    subtitle: 'Светящиеся неоновые наушники с кошачьими ушками',
    tokenPrice: 155,
    eurPrice: 6.99,
    iconKey: 'music',
    pillGradient: 'linear-gradient(135deg, #EC4899 0%, #22D3EE 100%)',
  },
  {
    id: 'hologram-halo-pro',
    itemId: 'ornament:hologram-halo-pro',
    name: 'Призматический Нимб',
    subtitle: 'Двойной голографический обруч чистого интеллекта над головой',
    tokenPrice: 180,
    eurPrice: 7.99,
    iconKey: 'halo',
    pillGradient: 'linear-gradient(135deg, #38BDF8 0%, #A855F7 50%, #FACC15 100%)',
  },
  {
    id: 'toxic-flame-crest',
    itemId: 'ornament:toxic-flame-crest',
    name: 'Знак Пламенного Критика',
    subtitle: 'Алый огненный герб для тех, кто любит острую аналитику',
    tokenPrice: 140,
    eurPrice: 6.29,
    iconKey: 'fire',
    pillGradient: 'linear-gradient(135deg, #EF4444 0%, #F97316 100%)',
  },
  {
    id: 'ny-star-2027-badge',
    itemId: 'ornament:ny-star-2027-badge',
    name: 'Звезда ORETM 2027',
    subtitle: 'Праздничный значок новой 8-лучевой синей звезды на профиле',
    tokenPrice: 95,
    eurPrice: 4.29,
    iconKey: 'star',
    pillGradient: 'linear-gradient(135deg, #3BA4FF 0%, #0744C8 100%)',
  },
  {
    id: 'frost-crown-2027',
    itemId: 'ornament:frost-crown-2027',
    name: 'Ледяная Корона 2027',
    subtitle: 'Сверкающий новогодний венец из морозного хрусталя',
    tokenPrice: 165,
    eurPrice: 7.29,
    iconKey: 'snowflake',
    pillGradient: 'linear-gradient(135deg, #67E8F9 0%, #2563EB 100%)',
  },
  {
    id: 'ziordr-holiday-spark',
    itemId: 'ornament:ziordr-holiday-spark',
    name: 'Искра ZIORDR Studio',
    subtitle: 'Золотой праздничный талисман новогоднего обновления',
    tokenPrice: 125,
    eurPrice: 5.49,
    iconKey: 'zap',
    pillGradient: 'linear-gradient(135deg, #FDE047 0%, #F59E0B 100%)',
  },
];

export function getStoreOrnamentMeta(
  id?: string | null
): StoreOrnamentMeta | null {
  if (!id) return null;
  return STORE_ORNAMENTS.find((o) => o.id === id) ?? null;
}

export interface StoreFrameOfferMeta {
  frameId: AvatarFrameId;
  itemId: string;
  tokenPrice: number;
  eurPrice: number;
}

export const STORE_FRAME_PRICES: StoreFrameOfferMeta[] = [
  { frameId: 'winter-frost', itemId: 'frame:winter-frost', tokenPrice: 75, eurPrice: 3.49 },
  { frameId: 'anthropic-ember', itemId: 'frame:anthropic-ember', tokenPrice: 105, eurPrice: 4.99 },
  { frameId: 'emerald-dragon', itemId: 'frame:emerald-dragon', tokenPrice: 120, eurPrice: 5.49 },
  { frameId: 'republic-crescent', itemId: 'frame:republic-crescent', tokenPrice: 135, eurPrice: 5.99 },
  { frameId: 'ziordr-gold', itemId: 'frame:ziordr-gold', tokenPrice: 210, eurPrice: 9.49 },
  { frameId: 'cosmic-aurora', itemId: 'frame:cosmic-aurora', tokenPrice: 245, eurPrice: 10.99 },
  { frameId: 'cyber-prism', itemId: 'frame:cyber-prism', tokenPrice: 88, eurPrice: 3.99 },
  { frameId: 'snowflake-crystal', itemId: 'frame:snowflake-crystal', tokenPrice: 130, eurPrice: 5.99 },
  { frameId: 'blood-ruby', itemId: 'frame:blood-ruby', tokenPrice: 155, eurPrice: 6.99 },
  { frameId: 'rainbow-spectrum', itemId: 'frame:rainbow-spectrum', tokenPrice: 260, eurPrice: 11.99 },
  { frameId: 'chinese-crimson', itemId: 'frame:chinese-crimson', tokenPrice: 145, eurPrice: 6.49 },
  { frameId: 'turkish-star', itemId: 'frame:turkish-star', tokenPrice: 145, eurPrice: 6.49 },
  { frameId: 'kazakh-steppe', itemId: 'frame:kazakh-steppe', tokenPrice: 152, eurPrice: 6.79 },
  { frameId: 'spanish-fiesta', itemId: 'frame:spanish-fiesta', tokenPrice: 155, eurPrice: 6.99 },
  { frameId: 'italian-renaissance', itemId: 'frame:italian-renaissance', tokenPrice: 158, eurPrice: 7.19 },
  { frameId: 'polish-eagle', itemId: 'frame:polish-eagle', tokenPrice: 158, eurPrice: 7.19 },
  { frameId: 'german-bauhaus', itemId: 'frame:german-bauhaus', tokenPrice: 168, eurPrice: 7.49 },
  { frameId: 'greek-olympus', itemId: 'frame:greek-olympus', tokenPrice: 185, eurPrice: 8.29 },
  { frameId: 'portuguese-navigator', itemId: 'frame:portuguese-navigator', tokenPrice: 152, eurPrice: 6.79 },
  { frameId: 'romanian-carpathian', itemId: 'frame:romanian-carpathian', tokenPrice: 155, eurPrice: 6.99 },
  { frameId: 'mongolian-soyombo', itemId: 'frame:mongolian-soyombo', tokenPrice: 160, eurPrice: 7.29 },
  { frameId: 'uzbek-samarkand', itemId: 'frame:uzbek-samarkand', tokenPrice: 162, eurPrice: 7.39 },
  { frameId: 'japanese-sakura', itemId: 'frame:japanese-sakura', tokenPrice: 190, eurPrice: 8.49 },
  { frameId: 'malaysian-bintang', itemId: 'frame:malaysian-bintang', tokenPrice: 165, eurPrice: 7.49 },
  { frameId: 'indonesian-garuda', itemId: 'frame:indonesian-garuda', tokenPrice: 168, eurPrice: 7.59 },
  { frameId: 'panamanian-canal', itemId: 'frame:panamanian-canal', tokenPrice: 170, eurPrice: 7.69 },
  { frameId: 'titanium-core', itemId: 'frame:titanium-core', tokenPrice: 270, eurPrice: 11.99 },
  { frameId: 'eclipse-prism', itemId: 'frame:eclipse-prism', tokenPrice: 175, eurPrice: 7.99 },
  { frameId: 'zenith-emerald', itemId: 'frame:zenith-emerald', tokenPrice: 165, eurPrice: 7.49 },
  { frameId: 'velvet-aurora', itemId: 'frame:velvet-aurora', tokenPrice: 220, eurPrice: 9.99 },
  { frameId: 'new-year-wreath', itemId: 'frame:new-year-wreath', tokenPrice: 165, eurPrice: 7.49 },
  { frameId: 'gemini-spark', itemId: 'frame:gemini-spark', tokenPrice: 185, eurPrice: 8.29 },
  { frameId: 'quantum-neon', itemId: 'frame:quantum-neon', tokenPrice: 155, eurPrice: 6.99 },
  { frameId: 'deep-space-halo', itemId: 'frame:deep-space-halo', tokenPrice: 175, eurPrice: 7.79 },
  { frameId: 'solar-eclipse-gold', itemId: 'frame:solar-eclipse-gold', tokenPrice: 190, eurPrice: 8.49 },
  { frameId: 'synthwave-grid', itemId: 'frame:synthwave-grid', tokenPrice: 150, eurPrice: 6.79 },
  { frameId: 'diamond-prism', itemId: 'frame:diamond-prism', tokenPrice: 195, eurPrice: 8.79 },
  { frameId: 'gemini-nova', itemId: 'frame:gemini-nova', tokenPrice: 215, eurPrice: 9.49 },
  { frameId: 'cyber-aurora-frame', itemId: 'frame:cyber-aurora-frame', tokenPrice: 145, eurPrice: 6.49 },
  { frameId: 'golden-halo-frame', itemId: 'frame:golden-halo-frame', tokenPrice: 230, eurPrice: 9.99 },
  { frameId: 'pixel-prism-frame', itemId: 'frame:pixel-prism-frame', tokenPrice: 95, eurPrice: 4.29 },
  { frameId: 'toxic-neon-frame', itemId: 'frame:toxic-neon-frame', tokenPrice: 160, eurPrice: 7.19 },
  { frameId: 'starlight-2027-frame', itemId: 'frame:starlight-2027-frame', tokenPrice: 140, eurPrice: 6.29 },
  { frameId: 'frost-crystal-frame', itemId: 'frame:frost-crystal-frame', tokenPrice: 125, eurPrice: 5.49 },
  { frameId: 'champagne-aura-frame', itemId: 'frame:champagne-aura-frame', tokenPrice: 185, eurPrice: 8.29 },
  { frameId: 'ruby-garland-frame', itemId: 'frame:ruby-garland-frame', tokenPrice: 150, eurPrice: 6.79 },
];

export interface StoreTitleOfferMeta {
  id: string;
  itemId: string;
  titleValue: string;
  subtitle: string;
  iconKey: string;
  tokenPrice: number;
  eurPrice: number;
}

export const STORE_TITLES: StoreTitleOfferMeta[] = [
  {
    id: 'prompt-architect',
    itemId: 'title:prompt-architect',
    titleValue: 'Архитектор Промптов',
    subtitle: 'Для мастеров точных и сильных запросов',
    iconKey: 'zap',
    tokenPrice: 78,
    eurPrice: 3.49,
  },
  {
    id: 'neon-wanderer',
    itemId: 'title:neon-wanderer',
    titleValue: 'Неоновый Странник',
    subtitle: 'Ночной исследователь нейросетей ORETM',
    iconKey: 'cosmos',
    tokenPrice: 95,
    eurPrice: 4.29,
  },
  {
    id: 'cyber-legend',
    itemId: 'title:cyber-legend',
    titleValue: 'Кибер-Легенда ZIORDR',
    subtitle: 'Статус элиты экосистемы ZIORDR Studio',
    iconKey: 'cyber',
    tokenPrice: 148,
    eurPrice: 6.49,
  },
  {
    id: 'style-collector',
    itemId: 'title:style-collector',
    titleValue: 'Коллекционер Стиля',
    subtitle: 'Обладатель уникальной коллекции кастомизации',
    iconKey: 'style',
    tokenPrice: 185,
    eurPrice: 8.49,
  },
  {
    id: 'december-legend',
    itemId: 'title:december-legend',
    titleValue: 'Легенда Декабря',
    subtitle: 'Праздничный зимний титул 2026 года',
    iconKey: 'advent',
    tokenPrice: 112,
    eurPrice: 4.99,
  },
  {
    id: 'neural-master',
    itemId: 'title:neural-master',
    titleValue: 'Мастер Нейросетей',
    subtitle: 'Знаток моделей, плагинов и промпт-инжиниринга',
    iconKey: 'brain',
    tokenPrice: 132,
    eurPrice: 5.99,
  },
  {
    id: 'night-lord',
    itemId: 'title:night-lord',
    titleValue: 'Повелитель Ночи',
    subtitle: 'Тёмный стиль, концентрация и идеальный фокус',
    iconKey: 'crescent',
    tokenPrice: 162,
    eurPrice: 7.29,
  },
  {
    id: 'cyber-genius',
    itemId: 'title:cyber-genius',
    titleValue: 'Кибер-Гений 2026',
    subtitle: 'Высший знак инноваций и креатива ORETM AI',
    iconKey: 'trophy',
    tokenPrice: 205,
    eurPrice: 9.49,
  },
  {
    id: 'titanium-breaker',
    itemId: 'title:titanium-breaker',
    titleValue: 'Сокрушитель Титана',
    subtitle: 'Покоритель Титановой Банки и редких осколков',
    iconKey: 'jar-titanium',
    tokenPrice: 175,
    eurPrice: 7.99,
  },
  {
    id: 'oretmik-tycoon',
    itemId: 'title:oretmik-tycoon',
    titleValue: 'Магнат Оретмиков',
    subtitle: 'Создатель фото, музыки и видео-шедевров ИИ',
    iconKey: 'oretmik',
    tokenPrice: 155,
    eurPrice: 6.99,
  },
  {
    id: 'polyglot-master',
    itemId: 'title:polyglot-master',
    titleValue: 'Полиглот ZIORDR',
    subtitle: 'Мастер 7 языков мира и культурных диалогов',
    iconKey: 'globe',
    tokenPrice: 122,
    eurPrice: 5.49,
  },
  {
    id: 'pt-navigator',
    itemId: 'title:pt-navigator',
    titleValue: 'Navegador de Lisboa',
    subtitle: 'Коллекционный португальский титул мореплавателей',
    iconKey: 'chest-portuguese',
    tokenPrice: 128,
    eurPrice: 5.79,
  },
  {
    id: 'ro-carpathian',
    itemId: 'title:ro-carpathian',
    titleValue: 'Regele Carpaților',
    subtitle: 'Коллекционный румынский титул вершин Карпат',
    iconKey: 'chest-romanian',
    tokenPrice: 128,
    eurPrice: 5.79,
  },
  {
    id: 'mn-sky',
    itemId: 'title:mn-sky',
    titleValue: 'Мөнх Тэнгэр',
    subtitle: 'Коллекционный монгольский титул Вечного Неба',
    iconKey: 'chest-mongolian',
    tokenPrice: 132,
    eurPrice: 5.99,
  },
  {
    id: 'uz-samarkand',
    itemId: 'title:uz-samarkand',
    titleValue: 'Samarqand Yulduzi',
    subtitle: 'Коллекционный узбекский титул звезды Самарканда',
    iconKey: 'chest-uzbek',
    tokenPrice: 132,
    eurPrice: 5.99,
  },
  {
    id: 'jp-sakura',
    itemId: 'title:jp-sakura',
    titleValue: '桜の伝説',
    subtitle: 'Легендарный японский титул Киото',
    iconKey: 'chest-japanese',
    tokenPrice: 158,
    eurPrice: 6.99,
  },
  {
    id: 'my-bintang',
    itemId: 'title:my-bintang',
    titleValue: 'Bintang Melaka',
    subtitle: 'Коллекционный малайский титул звезды Малакки',
    iconKey: 'chest-malaysian',
    tokenPrice: 136,
    eurPrice: 6.19,
  },
  {
    id: 'id-garuda',
    itemId: 'title:id-garuda',
    titleValue: 'Sayap Garuda',
    subtitle: 'Коллекционный индонезийский титул крыльев Гаруды',
    iconKey: 'chest-indonesian',
    tokenPrice: 138,
    eurPrice: 6.29,
  },
  {
    id: 'pa-panama',
    itemId: 'title:pa-panama',
    titleValue: 'Estrella de Panamá',
    subtitle: 'Коллекционный панамский титул двух океанов',
    iconKey: 'chest-panamanian',
    tokenPrice: 138,
    eurPrice: 6.29,
  },
  {
    id: 'liquid-architect',
    itemId: 'title:liquid-architect',
    titleValue: 'Мастер Жидкого Стекла',
    subtitle: 'Ценитель прозрачности и эффектов iOS 26 / HyperOS 4',
    iconKey: 'liquid-glass',
    tokenPrice: 125,
    eurPrice: 5.59,
  },
  {
    id: 'freiberg-snow-walker',
    itemId: 'title:freiberg-snow-walker',
    titleValue: 'Снежный Фрайберг',
    subtitle: 'Атмосфера зимнего Обермаркта и огней ярмарки',
    iconKey: 'frost',
    tokenPrice: 118,
    eurPrice: 5.29,
  },
  {
    id: 'gemini-architect',
    itemId: 'title:gemini-architect',
    titleValue: 'Архитектор Gemini',
    subtitle: 'Элитный статус эпохи Material 3 Expressive',
    iconKey: 'sparkle',
    tokenPrice: 145,
    eurPrice: 6.49,
  },
  {
    id: 'starlight-explorer',
    itemId: 'title:starlight-explorer',
    titleValue: 'Звёздный Навигатор',
    subtitle: 'Первооткрыватель галактик и далёких маршрутов',
    iconKey: 'cosmos',
    tokenPrice: 135,
    eurPrice: 5.99,
  },
  {
    id: 'quantum-coder',
    itemId: 'title:quantum-coder',
    titleValue: 'Квантовый Инженер',
    subtitle: 'Мастер чистой архитектуры и быстрых алгоритмов',
    iconKey: 'cpu',
    tokenPrice: 140,
    eurPrice: 6.29,
  },
  {
    id: 'neon-samurai',
    itemId: 'title:neon-samurai',
    titleValue: 'Неоновый Самурай',
    subtitle: 'Хладнокровный воин ночного кибер-Токио',
    iconKey: 'cyber',
    tokenPrice: 150,
    eurPrice: 6.79,
  },
  {
    id: 'geo-grandmaster',
    itemId: 'title:geo-grandmaster',
    titleValue: 'Гроссмейстер Карты',
    subtitle: 'Знаток стран, столиц и редких фактов планеты',
    iconKey: 'globe',
    tokenPrice: 125,
    eurPrice: 5.49,
  },
  {
    id: 'voice-maestro',
    itemId: 'title:voice-maestro',
    titleValue: 'Мастер ORETM Live',
    subtitle: 'Для тех, кто общается с ИИ голосом в реальном времени',
    iconKey: 'mic',
    tokenPrice: 130,
    eurPrice: 5.79,
  },
  {
    id: 'artifact-master',
    itemId: 'title:artifact-master',
    titleValue: 'Властелин Артефактов',
    subtitle: 'Создатель живых веб-приложений и виджетов прямо в чате',
    iconKey: 'zap',
    tokenPrice: 165,
    eurPrice: 7.49,
  },
  {
    id: 'freiberg-shadow',
    itemId: 'title:freiberg-shadow',
    titleValue: 'Тень Фрайберга',
    subtitle: 'Секретный титул ночных исследователей Freiberg Quest',
    iconKey: 'cyber',
    tokenPrice: 195,
    eurPrice: 8.79,
  },
  {
    id: 'deep-think-sage',
    itemId: 'title:deep-think-sage',
    titleValue: 'Магистр Глубокого Анализа',
    subtitle: 'Мастер сложных сравнений, таблиц и глубокого разбора тем',
    iconKey: 'brain',
    tokenPrice: 150,
    eurPrice: 6.79,
  },
  {
    id: 'euro-tycoon',
    itemId: 'title:euro-tycoon',
    titleValue: 'Пиксельный Магнат €',
    subtitle: 'Успешный предприниматель Фрайберга и Kebab Haus',
    iconKey: 'trophy',
    tokenPrice: 210,
    eurPrice: 9.49,
  },
  {
    id: 'new-year-2027-star',
    itemId: 'title:new-year-2027-star',
    titleValue: 'Звезда 2027',
    subtitle: 'Официальный титул новогоднего обновления ORETM AI',
    iconKey: 'star',
    tokenPrice: 115,
    eurPrice: 4.99,
  },
  {
    id: 'frost-legend-2027',
    itemId: 'title:frost-legend-2027',
    titleValue: 'Легенда Зимы 2027',
    subtitle: 'Для коллекционеров морозных рамок и фонов',
    iconKey: 'snowflake',
    tokenPrice: 145,
    eurPrice: 6.49,
  },
  {
    id: 'ziordr-winter-vip',
    itemId: 'title:ziordr-winter-vip',
    titleValue: 'Новогодний VIP ZIORDR',
    subtitle: 'Элитный праздничный знак сообщества ORETM AI',
    iconKey: 'crown',
    tokenPrice: 175,
    eurPrice: 7.79,
  },
];

export interface NicknameColorMeta {
  id: string;
  itemId: string;
  name: string;
  kind: 'solid' | 'gradient';
  tokenPrice: number;
  eurPrice: number;
  swatchBackground: string;
  solidColorHex?: string;
  gradientClass?: string;
  iconKey: string;
}

export const STORE_NICKNAME_COLORS: NicknameColorMeta[] = [
  {
    id: 'default',
    itemId: 'nick:default',
    name: 'Стандартный',
    kind: 'solid',
    tokenPrice: 0,
    eurPrice: 0,
    swatchBackground: '#64748B',
    iconKey: 'tag',
  },
  {
    id: 'solid-blue',
    itemId: 'nick:solid-blue',
    name: 'Синий',
    kind: 'solid',
    tokenPrice: 0,
    eurPrice: 0,
    swatchBackground: '#2563EB',
    solidColorHex: '#2563EB',
    iconKey: 'tag',
  },
  {
    id: 'solid-red',
    itemId: 'nick:solid-red',
    name: 'Красный',
    kind: 'solid',
    tokenPrice: 0,
    eurPrice: 0,
    swatchBackground: '#E11D48',
    solidColorHex: '#E11D48',
    iconKey: 'tag',
  },
  {
    id: 'solid-green',
    itemId: 'nick:solid-green',
    name: 'Зелёный',
    kind: 'solid',
    tokenPrice: 0,
    eurPrice: 0,
    swatchBackground: '#10B981',
    solidColorHex: '#10B981',
    iconKey: 'tag',
  },
  {
    id: 'solid-purple',
    itemId: 'nick:solid-purple',
    name: 'Фиолетовый',
    kind: 'solid',
    tokenPrice: 0,
    eurPrice: 0,
    swatchBackground: '#8B5CF6',
    solidColorHex: '#8B5CF6',
    iconKey: 'tag',
  },
  {
    id: 'solid-orange',
    itemId: 'nick:solid-orange',
    name: 'Оранжевый',
    kind: 'solid',
    tokenPrice: 0,
    eurPrice: 0,
    swatchBackground: '#F97316',
    solidColorHex: '#F97316',
    iconKey: 'tag',
  },
  {
    id: 'solid-teal',
    itemId: 'nick:solid-teal',
    name: 'Бирюзовый',
    kind: 'solid',
    tokenPrice: 0,
    eurPrice: 0,
    swatchBackground: '#06B6D4',
    solidColorHex: '#06B6D4',
    iconKey: 'tag',
  },
  {
    id: 'solid-pink',
    itemId: 'nick:solid-pink',
    name: 'Розовый',
    kind: 'solid',
    tokenPrice: 0,
    eurPrice: 0,
    swatchBackground: '#EC4899',
    solidColorHex: '#EC4899',
    iconKey: 'tag',
  },
  {
    id: 'nick-gold',
    itemId: 'nick:nick-gold',
    name: 'Золотой',
    kind: 'gradient',
    tokenPrice: 82,
    eurPrice: 3.69,
    swatchBackground: 'linear-gradient(90deg, #F59E0B, #FDE047, #EA580C)',
    gradientClass: 'nick-grad-base nick-grad-gold',
    iconKey: 'crown',
  },
  {
    id: 'nick-emerald',
    itemId: 'nick:nick-emerald',
    name: 'Изумрудный',
    kind: 'gradient',
    tokenPrice: 94,
    eurPrice: 4.19,
    swatchBackground: 'linear-gradient(90deg, #059669, #34D399, #0EA5E9)',
    gradientClass: 'nick-grad-base nick-grad-emerald',
    iconKey: 'emerald',
  },
  {
    id: 'nick-diamond',
    itemId: 'nick:nick-diamond',
    name: 'Алмазный',
    kind: 'gradient',
    tokenPrice: 112,
    eurPrice: 4.99,
    swatchBackground: 'linear-gradient(90deg, #38BDF8, #BAE6FD, #6366F1)',
    gradientClass: 'nick-grad-base nick-grad-diamond',
    iconKey: 'gem',
  },
  {
    id: 'nick-rainbow',
    itemId: 'nick:nick-rainbow',
    name: 'Радужный',
    kind: 'gradient',
    tokenPrice: 142,
    eurPrice: 6.49,
    swatchBackground: 'linear-gradient(90deg, #F43F5E, #F59E0B, #10B981, #3B82F6, #A855F7)',
    gradientClass: 'nick-grad-base nick-grad-rainbow',
    iconKey: 'rainbow',
  },
  {
    id: 'nick-ruby',
    itemId: 'nick:nick-ruby',
    name: 'Рубиновый',
    kind: 'gradient',
    tokenPrice: 118,
    eurPrice: 5.29,
    swatchBackground: 'linear-gradient(90deg, #BE123C, #FB7185, #F97316)',
    gradientClass: 'nick-grad-base nick-grad-ruby',
    iconKey: 'ruby',
  },
  {
    id: 'nick-neon',
    itemId: 'nick:nick-neon',
    name: 'Неоновый',
    kind: 'gradient',
    tokenPrice: 125,
    eurPrice: 5.59,
    swatchBackground: 'linear-gradient(90deg, #06B6D4, #3B82F6, #EC4899)',
    gradientClass: 'nick-grad-base nick-grad-neon',
    iconKey: 'zap',
  },
  {
    id: 'nick-titanium',
    itemId: 'nick:nick-titanium',
    name: 'Титановый',
    kind: 'gradient',
    tokenPrice: 152,
    eurPrice: 6.79,
    swatchBackground: 'linear-gradient(90deg, #4338CA, #6366F1, #22D3EE)',
    gradientClass: 'nick-grad-base nick-grad-titanium',
    iconKey: 'jar-titanium',
  },
  {
    id: 'nick-aurora',
    itemId: 'nick:nick-aurora',
    name: 'Аврора',
    kind: 'gradient',
    tokenPrice: 132,
    eurPrice: 5.89,
    swatchBackground: 'linear-gradient(90deg, #10B981, #06B6D4, #A7F3D0)',
    gradientClass: 'nick-grad-base nick-grad-aurora',
    iconKey: 'frost',
  },
  {
    id: 'nick-plasma',
    itemId: 'nick:nick-plasma',
    name: 'Плазма',
    kind: 'gradient',
    tokenPrice: 145,
    eurPrice: 6.49,
    swatchBackground: 'linear-gradient(90deg, #DB2777, #A855F7, #F97316)',
    gradientClass: 'nick-grad-base nick-grad-plasma',
    iconKey: 'fire',
  },
  {
    id: 'nick-gemini',
    itemId: 'nick:nick-gemini',
    name: 'Gemini Expressive',
    kind: 'gradient',
    tokenPrice: 155,
    eurPrice: 6.99,
    swatchBackground: 'linear-gradient(90deg, #1A73E8, #4285F4, #9B72CB, #D96570)',
    gradientClass: 'nick-grad-base nick-grad-gemini',
    iconKey: 'sparkle',
  },
  {
    id: 'nick-cyber-blue',
    itemId: 'nick:nick-cyber-blue',
    name: 'Кибер-Лазурь',
    kind: 'gradient',
    tokenPrice: 140,
    eurPrice: 6.29,
    swatchBackground: 'linear-gradient(90deg, #0284C7, #22D3EE, #BAE6FD, #6366F1)',
    gradientClass: 'nick-grad-base nick-grad-cyber-blue',
    iconKey: 'zap',
  },
];

export function getNicknameColorMeta(id?: string | null): NicknameColorMeta {
  return (
    STORE_NICKNAME_COLORS.find((c) => c.id === id) ?? STORE_NICKNAME_COLORS[0]
  );
}

export function getNicknameRenderProps(
  colorId?: string | null,
  baseClassName = ''
): { className: string; style?: { color?: string } } {
  const meta = getNicknameColorMeta(colorId);
  if (meta.kind === 'gradient' && meta.gradientClass) {
    return {
      className: `${baseClassName} ${meta.gradientClass}`.trim(),
    };
  }
  if (meta.solidColorHex) {
    return {
      className: baseClassName,
      style: { color: meta.solidColorHex },
    };
  }
  return { className: baseClassName };
}

export interface WeeklyRotatingOffer {
  id: string;
  itemType: 'frame' | 'title' | 'ornament' | 'profile-theme' | 'nickname-color';
  targetId: string;
  itemId: string;
  name: string;
  subtitle: string;
  iconKey: string;
  discountPercent: number;
  tokenPrice: number;
  oldTokenPrice: number;
  eurPrice: number;
  oldEurPrice: number;
  accentColor: string;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const WEEKLY_OFFER_POOL: WeeklyRotatingOffer[] = [
  {
    id: 'wk-frame-snowflake',
    itemType: 'frame',
    targetId: 'snowflake-crystal',
    itemId: 'frame:snowflake-crystal',
    name: 'Рамка «Кристалл Снега»',
    subtitle: 'Недельная скидка на зимнюю ледяную рамку аватара',
    iconKey: 'gem',
    discountPercent: 25,
    tokenPrice: 98,
    oldTokenPrice: 130,
    eurPrice: 4.49,
    oldEurPrice: 5.99,
    accentColor: '#0284C7',
  },
  {
    id: 'wk-nick-rainbow',
    itemType: 'nickname-color',
    targetId: 'nick-rainbow',
    itemId: 'nick:nick-rainbow',
    name: 'Градиент ника «Радужный»',
    subtitle: 'Переливающийся анимированный никнейм в профиле и меню',
    iconKey: 'rainbow',
    discountPercent: 25,
    tokenPrice: 106,
    oldTokenPrice: 142,
    eurPrice: 4.89,
    oldEurPrice: 6.49,
    accentColor: '#A855F7',
  },
  {
    id: 'wk-orn-halo',
    itemType: 'ornament',
    targetId: 'angel-halo',
    itemId: 'ornament:angel-halo',
    name: 'Нимб Ангела',
    subtitle: 'Золотое сияние поверх круглой аватарки профиля',
    iconKey: 'halo',
    discountPercent: 25,
    tokenPrice: 105,
    oldTokenPrice: 140,
    eurPrice: 4.69,
    oldEurPrice: 6.29,
    accentColor: '#F59E0B',
  },
  {
    id: 'wk-theme-winter',
    itemType: 'profile-theme',
    targetId: 'nitro-winter-tale',
    itemId: 'theme:nitro-winter-tale',
    name: 'Тема «Зимняя Сказка»',
    subtitle: 'Оформление профиля Nitro с северным сиянием',
    iconKey: 'frost',
    discountPercent: 25,
    tokenPrice: 118,
    oldTokenPrice: 158,
    eurPrice: 5.99,
    oldEurPrice: 7.99,
    accentColor: '#38BDF8',
  },
  {
    id: 'wk-title-december',
    itemType: 'title',
    targetId: 'Легенда Декабря',
    itemId: 'title:december-legend',
    name: 'Титул «Легенда Декабря»',
    subtitle: 'Лимитированный праздничный статус в профиль',
    iconKey: 'advent',
    discountPercent: 25,
    tokenPrice: 84,
    oldTokenPrice: 112,
    eurPrice: 3.79,
    oldEurPrice: 4.99,
    accentColor: '#10B981',
  },
  {
    id: 'wk-nick-gold',
    itemType: 'nickname-color',
    targetId: 'nick-gold',
    itemId: 'nick:nick-gold',
    name: 'Градиент ника «Золотой»',
    subtitle: 'Анимированный золотой блеск имени в профиле',
    iconKey: 'crown',
    discountPercent: 25,
    tokenPrice: 62,
    oldTokenPrice: 82,
    eurPrice: 2.79,
    oldEurPrice: 3.69,
    accentColor: '#D97706',
  },
];

export function getWeeklyRotatingOffers(
  nowTs: number = Date.now()
): WeeklyRotatingOffer[] {
  const weekIdx = Math.floor(nowTs / WEEK_MS);
  const count = WEEKLY_OFFER_POOL.length;
  const picks: WeeklyRotatingOffer[] = [];
  for (let i = 0; i < 3; i++) {
    picks.push(WEEKLY_OFFER_POOL[(weekIdx * 3 + i) % count]);
  }
  return picks;
}

export function getMsUntilNextWeeklyRotation(nowTs: number = Date.now()): number {
  const nextWeekBoundary = (Math.floor(nowTs / WEEK_MS) + 1) * WEEK_MS;
  return Math.max(0, nextWeekBoundary - nowTs);
}

export function formatDaysCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${days}д ${String(hours).padStart(2, '0')}ч ${String(mins).padStart(2, '0')}м ${String(secs).padStart(2, '0')}с`;
}
