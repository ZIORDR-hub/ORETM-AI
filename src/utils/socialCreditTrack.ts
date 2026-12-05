import type { JarTierId } from '../types/chat';
import type { AvatarFrameId, ChestTierId } from './winterEventPass';

export interface SocialCreditTrackMilestone {
  threshold: number;
  label: string;
  rewardTitle: string;
  subtitle: string;
  iconKey: string;
  accentHex: string;
  tokens?: number;
  oretmiki?: number;
  luckDelta?: number;
  chestTier?: ChestTierId;
  chestCount?: number;
  jarTier?: JarTierId;
  titleValue?: string;
  frameId?: AvatarFrameId;
}

export const SOCIAL_CREDIT_TRACK_MILESTONES: SocialCreditTrackMilestone[] = [
  {
    threshold: 100,
    label: '100',
    rewardTitle: '+2 Жетона + Титул «Образцовый Гражданин»',
    subtitle: 'Базовый знак доверия и репутации',
    iconKey: 'tokens',
    accentHex: '#10B981',
    tokens: 2,
    titleValue: 'Образцовый Гражданин',
  },
  {
    threshold: 250,
    label: '250',
    rewardTitle: 'Обычная Банка + 1% Удачи',
    subtitle: 'Первая стеклянная банка в Инвентарь',
    iconKey: 'jar-plain',
    accentHex: '#38BDF8',
    jarTier: 'plain',
    luckDelta: 1,
  },
  {
    threshold: 500,
    label: '500',
    rewardTitle: 'Бронзовый сундук + 1% Удачи',
    subtitle: 'Первая наградная ступень за диалоги',
    iconKey: 'chest-bronze',
    accentHex: '#D97706',
    chestTier: 'bronze',
    chestCount: 1,
    luckDelta: 1,
  },
  {
    threshold: 1000,
    label: '1 000',
    rewardTitle: '+4 Жетона + 1 Оретмик + Рамка',
    subtitle: 'Рамка «Изумрудный Дракон» и 1 Оретмик',
    iconKey: 'dragon',
    accentHex: '#059669',
    tokens: 4,
    oretmiki: 1,
    frameId: 'emerald-dragon',
  },
  {
    threshold: 1750,
    label: '1 750',
    rewardTitle: 'Плотная Банка + 3 Жетона',
    subtitle: 'Усиленная банка с шансом на кастомизацию',
    iconKey: 'jar-dense',
    accentHex: '#14B8A6',
    jarTier: 'dense',
    tokens: 3,
  },
  {
    threshold: 2500,
    label: '2 500',
    rewardTitle: 'Китайский Сундук + 2% Удачи',
    subtitle: 'Подарок Поднебесной с редкими призами',
    iconKey: 'chest-chinese',
    accentHex: '#DC2626',
    chestTier: 'chinese',
    chestCount: 1,
    luckDelta: 2,
  },
  {
    threshold: 3500,
    label: '3 500',
    rewardTitle: 'Немецкий Сундук + 1 Оретмик',
    subtitle: 'Европейский инженерный трофей Фрайберга',
    iconKey: 'chest-german',
    accentHex: '#EAB308',
    chestTier: 'german',
    chestCount: 1,
    oretmiki: 1,
  },
  {
    threshold: 5000,
    label: '5 000',
    rewardTitle: '+6 Жетонов + 2 Оретмика + Титул',
    subtitle: 'Почётный титул «Хранитель Партии»',
    iconKey: 'trophy',
    accentHex: '#0284C7',
    tokens: 6,
    oretmiki: 2,
    titleValue: 'Хранитель Партии',
  },
  {
    threshold: 7500,
    label: '7 500',
    rewardTitle: 'Тонированная Банка + Испанский сундук',
    subtitle: 'Двойной набор контейнеров и 2% Удачи',
    iconKey: 'jar-tinted',
    accentHex: '#F97316',
    jarTier: 'tinted',
    chestTier: 'spanish',
    chestCount: 1,
    luckDelta: 2,
  },
  {
    threshold: 10000,
    label: '10 000',
    rewardTitle: 'Серебряный сундук + Титановая Банка',
    subtitle: 'Бронированная банка прямо в Инвентарь',
    iconKey: 'jar-titanium',
    accentHex: '#6366F1',
    chestTier: 'silver',
    chestCount: 1,
    jarTier: 'titanium',
  },
  {
    threshold: 15000,
    label: '15 000',
    rewardTitle: 'Греческий Сундук + 8 Жетонов + 2 Ор.',
    subtitle: 'Античный сундук мудрецов и ресурсы',
    iconKey: 'chest-greek',
    accentHex: '#0EA5E9',
    chestTier: 'greek',
    chestCount: 1,
    tokens: 8,
    oretmiki: 2,
  },
  {
    threshold: 25000,
    label: '25 000',
    rewardTitle: '+10 Жетонов + 3 Оретмика + Рамка',
    subtitle: 'Рамка «Изумрудный Зенит» Material You',
    iconKey: 'emerald',
    accentHex: '#0D9488',
    tokens: 10,
    oretmiki: 3,
    frameId: 'zenith-emerald',
  },
  {
    threshold: 35000,
    label: '35 000',
    rewardTitle: 'Итальянский Сундук + 3% Удачи',
    subtitle: 'Коллекция Возрождения и +2 Оретмика',
    iconKey: 'chest-italian',
    accentHex: '#16A34A',
    chestTier: 'italian',
    chestCount: 1,
    oretmiki: 2,
    luckDelta: 3,
  },
  {
    threshold: 50000,
    label: '50 000',
    rewardTitle: '2x Китайский Сундук + 4% Удачи + Титул',
    subtitle: 'Высший титул «Советник Партии» и лут',
    iconKey: 'chest-chinese',
    accentHex: '#B91C1C',
    chestTier: 'chinese',
    chestCount: 2,
    luckDelta: 4,
    titleValue: 'Советник Партии',
  },
  {
    threshold: 65000,
    label: '65 000',
    rewardTitle: 'Японский Сундук + 12 Жетонов + 3 Ор.',
    subtitle: 'Редкий сундук Сакуры и бонусные Оретмики',
    iconKey: 'chest-japanese',
    accentHex: '#EC4899',
    chestTier: 'japanese',
    chestCount: 1,
    tokens: 12,
    oretmiki: 3,
  },
  {
    threshold: 80000,
    label: '80 000',
    rewardTitle: '2x Титановая Банка + Рамка Авроры',
    subtitle: 'Рамка «Бархатная Аврора» и 4% Удачи',
    iconKey: 'cosmos',
    accentHex: '#A855F7',
    jarTier: 'titanium',
    oretmiki: 4,
    luckDelta: 4,
    frameId: 'velvet-aurora',
  },
  {
    threshold: 90000,
    label: '90 000',
    rewardTitle: 'Казахский + Польский сундуки + 14 Ж.',
    subtitle: 'Предфинальный сундучный арсенал',
    iconKey: 'chest-kazakh',
    accentHex: '#0284C7',
    chestTier: 'kazakh',
    chestCount: 2,
    tokens: 14,
    oretmiki: 4,
  },
  {
    threshold: 100000,
    label: '100 000',
    rewardTitle: 'Легендарный ZIORDR + Титан + 5 Ор.',
    subtitle: 'Титул «Великий Архитектор Кредита»',
    iconKey: 'chest-legendary',
    accentHex: '#F59E0B',
    chestTier: 'legendary',
    chestCount: 1,
    jarTier: 'titanium',
    oretmiki: 5,
    tokens: 15,
    titleValue: 'Великий Архитектор Кредита',
  },
];

export interface SocialCreditTrackState {
  claimedThresholds: number[];
}

export function getSocialCreditTrackStorageKey(profileId: string): string {
  return `oretm_ai_sc_track_v1_${profileId}`;
}

export function loadSocialCreditTrackForProfile(
  profileId: string
): SocialCreditTrackState {
  try {
    const raw = localStorage.getItem(getSocialCreditTrackStorageKey(profileId));
    if (!raw) return { claimedThresholds: [] };
    const parsed = JSON.parse(raw) as Partial<SocialCreditTrackState>;
    const validThresholds = new Set(
      SOCIAL_CREDIT_TRACK_MILESTONES.map((m) => m.threshold)
    );
    const claimedThresholds = Array.isArray(parsed.claimedThresholds)
      ? Array.from(
          new Set(
            parsed.claimedThresholds.filter(
              (n): n is number => typeof n === 'number' && validThresholds.has(n)
            )
          )
        )
      : [];
    return { claimedThresholds };
  } catch {
    return { claimedThresholds: [] };
  }
}

export function saveSocialCreditTrackForProfile(
  profileId: string,
  state: SocialCreditTrackState
): void {
  try {
    localStorage.setItem(
      getSocialCreditTrackStorageKey(profileId),
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage quota errors
  }
}
