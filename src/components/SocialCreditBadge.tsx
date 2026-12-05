import { ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import {
  formatSocialCreditScore,
  getSocialCreditTierInfo,
} from '../utils/socialCredit';
import { SocialCreditBrandIcon, TitleBrandIcon } from './BrandIcons';

export function SocialCreditIcon({
  size = 22,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return <SocialCreditBrandIcon size={size} className={className} />;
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
        className={`inline-flex items-center gap-1.5 rounded-full border tabular-nums max-w-full ${
          compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
        } ${
          isPositive
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
            : 'bg-red-500/10 border-red-500/25 text-red-700 dark:text-red-300'
        }`}
      >
        <SocialCreditIcon size={compact ? 17 : 21} />
        <span className="font-mono font-bold tracking-tight whitespace-nowrap">
          {score > 0 ? `+${formatted}` : formatted}
        </span>
      </motion.div>

      {showLegendBadge && tier.isLegend && (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-500/40 text-amber-800 dark:text-amber-200 text-[11px] font-bold">
          <TitleBrandIcon className="w-3.5 h-3.5 shrink-0" />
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
