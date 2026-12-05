import { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ChestDropSummary } from '../types/chat';
import {
  getAvatarFrameMeta,
  type ChestTierId,
} from '../utils/winterEventPass';
import {
  AnthropicBrandIcon,
  ChestBrandIcon,
  CloverLuckIcon,
  CrownBrandIcon,
  FrameBrandIcon,
  OretmikBrandIcon,
  SocialCreditBrandIcon,
  TitleBrandIcon,
  TokenBrandIcon,
} from './BrandIcons';
import { playAppSound } from '../utils/soundEngine';

interface ChestOpeningModalProps {
  drop: ChestDropSummary | null;
  onClose: () => void;
  onReveal?: (drop: ChestDropSummary) => void;
  remainingInInventory?: number;
  onOpenNext?: (tier: ChestTierId) => void;
}

const CHEST_THEME: Record<
  ChestTierId,
  {
    backdropGradient: string;
    orbOne: string;
    orbTwo: string;
    cardBorder: string;
    accentColor: string;
    badgeBg: string;
    badgeText: string;
    rarityTitle: string;
    sparkColor: string;
    beamColor: string;
  }
> = {
  bronze: {
    backdropGradient:
      'radial-gradient(circle at 50% 38%, rgba(217,119,6,0.42) 0%, rgba(120,53,15,0.88) 46%, rgba(15,12,18,0.97) 100%)',
    orbOne: 'rgba(245, 158, 11, 0.35)',
    orbTwo: 'rgba(234, 88, 12, 0.28)',
    cardBorder: 'rgba(251, 191, 36, 0.38)',
    accentColor: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.22)',
    badgeText: '#FDE68A',
    rarityTitle: 'Обычный сундук',
    sparkColor: '#FBBF24',
    beamColor: 'rgba(251, 191, 36, 0.22)',
  },
  silver: {
    backdropGradient:
      'radial-gradient(circle at 50% 38%, rgba(56,189,248,0.44) 0%, rgba(15,48,87,0.90) 48%, rgba(10,16,30,0.97) 100%)',
    orbOne: 'rgba(56, 189, 248, 0.38)',
    orbTwo: 'rgba(148, 163, 184, 0.34)',
    cardBorder: 'rgba(125, 211, 252, 0.45)',
    accentColor: '#38BDF8',
    badgeBg: 'rgba(56, 189, 248, 0.22)',
    badgeText: '#BAE6FD',
    rarityTitle: 'Редкий сундук',
    sparkColor: '#7DD3FC',
    beamColor: 'rgba(125, 211, 252, 0.24)',
  },
  legendary: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(250,204,21,0.44) 0%, rgba(88,28,135,0.86) 44%, rgba(12,10,26,0.98) 100%)',
    orbOne: 'rgba(250, 204, 21, 0.42)',
    orbTwo: 'rgba(168, 85, 247, 0.40)',
    cardBorder: 'rgba(253, 224, 71, 0.55)',
    accentColor: '#FACC15',
    badgeBg: 'rgba(250, 204, 21, 0.22)',
    badgeText: '#FEF08A',
    rarityTitle: 'Легендарный ZIORDR',
    sparkColor: '#FDE047',
    beamColor: 'rgba(253, 224, 71, 0.26)',
  },
  banana: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(250,204,21,0.48) 0%, rgba(133,77,14,0.88) 46%, rgba(18,15,8,0.98) 100%)',
    orbOne: 'rgba(250, 204, 21, 0.44)',
    orbTwo: 'rgba(245, 158, 11, 0.38)',
    cardBorder: 'rgba(254, 240, 138, 0.58)',
    accentColor: '#FACC15',
    badgeBg: 'rgba(250, 204, 21, 0.24)',
    badgeText: '#FEF9C3',
    rarityTitle: 'Лимитированный Банановый',
    sparkColor: '#FDE047',
    beamColor: 'rgba(250, 204, 21, 0.28)',
  },
  chinese: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(220,38,38,0.48) 0%, rgba(127,29,29,0.90) 46%, rgba(18,10,12,0.98) 100%)',
    orbOne: 'rgba(220, 38, 38, 0.44)',
    orbTwo: 'rgba(245, 158, 11, 0.36)',
    cardBorder: 'rgba(252, 165, 165, 0.52)',
    accentColor: '#F59E0B',
    badgeBg: 'rgba(220, 38, 38, 0.28)',
    badgeText: '#FEE2E2',
    rarityTitle: 'Китайский Сундук',
    sparkColor: '#FDE047',
    beamColor: 'rgba(245, 158, 11, 0.26)',
  },
  turkish: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(225,29,72,0.48) 0%, rgba(136,19,55,0.90) 46%, rgba(18,10,16,0.98) 100%)',
    orbOne: 'rgba(225, 29, 72, 0.44)',
    orbTwo: 'rgba(248, 250, 252, 0.25)',
    cardBorder: 'rgba(253, 164, 175, 0.52)',
    accentColor: '#FB7185',
    badgeBg: 'rgba(225, 29, 72, 0.28)',
    badgeText: '#FFE4E6',
    rarityTitle: 'Турецкий Сундук',
    sparkColor: '#FECDD3',
    beamColor: 'rgba(251, 113, 133, 0.26)',
  },
  kazakh: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(14,165,233,0.48) 0%, rgba(7,89,133,0.90) 46%, rgba(10,16,26,0.98) 100%)',
    orbOne: 'rgba(14, 165, 233, 0.44)',
    orbTwo: 'rgba(250, 204, 21, 0.34)',
    cardBorder: 'rgba(125, 211, 252, 0.55)',
    accentColor: '#38BDF8',
    badgeBg: 'rgba(14, 165, 233, 0.26)',
    badgeText: '#E0F2FE',
    rarityTitle: 'Казахский Сундук',
    sparkColor: '#FDE047',
    beamColor: 'rgba(56, 189, 248, 0.26)',
  },
  spanish: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(239,68,68,0.48) 0%, rgba(153,27,27,0.90) 46%, rgba(20,10,10,0.98) 100%)',
    orbOne: 'rgba(239, 68, 68, 0.44)',
    orbTwo: 'rgba(250, 204, 21, 0.38)',
    cardBorder: 'rgba(252, 165, 165, 0.54)',
    accentColor: '#FACC15',
    badgeBg: 'rgba(220, 38, 38, 0.28)',
    badgeText: '#FEF08A',
    rarityTitle: 'Испанский Сундук',
    sparkColor: '#FDE047',
    beamColor: 'rgba(245, 158, 11, 0.28)',
  },
  italian: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(16,185,129,0.46) 0%, rgba(6,78,59,0.90) 46%, rgba(10,18,14,0.98) 100%)',
    orbOne: 'rgba(16, 185, 129, 0.44)',
    orbTwo: 'rgba(244, 63, 94, 0.34)',
    cardBorder: 'rgba(110, 231, 183, 0.54)',
    accentColor: '#34D399',
    badgeBg: 'rgba(16, 185, 129, 0.26)',
    badgeText: '#D1FAE5',
    rarityTitle: 'Итальянский Сундук',
    sparkColor: '#6EE7B7',
    beamColor: 'rgba(52, 211, 153, 0.26)',
  },
  polish: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(244,63,94,0.46) 0%, rgba(136,19,55,0.90) 46%, rgba(18,10,14,0.98) 100%)',
    orbOne: 'rgba(244, 63, 94, 0.44)',
    orbTwo: 'rgba(245, 158, 11, 0.34)',
    cardBorder: 'rgba(253, 164, 175, 0.55)',
    accentColor: '#FB7185',
    badgeBg: 'rgba(225, 29, 72, 0.28)',
    badgeText: '#FFE4E6',
    rarityTitle: 'Польский Сундук',
    sparkColor: '#FDA4AF',
    beamColor: 'rgba(251, 113, 133, 0.26)',
  },
  german: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(245,158,11,0.44) 0%, rgba(55,65,81,0.90) 46%, rgba(12,14,18,0.98) 100%)',
    orbOne: 'rgba(245, 158, 11, 0.42)',
    orbTwo: 'rgba(239, 68, 68, 0.32)',
    cardBorder: 'rgba(252, 211, 77, 0.52)',
    accentColor: '#FBBF24',
    badgeBg: 'rgba(245, 158, 11, 0.24)',
    badgeText: '#FEF3C7',
    rarityTitle: 'Немецкий Сундук',
    sparkColor: '#FCD34D',
    beamColor: 'rgba(251, 191, 36, 0.26)',
  },
  greek: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(37,99,235,0.48) 0%, rgba(30,58,138,0.90) 46%, rgba(10,14,26,0.98) 100%)',
    orbOne: 'rgba(59, 130, 246, 0.46)',
    orbTwo: 'rgba(224, 242, 254, 0.30)',
    cardBorder: 'rgba(147, 197, 253, 0.55)',
    accentColor: '#60A5FA',
    badgeBg: 'rgba(37, 99, 235, 0.28)',
    badgeText: '#DBEAFE',
    rarityTitle: 'Греческий Сундук',
    sparkColor: '#93C5FD',
    beamColor: 'rgba(96, 165, 250, 0.28)',
  },
  portuguese: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(22,163,74,0.48) 0%, rgba(127,29,29,0.90) 46%, rgba(10,16,14,0.98) 100%)',
    orbOne: 'rgba(22, 163, 74, 0.44)',
    orbTwo: 'rgba(220, 38, 38, 0.36)',
    cardBorder: 'rgba(134, 239, 172, 0.54)',
    accentColor: '#22C55E',
    badgeBg: 'rgba(22, 163, 74, 0.26)',
    badgeText: '#DCFCE7',
    rarityTitle: 'Португальский Сундук',
    sparkColor: '#86EFAC',
    beamColor: 'rgba(34, 197, 94, 0.26)',
  },
  romanian: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(37,99,235,0.48) 0%, rgba(153,27,27,0.88) 46%, rgba(12,12,22,0.98) 100%)',
    orbOne: 'rgba(37, 99, 235, 0.44)',
    orbTwo: 'rgba(250, 204, 21, 0.36)',
    cardBorder: 'rgba(253, 224, 71, 0.54)',
    accentColor: '#FACC15',
    badgeBg: 'rgba(37, 99, 235, 0.26)',
    badgeText: '#FEF08A',
    rarityTitle: 'Румынский Сундук',
    sparkColor: '#FDE047',
    beamColor: 'rgba(250, 204, 21, 0.26)',
  },
  mongolian: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(2,132,199,0.48) 0%, rgba(127,29,29,0.90) 46%, rgba(12,14,22,0.98) 100%)',
    orbOne: 'rgba(14, 165, 233, 0.44)',
    orbTwo: 'rgba(245, 158, 11, 0.36)',
    cardBorder: 'rgba(125, 211, 252, 0.54)',
    accentColor: '#38BDF8',
    badgeBg: 'rgba(2, 132, 199, 0.28)',
    badgeText: '#E0F2FE',
    rarityTitle: 'Монгольский Сундук',
    sparkColor: '#FBBF24',
    beamColor: 'rgba(56, 189, 248, 0.26)',
  },
  uzbek: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(20,184,166,0.48) 0%, rgba(15,118,110,0.90) 46%, rgba(8,18,18,0.98) 100%)',
    orbOne: 'rgba(20, 184, 166, 0.44)',
    orbTwo: 'rgba(56, 189, 248, 0.36)',
    cardBorder: 'rgba(94, 234, 212, 0.54)',
    accentColor: '#2DD4BF',
    badgeBg: 'rgba(20, 184, 166, 0.28)',
    badgeText: '#CCFBF1',
    rarityTitle: 'Узбекский Сундук',
    sparkColor: '#5EEAD4',
    beamColor: 'rgba(45, 212, 191, 0.26)',
  },
  japanese: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(244,63,94,0.46) 0%, rgba(136,19,55,0.88) 46%, rgba(20,10,16,0.98) 100%)',
    orbOne: 'rgba(244, 63, 94, 0.44)',
    orbTwo: 'rgba(244, 114, 182, 0.36)',
    cardBorder: 'rgba(253, 164, 175, 0.55)',
    accentColor: '#FB7185',
    badgeBg: 'rgba(244, 63, 94, 0.26)',
    badgeText: '#FFE4E6',
    rarityTitle: 'Японский Сундук',
    sparkColor: '#FDA4AF',
    beamColor: 'rgba(251, 113, 133, 0.28)',
  },
  malaysian: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(30,64,175,0.48) 0%, rgba(88,28,135,0.88) 46%, rgba(12,12,24,0.98) 100%)',
    orbOne: 'rgba(59, 130, 246, 0.44)',
    orbTwo: 'rgba(250, 204, 21, 0.36)',
    cardBorder: 'rgba(253, 224, 71, 0.54)',
    accentColor: '#FACC15',
    badgeBg: 'rgba(30, 64, 175, 0.28)',
    badgeText: '#FEF08A',
    rarityTitle: 'Малайский Сундук',
    sparkColor: '#FDE047',
    beamColor: 'rgba(250, 204, 21, 0.26)',
  },
  indonesian: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(220,38,38,0.48) 0%, rgba(120,53,15,0.90) 46%, rgba(18,10,10,0.98) 100%)',
    orbOne: 'rgba(239, 68, 68, 0.44)',
    orbTwo: 'rgba(245, 158, 11, 0.34)',
    cardBorder: 'rgba(252, 165, 165, 0.54)',
    accentColor: '#EF4444',
    badgeBg: 'rgba(220, 38, 38, 0.28)',
    badgeText: '#FEE2E2',
    rarityTitle: 'Индонезийский Сундук',
    sparkColor: '#FCA5A5',
    beamColor: 'rgba(239, 68, 68, 0.26)',
  },
  panamanian: {
    backdropGradient:
      'radial-gradient(circle at 50% 36%, rgba(14,165,233,0.48) 0%, rgba(30,58,138,0.90) 46%, rgba(12,14,26,0.98) 100%)',
    orbOne: 'rgba(14, 165, 233, 0.44)',
    orbTwo: 'rgba(239, 68, 68, 0.36)',
    cardBorder: 'rgba(125, 211, 252, 0.55)',
    accentColor: '#38BDF8',
    badgeBg: 'rgba(14, 165, 233, 0.26)',
    badgeText: '#E0F2FE',
    rarityTitle: 'Панамский Сундук',
    sparkColor: '#7DD3FC',
    beamColor: 'rgba(56, 189, 248, 0.26)',
  },
};

