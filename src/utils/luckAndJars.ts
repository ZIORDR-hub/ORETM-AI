import type {
  ChestDropSummary,
  JarDropSummary,
  JarTierId,
} from '../types/chat';
import type { AvatarFrameId, ChestTierId } from './winterEventPass';

export const LUCK_MIN = -999;
export const LUCK_MAX = 50;
export const DEFAULT_LUCK_PERCENT = 0;

export function clampLuck(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_LUCK_PERCENT;
  return Math.max(LUCK_MIN, Math.min(LUCK_MAX, Math.round(value)));
}

export function formatLuck(value: number): string {
  const clamped = clampLuck(value);
  return clamped > 0 ? `+${clamped}%` : `${clamped}%`;
}

export interface LuckStatusMeta {
  label: string;
  description: string;
  bonusMultiplierLabel: string;
  tone: 'emerald' | 'sky' | 'neutral' | 'amber' | 'rose';
}

export function getLuckStatusMeta(luck: number): LuckStatusMeta {
  const v = clampLuck(luck);
  if (v >= 35) {
    return {
      label: 'Невероятная удача',
      description: 'Максимальный шанс редких наград в сундуках и банках',
      bonusMultiplierLabel: 'x1.45 к шансу редкости',
      tone: 'emerald',
    };
  }
  if (v >= 15) {
    return {
      label: 'Высокая удача',
      description: 'Заметно повышенный шанс редких предметов и бонусов',
      bonusMultiplierLabel: 'x1.25 к шансу редкости',
      tone: 'sky',
    };
  }
  if (v >= 1) {
    return {
      label: 'Приятное везение',
      description: 'Удача работает в вашу пользу при открытии лута',
      bonusMultiplierLabel: 'x1.10 к шансу редкости',
      tone: 'sky',
    };
  }
  if (v === 0) {
    return {
      label: 'Баланс судьбы',
      description: 'Стандартные вероятности дропа в сундуках и банках',
      bonusMultiplierLabel: 'x1.00 базовый шанс',
      tone: 'neutral',
    };
  }
  if (v >= -25) {
    return {
      label: 'Небольшое невезение',
      description: 'Выполняйте задания или обменяйте Соц. Кредит, чтобы поднять удачу',
      bonusMultiplierLabel: 'x0.85 к шансу редкости',
      tone: 'amber',
    };
  }
  return {
    label: 'Проклятие банкрота',
    description: 'Срочно используйте Клевер Удачи или обмен Социального Кредита!',
    bonusMultiplierLabel: 'x0.65 к шансу редкости',
    tone: 'rose',
  };
}

/**
 * Computes normalized multiplier [0.45 .. 1.65] from luck [-999 .. +50]
 */
export function getLuckDropFactor(luckPercent: number): number {
  const clamped = clampLuck(luckPercent);
  if (clamped >= 0) {
    return 1 + (clamped / LUCK_MAX) * 0.65;
  }
  // Negative luck degrades cleanly down to 0.45
  const negRatio = Math.min(1, Math.abs(clamped) / 250);
  return 1 - negRatio * 0.55;
}

export interface GlassJarSpec {
  tier: JarTierId;
  name: string;
  subtitle: string;
  description: string;
  tapsRequired: number;
  tokenPrice: number;
  baseEur: number;
  rareHint: string;
  accentHex: string;
  badgeText: string;
}

