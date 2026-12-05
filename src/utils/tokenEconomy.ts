export type SubscriptionTierId = 'basic' | 'plus' | 'premium' | 'premium-plus';

export type OretmikActionKind =
  | 'chat'
  | 'image'
  | 'gif'
  | 'codeStudio'
  | 'photoEnhance'
  | 'musicTrack'
  | 'aiCamera'
  | 'video';

export type TokenActionKind = OretmikActionKind;

export type TokenTransactionType =
  | 'starter'
  | 'gift'
  | 'promo'
  | 'spend'
  | 'refund'
  | 'subscription'
  | 'pack'
  | 'chest'
  | 'store_item'
  | 'oretmik_pack'
  | 'oretmik_exchange'
  | 'oretmik_spend';

export interface TokenTransactionRecord {
  id: string;
  receiptNumber: string;
  type: TokenTransactionType;
  title: string;
  subtitle: string;
  deltaTokens: number;
  balanceAfter: number;
  deltaOretmiki?: number;
  oretmikiAfter?: number;
  createdAt: number;
  amountLabel?: string;
  planName?: string;
}

export interface TokenEconomyState {
  balance: number;
  oretmiki: number;
  subscriptionTier: SubscriptionTierId;
  regionId: string;
  firstLaunchAt: number;
  lastDailyGiftAt: number | null;
  promoDaysClaimed: number; // 0..5 for Day 1/5..5/5 (+5 tokens/day)
  totalGiftsClaimed: number;
  ownedItemIds: string[];
  prankOfferStartedAt: number;
  transactions: TokenTransactionRecord[];
}

export interface RegionCurrencyMeta {
  id: string;
  countryRu: string;
  currencyCode: string;
  symbol: string;
  rateFromEur: number;
  decimals: 0 | 2;
  symbolPosition: 'before' | 'after';
  flag: string;
}

export interface SubscriptionPlanMeta {
  id: SubscriptionTierId;
  name: string;
  badge: string;
  baseEurMonthly: number;
  dailyGiftAfterPromo: number | string;
  features: string[];
  highlighted?: boolean;
  vipBadge?: boolean;
}

export interface TokenPackMeta {
  id: string;
  tokens: number;
  title: string;
  subtitle: string;
  iconPath: string;
  bonusLabel?: string;
  baseEur: number;
  popular?: boolean;
}

export interface OretmikPackMeta {
  id: string;
  oretmiki: number;
  title: string;
  subtitle: string;
  tokenExchangePrice: number;
  baseEur: number;
  bonusLabel?: string;
  popular?: boolean;
}

export const ORETM_COST_CURRENCY_LABEL = 'Оретм.';

export const ORETMIK_COSTS: Record<OretmikActionKind, number> = {
  chat: 0,
  image: 1,
  gif: 2,
  codeStudio: 1,
  photoEnhance: 1,
  musicTrack: 1,
  aiCamera: 1,
  video: 4,
};

// Backward-compatible alias mapped to Oretmik generation costs
export const TOKEN_COSTS = ORETMIK_COSTS;

export const INITIAL_STARTER_TOKENS = 4;
export const INITIAL_STARTER_ORETMIKI = 2;
export const ORETMIK_MAX = 999_999_999;
export const ORETMIK_DAILY_BONUS = 1;
export const DAILY_GIFT_COOLDOWN_MS = 24 * 60 * 60 * 1000;
export const PROMO_DAYS_TOTAL = 5;
export const PROMO_DAILY_TOKENS = 2;
export const PAID_DAILY_TOKENS = 3;

