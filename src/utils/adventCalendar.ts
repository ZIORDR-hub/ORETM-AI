import type { AppFontFamily, BubbleStyleOption } from '../types/chat';
import type { AvatarFrameId, ChestTierId } from './winterEventPass';

export type AdventRewardKind =
  | 'tokens'
  | 'chest'
  | 'frame'
  | 'title'
  | 'ornament'
  | 'nickname-color'
  | 'profile-theme'
  | 'chat-bg'
  | 'bubble-style'
  | 'font'
  | 'plus-trial';

export interface AdventDayReward {
  day: number;
  kind: AdventRewardKind;
  title: string;
  subtitle: string;
  iconKey: string;
  amount?: number;
  chestTier?: ChestTierId;
  frameId?: AvatarFrameId;
  bubbleStyle?: BubbleStyleOption;
  fontFamily?: AppFontFamily;
  targetId?: string;
  itemId?: string;
  trialDurationMs?: number;
  oretmikBonus?: number;
}

export const ADVENT_PLUS_TRIAL_MS = 24 * 60 * 60 * 1000;

export const ADVENT_DAYS: AdventDayReward[] = [
  {
    day: 1,
    kind: 'tokens',
    title: '+2 Жетона',
    subtitle: 'Новогодний старт декабря',
    iconKey: 'tokens',
    amount: 2,
  },
  {
    day: 2,
    kind: 'chest',
    title: 'Бронзовый сундук',
    subtitle: 'Жетоны и Социальный Кредит внутри',
    iconKey: 'chest-bronze',
    chestTier: 'bronze',
  },
  {
    day: 3,
    kind: 'nickname-color',
    title: 'Золотой никнейм',
    subtitle: 'Переливающийся золотой цвет имени',
    iconKey: 'crown',
    targetId: 'nick-gold',
    itemId: 'nick:nick-gold',
  },
  {
    day: 4,
    kind: 'frame',
    title: 'Рамка «Зимний Иней»',
    subtitle: 'Морозное сияние вокруг аватара',
    iconKey: 'frost',
    frameId: 'winter-frost',
    itemId: 'frame:winter-frost',
  },
  {
    day: 5,
    kind: 'tokens',
    title: '+2 Жетона',
    subtitle: 'На генерации фото и сундуки',
    iconKey: 'tokens',
    amount: 2,
  },
  {
    day: 6,
    kind: 'title',
    title: 'Титул «Легенда Декабря»',
    subtitle: 'Лимитированный зимний бейдж профиля',
    iconKey: 'advent',
    targetId: 'Легенда Декабря',
    itemId: 'title:december-legend',
  },
  {
    day: 7,
    kind: 'chest',
    title: 'Серебряный сундук',
    subtitle: 'Повышенный шанс редкой награды',
    iconKey: 'chest-silver',
    chestTier: 'silver',
  },
  {
    day: 8,
    kind: 'ornament',
    title: 'Кошачьи Ушки',
    subtitle: 'Праздничный аксессуар для аватарки',
    iconKey: 'cat-ears',
    targetId: 'cat-ears',
    itemId: 'ornament:cat-ears',
  },
  {
    day: 9,
    kind: 'tokens',
    title: '+3 Жетона и +1 Оретмик',
    subtitle: 'Бонус середины недели',
    iconKey: 'oretmik',
    amount: 3,
    oretmikBonus: 1,
  },
  {
    day: 10,
    kind: 'chat-bg',
    title: 'Фон «Звёздная Пыль»',
    subtitle: 'Космическое мерцание в окне чата',
    iconKey: 'star',
    targetId: 'starlight-dust',
    itemId: 'chatbg:starlight-dust',
  },
  {
    day: 11,
    kind: 'frame',
    title: 'Рамка «Кибер-Призма»',
    subtitle: 'Неоновая рамка цифрового стиля',
    iconKey: 'cyber',
    frameId: 'cyber-prism',
    itemId: 'frame:cyber-prism',
  },
  {
    day: 12,
    kind: 'chest',
    title: 'Бронзовый сундук',
    subtitle: 'Свежий лут декабрьского дня',
    iconKey: 'chest-bronze',
    chestTier: 'bronze',
  },
  {
    day: 13,
    kind: 'nickname-color',
    title: 'Алмазный никнейм',
    subtitle: 'Ледяной переливающийся градиент имени',
    iconKey: 'gem',
    targetId: 'nick-diamond',
    itemId: 'nick:nick-diamond',
  },
  {
    day: 14,
    kind: 'font',
    title: 'Шрифт «Рукописный (Caveat)»',
    subtitle: 'Красивый зимний каллиграфический шрифт + 1 Ж.',
    iconKey: 'style',
    fontFamily: 'handwritten',
    amount: 1,
    itemId: 'font:handwritten',
  },
  {
    day: 15,
    kind: 'bubble-style',
    title: 'Пузыри «Стекло»',
    subtitle: 'Матовый эффект Liquid Glass в чате',
    iconKey: 'jar-plain',
    bubbleStyle: 'glass',
    itemId: 'bubble:glass',
  },
  {
    day: 16,
    kind: 'title',
    title: 'Титул «Мастер Нейросетей»',
    subtitle: 'Звание эксперта ORETM AI',
    iconKey: 'brain',
    targetId: 'Мастер Нейросетей',
    itemId: 'title:neural-master',
  },
  {
    day: 17,
    kind: 'chest',
    title: 'Серебряный сундук',
    subtitle: 'Ценный зимний трофей',
    iconKey: 'chest-silver',
    chestTier: 'silver',
  },
  {
    day: 18,
    kind: 'ornament',
    title: 'Нимб Ангела',
    subtitle: 'Сияющий аксессуар поверх аватарки',
    iconKey: 'halo',
    targetId: 'angel-halo',
    itemId: 'ornament:angel-halo',
  },
  {
    day: 19,
    kind: 'profile-theme',
    title: 'Тема «Зимняя Сказка»',
    subtitle: 'Nitro-баннер с северным сиянием',
    iconKey: 'frost',
    targetId: 'nitro-winter-tale',
    itemId: 'theme:nitro-winter-tale',
  },
  {
    day: 20,
    kind: 'tokens',
    title: '+4 Жетона и +1 Оретмик',
    subtitle: 'Предрождественский запас энергии',
    iconKey: 'oretmik',
    amount: 4,
    oretmikBonus: 1,
  },
  {
    day: 21,
    kind: 'frame',
    title: 'Рамка «Кристалл Снега»',
    subtitle: 'Эпическая снежная оправа аватара',
    iconKey: 'gem',
    frameId: 'snowflake-crystal',
    itemId: 'frame:snowflake-crystal',
  },
  {
    day: 22,
    kind: 'nickname-color',
    title: 'Радужный никнейм',
    subtitle: 'Легендарный радужный перелив имени',
    iconKey: 'rainbow',
    targetId: 'nick-rainbow',
    itemId: 'nick:nick-rainbow',
  },
  {
    day: 23,
    kind: 'chat-bg',
    title: 'Фон «Изумрудная Матрица»',
    subtitle: 'Атмосферный изумрудный фон переписки',
    iconKey: 'emerald',
    targetId: 'emerald-matrix',
    itemId: 'chatbg:emerald-matrix',
  },
  {
    day: 24,
    kind: 'chest',
    title: 'Легендарный ZIORDR',
    subtitle: 'Главный предфинальный сундук сезона',
    iconKey: 'chest-legendary',
    chestTier: 'legendary',
  },
  {
    day: 25,
    kind: 'plus-trial',
    title: 'ORETM Plus на 1 день!',
    subtitle: 'Plus-тариф + 5 Жетонов и +1 Оретмик',
    iconKey: 'vip',
    amount: 5,
    oretmikBonus: 1,
    trialDurationMs: ADVENT_PLUS_TRIAL_MS,
  },
];

