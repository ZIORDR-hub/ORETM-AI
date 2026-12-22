import type { AnimatedBgId, JarTierId } from '../types/chat';
import type { AvatarFrameId, ChestTierId } from './winterEventPass';

export const SEASON1_PASS_VERSION = 1;
export const SEASON1_TITLE = 'СЕЗОН 1: ПРОБУЖДЕНИЕ ORETM';
export const SEASON1_SUBTITLE = 'Боевой пропуск · 30 уровней наград, квестов и финал Чемпиона';
export const SEASON1_MAX_LEVEL = 30;
export const SEASON1_XP_PER_LEVEL = 100;
export const SEASON1_MAX_XP = SEASON1_MAX_LEVEL * SEASON1_XP_PER_LEVEL; // 3000 XP
export const SEASON1_PREMIUM_COST_TOKENS = 45;
export const SEASON1_DAILY_XP_BONUS = 65;

export type Season1QuestId =
  | 'ai_chat_3'
  | 'ai_chat_15'
  | 'minigame_1'
  | 'open_loot_1'
  | 'open_loot_5'
  | 'quiz_win_1'
  | 'freiberg_visit_1';

export type Season1RewardKind =
  | 'tokens'
  | 'oretmiki'
  | 'social_credit'
  | 'luck'
  | 'chest'
  | 'jar'
  | 'frame'
  | 'title'
  | 'animated_bg'
  | 'finale_bundle';

export interface Season1RewardItem {
  kind: Season1RewardKind;
  label: string;
  shortLabel: string;
  amount?: number;
  chestTier?: ChestTierId;
  jarTier?: JarTierId;
  frameId?: AvatarFrameId;
  titleValue?: string;
  animatedBgId?: AnimatedBgId;
  rarity: 'common' | 'rare' | 'epic' | 'mythic' | 'legendary' | 'exclusive';
}

export interface Season1LevelSpec {
  level: number;
  requiredXp: number;
  freeReward: Season1RewardItem;
  premiumReward: Season1RewardItem;
  isMilestone?: boolean;
}

export interface Season1QuestSpec {
  id: Season1QuestId;
  category: 'daily' | 'seasonal';
  title: string;
  description: string;
  target: number;
  rewardXp: number;
  rewardTokens?: number;
}

export interface Season1PassState {
  xp: number;
  premiumUnlocked: boolean;
  claimedFreeLevels: number[];
  claimedPremiumLevels: number[];
  lastDailyGiftDate: string | null;
  dailyDateKey: string;
  dailyQuestProgress: Partial<Record<Season1QuestId, number>>;
  dailyQuestClaimed: Partial<Record<Season1QuestId, boolean>>;
  seasonalQuestProgress: Partial<Record<Season1QuestId, number>>;
  seasonalQuestClaimed: Partial<Record<Season1QuestId, boolean>>;
}

export const SEASON1_QUESTS: Season1QuestSpec[] = [
  {
    id: 'ai_chat_3',
    category: 'daily',
    title: 'Задай 3 вопроса ИИ',
    description: 'Отправь 3 сообщения или запроса к ORETM AI в чате',
    target: 3,
    rewardXp: 110,
    rewardTokens: 1,
  },
  {
    id: 'minigame_1',
    category: 'daily',
    title: 'Сыграй в мини-игру',
    description: 'Сыграй раунд в Игровом зале чата или Викторину',
    target: 1,
    rewardXp: 95,
  },
  {
    id: 'open_loot_1',
    category: 'daily',
    title: 'Открой сундук или банку',
    description: 'Открой любой сундук или разбей стеклянную банку',
    target: 1,
    rewardXp: 100,
  },
  {
    id: 'quiz_win_1',
    category: 'daily',
    title: 'Победа в Викторине',
    description: 'Заверши раунд Викторины знаний с победой',
    target: 1,
    rewardXp: 135,
    rewardTokens: 1,
  },
  {
    id: 'ai_chat_15',
    category: 'seasonal',
    title: 'Мастер диалога (15 запросов)',
    description: 'Проведи 15 запросов в чате с ORETM AI за Сезон 1',
    target: 15,
    rewardXp: 350,
    rewardTokens: 3,
  },
  {
    id: 'open_loot_5',
    category: 'seasonal',
    title: 'Охотник за лутом (5 шт.)',
    description: 'Открой 5 сундуков или банок любого тира за Сезон 1',
    target: 5,
    rewardXp: 320,
    rewardTokens: 2,
  },
  {
    id: 'freiberg_visit_1',
    category: 'seasonal',
    title: 'Улицы Фрайберга',
    description: 'Запусти мини-игру ORETM: Freiberg Quest и изучи город',
    target: 1,
    rewardXp: 260,
    rewardTokens: 2,
  },
];

