import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Gift,
  KeyRound,
  Lock,
  Snowflake,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ChestDropSummary } from '../types/chat';
import {
  AVATAR_FRAMES,
  EVENT_PASS_LEVELS,
  EVENT_QUESTS,
  WINTER_EVENT_VIP_PRICE_EUR,
  WINTER_VIP_MASTER_KEY,
  formatEventCountdown,
  getAvatarFrameMeta,
  getLocalEventDateKey,
  getSocialCreditAnthropicBonus,
  getWinterEventRemainingMs,
  type AvatarFrameId,
  type EventQuestId,
  type EventRewardSpec,
  type WinterEventPassState,
} from '../utils/winterEventPass';
import { formatConvertedEurPrice, getRegionCurrencyMeta } from '../utils/tokenEconomy';
import { TelegramIcon } from './ZiordrLogo';
import {
  AnthropicBrandIcon,
  ChestBrandIcon,
  CloverLuckIcon,
  CrownBrandIcon,
  FrameBrandIcon,
  MaterialFeatureIcon,
  SocialCreditBrandIcon,
  TitleBrandIcon,
  TokenBrandIcon,
  VipBrandIcon,
} from './BrandIcons';

function EventRewardIcon({ reward }: { reward: EventRewardSpec }) {
  if (reward.kind === 'tokens') {
    return <TokenBrandIcon className="w-8 h-8" alt={reward.label} />;
  }
  if (reward.kind === 'social_credit') {
    return <SocialCreditBrandIcon className="w-8 h-8" alt={reward.label} />;
  }
  if (reward.kind === 'frame') {
    return <FrameBrandIcon className="w-8 h-8" alt={reward.label} />;
  }
  if (reward.kind === 'title') {
    return <TitleBrandIcon className="w-8 h-8" alt={reward.label} />;
  }
  if (reward.kind === 'crown') {
    return <CrownBrandIcon className="w-8 h-8" alt={reward.label} />;
  }
  return (
    <ChestBrandIcon
      tier={reward.chestTier || 'bronze'}
      className="w-9 h-9"
      alt={reward.label}
    />
  );
}

interface WinterEventPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventState: WinterEventPassState;
  socialCreditScore: number;
  regionId: string;
  onClaimDailyGift: () => void;
  onClaimQuest: (questId: EventQuestId) => void;
  onUnlockNextLevel: () => void;
  onClaimReward: (
    level: number,
    track: 'free' | 'vip'
  ) => ChestDropSummary | null;
  onActivateVipKey: (key: string) => { ok: boolean; message: string };
  onEquipFrame: (frameId: AvatarFrameId | null) => void;
}

