import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Lock, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { formatSocialCreditScore } from '../utils/socialCredit';
import {
  SOCIAL_CREDIT_TRACK_MILESTONES,
  type SocialCreditTrackMilestone,
  type SocialCreditTrackState,
} from '../utils/socialCreditTrack';
import { MaterialFeatureIcon, SocialCreditBrandIcon } from './BrandIcons';

interface SocialCreditTrackCardProps {
  currentScore: number;
  trackState: SocialCreditTrackState;
  onClaimMilestone: (milestone: SocialCreditTrackMilestone) => void;
}

function calcPassRailPercent(score: number): number {
  const list = SOCIAL_CREDIT_TRACK_MILESTONES;
  const total = list.length;
  if (total === 0) return 0;

  const first = list[0];
  if (score <= 0) return 0;
  if (score < first.threshold) {
    const startCenter = 0.5 / total;
    return Math.max(0.5, (score / first.threshold) * startCenter * 100);
  }

  for (let i = 0; i < total; i += 1) {
    const cur = list[i];
    const next = list[i + 1];
    const curCenter = ((i + 0.5) / total) * 100;
    if (!next) {
      return 100;
    }
    if (score >= cur.threshold && score < next.threshold) {
      const nextCenter = ((i + 1.5) / total) * 100;
      const ratio =
        (score - cur.threshold) / Math.max(1, next.threshold - cur.threshold);
      return curCenter + ratio * (nextCenter - curCenter);
    }
  }

  return 100;
}

