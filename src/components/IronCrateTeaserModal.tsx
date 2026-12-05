import { useEffect, useState } from 'react';
import {
  Clock,
  Flame,
  Hammer,
  Pickaxe,
  ShieldAlert,
  Sparkles,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CloverLuckIcon,
  FrameBrandIcon,
  IronCrateBrandIcon,
  OretmikBrandIcon,
  TitleBrandIcon,
  TokenBrandIcon,
} from './BrandIcons';

interface IronCrateTeaserModalProps {
  isOpen: boolean;
  onClose: () => void;
  unlockTargetTs: number;
}

const WEAPON_ARSENAL = [
  { name: 'Стальной Лом', dmg: '120 ур.', icon: 'wrench' },
  { name: 'Алмазная Кирка', dmg: '350 ур.', icon: 'pickaxe' },
  { name: 'Титановая Кувалда', dmg: '780 ур.', icon: 'hammer' },
  { name: 'Динамит ZIORDR', dmg: '1 650 ур.', icon: 'flame' },
  { name: 'Плазменный Резак', dmg: '3 200 ур.', icon: 'zap' },
] as const;

const CRATE_QUESTS = [
  { title: 'Нанести 1 500 урона по корпусу', reward: '+150 ур. крита и +5 Ж.' },
  { title: 'Собрать 3 заряда плазмы в чате', reward: '+1 Оретмик и +2% Удачи' },
  { title: 'Открыть любой тематический сундук', reward: 'Бонусный удар Динамитом' },
];

