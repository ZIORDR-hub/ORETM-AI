import { memo, useEffect, useMemo, useState } from 'react';
import {
  Check,
  Crown,
  Gift,
  Lock,
  Snowflake,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { playAppSound } from '../utils/soundEngine';

export interface NewYearDailyGift {
  day: number; // 27..31
  dateLabel: string;
  title: string;
  rewardTokens: number;
  rewardOretmiki: number;
  itemId?: string;
  itemLabel?: string;
  accentGradient: string;
}

export const NEW_YEAR_DAILY_GIFTS: NewYearDailyGift[] = [
  {
    day: 27,
    dateLabel: '27 дек',
    title: 'Старт праздника',
    rewardTokens: 25,
    rewardOretmiki: 2,
    accentGradient: 'from-sky-500/25 to-blue-600/20',
  },
  {
    day: 28,
    dateLabel: '28 дек',
    title: 'Рамка «Звёздный 2027»',
    rewardTokens: 35,
    rewardOretmiki: 2,
    itemId: 'frame:starlight-2027-frame',
    itemLabel: 'Рамка',
    accentGradient: 'from-indigo-500/25 to-sky-500/20',
  },
  {
    day: 29,
    dateLabel: '29 дек',
    title: 'Значок «Звезда ORETM»',
    rewardTokens: 45,
    rewardOretmiki: 3,
    itemId: 'ornament:ny-star-2027-badge',
    itemLabel: 'Аксессуар',
    accentGradient: 'from-cyan-500/25 to-emerald-500/20',
  },
  {
    day: 30,
    dateLabel: '30 дек',
    title: 'Титул «Звезда 2027»',
    rewardTokens: 60,
    rewardOretmiki: 3,
    itemId: 'title:new-year-2027-star',
    itemLabel: 'Титул',
    accentGradient: 'from-fuchsia-500/25 to-rose-500/20',
  },
  {
    day: 31,
    dateLabel: '31 дек',
    title: 'Фон «Сияние 2027»',
    rewardTokens: 100,
    rewardOretmiki: 5,
    itemId: 'chatbg:new-year-starlight-2027',
    itemLabel: 'Фон чата',
    accentGradient: 'from-amber-500/30 to-rose-500/25',
  },
];

export const NEW_YEAR_2027_TIMESTAMP = new Date(2027, 0, 1, 0, 0, 0).getTime();
export const NEW_YEAR_PLUS_DURATION_MS = 3 * 24 * 60 * 60 * 1000;

export function getNewYearGiftsStorageKey(profileKey: string): string {
  return `oretm_ny2027_gifts_v1_${profileKey || 'guest'}`;
}

export function getNewYearPlusStorageKey(profileKey: string): string {
  return `oretm_ny2027_plus_until_v1_${profileKey || 'guest'}`;
}

function loadClaimedDays(profileKey: string): number[] {
  try {
    const raw = localStorage.getItem(getNewYearGiftsStorageKey(profileKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((d): d is number => typeof d === 'number');
  } catch {
    return [];
  }
}

function saveClaimedDays(profileKey: string, days: number[]): void {
  try {
    localStorage.setItem(getNewYearGiftsStorageKey(profileKey), JSON.stringify(days));
  } catch {
    // ignore storage quota errors
  }
}

function playHolidaySynth(kind: 'bells' | 'fanfare' | 'crystal'): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      kind === 'bells'
        ? [
            { f: 1046.5, t: 0, d: 0.25 },
            { f: 1318.5, t: 0.14, d: 0.25 },
            { f: 1567.98, t: 0.28, d: 0.45 },
          ]
        : kind === 'fanfare'
        ? [
            { f: 523.25, t: 0, d: 0.18 },
            { f: 659.25, t: 0.12, d: 0.18 },
            { f: 783.99, t: 0.24, d: 0.22 },
            { f: 1046.5, t: 0.38, d: 0.55 },
          ]
        : [
            { f: 1396.91, t: 0, d: 0.22 },
            { f: 1760.0, t: 0.11, d: 0.26 },
            { f: 2093.0, t: 0.24, d: 0.48 },
          ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'fanfare' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.0001, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.09, now + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.05);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1300);
  } catch {
    // Web Audio unavailable
  }
}

