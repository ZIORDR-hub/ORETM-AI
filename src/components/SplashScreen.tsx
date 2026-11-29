import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { LogoShapeOption } from '../types/chat';
import { OretmLogo } from './OretmLogo';

interface SplashScreenProps {
  visible: boolean;
  logoShape?: LogoShapeOption;
}

const MULTILINGUAL_WELCOME_LIST: Array<{ text: string; dir: 'ltr' | 'rtl' }> = [
  { text: 'Добро пожаловать в AI ORETM', dir: 'ltr' },
  { text: 'Welcome to AI ORETM', dir: 'ltr' },
  { text: "AI ORETM'ye Hoş Geldiniz", dir: 'ltr' },
  { text: '欢迎来到 AI ORETM', dir: 'ltr' },
  { text: 'Bienvenido a AI ORETM', dir: 'ltr' },
  { text: 'Benvenuto in AI ORETM', dir: 'ltr' },
  { text: 'Bem-vindo ao AI ORETM', dir: 'ltr' },
  { text: 'AI ORETM-ге қош келдіңіз', dir: 'ltr' },
  { text: 'AI ORETM-ga xush kelibsiz', dir: 'ltr' },
  { text: 'AI ORETM-ге кош келиңиз', dir: 'ltr' },
  { text: 'AI ORETMへようこそ', dir: 'ltr' },
  { text: 'AI ORETM에 오신 것을 환영합니다', dir: 'ltr' },
  { text: 'مرحباً بك في AI ORETM', dir: 'rtl' },
  { text: 'Bienvenue dans AI ORETM', dir: 'ltr' },
  { text: 'Willkommen bei AI ORETM', dir: 'ltr' },
  { text: 'Ласкаво просимо до AI ORETM', dir: 'ltr' },
];

export function SplashScreen({ visible, logoShape = 'standard' }: SplashScreenProps) {
  const [langIndex, setLangIndex] = useState(0);

  useEffect(() => {
    if (!visible) {
      setLangIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setLangIndex((prev) => (prev + 1) % MULTILINGUAL_WELCOME_LIST.length);
    }, 1800);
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
              'linear-gradient(180deg, #DFF0FE 0%, #EDF6FF 54%, #F7FAFF 100%)',
          }}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-between px-6 pt-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] select-none overflow-hidden"
          role="status"
          aria-live="polite"
          aria-label={currentGreeting.text}
        >
          <div aria-hidden="true" className="h-10 shrink-0" />

          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
            className="flex flex-col items-center text-center max-w-lg w-full my-auto"
          >
            {/* 3D Isometric ORETM AI Logo */}
            <div className="mb-7 drop-shadow-[0_18px_36px_rgba(25,118,210,0.22)]">
              <OretmLogo
                size={logoShape === 'flower' ? 124 : 110}
                shape={logoShape}
              />
            </div>

            <div className="min-h-[76px] flex items-center justify-center w-full">
              <AnimatePresence mode="wait">
                <motion.h1
                  key={langIndex}
                  dir={currentGreeting.dir}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }}
                  className="oretm-shimmer-text font-display text-[25px] sm:text-[32px] font-bold tracking-tight leading-[1.22] text-balance px-2"
                >
                  {currentGreeting.text}
                </motion.h1>
              </AnimatePresence>
            </div>
          </motion.div>

          <footer className="w-full max-w-md text-center space-y-0.5 text-[11px] leading-relaxed text-[#4A5568] shrink-0 pt-4">
            <p className="font-semibold text-[#364152]">ZIORDR Studio © 2026</p>
            <p className="font-medium text-[#4A5568]">Версия 2.0 (Android 15 Edition)</p>
            <p className="text-[10.5px] text-[#5A6578] text-balance">
              Умный ИИ-ассистент нового поколения. Все данные и ключи хранятся локально на вашем устройстве
            </p>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