export const SEASON1_LEVELS: Season1LevelSpec[] = [
  {
    level: 1,
    requiredXp: 100,
    freeReward: { kind: 'tokens', label: '+2 Жетона', shortLabel: '+2 ж.', amount: 2, rarity: 'common' },
    premiumReward: { kind: 'tokens', label: '+5 Жетонов', shortLabel: '+5 ж.', amount: 5, rarity: 'rare' },
  },
  {
    level: 2,
    requiredXp: 200,
    freeReward: { kind: 'social_credit', label: '+10 Соц. Кредита', shortLabel: '+10 信', amount: 10, rarity: 'common' },
    premiumReward: { kind: 'oretmiki', label: '+1 Оретмик', shortLabel: '+1 Ор.', amount: 1, rarity: 'rare' },
  },
  {
    level: 3,
    requiredXp: 300,
    freeReward: { kind: 'jar', label: 'Обычная банка', shortLabel: 'Банка', jarTier: 'plain', rarity: 'common' },
    premiumReward: { kind: 'chest', label: 'Бронзовый сундук', shortLabel: 'Бронза', chestTier: 'bronze', rarity: 'rare' },
  },
  {
    level: 4,
    requiredXp: 400,
    freeReward: { kind: 'luck', label: '+1% Удачи', shortLabel: '+1% 🍀', amount: 1, rarity: 'common' },
    premiumReward: { kind: 'tokens', label: '+6 Жетонов', shortLabel: '+6 ж.', amount: 6, rarity: 'rare' },
  },
  {
    level: 5,
    requiredXp: 500,
    isMilestone: true,
    freeReward: { kind: 'chest', label: 'Бронзовый сундук', shortLabel: 'Бронза', chestTier: 'bronze', rarity: 'rare' },
    premiumReward: { kind: 'oretmiki', label: '+2 Оретмика', shortLabel: '+2 Ор.', amount: 2, rarity: 'epic' },
  },
  {
    level: 6,
    requiredXp: 600,
    freeReward: { kind: 'tokens', label: '+2 Жетона', shortLabel: '+2 ж.', amount: 2, rarity: 'common' },
    premiumReward: { kind: 'jar', label: 'Плотная банка', shortLabel: 'Плот. банка', jarTier: 'dense', rarity: 'rare' },
  },
  {
    level: 7,
    requiredXp: 700,
    freeReward: { kind: 'social_credit', label: '+15 Соц. Кредита', shortLabel: '+15 信', amount: 15, rarity: 'common' },
    premiumReward: { kind: 'luck', label: '+2% Удачи', shortLabel: '+2% 🍀', amount: 2, rarity: 'epic' },
  },
  {
    level: 8,
    requiredXp: 800,
    freeReward: { kind: 'tokens', label: '+3 Жетона', shortLabel: '+3 ж.', amount: 3, rarity: 'rare' },
    premiumReward: { kind: 'chest', label: 'Серебряный сундук', shortLabel: 'Серебро', chestTier: 'silver', rarity: 'epic' },
  },
  {
    level: 9,
    requiredXp: 900,
    freeReward: { kind: 'jar', label: 'Плотная банка', shortLabel: 'Плот. банка', jarTier: 'dense', rarity: 'rare' },
    premiumReward: { kind: 'tokens', label: '+8 Жетонов', shortLabel: '+8 ж.', amount: 8, rarity: 'epic' },
  },
  {
    level: 10,
    requiredXp: 1000,
    isMilestone: true,
    freeReward: { kind: 'oretmiki', label: '+1 Оретмик', shortLabel: '+1 Ор.', amount: 1, rarity: 'epic' },
    premiumReward: { kind: 'chest', label: 'Банановый сундук', shortLabel: 'Банан', chestTier: 'banana', rarity: 'mythic' },
  },
  {
    level: 11,
    requiredXp: 1100,
    freeReward: { kind: 'tokens', label: '+3 Жетона', shortLabel: '+3 ж.', amount: 3, rarity: 'common' },
    premiumReward: { kind: 'social_credit', label: '+30 Соц. Кредита', shortLabel: '+30 信', amount: 30, rarity: 'rare' },
  },
  {
    level: 12,
    requiredXp: 1200,
    freeReward: { kind: 'luck', label: '+1% Удачи', shortLabel: '+1% 🍀', amount: 1, rarity: 'rare' },
    premiumReward: { kind: 'oretmiki', label: '+2 Оретмика', shortLabel: '+2 Ор.', amount: 2, rarity: 'epic' },
  },
  {
    level: 13,
    requiredXp: 1300,
    freeReward: { kind: 'social_credit', label: '+20 Соц. Кредита', shortLabel: '+20 信', amount: 20, rarity: 'rare' },
    premiumReward: { kind: 'jar', label: 'Тонированная банка', shortLabel: 'Тон. банка', jarTier: 'tinted', rarity: 'epic' },
  },
  {
    level: 14,
    requiredXp: 1400,
    freeReward: { kind: 'tokens', label: '+4 Жетона', shortLabel: '+4 ж.', amount: 4, rarity: 'rare' },
    premiumReward: { kind: 'tokens', label: '+10 Жетонов', shortLabel: '+10 ж.', amount: 10, rarity: 'epic' },
  },
  {
    level: 15,
    requiredXp: 1500,
    isMilestone: true,
    freeReward: { kind: 'chest', label: 'Серебряный сундук', shortLabel: 'Серебро', chestTier: 'silver', rarity: 'epic' },
    premiumReward: {
      kind: 'frame',
      label: 'Рамка «Авангард Сезона 1»',
      shortLabel: 'Авангард',
      frameId: 'season1-vanguard',
      rarity: 'epic',
    },
  },
  {
    level: 16,
    requiredXp: 1600,
    freeReward: { kind: 'tokens', label: '+4 Жетона', shortLabel: '+4 ж.', amount: 4, rarity: 'common' },
    premiumReward: { kind: 'luck', label: '+2% Удачи', shortLabel: '+2% 🍀', amount: 2, rarity: 'epic' },
  },
  {
    level: 17,
    requiredXp: 1700,
    freeReward: { kind: 'jar', label: 'Тонированная банка', shortLabel: 'Тон. банка', jarTier: 'tinted', rarity: 'rare' },
    premiumReward: { kind: 'oretmiki', label: '+3 Оретмика', shortLabel: '+3 Ор.', amount: 3, rarity: 'mythic' },
  },
  {
    level: 18,
    requiredXp: 1800,
    freeReward: { kind: 'social_credit', label: '+25 Соц. Кредита', shortLabel: '+25 信', amount: 25, rarity: 'rare' },
    premiumReward: { kind: 'chest', label: 'Серебряный сундук', shortLabel: 'Серебро', chestTier: 'silver', rarity: 'epic' },
  },
  {
    level: 19,
    requiredXp: 1900,
    freeReward: { kind: 'tokens', label: '+5 Жетонов', shortLabel: '+5 ж.', amount: 5, rarity: 'rare' },
    premiumReward: { kind: 'tokens', label: '+12 Жетонов', shortLabel: '+12 ж.', amount: 12, rarity: 'mythic' },
  },
  {
    level: 20,
    requiredXp: 2000,
    isMilestone: true,
    freeReward: { kind: 'oretmiki', label: '+2 Оретмика', shortLabel: '+2 Ор.', amount: 2, rarity: 'epic' },
    premiumReward: { kind: 'jar', label: 'Титановая банка', shortLabel: 'Титан банка', jarTier: 'titanium', rarity: 'legendary' },
  },
  {
    level: 21,
    requiredXp: 2100,
    freeReward: { kind: 'luck', label: '+2% Удачи', shortLabel: '+2% 🍀', amount: 2, rarity: 'rare' },
    premiumReward: { kind: 'social_credit', label: '+45 Соц. Кредита', shortLabel: '+45 信', amount: 45, rarity: 'epic' },
  },
  {
    level: 22,
    requiredXp: 2200,
    freeReward: { kind: 'tokens', label: '+5 Жетонов', shortLabel: '+5 ж.', amount: 5, rarity: 'rare' },
    premiumReward: { kind: 'chest', label: 'Турецкий сундук', shortLabel: 'Турция', chestTier: 'turkish', rarity: 'mythic' },
  },
  {
    level: 23,
    requiredXp: 2300,
    freeReward: { kind: 'chest', label: 'Серебряный сундук', shortLabel: 'Серебро', chestTier: 'silver', rarity: 'epic' },
    premiumReward: { kind: 'oretmiki', label: '+3 Оретмика', shortLabel: '+3 Ор.', amount: 3, rarity: 'mythic' },
  },
  {
    level: 24,
    requiredXp: 2400,
    freeReward: { kind: 'social_credit', label: '+30 Соц. Кредита', shortLabel: '+30 信', amount: 30, rarity: 'rare' },
    premiumReward: { kind: 'tokens', label: '+15 Жетонов', shortLabel: '+15 ж.', amount: 15, rarity: 'mythic' },
  },
  {
    level: 25,
    requiredXp: 2500,
    isMilestone: true,
    freeReward: { kind: 'jar', label: 'Титановая банка', shortLabel: 'Титан банка', jarTier: 'titanium', rarity: 'legendary' },
    premiumReward: { kind: 'chest', label: 'Легендарный сундук', shortLabel: 'Легендарный', chestTier: 'legendary', rarity: 'legendary' },
  },
  {
    level: 26,
    requiredXp: 2600,
    freeReward: { kind: 'tokens', label: '+6 Жетонов', shortLabel: '+6 ж.', amount: 6, rarity: 'epic' },
    premiumReward: { kind: 'luck', label: '+3% Удачи', shortLabel: '+3% 🍀', amount: 3, rarity: 'mythic' },
  },
  {
    level: 27,
    requiredXp: 2700,
    freeReward: { kind: 'oretmiki', label: '+2 Оретмика', shortLabel: '+2 Ор.', amount: 2, rarity: 'epic' },
    premiumReward: { kind: 'chest', label: 'Немецкий сундук', shortLabel: 'Германия', chestTier: 'german', rarity: 'legendary' },
  },
  {
    level: 28,
    requiredXp: 2800,
    freeReward: { kind: 'luck', label: '+2% Удачи', shortLabel: '+2% 🍀', amount: 2, rarity: 'epic' },
    premiumReward: { kind: 'oretmiki', label: '+5 Оретмиков', shortLabel: '+5 Ор.', amount: 5, rarity: 'legendary' },
  },
  {
    level: 29,
    requiredXp: 2900,
    freeReward: { kind: 'tokens', label: '+8 Жетонов', shortLabel: '+8 ж.', amount: 8, rarity: 'mythic' },
    premiumReward: { kind: 'tokens', label: '+25 Жетонов', shortLabel: '+25 ж.', amount: 25, rarity: 'legendary' },
  },
  {
    level: 30,
    requiredXp: 3000,
    isMilestone: true,
    freeReward: {
      kind: 'title',
      label: 'Титул «Ветеран Сезона 1» + Легендарный сундук',
      shortLabel: 'Ветеран S1',
      titleValue: 'Ветеран Сезона 1',
      chestTier: 'legendary',
      rarity: 'epic',
    },
    premiumReward: {
      kind: 'finale_bundle',
      label: 'ФИНАЛ: Живой фон «Неон Сезона 1» + Рамка и Титул «Чемпион Сезона 1»',
      shortLabel: 'Чемпион S1',
      frameId: 'season1-champion',
      titleValue: 'Чемпион Сезона 1',
      animatedBgId: 'season1-neon-grid',
      rarity: 'exclusive',
    },
  },
];