export function SocialCreditTrackCard({
  currentScore,
  trackState,
  onClaimMilestone,
}: SocialCreditTrackCardProps) {
  const claimedSet = useMemo(
    () => new Set(trackState?.claimedThresholds ?? []),
    [trackState]
  );

  const railPercent = useMemo(
    () => Math.round(calcPassRailPercent(currentScore) * 10) / 10,
    [currentScore]
  );

  const overallPercent = useMemo(() => {
    const clamped = Math.max(0, Math.min(100000, currentScore));
    return Math.round((clamped / 100000) * 1000) / 10;
  }, [currentScore]);

  const claimableCount = useMemo(
    () =>
      SOCIAL_CREDIT_TRACK_MILESTONES.filter(
        (m) => currentScore >= m.threshold && !claimedSet.has(m.threshold)
      ).length,
    [claimedSet, currentScore]
  );

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [recentlyClaimed, setRecentlyClaimed] = useState<number | null>(null);

  // Auto-scroll smoothly to first claimable or next target milestone on mount
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const targetIdx = SOCIAL_CREDIT_TRACK_MILESTONES.findIndex(
      (m) =>
        (currentScore >= m.threshold && !claimedSet.has(m.threshold)) ||
        currentScore < m.threshold
    );
    const resolvedIdx = targetIdx >= 0 ? targetIdx : SOCIAL_CREDIT_TRACK_MILESTONES.length - 1;
    const cardStep = 236;
    const desiredLeft = Math.max(
      0,
      resolvedIdx * cardStep - container.clientWidth / 2 + cardStep / 2
    );
    container.scrollTo({ left: desiredLeft, behavior: 'smooth' });
  }, []);

  const handleScrollBy = (delta: number) => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handleClaim = (milestone: SocialCreditTrackMilestone) => {
    setRecentlyClaimed(milestone.threshold);
    onClaimMilestone(milestone);
    window.setTimeout(() => {
      setRecentlyClaimed((prev) => (prev === milestone.threshold ? null : prev));
    }, 850);
  };

  const nextMilestone = SOCIAL_CREDIT_TRACK_MILESTONES.find(
    (m) => currentScore < m.threshold
  );

  return (
    <section className="rounded-[28px] m3-glass-surface bg-white dark:bg-[#1A1C24] border border-emerald-500/25 p-4 sm:p-5 shadow-xs space-y-4 overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-12 h-12 rounded-2xl bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center shrink-0">
            <SocialCreditBrandIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display text-sm sm:text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                Дорожка Социального Кредита
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10.5px] font-bold">
                Pass · {SOCIAL_CREDIT_TRACK_MILESTONES.length} ступеней
              </span>
            </div>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
              {nextMilestone
                ? `До следующей цели (${nextMilestone.label} СК): ${formatSocialCreditScore(
                    nextMilestone.threshold - currentScore
                  )}`
                : 'Максимальный ранг репутации 100 000 достигнут'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {claimableCount > 0 && (
            <motion.span
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              className="px-2.5 py-1 rounded-full bg-amber-500 text-white text-[11px] font-bold inline-flex items-center gap-1 tabular-nums shadow-xs"
            >
              <Sparkles className="w-3 h-3" />
              <span>Доступно: {claimableCount}</span>
            </motion.span>
          )}
          <span className="px-3 py-1 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-mono font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
            {formatSocialCreditScore(currentScore)} / 100 000
          </span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleScrollBy(-360)}
              aria-label="Прокрутить дорожку влево"
              className="w-8 h-8 rounded-full bg-[#EEF2FA] dark:bg-[#252836] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-[#E1E7F5] dark:hover:bg-[#2F3346] active:scale-95 m3-transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScrollBy(360)}
              aria-label="Прокрутить дорожку вправо"
              className="w-8 h-8 rounded-full bg-[#EEF2FA] dark:bg-[#252836] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-[#E1E7F5] dark:hover:bg-[#2F3346] active:scale-95 m3-transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Brawl-Stars-style Pass Ribbon */}
      <div
        ref={scrollRef}
        className="overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
      >
        <div className="relative inline-flex items-stretch gap-3 pt-11 pb-1 px-1 min-w-max">
          {/* Continuous Animated Background Rail & Active Fill */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[22px] left-0 right-0 h-3 rounded-full bg-[#E8EEF9] dark:bg-[#252836] overflow-hidden border border-black/[0.05] dark:border-white/[0.06]"
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(1.5, railPercent)}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 relative"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
            </motion.div>
          </div>

          {SOCIAL_CREDIT_TRACK_MILESTONES.map((m, idx) => {
            const unlocked = currentScore >= m.threshold;
            const claimed = claimedSet.has(m.threshold);
            const isJustClaimed = recentlyClaimed === m.threshold;

            return (
              <motion.div
                key={m.threshold}
                initial={{ opacity: 0, y: 8 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: isJustClaimed ? [1, 1.04, 1] : 1,
                }}
                transition={{
                  duration: 0.25,
                  delay: Math.min(idx * 0.025, 0.25),
                }}
                className="relative w-[224px] shrink-0 snap-start flex flex-col"
              >
                {/* Milestone Node Badge positioned directly over the rail */}
                <div className="absolute -top-[37px] left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
                  <motion.div
                    animate={
                      unlocked && !claimed
                        ? { scale: [1, 1.12, 1] }
                        : { scale: 1 }
                    }
                    transition={
                      unlocked && !claimed
                        ? { duration: 1.6, repeat: Infinity }
                        : undefined
                    }
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shadow-xs transition-colors ${
                      claimed
                        ? 'bg-emerald-500 border-white dark:border-[#1A1C24] text-white'
                        : unlocked
                        ? 'bg-amber-500 border-white dark:border-[#1A1C24] text-white shadow-[0_0_12px_rgba(245,158,11,0.55)]'
                        : 'bg-[#EEF2FA] dark:bg-[#252836] border-white dark:border-[#1A1C24] text-[#7B8194]'
                    }`}
                  >
                    {claimed ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : unlocked ? (
                      <Sparkles className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                  </motion.div>
                </div>

                {/* Reward Card */}
                <div
                  className={`flex-1 rounded-[22px] p-3.5 border flex flex-col justify-between gap-3 transition-all ${
                    claimed
                      ? 'bg-emerald-500/8 border-emerald-500/28'
                      : unlocked
                      ? 'bg-amber-500/10 border-amber-500/40 shadow-sm'
                      : 'bg-[#F4F7FC] dark:bg-[#222634] border-black/[0.05] dark:border-white/[0.06] opacity-90'
                  }`}
                >
                  <div className="space-y-2.5 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{
                          backgroundColor: `${m.accentHex}1F`,
                          color: m.accentHex,
                        }}
                        className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                      >
                        <MaterialFeatureIcon iconKey={m.iconKey} className="w-6 h-6" />
                      </span>
                      <div className="text-right min-w-0">
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#7B8194]">
                          Ступень {idx + 1}
                        </span>
                        <span className="text-xs font-mono font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
                          {m.label} СК
                        </span>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#111318] dark:text-[#F0F2F8] leading-snug break-words">
                        {m.rewardTitle}
                      </div>
                      <div className="text-[10.5px] text-[#5A5F72] dark:text-[#9FA4B5] leading-snug mt-1 break-words">
                        {m.subtitle}
                      </div>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={unlocked && !claimed ? { scale: 0.95 } : undefined}
                    disabled={!unlocked || claimed}
                    onClick={() => handleClaim(m)}
                    className={`w-full min-h-[38px] px-3 rounded-full text-xs font-bold transition-all ${
                      claimed
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 cursor-default'
                        : unlocked
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs'
                        : 'bg-black/[0.06] dark:bg-white/[0.08] text-[#7B8194] cursor-not-allowed'
                    }`}
                  >
                    {claimed
                      ? 'Получено'
                      : unlocked
                      ? 'Забрать награду'
                      : `Нужно ${m.label}`}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Footer scale indicator */}
      <div className="flex items-center justify-between text-[10.5px] font-mono text-[#7B8194] tabular-nums pt-0.5">
        <span>Старт: 100</span>
        <span>Прогресс пути: {overallPercent}%</span>
        <span>Максимум: 100 000</span>
      </div>
    </section>
  );
}