function formatOneMonthCountdown(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${d} дн. ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function IronCrateTeaserModal({
  isOpen,
  onClose,
  unlockTargetTs,
}: IronCrateTeaserModalProps) {
  const [nowTs, setNowTs] = useState(() => Date.now());

  useEffect(() => {
    if (!isOpen) return;
    setNowTs(Date.now());
    const id = window.setInterval(() => setNowTs(Date.now()), 1000);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const remainingMs = Math.max(0, unlockTargetTs - nowTs);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[105] bg-black/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Тизер события Железный Ящик (15 000 HP)"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90dvh] rounded-[30px] bg-[#151822] border border-slate-400/25 text-white overflow-hidden shadow-2xl flex flex-col"
          >
            {/* Close Button stays above barricade */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть окно события"
              className="absolute top-3.5 right-3.5 z-50 w-11 h-11 rounded-full bg-black/75 hover:bg-black/90 border border-white/30 text-white flex items-center justify-center shadow-lg active:scale-[0.94] transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Actual Event Preview Underneath */}
            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto select-none">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-10">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-[22px] bg-slate-800/90 border border-sky-400/35 p-2.5 flex items-center justify-center shrink-0">
                    <IronCrateBrandIcon className="w-full h-full" />
                  </div>
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/35 text-sky-200 text-[10.5px] font-bold uppercase tracking-wide inline-flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" />
                      <span>Скоро в ORETM AI</span>
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold mt-1">
                      Железный Ящик (15 000 HP)
                    </h2>
                    <p className="text-xs text-slate-300">
                      Разбейте бронированный сейф ZIORDR арсеналом инструментов и заберите супер-призы
                    </p>
                  </div>
                </div>
              </div>

              {/* 15,000 HP Bar Preview */}
              <div className="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-300">Броня корпуса ящика</span>
                  <span className="font-mono font-extrabold text-sky-300 tabular-nums">
                    15 000 / 15 000 HP
                  </span>
                </div>
                <div className="h-4 rounded-full bg-slate-800 border border-slate-700 overflow-hidden p-0.5">
                  <div className="h-full w-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400" />
                </div>
              </div>

              {/* Weapon Arsenal Grid */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Арсенал для взлома
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {WEAPON_ARSENAL.map((w) => (
                    <div
                      key={w.name}
                      className="rounded-2xl bg-slate-800/75 border border-slate-700/70 p-2.5 text-center space-y-1.5"
                    >
                      <span className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-300 mx-auto flex items-center justify-center">
                        {w.icon === 'wrench' ? (
                          <Wrench className="w-4 h-4" />
                        ) : w.icon === 'pickaxe' ? (
                          <Pickaxe className="w-4 h-4" />
                        ) : w.icon === 'hammer' ? (
                          <Hammer className="w-4 h-4" />
                        ) : w.icon === 'flame' ? (
                          <Flame className="w-4 h-4" />
                        ) : (
                          <Zap className="w-4 h-4" />
                        )}
                      </span>
                      <div className="text-[11px] font-bold leading-tight">
                        {w.name}
                      </div>
                      <div className="text-[10px] font-mono text-amber-300 tabular-nums">
                        {w.dmg}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quests + Rewards Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-3.5 space-y-2">
                  <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                    <span>Боевые задания взлома</span>
                  </div>
                  <div className="space-y-1.5">
                    {CRATE_QUESTS.map((q) => (
                      <div
                        key={q.title}
                        className="rounded-xl bg-slate-800/80 px-3 py-2 text-[11px]"
                      >
                        <div className="font-semibold text-white">{q.title}</div>
                        <div className="text-sky-300 font-medium">{q.reward}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-3.5 space-y-2.5">
                  <div className="text-xs font-bold text-slate-200">
                    Главные награды внутри
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
                    <div className="rounded-xl bg-blue-500/15 border border-blue-400/30 p-2 flex items-center gap-2">
                      <OretmikBrandIcon className="w-5 h-5 shrink-0" />
                      <span>До +25 Оретмиков</span>
                    </div>
                    <div className="rounded-xl bg-amber-500/15 border border-amber-400/30 p-2 flex items-center gap-2">
                      <TokenBrandIcon className="w-5 h-5 shrink-0" />
                      <span>+350 Жетонов</span>
                    </div>
                    <div className="rounded-xl bg-sky-500/15 border border-sky-400/30 p-2 flex items-center gap-2">
                      <FrameBrandIcon className="w-5 h-5 shrink-0" />
                      <span>Эпик Рамка</span>
                    </div>
                    <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-2 flex items-center gap-2">
                      <CloverLuckIcon className="w-5 h-5 text-emerald-300 shrink-0" />
                      <span>Клевер Удачи</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-purple-500/15 border border-purple-400/30 px-3 py-2 flex items-center gap-2 text-[11px] font-semibold">
                    <TitleBrandIcon className="w-4 h-4 shrink-0" />
                    <span>Эксклюзивный титул «Взломщик ZIORDR»</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Realistic Layered SVG Wooden Boards Barricade & Responsive Painted Signboard */}
            <div
              aria-label="Заколоченная деревянными досками витрина события Железный Ящик"
              className="absolute inset-0 z-30 bg-slate-950/32 backdrop-blur-[1.5px] flex flex-col items-center justify-center p-3 sm:p-5 gap-3 sm:gap-4 pointer-events-auto overflow-hidden"
            >
              {/* Full-bleed SVG Criss-Crossed Wooden Planks + Grain + Knots + 3D Nails */}
              <svg
                viewBox="0 0 800 620"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full select-none"
              >
                <defs>
                  <linearGradient id="plankOakA" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6E3B19" />
                    <stop offset="28%" stopColor="#935123" />
                    <stop offset="62%" stopColor="#7C431C" />
                    <stop offset="100%" stopColor="#5C3014" />
                  </linearGradient>
                  <linearGradient id="plankPineB" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7A441D" />
                    <stop offset="35%" stopColor="#A6602A" />
                    <stop offset="72%" stopColor="#854B20" />
                    <stop offset="100%" stopColor="#613313" />
                  </linearGradient>
                  <linearGradient id="plankDarkC" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#562C12" />
                    <stop offset="48%" stopColor="#7B431B" />
                    <stop offset="100%" stopColor="#4A240E" />
                  </linearGradient>
                  <radialGradient id="nailHeadGrad" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#F1F5F9" />
                    <stop offset="45%" stopColor="#94A3B8" />
                    <stop offset="85%" stopColor="#475569" />
                    <stop offset="100%" stopColor="#1E293B" />
                  </radialGradient>
                  <filter id="plankDropShadow" x="-10%" y="-20%" width="120%" height="150%">
                    <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#000000" floodOpacity="0.62" />
                  </filter>
                </defs>

                {/* Back Brace Plank (Vertical/Tilted Right) */}
                <g transform="translate(650, -30) rotate(6)" filter="url(#plankDropShadow)">
                  <path
                    d="M0,0 L72,0 L68,680 L4,680 L0,660 L6,640 L0,610 Z"
                    fill="url(#plankDarkC)"
                    stroke="#381A08"
                    strokeWidth="2.5"
                  />
                  <path d="M18,20 Q26,180 15,340 T22,640" stroke="#3F1D0A" strokeWidth="1.8" fill="none" opacity="0.65" />
                  <path d="M46,15 Q38,210 52,410 T44,650" stroke="#9D5C2B" strokeWidth="1.5" fill="none" opacity="0.4" />
                  <ellipse cx="36" cy="190" rx="8" ry="18" fill="#46210C" stroke="#301506" strokeWidth="1.5" />
                </g>

                {/* Upper Diagonal Plank 1 */}
                <g transform="translate(-45, 95) rotate(-10)" filter="url(#plankDropShadow)">
                  <path
                    d="M0,4 L890,0 L896,24 L886,38 L894,64 L0,68 L8,42 L0,22 Z"
                    fill="url(#plankOakA)"
                    stroke="#3B1B08"
                    strokeWidth="2.5"
                  />
                  <line x1="6" y1="7" x2="884" y2="3" stroke="#C57B42" strokeWidth="1.6" opacity="0.55" />
                  <path d="M16,20 Q220,10 440,22 T875,18" stroke="#4D240B" strokeWidth="1.8" fill="none" opacity="0.7" />
                  <path d="M22,36 Q260,48 520,33 T878,40" stroke="#B66F39" strokeWidth="1.4" fill="none" opacity="0.4" />
                  <path d="M12,54 Q300,45 590,56 T874,50" stroke="#452009" strokeWidth="1.6" fill="none" opacity="0.65" />
                  <ellipse cx="215" cy="34" rx="18" ry="8" fill="#4A220A" stroke="#321606" strokeWidth="1.5" />
                  <ellipse cx="215" cy="34" rx="9" ry="4" fill="#321606" opacity="0.75" />
                  <ellipse cx="640" cy="24" rx="14" ry="6" fill="#4A220A" stroke="#321606" strokeWidth="1.4" />
                  {[85, 290, 520, 745].map((nx) => (
                    <g key={nx} transform={`translate(${nx}, ${nx % 2 === 0 ? 22 : 44})`}>
                      <circle cx="1.5" cy="2.5" r="7.5" fill="#000000" opacity="0.45" />
                      <circle cx="0" cy="0" r="7" fill="url(#nailHeadGrad)" stroke="#1E293B" strokeWidth="1.4" />
                      <line x1="-3.5" y1="-1" x2="3.5" y2="1" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />
                    </g>
                  ))}
                </g>

                {/* Lower Diagonal Plank 2 */}
                <g transform="translate(-45, 465) rotate(8)" filter="url(#plankDropShadow)">
                  <path
                    d="M0,0 L895,4 L888,30 L898,52 L890,68 L4,66 L0,40 L10,20 Z"
                    fill="url(#plankPineB)"
                    stroke="#3B1B08"
                    strokeWidth="2.5"
                  />
                  <line x1="8" y1="4" x2="888" y2="8" stroke="#D1884D" strokeWidth="1.6" opacity="0.5" />
                  <path d="M18,18 Q240,28 490,16 T876,24" stroke="#51280E" strokeWidth="1.8" fill="none" opacity="0.65" />
                  <path d="M14,38 Q290,26 550,42 T876,38" stroke="#C77B41" strokeWidth="1.4" fill="none" opacity="0.45" />
                  <path d="M22,55 Q310,60 610,50 T874,56" stroke="#452009" strokeWidth="1.7" fill="none" opacity="0.65" />
                  <ellipse cx="485" cy="36" rx="20" ry="9" fill="#52260C" stroke="#351806" strokeWidth="1.5" />
                  <ellipse cx="485" cy="36" rx="10" ry="4.5" fill="#351806" opacity="0.7" />
                  {[110, 340, 580, 775].map((nx) => (
                    <g key={nx} transform={`translate(${nx}, ${nx % 3 === 0 ? 44 : 22})`}>
                      <circle cx="1.5" cy="2.5" r="7.5" fill="#000000" opacity="0.45" />
                      <circle cx="0" cy="0" r="7" fill="url(#nailHeadGrad)" stroke="#1E293B" strokeWidth="1.4" />
                      <line x1="-2.5" y1="2.5" x2="2.5" y2="-2.5" stroke="#334155" strokeWidth="1.4" strokeLinecap="round" />
                    </g>
                  ))}
                </g>
              </svg>

              {/* Responsive Centerpiece Timber Signboard — fits 100% cleanly on mobile 360px+ without horizontal clipping */}
              <div className="relative z-10 w-full max-w-[96%] sm:max-w-[640px] -rotate-2 drop-shadow-[0_14px_26px_rgba(0,0,0,0.68)]">
                <svg
                  viewBox="0 0 680 130"
                  preserveAspectRatio="xMidYMid meet"
                  aria-label="Скоро Будет — Ждите"
                  className="w-full h-auto block select-none"
                >
                  <defs>
                    <linearGradient id="signBoardOak" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6E3B19" />
                      <stop offset="30%" stopColor="#935123" />
                      <stop offset="65%" stopColor="#7C431C" />
                      <stop offset="100%" stopColor="#5C3014" />
                    </linearGradient>
                    <radialGradient id="signNailGrad" cx="35%" cy="30%" r="70%">
                      <stop offset="0%" stopColor="#F1F5F9" />
                      <stop offset="45%" stopColor="#94A3B8" />
                      <stop offset="85%" stopColor="#475569" />
                      <stop offset="100%" stopColor="#1E293B" />
                    </radialGradient>
                    <linearGradient id="signPaintGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FEF08A" />
                      <stop offset="55%" stopColor="#FACC15" />
                      <stop offset="100%" stopColor="#F59E0B" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M4,12 L674,4 L678,42 L670,62 L676,98 L666,120 L10,124 L4,88 L12,58 L4,28 Z"
                    fill="url(#signBoardOak)"
                    stroke="#361807"
                    strokeWidth="3"
                  />
                  <line x1="12" y1="15" x2="664" y2="8" stroke="#D4884E" strokeWidth="2" opacity="0.55" />
                  <path d="M18,32 Q190,22 350,34 T660,26" stroke="#4D240B" strokeWidth="2" fill="none" opacity="0.62" />
                  <path d="M22,64 Q240,76 460,58 T662,68" stroke="#B66F39" strokeWidth="1.5" fill="none" opacity="0.38" />
                  <path d="M18,98 Q220,88 440,102 T658,94" stroke="#431E09" strokeWidth="1.9" fill="none" opacity="0.62" />
                  <ellipse cx="90" cy="94" rx="15" ry="6.5" fill="#46200A" stroke="#2D1305" strokeWidth="1.4" />
                  <ellipse cx="592" cy="34" rx="14" ry="6" fill="#46200A" stroke="#2D1305" strokeWidth="1.4" />

                  {[
                    [26, 26],
                    [26, 100],
                    [652, 22],
                    [652, 98],
                  ].map(([nx, ny], idx) => (
                    <g key={idx} transform={`translate(${nx}, ${ny})`}>
                      <circle cx="2" cy="3" r="8" fill="#000000" opacity="0.52" />
                      <circle cx="0" cy="0" r="7.5" fill="url(#signNailGrad)" stroke="#0F172A" strokeWidth="1.5" />
                      <line x1="-3.5" y1="-1.5" x2="3.5" y2="1.5" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
                    </g>
                  ))}

                  <path
                    d="M54,66 Q190,48 340,62 T624,58"
                    stroke="#FACC15"
                    strokeWidth="42"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.14"
                  />
                  <text
                    x="340"
                    y="75"
                    textAnchor="middle"
                    fill="url(#signPaintGrad)"
                    stroke="#2B1104"
                    strokeWidth="3.2"
                    paintOrder="stroke fill"
                    fontSize="33"
                    fontWeight="900"
                    letterSpacing="0.4"
                    style={{ fontFamily: "'Brush Script MT', 'Segoe Print', 'Comic Sans MS', sans-serif" }}
                  >
                    Скоро Будет — Ждите :).......
                  </text>
                  <path d="M162,81 Q164,95 160,104 Q157,108 155,103 Q155,93 158,81 Z" fill="#FACC15" />
                  <path d="M366,79 Q369,98 365,112 Q362,116 360,111 Q360,96 362,79 Z" fill="#F59E0B" />
                  <path d="M518,78 Q520,91 517,99 Q514,102 513,98 Q513,89 515,78 Z" fill="#FDE047" />
                  <circle cx="88" cy="40" r="2.5" fill="#FDE047" opacity="0.85" />
                  <circle cx="600" cy="84" r="2.3" fill="#FDE047" opacity="0.85" />
                </svg>
              </div>

              {/* Floating Material You Countdown & Dismiss Card */}
              <div className="relative z-10 max-w-md w-full rounded-[26px] bg-[#16120F]/92 backdrop-blur-md border border-amber-400/40 px-5 py-4 text-center shadow-[0_18px_42px_rgba(0,0,0,0.72)] space-y-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/35 text-amber-200 text-xs font-mono font-bold tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>До запуска: {formatOneMonthCountdown(remainingMs)}</span>
                </div>
                <p className="text-xs text-amber-100/90 leading-relaxed">
                  Событие «Железный Ящик (15 000 HP)» заколочено досками и готовится к запуску примерно через 1 месяц.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-6 rounded-full bg-amber-400 hover:bg-amber-300 text-[#111318] text-xs font-extrabold active:scale-[0.97] transition-all shadow-md"
                >
                  Понятно, буду ждать
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
