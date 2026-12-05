import { useEffect } from 'react';
import { Clapperboard, Palette, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PHOTO_DAILY_LIMIT, VIDEO_DAILY_LIMIT } from '../types/chat';
import {
  formatConvertedEurPrice,
  getRegionCurrencyMeta,
} from '../utils/tokenEconomy';
import { TokenBrandIcon, OretmikBrandIcon, VipBrandIcon } from './BrandIcons';

export type QuotaModalKind =
  | { type: 'photo' | 'video' }
  | { type: 'tokens'; required: number; balance: number; actionLabel: string }
  | { type: 'oretmiki'; required: number; balance: number; actionLabel: string };

interface QuotaExhaustedSheetProps {
  modal: QuotaModalKind | null;
  regionId?: string;
  dailyGiftAvailable?: boolean;
  dailyGiftReward?: number;
  onClaimDailyGift?: () => void;
  onClose: () => void;
  onOpenPremium: () => void;
  onOpenStore?: (subTab?: 'oretmiki') => void;
}

export function QuotaExhaustedSheet({
  modal,
  regionId = 'de-eur',
  dailyGiftAvailable = false,
  dailyGiftReward = 5,
  onClaimDailyGift,
  onClose,
  onOpenPremium,
  onOpenStore,
}: QuotaExhaustedSheetProps) {
  useEffect(() => {
    if (!modal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modal, onClose]);

  const isOpen = modal !== null;
  const region = getRegionCurrencyMeta(regionId);
  const premiumPrice = formatConvertedEurPrice(11.99, region);

  const isOretmiki = modal?.type === 'oretmiki';
  const isTokens = modal?.type === 'tokens';
  const isVideo = modal?.type === 'video';

  const title = isOretmiki
    ? 'Недостаточно Оретмиков'
    : isTokens
    ? 'Недостаточно жетонов'
    : isVideo
    ? 'Лимит генерации видео исчерпан'
    : 'Лимит генерации фото исчерпан';

  const subtitle = isOretmiki
    ? `Баланс: ${modal.balance} Ор. · Требуется: ${modal.required} Ор.`
    : isTokens
    ? `Баланс: ${modal.balance} ж. · Требуется: ${modal.required} ж.`
    : isVideo
    ? `0 из ${VIDEO_DAILY_LIMIT} попыток сегодня`
    : `0 из ${PHOTO_DAILY_LIMIT} попыток сегодня`;

  const message = isOretmiki
    ? `Для ИИ-генерации «${modal.actionLabel}» нужно ${modal.required} Оретмик(ов), а у вас сейчас ${modal.balance}. Заберите ежедневный подарок (+1 Оретмик каждый день!), откройте сундук или обменяйте Жетоны в Магазине. Обычный текстовый чат всегда бесплатен (0 Оретмиков)!`
    : isTokens
    ? `Для покупки «${modal.actionLabel}» нужно ${modal.required} жетон(ов), а у вас сейчас ${modal.balance}. Заберите ежедневный подарок или пополните баланс в Магазине ORETM AI.`
    : isVideo
    ? `Дневной лимит генерации видео исчерпан. Новые ${VIDEO_DAILY_LIMIT} попытки появятся завтра, или откройте безлимит с ORETM Premium (${premiumPrice}/мес).`
    : `Дневной лимит генерации фото исчерпан. Новые ${PHOTO_DAILY_LIMIT} попыток появятся завтра, или откройте безлимит с ORETM Premium (${premiumPrice}/мес).`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quota-exhausted-title"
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
            className="relative z-10 w-full sm:max-w-md rounded-t-[24px] sm:rounded-[24px] bg-[#FFFFFF] dark:bg-[#1B1D24] border-t sm:border border-black/[0.08] dark:border-white/[0.09] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(0,0,0,0.16)] dark:shadow-[0_-12px_48px_rgba(0,0,0,0.52)]"
          >
            <div className="sm:hidden w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-3" />

            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  style={{
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                  }}
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                >
                  {isOretmiki ? (
                    <OretmikBrandIcon className="w-6 h-6" />
                  ) : isTokens ? (
                    <TokenBrandIcon className="w-6 h-6" />
                  ) : isVideo ? (
                    <Clapperboard className="w-5 h-5" />
                  ) : (
                    <Palette className="w-5 h-5" />
                  )}
                </span>
                <div className="min-w-0">
                  <h2
                    id="quota-exhausted-title"
                    className="font-display text-[17px] font-semibold text-[#1A1C22] dark:text-[#F0F2F8] leading-tight"
                  >
                    {title}
                  </h2>
                  <p className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                    {subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть диалог"
                className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#B5B8C5] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] active:scale-[0.94] transition-all duration-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-[22px] bg-[#EEF2FA] dark:bg-[#242836] border border-black/[0.06] dark:border-white/[0.08] px-4 py-4 mb-5">
              <p className="text-[14px] leading-relaxed text-[#1A1C22] dark:text-[#E6E1E5]">
                {message}
              </p>
            </div>

            <div className="space-y-2.5">
              {(isTokens || isOretmiki) && dailyGiftAvailable && onClaimDailyGift && (
                <button
                  type="button"
                  onClick={() => {
                    onClaimDailyGift();
                    onClose();
                  }}
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="w-full min-h-[48px] px-4 rounded-full font-semibold text-[14.5px] flex items-center justify-center gap-2 active:scale-[0.98] transition-all duration-200 shadow-sm"
                >
                  {isOretmiki ? (
                    <OretmikBrandIcon className="w-4 h-4 shrink-0" />
                  ) : (
                    <TokenBrandIcon className="w-4 h-4 shrink-0" />
                  )}
                  <span>Забрать Подарок дня (+{dailyGiftReward} ж. и +1 Оретмик)</span>
                </button>
              )}

              {onOpenStore && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStore(isOretmiki ? 'oretmiki' : undefined);
                  }}
                  style={
                    !((isTokens || isOretmiki) && dailyGiftAvailable)
                      ? {
                          backgroundColor: 'var(--m3-accent)',
                          color: 'var(--m3-on-accent)',
                        }
                      : undefined
                  }
                  className={`w-full min-h-[46px] px-4 rounded-full font-semibold text-[14.5px] flex items-center justify-center gap-2 active:scale-[0.98] transition-all duration-200 ${
                    !((isTokens || isOretmiki) && dailyGiftAvailable)
                      ? 'shadow-sm'
                      : 'bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3242] text-[#1A1C22] dark:text-[#E6E1E5]'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>
                    {isOretmiki ? 'Открыть Магазин Оретмиков' : 'Открыть Магазин жетонов'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPremium();
                }}
                className="w-full min-h-[46px] px-4 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3242] text-[#1A1C22] dark:text-[#E6E1E5] font-medium text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition-all duration-200"
              >
                <VipBrandIcon className="w-4 h-4 shrink-0" />
                <span>ORETM Premium ({premiumPrice}/мес)</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