export const ORETMIK_PACKS: OretmikPackMeta[] = [
  {
    id: 'oretmik-10',
    oretmiki: 10,
    title: '10 Оретмиков',
    subtitle: 'Стартовый набор для генераций фото, музыки и ИИ-камеры',
    tokenExchangePrice: 55,
    baseEur: 2.49,
    bonusLabel: 'Старт',
  },
  {
    id: 'oretmik-20',
    oretmiki: 20,
    title: '20 Оретмиков',
    subtitle: 'Компактный запас для фото, GIF и Код Студии',
    tokenExchangePrice: 105,
    baseEur: 4.29,
    bonusLabel: '+12% выгоды',
  },
  {
    id: 'oretmik-30',
    oretmiki: 30,
    title: '30 Оретмиков',
    subtitle: 'Оптимальный набор на серию креативных задач',
    tokenExchangePrice: 150,
    baseEur: 5.99,
    bonusLabel: '+18% выгоды',
  },
  {
    id: 'oretmik-50',
    oretmiki: 50,
    title: '50 Оретмиков',
    subtitle: 'Популярный пакет для фото, музыки и видео-роликов',
    tokenExchangePrice: 230,
    baseEur: 9.49,
    bonusLabel: 'Хит ИИ',
    popular: true,
  },
  {
    id: 'oretmik-80',
    oretmiki: 80,
    title: '80 Оретмиков',
    subtitle: 'Усиленный резерв для регулярных генераций',
    tokenExchangePrice: 340,
    baseEur: 13.99,
    bonusLabel: '+28% выгоды',
  },
  {
    id: 'oretmik-100',
    oretmiki: 100,
    title: '100 Оретмиков',
    subtitle: 'Полный цикл продакшена: фото, код, треки и видео',
    tokenExchangePrice: 410,
    baseEur: 16.99,
    bonusLabel: '+35% выгоды',
  },
  {
    id: 'oretmik-200',
    oretmiki: 200,
    title: '200 Оретмиков',
    subtitle: 'Студийный баланс для творческих экспериментов',
    tokenExchangePrice: 760,
    baseEur: 29.99,
    bonusLabel: '+48% выгоды',
  },
  {
    id: 'oretmik-500',
    oretmiki: 500,
    title: '500 Оретмиков',
    subtitle: 'Профи-резерв для активной работы со всеми студиями',
    tokenExchangePrice: 1680,
    baseEur: 64.99,
    bonusLabel: '+62% выгоды',
  },
  {
    id: 'oretmik-850',
    oretmiki: 850,
    title: '850 Оретмиков',
    subtitle: 'Максимальный запас премиум-валюты ORETM AI',
    tokenExchangePrice: 2650,
    baseEur: 99.99,
    bonusLabel: 'Максимум',
  },
];

export const SUBSCRIPTION_PLANS: SubscriptionPlanMeta[] = [
  {
    id: 'basic',
    name: 'ORETM Basic / Free',
    badge: 'Бесплатно',
    baseEurMonthly: 0,
    dailyGiftAfterPromo: '+1 жетон/день',
    features: [
      'Обычный чат с ИИ — всегда 0 жетонов (бесплатно)',
      'Первые 5 дней: +2 жетона/день (далее +1 жетон/день)',
      'Базовые модели генерации изображений (Flux, Turbo)',
      '5 попыток генерации фото в сутки',
    ],
  },
  {
    id: 'plus',
    name: 'ORETM Plus',
    badge: 'Популярный',
    baseEurMonthly: 9.99,
    dailyGiftAfterPromo: '+3 жетона/день',
    features: [
      '+3 жетона каждый день вместо 1',
      'Доступ к быстрым фото-моделям (Flux Realism)',
      'Приоритет в очереди генерации и ответов',
      'Эксклюзивные шрифты и расширенная кастомизация',
    ],
  },
  {
    id: 'premium',
    name: 'ORETM Premium',
    badge: 'Оптимальный',
    baseEurMonthly: 19.99,
    dailyGiftAfterPromo: '+3 жетона/день',
    highlighted: true,
    features: [
      '+3 жетона каждый день и все преимущества Plus',
      'Генерация видео (Veo 2, Kling) и топ фото-модели (Imagen 3, Midjourney v6)',
      'Увеличенная память ИИ для длинных фактов и контекста',
      'Без дневных ограничений на число попыток генерации',
    ],
  },
  {
    id: 'premium-plus',
    name: 'ORETM Premium Plus',
    badge: 'VIP',
    baseEurMonthly: 34.99,
    dailyGiftAfterPromo: '+3/день + 25/мес',
    vipBadge: true,
    features: [
      'Всё из тарифа Premium без компромиссов',
      '+25 бонусных жетонов ежемесячно и +3 жетона ежедневно',
      'Максимальный лимит контекста и ранний доступ к функциям ZIORDR Studio',
      'Эксклюзивный VIP-бейдж в профиле и настройках',
    ],
  },
];