export function ChestOpeningModal({
  drop,
  onClose,
  onReveal,
  remainingInInventory = 0,
  onOpenNext,
}: ChestOpeningModalProps) {
  const [phase, setPhase] = useState<'enter' | 'shake' | 'flash' | 'reveal'>(
    'enter'
  );
  const onRevealRef = useRef(onReveal);
  onRevealRef.current = onReveal;

  const confettiParticles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => {
        const angle = (idx / 24) * Math.PI * 2 + (idx % 3) * 0.12;
        const dist = 120 + ((idx * 31) % 140);
        const palette = [
          '#FACC15',
          '#38BDF8',
          '#34D399',
          '#F472B6',
          '#A78BFA',
          '#FB923C',
        ];
        return {
          id: idx,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 18,
          rotate: (idx % 2 === 0 ? 1 : -1) * (160 + idx * 18),
          color: palette[idx % palette.length],
          w: idx % 3 === 0 ? 10 : 7,
          h: idx % 2 === 0 ? 6 : 11,
        };
      }),
    []
  );

  useEffect(() => {
    if (!drop) return;
    setPhase('enter');
    playAppSound(drop.chestTier === 'banana' ? 'banana' : 'chest-open');
    const tEnter = window.setTimeout(() => setPhase('shake'), 240);
    const tFlash = window.setTimeout(() => setPhase('flash'), 1020);
    const tReveal = window.setTimeout(() => {
      setPhase('reveal');
      playAppSound('chest-reveal');
      window.setTimeout(() => playAppSound('confetti'), 110);
      onRevealRef.current?.(drop);
    }, 1290);
    return () => {
      window.clearTimeout(tEnter);
      window.clearTimeout(tFlash);
      window.clearTimeout(tReveal);
    };
  }, [drop]);

  useEffect(() => {
    if (!drop) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase === 'reveal') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [drop, phase, onClose]);

  const tier: ChestTierId = drop?.chestTier ?? 'bronze';
  const theme = CHEST_THEME[tier] ?? CHEST_THEME.bronze;
  const frameMeta = drop?.frameId ? getAvatarFrameMeta(drop.frameId) : null;

  return (
    <AnimatePresence>
      {drop && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{ background: theme.backdropGradient }}
          className="fixed inset-0 z-[115] flex flex-col items-center justify-center p-4 overflow-y-auto overflow-x-hidden select-none"
          role="dialog"
          aria-modal="true"
          aria-label={`Открытие сундука: ${drop.chestName}`}
        >
          {/* GPU-composited Ambient Orbs */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: [1, 1.18, 1],
              opacity: [0.65, 0.95, 0.65],
            }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: theme.orbOne }}
            className="m3-gpu pointer-events-none fixed top-[16%] left-[18%] w-72 h-72 rounded-full blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{
              scale: [1.1, 0.92, 1.1],
              opacity: [0.55, 0.85, 0.55],
            }}
            transition={{ duration: 5.0, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: theme.orbTwo }}
            className="m3-gpu pointer-events-none fixed bottom-[14%] right-[16%] w-80 h-80 rounded-full blur-3xl"
          />

          {/* Rising spark particles during shake & reveal */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            {Array.from({ length: 16 }, (_, idx) => {
              const leftPct = ((idx * 37 + 11) % 92) + 4;
              const topPct = ((idx * 53 + 7) % 86) + 7;
              return (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, scale: 0.4, y: 12 }}
                  animate={{
                    opacity: [0.15, 0.9, 0.15],
                    scale: [0.6, 1.25, 0.6],
                    y: [-8, -28, -8],
                  }}
                  transition={{
                    duration: 2.0 + (idx % 4) * 0.45,
                    repeat: Infinity,
                    delay: idx * 0.1,
                  }}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    backgroundColor: theme.sparkColor,
                    boxShadow: `0 0 10px ${theme.sparkColor}`,
                  }}
                  className="m3-gpu absolute w-1.5 h-1.5 rounded-full"
                />
              );
            })}
          </div>

          {/* 60 FPS Explosive Light Flash & Shockwave Ring */}
          <AnimatePresence>
            {phase === 'flash' && (
              <>
                <motion.div
                  initial={{ opacity: 0, scale: 0.35 }}
                  animate={{ opacity: 1, scale: 2.35 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.26, ease: 'easeOut' }}
                  style={{
                    background: `radial-gradient(circle, #ffffff 0%, ${theme.sparkColor} 45%, transparent 72%)`,
                  }}
                  className="m3-gpu pointer-events-none fixed inset-0 z-30"
                />
                <motion.div
                  initial={{ opacity: 0.9, scale: 0.2 }}
                  animate={{ opacity: 0, scale: 2.4 }}
                  transition={{ duration: 0.34, ease: 'easeOut' }}
                  style={{ borderColor: theme.sparkColor }}
                  className="m3-gpu pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full border-4 z-30"
                />
              </>
            )}
          </AnimatePresence>

          {phase === 'reveal' && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть окно наград"
              className="fixed top-[max(1rem,env(safe-area-inset-top))] right-4 z-30 w-11 h-11 rounded-full bg-white/14 hover:bg-white/24 border border-white/20 text-white flex items-center justify-center backdrop-blur-md active:scale-[0.94] transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* Main Stage */}
          <div className="relative z-20 w-full max-w-md flex flex-col items-center text-center space-y-5 my-auto">
            <span
              style={{
                backgroundColor: theme.badgeBg,
                color: theme.badgeText,
                borderColor: theme.cardBorder,
              }}
              className="px-3.5 py-1 rounded-full border text-xs font-bold tracking-wide uppercase backdrop-blur-md inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{theme.rarityTitle}</span>
            </span>

            {/* Animated Chest Hero + Rotating Beams + Confetti Burst */}
            <div className="relative flex items-center justify-center py-2">
              {/* Rotating Conic Light Beams on reveal */}
              {phase === 'reveal' && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.5, rotate: 0 }}
                  animate={{ opacity: 0.95, scale: 1.25, rotate: 360 }}
                  transition={{
                    opacity: { duration: 0.3 },
                    scale: { duration: 0.4 },
                    rotate: { duration: 14, repeat: Infinity, ease: 'linear' },
                  }}
                  style={{
                    background: `repeating-conic-gradient(from 0deg, ${theme.beamColor} 0deg 14deg, transparent 14deg 36deg)`,
                    maskImage:
                      'radial-gradient(circle, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 70%)',
                    WebkitMaskImage:
                      'radial-gradient(circle, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 70%)',
                  }}
                  className="m3-gpu pointer-events-none absolute w-72 h-72 rounded-full"
                />
              )}

              {/* Confetti Burst on reveal */}
              {phase === 'reveal' &&
                confettiParticles.map((c) => (
                  <motion.span
                    key={c.id}
                    initial={{ x: 0, y: 0, rotate: 0, scale: 0.5, opacity: 1 }}
                    animate={{
                      x: c.dx,
                      y: c.dy,
                      rotate: c.rotate,
                      scale: 1,
                      opacity: 0,
                    }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      width: c.w,
                      height: c.h,
                      backgroundColor: c.color,
                    }}
                    className="m3-gpu pointer-events-none absolute rounded-[2px] z-20"
                  />
                ))}

              <motion.div
                animate={
                  phase === 'shake'
                    ? {
                        scale: [0.92, 1.18, 0.96],
                        opacity: [0.5, 0.98, 0.6],
                      }
                    : {
                        scale: [1, 1.08, 1],
                        opacity: [0.65, 0.9, 0.65],
                      }
                }
                transition={{
                  duration: phase === 'shake' ? 0.42 : 2.6,
                  repeat: Infinity,
                }}
                style={{
                  background: `radial-gradient(circle, ${theme.sparkColor} 0%, transparent 70%)`,
                }}
                className="m3-gpu absolute w-48 h-48 rounded-full blur-2xl opacity-70"
              />

              <motion.div
                initial={{ scale: 0.55, opacity: 0, y: 24 }}
                animate={
                  phase === 'enter'
                    ? { scale: 1, opacity: 1, y: 0, rotate: 0 }
                    : phase === 'shake'
                    ? {
                        rotate: [-7, 7, -10, 10, -8, 8, 0],
                        scale: [1, 1.07, 1.13, 1.05, 1.16, 1.03],
                        y: [0, -7, 2, -11, 0],
                        opacity: 1,
                      }
                    : {
                        rotate: 0,
                        scale: [1.14, 1, 1.03, 1],
                        y: [0, -6, 0],
                        opacity: 1,
                      }
                }
                transition={
                  phase === 'enter'
                    ? { type: 'spring', stiffness: 440, damping: 24 }
                    : phase === 'shake'
                    ? { duration: 0.56, repeat: Infinity, ease: [0.2, 0, 0, 1] }
                    : { duration: 0.46, ease: [0.2, 0, 0, 1] }
                }
                className="m3-gpu relative z-10"
              >
                <ChestBrandIcon
                  tier={tier}
                  className="w-36 h-36 sm:w-40 sm:h-40 drop-shadow-[0_18px_38px_rgba(0,0,0,0.65)]"
                />
              </motion.div>
            </div>

            {phase !== 'reveal' ? (
              <motion.div
                initial={{ opacity: 0.6 }}
                animate={{ opacity: [0.65, 1, 0.65] }}
                transition={{ duration: 0.65, repeat: Infinity }}
                className="space-y-1.5 pb-6"
              >
                <h2 className="font-display text-2xl font-bold text-white">
                  Открываем {drop.chestName}…
                </h2>
                <p className="text-xs text-white/75">
                  Подбираем награды ZIORDR Studio
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                style={{ borderColor: theme.cardBorder }}
                className="m3-gpu w-full rounded-[30px] bg-[#161822]/90 backdrop-blur-xl border p-5 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
              >
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    {drop.chestName} открыт!
                  </h2>
                  {drop.isEmptyConsolation ? (
                    <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-amber-200">
                      <span>Пусто · Утешительный +1 Жетон</span>
                    </div>
                  ) : (
                    <p className="text-xs text-white/70 mt-0.5">
                      Все награды мгновенно зачислены в ваш профиль
                    </p>
                  )}
                </div>

                {/* Primary Resource Loot Grid */}
                <div
                  className={`grid gap-2.5 text-center ${
                    drop.anthropics > 0 || (drop.luckDelta ?? 0) > 0
                      ? 'grid-cols-3'
                      : 'grid-cols-2'
                  }`}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                    className="rounded-2xl bg-white/[0.08] border border-white/10 p-3 flex flex-col items-center gap-1"
                  >
                    <TokenBrandIcon className="w-8 h-8" />
                    <div className="font-mono text-lg font-extrabold text-amber-300 tabular-nums">
                      +{drop.tokens}
                    </div>
                    <div className="text-[11px] font-medium text-white/75">
                      Жетонов
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 }}
                    className="rounded-2xl bg-white/[0.08] border border-white/10 p-3 flex flex-col items-center gap-1"
                  >
                    <SocialCreditBrandIcon className="w-8 h-8" />
                    <div className="font-mono text-lg font-extrabold text-emerald-300 tabular-nums">
                      +{drop.socialCredit}
                    </div>
                    <div className="text-[11px] font-medium text-white/75">
                      Соц. Кредит
                    </div>
                  </motion.div>

                  {drop.anthropics > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.18 }}
                      className="rounded-2xl bg-white/[0.08] border border-white/10 p-3 flex flex-col items-center gap-1"
                    >
                      <AnthropicBrandIcon className="w-8 h-8" />
                      <div className="font-mono text-lg font-extrabold text-orange-300 tabular-nums">
                        +{drop.anthropics}
                      </div>
                      <div className="text-[11px] font-medium text-white/75">
                        Антропиков
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Bonus Drops */}
                {((drop.oretmiki ?? 0) > 0 ||
                  (drop.luckDelta ?? 0) > 0 ||
                  drop.title ||
                  frameMeta ||
                  drop.ornamentName ||
                  drop.profileThemeName ||
                  drop.crownUnlocked) && (
                  <div className="space-y-2 text-start">
                    {(drop.oretmiki ?? 0) > 0 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="rounded-2xl bg-blue-500/20 border border-blue-400/40 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-sky-100"
                      >
                        <OretmikBrandIcon className="w-5 h-5 shrink-0" />
                        <span>Редкая валюта: +{drop.oretmiki} Оретм.</span>
                      </motion.div>
                    )}

                    {(drop.luckDelta ?? 0) > 0 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.22 }}
                        className="rounded-2xl bg-emerald-500/18 border border-emerald-400/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-emerald-100"
                      >
                        <CloverLuckIcon className="w-5 h-5 text-emerald-300 shrink-0" />
                        <span>Бонус к удаче: +{drop.luckDelta}%</span>
                      </motion.div>
                    )}

                    {drop.title && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.28 }}
                        className="rounded-2xl bg-amber-500/16 border border-amber-400/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-amber-100"
                      >
                        <TitleBrandIcon className="w-5 h-5 shrink-0" />
                        <span>Новый титул: «{drop.title}»</span>
                      </motion.div>
                    )}

                    {frameMeta && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.34 }}
                        className="rounded-2xl bg-sky-500/18 border border-sky-400/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-sky-100"
                      >
                        <FrameBrandIcon className="w-5 h-5 shrink-0" />
                        <span>Рамка аватара: {frameMeta.name}</span>
                      </motion.div>
                    )}

                    {drop.ornamentName && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.37 }}
                        className="rounded-2xl bg-rose-500/18 border border-rose-400/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-rose-100"
                      >
                        <Sparkles className="w-5 h-5 text-rose-300 shrink-0" />
                        <span>Украшение профиля: «{drop.ornamentName}»</span>
                      </motion.div>
                    )}

                    {drop.profileThemeName && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="rounded-2xl bg-fuchsia-500/18 border border-fuchsia-400/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-fuchsia-100"
                      >
                        <Sparkles className="w-5 h-5 text-fuchsia-300 shrink-0" />
                        <span>Редкий дроп: {drop.profileThemeName}</span>
                      </motion.div>
                    )}

                    {drop.crownUnlocked && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.45 }}
                        className="rounded-2xl bg-yellow-500/20 border border-yellow-400/45 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-yellow-100"
                      >
                        <CrownBrandIcon className="w-5 h-5 shrink-0" />
                        <span>Открыта Корона над аватаркой!</span>
                      </motion.div>
                    )}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  {remainingInInventory > 0 && onOpenNext && (
                    <button
                      type="button"
                      onClick={() => onOpenNext(tier)}
                      className="flex-1 min-h-[48px] px-4 rounded-full bg-white/15 hover:bg-white/22 text-white text-sm font-bold active:scale-[0.98] transition-all tabular-nums"
                    >
                      Открыть ещё (осталось {remainingInInventory})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    style={{
                      backgroundColor: theme.accentColor,
                      color: '#111318',
                    }}
                    className="flex-1 min-h-[48px] px-4 rounded-full text-sm font-bold shadow-lg active:scale-[0.98] transition-transform"
                  >
                    Забрать награды
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
