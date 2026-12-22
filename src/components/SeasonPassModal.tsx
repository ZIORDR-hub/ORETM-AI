import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Crown,
  Gift,
  Lock,
  Sparkles,
  Target,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  SEASON1_DAILY_XP_BONUS,
  SEASON1_LEVELS,
  SEASON1_MAX_LEVEL,
  SEASON1_MAX_XP,
  SEASON1_PREMIUM_COST_TOKENS,
  SEASON1_QUESTS,
  SEASON1_SUBTITLE,
  SEASON1_TITLE,
  getSeason1ActionCount,
  getSeason1DateKey,
  getSeason1Progress,
  normalizeSeason1DailyState,
  type Season1LevelSpec,
  type Season1PassState,
  type Season1QuestId,
  type Season1RewardItem,
} from '../utils/season1Pass';
import {
  ChestBrandIcon,
  CloverLuckIcon,
  FrameBrandIcon,
  GlassJarBrandIcon,
  OretmikBrandIcon,
  Season1PassIcon,
  SocialCreditBrandIcon,
  TitleBrandIcon,
  TokenBrandIcon,
  VipBrandIcon,
} from './BrandIcons';
import { COSMETIC_RARITY_META } from '../utils/cosmeticRarity';

interface SeasonPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  passState: Season1PassState;
  tokenBalance: number;
  hasPaidSubscription: boolean;
  onClaimDailyXp: () => void;
  onClaimQuest: (questId: Season1QuestId) => void;
  onClaimReward: (level: number, track: 'free' | 'premium') => void;
  onBuyPremiumPass: () => void;
}

function RewardArtwork({ reward }: { reward: Season1RewardItem }) {
  switch (reward.kind) {
    case 'tokens':
      return <TokenBrandIcon className="w-8 h-8" />;
    case 'oretmiki':
      return <OretmikBrandIcon className="w-8 h-8" />;
    case 'social_credit':
      return <SocialCreditBrandIcon className="w-8 h-8" />;
    case 'luck':
      return <CloverLuckIcon className="w-8 h-8 text-emerald-400" />;
    case 'chest':
      return <ChestBrandIcon tier={reward.chestTier ?? 'bronze'} className="w-8 h-8" />;
    case 'jar':
      return <GlassJarBrandIcon tier={reward.jarTier ?? 'plain'} className="w-8 h-8" />;
    case 'frame':
      return <FrameBrandIcon className="w-8 h-8" />;
    case 'title':
      return <TitleBrandIcon className="w-8 h-8" />;
    case 'animated_bg':
      return <Sparkles className="w-8 h-8 text-amber-300" />;
    case 'finale_bundle':
      return <Crown className="w-8 h-8 text-amber-300 drop-shadow-[0_0_8px_rgba(250,204,21,0.7)]" />;
  }
}