export const TOKEN_PACKS: TokenPackMeta[] = [
  {
    id: 'pack-50',
    tokens: 50,
    title: 'Стартовый пакет',
    subtitle: 'Базовый пакет для старта · мгновенно',
    iconPath: '/assets/icons/tokens_pile_50.png',
    bonusLabel: 'Старт',
    baseEur: 2.49,
  },
  {
    id: 'pack-100',
    tokens: 100,
    title: 'Стандартный запас',
    subtitle: 'Оптимальный выбор • Выгода +8%',
    iconPath: '/assets/icons/tokens_jar_100.png',
    bonusLabel: '+8% выгоды',
    baseEur: 4.49,
  },
  {
    id: 'pack-150',
    tokens: 150,
    title: 'Популярный набор',
    subtitle: 'Хит продаж • Выгода +15%',
    iconPath: '/assets/icons/tokens_fulljar_150.png',
    bonusLabel: '+15% выгоды',
    baseEur: 6.49,
    popular: true,
  },
  {
    id: 'pack-300',
    tokens: 300,
    title: 'Уверенный баланс',
    subtitle: 'Выгодный запас • Выгода +20%',
    iconPath: '/assets/icons/tokens_basket_300.png',
    bonusLabel: '+20% выгоды',
    baseEur: 11.99,
  },
  {
    id: 'pack-500',
    tokens: 500,
    title: 'Продвинутый набор',
    subtitle: 'Для частых генераций • Выгода +28%',
    iconPath: '/assets/icons/tokens_suitcase_500.png',
    bonusLabel: '+28% выгоды',
    baseEur: 18.99,
  },
  {
    id: 'pack-1500',
    tokens: 1500,
    title: 'Профи-резерв',
    subtitle: 'Крупный резерв • Выгода +40%',
    iconPath: '/assets/icons/tokens_cart_1500.png',
    bonusLabel: '+40% выгоды',
    baseEur: 44.99,
  },
  {
    id: 'pack-2000',
    tokens: 2000,
    title: 'Максимум ZIORDR',
    subtitle: 'Максимум выгоды • +45% бонус',
    iconPath: '/assets/icons/tokens_crate_2000.png',
    bonusLabel: '+45% бонус',
    baseEur: 59.99,
  },
];