interface CountdownDigits {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function getCountdown(targetMs: number, nowMs: number): CountdownDigits {
  const diff = Math.max(0, targetMs - nowMs);
  if (diff === 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  return { days, hours, minutes, seconds, arrived: false };
}

const CountdownTimerGrid = memo(function CountdownTimerGrid() {
  const [tickNow, setTickNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickNow(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const cd = getCountdown(NEW_YEAR_2027_TIMESTAMP, tickNow);

  if (cd.arrived) {
    return (
      <div className="inline-flex items-center gap-2 rounded-2xl bg-emerald-400/20 border border-emerald-300/45 px-3.5 py-2 text-emerald-100 font-bold text-sm">
        <Sparkles className="w-4 h-4 text-amber-200" />
        <span>С Новым 2027 Годом!</span>
      </div>
    );
  }

  const cells = [
    { val: String(cd.days).padStart(2, '0'), lbl: 'дн' },
    { val: String(cd.hours).padStart(2, '0'), lbl: 'ч' },
    { val: String(cd.minutes).padStart(2, '0'), lbl: 'мин' },
    { val: String(cd.seconds).padStart(2, '0'), lbl: 'сек' },
  ];

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" aria-label="Отсчёт до Нового 2027 года">
      {cells.map((cell) => (
        <div
          key={cell.lbl}
          className="min-w-[48px] sm:min-w-[54px] rounded-2xl bg-black/30 border border-white/18 px-2 py-1.5 text-center"
        >
          <div className="font-mono text-base sm:text-lg font-extrabold leading-none text-white tabular-nums">
            {cell.val}
          </div>
          <div className="text-[10px] font-medium text-sky-200/85 mt-1 leading-none">
            {cell.lbl}
          </div>
        </div>
      ))}
    </div>
  );
});

interface NewYearEventBannerProps {
  profileKey: string;
  isNewYearPlusActive?: boolean;
  onClaimNewYearGift?: (gift: NewYearDailyGift) => void;
}

export function NewYearEventBanner({
  profileKey,
  isNewYearPlusActive = false,
  onClaimNewYearGift,
}: NewYearEventBannerProps) {
  const [claimedDays, setClaimedDays] = useState<number[]>(() =>
    loadClaimedDays(profileKey)
  );
  const [justClaimedDay, setJustClaimedDay] = useState<number | null>(null);
  const [activeSound, setActiveSound] = useState<'bells' | 'fanfare' | 'crystal' | null>(null);

  useEffect(() => {
    setClaimedDays(loadClaimedDays(profileKey));
  }, [profileKey]);

  const nowDate = useMemo(() => new Date(), []);
  const currentYear = nowDate.getFullYear();
  const currentMonth = nowDate.getMonth(); // 11 = December
  const currentDay = nowDate.getDate();

  const isDayUnlocked = (giftDay: number) => {
    if (currentYear >= 2027) return true;
    if (currentYear === 2026 && currentMonth === 11) {
      return currentDay >= giftDay;
    }
    // Before Dec 27, 2026 allow previewing Day 27 as locked
    return false;
  };

  const nextClaimableGift = useMemo(
    () =>
      NEW_YEAR_DAILY_GIFTS.find(
        (g) => isDayUnlocked(g.day) && !claimedDays.includes(g.day)
      ) ?? null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [claimedDays, currentYear, currentMonth, currentDay]
  );

  const handleClaim = (gift: NewYearDailyGift) => {
    if (claimedDays.includes(gift.day) || !isDayUnlocked(gift.day)) return;
    const next = [...claimedDays, gift.day].sort((a, b) => a - b);
    setClaimedDays(next);
    saveClaimedDays(profileKey, next);
    setJustClaimedDay(gift.day);
    playAppSound('chest-reveal');
    playHolidaySynth('fanfare');
    onClaimNewYearGift?.(gift);
    window.setTimeout(() => setJustClaimedDay(null), 2200);
  };

  const handlePlaySoundPack = (kind: 'bells' | 'fanfare' | 'crystal') => {
    setActiveSound(kind);
    playHolidaySynth(kind);
    window.setTimeout(() => {
      setActiveSound((prev) => (prev === kind ? null : prev));
    }, 900);
  };

  const isAfterNewYear = Date.now() >= NEW_YEAR_2027_TIMESTAMP;

  return (
    <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#0A1E3D] via-[#0E3A6E] to-[#1A1B4B] border border-[#B5DCFF]/35 p-4 sm:p-5 text-white shadow-[0_12px_32px_rgba(14,58,110,0.28)] space-y-4">
      {/* Subtle non-blocking decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-[#B5DCFF]/18 blur-2xl"
      />

      {/* Top row: Title + live countdown to Jan 1, 2027 */}
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#B5DCFF]/20 border border-[#B5DCFF]/40 px-2.5 py-0.5 text-[11px] font-bold text-[#DCEFFF]">
              <Snowflake className="w-3.5 h-3.5" />
              <span>Новогоднее событие 2027</span>
            </span>
            {(isNewYearPlusActive || isAfterNewYear) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/45 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                <Crown className="w-3.5 h-3.5" />
                <span>
                  {isNewYearPlusActive
                    ? 'ORETM Plus активен (3 дня)'
                    : 'Авто-бонус 1 янв: 3 дня Plus'}
                </span>
              </span>
            )}
          </div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold leading-tight text-white">
            До Нового 2027 года и подарков
          </h2>
          <p className="text-xs text-sky-100/80 leading-relaxed">
            Забирайте подарки каждый день с 27 по 31 декабря, а с 1 января автоматически активируется бесплатный{' '}
            <strong className="text-white">ORETM Plus на 3 дня</strong>.
          </p>
        </div>

        <CountdownTimerGrid />
      </div>

      {/* 5-day Advent Gifts Strip (Dec 27 - Dec 31) */}
      <div className="relative grid grid-cols-2 sm:grid-cols-5 gap-2">
        {NEW_YEAR_DAILY_GIFTS.map((gift) => {
          const claimed = claimedDays.includes(gift.day);
          const unlocked = isDayUnlocked(gift.day);
          const isJust = justClaimedDay === gift.day;
          const canClick = unlocked && !claimed;

          return (
            <button
              key={gift.day}
              type="button"
              onClick={() => handleClaim(gift)}
              disabled={!canClick}
              className={`rounded-2xl border p-2.5 text-left transition-all flex flex-col justify-between gap-1.5 min-h-[88px] ${
                claimed
                  ? 'bg-emerald-500/18 border-emerald-300/40 text-emerald-50'
                  : canClick
                  ? `bg-gradient-to-br ${gift.accentGradient} border-[#B5DCFF]/60 hover:border-white active:scale-[0.97] shadow-[0_4px_14px_rgba(181,220,255,0.22)] cursor-pointer`
                  : 'bg-white/[0.05] border-white/12 text-white/55 cursor-not-allowed'
              } ${isJust ? 'ring-2 ring-emerald-300 scale-[1.02]' : ''}`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10.5px] font-bold tracking-wide uppercase">
                  {gift.dateLabel}
                </span>
                {claimed ? (
                  <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                ) : unlocked ? (
                  <Gift className="w-3.5 h-3.5 text-[#B5DCFF] shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 opacity-65 shrink-0" />
                )}
              </div>

              <div className="text-[11.5px] font-bold leading-snug text-white">
                +{gift.rewardTokens} ж. · +{gift.rewardOretmiki} Ор.
              </div>

              <div className="text-[10px] leading-tight opacity-85 truncate">
                {gift.itemLabel ? `+ ${gift.itemLabel}` : gift.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom bar: Primary Claim CTA + Holiday Sound Pack preview */}
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {nextClaimableGift ? (
            <button
              type="button"
              onClick={() => handleClaim(nextClaimableGift)}
              className="min-h-[42px] px-4 rounded-2xl bg-[#B5DCFF] hover:bg-[#CBE6FF] text-[#082652] font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm active:scale-[0.97] transition-all"
            >
              <Gift className="w-4 h-4 shrink-0" />
              <span>Забрать подарок дня ({nextClaimableGift.dateLabel})</span>
            </button>
          ) : (
            <div className="min-h-[38px] px-3.5 rounded-2xl bg-emerald-400/18 border border-emerald-300/35 text-emerald-100 text-xs font-semibold inline-flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-300" />
              <span>
                {claimedDays.length === NEW_YEAR_DAILY_GIFTS.length
                  ? 'Все новогодние подарки получены!'
                  : 'Подарок на сегодня уже получен — возвращайтесь завтра'}
              </span>
            </div>
          )}
        </div>

        {/* Built-in Festive Sound Pack preview */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-200/80 shrink-0 mr-0.5">
            <Volume2 className="w-3.5 h-3.5" />
            Звуки:
          </span>
          {(
            [
              { id: 'bells', label: 'Колокольчики' },
              { id: 'fanfare', label: 'Фанфары' },
              { id: 'crystal', label: 'Хрусталь' },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handlePlaySoundPack(s.id)}
              className={`min-h-[32px] px-2.5 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 transition-all ${
                activeSound === s.id
                  ? 'bg-white text-[#0A254E] border-white'
                  : 'bg-white/10 hover:bg-white/18 text-white border-white/20'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
