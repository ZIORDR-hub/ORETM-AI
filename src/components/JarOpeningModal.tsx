import { useEffect, useMemo, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { JarDropSummary, JarTierId } from '../types/chat';
import { getGlassJarSpec } from '../utils/luckAndJars';
import { playJarShatterSound, playJarTapSound } from '../utils/soundEngine';
import { getAvatarFrameMeta } from '../utils/winterEventPass';
import {
  AnthropicBrandIcon,
  CloverLuckIcon,
  CrownBrandIcon,
  FrameBrandIcon,
  GlassJarBrandIcon,
  OretmikBrandIcon,
  SocialCreditBrandIcon,
  TitleBrandIcon,
  TokenBrandIcon,
} from './BrandIcons';

export interface ActiveJarSession {
  tier: JarTierId;
  drop: JarDropSummary;
  remainingInInventory: number;
}

interface JarOpeningModalProps {
  session: ActiveJarSession | null;
  onClose: () => void;
  onOpenNext?: (tier: JarTierId) => void;
}

const JAR_THEME: Record<
  JarTierId,
  {
    backdrop: string;
    glow: string;
    accent: string;
    badgeBg: string;
    badgeText: string;
    shardColors: string[];
  }
> = {
  plain: {
    backdrop:
      'radial-gradient(circle at 50% 38%, rgba(56,189,248,0.34) 0%, rgba(15,23,42,0.92) 52%, rgba(9,11,18,0.98) 100%)',
    glow: 'rgba(56, 189, 248, 0.48)',
    accent: '#38BDF8',
    badgeBg: 'rgba(56, 189, 248, 0.2)',
    badgeText: '#BAE6FD',
    shardColors: ['#E0F2FE', '#7DD3FC', '#38BDF8', '#BAE6FD'],
  },
  dense: {
    backdrop:
      'radial-gradient(circle at 50% 38%, rgba(20,184,166,0.38) 0%, rgba(15,52,58,0.92) 52%, rgba(9,13,18,0.98) 100%)',
    glow: 'rgba(20, 184, 166, 0.52)',
    accent: '#2DD4BF',
    badgeBg: 'rgba(20, 184, 166, 0.22)',
    badgeText: '#99F6E4',
    shardColors: ['#CCFBF1', '#5EEAD4', '#14B8A6', '#2DD4BF'],
  },
  tinted: {
    backdrop:
      'radial-gradient(circle at 50% 38%, rgba(245,158,11,0.34) 0%, rgba(30,27,36,0.94) 50%, rgba(8,8,12,0.98) 100%)',
    glow: 'rgba(245, 158, 11, 0.52)',
    accent: '#FBBF24',
    badgeBg: 'rgba(245, 158, 11, 0.22)',
    badgeText: '#FDE68A',
    shardColors: ['#FEF3C7', '#FCD34D', '#334155', '#F59E0B'],
  },
  titanium: {
    backdrop:
      'radial-gradient(circle at 50% 38%, rgba(99,102,241,0.42) 0%, rgba(30,27,75,0.94) 48%, rgba(7,8,18,0.99) 100%)',
    glow: 'rgba(34, 211, 238, 0.56)',
    accent: '#22D3EE',
    badgeBg: 'rgba(99, 102, 241, 0.28)',
    badgeText: '#A5F3FC',
    shardColors: ['#67E8F9', '#818CF8', '#22D3EE', '#312E81'],
  },
};

interface GlassShard {
  id: number;
  dx: number;
  dy: number;
  rotate: number;
  scale: number;
  size: number;
  colorIndex: number;
}

export function JarOpeningModal({
  session,
  onClose,
  onOpenNext,
}: JarOpeningModalProps) {
  const [tapCount, setTapCount] = useState(0);
  const [phase, setPhase] = useState<'tapping' | 'shatter' | 'reveal'>('tapping');
  const [shakeTrigger, setShakeTrigger] = useState(0);

  const spec = useMemo(
    () => (session ? getGlassJarSpec(session.tier) : null),
    [session]
  );

  const shards = useMemo<GlassShard[]>(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.14;
        const dist = 105 + ((i * 29) % 120);
        return {
          id: i,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist + 22,
          rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 24),
          scale: 0.75 + (i % 4) * 0.22,
          size: 12 + (i % 5) * 4,
          colorIndex: i % 4,
        };
      }),
    []
  );

  useEffect(() => {
    if (!session) return;
    setTapCount(0);
    setPhase('tapping');
    setShakeTrigger(0);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase === 'reveal') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, phase, onClose]);

  if (!session || !spec) {
    return null;
  }

  const theme = JAR_THEME[session.tier] ?? JAR_THEME.plain;
  const tapsRequired = spec.tapsRequired;
  const crackProgress = Math.min(1, tapCount / tapsRequired);
  const frameMeta = session.drop.frameId
    ? getAvatarFrameMeta(session.drop.frameId)
    : null;

  const handleJarTap = () => {
    if (phase !== 'tapping') return;
    const nextTaps = tapCount + 1;
    setTapCount(nextTaps);
    setShakeTrigger((n) => n + 1);

    if (nextTaps < tapsRequired) {
      playJarTapSound(nextTaps / tapsRequired, session.tier);
    } else {
      setPhase('shatter');
      playJarShatterSound(session.tier);
      window.setTimeout(() => {
        setPhase('reveal');
      }, 480);
    }
  };

  return (
    <AnimatePresence>
      {session && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{ background: theme.backdrop }}
          className="fixed inset-0 z-[115] flex flex-col items-center justify-center p-4 overflow-y-auto select-none"
          role="dialog"
          aria-modal="true"
          aria-label={`Разбитие банки: ${spec.name}`}
        >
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

          <div className="relative z-20 w-full max-w-md flex flex-col items-center text-center space-y-5 my-auto">
            <span
              style={{
                backgroundColor: theme.badgeBg,
                color: theme.badgeText,
                borderColor: `${theme.accent}66`,
              }}
              className="px-3.5 py-1 rounded-full border text-xs font-bold tracking-wide uppercase backdrop-blur-md inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{spec.name}</span>
            </span>
            {session.tier === 'titanium' && phase === 'tapping' && (
              <div className="px-3 py-1 rounded-full bg-indigo-500/20 border border-cyan-400/35 text-[11px] font-semibold text-cyan-200">
                Повышенный дроп: 1–3 Оретмика и Ультра-лут
              </div>
            )}

            {phase !== 'reveal' ? (
              <div className="relative flex flex-col items-center space-y-5 py-4">
                {/* Ambient glow */}
                <motion.div
                  animate={{
                    scale: [1, 1.1 + crackProgress * 0.2, 1],
                    opacity: [0.45, 0.85, 0.45],
                  }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  style={{
                    background: `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`,
                  }}
                  className="pointer-events-none absolute top-4 w-52 h-52 rounded-full blur-2xl"
                />

                {phase === 'tapping' ? (
                  <motion.button
                    type="button"
                    onClick={handleJarTap}
                    key={`tap-${shakeTrigger}`}
                    initial={
                      shakeTrigger > 0
                        ? { scale: 0.92, rotate: shakeTrigger % 2 === 0 ? -7 : 7 }
                        : { scale: 0.88, opacity: 0 }
                    }
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                    aria-label="Нажмите по банке, чтобы разбить"
                    className="m3-gpu relative z-10 w-44 h-44 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
                  >
                    <GlassJarBrandIcon
                      tier={session.tier}
                      crackProgress={crackProgress}
                      className="w-40 h-40 drop-shadow-[0_18px_38px_rgba(0,0,0,0.65)]"
                    />
                  </motion.button>
                ) : (
                  <div className="relative z-10 w-44 h-44 flex items-center justify-center">
                    {/* Radial Shatter Flash */}
                    <motion.div
                      initial={{ scale: 0.3, opacity: 0.95 }}
                      animate={{ scale: 2.25, opacity: 0 }}
                      transition={{ duration: 0.38, ease: [0.2, 0, 0, 1] }}
                      style={{
                        background: `radial-gradient(circle, #FFFFFF 0%, ${theme.accent} 45%, transparent 72%)`,
                      }}
                      className="m3-gpu absolute inset-0 rounded-full pointer-events-none"
                    />
                    {/* Flying Glass Shards */}
                    {shards.map((sh) => (
                      <motion.svg
                        key={sh.id}
                        viewBox="0 0 20 20"
                        initial={{ x: 0, y: 0, rotate: 0, scale: 0.4, opacity: 1 }}
                        animate={{
                          x: sh.dx,
                          y: sh.dy,
                          rotate: sh.rotate,
                          scale: sh.scale,
                          opacity: 0,
                        }}
                        transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
                        style={{ width: sh.size, height: sh.size }}
                        className="m3-gpu absolute pointer-events-none"
                      >
                        <polygon
                          points="10,1 19,14 4,18"
                          fill={theme.shardColors[sh.colorIndex]}
                          fillOpacity="0.9"
                          stroke="#FFFFFF"
                          strokeWidth="1"
                        />
                      </motion.svg>
                    ))}
                  </div>
                )}

                <div className="space-y-2.5 w-64">
                  <div className="text-base font-display font-bold text-white">
                    {phase === 'shatter'
                      ? session.tier === 'titanium'
                        ? 'Титановая оболочка пробита!'
                        : 'Стекло разлетелось!'
                      : session.tier === 'titanium'
                      ? 'Бейте по титановой броне, чтобы вскрыть'
                      : 'Нажимайте на банку, чтобы разбить'}
                  </div>
                  <div className="h-2.5 rounded-full bg-white/15 overflow-hidden border border-white/10">
                    <motion.div
                      animate={{ scaleX: crackProgress }}
                      initial={{ scaleX: 0 }}
                      transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
                      style={{ backgroundColor: theme.accent, transformOrigin: '0% 50%' }}
                      className="m3-gpu h-full w-full rounded-full"
                    />
                  </div>
                  <div className="text-xs font-mono font-semibold text-white/75 tabular-nums">
                    Ударов: {tapCount} / {tapsRequired}
                  </div>
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                style={{ borderColor: `${theme.accent}66` }}
                className="m3-gpu w-full rounded-[30px] bg-[#161822]/90 backdrop-blur-xl border p-5 space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
              >
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                    {session.drop.rarityLabel}
                  </div>
                  <h2 className="font-display text-xl font-bold text-white mt-0.5">
                    {spec.name} разбита!
                  </h2>
                  {session.drop.isEmptyConsolation ? (
                    <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-amber-200">
                      <span>Пусто · Утешительный +1 Жетон</span>
                    </div>
                  ) : (
                    <p className="text-xs text-white/70 mt-0.5">
                      Вся добыча мгновенно зачислена в ваш профиль
                    </p>
                  )}
                </div>

                {/* Primary Loot */}
                <div
                  className={`grid gap-2.5 text-center ${
                    session.drop.anthropics > 0 || session.drop.luckDelta > 0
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
                      +{session.drop.tokens}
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
                      +{session.drop.socialCredit}
                    </div>
                    <div className="text-[11px] font-medium text-white/75">
                      Соц. Кредит
                    </div>
                  </motion.div>

                  {session.drop.luckDelta > 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.18 }}
                      className="rounded-2xl bg-emerald-500/14 border border-emerald-400/30 p-3 flex flex-col items-center gap-1"
                    >
                      <CloverLuckIcon className="w-8 h-8 text-emerald-400" />
                      <div className="font-mono text-lg font-extrabold text-emerald-300 tabular-nums">
                        +{session.drop.luckDelta}%
                      </div>
                      <div className="text-[11px] font-medium text-white/75">
                        Удача
                      </div>
                    </motion.div>
                  ) : session.drop.anthropics > 0 ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.18 }}
                      className="rounded-2xl bg-white/[0.08] border border-white/10 p-3 flex flex-col items-center gap-1"
                    >
                      <AnthropicBrandIcon className="w-8 h-8" />
                      <div className="font-mono text-lg font-extrabold text-orange-300 tabular-nums">
                        +{session.drop.anthropics}
                      </div>
                      <div className="text-[11px] font-medium text-white/75">
                        Антропиков
                      </div>
                    </motion.div>
                  ) : null}
                </div>

                {/* Extra Drops */}
                {(session.drop.oretmiki ?? 0) > 0 ||
                (session.drop.anthropics > 0 && session.drop.luckDelta > 0) ||
                session.drop.title ||
                frameMeta ||
                session.drop.profileThemeName ||
                session.drop.crownUnlocked ? (
                  <div className="space-y-2 text-start">
                    {(session.drop.oretmiki ?? 0) > 0 && (
                      <div className="rounded-2xl bg-blue-500/20 border border-blue-400/40 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-sky-100">
                        <OretmikBrandIcon className="w-5 h-5 shrink-0" />
                        <span>Редкий кристалл: +{session.drop.oretmiki} Оретм.</span>
                      </div>
                    )}
                    {session.drop.anthropics > 0 && session.drop.luckDelta > 0 && (
                      <div className="rounded-2xl bg-orange-500/16 border border-orange-400/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-orange-100">
                        <AnthropicBrandIcon className="w-5 h-5 shrink-0" />
                        <span>+{session.drop.anthropics} Антропиков</span>
                      </div>
                    )}
                    {session.drop.title && (
                      <div className="rounded-2xl bg-amber-500/16 border border-amber-400/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-amber-100">
                        <TitleBrandIcon className="w-5 h-5 shrink-0" />
                        <span>Новый титул: «{session.drop.title}»</span>
                      </div>
                    )}
                    {frameMeta && (
                      <div className="rounded-2xl bg-sky-500/18 border border-sky-400/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-sky-100">
                        <FrameBrandIcon className="w-5 h-5 shrink-0" />
                        <span>Рамка аватара: {frameMeta.name}</span>
                      </div>
                    )}
                    {session.drop.profileThemeName && (
                      <div className="rounded-2xl bg-fuchsia-500/18 border border-fuchsia-400/35 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-fuchsia-100">
                        <Sparkles className="w-5 h-5 text-fuchsia-300 shrink-0" />
                        <span>Тема профиля: «{session.drop.profileThemeName}»</span>
                      </div>
                    )}
                    {session.drop.crownUnlocked && (
                      <div className="rounded-2xl bg-yellow-500/20 border border-yellow-400/45 px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold text-yellow-100">
                        <CrownBrandIcon className="w-5 h-5 shrink-0" />
                        <span>Открыта Корона над аватаркой!</span>
                      </div>
                    )}
                  </div>
                ) : null}

                <div className="flex flex-col sm:flex-row gap-2">
                  {session.remainingInInventory > 0 && onOpenNext && (
                    <button
                      type="button"
                      onClick={() => onOpenNext(session.tier)}
                      className="flex-1 min-h-[48px] px-4 rounded-full bg-white/15 hover:bg-white/22 text-white text-sm font-bold active:scale-[0.98] transition-all tabular-nums"
                    >
                      Разбить ещё (осталось {session.remainingInInventory})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    style={{
                      backgroundColor: theme.accent,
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