// 51 countries / currencies — strictly NO RUB / Russian Ruble
export const REGION_CURRENCIES: RegionCurrencyMeta[] = [
  { id: 'de-eur', countryRu: 'Германия / ЕС', currencyCode: 'EUR', symbol: '€', rateFromEur: 1, decimals: 2, symbolPosition: 'after', flag: '🇩🇪' },
  { id: 'us-usd', countryRu: 'США', currencyCode: 'USD', symbol: '$', rateFromEur: 1.08, decimals: 2, symbolPosition: 'before', flag: '🇺🇸' },
  { id: 'tr-try', countryRu: 'Турция', currencyCode: 'TRY', symbol: '₺', rateFromEur: 37.2, decimals: 2, symbolPosition: 'after', flag: '🇹🇷' },
  { id: 'ch-chf', countryRu: 'Швейцария', currencyCode: 'CHF', symbol: 'CHF', rateFromEur: 0.95, decimals: 2, symbolPosition: 'after', flag: '🇨🇭' },
  { id: 'kz-kzt', countryRu: 'Казахстан', currencyCode: 'KZT', symbol: '₸', rateFromEur: 530, decimals: 0, symbolPosition: 'after', flag: '🇰🇿' },
  { id: 'cn-cny', countryRu: 'Китай', currencyCode: 'CNY', symbol: '¥', rateFromEur: 7.8, decimals: 2, symbolPosition: 'before', flag: '🇨🇳' },
  { id: 'kr-krw', countryRu: 'Южная Корея', currencyCode: 'KRW', symbol: '₩', rateFromEur: 1490, decimals: 0, symbolPosition: 'before', flag: '🇰🇷' },
  { id: 'gb-gbp', countryRu: 'Великобритания', currencyCode: 'GBP', symbol: '£', rateFromEur: 0.85, decimals: 2, symbolPosition: 'before', flag: '🇬🇧' },
  { id: 'pl-pln', countryRu: 'Польша', currencyCode: 'PLN', symbol: 'zł', rateFromEur: 4.3, decimals: 2, symbolPosition: 'after', flag: '🇵🇱' },
  { id: 'cz-czk', countryRu: 'Чехия', currencyCode: 'CZK', symbol: 'Kč', rateFromEur: 25.2, decimals: 0, symbolPosition: 'after', flag: '🇨🇿' },
  { id: 'se-sek', countryRu: 'Швеция', currencyCode: 'SEK', symbol: 'kr', rateFromEur: 11.4, decimals: 0, symbolPosition: 'after', flag: '🇸🇪' },
  { id: 'no-nok', countryRu: 'Норвегия', currencyCode: 'NOK', symbol: 'kr', rateFromEur: 11.7, decimals: 0, symbolPosition: 'after', flag: '🇳🇴' },
  { id: 'dk-dkk', countryRu: 'Дания', currencyCode: 'DKK', symbol: 'kr', rateFromEur: 7.46, decimals: 0, symbolPosition: 'after', flag: '🇩🇰' },
  { id: 'ua-uah', countryRu: 'Украина', currencyCode: 'UAH', symbol: '₴', rateFromEur: 44.5, decimals: 0, symbolPosition: 'after', flag: '🇺🇦' },
  { id: 'uz-uzs', countryRu: 'Узбекистан', currencyCode: 'UZS', symbol: "so'm", rateFromEur: 13800, decimals: 0, symbolPosition: 'after', flag: '🇺🇿' },
  { id: 'az-azn', countryRu: 'Азербайджан', currencyCode: 'AZN', symbol: '₼', rateFromEur: 1.84, decimals: 2, symbolPosition: 'after', flag: '🇦🇿' },
  { id: 'ge-gel', countryRu: 'Грузия', currencyCode: 'GEL', symbol: '₾', rateFromEur: 2.95, decimals: 2, symbolPosition: 'after', flag: '🇬🇪' },
  { id: 'am-amd', countryRu: 'Армения', currencyCode: 'AMD', symbol: '֏', rateFromEur: 420, decimals: 0, symbolPosition: 'after', flag: '🇦🇲' },
  { id: 'ae-aed', countryRu: 'ОАЭ', currencyCode: 'AED', symbol: 'AED', rateFromEur: 3.97, decimals: 2, symbolPosition: 'after', flag: '🇦🇪' },
  { id: 'sa-sar', countryRu: 'Саудовская Аравия', currencyCode: 'SAR', symbol: 'SAR', rateFromEur: 4.05, decimals: 2, symbolPosition: 'after', flag: '🇸🇦' },
  { id: 'jp-jpy', countryRu: 'Япония', currencyCode: 'JPY', symbol: '¥', rateFromEur: 165, decimals: 0, symbolPosition: 'before', flag: '🇯🇵' },
  { id: 'ca-cad', countryRu: 'Канада', currencyCode: 'CAD', symbol: 'CA$', rateFromEur: 1.5, decimals: 2, symbolPosition: 'before', flag: '🇨🇦' },
  { id: 'au-aud', countryRu: 'Австралия', currencyCode: 'AUD', symbol: 'A$', rateFromEur: 1.65, decimals: 2, symbolPosition: 'before', flag: '🇦🇺' },
  { id: 'br-brl', countryRu: 'Бразилия', currencyCode: 'BRL', symbol: 'R$', rateFromEur: 6.1, decimals: 2, symbolPosition: 'before', flag: '🇧🇷' },
  { id: 'mx-mxn', countryRu: 'Мексика', currencyCode: 'MXN', symbol: 'MX$', rateFromEur: 21.5, decimals: 0, symbolPosition: 'before', flag: '🇲🇽' },
  { id: 'in-inr', countryRu: 'Индия', currencyCode: 'INR', symbol: '₹', rateFromEur: 91, decimals: 0, symbolPosition: 'before', flag: '🇮🇳' },
  { id: 'id-idr', countryRu: 'Индонезия', currencyCode: 'IDR', symbol: 'Rp', rateFromEur: 17100, decimals: 0, symbolPosition: 'before', flag: '🇮🇩' },
  { id: 'th-thb', countryRu: 'Таиланд', currencyCode: 'THB', symbol: '฿', rateFromEur: 37, decimals: 0, symbolPosition: 'before', flag: '🇹🇭' },
  { id: 'vn-vnd', countryRu: 'Вьетнам', currencyCode: 'VND', symbol: '₫', rateFromEur: 27400, decimals: 0, symbolPosition: 'after', flag: '🇻🇳' },
  { id: 'my-myr', countryRu: 'Малайзия', currencyCode: 'MYR', symbol: 'RM', rateFromEur: 4.75, decimals: 2, symbolPosition: 'before', flag: '🇲🇾' },
  { id: 'sg-sgd', countryRu: 'Сингапур', currencyCode: 'SGD', symbol: 'S$', rateFromEur: 1.45, decimals: 2, symbolPosition: 'before', flag: '🇸🇬' },
  { id: 'il-ils', countryRu: 'Израиль', currencyCode: 'ILS', symbol: '₪', rateFromEur: 4.0, decimals: 2, symbolPosition: 'before', flag: '🇮🇱' },
  { id: 'eg-egp', countryRu: 'Египет', currencyCode: 'EGP', symbol: 'EGP', rateFromEur: 53, decimals: 0, symbolPosition: 'after', flag: '🇪🇬' },
  { id: 'za-zar', countryRu: 'ЮАР', currencyCode: 'ZAR', symbol: 'R', rateFromEur: 19.5, decimals: 0, symbolPosition: 'before', flag: '🇿🇦' },
  { id: 'ar-ars', countryRu: 'Аргентина', currencyCode: 'ARS', symbol: 'ARS', rateFromEur: 1080, decimals: 0, symbolPosition: 'after', flag: '🇦🇷' },
  { id: 'cl-clp', countryRu: 'Чили', currencyCode: 'CLP', symbol: 'CLP', rateFromEur: 1020, decimals: 0, symbolPosition: 'after', flag: '🇨🇱' },
  { id: 'co-cop', countryRu: 'Колумбия', currencyCode: 'COP', symbol: 'COP', rateFromEur: 4650, decimals: 0, symbolPosition: 'after', flag: '🇨🇴' },
  { id: 'pe-pen', countryRu: 'Перу', currencyCode: 'PEN', symbol: 'S/', rateFromEur: 4.05, decimals: 2, symbolPosition: 'before', flag: '🇵🇪' },
  { id: 'ro-ron', countryRu: 'Румыния', currencyCode: 'RON', symbol: 'RON', rateFromEur: 4.97, decimals: 2, symbolPosition: 'after', flag: '🇷🇴' },
  { id: 'hu-huf', countryRu: 'Венгрия', currencyCode: 'HUF', symbol: 'Ft', rateFromEur: 405, decimals: 0, symbolPosition: 'after', flag: '🇭🇺' },
  { id: 'bg-bgn', countryRu: 'Болгария', currencyCode: 'BGN', symbol: 'лв', rateFromEur: 1.96, decimals: 2, symbolPosition: 'after', flag: '🇧🇬' },
  { id: 'rs-rsd', countryRu: 'Сербия', currencyCode: 'RSD', symbol: 'RSD', rateFromEur: 117, decimals: 0, symbolPosition: 'after', flag: '🇷🇸' },
  { id: 'hr-eur', countryRu: 'Хорватия', currencyCode: 'EUR', symbol: '€', rateFromEur: 1, decimals: 2, symbolPosition: 'after', flag: '🇭🇷' },
  { id: 'is-isk', countryRu: 'Исландия', currencyCode: 'ISK', symbol: 'ISK', rateFromEur: 150, decimals: 0, symbolPosition: 'after', flag: '🇮🇸' },
  { id: 'nz-nzd', countryRu: 'Новая Зеландия', currencyCode: 'NZD', symbol: 'NZ$', rateFromEur: 1.8, decimals: 2, symbolPosition: 'before', flag: '🇳🇿' },
  { id: 'hk-hkd', countryRu: 'Гонконг', currencyCode: 'HKD', symbol: 'HK$', rateFromEur: 8.4, decimals: 2, symbolPosition: 'before', flag: '🇭🇰' },
  { id: 'tw-twd', countryRu: 'Тайвань', currencyCode: 'TWD', symbol: 'NT$', rateFromEur: 35, decimals: 0, symbolPosition: 'before', flag: '🇹🇼' },
  { id: 'ph-php', countryRu: 'Филиппины', currencyCode: 'PHP', symbol: '₱', rateFromEur: 62, decimals: 0, symbolPosition: 'before', flag: '🇵🇭' },
  { id: 'pk-pkr', countryRu: 'Пакистан', currencyCode: 'PKR', symbol: 'PKR', rateFromEur: 300, decimals: 0, symbolPosition: 'after', flag: '🇵🇰' },
  { id: 'bd-bdt', countryRu: 'Бангладеш', currencyCode: 'BDT', symbol: '৳', rateFromEur: 129, decimals: 0, symbolPosition: 'before', flag: '🇧🇩' },
  { id: 'ng-ngn', countryRu: 'Нигерия', currencyCode: 'NGN', symbol: '₦', rateFromEur: 1750, decimals: 0, symbolPosition: 'before', flag: '🇳🇬' },
];

