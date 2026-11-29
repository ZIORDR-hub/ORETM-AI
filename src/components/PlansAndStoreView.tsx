import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Coins,
  Crown,
  Gift,
  Globe,
  Receipt,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PROMO_DAYS_TOTAL,
  SUBSCRIPTION_PLANS,
  TOKEN_COSTS,
  TOKEN_PACKS,
  formatConvertedEurPrice,
  formatGiftCountdown,
  getDailyGiftStatus,
  getPlanMeta,
  getRegionCurrencyMeta,
  type SubscriptionTierId,
  type TokenEconomyState,
  type TokenPackMeta,
  type TokenTransactionRecord,
} from '../utils/tokenEconomy';
import type { SocialCreditState } from '../utils/socialCredit';
import {
  PromocodeRedeemPanel,
  type PromocodeRedeemHandlerResult,
} from './PromocodeRedeemPanel';
import { RegionCurrencyModal } from './RegionCurrencyPicker';
import { SocialCreditCounterBadge } from './SocialCreditBadge';
import { ZiordrLogo } from './ZiordrLogo';

interface PlansAndStoreViewProps {
  initialTab?: 'plans' | 'store' | 'promocodes' | 'receipts';
  tokenEconomy: TokenEconomyState;
  socialCredit?: SocialCreditState;
  isKebabThemeActive?: boolean;
  onBackToChat: () => void;
  onTabChange?: (tab: 'plans' | 'store' | 'promocodes' | 'receipts') => void;
  onClaimDailyGift: () => { claimed: boolean; reward: number };
  onSelectRegion: (regionId: string) => void;
  onCheckoutPlan: (tierId: SubscriptionTierId) => void;
  onCheckoutPack: (pack: TokenPackMeta) => void;
  onRedeemPromocode?: (code: string) => PromocodeRedeemHandlerResult;
  onToggleKebabTheme?: () => void;
}

