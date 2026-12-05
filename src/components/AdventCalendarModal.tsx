import { useEffect, useState } from 'react';
import { Check, Clock, Gift, Lock, Sparkles, Star, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ADVENT_DAYS,
  getAdventAvailableMaxDay,
  isAdventCalendarVisible,
  type AdventCalendarState,
  type AdventDayReward,
} from '../utils/adventCalendar';
import { formatEventCountdown } from '../utils/winterEventPass';
import {
  AdventBrandIcon,
  ChestBrandIcon,
  MaterialFeatureIcon,
  OretmikBrandIcon,
  TokenBrandIcon,
  VipBrandIcon,
} from './BrandIcons';

interface AdventCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  adventState: AdventCalendarState;
  onClaimDay: (day: number) => void;
}

export function AdventCalendarModal({
  isOpen,
  onClose,
  adventState,
  onClaimDay,
}: AdventCalendarModalProps) {
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [recentReward, setRecentReward] = useState<AdventDayReward | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setNowTs(Date.now());
    const id = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setRecentReward(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const nowDate = new Date(nowTs);
  const visible = isAdventCalendarVisible(nowDate);
  const maxDay = getAdventAvailableMaxDay(nowDate);
  const claimedSet = new Set(adventState.claimedDays);
  const claimedCount = adventState.claimedDays.length;

  const plusRemainingMs =
    adventState.plusTrialExpiresAt && adventState.plusTrialExpiresAt > nowTs
      ? adventState.plusTrialExpiresAt - nowTs
      : 0;

  const handleTileClick = (spec: AdventDayReward) => {
    if (!visible) return;
    if (spec.day > maxDay || claimedSet.has(spec.day)) return;
    setRecentReward(spec);
    onClaimDay(spec.day);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] bg-black/65 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Новогодний Адвент-календарь"
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full h-[100dvh] sm:h-auto sm:max-w-4xl sm:max-h-[92dvh] overflow-y-auto overflow-x-hidden sm:rounded-[30px] bg-[#FAFBFD] dark:bg-[#151822] border border-black/[0.08] dark:border-white/15 shadow-2xl flex flex-col"
          >
            {/* Festive Material You Hero Banner */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#0F2942] via-[#1B3A5C] to-[#7C2D12] text-white p-5 sm:p-6 shrink-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-14 -right-12 w-48 h-48 rounded-full bg-amber-400/20 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 left-10 w-52 h-52 rounded-full bg-sky-400/20 blur-3xl"
              />

              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-100 text-[11px] font-bold inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>1–25 декабря</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-mono font-bold tabular-nums">
                      Открыто {claimedCount}/25
                    </span>
                    {plusRemainingMs > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-400/25 border border-amber-300/50 text-amber-100 text-[11px] font-bold inline-flex items-center gap-1 font-mono tabular-nums">
                        <VipBrandIcon className="w-3.5 h-3.5" />
                        <span>Plus Trial · {formatEventCountdown(plusRemainingMs)}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                      <AdventBrandIcon className="w-5 h-5 text-amber-200" />
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                      Адвент-календарь ORETM AI
                    </h2>
                  </div>
                  <p className="text-xs sm:text-[13px] text-white/80 leading-snug">
                    Открывайте по одному подарку каждый день 1–25 декабря: жетоны, сундуки, рамки, титулы, аксессуары, шрифты, цвета ников, фоны и бесплатный день ORETM Plus 25 декабря!
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Закрыть Адвент-календарь"
                  className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 active:scale-[0.94] transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {recentReward && (
                <motion.div
                  key={recentReward.day}
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="rounded-2xl bg-emerald-500/12 border border-emerald-500/35 px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-11 h-11 rounded-2xl bg-emerald-500/18 text-emerald-600 dark:text-emerald-300 flex items-center justify-center p-2 shrink-0">
                      <MaterialFeatureIcon
                        iconKey={recentReward.iconKey}
                        className="w-6 h-6"
                      />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-emerald-800 dark:text-emerald-200 truncate">
                        День {recentReward.day} открыт: {recentReward.title}
                      </div>
                      <div className="text-[11px] text-emerald-700/85 dark:text-emerald-300/85 truncate">
                        {recentReward.subtitle}
                      </div>
                    </div>
                  </div>
                  <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                </motion.div>
              )}

              {/* Days 1..24 Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
                {ADVENT_DAYS.slice(0, 24).map((spec, idx) => {
                  const isClaimed = claimedSet.has(spec.day);
                  const isUnlockable = visible && spec.day <= maxDay && !isClaimed;
                  const isToday = visible && spec.day === maxDay;
                  const isFuture = !visible || spec.day > maxDay;

                  return (
                    <motion.button
                      key={spec.day}
                      type="button"
                      disabled={!isUnlockable}
                      onClick={() => handleTileClick(spec)}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, delay: Math.min(0.24, idx * 0.01) }}
                      whileTap={isUnlockable ? { scale: 0.96 } : undefined}
                      className={`m3-gpu relative rounded-[22px] p-3 text-start flex flex-col justify-between gap-2.5 min-h-[122px] border transition-colors ${
                        isClaimed
                          ? 'bg-gradient-to-br from-emerald-500/12 to-teal-500/5 border-emerald-500/35 text-[#111318] dark:text-[#F0F2F8]'
                          : isUnlockable
                          ? 'bg-gradient-to-br from-white to-amber-50/70 dark:from-[#1F2433] dark:to-[#28231D] border-amber-400/70 shadow-[0_6px_18px_rgba(245,158,11,0.16)] cursor-pointer'
                          : 'bg-[#F1F4FA] dark:bg-[#1B1E29] border-black/[0.06] dark:border-white/[0.07] opacity-70 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 w-full">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-mono font-bold tabular-nums ${
                            isClaimed
                              ? 'bg-emerald-500 text-white'
                              : isToday
                              ? 'bg-amber-500 text-[#111318]'
                              : isUnlockable
                              ? 'bg-sky-500 text-white'
                              : 'bg-black/[0.08] dark:bg-white/[0.1] text-[#5A5F72] dark:text-[#9FA4B5]'
                          }`}
                        >
                          {spec.day} дек.
                        </span>

                        {isClaimed ? (
                          <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : isFuture ? (
                          <Lock className="w-3.5 h-3.5 text-[#7B8194] shrink-0" />
                        ) : (
                          <span className="text-[10px] font-bold text-amber-600 dark:text-amber-300 animate-pulse">
                            Забрать
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-11 h-11 rounded-2xl bg-[#EEF2FA] dark:bg-[#252A38] border border-black/[0.06] dark:border-white/[0.09] p-2 flex items-center justify-center shrink-0 text-[#1E3A8A] dark:text-sky-300">
                          {spec.kind === 'chest' && spec.chestTier ? (
                            <ChestBrandIcon
                              tier={spec.chestTier}
                              className="w-full h-full object-contain"
                            />
                          ) : spec.iconKey === 'oretmik' ? (
                            <OretmikBrandIcon className="w-full h-full object-contain" />
                          ) : spec.kind === 'tokens' ? (
                            <TokenBrandIcon className="w-full h-full object-contain" />
                          ) : (
                            <MaterialFeatureIcon
                              iconKey={spec.iconKey}
                              className="w-5 h-5"
                            />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#111318] dark:text-[#F0F2F8] leading-tight line-clamp-2">
                            {spec.title}
                          </div>
                          <div className="text-[10px] text-[#5A5F72] dark:text-[#9FA4B5] leading-tight mt-0.5 line-clamp-2">
                            {isFuture ? 'Откроется в этот день' : spec.subtitle}
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Day 25 Grand Finale Card: Free 1-Day ORETM Plus Trial */}
              {(() => {
                const finalSpec = ADVENT_DAYS[24];
                const isClaimed = claimedSet.has(25);
                const isUnlockable = visible && maxDay >= 25 && !isClaimed;
                return (
                  <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#B45309] text-white border border-amber-300/45 p-4 sm:p-5 shadow-lg">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 p-2">
                          <VipBrandIcon className="w-full h-full object-contain" />
                        </span>
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-[#111318] text-[10.5px] font-extrabold uppercase">
                              25 декабря · Финал
                            </span>
                            {plusRemainingMs > 0 && (
                              <span className="px-2.5 py-0.5 rounded-full bg-black/30 text-[11px] font-mono tabular-nums inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>{formatEventCountdown(plusRemainingMs)}</span>
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-base sm:text-lg font-extrabold leading-snug">
                            {finalSpec.title}
                          </h3>
                          <p className="text-xs text-white/80 leading-snug">
                            {finalSpec.subtitle}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!isUnlockable}
                        onClick={() => handleTileClick(finalSpec)}
                        className={`min-h-[46px] px-5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-all ${
                          isClaimed
                            ? 'bg-emerald-500/25 border border-emerald-300/50 text-emerald-100 cursor-default'
                            : isUnlockable
                            ? 'bg-amber-400 hover:bg-amber-300 text-[#111318] shadow-md active:scale-[0.97]'
                            : 'bg-white/15 text-white/70 cursor-not-allowed'
                        }`}
                      >
                        {isClaimed ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Получено</span>
                          </>
                        ) : isUnlockable ? (
                          <>
                            <Gift className="w-4 h-4" />
                            <span>Забрать Plus на 24ч</span>
                          </>
                        ) : (
                          <>
                            <Star className="w-4 h-4" />
                            <span>Откроется 25 дек.</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