export function WinterEventPassModal({
  isOpen,
  onClose,
  eventState,
  socialCreditScore,
  regionId,
  onClaimDailyGift,
  onClaimQuest,
  onUnlockNextLevel,
  onClaimReward,
  onActivateVipKey,
  onEquipFrame,
}: WinterEventPassModalProps) {
  const [activeTab, setActiveTab] = useState<'tracks' | 'quests' | 'frames'>('tracks');
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [isVipModalOpen, setIsVipModalOpen] = useState(false);
  const [vipKeyInput, setVipKeyInput] = useState('');
  const [vipFeedback, setVipFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [copiedTg, setCopiedTg] = useState(false);
  const [openingChestDrop, setOpeningChestDrop] = useState<ChestDropSummary | null>(null);
  const [chestShakePhase, setChestShakePhase] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setNowTs(Date.now());
    const id = window.setInterval(() => setNowTs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setIsVipModalOpen(false);
      setOpeningChestDrop(null);
      setChestShakePhase(false);
    }
  }, [isOpen]);

  const remainingMs = getWinterEventRemainingMs(nowTs);
  const todayKey = getLocalEventDateKey(new Date(nowTs));
  const dailyGiftClaimed = eventState.dailyGiftLastClaimDate === todayKey;
  const scBonus = getSocialCreditAnthropicBonus(socialCreditScore);
  const region = getRegionCurrencyMeta(regionId);
  const nextLevelToUnlock =
    eventState.unlockedLevel < EVENT_PASS_LEVELS.length
      ? EVENT_PASS_LEVELS[eventState.unlockedLevel]
      : null;

  const handleRewardClick = (
    level: number,
    track: 'free' | 'vip',
    reward: EventRewardSpec
  ) => {
    const drop = onClaimReward(level, track);
    if (drop && reward.kind === 'chest') {
      setChestShakePhase(true);
      setOpeningChestDrop(drop);
      window.setTimeout(() => setChestShakePhase(false), 680);
    }
  };

  const handleVipKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onActivateVipKey(vipKeyInput);
    setVipFeedback(res);
    if (res.ok) {
      setVipKeyInput('');
      window.setTimeout(() => {
        setIsVipModalOpen(false);
        setVipFeedback(null);
      }, 1100);
    }
  };

  const handleCopyTg = async () => {
    try {
      await navigator.clipboard.writeText('@ziordr_studio');
      setCopiedTg(true);
      window.setTimeout(() => setCopiedTg(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[92] bg-black/65 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Ивент-пасс: Зимний Сезон ZIORDR"
        >
          <motion.div
            initial={{ y: 28, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-3xl max-h-[92dvh] rounded-t-[32px] sm:rounded-[32px] bg-[#F7F9FD] dark:bg-[#141720] border border-black/[0.08] dark:border-white/[0.1] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Seasonal Hero Top Banner */}
            <div className="shrink-0 bg-gradient-to-br from-[#9A3412] via-[#C2410C] to-[#1E3A8A] text-white px-4 sm:px-6 pt-5 pb-4 space-y-3.5 relative">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl border border-white/25 shadow-lg shrink-0 bg-white/10 backdrop-blur-sm flex items-center justify-center">
                    <AnthropicBrandIcon className="w-8 h-8" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10.5px] font-bold tracking-wide uppercase">
                        30 нояб – 7 дек
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-black/25 text-[11px] font-semibold inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        <span>{formatEventCountdown(remainingMs)}</span>
                      </span>
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-bold leading-tight mt-0.5 truncate flex items-center gap-1.5">
                      <span className="truncate">Ивент-пасс · Зимний Сезон ZIORDR</span>
                      <Snowflake className="w-4 h-4 shrink-0 text-sky-200" />
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Закрыть ивент-пасс"
                  className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Balance + Daily Gift + VIP Status Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="rounded-2xl bg-black/25 backdrop-blur-sm border border-white/15 px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AnthropicBrandIcon className="w-7 h-7 shrink-0" />
                    <div>
                      <div className="text-[10.5px] text-white/75 leading-tight">
                        Баланс Антропиков
                      </div>
                      <div className="font-mono text-base font-bold tabular-nums leading-tight">
                        {eventState.anthropics}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-white/15">
                    Ур. {eventState.unlockedLevel}/{EVENT_PASS_LEVELS.length}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={dailyGiftClaimed}
                  onClick={onClaimDailyGift}
                  className={`min-h-[52px] rounded-2xl px-3.5 py-2 border flex items-center justify-between gap-2 text-start transition-all ${
                    dailyGiftClaimed
                      ? 'bg-black/20 border-white/10 text-white/70 cursor-default'
                      : 'bg-emerald-500/90 hover:bg-emerald-400 border-emerald-200/40 text-emerald-950 font-semibold shadow-md active:scale-[0.98]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Gift className="w-4 h-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">
                        {dailyGiftClaimed ? 'Подарок дня получен' : 'Забрать подарок дня'}
                      </div>
                      <div className="text-[10.5px] opacity-85 truncate">
                        +5{scBonus > 0 ? ` (+${scBonus} за Соц. Кредит)` : ''} Антропиков
                      </div>
                    </div>
                  </div>
                  {dailyGiftClaimed && <Check className="w-4 h-4 shrink-0" />}
                </button>

                {eventState.vipPassUnlocked ? (
                  <div className="rounded-2xl bg-amber-400/20 border border-amber-300/45 px-3.5 py-2.5 flex items-center gap-2.5">
                    <VipBrandIcon className="w-7 h-7 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-amber-200 truncate">
                        VIP Пасс активен
                      </div>
                      <div className="text-[10.5px] text-white/80 truncate">
                        Доступны все 13 элитных наград
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setVipFeedback(null);
                      setIsVipModalOpen(true);
                    }}
                    className="min-h-[52px] rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-105 text-slate-950 px-3.5 py-2 flex items-center justify-between gap-2 shadow-md active:scale-[0.98] transition-all"
                  >
                    <div className="flex items-center gap-2 min-w-0 text-start">
                      <VipBrandIcon className="w-6 h-6 shrink-0 drop-shadow-xs" />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">
                          Открыть VIP Пасс
                        </div>
                        <div className="text-[10.5px] font-bold opacity-85 truncate">
                          15,99€ ({formatConvertedEurPrice(WINTER_EVENT_VIP_PRICE_EUR, region)})
                        </div>
                      </div>
                    </div>
                    <KeyRound className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>

              {/* Navigation Tabs */}
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-full bg-black/25">
                {[
                  { id: 'tracks', label: 'Дорожки (13 ур.)' },
                  { id: 'quests', label: 'Задания' },
                  { id: 'frames', label: 'Рамки аватарки' },
                ].map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id as 'tracks' | 'quests' | 'frames')}
                      className={`min-h-[38px] px-2 rounded-full text-xs font-semibold transition-all ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 chat-scroll">
              {activeTab === 'tracks' && (
                <>
                  {/* Next Level Unlock Bar */}
                  <div className="rounded-[24px] bg-white dark:bg-[#1C1F2B] border border-black/[0.07] dark:border-white/[0.08] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                    {nextLevelToUnlock ? (
                      <>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#111318] dark:text-[#F0F2F8]">
                            Открыть уровень {nextLevelToUnlock.level} из {EVENT_PASS_LEVELS.length}
                          </div>
                          <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] flex items-center gap-1.5 mt-0.5">
                            <span>Стоимость: {nextLevelToUnlock.costAnthropics}</span>
                            <AnthropicBrandIcon className="w-4 h-4 shrink-0" />
                            <span>Антропиков</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={eventState.anthropics < nextLevelToUnlock.costAnthropics}
                          onClick={onUnlockNextLevel}
                          style={
                            eventState.anthropics >= nextLevelToUnlock.costAnthropics
                              ? {
                                  backgroundColor: 'var(--m3-accent)',
                                  color: 'var(--m3-on-accent)',
                                }
                              : undefined
                          }
                          className={`min-h-[44px] px-5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all ${
                            eventState.anthropics >= nextLevelToUnlock.costAnthropics
                              ? 'shadow-sm active:scale-[0.97]'
                              : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#8E93A6] cursor-not-allowed'
                          }`}
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>
                            {eventState.anthropics >= nextLevelToUnlock.costAnthropics
                              ? `Открыть ур. ${nextLevelToUnlock.level} (-${nextLevelToUnlock.costAnthropics})`
                              : `Нужно ${nextLevelToUnlock.costAnthropics} Антропиков`}
                          </span>
                        </button>
                      </>
                    ) : (
                      <div className="w-full flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
                          <Trophy className="w-5 h-5 shrink-0" />
                          <span>Все 13 уровней Зимнего Сезона открыты!</span>
                        </div>
                        <span className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          Заберите все награды ниже
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Two Tracks Header */}
                  <div className="grid grid-cols-[54px_1fr_1fr] gap-2 px-2 text-[11px] font-bold uppercase tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                    <div>Ур.</div>
                    <div>Бесплатная дорожка</div>
                    <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-300">
                      <VipBrandIcon className="w-4 h-4" />
                      <span>VIP Пасс (15,99€)</span>
                    </div>
                  </div>

                  {/* 13 Dual-Track Levels */}
                  <div className="space-y-2.5">
                    {EVENT_PASS_LEVELS.map((lvl) => {
                      const unlocked = eventState.unlockedLevel >= lvl.level;
                      const freeClaimed = eventState.claimedFreeLevels.includes(lvl.level);
                      const vipClaimed = eventState.claimedVipLevels.includes(lvl.level);
                      const canClaimFree = unlocked && !freeClaimed;
                      const canClaimVip =
                        unlocked && eventState.vipPassUnlocked && !vipClaimed;

                      return (
                        <div
                          key={lvl.level}
                          className={`grid grid-cols-[54px_1fr_1fr] gap-2 items-stretch rounded-[22px] p-2 border transition-all ${
                            unlocked
                              ? 'bg-white dark:bg-[#1C1F2B] border-[var(--m3-accent)]/35 shadow-2xs'
                              : 'bg-white/60 dark:bg-[#181A23]/80 border-black/[0.06] dark:border-white/[0.06] opacity-85'
                          }`}
                        >
                          {/* Level Badge */}
                          <div className="rounded-2xl bg-[#F2F4FA] dark:bg-[#242836] flex flex-col items-center justify-center p-1.5 text-center">
                            <span className="font-display text-sm font-extrabold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                              {lvl.level}
                            </span>
                            <span className="text-[10px] font-mono text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums inline-flex items-center gap-0.5">
                              <span>{lvl.costAnthropics}</span>
                              <AnthropicBrandIcon className="w-3 h-3 shrink-0" />
                            </span>
                          </div>

                          {/* Free Track Reward */}
                          <button
                            type="button"
                            disabled={!canClaimFree}
                            onClick={() =>
                              handleRewardClick(lvl.level, 'free', lvl.freeReward)
                            }
                            className={`rounded-2xl p-2.5 border text-start flex flex-col justify-between gap-1.5 transition-all ${
                              freeClaimed
                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-200'
                                : canClaimFree
                                ? 'bg-[var(--m3-accent-soft)] border-[var(--m3-accent)] text-[#111318] dark:text-[#F0F2F8] hover:brightness-95 active:scale-[0.98]'
                                : 'bg-[#F5F7FC] dark:bg-[#222532] border-transparent text-[#5A5F72] dark:text-[#9FA4B5]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1.5">
                              <span className="w-9 h-9 flex items-center justify-center shrink-0">
                                <EventRewardIcon reward={lvl.freeReward} />
                              </span>
                              <span className="text-[10px] font-bold shrink-0">
                                {freeClaimed ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                ) : !unlocked ? (
                                  <Lock className="w-3 h-3 opacity-60" />
                                ) : null}
                              </span>
                            </div>
                            <div className="text-[11.5px] font-semibold leading-snug">
                              {lvl.freeReward.label}
                            </div>
                            <div className="text-[10px] font-bold opacity-80">
                              {freeClaimed
                                ? 'Получено'
                                : canClaimFree
                                ? 'Нажмите, чтобы забрать'
                                : 'Заблокировано'}
                            </div>
                          </button>

                          {/* Paid VIP Track Reward */}
                          <button
                            type="button"
                            onClick={() => {
                              if (!eventState.vipPassUnlocked) {
                                setVipFeedback(null);
                                setIsVipModalOpen(true);
                                return;
                              }
                              if (canClaimVip) {
                                handleRewardClick(lvl.level, 'vip', lvl.vipReward);
                              }
                            }}
                            className={`rounded-2xl p-2.5 border text-start flex flex-col justify-between gap-1.5 transition-all ${
                              vipClaimed
                                ? 'bg-amber-500/15 border-amber-500/35 text-amber-800 dark:text-amber-200'
                                : canClaimVip
                                ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/15 border-amber-400 text-[#111318] dark:text-[#F0F2F8] active:scale-[0.98]'
                                : 'bg-amber-500/[0.06] dark:bg-amber-500/[0.08] border-amber-500/20 text-[#5A5F72] dark:text-[#B5B8C5]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1.5">
                              <span className="w-9 h-9 flex items-center justify-center shrink-0">
                                <EventRewardIcon reward={lvl.vipReward} />
                              </span>
                              <span className="text-[10px] font-bold shrink-0">
                                {vipClaimed ? (
                                  <Check className="w-3.5 h-3.5 text-amber-500" />
                                ) : !eventState.vipPassUnlocked ? (
                                  <VipBrandIcon className="w-4 h-4" />
                                ) : !unlocked ? (
                                  <Lock className="w-3 h-3 opacity-60" />
                                ) : null}
                              </span>
                            </div>
                            <div className="text-[11.5px] font-semibold leading-snug">
                              {lvl.vipReward.label}
                            </div>
                            <div className="text-[10px] font-bold opacity-85">
                              {vipClaimed
                                ? 'Получено'
                                : !eventState.vipPassUnlocked
                                ? 'Нужен VIP Пасс'
                                : canClaimVip
                                ? 'Забрать VIP награду'
                                : 'Откройте уровень'}
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {activeTab === 'quests' && (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 px-4 py-3 text-xs text-emerald-900 dark:text-emerald-100 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <SocialCreditBrandIcon className="w-5 h-5 shrink-0" />
                      <span>
                        Бонус от Социального Кредита ({socialCreditScore}):
                      </span>
                    </span>
                    <strong className="font-mono shrink-0">
                      +{scBonus} Антропиков к каждому заданию
                    </strong>
                  </div>

                  {EVENT_QUESTS.map((quest) => {
                    const progress = Math.min(
                      quest.target,
                      eventState.questProgress[quest.id] || 0
                    );
                    const claimed = Boolean(eventState.questClaimed[quest.id]);
                    const completed = progress >= quest.target;
                    const totalReward = quest.baseRewardAnthropics + scBonus;

                    return (
                      <div
                        key={quest.id}
                        className="rounded-[24px] bg-white dark:bg-[#1C1F2B] border border-black/[0.06] dark:border-white/[0.08] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span
                            className="w-11 h-11 rounded-2xl bg-[#F2F4FA] dark:bg-[#252836] flex items-center justify-center shrink-0"
                            style={{ color: 'var(--m3-accent-ink)' }}
                          >
                            <MaterialFeatureIcon iconKey={quest.iconKey} className="w-5 h-5" />
                          </span>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8]">
                                {quest.title}
                              </h3>
                              <span className="text-[11px] font-mono font-semibold text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                                {progress}/{quest.target}
                              </span>
                              {quest.rewardLuck > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1 tabular-nums">
                                  <CloverLuckIcon className="w-3 h-3 shrink-0" />
                                  <span>+{quest.rewardLuck}% Удачи</span>
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                              {quest.description}
                            </p>
                            <div className="w-full h-1.5 rounded-full bg-[#EAEFF8] dark:bg-[#272B3A] overflow-hidden">
                              <div
                                style={{
                                  width: `${Math.round((progress / quest.target) * 100)}%`,
                                  backgroundColor: 'var(--m3-accent)',
                                }}
                                className="h-full rounded-full transition-all duration-300"
                              />
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={!completed || claimed}
                          onClick={() => onClaimQuest(quest.id)}
                          style={
                            completed && !claimed
                              ? {
                                  backgroundColor: 'var(--m3-accent)',
                                  color: 'var(--m3-on-accent)',
                                }
                              : undefined
                          }
                          className={`min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-all ${
                            claimed
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : completed
                              ? 'shadow-sm active:scale-[0.97]'
                              : 'bg-[#F2F4FA] dark:bg-[#252836] text-[#8E93A6] cursor-not-allowed'
                          }`}
                        >
                          <AnthropicBrandIcon className="w-4 h-4 shrink-0" />
                          <span>
                            {claimed
                              ? 'Получено'
                              : `+${totalReward} Ант. · +${quest.rewardLuck}%`}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'frames' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 px-1">
                    <FrameBrandIcon className="w-6 h-6 shrink-0" />
                    <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                      Разблокируйте светящиеся рамки в дорожках Ивент-пасса, сундуках или Колесе Фортуны и наденьте их на свой аватар!
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {AVATAR_FRAMES.map((frame) => {
                      const owned = eventState.unlockedFrames.includes(frame.id);
                      const equipped = eventState.activeFrameId === frame.id;
                      return (
                        <div
                          key={frame.id}
                          className={`rounded-[24px] border p-4 flex items-center justify-between gap-3 ${
                            equipped
                              ? 'bg-white dark:bg-[#1E2230] border-[var(--m3-accent)] shadow-sm'
                              : 'bg-white dark:bg-[#1C1F2B] border-black/[0.06] dark:border-white/[0.08]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              style={{
                                background: frame.ringGradient,
                                boxShadow: `0 0 14px ${frame.glowColor}`,
                              }}
                              className="w-12 h-12 rounded-full p-[3px] shrink-0"
                            >
                              <div className="w-full h-full rounded-full bg-[#151822] text-white flex items-center justify-center">
                                <MaterialFeatureIcon iconKey={frame.iconKey} className="w-5 h-5" />
                              </div>
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#111318] dark:text-[#F0F2F8] truncate">
                                {frame.name}
                              </div>
                              <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                                {frame.rarity}
                              </div>
                              <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] line-clamp-1">
                                {frame.description}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={!owned}
                            onClick={() => onEquipFrame(equipped ? null : frame.id)}
                            className={`min-h-[38px] px-3 rounded-full text-xs font-semibold shrink-0 transition-all ${
                              equipped
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                                : owned
                                ? 'bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#262A3A] text-[#111318] dark:text-[#F0F2F8]'
                                : 'bg-[#F2F4FA] dark:bg-[#222532] text-[#8E93A6] cursor-not-allowed'
                            }`}
                          >
                            {equipped ? 'Надето' : owned ? 'Надеть' : 'Закрыто'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Paid VIP Pass (15,99€) Purchase & Master Key Submodal */}
          <AnimatePresence>
            {isVipModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsVipModalOpen(false);
                }}
                className="fixed inset-0 z-[105] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.92, y: 14, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.92, y: 10, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-amber-500/35 p-5 sm:p-6 space-y-4 shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                        <VipBrandIcon className="w-8 h-8" />
                      </span>
                      <div>
                        <h3 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                          VIP Ивент-пасс ZIORDR
                        </h3>
                        <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                          Стоимость: 15,99€ ({formatConvertedEurPrice(WINTER_EVENT_VIP_PRICE_EUR, region)})
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsVipModalOpen(false)}
                      className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[#5A5F72] dark:text-[#D5D9E6]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs leading-relaxed text-[#434A5E] dark:text-[#B8C2D8]">
                    Для покупки платного VIP Ивент-пасса (15,99€) напишите разработчику ZIORDR Studio в Telegram — вы получите персональный ключ активации.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <a
                      href="https://t.me/ziordr_studio"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="min-h-[44px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <TelegramIcon className="w-4 h-4" />
                      <span>@ziordr_studio</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyTg}
                      className="min-h-[44px] px-4 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] flex items-center justify-center gap-1.5"
                    >
                      {copiedTg ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedTg ? 'Скопировано' : 'Копировать @ziordr_studio'}</span>
                    </button>
                  </div>

                  <form onSubmit={handleVipKeySubmit} className="space-y-2.5 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
                    <label className="block text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                      У вас уже есть ключ активации?
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={vipKeyInput}
                        onChange={(e) => setVipKeyInput(e.target.value)}
                        placeholder={`Например: ${WINTER_VIP_MASTER_KEY}`}
                        className="flex-1 h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.1] text-sm font-mono uppercase text-[#111318] dark:text-[#F0F2F8] focus:outline-none focus:border-[var(--m3-accent)]"
                      />
                      <button
                        type="submit"
                        className="min-h-[44px] px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shrink-0"
                      >
                        Активировать
                      </button>
                    </div>
                    {vipFeedback && (
                      <p
                        className={`text-xs font-semibold ${
                          vipFeedback.ok
                            ? 'text-emerald-600 dark:text-emerald-300'
                            : 'text-[#B3261E] dark:text-[#F2B8B5]'
                        }`}
                      >
                        {vipFeedback.message}
                      </p>
                    )}
                  </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Interactive Chest Opening Celebration Modal */}
          <AnimatePresence>
            {openingChestDrop && (() => {
              const chestTier =
                openingChestDrop.chestTier ||
                (openingChestDrop.chestName.includes('Легендарный')
                  ? 'legendary'
                  : openingChestDrop.chestName.includes('Серебряный')
                  ? 'silver'
                  : 'bronze');
              return (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpeningChestDrop(null);
                  }}
                  className="fixed inset-0 z-[108] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.84, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full max-w-sm rounded-[32px] bg-gradient-to-b from-[#1F2436] to-[#131622] text-white border border-amber-400/40 p-6 text-center space-y-4 shadow-2xl overflow-hidden relative"
                  >
                    <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
                      <motion.div
                        aria-hidden="true"
                        animate={
                          chestShakePhase
                            ? { scale: [0.6, 1.3, 1], opacity: [0.2, 0.9, 0.5] }
                            : { scale: [1, 1.08, 1], opacity: [0.35, 0.55, 0.35] }
                        }
                        transition={{
                          duration: chestShakePhase ? 0.65 : 2.6,
                          repeat: chestShakePhase ? 0 : Infinity,
                          ease: 'easeInOut',
                        }}
                        className={`absolute inset-2 rounded-full blur-xl ${
                          chestTier === 'legendary'
                            ? 'bg-sky-400/55'
                            : chestTier === 'silver'
                            ? 'bg-cyan-300/45'
                            : 'bg-amber-400/45'
                        }`}
                      />
                      <motion.div
                        animate={
                          chestShakePhase
                            ? {
                                rotate: [0, -10, 10, -8, 8, -4, 4, 0],
                                scale: [0.88, 1.12, 0.96, 1.06, 1],
                                y: [0, -6, 0, -4, 0],
                              }
                            : { y: [0, -4, 0], rotate: 0, scale: 1 }
                        }
                        transition={{
                          duration: chestShakePhase ? 0.65 : 2.4,
                          repeat: chestShakePhase ? 0 : Infinity,
                          ease: 'easeInOut',
                        }}
                      >
                        <ChestBrandIcon
                          tier={chestTier}
                          className="w-24 h-24 relative z-10 drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
                        />
                      </motion.div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                        Сундук открыт!
                      </div>
                      <h3 className="font-display text-lg font-extrabold">
                        {openingChestDrop.chestName}
                      </h3>
                    </div>

                    <div className="rounded-2xl bg-white/[0.07] border border-white/10 p-3.5 space-y-2.5 text-xs font-semibold">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-sky-200">
                          <TokenBrandIcon className="w-5 h-5" />
                          <span>Жетоны ORETM</span>
                        </span>
                        <span className="font-mono text-sm">+{openingChestDrop.tokens}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-emerald-200">
                          <SocialCreditBrandIcon className="w-5 h-5" />
                          <span>Социальный Кредит</span>
                        </span>
                        <span className="font-mono text-sm">+{openingChestDrop.socialCredit}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-orange-200">
                          <AnthropicBrandIcon className="w-5 h-5 shrink-0" />
                          <span>Антропики</span>
                        </span>
                        <span className="font-mono text-sm">+{openingChestDrop.anthropics}</span>
                      </div>
                      {openingChestDrop.title && (
                        <div className="pt-2 border-t border-white/10 text-amber-200 flex items-center justify-center gap-1.5">
                          <TitleBrandIcon className="w-5 h-5 shrink-0" />
                          <span>Новый титул: «{openingChestDrop.title}»</span>
                        </div>
                      )}
                      {openingChestDrop.frameId && (
                        <div className="pt-2 border-t border-white/10 text-sky-200 flex items-center justify-center gap-1.5">
                          <FrameBrandIcon className="w-5 h-5 shrink-0" />
                          <span>Новая рамка: «{getAvatarFrameMeta(openingChestDrop.frameId)?.name}»</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setOpeningChestDrop(null)}
                      className="w-full min-h-[46px] rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm active:scale-[0.98] transition-all"
                    >
                      Забрать добычу!
                    </button>
                  </motion.div>
                </motion.div>
              );
            })()}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
