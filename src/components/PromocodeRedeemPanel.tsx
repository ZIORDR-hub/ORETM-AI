import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Check,
  Flame,
  Gift,
  Palette,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CLAUDE_TRIO_LOGO,
  DEEPSEEK_TRIO_LOGO,
  ONESHOT_NIKO_STICKER_IMAGE,
  ORETM_TRIO_LOGO,
  PROMOCODES_CATALOG,
  type SocialCreditState,
  formatSocialCreditScore,
  getSocialCreditTierInfo,
} from '../utils/socialCredit';
import { SocialCreditIcon } from './SocialCreditBadge';
import { TitleBrandIcon, TokenBrandIcon } from './BrandIcons';

export interface PromocodeRedeemHandlerResult {
  ok: boolean;
  message: string;
  prankPopupMessage?: string;
}

interface PromocodeRedeemPanelProps {
  socialCredit: SocialCreditState;
  tokenBalance: number;
  isKebabThemeActive: boolean;
  onRedeemCode: (code: string) => PromocodeRedeemHandlerResult;
  onToggleKebabTheme?: () => void;
}

export function PromocodeRedeemPanel({
  socialCredit,
  tokenBalance,
  isKebabThemeActive,
  onRedeemCode,
  onToggleKebabTheme,
}: PromocodeRedeemPanelProps) {
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [prankPopupText, setPrankPopupText] = useState<string | null>(null);

  const tier = getSocialCreditTierInfo(socialCredit.score);
  const formattedScore = formatSocialCreditScore(socialCredit.score);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onRedeemCode(codeInput);
    setFeedback({ ok: res.ok, message: res.message });
    if (res.ok) {
      setCodeInput('');
      if (res.prankPopupMessage) {
        setPrankPopupText(res.prankPopupMessage);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Social Credit & Token Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
        className="rounded-[26px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 space-y-3 shadow-[0_6px_22px_rgba(15,23,42,0.04)] dark:shadow-none"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-12 h-12 rounded-2xl bg-emerald-500/12 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <SocialCreditIcon size={28} />
            </span>
            <div className="min-w-0">
              <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                Социальный кредит
              </div>
              <motion.div
                key={socialCredit.score}
                initial={{ scale: 0.9, y: -3 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                className={`font-display text-2xl font-bold tabular-nums ${
                  socialCredit.score >= 0
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-[#B3261E] dark:text-[#F2B8B5]'
                }`}
              >
                {socialCredit.score > 0 ? `+${formattedScore}` : formattedScore}
              </motion.div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {(tier.isLegend || tier.id === 'critical_ban') && (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                  tier.id === 'critical_ban'
                    ? 'bg-red-500/15 border-red-500/40 text-red-800 dark:text-red-200'
                    : 'bg-amber-400/20 border-amber-500/40 text-amber-800 dark:text-amber-200'
                }`}
              >
                <TitleBrandIcon className="w-4 h-4 shrink-0" />
                <span>{tier.label}</span>
              </span>
            )}
            <motion.div
              key={tokenBalance}
              initial={{ scale: 0.9, opacity: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 460, damping: 24 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-xs font-mono font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums"
            >
              <TokenBrandIcon className="w-4 h-4 shrink-0" />
              <span>{tokenBalance} ж.</span>
            </motion.div>
          </div>
        </div>

        <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] leading-relaxed">
          <span className="font-semibold text-[#111318] dark:text-[#F0F2F8]">
            {tier.label}:
          </span>{' '}
          {tier.description}
        </p>
      </motion.div>

      {/* Promocode Activation Form */}
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.03, ease: [0.2, 0, 0, 1] }}
        className="rounded-[26px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 space-y-3.5 shadow-[0_6px_22px_rgba(15,23,42,0.035)] dark:shadow-none"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
            <Tag className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
              Промокоды ORETM AI
            </h3>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
              Каждый промокод действует один раз и сохраняется в вашем профиле
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value);
              if (feedback) setFeedback(null);
            }}
            placeholder="Введите промокод..."
            aria-label="Введите промокод"
            className="flex-1 min-w-0 h-12 px-4 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.08] dark:border-white/[0.1] text-sm font-medium text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)] transition-colors"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.96 }}
            style={{
              backgroundColor: 'var(--m3-accent)',
              color: 'var(--m3-on-accent)',
            }}
            className="min-h-[48px] px-6 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs m3-transition shrink-0"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Активировать</span>
          </motion.button>
        </div>

        <AnimatePresence mode="wait">
          {feedback && (
            <motion.div
              key={feedback.message}
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              role="status"
              className={`rounded-2xl px-3.5 py-2.5 text-xs font-semibold flex items-start gap-2 border ${
                feedback.ok
                  ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                  : 'bg-[#FDECEA] dark:bg-[#49181C]/85 border-[#D93025]/30 text-[#8C1D18] dark:text-[#FFDAD6]'
              }`}
            >
              {feedback.ok ? (
                <Check className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span className="leading-snug">{feedback.message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.form>

      {/* Unlocked Exclusive Rewards */}
      {(socialCredit.unlockedKebabTheme ||
        socialCredit.unlockedOneShotSticker ||
        socialCredit.unlockedFourthLobotryasBadge) && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.05, ease: [0.2, 0, 0, 1] }}
          className="rounded-[26px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 space-y-3"
        >
          <h4 className="font-display text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
            Открытые награды по промокодам
          </h4>

          {socialCredit.unlockedKebabTheme && (
            <div className="rounded-2xl bg-[#FFF6EA] dark:bg-[#2A2016] border border-amber-500/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                  <Palette className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#3D220A] dark:text-[#FFE4C4]">
                    Эксклюзивная тема «Кебаб с Чаем»
                  </div>
                  <div className="text-xs text-[#7C4A1A] dark:text-[#E5BA88]">
                    Тёплый янтарно-чайный градиент и узор восточных специй
                  </div>
                </div>
              </div>

              {onToggleKebabTheme && (
                <button
                  type="button"
                  onClick={onToggleKebabTheme}
                  style={
                    isKebabThemeActive
                      ? {
                          backgroundColor: '#C2591C',
                          color: '#FFFFFF',
                        }
                      : undefined
                  }
                  className={`min-h-[40px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96] transition-all shrink-0 ${
                    isKebabThemeActive
                      ? 'shadow-xs'
                      : 'bg-white dark:bg-[#1B1D26] text-[#111318] dark:text-[#F0F2F8] border border-black/10 dark:border-white/15'
                  }`}
                >
                  {isKebabThemeActive ? (
                    <>
                      <span>Активна</span>
                      <Check className="w-3.5 h-3.5 shrink-0" />
                    </>
                  ) : (
                    <span>Включить тему</span>
                  )}
                </button>
              )}
            </div>
          )}

          {socialCredit.unlockedOneShotSticker && (
            <div className="rounded-2xl bg-[#F5F7FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] p-3.5 flex items-center gap-3">
              <img
                src={ONESHOT_NIKO_STICKER_IMAGE}
                alt="OneShot Niko стикер"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-2xl object-cover border border-black/10 dark:border-white/15 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  Эксклюзивный стикер OneShot
                </div>
                <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                  Отображается рядом с вашим аватаром в разделе «Профиль»
                </div>
              </div>
            </div>
          )}

          {socialCredit.unlockedFourthLobotryasBadge && (
            <div className="rounded-2xl p-[1.5px] bg-gradient-to-r from-amber-400 via-orange-500 to-sky-500">
              <div className="rounded-[15px] bg-[#FFF9F0] dark:bg-[#1A1D2B] p-3.5 flex items-center gap-3">
                <div className="flex -space-x-2 shrink-0">
                  <img
                    src={ORETM_TRIO_LOGO}
                    alt="ORETM"
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-xl object-cover ring-2 ring-white dark:ring-[#1A1D2B]"
                  />
                  <img
                    src={DEEPSEEK_TRIO_LOGO}
                    alt="DeepSeek"
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-xl object-cover ring-2 ring-white dark:ring-[#1A1D2B]"
                  />
                  <img
                    src={CLAUDE_TRIO_LOGO}
                    alt="Claude"
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-xl object-cover ring-2 ring-white dark:ring-[#1A1D2B]"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1.5">
                    <span>Бейдж «Четвёртый Лоботряс»</span>
                    <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                  </div>
                  <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                    Закреплён в вашем Профиле как почётный участник союза Трёх Лоботрясов
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Activated Promocodes History */}
      {socialCredit.redeemedCodes.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.06, ease: [0.2, 0, 0, 1] }}
          className="rounded-[26px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 space-y-2.5"
        >
          <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
            Активированные промокоды ({socialCredit.redeemedCodes.length})
          </div>
          <div className="space-y-1.5">
            {socialCredit.redeemedCodes.map((norm) => {
              const info = PROMOCODES_CATALOG.find(
                (p) => p.normalizedCode === norm
              );
              return (
                <div
                  key={norm}
                  className="rounded-xl bg-[#F5F7FC] dark:bg-[#232632] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-mono font-semibold text-[#111318] dark:text-[#F0F2F8]">
                    {info?.displayCode ?? norm}
                  </span>
                  <span className="text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                    {info?.description ?? 'Активирован'}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Secret Prank Popup Modal (Goryachiy_supchik) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {prankPopupText && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setPrankPopupText(null)}
                className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-md flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-label="Секретный пранк промокод"
              >
                <motion.div
                  initial={{ scale: 0.84, y: 20, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.92, y: 12, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-md rounded-[30px] bg-white dark:bg-[#1B1D26] border border-amber-500/35 p-6 text-center space-y-4 shadow-[0_24px_60px_rgba(15,23,42,0.35)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
                >
                  <button
                    type="button"
                    onClick={() => setPrankPopupText(null)}
                    aria-label="Закрыть"
                    className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/[0.06] hover:bg-black/[0.12] dark:bg-white/[0.08] dark:hover:bg-white/[0.15] flex items-center justify-center text-[#323746] dark:text-[#E6E1E5] active:scale-[0.94] transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="w-16 h-16 rounded-3xl mx-auto bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 select-none">
                    <Gift className="w-8 h-8" />
                  </div>

                  <p className="font-display text-lg sm:text-xl font-bold leading-snug text-[#111318] dark:text-[#F0F2F8] px-1">
                    {prankPopupText}
                  </p>

                  <div className="pt-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setPrankPopupText(null)}
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="w-full min-h-[48px] rounded-full text-sm font-semibold shadow-sm m3-transition"
                    >
                      Отлично, забираю бонус!
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