export function getSeason1DateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createFreshSeason1PassState(now = new Date()): Season1PassState {
  return {
    xp: 0,
    premiumUnlocked: false,
    claimedFreeLevels: [],
    claimedPremiumLevels: [],
    lastDailyGiftDate: null,
    dailyDateKey: getSeason1DateKey(now),
    dailyQuestProgress: {},
    dailyQuestClaimed: {},
    seasonalQuestProgress: {},
    seasonalQuestClaimed: {},
  };
}

export function normalizeSeason1DailyState(
  state: Season1PassState,
  todayKey = getSeason1DateKey()
): Season1PassState {
  if (state.dailyDateKey === todayKey) return state;
  return {
    ...state,
    dailyDateKey: todayKey,
    dailyQuestProgress: {},
    dailyQuestClaimed: {},
  };
}

export function getSeason1Progress(xp: number): {
  level: number;
  currentXp: number;
  xpIntoLevel: number;
  xpNeededInLevel: number;
  percentInLevel: number;
  isMaxLevel: boolean;
} {
  const clampedXp = Math.max(0, Math.min(SEASON1_MAX_XP, Math.trunc(xp)));
  const level = Math.min(SEASON1_MAX_LEVEL, Math.floor(clampedXp / SEASON1_XP_PER_LEVEL));
  const isMaxLevel = level >= SEASON1_MAX_LEVEL;
  const xpIntoLevel = isMaxLevel ? SEASON1_XP_PER_LEVEL : clampedXp % SEASON1_XP_PER_LEVEL;
  const percentInLevel = isMaxLevel
    ? 100
    : Math.max(0, Math.min(100, Math.round((xpIntoLevel / SEASON1_XP_PER_LEVEL) * 100)));
  return {
    level,
    currentXp: clampedXp,
    xpIntoLevel,
    xpNeededInLevel: SEASON1_XP_PER_LEVEL,
    percentInLevel,
    isMaxLevel,
  };
}