export const GLASS_JARS: GlassJarSpec[] = [
  {
    tier: 'plain',
    name: 'Обычная Банка',
    subtitle: 'Тонкое прозрачное стекло · 3 удара',
    description:
      'Внутри звенят жетоны ORETM и очки Социального Кредита. Иногда может выпасть символический +1 Жетон.',
    tapsRequired: 3,
    tokenPrice: 14,
    baseEur: 1.49,
    rareHint: 'Редкий шанс косметики (~10%)',
    accentHex: '#38BDF8',
    badgeText: 'Базовая',
  },
  {
    tier: 'dense',
    name: 'Плотная Банка',
    subtitle: 'Утолщённое бирюзовое стекло · 5 ударов',
    description:
      'Небольшой запас жетонов, Социального Кредита и шанс получить +1% Удачи или редкий стиль.',
    tapsRequired: 5,
    tokenPrice: 34,
    baseEur: 3.49,
    rareHint: 'Шанс на стиль (~22%) и +Удача',
    accentHex: '#0D9488',
    badgeText: 'Редкая',
  },
  {
    tier: 'tinted',
    name: 'Тонированная Банка',
    subtitle: 'Дымчатое стекло с золотым бликом · 7 ударов',
    description:
      'Усиленная банка хранилища ZIORDR. Шанс выбить редкую рамку, тему, Оретмик и +1–2% Удачи.',
    tapsRequired: 7,
    tokenPrice: 68,
    baseEur: 5.99,
    rareHint: 'Редкий лут (~28%) и Оретмики',
    accentHex: '#D97706',
    badgeText: 'Элитная',
  },
  {
    tier: 'titanium',
    name: 'Титановая Банка',
    subtitle: 'Бронированный титановый корпус · 12 ударов',
    description:
      'Бронированная банка ZIORDR с неоновыми швами. Повышенный шанс выбить 1–2 Оретмика, редкую рамку или тему.',
    tapsRequired: 12,
    tokenPrice: 120,
    baseEur: 9.99,
    rareHint: 'Шанс на 1–2 Оретмика и редкий лут (~36%)',
    accentHex: '#6366F1',
    badgeText: 'Ультра',
  },
];

export function getGlassJarSpec(tier: JarTierId): GlassJarSpec {
  return GLASS_JARS.find((j) => j.tier === tier) ?? GLASS_JARS[0];
}

export interface LuckBoosterOffer {
  id: string;
  name: string;
  subtitle: string;
  luckGain: number;
  tokenPrice: number;
  baseEur: number;
  iconKey: string;
  badgeText: string;
}

export const LUCK_BOOSTERS: LuckBoosterOffer[] = [
  {
    id: 'luck-clover-2',
    name: 'Лист Клевера (+2% Удачи)',
    subtitle: 'Мягкое усиление шансов в сундуках и банках',
    luckGain: 2,
    tokenPrice: 16,
    baseEur: 1.29,
    iconKey: 'clover',
    badgeText: '+2% Удача',
  },
  {
    id: 'luck-elixir-6',
    name: 'Эликсир Везения (+6% Удачи)',
    subtitle: 'Выгодный бустер перед открытием серии сундуков',
    luckGain: 6,
    tokenPrice: 38,
    baseEur: 2.49,
    iconKey: 'elixir',
    badgeText: '+6% Удача',
  },
  {
    id: 'luck-golden-15',
    name: 'Золотой Четырёхлистник (+15% Удачи)',
    subtitle: 'Мощный скачок удачи вплоть до лимита +50%',
    luckGain: 15,
    tokenPrice: 85,
    baseEur: 4.99,
    iconKey: 'clover-gold',
    badgeText: '+15% Удача',
  },
];

export interface SocialCreditLuckExchangeOption {
  id: string;
  label: string;
  socialCreditCost: number;
  luckGain: number;
}

export const SOCIAL_CREDIT_LUCK_EXCHANGE: SocialCreditLuckExchangeOption[] = [
  {
    id: 'sc-to-luck-2',
    label: '+2% Удачи',
    socialCreditCost: 40,
    luckGain: 2,
  },
  {
    id: 'sc-to-luck-9',
    label: '+9% Удачи',
    socialCreditCost: 160,
    luckGain: 9,
  },
];

