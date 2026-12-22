import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Coins, RotateCw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { loadFreibergRpgSave } from '../utils/freibergRpgData';
import { Casino777Icon } from './BrandIcons';

interface CasinoDepnutModalProps {
  isOpen: boolean;
  profileId: string;
  onClose: () => void;
  onEarnCoin: () => void;
  onPlaySound?: (kind: 'casino-spin' | 'casino-win' | 'casino-lose') => void;
}

type SlotSymbolId = 'seven' | 'diamond' | 'oretm' | 'cherry' | 'star' | 'bag';

interface SlotSymbolMeta {
  id: SlotSymbolId;
  label: string;
  badge: string;
  accent: string;
}

const SLOT_SYMBOLS: SlotSymbolMeta[] = [
  { id: 'seven', label: '777', badge: '7', accent: '#FACC15' },
  { id: 'diamond', label: 'Алмаз', badge: '💎', accent: '#38BDF8' },
  { id: 'oretm', label: 'ORETM', badge: 'OR', accent: '#A855F7' },
  { id: 'cherry', label: 'Вишня', badge: '🍒', accent: '#FB7185' },
  { id: 'star', label: 'Звезда', badge: '⭐', accent: '#FDE047' },
  { id: 'bag', label: 'Мешок', badge: '💰', accent: '#34D399' },
];

const LOSS_COMMENTS = [
  'ORETM AI: «Шанс выиграть — как встретить пустую маршрутку во Фрайберге. Крути ещё раз, может повезёт?»',
  'ORETM AI: «Мимо! Помни правило №1: деп никогда не окупается — только нервы тратятся.»',
  'ORETM AI: «Почти 7-7-7... но сзади подкралась вишня. Система одобряет попытку, монетка остаётся в банке!»',
  'ORETM AI: «Ноль совпадений! Если хочешь реальных денег в игре — иди продавать кебаб, а не дергай ручку.»',
];