export function PlansAndStoreView({
  initialTab = 'plans',
  tokenEconomy,
  socialCredit,
  isKebabThemeActive = false,
  onBackToChat,
  onTabChange,
  onClaimDailyGift,
  onSelectRegion,
  onCheckoutPlan,
  onCheckoutPack,
  onRedeemPromocode,
  onToggleKebabTheme,
}: PlansAndStoreViewProps) {
  const [activeTab, setActiveTab] = useState<
    'plans' | 'store' | 'promocodes' | 'receipts'
  >(initialTab);
  const [isRegionOpen, setIsRegionOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] =
    useState<TokenTransactionRecord | null>(null);
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [justClaimedAmount, setJustClaimedAmount] = useState<number | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const giftStatus = getDailyGiftStatus(tokenEconomy, nowTs);

  useEffect(() => {
    if (giftStatus.available) return;
    const id = window.setInterval(() => {
      setNowTs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [giftStatus.available]);

  const region = getRegionCurrencyMeta(tokenEconomy.regionId);
  const activePlan = getPlanMeta(tokenEconomy.subscriptionTier);

  const handleClaimClick = () => {
    const res = onClaimDailyGift();
    if (res.claimed) {
      setNowTs(Date.now());
      setJustClaimedAmount(res.reward);
      window.setTimeout(() => setJustClaimedAmount(null), 3200);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-5 space-y-5">
      {/* Header + Balance + Region Picker */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToChat}
            aria-label="Назад к чату"
            className="w-10 h-10 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.94] transition-all shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F0F2F8]">
                {activeTab === 'plans'
                  ? 'Подписки ORETM AI'
                  : activeTab === 'store'
                  ? 'Магазин жетонов'
                  : activeTab === 'promocodes'
                  ? 'Промокоды и Репутация'
                  : 'История и Чеки'}
              </h1>
              <span
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1"
              >
                {activePlan.vipBadge && <Crown className="w-3 h-3" />}
                <span>{activePlan.name}</span>
              </span>
            </div>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
              Обычный чат с ИИ — всегда 0 жетонов · Цены в {region.currencyCode}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {socialCredit && (
            <SocialCreditCounterBadge score={socialCredit.score} compact />
          )}

          <motion.div
            key={tokenEconomy.balance}
            initial={{ scale: 0.9, y: -2 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            className="min-h-[40px] px-3.5 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.07] dark:border-white/[0.08] flex items-center gap-2 shadow-2xs"
          >
            <Coins
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--m3-accent)' }}
            />
            <span className="font-mono text-sm font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
              {tokenEconomy.balance}
            </span>
            <span className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
              жетонов
            </span>
          </motion.div>

          <button
            type="button"
            onClick={() => setIsRegionOpen(true)}
            className="min-h-[40px] px-3.5 rounded-full bg-white dark:bg-[#1E2028] hover:bg-[#F3F6FC] dark:hover:bg-[#262936] border border-black/[0.07] dark:border-white/[0.08] flex items-center gap-1.5 text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.96] m3-transition"
          >
            <span>{region.flag}</span>
            <span>{region.currencyCode}</span>
            <Globe className="w-3.5 h-3.5 opacity-70" />
          </button>
        </div>
      </div>

      {/* Segmented Control: Планы | Магазин | Промокоды | История и Чеки */}
      <div
        role="tablist"
        aria-label="Разделы магазина и подписок"
        className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-[22px] bg-[#E8EDF7] dark:bg-[#191B23] border border-black/[0.05] dark:border-white/[0.07]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'plans'}
          onClick={() => {
            setActiveTab('plans');
            onTabChange?.('plans');
          }}
          style={
            activeTab === 'plans'
              ? {
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }
              : undefined
          }
          className={`min-h-[44px] px-2.5 sm:px-3 rounded-[16px] text-[12.5px] sm:text-[13.5px] font-semibold flex items-center justify-center gap-1.5 sm:gap-2 m3-transition ${
            activeTab === 'plans'
              ? 'shadow-xs'
              : 'text-[#5A5F72] dark:text-[#9FA4B5]'
          }`}
        >
          <Crown className="w-4 h-4 shrink-0" />
          <span className="truncate">Планы</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'store'}
          onClick={() => {
            setActiveTab('store');
            onTabChange?.('store');
          }}
          style={
            activeTab === 'store'
              ? {
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }
              : undefined
          }
          className={`min-h-[44px] px-2.5 sm:px-3 rounded-[16px] text-[12.5px] sm:text-[13.5px] font-semibold flex items-center justify-center gap-1.5 sm:gap-2 m3-transition ${
            activeTab === 'store'
              ? 'shadow-xs'
              : 'text-[#5A5F72] dark:text-[#9FA4B5]'
          }`}
        >
          <ShoppingBag className="w-4 h-4 shrink-0" />
          <span className="truncate">Магазин</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'promocodes'}
          onClick={() => {
            setActiveTab('promocodes');
            onTabChange?.('promocodes');
          }}
          style={
            activeTab === 'promocodes'
              ? {
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }
              : undefined
          }
          className={`min-h-[44px] px-2.5 sm:px-3 rounded-[16px] text-[12.5px] sm:text-[13.5px] font-semibold flex items-center justify-center gap-1.5 sm:gap-2 m3-transition ${
            activeTab === 'promocodes'
              ? 'shadow-xs'
              : 'text-[#5A5F72] dark:text-[#9FA4B5]'
          }`}
        >
          <Tag className="w-4 h-4 shrink-0" />
          <span className="truncate">Промокоды</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'receipts'}
          onClick={() => {
            setActiveTab('receipts');
            onTabChange?.('receipts');
          }}
          style={
            activeTab === 'receipts'
              ? {
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }
              : undefined
          }
          className={`min-h-[44px] px-2.5 sm:px-3 rounded-[16px] text-[12.5px] sm:text-[13.5px] font-semibold flex items-center justify-center gap-1.5 sm:gap-2 m3-transition ${
            activeTab === 'receipts'
              ? 'shadow-xs'
              : 'text-[#5A5F72] dark:text-[#9FA4B5]'
          }`}
        >
          <Receipt className="w-4 h-4 shrink-0" />
          <span className="truncate">История и Чеки</span>
        </button>
      </div>

      {/* Animated Tab Body */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
          className="space-y-5"
        >
      {/* Promocodes Tab */}
      {activeTab === 'promocodes' && socialCredit && onRedeemPromocode && (
        <PromocodeRedeemPanel
          socialCredit={socialCredit}
          tokenBalance={tokenEconomy.balance}
          isKebabThemeActive={isKebabThemeActive}
          onRedeemCode={onRedeemPromocode}
          onToggleKebabTheme={onToggleKebabTheme}
        />
      )}

      {/* Daily Gift Widget (Once per 24h) */}
      {activeTab !== 'promocodes' && (
      <div className="m3-airy-card m3-shell-card rounded-[26px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-5 sm:p-6 space-y-3.5 shadow-[0_6px_22px_rgba(15,23,42,0.04)] dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span
              style={{
                backgroundColor: 'var(--m3-accent-container)',
                color: 'var(--m3-on-accent-container)',
              }}
              className="w-11 h-11 rounded-[16px] flex items-center justify-center shrink-0"
            >
              <Gift className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-[15.5px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  Ежедневный подарок
                </h2>
                <span
                  style={{
                    backgroundColor: 'var(--m3-accent-soft)',
                    color: 'var(--m3-accent-ink)',
                  }}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                >
                  {giftStatus.nextPromoLabel}
                </span>
              </div>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                {giftStatus.isPromoPeriod
                  ? `Стартовый бонус первых ${PROMO_DAYS_TOTAL} дней: +5 жетонов каждые 24 часа`
                  : tokenEconomy.subscriptionTier !== 'basic'
                  ? 'Бонус вашей подписки: +8 жетонов каждые 24 часа'
                  : 'Бесплатный тариф: +2–3 жетона в день (с подпиской Plus/Premium — +8 жетонов)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!giftStatus.available}
            onClick={handleClaimClick}
            style={
              giftStatus.available
                ? {
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }
                : undefined
            }
            className={`min-h-[44px] px-4 rounded-full text-xs font-semibold flex items-center gap-2 shrink-0 m3-transition ${
              giftStatus.available
                ? 'active:scale-[0.96] shadow-xs'
                : 'bg-[#EEF2FA] dark:bg-[#242836] text-[#5A5F72] dark:text-[#9FA4B5] cursor-default tabular-nums'
            }`}
          >
            {giftStatus.available ? (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Забрать +{giftStatus.rewardAmount} жетонов</span>
              </>
            ) : (
              <>
                <Clock className="w-4 h-4" />
                <span>Через {formatGiftCountdown(giftStatus.msRemaining)}</span>
              </>
            )}
          </button>
        </div>

        {/* 5-Day Promo Progress Strip */}
        <div className="space-y-1.5">
          <div className="grid grid-cols-5 gap-1.5">
            {Array.from({ length: PROMO_DAYS_TOTAL }, (_, idx) => {
              const dayNum = idx + 1;
              const isClaimed = idx < tokenEconomy.promoDaysClaimed;
              const isCurrent =
                giftStatus.isPromoPeriod && dayNum === giftStatus.promoDayNumber;
              return (
                <div
                  key={dayNum}
                  style={
                    isClaimed
                      ? {
                          backgroundColor: 'var(--m3-accent)',
                          color: 'var(--m3-on-accent)',
                        }
                      : isCurrent
                      ? {
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                          borderColor: 'var(--m3-accent)',
                        }
                      : undefined
                  }
                  className={`rounded-xl px-2 py-1.5 text-center border text-[11px] font-semibold tabular-nums ${
                    isClaimed
                      ? 'border-transparent'
                      : isCurrent
                      ? ''
                      : 'bg-[#F3F6FC] dark:bg-[#232632] border-black/[0.05] dark:border-white/[0.06] text-[#6B7185] dark:text-[#8E93A6]'
                  }`}
                >
                  <div>День {dayNum}/5</div>
                  <div className="text-[10px] opacity-85">+5 ж.</div>
                </div>
              );
            })}
          </div>
          <AnimatePresence>
            {justClaimedAmount !== null && (
              <motion.p
                initial={{ opacity: 0, y: -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className="text-xs font-semibold flex items-center gap-1.5"
                style={{ color: 'var(--m3-accent)' }}
              >
                <Check className="w-3.5 h-3.5" />
                <span>Начислено +{justClaimedAmount} жетонов на баланс!</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
      )}

      {/* PLANS TAB */}
      {activeTab === 'plans' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isActive = tokenEconomy.subscriptionTier === plan.id;
            const formattedPrice =
              plan.baseEurMonthly === 0
                ? formatConvertedEurPrice(0, region)
                : formatConvertedEurPrice(plan.baseEurMonthly, region);

            return (
              <div
                key={plan.id}
                style={
                  plan.highlighted || isActive
                    ? { borderColor: 'var(--m3-accent)' }
                    : undefined
                }
                className={`m3-airy-card m3-shell-card rounded-[26px] bg-white dark:bg-[#1A1C24] p-5 sm:p-6 flex flex-col justify-between space-y-5 ${
                  plan.highlighted || isActive
                    ? 'border-2 shadow-[0_10px_28px_rgba(15,23,42,0.06)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.35)]'
                    : 'border border-black/[0.07] dark:border-white/[0.08]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                          {plan.name}
                        </h2>
                        {plan.vipBadge && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F7E7B4] text-[#5C4100]">
                            VIP
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                        {plan.dailyGiftAfterPromo}
                      </p>
                    </div>
                    <span
                      style={
                        isActive || plan.highlighted
                          ? {
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                            }
                          : undefined
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                        isActive || plan.highlighted
                          ? ''
                          : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#323746] dark:text-[#D5D9E6]'
                      }`}
                    >
                      {isActive ? 'Текущий' : plan.badge}
                    </span>
                  </div>

                  <div className="font-display text-2xl font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                    {formattedPrice}{' '}
                    <span className="text-xs font-normal text-[#5A5F72] dark:text-[#9FA4B5]">
                      / мес
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-[13.5px] text-[#323746] dark:text-[#D5D9E6]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-[#EEF2FA] dark:bg-[#252836] flex items-center justify-center shrink-0 mt-0.5">
                          <Check
                            className="w-3 h-3"
                            style={{ color: 'var(--m3-accent)' }}
                          />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {plan.id === 'basic' || isActive ? (
                  <button
                    type="button"
                    disabled
                    className="w-full min-h-[46px] rounded-full bg-[#EEF2FA] dark:bg-[#232632] text-sm font-medium text-[#5A5F72] dark:text-[#9FA4B5] cursor-default"
                  >
                    {isActive ? 'Активный тариф' : 'Базовый тариф'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onCheckoutPlan(plan.id)}
                    style={{
                      backgroundColor: plan.highlighted
                        ? 'var(--m3-accent)'
                        : 'var(--m3-accent-container)',
                      color: plan.highlighted
                        ? 'var(--m3-on-accent)'
                        : 'var(--m3-on-accent-container)',
                    }}
                    className="w-full min-h-[46px] px-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-xs"
                  >
                    <Star className="w-4 h-4 shrink-0" />
                    <span>Выбрать {plan.name}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* STORE TAB */}
      {activeTab === 'store' && (
        <div className="space-y-4">
          {/* Region Selector Banner */}
          <div className="rounded-[22px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xl leading-none shrink-0">{region.flag}</span>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                  Регион и валюта цен: {region.countryRu} ({region.currencyCode})
                </div>
                <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                  50+ стран с автоматическим пересчётом цен в местной валюте
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsRegionOpen(true)}
              style={{
                backgroundColor: 'var(--m3-accent-container)',
                color: 'var(--m3-on-accent-container)',
              }}
              className="min-h-[36px] px-3.5 rounded-full text-xs font-semibold shrink-0 active:scale-[0.96] m3-transition"
            >
              Изменить
            </button>
          </div>

          {/* Token Packs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {TOKEN_PACKS.map((pack) => {
              const priceLabel = formatConvertedEurPrice(pack.baseEur, region);
              return (
                <div
                  key={pack.id}
                  style={
                    pack.popular ? { borderColor: 'var(--m3-accent)' } : undefined
                  }
                  className={`m3-airy-card m3-shell-card rounded-[24px] bg-white dark:bg-[#1A1C24] p-5 flex flex-col justify-between space-y-4 ${
                    pack.popular
                      ? 'border-2 shadow-sm'
                      : 'border border-black/[0.07] dark:border-white/[0.08]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                        <Coins className="w-5 h-5" />
                      </span>
                      {pack.bonusLabel && (
                        <span
                          style={{
                            backgroundColor: 'var(--m3-accent-soft)',
                            color: 'var(--m3-accent-ink)',
                          }}
                          className="px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold"
                        >
                          {pack.bonusLabel}
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="font-display text-2xl font-bold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                        {pack.tokens}
                      </div>
                      <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                        жетонов ORETM AI
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onCheckoutPack(pack)}
                    style={{
                      backgroundColor: pack.popular
                        ? 'var(--m3-accent)'
                        : 'var(--m3-accent-container)',
                      color: pack.popular
                        ? 'var(--m3-on-accent)'
                        : 'var(--m3-on-accent-container)',
                    }}
                    className="w-full min-h-[42px] px-3 rounded-full text-xs font-semibold tabular-nums active:scale-[0.97] m3-transition"
                  >
                    Купить · {priceLabel}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Transparent Token Cost Breakdown */}
          <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                Расход жетонов по инструментам
              </h2>
              <span className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">
                Возврат при сбое сервера
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
              {[
                { label: 'Обычный чат с ИИ', cost: `${TOKEN_COSTS.chat} жетонов · Бесплатно` },
                { label: 'Код в Code Studio', cost: `${TOKEN_COSTS.codeStudio} жетон` },
                { label: 'Улучшение фото (ИИ)', cost: `${TOKEN_COSTS.photoEnhance} жетон` },
                { label: 'Создать картинку', cost: `${TOKEN_COSTS.image} жетона` },
                { label: 'Создать GIF', cost: `${TOKEN_COSTS.gif} жетона` },
                { label: 'Видеогенерация', cost: `${TOKEN_COSTS.video} жетонов` },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl bg-[#F4F7FC] dark:bg-[#232632] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="font-medium text-[#1A1C22] dark:text-[#E6E1E5]">
                    {item.label}
                  </span>
                  <span
                    className="font-mono font-semibold shrink-0"
                    style={{ color: 'var(--m3-accent)' }}
                  >
                    {item.cost}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RECEIPTS & HISTORY TAB */}
      {activeTab === 'receipts' && (
        <div className="space-y-4">
          <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              >
                <Receipt className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  Официальные чеки и журнал жетонов
                </div>
                <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                  Нажмите на любую операцию, чтобы открыть чек с печатью ZIORDR Studio
                </div>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#EEF2FA] dark:bg-[#242836] text-xs font-mono font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
              Операций: {tokenEconomy.transactions.length}
            </span>
          </div>

          {tokenEconomy.transactions.length === 0 ? (
            <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.08] p-8 text-center text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
              История операций пока пуста.
            </div>
          ) : (
            <div className="rounded-[26px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06] shadow-[0_6px_22px_rgba(15,23,42,0.04)] dark:shadow-none">
              {tokenEconomy.transactions.map((tx) => {
                const isPositive = tx.deltaTokens >= 0;
                const Icon =
                  tx.type === 'gift'
                    ? Gift
                    : tx.type === 'refund'
                    ? RotateCw
                    : tx.type === 'subscription'
                    ? Crown
                    : tx.type === 'spend'
                    ? Sparkles
                    : Coins;

                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => setSelectedReceipt(tx)}
                    className="w-full px-4 py-3.5 min-h-[64px] flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#212431] active:bg-[#EDF1FA] dark:active:bg-[#272B3B] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                          tx.type === 'spend'
                            ? 'bg-[#EEF2FA] dark:bg-[#252836] text-[#323746] dark:text-[#D5D9E6]'
                            : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8] truncate">
                            {tx.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-[10px] font-mono text-[#5A5F72] dark:text-[#9FA4B5]">
                            #{tx.receiptNumber}
                          </span>
                        </div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5">
                          {new Date(tx.createdAt).toLocaleString('ru-RU', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          · {tx.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="text-end shrink-0">
                      <div
                        className={`font-mono text-sm font-bold tabular-nums ${
                          isPositive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[#111318] dark:text-[#F0F2F8]'
                        }`}
                      >
                        {isPositive ? `+${tx.deltaTokens}` : tx.deltaTokens} ж.
                      </div>
                      <div className="text-[10.5px] font-medium text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                        Чек · остаток {tx.balanceAfter}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
        </motion.div>
      </AnimatePresence>

      {/* Official Receipt Modal with ZIORDR Studio Stamp */}
      <AnimatePresence>
        {selectedReceipt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedReceipt(null)}
            className="fixed inset-0 z-[75] bg-black/55 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`Чек ${selectedReceipt.receiptNumber}`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 12 }}
              transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 sm:p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ZiordrLogo size={42} />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5A5F72] dark:text-[#9FA4B5]">
                      Электронный чек
                    </div>
                    <h3 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8] truncate">
                      #{selectedReceipt.receiptNumber}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  aria-label="Закрыть чек"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#222531] border border-dashed border-black/[0.14] dark:border-white/[0.16] p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Операция</span>
                  <span className="font-semibold text-[#111318] dark:text-[#F0F2F8] text-end">
                    {selectedReceipt.title}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Дата и время</span>
                  <span className="font-mono text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                    {new Date(selectedReceipt.createdAt).toLocaleString('ru-RU')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Тариф</span>
                  <span className="font-medium text-[#111318] dark:text-[#F0F2F8]">
                    {selectedReceipt.planName || activePlan.name}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Регион / Валюта</span>
                  <span className="font-medium text-[#111318] dark:text-[#F0F2F8]">
                    {region.flag} {region.countryRu} ({region.currencyCode})
                  </span>
                </div>
                <div className="h-px bg-black/[0.07] dark:bg-white/[0.08] my-1" />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Жетоны</span>
                  <span
                    className={`font-mono text-sm font-bold tabular-nums ${
                      selectedReceipt.deltaTokens >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-[#111318] dark:text-[#F0F2F8]'
                    }`}
                  >
                    {selectedReceipt.deltaTokens >= 0
                      ? `+${selectedReceipt.deltaTokens}`
                      : selectedReceipt.deltaTokens}{' '}
                    ж.
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Остаток после операции</span>
                  <span className="font-mono font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
                    {selectedReceipt.balanceAfter} ж.
                  </span>
                </div>
                {selectedReceipt.amountLabel && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#5A5F72] dark:text-[#9FA4B5]">Стоимость</span>
                    <span className="font-semibold text-[#111318] dark:text-[#F0F2F8]">
                      {selectedReceipt.amountLabel}
                    </span>
                  </div>
                )}
              </div>

              {/* Official ZIORDR Studio Stamp / Seal */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#EEF3FC] dark:bg-[#232734] border border-black/[0.06] dark:border-white/[0.08] px-4 py-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Подтверждено · ZIORDR Studio</span>
                  </div>
                  <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                    {selectedReceipt.subtitle}
                  </div>
                </div>

                {/* Circular Official Seal */}
                <div className="relative w-16 h-16 rounded-full border-2 border-dashed border-[var(--m3-accent)]/65 flex items-center justify-center shrink-0 rotate-[-8deg] bg-white/70 dark:bg-[#171922]/80">
                  <div className="w-12 h-12 rounded-full border border-[var(--m3-accent)]/40 flex flex-col items-center justify-center">
                    <ZiordrLogo size={24} className="rounded-lg" />
                    <span className="text-[7px] font-bold tracking-wider uppercase mt-0.5 text-[#111318] dark:text-[#F0F2F8]">
                      ZIORDR
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="w-full min-h-[44px] rounded-full text-sm font-semibold active:scale-[0.98] m3-transition"
              >
                Готово
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <RegionCurrencyModal
        isOpen={isRegionOpen}
        onClose={() => setIsRegionOpen(false)}
        selectedRegionId={tokenEconomy.regionId}
        onSelectRegion={onSelectRegion}
      />
    </div>
  );
}