export function getSeason1ActionCount(
  state: Season1PassState,
  effectivePremium: boolean,
  now = new Date()
): number {
  const today = getSeason1DateKey(now);
  const norm = normalizeSeason1DailyState(state, today);
  let count = 0;

  if (norm.lastDailyGiftDate !== today) count += 1;

  for (const q of SEASON1_QUESTS) {
    const progress =
      q.category === 'daily'
        ? norm.dailyQuestProgress[q.id] ?? 0
        : norm.seasonalQuestProgress[q.id] ?? 0;
    const claimed =
      q.category === 'daily'
        ? Boolean(norm.dailyQuestClaimed[q.id])
        : Boolean(norm.seasonalQuestClaimed[q.id]);
    if (!claimed && progress >= q.target) count += 1;
  }

  const { level } = getSeason1Progress(norm.xp);
  for (const spec of SEASON1_LEVELS) {
    if (spec.level > level) continue;
    if (!norm.claimedFreeLevels.includes(spec.level)) count += 1;
    if (effectivePremium && !norm.claimedPremiumLevels.includes(spec.level)) count += 1;
  }

  return count;
}

export function getSeason1StorageKey(profileId: string): string {
  return `oretm_ai_season1_pass_v1_${profileId}`;
}

export function loadSeason1PassForProfile(profileId: string): Season1PassState {
  const today = getSeason1DateKey();
  try {
    const raw = localStorage.getItem(getSeason1StorageKey(profileId));
    if (!raw) return createFreshSeason1PassState();
    const parsed = JSON.parse(raw) as Partial<Season1PassState>;
    const base = createFreshSeason1PassState();
    const hydrated: Season1PassState = {
      xp:
        typeof parsed.xp === 'number' && Number.isFinite(parsed.xp)
          ? Math.max(0, Math.min(SEASON1_MAX_XP, Math.trunc(parsed.xp)))
          : 0,
      premiumUnlocked: Boolean(parsed.premiumUnlocked),
      claimedFreeLevels: Array.isArray(parsed.claimedFreeLevels)
        ? Array.from(
            new Set(
              parsed.claimedFreeLevels.filter(
                (n): n is number =>
                  typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= SEASON1_MAX_LEVEL
              )
            )
          )
        : [],
      claimedPremiumLevels: Array.isArray(parsed.claimedPremiumLevels)
        ? Array.from(
            new Set(
              parsed.claimedPremiumLevels.filter(
                (n): n is number =>
                  typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= SEASON1_MAX_LEVEL
              )
            )
          )
        : [],
      lastDailyGiftDate:
        typeof parsed.lastDailyGiftDate === 'string' ? parsed.lastDailyGiftDate : null,
      dailyDateKey:
        typeof parsed.dailyDateKey === 'string' ? parsed.dailyDateKey : today,
      dailyQuestProgress:
        parsed.dailyQuestProgress && typeof parsed.dailyQuestProgress === 'object'
          ? { ...base.dailyQuestProgress, ...parsed.dailyQuestProgress }
          : {},
      dailyQuestClaimed:
        parsed.dailyQuestClaimed && typeof parsed.dailyQuestClaimed === 'object'
          ? { ...base.dailyQuestClaimed, ...parsed.dailyQuestClaimed }
          : {},
      seasonalQuestProgress:
        parsed.seasonalQuestProgress && typeof parsed.seasonalQuestProgress === 'object'
          ? { ...base.seasonalQuestProgress, ...parsed.seasonalQuestProgress }
          : {},
      seasonalQuestClaimed:
        parsed.seasonalQuestClaimed && typeof parsed.seasonalQuestClaimed === 'object'
          ? { ...base.seasonalQuestClaimed, ...parsed.seasonalQuestClaimed }
          : {},
    };
    return normalizeSeason1DailyState(hydrated, today);
  } catch {
    return createFreshSeason1PassState();
  }
}

export function saveSeason1PassForProfile(
  profileId: string,
  state: Season1PassState
): void {
  try {
    localStorage.setItem(getSeason1StorageKey(profileId), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
