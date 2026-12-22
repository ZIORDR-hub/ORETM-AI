import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  AudioLines,
  Brain,
  Clapperboard,
  Code2,
  FileText,
  Film,
  Gamepad2,
  Image as ImageIcon,
  Languages,
  ListChecks,
  Lock,
  MapPin,
  Mic,
  MicOff,
  Music,
  Palette,
  PenTool,
  Plus,
  Puzzle,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Square,
  StickyNote,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  PHOTO_DAILY_LIMIT,
  VIDEO_DAILY_LIMIT,
  type DailyQuota,
  type FreeImageModelId,
  type ImageStylePresetId,
  type InputMode,
  type MainView,
  type MediaAttachment,
  type ResponseLanguage,
  type VideoModelId,
} from '../types/chat';
import { formatTemplate, getLanguageMeta, useI18n } from '../i18n';
import { getFeatureI18n } from '../i18n/featureTranslations';
import {
  FREE_IMAGE_MODELS,
  PREMIUM_IMAGE_MODELS,
  VIDEO_MODELS,
  formatBanCountdown,
} from '../utils/generationModeration';
import { getImageStylePresetMeta } from '../utils/imageStyles';
import { ORETMIK_COSTS } from '../utils/tokenEconomy';
import { LensIcon } from './LensIcon';
import { OfflineIndicator } from './PWAInstallBanner';
import { OretmikBrandIcon, VipBrandIcon } from './BrandIcons';
import { playAppSound } from '../utils/soundEngine';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  mode: InputMode;
  onSelectMode: (mode: InputMode) => void;
  onOpenTool: (view: MainView) => void;
  dailyQuota: DailyQuota;
  onOpenQuotaExhausted: (kind: 'photo' | 'video') => void;
  onOpenPremium: () => void;
  imageModel: FreeImageModelId;
  onSelectImageModel: (model: FreeImageModelId) => void;
  imageStylePreset?: ImageStylePresetId;
  onOpenImageStyles?: () => void;
  videoModel: VideoModelId;
  onSelectVideoModel: (model: VideoModelId) => void;
  banRemainingMs: number;
  banViolationCount: number;
  chatBannedRemainingMs?: number;
  attachments: MediaAttachment[];
  onAddAttachments: (files: MediaAttachment[]) => void;
  onRemoveAttachment: (id: string) => void;
  onSend: () => void;
  onStop: () => void;
  onOpenVoiceLive?: () => void;
  onOpenAiCamera?: () => void;
  desktopMode?: boolean;
  focusInputSignal?: number;
  isLoading: boolean;
  integrationMapsEnabled?: boolean;
  integrationMusicEnabled?: boolean;
  integrationShoppingEnabled?: boolean;
  integrationCodeStudioEnabled?: boolean;
  integrationNotesEnabled?: boolean;
  tokenBalance?: number;
  oretmikBalance?: number;
  voiceLanguage?: 'auto' | ResponseLanguage;
  onOpenStore?: () => void;
  onOpenStoreOretmiki?: () => void;
  onOpenGames?: () => void;
  onOpenTemplates?: () => void;
  onQuickPrompt?: (prompt: string) => void;
  deepAnalysisEnabled?: boolean;
  onToggleDeepAnalysis?: () => void;
  artifactModeEnabled?: boolean;
  onToggleArtifactMode?: () => void;
}

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
const MAX_FILES_COUNT = 4;

function readFileAsDataUrl(file: File, fallbackErr: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error(fallbackErr));
      }
    };
    reader.onerror = () => reject(new Error(fallbackErr));
    reader.readAsDataURL(file);
  });
}

