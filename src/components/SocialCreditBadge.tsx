import { Award, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import {
  formatSocialCreditScore,
  getSocialCreditTierInfo,
} from '../utils/socialCredit';

export function SocialCreditIcon({
  size = 22,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient
          id="scArrowGrad"
          x1="16"
          y1="2"
          x2="16"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
      </defs>
      {/* Green upward arrow silhouette */}
      <path
        d="M16 2.5L28.5 14.8H22.2V28.2C22.2 29.08 21.48 29.8 20.6 29.8H11.4C10.52 29.8 9.8 29.08 9.8 28.2V14.8H3.5L16 2.5Z"
        fill="url(#scArrowGrad)"
        stroke="#166534"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Chinese character 信 (trust/credit) centered inside arrow */}
      <text
        x="16"
        y="22.8"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="11.2"
        fontWeight="800"
        fontFamily="'Noto Sans SC', 'PingFang SC', system-ui, sans-serif"
      >
        信
      </text>
    </svg>
  );
}

interface SocialCreditCounterBadgeProps {
  score: number;
  compact?: boolean;
  showLegendBadge?: boolean;
}

export function SocialCreditCounterBadge({
  score,
  compact = false,
  showLegendBadge = true,
}: SocialCreditCounterBadgeProps) {
  const tier = getSocialCreditTierInfo(score);
  const formatted = formatSocialCreditScore(score);
  const isPositive = score >= 0;

  return (
    <div className="inline-flex items-center gap-1.5 flex-wrap">
      <motion.div
        key={score}
        initial={{ scale: 0.92, opacity: 0.8 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 460, damping: 24 }}
        className={`inline-flex items-center gap-1.5 rounded-full border tabular-nums ${
          compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
        } ${
          isPositive
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
            : 'bg-red-500/10 border-red-500/25 text-red-700 dark:text-red-300'
        }`}
      >
        <SocialCreditIcon size={compact ? 16 : 20} />
        <span className="font-mono font-bold tracking-tight">
          {score > 0 ? `+${formatted}` : formatted}
        </span>
      </motion.div>

      {showLegendBadge && tier.isLegend && (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-500/40 text-amber-800 dark:text-amber-200 text-[11px] font-bold">
          <Award className="w-3.5 h-3.5 shrink-0" />
          <span>{tier.label}</span>
        </span>
      )}

      {showLegendBadge && tier.id === 'critical_ban' && (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-500/20 border border-red-500/45 text-red-800 dark:text-red-200 text-[11px] font-bold">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>{tier.label}</span>
        </span>
      )}
    </div>
  );
}
