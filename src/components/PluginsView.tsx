import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  Music,
  Plus,
  Puzzle,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { BuiltInPluginId, CustomPluginItem } from '../types/chat';
import {
  BUILT_IN_PLUGINS,
  buildCustomPluginExportCode,
} from '../utils/pluginsAndMusic';
import { MaterialFeatureIcon, VipBrandIcon } from './BrandIcons';

const PLUGIN_ICON_CHOICES = [
  'puzzle',
  'rocket',
  'book',
  'style',
  'terminal',
  'brain',
  'zap',
  'music',
  'shield',
  'fire',
] as const;

const LEGACY_EMOJI_TO_ICON_KEY: Record<string, string> = {
  '🧩': 'puzzle',
  '🚀': 'rocket',
  '📚': 'book',
  '🎨': 'style',
  '💻': 'terminal',
  '🧠': 'brain',
  '⚡': 'zap',
  '🎵': 'music',
  '🛡️': 'shield',
  '🔥': 'fire',
};

function resolveCustomPluginIconKey(raw?: string): string {
  if (!raw) return 'puzzle';
  return LEGACY_EMOJI_TO_ICON_KEY[raw] ?? raw;
}

interface PluginsViewProps {
  enabledPlugins: BuiltInPluginId[];
  customPlugins: CustomPluginItem[];
  isVipActive?: boolean;
  onToggleBuiltInPlugin: (id: BuiltInPluginId) => void;
  onAddCustomPlugin: (plugin: Omit<CustomPluginItem, 'id' | 'createdAt' | 'enabled'>) => void;
  onToggleCustomPlugin: (id: string) => void;
  onDeleteCustomPlugin: (id: string) => void;
  onOpenMusicStudio: () => void;
  onBackToChat: () => void;
}

