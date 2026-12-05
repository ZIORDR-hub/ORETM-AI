import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Snowflake } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { LogoShapeOption } from '../types/chat';
import { OretmLogo } from './OretmLogo';

interface SplashScreenProps {
  visible: boolean;
  logoShape?: LogoShapeOption;
  onDismiss?: () => void;
}

const MULTILINGUAL_WELCOME_LIST: Array<{ text: string; dir: 'ltr' | 'rtl' }> = [
  { text: 'С Новым Годом · ORETM AI', dir: 'ltr' },
  { text: 'Добро пожаловать в ORETM AI', dir: 'ltr' },
  { text: 'Welcome to ORETM AI', dir: 'ltr' },
  { text: "ORETM AI'ye Hoş Geldiniz", dir: 'ltr' },
  { text: '欢迎来到 ORETM AI', dir: 'ltr' },
  { text: 'Willkommen bei ORETM AI', dir: 'ltr' },
  { text: 'ORETM AI-ге қош келдіңіз', dir: 'ltr' },
  { text: 'ORETM AIへようこそ', dir: 'ltr' },
  { text: 'مرحباً بك في ORETM AI', dir: 'rtl' },
];

export function SplashScreen({
  visible,
  logoShape = 'standard',
  onDismiss,
}: SplashScreenProps) {
  const [langIndex, setLangIndex] = useState(0);

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 96 + 2}%`,
        size: 3 + (i % 4) * 1.4,
        delay: (i % 7) * 0.28,
        duration: 4.5 + (i % 5) * 0.9,
        drift: ((i % 3) - 1) * 16,
        opacity: 0.35 + (i % 4) * 0.15,
      })),
    []
  );

  useEffect(() => {
    if (!visible) {
      setLangIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setLangIndex((prev) => (prev + 1) % MULTILINGUAL_WELCOME_LIST.length);
    }, 1450);
    return () => window.clearInterval(timer);
  }, [visible]);

  const currentGreeting = MULTILINGUAL_WELCOME_LIST[langIndex];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
          style={{
            background:
              'linear-gradient(180deg, #071124 0%, #0B1B36 52%, #071923 100%)',
          }}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-between px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] select-none overflow-hidden text-white"
          role="status"
          aria-live="polite"
          aria-label={currentGreeting.text}
        >
          {/* Ambient radial winter glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(520px circle at 50% 34%, rgba(16, 185, 129, 0.16), transparent 64%), radial-gradient(460px circle at 50% 62%, rgba(251, 191, 36, 0.12), transparent 62%)',
            }}
          />

          {/* Falling Winter Snowflakes */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {snowflakes.map((flake) => (
              <motion.span
                key={flake.id}
                initial={{ y: -24, x: 0, opacity: 0 }}
                animate={{
                  y: ['0vh', '106vh'],
                  x: [0, flake.drift, 0],
                  opacity: [0, flake.opacity, flake.opacity, 0],
                }}
                transition={{
                  duration: flake.duration,
                  repeat: Infinity,
                  delay: flake.delay,
                  ease: 'linear',
                }}
                style={{
                  left: flake.left,
                  width: flake.size,
                  height: flake.size,
                }}
                className="absolute top-0 rounded-full bg-sky-100 shadow-[0_0_8px_rgba(224,242,254,0.85)]"
              />
            ))}
          </div>

          {/* Top Bar: Festive Badge & Quick Enter Button */}
          <div className="relative z-10 w-full max-w-lg flex items-center justify-between gap-3 shrink-0">
            <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-emerald-200 inline-flex items-center gap-1.5">
              <Snowflake className="w-3.5 h-3.5 text-sky-300" />
              <span>Зимний Сезон 2026</span>
            </span>

            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                className="min-h-[38px] px-4 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 active:scale-[0.96] transition-all"
              >
                <span>Войти</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Center Composition: Minimalist Glowing Tree + Logo + Greeting */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
            className="relative z-10 flex flex-col items-center text-center max-w-lg w-full my-auto"
          >
            {/* Minimalist Glowing Christmas Tree SVG */}
            <div className="relative mb-4 flex items-center justify-center">
              <svg
                viewBox="0 0 120 132"
                className="w-24 h-28 drop-shadow-[0_0_24px_rgba(16,185,129,0.35)]"
                fill="none"
                aria-hidden="true"
              >
                {/* Star Topper */}
                <motion.path
                  animate={{ scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: '60px 15px' }}
                  d="M60 5L63.1 12.2L71 12.9L65 18L66.8 25.6L60 21.6L53.2 25.6L55 18L49 12.9L56.9 12.2L60 5Z"
                  fill="#FBBF24"
                  stroke="#FEF08A"
                  strokeWidth="1.2"
                />
                {/* Upper & Mid & Lower Pine Tiers */}
                <path
                  d="M60 24L38 56H82L60 24Z"
                  fill="#0D9488"
                  fillOpacity="0.92"
                  stroke="#34D399"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M60 44L29 82H91L60 44Z"
                  fill="#0F766E"
                  fillOpacity="0.94"
                  stroke="#34D399"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M60 66L20 108H100L60 66Z"
                  fill="#115E59"
                  fillOpacity="0.96"
                  stroke="#34D399"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                {/* Trunk */}
                <rect x="53" y="108" width="14" height="15" rx="3" fill="#92400E" />

                {/* Pulsing Garland Lights */}
                {[
                  { cx: 54, cy: 44, fill: '#FBBF24', d: 0 },
                  { cx: 66, cy: 49, fill: '#FB7185', d: 0.3 },
                  { cx: 45, cy: 70, fill: '#38BDF8', d: 0.6 },
                  { cx: 61, cy: 65, fill: '#FBBF24', d: 0.2 },
                  { cx: 75, cy: 73, fill: '#34D399', d: 0.8 },
                  { cx: 36, cy: 96, fill: '#FB7185', d: 0.4 },
                  { cx: 53, cy: 91, fill: '#38BDF8', d: 0.9 },
                  { cx: 70, cy: 97, fill: '#FBBF24', d: 0.1 },
                  { cx: 84, cy: 99, fill: '#FB7185', d: 0.5 },
                ].map((dot, idx) => (
                  <motion.circle
                    key={idx}
                    cx={dot.cx}
                    cy={dot.cy}
                    r="2.8"
                    fill={dot.fill}
                    animate={{ opacity: [0.45, 1, 0.45], scale: [0.9, 1.25, 0.9] }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: dot.d,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </svg>
            </div>

            {/* 3D Isometric ORETM AI Logo */}
            <div className="mb-5 drop-shadow-[0_18px_36px_rgba(16,185,129,0.28)]">
              <OretmLogo
                size={logoShape === 'flower' ? 104 : 92}
                shape={logoShape}
              />
            </div>

            <div className="min-h-[72px] flex items-center justify-center w-full">
              <AnimatePresence mode="wait">
                <motion.h1
                  key={langIndex}
                  dir={currentGreeting.dir}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
                  className="font-display text-[24px] sm:text-[30px] font-bold tracking-tight leading-[1.22] text-balance px-2 bg-gradient-to-r from-sky-100 via-amber-200 to-emerald-200 bg-clip-text text-transparent"
                >
                  {currentGreeting.text}
                </motion.h1>
              </AnimatePresence>
            </div>
          </motion.div>

          <footer className="relative z-10 w-full max-w-md text-center space-y-0.5 text-[11px] leading-relaxed text-sky-100/75 shrink-0 pt-3">
            <p className="font-semibold text-white">ZIORDR Studio · 2026</p>
            <p className="font-medium text-sky-200/80">Версия 2.0 (Android 15 · Liquid Glass)</p>
            <p className="text-[10.5px] text-sky-200/65 text-balance">
              Умный ИИ-ассистент нового поколения. Все данные хранятся локально на вашем устройстве
            </p>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
