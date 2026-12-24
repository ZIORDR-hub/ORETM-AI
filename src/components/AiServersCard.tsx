import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Cloud,
  Cpu,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  RotateCw,
  Server,
  WifiOff,
  Zap,
} from 'lucide-react';
import type { ApiProvider, AppSettings, ModelTier } from '../types/chat';
import {
  AI_SERVERS_META,
  GEMINI_25_MODELS,
  normalizeGeminiModel,
  pingAiServer,
  type AiServerPingResult,
  type SelectableAiServerId,
} from '../utils/aiServerRouter';

interface AiServersCardProps {
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  compact?: boolean;
  onOpenFullModelSettings?: () => void;
}

const DEFAULT_PING_MAP: Record<SelectableAiServerId, AiServerPingResult> = {
  pollinations: { status: 'idle', latencyMs: null, label: 'Проверка…' },
  gemini: { status: 'idle', latencyMs: null, label: 'Проверка…' },
  offline: { status: 'local', latencyMs: 0, label: 'Локально' },
};

function getStatusDotClass(status: AiServerPingResult['status']): string {
  switch (status) {
    case 'online':
      return 'bg-emerald-500';
    case 'slow':
      return 'bg-amber-400';
    case 'offline':
      return 'bg-rose-500';
    case 'needs-key':
      return 'bg-sky-400';
    case 'local':
      return 'bg-slate-400 dark:bg-slate-500';
    case 'checking':
      return 'bg-amber-400 animate-pulse';
    default:
      return 'bg-slate-300 dark:bg-slate-600';
  }
}

function getStatusTextClass(status: AiServerPingResult['status']): string {
  switch (status) {
    case 'online':
      return 'text-emerald-700 dark:text-emerald-300';
    case 'slow':
      return 'text-amber-700 dark:text-amber-300';
    case 'offline':
      return 'text-rose-700 dark:text-rose-300';
    case 'needs-key':
      return 'text-sky-700 dark:text-sky-300';
    default:
      return 'text-[#666C7E] dark:text-[#989FB0]';
  }
}

