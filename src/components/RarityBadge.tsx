import { Crown } from 'lucide-react';
import {
  COSMETIC_RARITY_META,
  type CosmeticRarityId,
} from '../utils/cosmeticRarity';

export function RarityBadge({
  rarity,
  compact = false,
  className = '',
}: {
  rarity: CosmeticRarityId;
  compact?: boolean;
  className?: string;
}) {
  const meta = COSMETIC_RARITY_META[rarity] ?? COSMETIC_RARITY_META.common;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-bold uppercase tracking-wider shrink-0 select-none ${
        compact
          ? 'px-1.5 py-[2px] text-[9px] leading-tight'
          : 'px-2 py-[3px] text-[10px] leading-tight'
      } ${meta.badgeClass} ${className}`}
    >
      {rarity === 'exclusive' && (
        <Crown className={compact ? 'w-2.5 h-2.5 shrink-0' : 'w-3 h-3 shrink-0'} />
      )}
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}