export function CasinoDepnutModal({
  isOpen,
  profileId,
  onClose,
  onEarnCoin,
  onPlaySound,
}: CasinoDepnutModalProps) {
  const [reels, setReels] = useState<[number, number, number]>([0, 2, 3]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [leverPulled, setLeverPulled] = useState(false);
  const [spinsCount, setSpinsCount] = useState(0);
  const [winsCount, setWinsCount] = useState(0);
  const [rpgCoins, setRpgCoins] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Потяни рычаг справа или нажми кнопку, чтобы рискнуть!'
  );
  const [didWinLast, setDidWinLast] = useState<boolean | null>(null);
  const spinIntervalRef = useRef<number | null>(null);
  const stopTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const saved = loadFreibergRpgSave(profileId);
    setRpgCoins(saved?.coins ?? 0);
    setDidWinLast(null);
    setStatusMessage('Потяни рычаг справа или нажми кнопку, чтобы рискнуть!');
  }, [isOpen, profileId]);

  useEffect(() => {
    return () => {
      if (spinIntervalRef.current !== null) window.clearInterval(spinIntervalRef.current);
      if (stopTimerRef.current !== null) window.clearTimeout(stopTimerRef.current);
    };
  }, []);

  const triggerSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setLeverPulled(true);
    setDidWinLast(null);
    setStatusMessage('Барабаны крутятся... держись за Фрайберг!');
    onPlaySound?.('casino-spin');

    window.setTimeout(() => setLeverPulled(false), 380);

    if (spinIntervalRef.current !== null) window.clearInterval(spinIntervalRef.current);
    spinIntervalRef.current = window.setInterval(() => {
      setReels([
        Math.floor(Math.random() * SLOT_SYMBOLS.length),
        Math.floor(Math.random() * SLOT_SYMBOLS.length),
        Math.floor(Math.random() * SLOT_SYMBOLS.length),
      ]);
    }, 75);

    stopTimerRef.current = window.setTimeout(() => {
      if (spinIntervalRef.current !== null) {
        window.clearInterval(spinIntervalRef.current);
        spinIntervalRef.current = null;
      }

      // Extremely low ~5% win chance as designed
      const isWin = Math.random() < 0.05;
      setSpinsCount((prev) => prev + 1);

      if (isWin) {
        const winIndex = Math.random() < 0.5 ? 0 : 2; // 777 or ORETM triple!
        setReels([winIndex, winIndex, winIndex]);
        setWinsCount((prev) => prev + 1);
        setDidWinLast(true);
        onEarnCoin();
        setRpgCoins((c) => c + 1);
        onPlaySound?.('casino-win');
        setStatusMessage(
          'ДЖЕКПОТ 777! Невероятно — выпало 3 в ряд! +1 монета зачислена в ORETM: Freiberg Quest!'
        );
      } else {
        const a = Math.floor(Math.random() * SLOT_SYMBOLS.length);
        const b = (a + 1 + Math.floor(Math.random() * 4)) % SLOT_SYMBOLS.length;
        const c = (a + 2 + Math.floor(Math.random() * 3)) % SLOT_SYMBOLS.length;
        setReels([a, b, c]);
        setDidWinLast(false);
        onPlaySound?.('casino-lose');
        const msg = LOSS_COMMENTS[Math.floor(Math.random() * LOSS_COMMENTS.length)];
        setStatusMessage(msg);
      }
      setIsSpinning(false);
    }, 1550);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[105] bg-black/80 backdrop-blur-md flex items-center justify-center p-3"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[32px] overflow-hidden bg-gradient-to-b from-[#2A0E14] via-[#1B0F17] to-[#11131D] border-2 border-amber-400/45 text-white shadow-[0_28px_80px_rgba(0,0,0,0.75)]"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-black/35 border-b border-amber-400/25 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-300/45 flex items-center justify-center shrink-0">
                  <Casino777Icon className="w-6 h-6" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-amber-300 truncate">
                    Казино ORETM (777)
                  </h2>
                  <p className="text-[11px] text-white/70 truncate">
                    Секретная команда /depnut · Шанс джекпота ~5%
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть казино"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Prominent Warning Banner */}
              <div className="rounded-2xl bg-rose-500/20 border border-rose-400/45 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-extrabold text-rose-200">
                <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0" />
                <span>Деп никогда не окупается! При выигрыше даётся всего 1 монета для Freiberg Quest.</span>
              </div>

              {/* Balance & Stats Strip */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-2.5">
                  <div className="text-[10.5px] text-white/65">Монеты RPG</div>
                  <div className="font-mono text-base font-extrabold text-amber-300 tabular-nums inline-flex items-center gap-1 mt-0.5">
                    <Coins className="w-4 h-4" />
                    <span>{rpgCoins}</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-2.5">
                  <div className="text-[10.5px] text-white/65">Попыток</div>
                  <div className="font-mono text-base font-extrabold text-white tabular-nums mt-0.5">
                    {spinsCount}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-2.5">
                  <div className="text-[10.5px] text-white/65">Выигрышей</div>
                  <div className="font-mono text-base font-extrabold text-emerald-300 tabular-nums mt-0.5">
                    {winsCount}
                  </div>
                </div>
              </div>

              {/* Slot Machine Body + Mechanical Lever */}
              <div className="flex items-center justify-center gap-3 sm:gap-4 py-2">
                <div className="flex-1 rounded-[26px] bg-gradient-to-b from-[#3B1722] to-[#1D0B12] border-2 border-amber-400/50 p-3.5 shadow-[inset_0_2px_16px_rgba(0,0,0,0.65)]">
                  <div className="grid grid-cols-3 gap-2.5">
                    {reels.map((symIdx, idx) => {
                      const sym = SLOT_SYMBOLS[symIdx] ?? SLOT_SYMBOLS[0];
                      return (
                        <motion.div
                          key={`${idx}-${isSpinning ? 'spin' : symIdx}`}
                          animate={isSpinning ? { y: [-3, 3, -3] } : { scale: [0.92, 1] }}
                          transition={{ duration: isSpinning ? 0.14 : 0.25 }}
                          style={{ borderColor: `${sym.accent}66` }}
                          className="h-24 sm:h-28 rounded-2xl bg-[#0C0E17] border-2 flex flex-col items-center justify-center gap-1 shadow-inner"
                        >
                          <span
                            style={{ color: sym.accent }}
                            className="text-2xl sm:text-3xl font-black leading-none select-none"
                          >
                            {sym.badge}
                          </span>
                          <span className="text-[10px] font-bold text-white/65 uppercase tracking-wide">
                            {sym.label}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Mechanical Slot Lever */}
                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={triggerSpin}
                  aria-label="Потянуть рычаг слота"
                  className="w-10 h-32 rounded-2xl bg-black/40 border border-amber-400/30 flex flex-col items-center justify-center relative shrink-0 hover:bg-black/55 active:scale-95 transition-transform disabled:opacity-55"
                >
                  <motion.div
                    animate={{ y: leverPulled ? 28 : -16 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-rose-400 to-rose-700 border-2 border-amber-200 shadow-md" />
                    <div className="w-2 h-10 rounded-full bg-gradient-to-b from-slate-300 to-slate-500 -mt-1" />
                  </motion.div>
                </button>
              </div>

              {/* Commentary Box */}
              <div
                className={`rounded-2xl px-4 py-3 border text-xs leading-relaxed font-semibold ${
                  didWinLast === true
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    : didWinLast === false
                    ? 'bg-amber-500/15 border-amber-400/35 text-amber-100'
                    : 'bg-white/[0.06] border-white/10 text-white/85'
                }`}
              >
                {statusMessage}
              </div>

              {/* Spin CTA */}
              <button
                type="button"
                disabled={isSpinning}
                onClick={triggerSpin}
                className="w-full min-h-[48px] rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-500 hover:brightness-105 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(245,158,11,0.38)] active:scale-[0.98] transition-all disabled:opacity-50"
              >
                <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                <span>{isSpinning ? 'Крутим барабаны 777...' : 'Дёрнуть слот (/depnut)'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
