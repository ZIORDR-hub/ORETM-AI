import { useEffect, useRef, useState } from 'react';
import { RotateCw, Sparkles } from 'lucide-react';
import {
  FORTUNE_EXTRA_SPIN_COST,
  FORTUNE_SEGMENTS,
  formatMinuteCountdown,
  formatWheelCountdown,
  getFreeSpinRemainingMs,
  isFreeSpinAvailable,
  type FortuneSegment,
  type FortuneWheelState,
} from '../utils/fortuneWheel';
import { ANTHROPIC_ICON_SRC } from '../utils/winterEventPass';
import {
  AnthropicBrandIcon,
  BRAND_ICON_PATHS,
  FrameBrandIcon,
  OretmikBrandIcon,
  SocialCreditBrandIcon,
  TitleBrandIcon,
  TokenBrandIcon,
  VipBrandIcon,
} from './BrandIcons';

function getWheelSegmentIconHref(kind: FortuneSegment['kind']): string {
  switch (kind) {
    case 'tokens':
      return BRAND_ICON_PATHS.token;
    case 'oretmiki':
      return BRAND_ICON_PATHS.token;
    case 'social_credit':
      return BRAND_ICON_PATHS.socialCredit;
    case 'vip_10m':
      return BRAND_ICON_PATHS.vip;
    case 'frame':
      return BRAND_ICON_PATHS.frame;
    case 'title':
      return BRAND_ICON_PATHS.title;
    case 'anthropic':
      return ANTHROPIC_ICON_SRC;
  }
}

function WheelPrizeBrandIcon({ kind }: { kind: FortuneSegment['kind'] }) {
  switch (kind) {
    case 'tokens':
      return <TokenBrandIcon className="w-5 h-5" />;
    case 'oretmiki':
      return <OretmikBrandIcon className="w-5 h-5" />;
    case 'social_credit':
      return <SocialCreditBrandIcon className="w-5 h-5" />;
    case 'vip_10m':
      return <VipBrandIcon className="w-5 h-5" />;
    case 'frame':
      return <FrameBrandIcon className="w-5 h-5" />;
    case 'title':
      return <TitleBrandIcon className="w-5 h-5" />;
    case 'anthropic':
      return <AnthropicBrandIcon className="w-5 h-5" />;
  }
}

interface FortuneWheelCardProps {
  wheelState: FortuneWheelState;
  tokenBalance: number;
  onCompleteSpin: (segment: FortuneSegment, usedFreeSpin: boolean) => void;
  onSelectActiveTitle: (title: string | null) => void;
  onInsufficientTokens: () => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArc,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

export function FortuneWheelCard({
  wheelState,
  tokenBalance,
  onCompleteSpin,
  onSelectActiveTitle,
  onInsufficientTokens,
}: FortuneWheelCardProps) {
  const [now, setNow] = useState(() => Date.now());
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wonSegment, setWonSegment] = useState<FortuneSegment | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearInterval(id);
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  const freeAvailable = isFreeSpinAvailable(wheelState, now);
  const freeRemainingMs = getFreeSpinRemainingMs(wheelState, now);
  const vipActive = Boolean(wheelState.vipPluginsUntil && wheelState.vipPluginsUntil > now);
  const vipRemainingMs = vipActive && wheelState.vipPluginsUntil ? wheelState.vipPluginsUntil - now : 0;

  const segCount = FORTUNE_SEGMENTS.length;
  const sliceAngle = 360 / segCount;

