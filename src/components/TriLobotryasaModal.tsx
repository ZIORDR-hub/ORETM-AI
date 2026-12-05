import { ArrowLeft, Flame, Plus, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CLAUDE_TRIO_LOGO,
  DEEPSEEK_TRIO_LOGO,
  ORETM_TRIO_LOGO,
} from '../utils/socialCredit';

interface TriLobotryasaModalProps {
  isOpen: boolean;
  onClose: () => void;
  buttonLabel?: string;
}

const AI_TRIO_CARDS = [
  {
    name: 'ORETM AI',
    regionCode: 'TR / DE',
    subtitle: 'Босс из Германии',
    image: ORETM_TRIO_LOGO,
    frameClass:
      'from-sky-400 via-blue-500 to-indigo-600 shadow-[0_0_24px_rgba(59,130,246,0.45)]',
    badgeClass: 'bg-blue-500/20 text-sky-200 border-blue-400/35',
  },
  {
    name: 'DeepSeek',
    regionCode: 'CN',
    subtitle: 'Патриот Китая',
    image: DEEPSEEK_TRIO_LOGO,
    frameClass:
      'from-cyan-400 via-blue-600 to-violet-600 shadow-[0_0_24px_rgba(37,99,235,0.45)]',
    badgeClass: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/35',
  },
  {
    name: 'Claude',
    regionCode: 'US',
    subtitle: 'Кодер из США',
    image: CLAUDE_TRIO_LOGO,
    frameClass:
      'from-orange-400 via-amber-500 to-rose-500 shadow-[0_0_24px_rgba(234,88,12,0.45)]',
    badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/35',
  },
];

const SPONSOR_TRIO = [
  {
    name: 'Артём (ОРЕТМ)',
    note: 'Главный спонсор, дед мудрый и фанат OneShot / VotV',
    regionCode: 'UA',
  },
  {
    name: 'Тимофей',
    note: 'Второй спонсор, легендарная Каказявра',
    regionCode: 'UA',
  },
  {
    name: 'Макс',
    note: 'Шутник, который чуть всю Германию не перевернул',
    regionCode: 'KZ',
  },
];

export function TriLobotryasaModal({
  isOpen,
  onClose,
  buttonLabel = 'Вернуться обратно',
}: TriLobotryasaModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[105] bg-black/82 backdrop-blur-md flex items-center justify-center p-3.5 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Пасхалка Три Лоботряса"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl rounded-[34px] p-[2px] bg-gradient-to-br from-amber-300 via-orange-500 via-sky-500 to-indigo-500 shadow-[0_28px_80px_rgba(0,0,0,0.78)] max-h-[92dvh] overflow-hidden"
          >
            {/* Decorative Inner Card */}
            <div className="relative rounded-[32px] bg-[#10131C] text-[#F5F7FA] p-4 sm:p-6 space-y-5 max-h-[calc(92dvh-4px)] overflow-y-auto chat-scroll">
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="absolute top-3.5 end-3.5 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header */}
              <div className="text-center space-y-2 pt-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-[11px] font-bold tracking-wide text-amber-200">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>СЕКРЕТНАЯ ПАСХАЛКА · ZIORDR STUDIO</span>
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-white to-sky-300 bg-clip-text text-transparent">
                  Три Лоботряса
                </h2>
              </div>

              {/* Gorgeous Ornamental Art Frame for ORETM + DeepSeek + Claude */}
              <div className="relative rounded-[28px] p-[3px] bg-gradient-to-r from-sky-400 via-amber-300 to-orange-500 shadow-[0_14px_45px_rgba(245,158,11,0.22)]">
                {/* Corner Gems */}
                <span className="pointer-events-none absolute -top-1.5 -left-1.5 w-4 h-4 rounded-full bg-amber-300 border-2 border-[#10131C] shadow" />
                <span className="pointer-events-none absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-orange-400 border-2 border-[#10131C] shadow" />
                <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 w-4 h-4 rounded-full bg-sky-400 border-2 border-[#10131C] shadow" />
                <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-full bg-indigo-400 border-2 border-[#10131C] shadow" />

                <div className="relative rounded-[25px] bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.16),rgba(16,19,28,0.96)_62%)] p-4 sm:p-5 overflow-hidden">
                  {/* Subtle inner filigree border */}
                  <div className="pointer-events-none absolute inset-2 rounded-[20px] border border-white/10" />

                  <div className="relative flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-2.5">
                    {AI_TRIO_CARDS.map((card, index) => (
                      <div key={card.name} className="contents">
                        <motion.div
                          initial={{ opacity: 0, y: 12, scale: 0.92 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{
                            duration: 0.3,
                            delay: 0.06 * index,
                            ease: [0.2, 0, 0, 1],
                          }}
                          className="flex flex-col items-center text-center w-full sm:w-auto sm:flex-1"
                        >
                          {/* Individual Double-Glow Frame */}
                          <div
                            className={`p-[3px] rounded-[24px] bg-gradient-to-br ${card.frameClass}`}
                          >
                            <div className="p-1 rounded-[21px] bg-[#0B0E16]">
                              <img
                                src={card.image}
                                alt={card.name}
                                referrerPolicy="no-referrer"
                                className="w-24 h-24 sm:w-28 sm:h-28 rounded-[17px] object-cover select-none"
                              />
                            </div>
                          </div>

                          <div className="mt-2.5 font-display text-sm font-bold text-white flex items-center gap-1.5">
                            <span>{card.name}</span>
                            <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] font-mono tracking-wider text-sky-200">
                              {card.regionCode}
                            </span>
                          </div>
                          <span
                            className={`mt-1 px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold ${card.badgeClass}`}
                          >
                            {card.subtitle}
                          </span>
                        </motion.div>

                        {index < AI_TRIO_CARDS.length - 1 && (
                          <div className="w-7 h-7 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-amber-300 shrink-0 shadow-sm">
                            <Plus className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="relative mt-4 pt-3 border-t border-white/10 text-center">
                    <p className="text-xs font-semibold text-amber-100/90 inline-flex items-center justify-center gap-1.5">
                      <span>Легендарный союз ИИ: ORETM + DeepSeek + Claude</span>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    </p>
                  </div>
                </div>
              </div>

              {/* Compact Sponsor Trio Note */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {SPONSOR_TRIO.map((sponsor) => (
                  <div
                    key={sponsor.name}
                    className="rounded-2xl bg-white/[0.05] border border-white/10 p-3 text-start space-y-1"
                  >
                    <div className="text-xs font-bold text-white flex items-center justify-between gap-1">
                      <span className="truncate">{sponsor.name}</span>
                      <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] font-mono text-amber-200 shrink-0">
                        {sponsor.regionCode}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#B8C0D4] leading-snug">
                      {sponsor.note}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[48px] rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300 text-[#181208] font-bold text-sm hover:brightness-105 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 shadow-lg"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{buttonLabel}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