export function PluginsView({
  enabledPlugins,
  customPlugins,
  isVipActive = false,
  onToggleBuiltInPlugin,
  onAddCustomPlugin,
  onToggleCustomPlugin,
  onDeleteCustomPlugin,
  onOpenMusicStudio,
  onBackToChat,
}: PluginsViewProps) {
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [iconDraft, setIconDraft] = useState('puzzle');
  const [descDraft, setDescDraft] = useState('');
  const [promptDraft, setPromptDraft] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [exportPlugin, setExportPlugin] = useState<CustomPluginItem | null>(null);
  const [exportFormat, setExportFormat] = useState<'js' | 'json'>('js');
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCreatePlugin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameDraft.trim();
    const cleanPrompt = promptDraft.trim();
    if (!cleanName || !cleanPrompt) {
      setFormError('Укажите название плагина и инструкцию для ИИ.');
      return;
    }
    onAddCustomPlugin({
      name: cleanName.slice(0, 48),
      icon: iconDraft.trim() || 'puzzle',
      description:
        descDraft.trim().slice(0, 140) || 'Пользовательский модуль ORETM AI',
      prompt: cleanPrompt.slice(0, 1200),
    });
    setNameDraft('');
    setIconDraft('puzzle');
    setDescDraft('');
    setPromptDraft('');
    setFormError(null);
    setIsBuilderOpen(false);
  };

  const exportedCode = exportPlugin
    ? buildCustomPluginExportCode(exportPlugin, exportFormat)
    : '';

  const handleCopyExportCode = async () => {
    if (!exportedCode) return;
    try {
      await navigator.clipboard.writeText(exportedCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadExportCode = () => {
    if (!exportPlugin || !exportedCode) return;
    const ext = exportFormat === 'json' ? 'json' : 'js';
    const safeSlug = exportPlugin.name
      .toLowerCase()
      .replace(/[^a-z0-9а-яё_-]+/gi, '-')
      .replace(/^-+|-+$/g, '') || 'oretm-plugin';
    const blob = new Blob([exportedCode], {
      type: exportFormat === 'json' ? 'application/json' : 'application/javascript',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeSlug}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-full pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 px-3.5 sm:px-6 py-2 m3-glass-bar bg-[#F7F9FD]/92 dark:bg-[#121318]/92 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
        <div className="mx-auto max-w-4xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToChat}
              aria-label="Назад в чат"
              className="w-11 h-11 rounded-full flex items-center justify-center bg-white/80 dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#F0F2F8] hover:bg-white dark:hover:bg-[#262936] active:scale-[0.94] m3-transition shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#111318] dark:text-[#F0F2F8] truncate inline-flex items-center gap-2">
                <Puzzle className="w-5 h-5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                <span>Плагины</span>
              </h1>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                Встроенные модули, Music Studio и конструктор своих расширений
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsBuilderOpen(true)}
            style={{
              backgroundColor: 'var(--m3-accent)',
              color: 'var(--m3-on-accent)',
            }}
            className="min-h-[42px] px-3.5 sm:px-4 rounded-full text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs active:scale-[0.96] m3-transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Создать свой плагин</span>
            <span className="sm:hidden">Создать</span>
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-3.5 sm:px-6 pt-5 space-y-6">
        {/* Built-in Store Modules */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1 gap-2 flex-wrap">
            <h2 className="font-display text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
              Магазин модулей ORETM AI
            </h2>
            <div className="flex items-center gap-2">
              {isVipActive && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[11px] font-bold text-amber-800 dark:text-amber-200 inline-flex items-center gap-1.5">
                  <VipBrandIcon className="w-4 h-4" />
                  <span>VIP-режим активен</span>
                </span>
              )}
              <span className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                Активно: {enabledPlugins.length}/{BUILT_IN_PLUGINS.length}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {BUILT_IN_PLUGINS.map((plugin) => {
              const active = enabledPlugins.includes(plugin.id);
              return (
                <motion.div
                  key={plugin.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                  className={`m3-airy-card rounded-[24px] border p-4 flex flex-col justify-between gap-3.5 m3-transition ${
                    active
                      ? 'bg-white dark:bg-[#1E212D] border-[var(--m3-accent)]/45 shadow-sm'
                      : 'bg-white dark:bg-[#1B1D26] border-black/[0.06] dark:border-white/[0.08]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--m3-accent-container)',
                                color: 'var(--m3-on-accent-container)',
                              }
                            : undefined
                        }
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                          active ? '' : 'bg-[#F2F4FA] dark:bg-[#242733]'
                        }`}
                      >
                        <MaterialFeatureIcon iconKey={plugin.iconKey} className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                            {plugin.title}
                          </h3>
                          <span className="text-[11px] font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                            · {plugin.badge}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#5A5F72] dark:text-[#9FA4B5] mt-1">
                          {plugin.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={active}
                      aria-label={`Переключить ${plugin.title}`}
                      onClick={() => onToggleBuiltInPlugin(plugin.id)}
                      className="relative min-h-[44px] min-w-[48px] flex items-center justify-center shrink-0 rounded-full"
                    >
                      <span
                        dir="ltr"
                        style={active ? { backgroundColor: 'var(--m3-accent)' } : undefined}
                        className={`relative w-12 h-7 rounded-full flex items-center transition-colors duration-200 ${
                          active ? '' : 'bg-[#D3D8E4] dark:bg-[#353947]'
                        }`}
                      >
                        <span
                          style={
                            active ? { backgroundColor: 'var(--m3-on-accent)' } : undefined
                          }
                          className={`block w-5 h-5 rounded-full shadow transition-transform duration-200 ${
                            active ? 'translate-x-6' : 'translate-x-1 bg-white dark:bg-[#121318]'
                          }`}
                        />
                      </span>
                    </button>
                  </div>

                  {plugin.actionView === 'music-studio' && (
                    <button
                      type="button"
                      onClick={onOpenMusicStudio}
                      style={{
                        backgroundColor: 'var(--m3-accent-container)',
                        color: 'var(--m3-on-accent-container)',
                      }}
                      className="w-full min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] m3-transition"
                    >
                      <Music className="w-3.5 h-3.5" />
                      <span>Открыть Студию Музыки</span>
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Custom Plugins Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
              Ваши плагины
            </h2>
            <button
              type="button"
              onClick={() => setIsBuilderOpen(true)}
              style={{ color: 'var(--m3-accent-ink)' }}
              className="text-xs font-semibold hover:underline"
            >
              + Создать свой плагин
            </button>
          </div>

          {customPlugins.length === 0 ? (
            <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-6 text-center space-y-2.5">
              <Puzzle
                className="w-8 h-8 mx-auto opacity-70"
                style={{ color: 'var(--m3-accent-ink)' }}
              />
              <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                У вас пока нет собственных плагинов
              </div>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-md mx-auto">
                Создайте свой модуль со сценарием для ИИ и экспортируйте его код в JS или JSON.
              </p>
              <button
                type="button"
                onClick={() => setIsBuilderOpen(true)}
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="min-h-[42px] px-5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Создать свой плагин</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {customPlugins.map((plugin) => (
                <div
                  key={plugin.id}
                  className={`rounded-[24px] border p-4 space-y-3 m3-transition ${
                    plugin.enabled
                      ? 'bg-white dark:bg-[#1E212D] border-[var(--m3-accent)]/45'
                      : 'bg-white dark:bg-[#1B1D26] border-black/[0.06] dark:border-white/[0.08]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="w-11 h-11 rounded-2xl bg-[#F2F4FA] dark:bg-[#242733] flex items-center justify-center shrink-0" style={{ color: 'var(--m3-accent-ink)' }}>
                        <MaterialFeatureIcon iconKey={resolveCustomPluginIconKey(plugin.icon)} className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                          {plugin.name}
                        </h3>
                        <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                          {plugin.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={plugin.enabled}
                      aria-label={`Переключить ${plugin.name}`}
                      onClick={() => onToggleCustomPlugin(plugin.id)}
                      className="relative min-h-[44px] min-w-[48px] flex items-center justify-center shrink-0 rounded-full"
                    >
                      <span
                        dir="ltr"
                        style={
                          plugin.enabled ? { backgroundColor: 'var(--m3-accent)' } : undefined
                        }
                        className={`relative w-12 h-7 rounded-full flex items-center transition-colors duration-200 ${
                          plugin.enabled ? '' : 'bg-[#D3D8E4] dark:bg-[#353947]'
                        }`}
                      >
                        <span
                          style={
                            plugin.enabled
                              ? { backgroundColor: 'var(--m3-on-accent)' }
                              : undefined
                          }
                          className={`block w-5 h-5 rounded-full shadow transition-transform duration-200 ${
                            plugin.enabled
                              ? 'translate-x-6'
                              : 'translate-x-1 bg-white dark:bg-[#121318]'
                          }`}
                        />
                      </span>
                    </button>
                  </div>

                  <div className="rounded-xl bg-[#F5F7FC] dark:bg-[#232632] px-3 py-2 text-xs text-[#323746] dark:text-[#D5D9E6] line-clamp-2">
                    {plugin.prompt}
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setExportPlugin(plugin);
                        setExportFormat('js');
                        setCopiedCode(false);
                      }}
                      className="min-h-[40px] px-3.5 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center gap-1.5"
                    >
                      <Code2 className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                      <span>Экспорт кода</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteCustomPlugin(plugin.id)}
                      aria-label={`Удалить ${plugin.name}`}
                      className="min-h-[40px] px-3 rounded-full bg-[#FDECEA] hover:bg-[#FADBD8] dark:bg-[#49181C]/75 dark:hover:bg-[#5E1F24] text-xs font-medium text-[#B3261E] dark:text-[#FFDAD6] inline-flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Удалить</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Create Custom Plugin Modal */}
      <AnimatePresence>
        {isBuilderOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsBuilderOpen(false)}
            className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Создать свой плагин"
          >
            <motion.form
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleCreatePlugin}
              className="w-full max-w-md rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                  Создать свой плагин
                </h3>
                <button
                  type="button"
                  onClick={() => setIsBuilderOpen(false)}
                  aria-label="Закрыть"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                  Иконка
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PLUGIN_ICON_CHOICES.map((iconKey) => (
                    <button
                      key={iconKey}
                      type="button"
                      onClick={() => setIconDraft(iconKey)}
                      aria-label={`Выбрать иконку ${iconKey}`}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center border m3-transition ${
                        iconDraft === iconKey
                          ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[var(--m3-accent-ink)]'
                          : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F2F4FA] dark:bg-[#232632] text-[#323746] dark:text-[#D5D9E6]'
                      }`}
                    >
                      <MaterialFeatureIcon iconKey={iconKey} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                  Название плагина
                </label>
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  placeholder="Например: Фитнес-тренер или Генератор SQL"
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] focus:outline-none focus:border-[var(--m3-accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                  Краткое описание
                </label>
                <input
                  type="text"
                  value={descDraft}
                  onChange={(e) => setDescDraft(e.target.value)}
                  placeholder="Что делает этот модуль?"
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] focus:outline-none focus:border-[var(--m3-accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                  Инструкция / Промпт модуля для ИИ
                </label>
                <textarea
                  rows={4}
                  value={promptDraft}
                  onChange={(e) => setPromptDraft(e.target.value)}
                  placeholder="Опишите поведение плагина, формат ответов и правила..."
                  className="w-full p-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] resize-none focus:outline-none focus:border-[var(--m3-accent)]"
                />
              </div>

              {formError && (
                <p className="text-xs text-[#B3261E] dark:text-[#F2B8B5]">{formError}</p>
              )}

              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="w-full min-h-[48px] rounded-full text-sm font-semibold shadow-sm active:scale-[0.98] m3-transition"
              >
                Добавить плагин
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Export Plugin Code Modal */}
      <AnimatePresence>
        {exportPlugin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExportPlugin(null)}
            className="fixed inset-0 z-[85] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Экспорт кода плагина"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8] truncate">
                  Код плагина · {exportPlugin.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setExportPlugin(null)}
                  aria-label="Закрыть"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#F2F4FA] dark:bg-[#232632]">
                {(['js', 'json'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setExportFormat(fmt)}
                    style={
                      exportFormat === fmt
                        ? {
                            backgroundColor: 'var(--m3-accent)',
                            color: 'var(--m3-on-accent)',
                          }
                        : undefined
                    }
                    className="min-h-[36px] rounded-full text-xs font-semibold uppercase"
                  >
                    .{fmt}
                  </button>
                ))}
              </div>

              <pre className="rounded-2xl bg-[#12141B] text-[#E6EDF7] p-3.5 text-[11.5px] font-mono overflow-x-auto max-h-64 chat-scroll">
                {exportedCode}
              </pre>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyExportCode()}
                  className="min-h-[44px] rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] flex items-center justify-center gap-1.5"
                >
                  {copiedCode ? (
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copiedCode ? 'Скопировано' : 'Копировать код'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadExportCode}
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="min-h-[44px] rounded-full text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Скачать .{exportFormat}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
