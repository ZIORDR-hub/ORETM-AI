export type SubscriptionTierId = 'basic' | 'plus' | 'premium' | 'premium-plus';

export type TokenActionKind =
  | 'chat'
  | 'image'
  | 'gif'
  | 'codeStudio'
  | 'photoEnhance'
  | 'video';

export type TokenTransactionType =
  | 'starter'
  | 'gift'
  | 'promo'
  | 'spend'
  | 'refund'
  | 'subscription'
  | 'pack';

export interface TokenTransactionRecord {
  id: string;
  receiptNumber: string;
  type: TokenTransactionType;
  title: string;
  subtitle: string;
  deltaTokens: number;
  balanceAfter: number;
  createdAt: number;
  amountLabel?: string;
  planName?: string;
}

export interface TokenEconomyState {
  balance: number;
  subscriptionTier: SubscriptionTierId;
  regionId: string;
  firstLaunchAt: number;
  lastDailyGiftAt: number | null;
  promoDaysClaimed: number; // 0..5 for Day 1/5..5/5 (+5 tokens/day)
  totalGiftsClaimed: number;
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
  bonusLabel?: string;
  baseEur: number;
  popular?: boolean;
}

export const TOKEN_COSTS: Record<TokenActionKind, number> = {
  chat: 0,
  image: 2,
  gif: 3,
  codeStudio: 1,
  photoEnhance: 1,
  video: 5,
};

export const INITIAL_STARTER_TOKENS = 10;
export const DAILY_GIFT_COOLDOWN_MS = 24 * 60 * 60 * 1000;
export const PROMO_DAYS_TOTAL = 5;
export const PROMO_DAILY_TOKENS = 5;
export const PAID_DAILY_TOKENS = 8;

export const SUBSCRIPTION_PLANS: SubscriptionPlanMeta[] = [
  {
    id: 'basic',
    name: 'ORETM Basic / Free',
    badge: 'Бесплатно',
    baseEurMonthly: 0,
    dailyGiftAfterPromo: '+2–3 жетона/день',
    features: [
      'Обычный чат с ИИ — всегда 0 жетонов (бесплатно)',
      'Первые 5 дней: +5 жетонов/день (далее +2–3 жетона/день)',
      'Базовые модели генерации изображений (Flux, Turbo)',
      '5 попыток генерации фото в сутки',
    ],
  },
  {
    id: 'plus',
    name: 'ORETM Plus',
    badge: 'Популярный',
    baseEurMonthly: 5.99,
    dailyGiftAfterPromo: '+8 жетонов/день',
    features: [
      '+8 жетонов каждый день вместо 2–3',
      'Доступ к быстрым фото-моделям (Flux Realism)',
      'Приоритет в очереди генерации и ответов',
      'Эксклюзивные шрифты и расширенная кастомизация',
    ],
  },
  {
    id: 'premium',
    name: 'ORETM Premium',
    badge: 'Оптимальный',
    baseEurMonthly: 11.99,
    dailyGiftAfterPromo: '+8 жетонов/день',
    highlighted: true,
    features: [
      '+8 жетонов каждый день и все преимущества Plus',
      'Генерация видео (Veo 2, Kling) и топ фото-модели (Imagen 3, Midjourney v6)',
      'Увеличенная память ИИ для длинных фактов и контекста',
      'Без дневных ограничений на число попыток генерации',
    ],
  },
  {
    id: 'premium-plus',
    name: 'ORETM Premium Plus',
    badge: 'VIP',
    baseEurMonthly: 21.99,
    dailyGiftAfterPromo: '+8/день + 250/мес',
    vipBadge: true,
    features: [
      'Всё из тарифа Premium без компромиссов',
      '+250 бонусных жетонов ежемесячно и +8 жетонов ежедневно',
      'Максимальный лимит контекста и ранний доступ к функциям ZIORDR Studio',
      'Эксклюзивный VIP-бейдж в профиле и настройках',
    ],
  },
];

export const TOKEN_PACKS: TokenPackMeta[] = [
  {
    id: 'pack-50',
    tokens: 50,
    baseEur: 1.99,
  },
  {
    id: 'pack-150',
    tokens: 150,
    bonusLabel: '+15% выгоды',
    baseEur: 4.99,
    popular: true,
  },
  {
    id: 'pack-500',
    tokens: 500,
    bonusLabel: '+30% выгоды',
    baseEur: 13.99,
  },
  {
    id: 'pack-1500',
    tokens: 1500,
    bonusLabel: 'Максимум',
    baseEur: 34.99,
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
  if (eurAmount <= 0) {
    return region.symbolPosition === 'before'
      ? `${region.symbol}0`
      : `0 ${region.symbol}`;
  }
  const raw = eurAmount * region.rateFromEur;
  const rounded = roundNiceLocalAmount(raw, region.decimals);
  const formattedNumber =
    region.decimals === 2
      ? rounded.toFixed(2).replace('.', ',')
      : rounded.toLocaleString('ru-RU');
  return region.symbolPosition === 'before'
    ? `${region.symbol}${formattedNumber}`
    : `${formattedNumber} ${region.symbol}`;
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
    subtitle: 'Приветственное начисление при активации профиля',
    deltaTokens: INITIAL_STARTER_TOKENS,
    balanceAfter: INITIAL_STARTER_TOKENS,
    createdAt: now,
    amountLabel: 'Бесплатно',
    planName: 'ORETM Basic / Free',
  };
}

export function createFreshTokenEconomy(now = Date.now()): TokenEconomyState {
  return {
    balance: INITIAL_STARTER_TOKENS,
    subscriptionTier: 'basic',
    regionId: 'de-eur',
    firstLaunchAt: now,
    lastDailyGiftAt: null,
    promoDaysClaimed: 0,
    totalGiftsClaimed: 0,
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
    'spend',
    'refund',
    'subscription',
    'pack',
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

  return {
    balance:
      typeof raw?.balance === 'number' && Number.isFinite(raw.balance)
        ? Math.max(0, Math.floor(raw.balance))
        : INITIAL_STARTER_TOKENS,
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
    rewardAmount = state.totalGiftsClaimed % 2 === 0 ? 3 : 2;
  }

  return {
    available,
    msRemaining,
    rewardAmount,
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
