import { Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ATATURK_PORTRAIT_SRC, ATATURK_REWARD_TITLE } from '../utils/winterEventPass';
import {
  SocialCreditBrandIcon,
  TitleBrandIcon,
  TokenBrandIcon,
  TurkeyCrescentIcon,
} from './BrandIcons';

interface AtaturkEasterEggModalProps {
  isOpen: boolean;
  alreadyClaimed: boolean;
  onClose: () => void;
}

export function AtaturkEasterEggModal({
  isOpen,
  alreadyClaimed,
  onClose,
}: AtaturkEasterEggModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Историческая пасхалка — Мустафа Кемаль Ататюрк"
        >
          <motion.div
            initial={{ scale: 0.92, y: 18, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-[32px] bg-gradient-to-b from-[#1D1214] via-[#171316] to-[#111318] text-white border border-rose-500/35 shadow-[0_24px_70px_rgba(0,0,0,0.75)] p-5 sm:p-6 space-y-4 my-auto"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="absolute top-3.5 end-3.5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-center gap-2 pt-1">
              <span className="px-3 py-1 rounded-full bg-rose-600/25 border border-rose-400/40 text-[11px] font-bold tracking-wide text-rose-200 inline-flex items-center gap-1.5">
                <TurkeyCrescentIcon className="w-4 h-4 shrink-0" />
                <span>Историческая страница ORETM AI</span>
              </span>
            </div>

            <div className="flex justify-center">
              <div className="p-1.5 rounded-[26px] bg-gradient-to-br from-rose-500 via-white/80 to-rose-700 shadow-[0_12px_36px_rgba(225,29,72,0.35)]">
                <img
                  src={ATATURK_PORTRAIT_SRC}
                  alt="Мустафа Кемаль Ататюрк"
                  referrerPolicy="no-referrer"
                  className="w-52 sm:w-56 h-64 sm:h-72 object-cover rounded-[21px] select-none"
                />
              </div>
            </div>

            <div className="text-center space-y-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                Мустафа Кемаль Ататюрк
              </h2>
              <p className="text-xs text-rose-200/80 font-medium inline-flex items-center justify-center gap-1.5">
                <span>1881 – 1938 · Основатель Турецкой Республики</span>
                <TurkeyCrescentIcon className="w-3.5 h-3.5 shrink-0" />
              </p>

              <blockquote className="rounded-2xl bg-white/[0.06] border border-white/10 px-4 py-3 space-y-1">
                <p className="font-display text-base sm:text-lg font-bold text-amber-200">
                  «Yurtta sulh, cihanda sulh»
                </p>
                <p className="text-xs text-white/80">
                  «Мир в стране, мир во всём мире»
                </p>
              </blockquote>
            </div>

            <div className="rounded-2xl bg-emerald-500/12 border border-emerald-400/30 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-200">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>
                    {alreadyClaimed
                      ? 'Награда за открытие уже получена'
                      : 'Награда за историческую находку!'}
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-amber-200 inline-flex items-center gap-1.5">
                  <TokenBrandIcon className="w-4 h-4" />
                  +10 жетонов
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-emerald-200 inline-flex items-center gap-1.5">
                  <SocialCreditBrandIcon className="w-4 h-4" />
                  +10 Соц. Кредита
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-rose-200 inline-flex items-center gap-1.5">
                  <TitleBrandIcon className="w-4 h-4" />
                  Титул «{ATATURK_REWARD_TITLE}»
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] rounded-full bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-semibold text-sm shadow-lg active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
            >
              <TurkeyCrescentIcon className="w-4 h-4 shrink-0" />
              <span>Продолжить</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