export function getRegionCurrencyMeta(regionId?: string): RegionCurrencyMeta {
  return (
    REGION_CURRENCIES.find((r) => r.id === regionId) ?? REGION_CURRENCIES[0]
  );
}

export function getPlanMeta(tierId?: SubscriptionTierId): SubscriptionPlanMeta {
  return (
    SUBSCRIPTION_PLANS.find((p) => p.id === tierId) ?? SUBSCRIPTION_PLANS[0]
  );
}

function roundNiceLocalAmount(raw: number, decimals: 0 | 2): number {
  if (raw <= 0) return 0;
  if (decimals === 2) {
    if (raw < 10) {
      const whole = Math.floor(raw);
      const frac = raw - whole;
      if (frac <= 0.35 && whole >= 1) return Number((whole - 0.01).toFixed(2));
      return Number((whole + 0.99).toFixed(2));
    }
    const whole = Math.round(raw);
    return Number((Math.max(1, whole) - 0.01).toFixed(2));
  }
  if (raw >= 50000) {
    return Math.round(raw / 1000) * 1000;
  }
  if (raw >= 5000) {
    return Math.round(raw / 500) * 500;
  }
  if (raw >= 500) {
    return Math.round(raw / 50) * 50;
  }
  if (raw >= 100) {
    return Math.round(raw / 10) * 10;
  }
  return Math.max(1, Math.round(raw));
}