export interface AdventCalendarState {
  year: number;
  claimedDays: number[];
  plusTrialExpiresAt: number | null;
}

export function isAdventCalendarVisible(now: Date = new Date()): boolean {
  return now.getMonth() === 11 && now.getDate() >= 1 && now.getDate() <= 25;
}

export function getAdventAvailableMaxDay(now: Date = new Date()): number {
  if (!isAdventCalendarVisible(now)) return 0;
  return Math.min(25, Math.max(1, now.getDate()));
}

export function getAdventStorageKey(profileId: string): string {
  return `oretm_ai_advent_v1_${profileId}`;
}

export function createFreshAdventState(
  year = new Date().getFullYear()
): AdventCalendarState {
  return {
    year,
    claimedDays: [],
    plusTrialExpiresAt: null,
  };
}

export function loadAdventStateForProfile(
  profileId: string
): AdventCalendarState {
  const currentYear = new Date().getFullYear();
  const fresh = createFreshAdventState(currentYear);
  try {
    const raw = localStorage.getItem(getAdventStorageKey(profileId));
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<AdventCalendarState>;
    if (typeof parsed.year === 'number' && parsed.year !== currentYear) {
      return fresh;
    }
    const claimedDays = Array.isArray(parsed.claimedDays)
      ? Array.from(
          new Set(
            parsed.claimedDays.filter(
              (d): d is number => typeof d === 'number' && d >= 1 && d <= 25
            )
          )
        ).sort((a, b) => a - b)
      : [];
    const plusTrialExpiresAt =
      typeof parsed.plusTrialExpiresAt === 'number' &&
      Number.isFinite(parsed.plusTrialExpiresAt)
        ? parsed.plusTrialExpiresAt
        : null;
    return {
      year: currentYear,
      claimedDays,
      plusTrialExpiresAt,
    };
  } catch {
    return fresh;
  }
}

export function saveAdventStateForProfile(
  profileId: string,
  state: AdventCalendarState
): void {
  try {
    localStorage.setItem(getAdventStorageKey(profileId), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