  const triggerSpin = (useFreeSpin: boolean) => {
    if (isSpinning) return;
    if (useFreeSpin && !freeAvailable) return;
    if (!useFreeSpin && tokenBalance < FORTUNE_EXTRA_SPIN_COST) {
      onInsufficientTokens();
      return;
    }

    const pickedIndex = Math.floor(Math.random() * segCount);
    const chosen = FORTUNE_SEGMENTS[pickedIndex];
    // Pointer is at 12 o'clock (0 deg). Center of slice i is at i * sliceAngle + sliceAngle / 2.
    const centerOfSlice = pickedIndex * sliceAngle + sliceAngle / 2;
    const jitter = (Math.random() - 0.5) * (sliceAngle * 0.45);
    const targetMod = (360 - (centerOfSlice + jitter) + 360) % 360;
    const currentMod = ((rotationDeg % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const extraSpins = 5 * 360;
    const nextRotation = rotationDeg + extraSpins + delta;

    setWonSegment(null);
    setIsSpinning(true);
    setRotationDeg(nextRotation);

    spinTimerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      setWonSegment(chosen);
      onCompleteSpin(chosen, useFreeSpin);
    }, 4100);
  };

  return (
    <section className="m3-airy-card rounded-[28px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-4 shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8] flex items-center gap-1.5">
              <span>Колесо Фортуны ZIORDR</span>
              <AnthropicBrandIcon className="w-4 h-4 shrink-0" />
            </h3>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
              1 бесплатный запуск раз в 3 дня (72 ч) · VIP 10 мин, Антропики, жетоны, рамки и титулы
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold tabular-nums inline-flex items-center gap-1 ${
            freeAvailable
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
              : 'bg-[#F2F4FA] dark:bg-[#232632] text-[#5A5F72] dark:text-[#9FA4B5]'
          }`}
        >
          {freeAvailable ? (
            <>
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Бесплатно готово</span>
            </>
          ) : (
            `Через ${formatWheelCountdown(freeRemainingMs)}`
          )}
        </span>
      </div>

      {/* Wheel + Controls */}
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 items-center">
        <div className="relative w-[228px] h-[228px] mx-auto select-none">
          {/* Top Pointer */}
          <div
            aria-hidden="true"
            className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[11px] border-r-[11px] border-t-[18px] border-l-transparent border-r-transparent border-t-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
          />

          <div
            style={{
              transform: `rotate(${rotationDeg}deg)`,
              transition: isSpinning
                ? 'transform 4s cubic-bezier(0.16, 1, 0.24, 1)'
                : 'none',
            }}
            className="w-full h-full rounded-full shadow-[0_12px_30px_rgba(15,23,42,0.22)] ring-4 ring-white dark:ring-[#2A2E3D]"
          >
            <svg viewBox="0 0 240 240" className="w-full h-full rounded-full">
              {FORTUNE_SEGMENTS.map((seg, i) => {
                const startA = i * sliceAngle;
                const endA = startA + sliceAngle;
                const midA = startA + sliceAngle / 2;
                const textPos = polarToCartesian(120, 120, 80, midA);
                return (
                  <g key={seg.id}>
                    <path
                      d={describeSlice(120, 120, 118, startA, endA)}
                      fill={seg.color}
                      stroke="rgba(255,255,255,0.3)"
                      strokeWidth="1.5"
                    />
                    <g transform={`translate(${textPos.x}, ${textPos.y}) rotate(${midA})`}>
                      {seg.kind === 'oretmiki' ? (
                        <g transform="translate(-11, -22) scale(0.68)">
                          <polygon
                            points="16,2.2 29.2,11.8 24.2,27.5 7.8,27.5 2.8,11.8"
                            fill="#1E3A8A"
                            stroke="#67E8F9"
                            strokeWidth="2"
                          />
                          <polygon
                            points="16,8.2 22.8,13.2 20.2,21.5 11.8,21.5 9.2,13.2"
                            fill="#67E8F9"
                          />
                        </g>
                      ) : (
                        <image
                          href={getWheelSegmentIconHref(seg.kind)}
                          x="-11"
                          y="-22"
                          width="22"
                          height="22"
                          preserveAspectRatio="xMidYMid meet"
                        />
                      )}
                      <text
                        x="0"
                        y="11"
                        textAnchor="middle"
                        fill={seg.textColor}
                        fontSize="9.5"
                        fontWeight="700"
                      >
                        {seg.shortLabel}
                      </text>
                    </g>
                  </g>
                );
              })}
              <circle
                cx="120"
                cy="120"
                r="24"
                fill="#111318"
                stroke="#FFFFFF"
                strokeWidth="3"
              />
              <text
                x="120"
                y="124"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="10"
                fontWeight="800"
              >
                ZIORDR
              </text>
            </svg>
          </div>
        </div>

        <div className="space-y-3.5">
          {wonSegment && (
            <div className="rounded-2xl px-4 py-3 bg-emerald-500/12 border border-emerald-500/30 text-sm font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <WheelPrizeBrandIcon kind={wonSegment.kind} />
              <span>Выигрыш: {wonSegment.label}</span>
            </div>
          )}

          {!wonSegment && wheelState.lastPrizeLabel && (
            <div className="rounded-2xl px-3.5 py-2.5 bg-[#F5F7FC] dark:bg-[#232632] text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
              Прошлый приз: <span className="font-semibold text-[#111318] dark:text-[#F0F2F8]">{wheelState.lastPrizeLabel}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              disabled={!freeAvailable || isSpinning}
              onClick={() => triggerSpin(true)}
              style={
                freeAvailable && !isSpinning
                  ? {
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }
                  : undefined
              }
              className={`flex-1 min-h-[46px] px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.97] m3-transition ${
                freeAvailable && !isSpinning
                  ? 'shadow-sm'
                  : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#8E93A6] cursor-not-allowed'
              }`}
            >
              <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
              <span>
                {isSpinning
                  ? 'Крутим колесо...'
                  : freeAvailable
                  ? 'Крутить бесплатно'
                  : `Бесплатно через ${formatWheelCountdown(freeRemainingMs)}`}
              </span>
            </button>

            <button
              type="button"
              disabled={isSpinning}
              onClick={() => triggerSpin(false)}
              className="min-h-[46px] px-4 rounded-full bg-[#F2F4FA] hover:bg-[#E6ECF8] dark:bg-[#242836] dark:hover:bg-[#2E3345] border border-black/[0.07] dark:border-white/[0.09] text-xs sm:text-sm font-semibold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition disabled:opacity-50"
            >
              <TokenBrandIcon className="w-4 h-4" />
              <span>Доп. спин ({FORTUNE_EXTRA_SPIN_COST} ж.)</span>
            </button>
          </div>

          {vipActive && (
            <div className="rounded-2xl px-3.5 py-2.5 bg-amber-500/12 border border-amber-500/30 flex items-center justify-between gap-2 text-xs font-semibold text-amber-800 dark:text-amber-200 tabular-nums">
              <span className="inline-flex items-center gap-2">
                <VipBrandIcon className="w-5 h-5 shrink-0" />
                <span>VIP-доступ (все плагины и рамки) активен</span>
              </span>
              <span>
                {vipRemainingMs < 3600_000
                  ? formatMinuteCountdown(vipRemainingMs)
                  : formatWheelCountdown(vipRemainingMs)}
              </span>
            </div>
          )}

          {wheelState.unlockedTitles.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] flex items-center gap-1.5">
                <TitleBrandIcon className="w-4 h-4 shrink-0" />
                <span>Редкие титулы профиля (нажмите, чтобы надеть):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {wheelState.unlockedTitles.map((title) => {
                  const selected = wheelState.activeTitle === title;
                  return (
                    <button
                      key={title}
                      type="button"
                      onClick={() => onSelectActiveTitle(selected ? null : title)}
                      style={
                        selected
                          ? {
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                              borderColor: 'var(--m3-accent)',
                            }
                          : undefined
                      }
                      className={`min-h-[36px] px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition ${
                        selected
                          ? 'shadow-2xs'
                          : 'bg-[#F5F7FC] dark:bg-[#232632] border-black/[0.06] dark:border-white/[0.08] text-[#323746] dark:text-[#D5D9E6]'
                      }`}
                    >
                      <TitleBrandIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>«{title}»</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
