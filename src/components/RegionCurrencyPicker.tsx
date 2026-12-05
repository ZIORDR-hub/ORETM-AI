import { useEffect, useMemo, useState } from 'react';
import { Check, Globe, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  REGION_CURRENCIES,
  getRegionCurrencyMeta,
} from '../utils/tokenEconomy';

interface RegionCurrencyListProps {
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
  maxHeightClass?: string;
}

export function RegionCurrencyList({
  selectedRegionId,
  onSelectRegion,
  maxHeightClass = 'max-h-[340px]',
}: RegionCurrencyListProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return REGION_CURRENCIES;
    return REGION_CURRENCIES.filter(
      (item) =>
        item.countryRu.toLowerCase().includes(q) ||
        item.currencyCode.toLowerCase().includes(q) ||
        item.symbol.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-3">
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-[#6B7185] dark:text-[#8E93A6] absolute left-3.5 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск страны или валюты (EUR, USD, TRY, KZT...)"
          aria-label="Поиск страны или валюты"
          className="w-full h-11 pl-10 pr-9 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#7B8194] focus:outline-none focus:border-[var(--m3-accent)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Очистить поиск"
            className="absolute right-2 w-7 h-7 rounded-full flex items-center justify-center text-[#6B7185] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className={`${maxHeightClass} overflow-y-auto pr-1 space-y-1 chat-scroll`}>
        {filtered.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#6B7185] dark:text-[#8E93A6]">
            Регион или валюта не найдены
          </p>
        ) : (
          filtered.map((region) => {
            const active = region.id === selectedRegionId;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() => onSelectRegion(region.id)}
                aria-pressed={active}
                style={
                  active
                    ? {
                        backgroundColor: 'var(--m3-accent-container)',
                        color: 'var(--m3-on-accent-container)',
                      }
                    : undefined
                }
                className={`w-full min-h-[46px] px-3.5 py-2 rounded-2xl flex items-center justify-between gap-2.5 text-start m3-transition ${
                  active
                    ? 'font-semibold'
                    : 'hover:bg-[#F3F6FC] dark:hover:bg-[#232632] text-[#1A1C22] dark:text-[#E6E1E5]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-8 h-6 rounded-lg bg-[#EAEFF9] dark:bg-[#2A2E3D] text-[10.5px] font-mono font-bold text-[#1A1C22] dark:text-[#E6E1E5] flex items-center justify-center shrink-0 uppercase"
                    aria-hidden="true"
                  >
                    {region.id.split('-')[0]}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] leading-tight truncate">
                      {region.countryRu}
                    </div>
                    <div className="text-[11px] opacity-75 font-mono">
                      {region.currencyCode} · {region.symbol}
                    </div>
                  </div>
                </div>
                {active && (
                  <Check
                    className="w-4 h-4 shrink-0"
                    style={{ color: 'var(--m3-accent-ink)' }}
                  />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

interface RegionCurrencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
}

export function RegionCurrencyModal({
  isOpen,
  onClose,
  selectedRegionId,
  onSelectRegion,
}: RegionCurrencyModalProps) {
  const activeRegion = getRegionCurrencyMeta(selectedRegionId);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="region-picker-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 dark:bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            className="relative z-10 w-full sm:max-w-md rounded-t-[26px] sm:rounded-[26px] bg-white dark:bg-[#1B1D26] border-t sm:border border-black/[0.08] dark:border-white/[0.09] px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl space-y-4"
          >
            <div className="sm:hidden w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto" />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="region-picker-title"
                    className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8] truncate"
                  >
                    Регион и валюта цен
                  </h2>
                  <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                    Сейчас: {activeRegion.countryRu} ({activeRegion.currencyCode})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть выбор региона"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#B5B8C5] hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <RegionCurrencyList
              selectedRegionId={selectedRegionId}
              onSelectRegion={(id) => {
                onSelectRegion(id);
                onClose();
              }}
              maxHeightClass="max-h-[55vh]"
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
