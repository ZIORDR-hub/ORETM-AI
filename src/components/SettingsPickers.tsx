import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MaterialFeatureIcon } from './BrandIcons';

export interface SettingsAccordionCardProps {
  title: string;
  summary: string;
  icon: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
  badge?: string;
}

export function SettingsAccordionCard({
  title,
  summary,
  icon,
  isOpen,
  onToggle,
  children,
  badge,
}: SettingsAccordionCardProps) {
  return (
    <section className="m3-shell-card m3-glass-surface m3-pretty-card rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.07] shadow-[0_4px_18px_rgba(15,23,42,0.035)] dark:shadow-none overflow-hidden m3-transition">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full min-h-[62px] px-4 py-3 flex items-center justify-between gap-3 text-start hover:bg-[#F6F8FD] dark:hover:bg-[#222531] active:bg-[#EDF1FA] dark:active:bg-[#282C3A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--m3-accent)]"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
            {icon}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[14.5px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                {title}
              </span>
              {badge && (
                <span
                  style={{
                    backgroundColor: 'var(--m3-accent-soft)',
                    color: 'var(--m3-accent-ink)',
                  }}
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
                >
                  {badge}
                </span>
              )}
            </div>
            <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate mt-0.5">
              {summary}
            </div>
          </div>
        </div>
        <span
          className={`w-8 h-8 rounded-full flex items-center justify-center text-[#6B7185] dark:text-[#9FA4B5] bg-[#F2F4FA] dark:bg-[#252836] shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-black/[0.05] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
          {children}
        </div>
      )}
    </section>
  );
}

export interface SettingsSelectRowProps {
  label: string;
  valueText: string;
  description?: string;
  onClick: () => void;
  leading?: ReactNode;
  swatchHex?: string;
  valueFontFamily?: string;
  disabled?: boolean;
}

export function SettingsSelectRow({
  label,
  valueText,
  description,
  onClick,
  leading,
  swatchHex,
  valueFontFamily,
  disabled = false,
}: SettingsSelectRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full min-w-0 min-h-[56px] px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3 gap-y-2 text-start overflow-hidden hover:bg-[#F7F9FD] dark:hover:bg-[#222532] active:bg-[#EDF1FA] dark:active:bg-[#292D3C] transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--m3-accent)]"
    >
      <div className="flex items-center gap-3 min-w-0 flex-[1_1_165px]">
        {leading && <span className="shrink-0">{leading}</span>}
        <div className="min-w-0 flex-1">
          <div className="text-[13.5px] font-medium text-[#111318] dark:text-[#F0F2F8] truncate">
            {label}
          </div>
          {description && (
            <div className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5] line-clamp-2 mt-0.5 leading-snug">
              {description}
            </div>
          )}
        </div>
      </div>

      <span className="inline-flex items-center gap-1.5 max-w-full sm:max-w-[46%] min-w-0 min-h-[34px] px-3 py-1 rounded-full bg-[#F1F4FA] dark:bg-[#252836] border border-black/[0.05] dark:border-white/[0.08] text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] shrink-0 overflow-hidden">
        {swatchHex && (
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/15 dark:border-white/20"
            style={{ backgroundColor: swatchHex }}
          />
        )}
        <span
          style={valueFontFamily ? { fontFamily: valueFontFamily } : undefined}
          className="truncate min-w-0"
        >
          {valueText}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-[#5A5F72] dark:text-[#9FA4B5] shrink-0" />
      </span>
    </button>
  );
}

export interface PickerOptionItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  swatchHex?: string;
  gradient?: string;
  iconKey?: string;
  fontFamily?: string;
  bodyFontFamily?: string;
  searchKeywords?: string;
  leading?: ReactNode;
  trailingAction?: ReactNode;
  disabled?: boolean;
}

interface SettingsPickerModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  options: PickerOptionItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  isRtl?: boolean;
  headerPreview?: ReactNode;
}

export function SettingsPickerModal({
  isOpen,
  title,
  subtitle,
  options,
  selectedId,
  onSelect,
  onClose,
  searchable,
  searchPlaceholder = 'Поиск...',
  emptyText = 'Ничего не найдено',
  isRtl = false,
  headerPreview,
}: SettingsPickerModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQuery('');
    }
  }, [isOpen, title]);

  const showSearch = searchable ?? options.length > 7;

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.title.toLowerCase().includes(q) ||
        (opt.subtitle && opt.subtitle.toLowerCase().includes(q)) ||
        (opt.badge && opt.badge.toLowerCase().includes(q)) ||
        (opt.searchKeywords && opt.searchKeywords.toLowerCase().includes(q)) ||
        opt.id.toLowerCase().includes(q)
    );
  }, [options, query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[72] bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md max-h-[82vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] shadow-[0_24px_60px_rgba(15,23,42,0.28)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.65)] overflow-hidden pb-[env(safe-area-inset-bottom)]"
          >
            {/* Header */}
            <div className="shrink-0 px-5 pt-4 pb-3 border-b border-black/[0.06] dark:border-white/[0.07] space-y-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5 leading-snug">
                      {subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Закрыть"
                  className="w-9 h-9 rounded-full bg-[#EEF2FA] dark:bg-[#252836] flex items-center justify-center text-[#5A5F72] dark:text-[#9FA4B5] hover:bg-[#E2E8F5] dark:hover:bg-[#2E3344] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {headerPreview}

              {showSearch && (
                <div className="relative flex items-center">
                  <Search
                    className={`w-4 h-4 text-[#6B7185] dark:text-[#8E93A6] absolute pointer-events-none ${
                      isRtl ? 'right-3.5' : 'left-3.5'
                    }`}
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    aria-label={searchPlaceholder}
                    autoFocus
                    className={`w-full h-10 rounded-2xl bg-[#EEF2FA] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#6B7185] dark:placeholder:text-[#8E93A6] focus:outline-none focus:border-[var(--m3-accent)] ${
                      isRtl ? 'pr-10 pl-8' : 'pl-10 pr-8'
                    }`}
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Очистить"
                      className={`absolute w-7 h-7 rounded-full flex items-center justify-center text-[#6B7185] hover:bg-black/5 dark:hover:bg-white/10 ${
                        isRtl ? 'left-1.5' : 'right-1.5'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Scrollable Options */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5 chat-scroll">
              {filteredOptions.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                  {emptyText}
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const active = opt.id === selectedId;
                  return (
                    <div
                      key={opt.id}
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                              borderColor: 'var(--m3-accent)',
                            }
                          : undefined
                      }
                      className={`w-full min-h-[52px] rounded-2xl border flex items-center gap-2 transition-colors ${
                        opt.disabled
                          ? 'bg-black/[0.025] dark:bg-white/[0.03] border-black/[0.05] dark:border-white/[0.06] text-[#6B7185] dark:text-[#8E93A6] opacity-70'
                          : active
                          ? 'shadow-2xs'
                          : 'bg-white dark:bg-[#232632] border-black/[0.05] dark:border-white/[0.07] text-[#111318] dark:text-[#F0F2F8] hover:bg-[#F2F5FC] dark:hover:bg-[#2A2E3D]'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={opt.disabled}
                        onClick={() => {
                          if (opt.disabled) return;
                          onSelect(opt.id);
                          onClose();
                        }}
                        className="flex-1 min-w-0 px-3.5 py-2.5 flex items-center justify-between gap-3 text-start focus-visible:outline-none disabled:cursor-not-allowed"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {opt.leading ? (
                            <span className="shrink-0">{opt.leading}</span>
                          ) : opt.gradient ? (
                            <span
                              style={{ background: opt.gradient }}
                              className="w-9 h-9 rounded-[12px] flex items-center justify-center text-white shrink-0 border border-black/10 select-none"
                            >
                              <MaterialFeatureIcon iconKey={opt.iconKey} className="w-4 h-4" />
                            </span>
                          ) : opt.swatchHex ? (
                            <span
                              className="w-8 h-8 rounded-full border border-black/15 dark:border-white/20 shrink-0 shadow-2xs"
                              style={{ backgroundColor: opt.swatchHex }}
                            />
                          ) : null}

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                style={
                                  opt.fontFamily
                                    ? { fontFamily: opt.fontFamily }
                                    : undefined
                                }
                                className="text-[13.5px] font-semibold truncate"
                              >
                                {opt.title}
                              </span>
                              {opt.badge && (
                                <span
                                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                                    active
                                      ? 'bg-black/10 dark:bg-white/15'
                                      : 'bg-black/[0.06] dark:bg-white/[0.09] text-[#5A5F72] dark:text-[#B5B9C8]'
                                  }`}
                                >
                                  {opt.badge}
                                </span>
                              )}
                            </div>
                            {opt.subtitle && (
                              <div
                                style={
                                  opt.bodyFontFamily
                                    ? { fontFamily: opt.bodyFontFamily }
                                    : undefined
                                }
                                className={`text-[11.5px] leading-snug mt-0.5 line-clamp-2 ${
                                  active
                                    ? 'opacity-85'
                                    : 'text-[#5A5F72] dark:text-[#9FA4B5]'
                                }`}
                              >
                                {opt.subtitle}
                              </div>
                            )}
                          </div>
                        </div>

                        {active && (
                          <span
                            style={{
                              backgroundColor: 'var(--m3-accent)',
                              color: 'var(--m3-on-accent)',
                            }}
                            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                          >
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          </span>
                        )}
                      </button>

                      {opt.trailingAction && (
                        <div className="pe-2.5 shrink-0">{opt.trailingAction}</div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