export function formatConvertedEurPrice(
  eurAmount: number,
  region: RegionCurrencyMeta
): string {
  if (eurAmount === 0) {
    return region.symbolPosition === 'before'
      ? `${region.symbol}0`
      : `0 ${region.symbol}`;
  }
  const isNegative = eurAmount < 0;
  const absEur = Math.abs(eurAmount);
  const raw = absEur * region.rateFromEur;
  const rounded =
    absEur >= 1000 && region.decimals === 2 && region.rateFromEur === 1
      ? Math.round(raw)
      : roundNiceLocalAmount(raw, region.decimals);
  const formattedNumber =
    region.decimals === 2 && !(absEur >= 1000 && region.rateFromEur === 1)
      ? rounded.toFixed(2).replace('.', ',')
      : rounded.toLocaleString('ru-RU');
  const signed = `${isNegative ? '-' : ''}`;
  return region.symbolPosition === 'before'
    ? `${signed}${region.symbol}${formattedNumber}`
    : `${signed}${formattedNumber} ${region.symbol}`;
}

export function getTokenEconomyStorageKey(profileId: string): string {
  return `oretm_ai_tokens_v1_${profileId}`;
}

export function createReceiptNumber(ts = Date.now()): string {
  const timePart = ts.toString(36).toUpperCase().slice(-5);
  const randPart = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `ZDR-${timePart}-${randPart}`;
}

