import { useEffect } from 'react';
import { Check, Coins, Crown, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  formatConvertedEurPrice,
  getPlanMeta,
  getRegionCurrencyMeta,
  type SubscriptionTierId,
  type TokenPackMeta,
} from '../utils/tokenEconomy';

export type CheckoutSelection =
  | { kind: 'plan'; tierId: SubscriptionTierId }
  | { kind: 'pack'; pack: TokenPackMeta };

interface PremiumSheetProps {
  isOpen: boolean;
  onClose: () => void;
  selection?: CheckoutSelection | null;
  regionId?: string;
  onOpenStoreView?: (tab: 'plans' | 'store') => void;
}

export function PremiumSheet({
  isOpen,
  onClose,
  selection,
  regionId = 'de-eur',
  onOpenStoreView,
}: PremiumSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const region = getRegionCurrencyMeta(regionId);

  const isPack = selection?.kind === 'pack';
  const selectedPlan =
    selection?.kind === 'plan'
      ? getPlanMeta(selection.tierId)
      : getPlanMeta('premium');

  const title = isPack
    ? `Набор ${selection.pack.tokens} жетонов`
    : selectedPlan.name;

  const priceText = isPack
    ? formatConvertedEurPrice(selection.pack.baseEur, region)
    : `${formatConvertedEurPrice(selectedPlan.baseEurMonthly, region)} / мес`;

  const highlights = isPack
    ? [
        `Мгновенное пополнение баланса на ${selection.pack.tokens} жетонов`,
        'Жетоны не сгорают и работают для фото, GIF, видео, Code Studio и улучшения фото',
        'Автоматический возврат жетонов при перегрузке или сбое сервера',
      ]
    : selectedPlan.features;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="premium-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 dark:bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            className="relative z-10 w-full sm:max-w-md rounded-t-[26px] sm:rounded-[26px] bg-[#FFFFFF] dark:bg-[#1B1D24] border-t sm:border border-black/[0.08] dark:border-white/[0.09] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(0,0,0,0.16)] dark:shadow-[0_-12px_48px_rgba(0,0,0,0.52)]"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-3" />

            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                  {isPack ? (
                    <Coins className="w-5 h-5" />
                  ) : (
                    <Crown className="w-5 h-5" />
                  )}
                </span>
                <div className="min-w-0">
                  <h2
                    id="premium-title"
                    className="font-display text-lg font-semibold text-[#1A1C22] dark:text-[#F0F2F8] leading-tight truncate"
                  >
                    {title}
                  </h2>
                  <p className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                    {priceText} · {region.flag} {region.currencyCode}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть окно оплаты"
                className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#B5B8C5] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-[0.94] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Required Payment Unavailable Notice */}
            <div
              style={{
                backgroundColor: 'var(--m3-accent-container)',
                color: 'var(--m3-on-accent-container)',
              }}
              className="rounded-[22px] border border-[var(--m3-accent)]/25 px-4 py-4 mb-5 flex items-start gap-3"
            >
              <Sparkles className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="font-display text-[15.5px] font-semibold leading-snug text-balance">
                Оплата реальными деньгами пока что не работает и скоро станет доступна!
              </p>
            </div>

            {/* Planned Benefits */}
            <div className="space-y-2.5 mb-6">
              {highlights.map((benefit) => (
                <div key={benefit} className="flex items-start gap-3">
                  <span className="w-6 h-6 m3-icon-badge flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-[13.5px] leading-relaxed text-[#323746] dark:text-[#D5D9E6]">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              {onOpenStoreView && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStoreView(isPack ? 'plans' : 'store');
                  }}
                  className="flex-1 min-h-[46px] px-4 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.98] transition-all"
                >
                  {isPack ? 'Смотреть тарифы' : 'Магазин жетонов'}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="flex-1 min-h-[46px] px-4 rounded-full font-semibold text-[14.5px] active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] shadow-xs"
              >
                Понятно
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
