import type { AvatarFrameId } from './winterEventPass';

export type FortuneRewardKind =
  | 'tokens'
  | 'oretmiki'
  | 'social_credit'
  | 'vip_10m'
  | 'anthropic'
  | 'frame'
  | 'title';

export interface FortuneSegment {
  id: string;
  label: string;
  shortLabel: string;
  iconKey: string;
  color: string;
  textColor: string;
  kind: FortuneRewardKind;
  amount: number;
  titleValue?: string;
  frameId?: AvatarFrameId;
}

export interface FortuneWheelState {
  lastFreeSpinAt: number | null;
  totalSpins: number;
  unlockedTitles: string[];
  activeTitle: string | null;
  vipPluginsUntil: number | null;
  lastPrizeLabel: string | null;
}

export const FORTUNE_FREE_COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000;
export const FORTUNE_EXTRA_SPIN_COST = 4;

export const FORTUNE_SEGMENTS: FortuneSegment[] = [
  {
    id: 'vip-10m',
    label: 'VIP-статус на 10 мин',
    shortLabel: 'VIP 10м',
    iconKey: 'vip',
    color: '#D97706',
    textColor: '#FFFFFF',
    kind: 'vip_10m',
    amount: 10 * 60 * 1000,
  },
  {
    id: 'tokens-5',
    label: '+1 жетон',
    shortLabel: '+1 ж.',
    iconKey: 'tokens',
    color: '#2563EB',
    textColor: '#FFFFFF',
    kind: 'tokens',
    amount: 1,
  },
  {
    id: 'anthropic-10',
    label: '+6 Антропиков',
    shortLabel: '+6 Ант.',
    iconKey: 'anthropic',
    color: '#C2410C',
    textColor: '#FFFFFF',
    kind: 'anthropic',
    amount: 6,
  },
  {
    id: 'credit-20',
    label: '+15 Соц. Кредита',
    shortLabel: '+15 信',
    iconKey: 'social-credit',
    color: '#059669',
    textColor: '#FFFFFF',
    kind: 'social_credit',
    amount: 15,
  },
  {
    id: 'tokens-10',
    label: '+2 жетона',
    shortLabel: '+2 ж.',
    iconKey: 'tokens',
    color: '#7C3AED',
    textColor: '#FFFFFF',
    kind: 'tokens',
    amount: 2,
  },
  {
    id: 'rare-frame',
    label: 'Редкая рамка аватарки',
    shortLabel: 'Рамка',
    iconKey: 'frame',
    color: '#0891B2',
    textColor: '#FFFFFF',
    kind: 'frame',
    amount: 1,
    frameId: 'cosmic-aurora',
  },
  {
    id: 'anthropic-20',
    label: '+12 Антропиков',
    shortLabel: '+12 Ант.',
    iconKey: 'anthropic',
    color: '#EA580C',
    textColor: '#FFFFFF',
    kind: 'anthropic',
    amount: 12,
  },
  {
    id: 'tokens-15',
    label: '+4 жетона',
    shortLabel: '+4 ж.',
    iconKey: 'tokens',
    color: '#DC2626',
    textColor: '#FFFFFF',
    kind: 'tokens',
    amount: 4,
  },
  {
    id: 'title-legend',
    label: 'Титул «Легенда ZIORDR»',
    shortLabel: 'Легенда',
    iconKey: 'title',
    color: '#DB2777',
    textColor: '#FFFFFF',
    kind: 'title',
    amount: 1,
    titleValue: 'Легенда ZIORDR',
  },
  {
    id: 'oretmiki-3',
    label: '+1 Оретмик',
    shortLabel: '+1 Ор.',
    iconKey: 'oretmik',
    color: '#1D4ED8',
    textColor: '#FFFFFF',
    kind: 'oretmiki',
    amount: 1,
  },
  {
    id: 'title-sponsor',
    label: 'Титул «Почётный спонсор»',
    shortLabel: 'Спонсор',
    iconKey: 'title',
    color: '#4F46E5',
    textColor: '#FFFFFF',
    kind: 'title',
    amount: 1,
    titleValue: 'Почётный спонсор',
  },
];

export function createFreshFortuneWheelState(): FortuneWheelState {
  return {
    lastFreeSpinAt: null,
    totalSpins: 0,
    unlockedTitles: [],
    activeTitle: null,
    vipPluginsUntil: null,
    lastPrizeLabel: null,
  };
}

export function getFortuneWheelStorageKey(profileId: string): string {
  return `oretm_ai_fortune_wheel_v1_${profileId}`;
}

export function loadFortuneWheelForProfile(profileId: string): FortuneWheelState {
  try {
    const raw = localStorage.getItem(getFortuneWheelStorageKey(profileId));
    if (!raw) return createFreshFortuneWheelState();
    const parsed = JSON.parse(raw) as Partial<FortuneWheelState>;
    const unlockedTitles = Array.isArray(parsed.unlockedTitles)
      ? Array.from(
          new Set(
            parsed.unlockedTitles.filter(
              (t): t is string => typeof t === 'string' && t.trim().length > 0
            )
          )
        )
      : [];
    const vipUntil =
      typeof parsed.vipPluginsUntil === 'number' &&
      Number.isFinite(parsed.vipPluginsUntil)
        ? parsed.vipPluginsUntil
        : null;
    return {
      lastFreeSpinAt:
        typeof parsed.lastFreeSpinAt === 'number' &&
        Number.isFinite(parsed.lastFreeSpinAt)
          ? parsed.lastFreeSpinAt
          : null,
      totalSpins:
        typeof parsed.totalSpins === 'number' && Number.isFinite(parsed.totalSpins)
          ? Math.max(0, Math.trunc(parsed.totalSpins))
          : 0,
      unlockedTitles,
      activeTitle:
        typeof parsed.activeTitle === 'string' &&
        unlockedTitles.includes(parsed.activeTitle)
          ? parsed.activeTitle
          : unlockedTitles[0] ?? null,
      vipPluginsUntil: vipUntil && vipUntil > Date.now() ? vipUntil : null,
      lastPrizeLabel:
        typeof parsed.lastPrizeLabel === 'string' ? parsed.lastPrizeLabel : null,
    };
  } catch {
    return createFreshFortuneWheelState();
  }
}

export function isFreeSpinAvailable(
  state: FortuneWheelState,
  now = Date.now()
): boolean {
  if (!state.lastFreeSpinAt) return true;
  return now - state.lastFreeSpinAt >= FORTUNE_FREE_COOLDOWN_MS;
}

export function getFreeSpinRemainingMs(
  state: FortuneWheelState,
  now = Date.now()
): number {
  if (!state.lastFreeSpinAt) return 0;
  const elapsed = now - state.lastFreeSpinAt;
  return Math.max(0, FORTUNE_FREE_COOLDOWN_MS - elapsed);
}

export function formatWheelCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(totalSeconds / 86400);
  const h = Math.floor((totalSeconds % 86400) / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (d > 0) {
    return `${d}д ${String(h).padStart(2, '0')}ч ${String(m).padStart(2, '0')}м`;
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatMinuteCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