export function createStarterTransaction(
  now = Date.now()
): TokenTransactionRecord {
  return {
    id: `tx-starter-${now}`,
    receiptNumber: createReceiptNumber(now),
    type: 'starter',
    title: 'Стартовый бонус ORETM AI',
    subtitle: 'Приветственное начисление: +4 Жетона и +2 Оретмика',
    deltaTokens: INITIAL_STARTER_TOKENS,
    balanceAfter: INITIAL_STARTER_TOKENS,
    deltaOretmiki: INITIAL_STARTER_ORETMIKI,
    oretmikiAfter: INITIAL_STARTER_ORETMIKI,
    createdAt: now,
    amountLabel: 'Бесплатно',
    planName: 'ORETM Basic / Free',
  };
}

export function createFreshTokenEconomy(now = Date.now()): TokenEconomyState {
  return {
    balance: INITIAL_STARTER_TOKENS,
    oretmiki: INITIAL_STARTER_ORETMIKI,
    subscriptionTier: 'basic',
    regionId: 'de-eur',
    firstLaunchAt: now,
    lastDailyGiftAt: null,
    promoDaysClaimed: 0,
    totalGiftsClaimed: 0,
    ownedItemIds: [],
    prankOfferStartedAt: now,
    transactions: [createStarterTransaction(now)],
  };
}