export function ChatInput({
  value,
  onChange,
  mode,
  onSelectMode,
  onOpenTool,
  dailyQuota,
  onOpenQuotaExhausted,
  onOpenPremium,
  imageModel,
  onSelectImageModel,
  imageStylePreset = 'none',
  onOpenImageStyles,
  videoModel,
  onSelectVideoModel,
  banRemainingMs,
  banViolationCount,
  chatBannedRemainingMs = 0,
  attachments,
  onAddAttachments,
  onRemoveAttachment,
  onSend,
  onStop,
  onOpenVoiceLive,
  onOpenAiCamera,
  desktopMode = false,
  focusInputSignal = 0,
  isLoading,
  integrationMapsEnabled = true,
  integrationMusicEnabled = true,
  integrationShoppingEnabled = true,
  integrationCodeStudioEnabled = true,
  integrationNotesEnabled = true,
  tokenBalance: _tokenBalance = 0,
  oretmikBalance = 0,
  voiceLanguage = 'auto',
  onOpenStore,
  onOpenStoreOretmiki,
  onOpenGames,
  onOpenTemplates,
  onQuickPrompt,
  deepAnalysisEnabled = false,
  onToggleDeepAnalysis,
  artifactModeEnabled = false,
  onToggleArtifactMode,
}: ChatInputProps) {
  const { language, t, languageMeta } = useI18n();
  const f = getFeatureI18n(language);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const speechRecRef = useRef<{
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0?: { transcript?: string } }> }) => void) | null;
    onerror: ((e: { error?: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
    abort?: () => void;
  } | null>(null);
  const latestValueRef = useRef(value);
  latestValueRef.current = value;

  const [fileError, setFileError] = useState<string | null>(null);
  const [isToolsExpanded, setIsToolsExpanded] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [dictationError, setDictationError] = useState<string | null>(null);

  const stopDictation = () => {
    try {
      speechRecRef.current?.abort?.();
      speechRecRef.current?.stop();
    } catch {
      // ignore
    }
    speechRecRef.current = null;
    setIsDictating(false);
    setInterimTranscript('');
  };

  useEffect(() => {
    return () => {
      try {
        speechRecRef.current?.abort?.();
        speechRecRef.current?.stop();
      } catch {
        // ignore
      }
      speechRecRef.current = null;
    };
  }, []);

  const toggleDictation = () => {
    if (isDictating) {
      playAppSound('tap');
      stopDictation();
      return;
    }

    setDictationError(null);
    const win = window as unknown as {
      SpeechRecognition?: new () => NonNullable<typeof speechRecRef.current>;
      webkitSpeechRecognition?: new () => NonNullable<typeof speechRecRef.current>;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setDictationError(
        'Голосовой ввод речи недоступен в этом браузере или WebView — используйте кнопку ORETM Live или введите текст вручную.'
      );
      return;
    }

    const rec = new SpeechRec();
    rec.lang =
      voiceLanguage === 'auto'
        ? languageMeta.bcp47
        : getLanguageMeta(voiceLanguage).bcp47;
    rec.continuous = true;
    rec.interimResults = true;
    speechRecRef.current = rec;

    rec.onresult = (event) => {
      let interim = '';
      let finalChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        const txt = res?.[0]?.transcript ?? '';
        if (res.isFinal) {
          finalChunk += `${txt} `;
        } else {
          interim += txt;
        }
      }
      setInterimTranscript(interim.trim());
      const cleanFinal = finalChunk.trim();
      if (cleanFinal) {
        const current = latestValueRef.current.trim();
        const nextVal = current ? `${current} ${cleanFinal}` : cleanFinal;
        latestValueRef.current = nextVal;
        onChange(nextVal);
      }
    };

    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        setDictationError(
          'Доступ к микрофону запрещён. Разрешите микрофон в настройках браузера или Android.'
        );
      } else if (ev.error === 'audio-capture') {
        setDictationError('Микрофон не найден или занят другим приложением.');
      } else if (ev.error !== 'no-speech' && ev.error !== 'aborted') {
        setDictationError('Не удалось распознать речь. Попробуйте ещё раз.');
      }
      stopDictation();
    };

    rec.onend = () => {
      speechRecRef.current = null;
      setIsDictating(false);
      setInterimTranscript('');
    };

    try {
      playAppSound('tap');
      rec.start();
      setIsDictating(true);
    } catch {
      setDictationError('Не удалось запустить диктовку. Попробуйте снова.');
      stopDictation();
    }
  };

  const applySmartChip = (prefix: string, prefillTemplate: string) => {
    playAppSound('tap');
    setIsToolsExpanded(false);
    const trimmed = value.trim();
    if (trimmed && onQuickPrompt) {
      onQuickPrompt(`${prefix}\n\n${trimmed}`);
      return;
    }
    onChange(prefillTemplate);
    window.setTimeout(() => textareaRef.current?.focus(), 40);
  };

  useEffect(() => {
    if (focusInputSignal > 0) {
      window.setTimeout(() => textareaRef.current?.focus(), 80);
    }
  }, [focusInputSignal]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(el.scrollHeight, 132);
    el.style.height = `${Math.max(nextHeight, 36)}px`;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape' && isToolsExpanded) {
      e.preventDefault();
      setIsToolsExpanded(false);
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && !isSendBlockedByBan && (value.trim() || attachments.length > 0)) {
        setIsToolsExpanded(false);
        onSend();
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (selectedFiles.length === 0) return;

    setFileError(null);
    const availableSlots = MAX_FILES_COUNT - attachments.length;
    if (availableSlots <= 0) {
      setFileError(`${f.fileReadError} (max ${MAX_FILES_COUNT})`);
      return;
    }

    const toProcess = selectedFiles.slice(0, availableSlots);
    const loaded: MediaAttachment[] = [];

    for (const file of toProcess) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFileError(`${file.name}: ${f.maxFileSizeNotice}`);
        continue;
      }
      try {
        const dataUrl = await readFileAsDataUrl(file, f.fileReadError);
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          dataUrl,
          size: file.size,
        });
      } catch {
        setFileError(`${f.fileReadError}: ${file.name}`);
      }
    }

    if (loaded.length > 0) {
      onAddAttachments(loaded);
    }
  };

  const isImageMode = mode === 'image';
  const isVideoMode = mode === 'video';
  const isGifMode = mode === 'gif';
  const isMapMode = mode === 'map';
  const isMusicMode = mode === 'music';
  const isShoppingMode = mode === 'shopping';
  const isMediaGenerationMode = isImageMode || isVideoMode || isGifMode;
  const isSmartSearchMode = isMapMode || isMusicMode || isShoppingMode;
  const isGenerationBanned = banRemainingMs > 0;
  const isChatSocialBan = chatBannedRemainingMs > 0;
  const effectiveBanMs = isChatSocialBan ? chatBannedRemainingMs : banRemainingMs;
  const isSendBlockedByBan =
    isChatSocialBan || (isMediaGenerationMode && isGenerationBanned);
  const canSend =
    !isLoading &&
    !isSendBlockedByBan &&
    (value.trim().length > 0 || (!isMediaGenerationMode && attachments.length > 0));

  const activeRemaining = isVideoMode
    ? dailyQuota.videoRemaining
    : dailyQuota.photoRemaining;
  const activeLimit = isVideoMode ? VIDEO_DAILY_LIMIT : PHOTO_DAILY_LIMIT;
  const activeStyleMeta = getImageStylePresetMeta(imageStylePreset);
  const activeStyleLabel =
    imageStylePreset === 'custom'
      ? f.imageStyleCustomTitle
      : imageStylePreset !== 'none' && activeStyleMeta
      ? f.imageStyleLabels[imageStylePreset]?.title ?? imageStylePreset
      : f.imageStyleNone;

  const placeholderText = isVideoMode
    ? t.videoPlaceholder
    : isImageMode
    ? t.imagePlaceholder
    : isGifMode
    ? f.gifPlaceholder
    : isMapMode
    ? f.mapPlaceholder
    : isMusicMode
    ? f.musicPlaceholder
    : isShoppingMode
    ? f.shoppingPlaceholder
    : t.askPlaceholder;

  return (
    <div className="shrink-0 w-full px-3 sm:px-5 pt-1.5 pb-[max(12px,env(safe-area-inset-bottom))] bg-gradient-to-t from-[#F7F9FD] via-[#F7F9FD]/95 dark:from-[#121318] dark:via-[#121318]/95 to-transparent">
      <div
        className={`mx-auto w-full flex flex-col ${
          desktopMode ? 'max-w-4xl lg:max-w-5xl' : 'max-w-3xl'
        }`}
      >
        <OfflineIndicator />

        {/* File Error Alert */}
        {fileError && (
          <div className="mb-2 px-3.5 py-2 rounded-2xl bg-[#FDECEA] dark:bg-[#49181C]/90 border border-[#D93025]/25 text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6] flex items-center justify-between gap-2">
            <span>{fileError}</span>
            <button
              type="button"
              onClick={() => setFileError(null)}
              aria-label={t.hideTools}
              className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Voice Dictation Live / Error Notice */}
        {dictationError && (
          <div className="mb-2 px-3.5 py-2 rounded-2xl bg-amber-500/12 dark:bg-amber-500/15 border border-amber-500/30 text-xs font-medium text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2">
            <span>{dictationError}</span>
            <button
              type="button"
              onClick={() => setDictationError(null)}
              aria-label="Скрыть уведомление"
              className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {isDictating && (
          <div className="mb-2 px-3.5 py-2 rounded-2xl bg-[var(--m3-accent-soft)] border border-[var(--m3-accent)]/35 text-xs font-medium text-[#111318] dark:text-[#F0F2F8] flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
              <span className="truncate">
                {interimTranscript
                  ? `Распознавание: «${interimTranscript}»`
                  : 'Слушаю вашу речь… говорите в микрофон'}
              </span>
            </span>
            <button
              type="button"
              onClick={stopDictation}
              className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-black/10 dark:bg-white/10 shrink-0"
            >
              Стоп
            </button>
          </div>
        )}

        {/* Hidden Inputs */}
        <input
          ref={photoInputRef}
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={videoInputRef}
          type="file"
          multiple
          accept="video/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.txt,.md,.csv,.json,.doc,.docx,application/pdf,text/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Collapsible Media & Tools Bar Above Input (collapsed by default) */}
        <AnimatePresence initial={false}>
          {isToolsExpanded && (
            <motion.div
              id="chat-tools-bar"
              initial={{ opacity: 0, height: 0, y: 10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: 10 }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-2 pb-2.5 pt-0.5">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setIsToolsExpanded(false);
                    photoInputRef.current?.click();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <ImageIcon className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>{t.photo}</span>
                </button>

                {onOpenAiCamera && (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setIsToolsExpanded(false);
                      onOpenAiCamera();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    <LensIcon className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                    <span>{f.aiCameraBtnLabel}</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setIsToolsExpanded(false);
                    videoInputRef.current?.click();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <Film className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>{t.video}</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setIsToolsExpanded(false);
                    fileInputRef.current?.click();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>{t.file}</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    onSelectMode(isImageMode ? 'chat' : 'image');
                    setIsToolsExpanded(false);
                  }}
                  aria-pressed={isImageMode}
                  style={
                    isImageMode
                      ? {
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                          borderColor: 'var(--m3-accent)',
                        }
                      : undefined
                  }
                  className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full text-xs font-medium active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50 border ${
                    isImageMode
                      ? ''
                      : 'bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] text-[#323746] dark:text-[#D5D9E6] border-black/[0.08] dark:border-white/[0.08]'
                  }`}
                >
                  <Palette
                    className="w-3.5 h-3.5 shrink-0"
                    style={!isImageMode ? { color: 'var(--m3-accent-ink)' } : undefined}
                  />
                  <span>{t.createImage}</span>
                  <span className="font-mono tabular-nums text-[11px] opacity-80">
                    {ORETMIK_COSTS.image} Ор. · {dailyQuota.photoRemaining}/{PHOTO_DAILY_LIMIT}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    onSelectMode(isVideoMode ? 'chat' : 'video');
                    setIsToolsExpanded(false);
                  }}
                  aria-pressed={isVideoMode}
                  style={
                    isVideoMode
                      ? {
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                          borderColor: 'var(--m3-accent)',
                        }
                      : undefined
                  }
                  className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-full text-xs font-medium active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50 border ${
                    isVideoMode
                      ? ''
                      : 'bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] text-[#323746] dark:text-[#D5D9E6] border-black/[0.08] dark:border-white/[0.08]'
                  }`}
                >
                  <Clapperboard
                    className="w-3.5 h-3.5 shrink-0"
                    style={!isVideoMode ? { color: 'var(--m3-accent-ink)' } : undefined}
                  />
                  <span>{t.videoAi}</span>
                  <span className="font-mono tabular-nums text-[11px] opacity-80">
                    {ORETMIK_COSTS.video} Ор. · {dailyQuota.videoRemaining}/{VIDEO_DAILY_LIMIT}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    onSelectMode(isGifMode ? 'chat' : 'gif');
                    setIsToolsExpanded(false);
                  }}
                  aria-pressed={isGifMode}
                  style={
                    isGifMode
                      ? {
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                          borderColor: 'var(--m3-accent)',
                        }
                      : undefined
                  }
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full text-xs font-medium active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50 border ${
                    isGifMode
                      ? ''
                      : 'bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] text-[#323746] dark:text-[#D5D9E6] border-black/[0.08] dark:border-white/[0.08]'
                  }`}
                >
                  <Sparkles
                    className="w-3.5 h-3.5 shrink-0"
                    style={!isGifMode ? { color: 'var(--m3-accent-ink)' } : undefined}
                  />
                  <span>{f.gifMode}</span>
                  <span className="font-mono tabular-nums text-[11px] opacity-80">
                    {ORETMIK_COSTS.gif} Ор.
                  </span>
                </button>

                {integrationMapsEnabled && (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      onSelectMode(isMapMode ? 'chat' : 'map');
                      setIsToolsExpanded(false);
                    }}
                    aria-pressed={isMapMode}
                    style={
                      isMapMode
                        ? {
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                            borderColor: 'var(--m3-accent)',
                          }
                        : undefined
                    }
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full text-xs font-medium active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50 border ${
                      isMapMode
                        ? ''
                        : 'bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] text-[#323746] dark:text-[#D5D9E6] border-black/[0.08] dark:border-white/[0.08]'
                    }`}
                  >
                    <MapPin
                      className="w-3.5 h-3.5 shrink-0"
                      style={!isMapMode ? { color: 'var(--m3-accent-ink)' } : undefined}
                    />
                    <span>{f.mapMode}</span>
                  </button>
                )}

                {integrationMusicEnabled && (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      onSelectMode(isMusicMode ? 'chat' : 'music');
                      setIsToolsExpanded(false);
                    }}
                    aria-pressed={isMusicMode}
                    style={
                      isMusicMode
                        ? {
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                            borderColor: 'var(--m3-accent)',
                          }
                        : undefined
                    }
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full text-xs font-medium active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50 border ${
                      isMusicMode
                        ? ''
                        : 'bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] text-[#323746] dark:text-[#D5D9E6] border-black/[0.08] dark:border-white/[0.08]'
                    }`}
                  >
                    <Music
                      className="w-3.5 h-3.5 shrink-0"
                      style={!isMusicMode ? { color: 'var(--m3-accent-ink)' } : undefined}
                    />
                    <span>{f.musicMode}</span>
                  </button>
                )}

                {integrationShoppingEnabled && (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      onSelectMode(isShoppingMode ? 'chat' : 'shopping');
                      setIsToolsExpanded(false);
                    }}
                    aria-pressed={isShoppingMode}
                    style={
                      isShoppingMode
                        ? {
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                            borderColor: 'var(--m3-accent)',
                          }
                        : undefined
                    }
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full text-xs font-medium active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50 border ${
                      isShoppingMode
                        ? ''
                        : 'bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] text-[#323746] dark:text-[#D5D9E6] border-black/[0.08] dark:border-white/[0.08]'
                    }`}
                  >
                    <ShoppingBag
                      className="w-3.5 h-3.5 shrink-0"
                      style={!isShoppingMode ? { color: 'var(--m3-accent-ink)' } : undefined}
                    />
                    <span>{f.shoppingMode}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsToolsExpanded(false);
                    onOpenTool('media-studio');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                >
                  <Wand2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>{t.mediaStudio}</span>
                  <span className="font-mono tabular-nums text-[10.5px] opacity-75">
                    {ORETMIK_COSTS.photoEnhance} Ор.
                  </span>
                </button>

                {integrationCodeStudioEnabled && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsToolsExpanded(false);
                      onOpenTool('code-studio');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                  >
                    <Code2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                    <span>{t.code}</span>
                    <span className="font-mono tabular-nums text-[10.5px] opacity-75">
                      {ORETMIK_COSTS.codeStudio} Ор.
                    </span>
                  </button>
                )}

                {integrationNotesEnabled && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsToolsExpanded(false);
                      onOpenTool('notes');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                  >
                    <StickyNote className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                    <span>{t.notes}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsToolsExpanded(false);
                    onOpenTool('shopping-list');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                >
                  <ListChecks className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>Список покупок</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsToolsExpanded(false);
                    onOpenTool('translator');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                >
                  <Languages className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>Переводчик</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsToolsExpanded(false);
                    onOpenTool('writer-studio');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                >
                  <PenTool className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>Сочинение текстов</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsToolsExpanded(false);
                    onOpenTool('plugins');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                >
                  <Puzzle className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>Плагины</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsToolsExpanded(false);
                    onOpenTool('music-studio');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-full bg-[#FFFFFF] hover:bg-[#EEF2FA] dark:bg-[#1E2028] dark:hover:bg-[#272A35] border border-black/[0.08] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                >
                  <Music className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>Студия Музыки</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Smart Search Active Mode Pill Bar (AI Map, Music, Shopping) */}
        {isSmartSearchMode && (
          <div className="mb-2.5 rounded-[24px] m3-glass-surface m3-pretty-card bg-[#FFFFFF]/95 dark:bg-[#1B1E28]/95 border border-black/[0.07] dark:border-white/[0.08] px-3.5 py-2.5 shadow-sm flex items-center justify-between gap-2 m3-transition">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-2xl m3-icon-badge flex items-center justify-center shrink-0">
                {isMapMode ? (
                  <MapPin className="w-4 h-4" />
                ) : isMusicMode ? (
                  <Music className="w-4 h-4" />
                ) : (
                  <ShoppingBag className="w-4 h-4" />
                )}
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-[#1A1C22] dark:text-[#E6E1E5] truncate">
                  {isMapMode ? f.mapMode : isMusicMode ? f.musicMode : f.shoppingMode}
                </div>
                <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                  {isMapMode
                    ? f.openGoogleMaps
                    : isMusicMode
                    ? `${f.youtubeMusicBtn} · ${f.spotifyBtn}`
                    : f.findProductBtn}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectMode('chat')}
              aria-label={t.hideTools}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#9FA4B5] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Live Mute / Ban Countdown Card for Social Credit or Generation Violations */}
        {(isChatSocialBan || isGenerationBanned) && (
          <div
            role="alert"
            className="mb-2.5 px-4 py-3 rounded-[24px] bg-[#FDECEA] dark:bg-[#49181C]/95 border border-[#D93025]/45 dark:border-[#F2B8B5]/35 text-[#8C1D18] dark:text-[#FFDAD6] shadow-[0_6px_20px_rgba(217,48,37,0.12)] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#D93025]/15 dark:bg-[#F2B8B5]/15 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-4 h-4 text-[#B3261E] dark:text-[#F2B8B5]" />
              </span>
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold leading-snug tabular-nums">
                  {isChatSocialBan
                    ? `Чат и генерация заблокированы на ${formatBanCountdown(chatBannedRemainingMs)} (Социальный Кредит ≤ -100)`
                    : f.banRemainingMsg.replace('{time}', formatBanCountdown(banRemainingMs))}
                </div>
                <div className="text-[11px] opacity-80 mt-0.5 tabular-nums">
                  {isChatSocialBan
                    ? `Пожалуйста, соблюдайте правила уважения. До разблокировки: ${formatBanCountdown(chatBannedRemainingMs)}`
                    : f.banLockedNotice
                        .replace('{count}', String(Math.max(1, banViolationCount)))
                        .replace('{time}', formatBanCountdown(banRemainingMs))}
                </div>
              </div>
            </div>

            {isMediaGenerationMode && !isChatSocialBan && (
              <button
                type="button"
                onClick={() => onSelectMode('chat')}
                aria-label={t.hideTools}
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Photo / GIF / Video Generation Model Switcher & Daily Quota Bar */}
        {isMediaGenerationMode && !isGenerationBanned && !isChatSocialBan && (
          <div className="mb-2.5 rounded-[24px] m3-glass-surface m3-pretty-card bg-[#FFFFFF]/95 dark:bg-[#1B1E28]/95 border border-black/[0.07] dark:border-white/[0.08] p-3 shadow-[0_6px_22px_rgba(15,23,42,0.06)] dark:shadow-[0_6px_22px_rgba(0,0,0,0.36)] space-y-2.5 m3-transition">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {isVideoMode ? (
                  <Clapperboard
                    className="w-4 h-4 shrink-0"
                    style={{ color: 'var(--m3-accent-ink)' }}
                  />
                ) : isGifMode ? (
                  <Sparkles
                    className="w-4 h-4 shrink-0"
                    style={{ color: 'var(--m3-accent-ink)' }}
                  />
                ) : (
                  <Palette
                    className="w-4 h-4 shrink-0"
                    style={{ color: 'var(--m3-accent-ink)' }}
                  />
                )}
                <span className="text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] truncate tabular-nums">
                  {isVideoMode
                    ? `${ORETMIK_COSTS.video} Ор. · `
                    : isGifMode
                    ? `${f.gifMode} · ${ORETMIK_COSTS.gif} Ор. · `
                    : `${ORETMIK_COSTS.image} Ор. · `}
                  {formatTemplate(t.quotaLeftToday, {
                    remaining: activeRemaining,
                    limit: activeLimit,
                  })}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {(onOpenStoreOretmiki || onOpenStore) && (
                  <button
                    type="button"
                    onClick={onOpenStoreOretmiki ?? onOpenStore}
                    className="min-h-[34px] px-2.5 rounded-full bg-[#F3F6FC] dark:bg-[#242836] border border-black/[0.06] dark:border-white/[0.08] text-[11px] font-mono font-semibold text-[#1A1C22] dark:text-[#E6E1E5] inline-flex items-center gap-1 active:scale-[0.96] m3-transition"
                    title="Открыть магазин Оретмиков"
                  >
                    <OretmikBrandIcon className="w-3.5 h-3.5" />
                    <span>{oretmikBalance}</span>
                  </button>
                )}
                {(isImageMode || isGifMode) && onOpenImageStyles && (
                  <button
                    type="button"
                    onClick={onOpenImageStyles}
                    style={
                      imageStylePreset !== 'none'
                        ? {
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                          }
                        : undefined
                    }
                    className={`min-h-[34px] px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap active:scale-[0.96] m3-transition inline-flex items-center gap-1 border ${
                      imageStylePreset !== 'none'
                        ? 'border-[var(--m3-accent)]/40'
                        : 'bg-[#F3F6FC] dark:bg-[#242836] border-black/[0.06] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#E6E1E5]'
                    }`}
                  >
                    <Palette className="w-3 h-3 shrink-0" />
                    <span className="max-w-[110px] truncate">
                      {f.imageStyleQuickBtn}: {activeStyleLabel}
                    </span>
                  </button>
                )}

                {activeRemaining === 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenQuotaExhausted(isVideoMode ? 'video' : 'photo')
                    }
                    style={{
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }}
                    className="h-8 px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap active:scale-[0.96] m3-transition"
                  >
                    {t.premium}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSelectMode('chat')}
                  aria-label={t.hideTools}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#9FA4B5] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {isImageMode || isGifMode ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {FREE_IMAGE_MODELS.map((m) => {
                    const active = imageModel === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSelectImageModel(m.id as FreeImageModelId)}
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--m3-accent-container)',
                                color: 'var(--m3-on-accent-container)',
                                borderColor: 'var(--m3-accent)',
                              }
                            : undefined
                        }
                        className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-xs font-medium whitespace-nowrap shrink-0 m3-transition active:scale-[0.96] ${
                          active
                            ? 'font-semibold shadow-2xs'
                            : 'bg-[#F3F6FC] hover:bg-[#E7EEF9] dark:bg-[#242836] dark:hover:bg-[#2E3344] border-black/[0.06] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#E6E1E5]'
                        }`}
                      >
                        <span>{m.label}</span>
                        <span className="text-[10px] opacity-70">{m.badge}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {PREMIUM_IMAGE_MODELS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={onOpenPremium}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#F7F4EC] hover:bg-[#EFE9D8] dark:bg-[#27231E] dark:hover:bg-[#322C24] border border-[#D4A017]/30 dark:border-[#F5C451]/25 text-xs font-medium text-[#5A4209] dark:text-[#F6D98B] whitespace-nowrap shrink-0 m3-transition active:scale-[0.96]"
                    >
                      <Lock className="w-3 h-3 shrink-0" />
                      <span>{m.label}</span>
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold opacity-90">
                        <VipBrandIcon className="w-3 h-3" />
                        {m.badge}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {VIDEO_MODELS.map((m) => {
                  const active = videoModel === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        if (dailyQuota.videoRemaining <= 0) {
                          onOpenPremium();
                        } else {
                          onSelectVideoModel(m.id);
                        }
                      }}
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                              borderColor: 'var(--m3-accent)',
                            }
                          : undefined
                      }
                      className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-xs font-medium whitespace-nowrap shrink-0 m3-transition active:scale-[0.96] ${
                        active
                          ? 'font-semibold shadow-2xs'
                          : 'bg-[#F3F6FC] hover:bg-[#E7EEF9] dark:bg-[#242836] dark:hover:bg-[#2E3344] border-black/[0.06] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#E6E1E5]'
                      }`}
                    >
                      {dailyQuota.videoRemaining <= 0 ? (
                        <Lock className="w-3 h-3 shrink-0" />
                      ) : (
                        <VipBrandIcon className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{m.label}</span>
                      <span className="text-[10px] opacity-75">
                        {dailyQuota.videoRemaining > 0
                          ? `${dailyQuota.videoRemaining}/2 · ${m.badge}`
                          : m.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Compact Gemini Quick Prompt Chips + Deep Analysis / Live Artifact Toggles above Capsule */}
        <div className="mb-2 -mx-3 px-3 sm:mx-0 sm:px-0.5 py-0.5 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
          {onToggleDeepAnalysis && (
            <button
              type="button"
              disabled={isLoading}
              aria-pressed={deepAnalysisEnabled}
              onClick={() => {
                playAppSound('tap');
                onToggleDeepAnalysis();
              }}
              style={
                deepAnalysisEnabled
                  ? {
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                      borderColor: 'var(--m3-accent)',
                    }
                  : undefined
              }
              className={`min-h-[36px] px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50 ${
                deepAnalysisEnabled
                  ? 'shadow-[0_4px_14px_rgba(66,133,244,0.32)]'
                  : 'bg-white/90 hover:bg-[#EDF3FC] dark:bg-[#1E2028]/90 dark:hover:bg-[#272B38] border-black/[0.08] dark:border-white/[0.1] text-[#1A1C22] dark:text-[#E6E1E5]'
              }`}
            >
              <Brain className="w-3.5 h-3.5 shrink-0" />
              <span>Глубокий анализ</span>
            </button>
          )}
          {onToggleArtifactMode && (
            <button
              type="button"
              disabled={isLoading}
              aria-pressed={artifactModeEnabled}
              onClick={() => {
                playAppSound('tap');
                onToggleArtifactMode();
              }}
              className={`min-h-[36px] px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50 ${
                artifactModeEnabled
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-violet-400/70 shadow-[0_4px_14px_rgba(124,58,237,0.35)]'
                  : 'bg-white/90 hover:bg-[#EDF3FC] dark:bg-[#1E2028]/90 dark:hover:bg-[#272B38] border-black/[0.08] dark:border-white/[0.1] text-[#1A1C22] dark:text-[#E6E1E5]'
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>Живой Артефакт</span>
            </button>
          )}
          {onOpenGames && (
            <button
              type="button"
              onClick={() => {
                setIsToolsExpanded(false);
                onOpenGames();
              }}
              className="min-h-[36px] px-3 rounded-full bg-white/90 hover:bg-[#EDF3FC] dark:bg-[#1E2028]/90 dark:hover:bg-[#272B38] border border-black/[0.07] dark:border-white/[0.09] text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] inline-flex items-center gap-1.5 shadow-2xs active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
            >
              <Gamepad2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
              <span>Игры и География</span>
            </button>
          )}
          {onOpenTemplates && (
            <button
              type="button"
              onClick={() => {
                setIsToolsExpanded(false);
                onOpenTemplates();
              }}
              className="min-h-[36px] px-3 rounded-full bg-white/90 hover:bg-[#EDF3FC] dark:bg-[#1E2028]/90 dark:hover:bg-[#272B38] border border-black/[0.07] dark:border-white/[0.09] text-xs font-semibold text-[#1A1C22] dark:text-[#E6E1E5] inline-flex items-center gap-1.5 shadow-2xs active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
            >
              <Zap className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
              <span>Шаблоны</span>
            </button>
          )}
          <button
            type="button"
            disabled={isLoading}
            onClick={() =>
              applySmartChip(
                'Проанализируй подробно, выдели ключевые выводы и возможные ошибки:',
                'Проанализируй этот текст или код и выдели ключевые улучшения:\n'
              )
            }
            className="min-h-[36px] px-3 rounded-full bg-white/85 hover:bg-[#EDF3FC] dark:bg-[#1E2028]/85 dark:hover:bg-[#272B38] border border-black/[0.06] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] inline-flex items-center gap-1.5 active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Code2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
            <span>Анализ текста и кода</span>
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() =>
              applySmartChip(
                'Объясни максимально просто, понятно и с 2 живыми примерами:',
                'Объясни простыми словами с примерами: '
              )
            }
            className="min-h-[36px] px-3 rounded-full bg-white/85 hover:bg-[#EDF3FC] dark:bg-[#1E2028]/85 dark:hover:bg-[#272B38] border border-black/[0.06] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] inline-flex items-center gap-1.5 active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
            <span>Объясни просто</span>
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() =>
              applySmartChip(
                'Составь структурированный пошаговый план действий и 5 сильных идей:',
                'Составь чёткий план и 5 идей по теме: '
              )
            }
            className="min-h-[36px] px-3 rounded-full bg-white/85 hover:bg-[#EDF3FC] dark:bg-[#1E2028]/85 dark:hover:bg-[#272B38] border border-black/[0.06] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] inline-flex items-center gap-1.5 active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Wand2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
            <span>План и идеи</span>
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() =>
              applySmartChip(
                'Переведи естественно и точно (сохранив стиль и смысл):',
                'Переведи естественно на русский/английский: '
              )
            }
            className="min-h-[36px] px-3 rounded-full bg-white/85 hover:bg-[#EDF3FC] dark:bg-[#1E2028]/85 dark:hover:bg-[#272B38] border border-black/[0.06] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] inline-flex items-center gap-1.5 active:scale-[0.95] m3-transition whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Languages className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
            <span>Перевод</span>
          </button>
        </div>

        {/* Compact 52px Material You Input Capsule */}
        <div
          style={
            isMediaGenerationMode
              ? { borderColor: 'var(--m3-accent)' }
              : undefined
          }
          className={`min-h-[52px] rounded-[26px] m3-shell-card m3-glass-surface m3-pretty-card m3-glow-surface m3-gpu bg-[#FFFFFF]/95 dark:bg-[#1E2028] border px-2 py-1.5 shadow-[0_6px_22px_rgba(15,23,42,0.065)] dark:shadow-[0_6px_22px_rgba(0,0,0,0.4)] m3-transition ${
            isMediaGenerationMode || isSmartSearchMode
              ? ''
              : 'border-black/[0.08] dark:border-white/[0.09] focus-within:border-[var(--m3-accent)]/60'
          }`}
        >
          {/* Attached Files Preview Strip */}
          {attachments.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto px-1.5 pb-2 mb-1 chat-scroll">
              {attachments.map((att) => {
                const isImg = att.mimeType.startsWith('image/');
                const isVid = att.mimeType.startsWith('video/');
                return (
                  <div
                    key={att.id}
                    className="shrink-0 flex items-center gap-2 rounded-2xl bg-[#EEF2FA] dark:bg-[#262936] border border-black/[0.06] dark:border-white/[0.08] p-1.5 pr-2 max-w-[190px]"
                  >
                    {isImg ? (
                      <img
                        src={att.dataUrl}
                        alt={att.name}
                        className="w-9 h-9 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                        {isVid ? (
                          <Film className="w-4 h-4" />
                        ) : (
                          <FileText className="w-4 h-4" />
                        )}
                      </span>
                    )}
                    <span className="text-xs font-medium text-[#1A1C22] dark:text-[#E6E1E5] truncate">
                      {att.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveAttachment(att.id)}
                      aria-label={att.name}
                      className="w-6 h-6 rounded-full bg-black/10 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20 flex items-center justify-center shrink-0 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-end gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setIsToolsExpanded((prev) => !prev)}
              aria-expanded={isToolsExpanded}
              aria-controls="chat-tools-bar"
              aria-label={isToolsExpanded ? t.hideTools : t.openTools}
              title={isToolsExpanded ? t.hideTools : t.openTools}
              style={
                isToolsExpanded
                  ? {
                      backgroundColor: 'var(--m3-accent-container)',
                      color: 'var(--m3-on-accent-container)',
                    }
                  : undefined
              }
              className={`w-[38px] h-[38px] rounded-full flex items-center justify-center shrink-0 active:scale-[0.92] m3-transition ${
                isToolsExpanded
                  ? 'shadow-xs'
                  : 'bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#272A36] dark:hover:bg-[#313545] text-[#323746] dark:text-[#E6E1E5]'
              }`}
            >
              <Plus
                className={`w-[18px] h-[18px] stroke-[2.2] transition-transform duration-[250ms] ease-[cubic-bezier(0.2,0,0,1)] ${
                  isToolsExpanded ? 'rotate-45' : 'rotate-0'
                }`}
              />
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={value}
              onChange={(e) => {
                if (e.target.value.length > value.length) {
                  playAppSound('type');
                }
                onChange(e.target.value);
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholderText}
              aria-label={placeholderText}
              className="flex-1 min-w-0 bg-transparent text-[14px] sm:text-[15px] leading-[22px] text-[#1A1C22] dark:text-[#E6E1E5] placeholder:text-[#7B8194] dark:placeholder:text-[#8E92A4] placeholder:whitespace-nowrap placeholder:overflow-hidden placeholder:text-ellipsis resize-none focus:outline-none py-[8px] px-1 max-h-[132px] chat-scroll"
            />

            {onOpenAiCamera && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  setIsToolsExpanded(false);
                  onOpenAiCamera();
                }}
                aria-label={f.aiCameraBtnLabel}
                title={f.aiCameraBtnLabel}
                className="w-9 h-9 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#272A36] dark:hover:bg-[#313545] text-[#323746] dark:text-[#E6E1E5] flex items-center justify-center shrink-0 active:scale-[0.92] m3-transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
              >
                <LensIcon className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
              </button>
            )}

            <button
              type="button"
              disabled={isLoading}
              onClick={toggleDictation}
              aria-pressed={isDictating}
              aria-label={isDictating ? 'Остановить диктовку речи' : 'Голосовой ввод текста'}
              title={isDictating ? 'Остановить диктовку речи' : 'Голосовой ввод текста (Speech-to-Text)'}
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 active:scale-[0.92] m3-transition disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)] ${
                isDictating
                  ? 'bg-rose-500 text-white shadow-[0_0_14px_rgba(244,63,94,0.45)] animate-pulse'
                  : 'bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#272A36] dark:hover:bg-[#313545] text-[#323746] dark:text-[#E6E1E5]'
              }`}
            >
              {isDictating ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
              )}
            </button>

            {onOpenVoiceLive && (
              <button
                type="button"
                onClick={() => {
                  stopDictation();
                  setIsToolsExpanded(false);
                  onOpenVoiceLive();
                }}
                aria-label={f.voiceLiveBtnLabel}
                title={f.voiceLiveBtnLabel}
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 border border-[var(--m3-accent)]/25 hover:brightness-95 dark:hover:brightness-110 active:scale-[0.92] m3-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m3-accent)]"
              >
                <AudioLines className="w-4 h-4" />
              </button>
            )}

            {isLoading ? (
              <button
                type="button"
                onClick={onStop}
                aria-label={t.stop}
                className="w-9 h-9 rounded-full bg-[#E5E9F2] hover:bg-[#D8DFEC] dark:bg-[#30333F] dark:hover:bg-[#3B3F4D] text-[#1A1C22] dark:text-[#E6E1E5] flex items-center justify-center shrink-0 active:scale-[0.92] m3-transition"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : isSendBlockedByBan ? (
              <button
                type="button"
                disabled
                aria-label={f.banRemainingMsg.replace('{time}', formatBanCountdown(effectiveBanMs))}
                title={f.banRemainingMsg.replace('{time}', formatBanCountdown(effectiveBanMs))}
                className="w-9 h-9 rounded-full bg-[#FDECEA] dark:bg-[#49181C] border border-[#D93025]/40 text-[#B3261E] dark:text-[#F2B8B5] flex items-center justify-center shrink-0 cursor-not-allowed"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  stopDictation();
                  setIsToolsExpanded(false);
                  onSend();
                }}
                disabled={!canSend}
                aria-label={t.send}
                style={
                  canSend
                    ? {
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }
                    : undefined
                }
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 m3-transition ${
                  canSend
                    ? 'm3-accent-btn active:scale-[0.92] shadow-sm'
                    : 'bg-[#ECEFF6] dark:bg-[#282B36] text-[#9AA0B2] dark:text-[#6B6F80] cursor-not-allowed'
                }`}
              >
                <ArrowUp className="w-[18px] h-[18px] stroke-[2.25]" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