export function SeasonPassModal({
  isOpen,
  onClose,
  passState,
  tokenBalance,
  hasPaidSubscription,
  onClaimDailyXp,
  onClaimQuest,
  onClaimReward,
  onBuyPremiumPass,
}: SeasonPassModalProps) {
  const [activeTab, setActiveTab] = useState<'track' | 'quests'>('track');
  const railScrollRef = useRef<HTMLDivElement | null>(null);

  const todayKey = getSeason1DateKey();
  const normalized = useMemo(
    () => normalizeSeason1DailyState(passState, todayKey),
    [passState, todayKey]
  );
  const progress = useMemo(() => getSeason1Progress(normalized.xp), [normalized.xp]);
  const effectivePremium = normalized.premiumUnlocked || hasPaidSubscription;
  const dailyAvailable = normalized.lastDailyGiftDate !== todayKey;
  const actionCount = useMemo(
    () => getSeason1ActionCount(normalized, effectivePremium),
    [normalized, effectivePremium]
  );

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('track');
    const timer = window.setTimeout(() => {
      const container = railScrollRef.current;
      if (!container) return;
      const targetLv = Math.max(1, Math.min(SEASON1_MAX_LEVEL, progress.level || 1));
      const cardWidth = 148;
      const targetLeft = Math.max(0, (targetLv - 2) * cardWidth);
      container.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [isOpen, progress.level]);

  const dailyQuests = useMemo(
    () => SEASON1_QUESTS.filter((q) => q.category === 'daily'),
    []
  );
  const seasonalQuests = useMemo(
    () => SEASON1_QUESTS.filter((q) => q.category === 'seasonal'),
    []
  );

  const renderRewardCell = (
    spec: Season1LevelSpec,
    track: 'free' | 'premium',
    reward: Season1RewardItem
  ) => {
    const unlockedByLevel = progress.level >= spec.level;
    const trackOwned = track === 'free' || effectivePremium;
    const claimed =
      track === 'free'
        ? normalized.claimedFreeLevels.includes(spec.level)
        : normalized.claimedPremiumLevels.includes(spec.level);
    const canClaim = unlockedByLevel && trackOwned && !claimed;
    const rarityMeta = COSMETIC_RARITY_META[reward.rarity] ?? COSMETIC_RARITY_META.common;
    const isFinale = spec.level === 30;

    return (
      <button
        type="button"
        disabled={!canClaim}
        onClick={() => canClaim && onClaimReward(spec.level, track)}
        title={reward.label}
        style={{
          borderColor: canClaim
            ? '#FACC15'
            : claimed
            ? 'rgba(16,185,129,0.38)'
            : track === 'premium'
            ? 'rgba(245,158,11,0.34)'
            : 'rgba(255,255,255,0.1)',
        }}
        className={`relative w-full rounded-2xl border p-2.5 flex flex-col items-center text-center gap-1.5 transition-all select-none ${
          canClaim
            ? 'bg-gradient-to-b from-amber-500/25 via-amber-600/15 to-[#1B1F30] shadow-[0_0_18px_rgba(250,204,21,0.28)] cursor-pointer hover:brightness-110 active:scale-[0.97]'
            : claimed
            ? 'bg-emerald-950/35 opacity-85 cursor-default'
            : track === 'premium'
            ? 'bg-gradient-to-b from-[#2A1D0D]/80 to-[#141724]/90 cursor-default'
            : 'bg-[#171B2B]/90 cursor-default'
        } ${isFinale ? 'ring-1 ring-amber-400/45' : ''}`}
      >
        <div className="w-full flex items-center justify-between gap-1 text-[10px] font-bold">
          <span
            style={{ color: rarityMeta.hex }}
            className="truncate uppercase tracking-wide"
          >
            {rarityMeta.shortLabel}
          </span>
          {claimed ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          ) : !trackOwned ? (
            <Lock className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
          ) : canClaim ? (
            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-extrabold leading-none">
              ЗАБРАТЬ
            </span>
          ) : null}
        </div>

        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            isFinale
              ? 'bg-gradient-to-br from-amber-400/25 via-pink-500/20 to-cyan-500/20 border border-amber-300/40'
              : 'bg-black/25 border border-white/10'
          }`}
        >
          <RewardArtwork reward={reward} />
        </div>

        <div className="text-[11px] font-bold text-white leading-tight line-clamp-2 min-h-[28px] flex items-center justify-center">
          {reward.shortLabel}
        </div>
      </button>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[92dvh] rounded-[30px] overflow-hidden bg-[#0F121D] border border-amber-400/30 text-white shadow-[0_28px_80px_rgba(0,0,0,0.7)] flex flex-col"
          >
            {/* Season 1 Hero Header (Fortnite / Brawl Stars inspired) */}
            <div className="relative p-4 sm:p-5 bg-gradient-to-r from-[#2D1446] via-[#581C1C] to-[#1D2B64] border-b border-amber-300/25 shrink-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 p-0.5 shadow-lg shrink-0">
                    <div className="w-full h-full rounded-[14px] bg-[#161224] flex items-center justify-center">
                      <Season1PassIcon className="w-8 h-8" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
                        {SEASON1_TITLE}
                      </h2>
                      {effectivePremium ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10.5px] font-extrabold inline-flex items-center gap-1">
                          <VipBrandIcon className="w-3.5 h-3.5" />
                          <span>ORETM PASS АКТИВЕН</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-amber-200 text-[10.5px] font-bold">
                          FREE ПРОПУСК
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white/80 mt-0.5 truncate">{SEASON1_SUBTITLE}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="px-3 py-1.5 rounded-full bg-black/35 border border-white/15 flex items-center gap-1.5 text-xs font-mono font-bold tabular-nums">
                    <TokenBrandIcon className="w-4 h-4" />
                    <span>{tokenBalance}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Закрыть Боевой Пропуск"
                    className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* XP Progress Bar & Daily Bonus / Pass Purchase */}
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-3 items-center">
                <div className="rounded-2xl bg-black/35 border border-white/12 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold tabular-nums">
                    <span className="inline-flex items-center gap-1.5 text-amber-300">
                      <Trophy className="w-4 h-4 shrink-0" />
                      <span>
                        Уровень {progress.level}/{SEASON1_MAX_LEVEL}
                      </span>
                    </span>
                    <span className="text-white/80 font-mono">
                      {progress.isMaxLevel
                        ? `МАКСИМУМ (${SEASON1_MAX_XP} XP)`
                        : `${progress.xpIntoLevel}/${progress.xpNeededInLevel} XP до ур. ${progress.level + 1}`}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-white/10 overflow-hidden p-0.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress.percentInLevel}%` }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-pink-500 shadow-[0_0_12px_rgba(251,191,36,0.65)]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!dailyAvailable}
                    onClick={onClaimDailyXp}
                    className={`min-h-[44px] px-4 rounded-2xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                      dailyAvailable
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg active:scale-[0.97]'
                        : 'bg-white/10 text-white/55 cursor-not-allowed'
                    }`}
                  >
                    <Zap className="w-4 h-4 shrink-0" />
                    <span>
                      {dailyAvailable
                        ? `Ежедневный XP (+${SEASON1_DAILY_XP_BONUS} XP)`
                        : 'Бонус XP получен'}
                    </span>
                  </button>

                  {!effectivePremium && (
                    <button
                      type="button"
                      onClick={onBuyPremiumPass}
                      className="min-h-[44px] px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 hover:brightness-105 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-[0_6px_24px_rgba(250,204,21,0.35)] active:scale-[0.97] transition-all"
                    >
                      <Crown className="w-4 h-4 shrink-0" />
                      <span>Открыть ORETM Pass ({SEASON1_PREMIUM_COST_TOKENS} ж.)</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Navigation Tabs: 30-Tier Battle Track / Daily & Seasonal Quests */}
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('track')}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    activeTab === 'track'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'bg-black/30 text-white/80 hover:bg-black/45'
                  }`}
                >
                  <Gift className="w-4 h-4" />
                  <span>Лента наград (30 ур.)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('quests')}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    activeTab === 'quests'
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'bg-black/30 text-white/80 hover:bg-black/45'
                  }`}
                >
                  <Target className="w-4 h-4" />
                  <span>Квесты XP</span>
                  {actionCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold tabular-nums">
                      {actionCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
              {activeTab === 'track' ? (
                <>
                  {/* Level 30 Finale Showcase Banner */}
                  <div className="rounded-2xl bg-gradient-to-r from-[#28153E] via-[#401834] to-[#13294B] border border-amber-400/40 p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
                        <Crown className="w-5 h-5 text-amber-300" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                          Главная награда финала · Уровень 30
                        </div>
                        <div className="text-xs text-white/90 leading-snug">
                          Free: титул «Ветеран Сезона 1» + Легендарный сундук · ORETM Pass: Живой фон «Неон Сезона 1» + Рамка и Титул «Чемпион Сезона 1»
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        railScrollRef.current?.scrollTo({
                          left: railScrollRef.current.scrollWidth,
                          behavior: 'smooth',
                        });
                      }}
                      className="min-h-[38px] px-3.5 rounded-xl bg-amber-400/18 hover:bg-amber-400/28 border border-amber-300/40 text-xs font-bold text-amber-200 inline-flex items-center gap-1 shrink-0"
                    >
                      <span>К финалу (Ур. 30)</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Row Labels + Horizontal 30-Level Track */}
                  <div className="flex gap-2.5 items-stretch">
                    <div className="hidden sm:flex flex-col justify-between py-2 w-[88px] shrink-0 text-[11px] font-extrabold uppercase tracking-wider text-center">
                      <div className="h-[118px] rounded-2xl bg-sky-500/12 border border-sky-400/25 flex flex-col items-center justify-center px-1.5 text-sky-200">
                        <span>FREE</span>
                        <span className="text-[9px] font-semibold text-white/60 mt-0.5">
                          Бесплатно
                        </span>
                      </div>
                      <div className="h-9 flex items-center justify-center text-white/50 text-[10px]">
                        УР.
                      </div>
                      <div className="h-[118px] rounded-2xl bg-amber-500/14 border border-amber-400/35 flex flex-col items-center justify-center px-1.5 text-amber-200">
                        <Crown className="w-4 h-4 mb-1 text-amber-300" />
                        <span>ORETM PASS</span>
                        <span className="text-[9px] font-semibold text-amber-200/75 mt-0.5">
                          Премиум
                        </span>
                      </div>
                    </div>

                    <div
                      ref={railScrollRef}
                      className="flex-1 min-w-0 overflow-x-auto pb-2 snap-x"
                    >
                      <div className="inline-flex gap-2.5 min-w-max pr-2">
                        {SEASON1_LEVELS.map((spec) => {
                          const reached = progress.level >= spec.level;
                          return (
                            <div
                              key={spec.level}
                              className={`w-[138px] sm:w-[144px] shrink-0 flex flex-col gap-2 snap-start ${
                                spec.isMilestone ? 'relative' : ''
                              }`}
                            >
                              {/* Free Track (Top) */}
                              <div className="h-[124px] flex">
                                {renderRewardCell(spec, 'free', spec.freeReward)}
                              </div>

                              {/* Level Node Connector */}
                              <div className="flex items-center justify-center gap-1 h-8">
                                <div
                                  className={`h-1 flex-1 rounded-full ${
                                    reached ? 'bg-amber-400' : 'bg-white/10'
                                  }`}
                                />
                                <div
                                  className={`px-2.5 h-7 rounded-full text-xs font-extrabold tabular-nums flex items-center justify-center border ${
                                    reached
                                      ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                                      : 'bg-[#1D2234] text-white/75 border-white/15'
                                  }`}
                                >
                                  {spec.level}
                                </div>
                                <div
                                  className={`h-1 flex-1 rounded-full ${
                                    progress.level > spec.level ? 'bg-amber-400' : 'bg-white/10'
                                  }`}
                                />
                              </div>

                              {/* ORETM Pass Track (Bottom) */}
                              <div className="h-[124px] flex">
                                {renderRewardCell(spec, 'premium', spec.premiumReward)}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-5">
                  <section className="space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <Zap className="w-4 h-4" />
                      <span>Ежедневные квесты (обновляются каждые 24 часа)</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {dailyQuests.map((q) => {
                        const curr = Math.min(q.target, normalized.dailyQuestProgress[q.id] ?? 0);
                        const claimed = Boolean(normalized.dailyQuestClaimed[q.id]);
                        const ready = !claimed && curr >= q.target;
                        const pct = Math.round((curr / q.target) * 100);
                        return (
                          <div
                            key={q.id}
                            className="rounded-2xl bg-[#171B2B] border border-white/10 p-3.5 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-sm font-bold text-white">{q.title}</div>
                                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-extrabold font-mono shrink-0">
                                  +{q.rewardXp} XP{q.rewardTokens ? ` · +${q.rewardTokens} ж.` : ''}
                                </span>
                              </div>
                              <p className="text-xs text-white/65">{q.description}</p>
                              <div className="flex items-center gap-2 pt-1">
                                <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                                  <div
                                    style={{ width: `${pct}%` }}
                                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400"
                                  />
                                </div>
                                <span className="text-[11px] font-mono font-bold text-white/80 tabular-nums">
                                  {curr}/{q.target}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={!ready}
                              onClick={() => ready && onClaimQuest(q.id)}
                              className={`min-h-[40px] w-full rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                                claimed
                                  ? 'bg-emerald-500/15 text-emerald-300 cursor-default'
                                  : ready
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 active:scale-[0.98]'
                                  : 'bg-white/8 text-white/45 cursor-not-allowed'
                              }`}
                            >
                              {claimed ? (
                                <>
                                  <Check className="w-4 h-4" />
                                  <span>Выполнено</span>
                                </>
                              ) : ready ? (
                                <span>Забрать +{q.rewardXp} XP</span>
                              ) : (
                                <span>В процессе ({curr}/{q.target})</span>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <section className="space-y-2.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                      <Trophy className="w-4 h-4" />
                      <span>Сезонные квесты Сезона 1</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {seasonalQuests.map((q) => {
                        const curr = Math.min(q.target, normalized.seasonalQuestProgress[q.id] ?? 0);
                        const claimed = Boolean(normalized.seasonalQuestClaimed[q.id]);
                        const ready = !claimed && curr >= q.target;
                        const pct = Math.round((curr / q.target) * 100);
                        return (
                          <div
                            key={q.id}
                            className="rounded-2xl bg-[#1A1D2F] border border-amber-400/20 p-3.5 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-sm font-bold text-white">{q.title}</div>
                                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-extrabold font-mono shrink-0">
                                  +{q.rewardXp} XP{q.rewardTokens ? ` · +${q.rewardTokens} ж.` : ''}
                                </span>
                              </div>
                              <p className="text-xs text-white/65">{q.description}</p>
                              <div className="flex items-center gap-2 pt-1">
                                <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                                  <div
                                    style={{ width: `${pct}%` }}
                                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-pink-500"
                                  />
                                </div>
                                <span className="text-[11px] font-mono font-bold text-white/80 tabular-nums">
                                  {curr}/{q.target}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={!ready}
                              onClick={() => ready && onClaimQuest(q.id)}
                              className={`min-h-[40px] w-full rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                                claimed
                                  ? 'bg-emerald-500/15 text-emerald-300 cursor-default'
                                  : ready
                                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 active:scale-[0.98]'
                                  : 'bg-white/8 text-white/45 cursor-not-allowed'
                              }`}
                            >
                              {claimed ? (
                                <>
                                  <Check className="w-4 h-4" />
                                  <span>Выполнено</span>
                                </>
                              ) : ready ? (
                                <span>Забрать +{q.rewardXp} XP</span>
                              ) : (
                                <span>В процессе ({curr}/{q.target})</span>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