export function AiServersCard({
  settings,
  onUpdateSettings,
  compact = false,
  onOpenFullModelSettings,
}: AiServersCardProps) {
  const [pings, setPings] = useState<Record<SelectableAiServerId, AiServerPingResult>>(DEFAULT_PING_MAP);
  const [isCheckingAll, setIsCheckingAll] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const hasUserGeminiKey = Boolean(
    settings.customApiKey.trim() && !settings.customApiKey.trim().startsWith('sk-or-')
  );
  const activeGeminiModel = normalizeGeminiModel(settings.model);

  const activeServerId: SelectableAiServerId =
    settings.provider === 'offline'
      ? 'offline'
      : settings.provider === 'gemini'
      ? 'gemini'
      : 'pollinations';

  const runPingCheck = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsCheckingAll(true);
    setPings((prev) => ({
      pollinations: { status: 'checking', latencyMs: prev.pollinations.latencyMs, label: 'Пинг…' },
      gemini: hasUserGeminiKey
        ? { status: 'checking', latencyMs: prev.gemini.latencyMs, label: 'Пинг…' }
        : { status: 'needs-key', latencyMs: null, label: 'Нужен ключ' },
      offline: { status: 'local', latencyMs: 0, label: 'Локально' },
    }));

    const [pollinationsRes, geminiRes] = await Promise.all([
      pingAiServer('pollinations', undefined, controller.signal),
      pingAiServer('gemini', settings.customApiKey, controller.signal),
    ]);

    if (controller.signal.aborted) return;

    setPings({
      pollinations: pollinationsRes,
      gemini: geminiRes,
      offline: { status: 'local', latencyMs: 0, label: 'Локально' },
    });
    setIsCheckingAll(false);
  }, [hasUserGeminiKey, settings.customApiKey]);

  useEffect(() => {
    void runPingCheck();
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [runPingCheck]);

  const activePing = pings[activeServerId];
  const headerBadgeText =
    activePing.status === 'online'
      ? `Онлайн · ${activePing.label}`
      : activePing.status === 'slow'
      ? `Медленно · ${activePing.label}`
      : activePing.status === 'offline'
      ? 'Резерв готов'
      : activePing.status === 'needs-key'
      ? 'Нужен ключ'
      : activePing.status === 'local'
      ? 'Офлайн'
      : 'Проверка…';

  const handleSelectServer = (id: SelectableAiServerId) => {
    if (id === 'gemini') {
      onUpdateSettings({
        provider: 'gemini' as ApiProvider,
        model: activeGeminiModel as ModelTier,
      });
      return;
    }
    onUpdateSettings({ provider: id as ApiProvider });
  };

  return (
    <section
      aria-label="Серверы ИИ"
      className="rounded-[22px] bg-white dark:bg-[#161822] border border-black/[0.06] dark:border-white/[0.07] overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between gap-2.5 border-b border-black/[0.05] dark:border-white/[0.06]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-[10px] bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <Server className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-[14.5px] font-semibold text-[#111318] dark:text-[#F4F5F8] truncate">
              Серверы ИИ
            </div>
            <div className="flex items-center gap-1.5 text-[11.5px] font-medium">
              <span className={`w-2 h-2 rounded-full shrink-0 ${getStatusDotClass(activePing.status)}`} />
              <span className={`truncate ${getStatusTextClass(activePing.status)}`}>
                {headerBadgeText}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void runPingCheck()}
            disabled={isCheckingAll}
            aria-label="Проверить пинг серверов"
            className="h-8 px-2.5 rounded-full bg-[#F1F4FA] dark:bg-[#222633] text-[#3B4254] dark:text-[#CBD1E0] text-[11.5px] font-semibold flex items-center gap-1.5 active:scale-95 transition-transform disabled:opacity-60"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isCheckingAll ? 'animate-spin' : ''}`} />
            <span className="hidden min-[380px]:inline">Пинг</span>
          </button>
          {compact && onOpenFullModelSettings && (
            <button
              type="button"
              onClick={onOpenFullModelSettings}
              className="h-8 px-2.5 rounded-full text-[11.5px] font-semibold active:scale-95 transition-transform"
              style={{
                backgroundColor: 'var(--m3-accent-container)',
                color: 'var(--m3-on-accent-container)',
              }}
            >
              API
            </button>
          )}
        </div>
      </div>

      {/* Server Radio List */}
      <div className="divide-y divide-black/[0.045] dark:divide-white/[0.055]">
        {AI_SERVERS_META.map((server) => {
          const isActive = settings.provider === server.id;
          const p = pings[server.id];
          const IconComponent =
            server.id === 'pollinations'
              ? Cloud
              : server.id === 'gemini'
              ? Zap
              : WifiOff;

          return (
            <button
              key={server.id}
              type="button"
              onClick={() => handleSelectServer(server.id)}
              className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-start transition-colors ${
                isActive
                  ? 'bg-[#F4F7FE] dark:bg-[#1E2333]'
                  : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className={`mt-0.5 w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'text-white'
                      : 'bg-[#EEF1F7] dark:bg-[#232735] text-[#5E6578] dark:text-[#98A0B3]'
                  }`}
                  style={isActive ? { backgroundColor: 'var(--m3-accent)' } : undefined}
                >
                  <IconComponent className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[13.5px] font-semibold text-[#111318] dark:text-[#F4F5F8] leading-tight">
                      {server.title}
                    </span>
                  </div>
                  <div className="text-[11.5px] text-[#666C7E] dark:text-[#8E95A8] leading-snug mt-0.5">
                    {server.subtitle}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 text-[11px] font-medium tabular-nums">
                  <span className={`w-2 h-2 rounded-full ${getStatusDotClass(p.status)}`} />
                  <span className={`hidden min-[400px]:inline ${getStatusTextClass(p.status)}`}>
                    {p.label}
                  </span>
                </div>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                    isActive
                      ? 'border-transparent text-white'
                      : 'border-black/[0.14] dark:border-white/[0.2]'
                  }`}
                  style={isActive ? { backgroundColor: 'var(--m3-accent)' } : undefined}
                >
                  {isActive && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Inline Gemini 2.5 Free Key Setup (shown on full screen OR when Gemini selected) */}
      {(!compact || activeServerId === 'gemini') && (
        <div className="p-4 bg-[#F7F9FC] dark:bg-[#12151E] border-t border-black/[0.05] dark:border-white/[0.06] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Cpu className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent)' }} />
              <span className="text-[12.5px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                Свой бесплатный ключ Gemini 2.5
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              className="text-[11.5px] font-semibold shrink-0 hover:underline"
              style={{ color: 'var(--m3-accent)' }}
            >
              {showGuide ? 'Скрыть гид' : 'Где взять за 10 сек?'}
            </button>
          </div>

          {showGuide && (
            <div className="rounded-2xl bg-white dark:bg-[#1A1E2B] border border-black/[0.06] dark:border-white/[0.07] p-3 space-y-1.5 text-[12px] text-[#3B4254] dark:text-[#C5CBE0]">
              <div className="flex items-start gap-2">
                <span className="font-bold shrink-0" style={{ color: 'var(--m3-accent)' }}>
                  1.
                </span>
                <span>
                  Откройте{' '}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold underline"
                    style={{ color: 'var(--m3-accent)' }}
                  >
                    aistudio.google.com/apikey
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold shrink-0" style={{ color: 'var(--m3-accent)' }}>
                  2.
                </span>
                <span>Нажмите «Create API Key» (бесплатный тариф Google).</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold shrink-0" style={{ color: 'var(--m3-accent)' }}>
                  3.
                </span>
                <span>Вставьте ключ ниже — он сохранится локально на устройстве.</span>
              </div>
            </div>
          )}

          {/* Model 2.5 chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {GEMINI_25_MODELS.map((m) => {
              const selected = activeGeminiModel === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      model: m.id,
                      ...(hasUserGeminiKey ? { provider: 'gemini' } : {}),
                    })
                  }
                  style={
                    selected
                      ? {
                          backgroundColor: 'var(--m3-accent)',
                          color: 'var(--m3-on-accent)',
                        }
                      : undefined
                  }
                  className={`h-8 px-3 rounded-full text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    selected
                      ? 'shadow-xs'
                      : 'bg-white dark:bg-[#1D2130] text-[#4E5568] dark:text-[#A4ACC2] border border-black/[0.06] dark:border-white/[0.08]'
                  }`}
                >
                  {m.shortLabel}
                </button>
              );
            })}
          </div>

          {/* API Key Input */}
          <div className="relative flex items-center">
            <KeyRound className="w-3.5 h-3.5 text-[#7A8194] absolute start-3.5 pointer-events-none" />
            <input
              type={showKey && !settings.maskKeysInUi ? 'text' : 'password'}
              value={settings.customApiKey}
              onChange={(e) => {
                const val = e.target.value;
                const trimmed = val.trim();
                onUpdateSettings({
                  customApiKey: val,
                  provider:
                    trimmed && !trimmed.startsWith('sk-or-')
                      ? 'gemini'
                      : !trimmed && settings.provider === 'gemini'
                      ? 'pollinations'
                      : settings.provider,
                });
              }}
              placeholder="AIzaSy... (сохраняется в localStorage)"
              aria-label="Бесплатный API-ключ Gemini"
              className="w-full h-11 ps-9 pe-11 rounded-2xl bg-white dark:bg-[#1B1F2C] border border-black/[0.08] dark:border-white/[0.09] font-mono text-xs text-[#111318] dark:text-[#F4F5F8] placeholder:text-[#868D9F] focus:outline-none focus:ring-2 focus:ring-[var(--m3-accent)]/40"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              aria-label={showKey ? 'Скрыть ключ' : 'Показать ключ'}
              className="absolute end-1.5 w-8 h-8 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#A5ABC0]"
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-[#6A7185] dark:text-[#8E96AB]">
            <span className="truncate">
              Авто-резерв: при сбое или 404 → Cloud Free → Offline Core
            </span>
            {settings.customApiKey && (
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    customApiKey: '',
                    provider: settings.provider === 'gemini' ? 'pollinations' : settings.provider,
                  })
                }
                className="font-semibold shrink-0 hover:underline"
                style={{ color: 'var(--m3-accent)' }}
              >
                Сбросить
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