export interface LootInventoryState {
  luckPercent: number;
  chests: Record<ChestTierId, number>;
  jars: Record<JarTierId, number>;
  promoFreeLuckMinusClaimed: boolean;
  promoFreeLuckMinusDeadline: number;
  promoAnthropicDeadline: number;
  promoBananaDeadline: number;
  promoBananaClaimedCount: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function createFreshLootInventory(now = Date.now()): LootInventoryState {
  return {
    luckPercent: DEFAULT_LUCK_PERCENT,
    chests: {
      bronze: 0,
      silver: 0,
      legendary: 0,
      banana: 0,
      chinese: 0,
      turkish: 0,
      kazakh: 0,
      spanish: 0,
      italian: 0,
      polish: 0,
      german: 0,
      greek: 0,
      portuguese: 0,
      romanian: 0,
      mongolian: 0,
      uzbek: 0,
      japanese: 0,
      malaysian: 0,
      indonesian: 0,
      panamanian: 0,
    },
    jars: {
      plain: 0,
      dense: 0,
      tinted: 0,
      titanium: 0,
    },
    promoFreeLuckMinusClaimed: false,
    promoFreeLuckMinusDeadline: now + 3 * DAY_MS,
    promoAnthropicDeadline: now + 7 * DAY_MS,
    promoBananaDeadline: now + 1 * DAY_MS,
    promoBananaClaimedCount: 0,
  };
}

export function getLuckInventoryStorageKey(profileId: string): string {
  return `oretm_ai_luck_inventory_v1_${profileId}`;
}

export function loadLuckAndInventoryForProfile(
  profileId: string
): LootInventoryState {
  const now = Date.now();
  const fallback = createFreshLootInventory(now);
  try {
    const raw = localStorage.getItem(getLuckInventoryStorageKey(profileId));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LootInventoryState>;
    const sanitizeCount = (n: unknown) =>
      typeof n === 'number' && Number.isFinite(n)
        ? Math.max(0, Math.min(999, Math.trunc(n)))
        : 0;
    const sanitizeDeadline = (n: unknown, defaultVal: number) =>
      typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : defaultVal;

    return {
      luckPercent:
        typeof parsed.luckPercent === 'number'
          ? clampLuck(parsed.luckPercent)
          : DEFAULT_LUCK_PERCENT,
      chests: {
        bronze: sanitizeCount(parsed.chests?.bronze),
        silver: sanitizeCount(parsed.chests?.silver),
        legendary: sanitizeCount(parsed.chests?.legendary),
        banana: sanitizeCount(parsed.chests?.banana),
        chinese: sanitizeCount(parsed.chests?.chinese),
        turkish: sanitizeCount(parsed.chests?.turkish),
        kazakh: sanitizeCount(parsed.chests?.kazakh),
        spanish: sanitizeCount(parsed.chests?.spanish),
        italian: sanitizeCount(parsed.chests?.italian),
        polish: sanitizeCount(parsed.chests?.polish),
        german: sanitizeCount(parsed.chests?.german),
        greek: sanitizeCount(parsed.chests?.greek),
        portuguese: sanitizeCount(parsed.chests?.portuguese),
        romanian: sanitizeCount(parsed.chests?.romanian),
        mongolian: sanitizeCount(parsed.chests?.mongolian),
        uzbek: sanitizeCount(parsed.chests?.uzbek),
        japanese: sanitizeCount(parsed.chests?.japanese),
        malaysian: sanitizeCount(parsed.chests?.malaysian),
        indonesian: sanitizeCount(parsed.chests?.indonesian),
        panamanian: sanitizeCount(parsed.chests?.panamanian),
      },
      jars: {
        plain: sanitizeCount(parsed.jars?.plain),
        dense: sanitizeCount(parsed.jars?.dense),
        tinted: sanitizeCount(parsed.jars?.tinted),
        titanium: sanitizeCount(parsed.jars?.titanium),
      },
      promoFreeLuckMinusClaimed: Boolean(parsed.promoFreeLuckMinusClaimed),
      promoFreeLuckMinusDeadline: sanitizeDeadline(
        parsed.promoFreeLuckMinusDeadline,
        fallback.promoFreeLuckMinusDeadline
      ),
      promoAnthropicDeadline: sanitizeDeadline(
        parsed.promoAnthropicDeadline,
        fallback.promoAnthropicDeadline
      ),
      promoBananaDeadline: sanitizeDeadline(
        parsed.promoBananaDeadline,
        fallback.promoBananaDeadline
      ),
      promoBananaClaimedCount: sanitizeCount(parsed.promoBananaClaimedCount),
    };
  } catch {
    return fallback;
  }
}

export function saveLuckAndInventoryForProfile(
  profileId: string,
  state: LootInventoryState
): void {
  try {
    localStorage.setItem(
      getLuckInventoryStorageKey(profileId),
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage quota errors
  }
}

const JAR_RARE_TITLES = [
  'Коллекционер стекла',
  'Хранитель хрусталя',
  'Искатель удачи',
  'Секретный алхимик',
  'Мастер ZIORDR',
  'Сокрушитель Титана',
];

const JAR_RARE_THEMES: Array<{ id: string; name: string }> = [
  { id: 'nitro-amethyst', name: 'Аметистовый Нитро' },
  { id: 'nitro-cyber-neon', name: 'Неон Найт-Сити' },
  { id: 'nitro-winter-tale', name: 'Зимняя Сказка' },
  { id: 'nitro-titanium-forge', name: 'Титановая Кузница' },
];

const JAR_FRAMES: AvatarFrameId[] = [
  'winter-frost',
  'anthropic-ember',
  'cosmic-aurora',
  'emerald-dragon',
  'cyber-prism',
  'snowflake-crystal',
  'titanium-core',
  'eclipse-prism',
];

export function rollJarLoot(
  tier: JarTierId,
  existingFrames: AvatarFrameId[],
  existingTitles: string[],
  luckPercent = 0
): JarDropSummary {
  const factor = getLuckDropFactor(luckPercent);
  const spec = getGlassJarSpec(tier);
  const randInt = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  // Consolation roll in cheap jars: "Пусто / +1 Жетон"
  if (tier === 'plain' && Math.random() < 0.32 / Math.max(0.85, factor)) {
    return {
      jarTier: tier,
      jarName: spec.name,
      tokens: 1,
      socialCredit: randInt(1, 3),
      anthropics: 0,
      oretmiki: 0,
      luckDelta: 0,
      crownUnlocked: false,
      rarityLabel: 'Пусто · +1 Жетон',
      isEmptyConsolation: true,
    };
  }
  if (tier === 'dense' && Math.random() < 0.15 / Math.max(0.85, factor)) {
    return {
      jarTier: tier,
      jarName: spec.name,
      tokens: 1,
      socialCredit: randInt(2, 5),
      anthropics: 0,
      oretmiki: 0,
      luckDelta: 0,
      crownUnlocked: false,
      rarityLabel: 'Пусто · +1 Жетон',
      isEmptyConsolation: true,
    };
  }

  const baseTokens =
    tier === 'plain'
      ? randInt(1, 3)
      : tier === 'dense'
      ? randInt(2, 5)
      : tier === 'tinted'
      ? randInt(3, 7)
      : randInt(5, 10);

  const tokens = Math.max(
    tier === 'titanium' ? 4 : 1,
    Math.min(
      tier === 'titanium' ? 12 : tier === 'tinted' ? 8 : 6,
      Math.round(baseTokens * (factor >= 1 ? 1 + (factor - 1) * 0.22 : factor))
    )
  );

  const baseSc =
    tier === 'plain'
      ? randInt(3, 8)
      : tier === 'dense'
      ? randInt(7, 15)
      : tier === 'tinted'
      ? randInt(12, 24)
      : randInt(18, 38);
  const socialCredit = Math.max(2, Math.round(baseSc * Math.max(0.8, factor)));

  const anthropics =
    tier === 'plain'
      ? Math.random() < 0.16 * factor
        ? 1
        : 0
      : tier === 'dense'
      ? Math.random() < 0.38 * factor
        ? randInt(1, 2)
        : 0
      : tier === 'tinted'
      ? randInt(2, 4)
      : randInt(3, 6);

  const oretmiki =
    tier === 'plain'
      ? Math.random() < 0.04 * factor
        ? 1
        : 0
      : tier === 'dense'
      ? Math.random() < 0.1 * factor
        ? 1
        : 0
      : tier === 'tinted'
      ? Math.random() < 0.2 * factor
        ? 1
        : 0
      : Math.random() < Math.min(0.55, 0.38 * factor)
      ? Math.random() < 0.18
        ? 2
        : 1
      : 0;

  const luckChance =
    tier === 'plain'
      ? 0.12 * factor
      : tier === 'dense'
      ? 0.22 * factor
      : tier === 'tinted'
      ? 0.3 * factor
      : 0.42 * factor;
  const luckDelta =
    Math.random() < Math.min(0.6, luckChance)
      ? tier === 'plain' || tier === 'dense'
        ? 1
        : tier === 'tinted'
        ? randInt(1, 2)
        : randInt(1, 3)
      : 0;

  let title: string | undefined;
  let frameId: AvatarFrameId | undefined;
  let profileThemeId: string | undefined;
  let profileThemeName: string | undefined;
  let crownUnlocked = false;

  const cosmeticRoll = Math.random();
  const cosmeticThreshold =
    tier === 'plain'
      ? Math.min(0.16, 0.1 * factor)
      : tier === 'dense'
      ? Math.min(0.32, 0.22 * factor)
      : tier === 'tinted'
      ? Math.min(0.4, 0.28 * factor)
      : Math.min(0.48, 0.36 * factor);

  if (cosmeticRoll < cosmeticThreshold) {
    const missingFrames = JAR_FRAMES.filter((f) => !existingFrames.includes(f));
    const missingTitles = JAR_RARE_TITLES.filter(
      (t) => !existingTitles.includes(t)
    );

    if (tier === 'titanium' && Math.random() < 0.14 * factor) {
      crownUnlocked = true;
    } else if (tier === 'tinted' && Math.random() < 0.08 * factor) {
      crownUnlocked = true;
    } else if (missingFrames.length > 0 && Math.random() < 0.48) {
      frameId = missingFrames[Math.floor(Math.random() * missingFrames.length)];
    } else if (missingTitles.length > 0) {
      title = missingTitles[Math.floor(Math.random() * missingTitles.length)];
    } else if (tier !== 'plain') {
      const picked =
        JAR_RARE_THEMES[Math.floor(Math.random() * JAR_RARE_THEMES.length)];
      profileThemeId = picked.id;
      profileThemeName = picked.name;
    }
  }

  const rarityLabel =
    tier === 'titanium'
      ? 'Титановый трофей'
      : crownUnlocked || profileThemeId || frameId || title
      ? 'Редкая находка'
      : luckDelta >= 2
      ? 'Удачный осколок'
      : 'Хрустальный дроп';

  return {
    jarTier: tier,
    jarName: spec.name,
    tokens,
    socialCredit,
    anthropics,
    oretmiki,
    luckDelta,
    title,
    frameId,
    profileThemeId,
    profileThemeName,
    crownUnlocked,
    rarityLabel,
  };
}

export function mergeChestDropSummary(
  drops: ChestDropSummary[]
): ChestDropSummary {
  const first = drops[0];
  return drops.reduce<ChestDropSummary>(
    (acc, d) => ({
      chestName:
        drops.length > 1
          ? `${first.chestName} x${drops.length}`
          : first.chestName,
      chestTier: first.chestTier,
      tokens: acc.tokens + d.tokens,
      socialCredit: acc.socialCredit + d.socialCredit,
      anthropics: acc.anthropics + d.anthropics,
      oretmiki: (acc.oretmiki ?? 0) + (d.oretmiki ?? 0),
      luckDelta: (acc.luckDelta ?? 0) + (d.luckDelta ?? 0),
      title: acc.title ?? d.title,
      frameId: acc.frameId ?? d.frameId,
      profileThemeId: acc.profileThemeId ?? d.profileThemeId,
      profileThemeName: acc.profileThemeName ?? d.profileThemeName,
      ornamentId: acc.ornamentId ?? d.ornamentId,
      ornamentName: acc.ornamentName ?? d.ornamentName,
      crownUnlocked: Boolean(acc.crownUnlocked || d.crownUnlocked),
      isEmptyConsolation: drops.length === 1 ? d.isEmptyConsolation : false,
    }),
    {
      chestName: first?.chestName ?? 'Сундук',
      chestTier: first?.chestTier,
      tokens: 0,
      socialCredit: 0,
      anthropics: 0,
      oretmiki: 0,
      luckDelta: 0,
    }
  );
}