export function normalizeTokenEconomyState(
  raw: Partial<TokenEconomyState> | null | undefined,
  now = Date.now()
): TokenEconomyState {
  const validTiers: SubscriptionTierId[] = [
    'basic',
    'plus',
    'premium',
    'premium-plus',
  ];
  const validRegionIds = new Set(REGION_CURRENCIES.map((r) => r.id));

  const tier =
    raw?.subscriptionTier && validTiers.includes(raw.subscriptionTier)
      ? raw.subscriptionTier
      : 'basic';

  const regionId =
    typeof raw?.regionId === 'string' && validRegionIds.has(raw.regionId)
      ? raw.regionId
      : 'de-eur';

  const firstLaunchAt =
    typeof raw?.firstLaunchAt === 'number' && Number.isFinite(raw.firstLaunchAt)
      ? raw.firstLaunchAt
      : now;

  const validTypes = new Set<TokenTransactionType>([
    'starter',
    'gift',
    'promo',
    'spend',
    'refund',
    'subscription',
    'pack',
    'chest',
    'store_item',
    'oretmik_pack',
    'oretmik_exchange',
    'oretmik_spend',
  ]);

  const rawTransactions = Array.isArray(raw?.transactions)
    ? raw.transactions.filter(
        (tx): tx is TokenTransactionRecord =>
          Boolean(tx) &&
          typeof tx.id === 'string' &&
          typeof tx.title === 'string' &&
          typeof tx.deltaTokens === 'number' &&
          Number.isFinite(tx.deltaTokens) &&
          validTypes.has(tx.type)
      )
    : [];

  const ownedItemIds = Array.isArray(raw?.ownedItemIds)
    ? Array.from(
        new Set(
          raw.ownedItemIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        )
      )
    : [];

  const prankOfferStartedAt =
    typeof raw?.prankOfferStartedAt === 'number' &&
    Number.isFinite(raw.prankOfferStartedAt)
      ? raw.prankOfferStartedAt
      : firstLaunchAt;

  return {
    balance:
      typeof raw?.balance === 'number' && Number.isFinite(raw.balance)
        ? Math.max(0, Math.floor(raw.balance))
        : INITIAL_STARTER_TOKENS,
    oretmiki:
      typeof raw?.oretmiki === 'number' && Number.isFinite(raw.oretmiki)
        ? Math.min(ORETMIK_MAX, Math.max(0, Math.floor(raw.oretmiki)))
        : INITIAL_STARTER_ORETMIKI,
    subscriptionTier: tier,
    regionId,
    firstLaunchAt,
    lastDailyGiftAt:
      typeof raw?.lastDailyGiftAt === 'number' &&
      Number.isFinite(raw.lastDailyGiftAt)
        ? raw.lastDailyGiftAt
        : null,
    promoDaysClaimed:
      typeof raw?.promoDaysClaimed === 'number' &&
      Number.isFinite(raw.promoDaysClaimed)
        ? Math.min(PROMO_DAYS_TOTAL, Math.max(0, Math.floor(raw.promoDaysClaimed)))
        : 0,
    totalGiftsClaimed:
      typeof raw?.totalGiftsClaimed === 'number' &&
      Number.isFinite(raw.totalGiftsClaimed)
        ? Math.max(0, Math.floor(raw.totalGiftsClaimed))
        : 0,
    ownedItemIds,
    prankOfferStartedAt,
    transactions:
      rawTransactions.length > 0
        ? rawTransactions.slice(0, 120)
        : [createStarterTransaction(firstLaunchAt)],
  };
}

export function loadTokenEconomyForProfile(profileId: string): TokenEconomyState {
  try {
    const raw = localStorage.getItem(getTokenEconomyStorageKey(profileId));
    if (!raw) return createFreshTokenEconomy();
    return normalizeTokenEconomyState(JSON.parse(raw) as Partial<TokenEconomyState>);
  } catch {
    return createFreshTokenEconomy();
  }
}

export interface DailyGiftStatus {
  available: boolean;
  msRemaining: number;
  rewardAmount: number;
  oretmikBonus: number;
  isPromoPeriod: boolean;
  promoDayNumber: number; // 1..5
  promoDaysClaimed: number;
  nextPromoLabel: string;
}

export function getDailyGiftStatus(
  state: TokenEconomyState,
  now = Date.now()
): DailyGiftStatus {
  const nextAvailableAt = state.lastDailyGiftAt
    ? state.lastDailyGiftAt + DAILY_GIFT_COOLDOWN_MS
    : 0;
  const msRemaining = Math.max(0, nextAvailableAt - now);
  const available = msRemaining === 0;

  const isPromoPeriod = state.promoDaysClaimed < PROMO_DAYS_TOTAL;
  const promoDayNumber = Math.min(PROMO_DAYS_TOTAL, state.promoDaysClaimed + 1);

  let rewardAmount: number;
  if (isPromoPeriod) {
    rewardAmount = PROMO_DAILY_TOKENS;
  } else if (state.subscriptionTier !== 'basic') {
    rewardAmount = PAID_DAILY_TOKENS;
  } else {
    rewardAmount = 1;
  }

  return {
    available,
    msRemaining,
    rewardAmount,
    oretmikBonus: state.totalGiftsClaimed % 2 === 0 ? ORETMIK_DAILY_BONUS : 0,
    isPromoPeriod,
    promoDayNumber,
    promoDaysClaimed: state.promoDaysClaimed,
    nextPromoLabel: isPromoPeriod
      ? `День ${promoDayNumber}/${PROMO_DAYS_TOTAL}`
      : state.subscriptionTier !== 'basic'
      ? 'Ежедневный бонус подписки'
      : 'Ежедневный подарок',
  };
}

export function formatGiftCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
