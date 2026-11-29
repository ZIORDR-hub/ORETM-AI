import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Camera,
  Check,
  ChevronDown,
  Copy,
  ImagePlus,
  Languages,
  Loader2,
  MessageSquarePlus,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SUPPORTED_LANGUAGES, type LanguageMeta } from '../i18n/types';
import type { MediaAttachment, VoiceModelOption, VoicePersonaId } from '../types/chat';
import { speakUtteranceWithPersona, stopAllVoiceAudio } from '../utils/voicePersonas';

interface TranslatorViewProps {
  defaultTargetLanguage?: string;
  voiceRate?: number;
  voicePitch?: number;
  voicePersona?: VoicePersonaId;
  voiceModel?: VoiceModelOption;
  onBackToChat: () => void;
  onAskAiTranslate: (prompt: string, attachments?: MediaAttachment[]) => Promise<string>;
  onOpenInChat: (text: string) => void;
}

type TranslatorMode = 'text' | 'photo';

const AUTO_LANG: LanguageMeta = {
  id: 'ru',
  nativeName: 'Автоопределение',
  russianName: 'Автоопределение',
  englishName: 'Auto detect',
  bcp47: 'ru-RU',
};

function getLanguageDisplay(id: string): LanguageMeta {
  if (id === 'auto') return AUTO_LANG;
  return (
    SUPPORTED_LANGUAGES.find((l) => l.id === id) ??
    SUPPORTED_LANGUAGES[0]
  );
}

async function fileToMediaAttachment(file: File): Promise<MediaAttachment> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Ошибка чтения файла'));
    reader.onerror = () => reject(new Error('Не удалось прочитать изображение'));
    reader.readAsDataURL(file);
  });

  return {
    id: `tr-img-${Date.now()}`,
    name: file.name || 'photo.jpg',
    mimeType: file.type || 'image/jpeg',
    size: file.size,
    dataUrl,
  };
}

export function TranslatorView({
  defaultTargetLanguage = 'en',
  voiceRate = 1.0,
  voicePitch = 1.05,
  voicePersona = 'classic-woman',
  voiceModel = 'live',
  onBackToChat,
  onAskAiTranslate,
  onOpenInChat,
}: TranslatorViewProps) {
  const [mode, setMode] = useState<TranslatorMode>('text');
  const [sourceLang, setSourceLang] = useState<string>('auto');
  const [targetLang, setTargetLang] = useState<string>(() =>
    defaultTargetLanguage && defaultTargetLanguage !== 'ru' ? defaultTargetLanguage : 'en'
  );
  const [pickerTarget, setPickerTarget] = useState<'source' | 'target' | null>(null);
  const [langQuery, setLangQuery] = useState('');

  const [sourceText, setSourceText] = useState('');
  const [photoAttachment, setPhotoAttachment] = useState<MediaAttachment | null>(null);
  const [photoNote, setPhotoNote] = useState('');

  const [resultText, setResultText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      stopAllVoiceAudio();
    };
  }, []);

  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    const list =
      pickerTarget === 'source'
        ? [{ ...AUTO_LANG, id: 'auto' as unknown as LanguageMeta['id'] }, ...SUPPORTED_LANGUAGES]
        : SUPPORTED_LANGUAGES;
    if (!q) return list;
    return list.filter(
      (l) =>
        l.nativeName.toLowerCase().includes(q) ||
        l.russianName.toLowerCase().includes(q) ||
        l.englishName.toLowerCase().includes(q) ||
        String(l.id).toLowerCase().includes(q)
    );
  }, [langQuery, pickerTarget]);

  const sourceMeta = getLanguageDisplay(sourceLang);
  const targetMeta = getLanguageDisplay(targetLang);

  const handleSwapLanguages = () => {
    if (sourceLang === 'auto') {
      const nextSource = targetLang;
      const nextTarget = targetLang === 'ru' ? 'en' : 'ru';
      setSourceLang(nextSource);
      setTargetLang(nextTarget);
    } else {
      const prevSource = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(prevSource);
    }
    if (mode === 'text' && resultText.trim()) {
      setSourceText(resultText.trim());
      setResultText('');
    }
  };

  const handleTranslateText = async () => {
    const clean = sourceText.trim();
    if (!clean || isTranslating) return;
    setError(null);
    setIsTranslating(true);
    try {
      const sourceInstruction =
        sourceLang === 'auto'
          ? 'Определи исходный язык автоматически'
          : `Исходный язык: ${sourceMeta.russianName} (${sourceMeta.nativeName})`;
      const prompt = `Ты профессиональный переводчик. ${sourceInstruction}.
Переведи следующий текст на ${targetMeta.russianName} (${targetMeta.nativeName} / ${targetMeta.englishName}).
Выведи ТОЛЬКО готовый естественный и точный перевод без лишних вступлений, кавычек и пояснений (сохраняя разбиение на абзацы).

Текст для перевода:
${clean}`;
      const translated = await onAskAiTranslate(prompt);
      setResultText(translated.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось выполнить перевод.');
    } finally {
      setIsTranslating(false);
    }
  };

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const att = await fileToMediaAttachment(file);
      setPhotoAttachment(att);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить фото.');
    }
  };

  const handleTranslatePhoto = async () => {
    if (!photoAttachment || isTranslating) return;
    setError(null);
    setIsTranslating(true);
    try {
      const sourceInstruction =
        sourceLang === 'auto'
          ? 'автоматически определи язык текста на изображении'
          : `текст на изображении на языке: ${sourceMeta.russianName} (${sourceMeta.nativeName})`;
      const extraNote = photoNote.trim()
        ? `\nДополнительное пожелание пользователя: ${photoNote.trim()}`
        : '';
      const prompt = `Распознай весь читаемый текст на прикреплённом изображении (документ, вывеска, страница, скриншот; ${sourceInstruction}) и переведи его на ${targetMeta.russianName} (${targetMeta.nativeName} / ${targetMeta.englishName}).
Оформи ответ аккуратно в два коротких блока:
1. **Распознанный текст:** (оригинал с фото)
2. **Перевод (${targetMeta.russianName}):** (точный перевод)${extraNote}`;
      const translated = await onAskAiTranslate(prompt, [photoAttachment]);
      setResultText(translated.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось перевести изображение.');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSpeakResult = () => {
    if (!resultText.trim()) return;
    if (isSpeaking) {
      stopAllVoiceAudio();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakUtteranceWithPersona({
      text: resultText.replace(/\*\*/g, '').slice(0, 1400),
      bcp47: targetMeta.bcp47,
      rate: voiceRate,
      pitch: voicePitch,
      personaId: voicePersona,
      voiceModel,
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleCopyResult = async () => {
    if (!resultText.trim()) return;
    try {
      await navigator.clipboard.writeText(resultText.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="min-h-full pb-[max(2rem,env(safe-area-inset-bottom))]">
      {/* Sticky Top App Bar */}
      <div className="sticky top-0 z-20 px-3.5 sm:px-6 py-3 m3-glass-bar bg-[#F7F9FD]/90 dark:bg-[#121318]/90 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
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
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                Переводчик
              </h1>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                {SUPPORTED_LANGUAGES.length}+ языков · текст, фото и документы
              </p>
            </div>
          </div>

          <div className="inline-flex p-1 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] shrink-0">
            <button
              type="button"
              onClick={() => setMode('text')}
              style={
                mode === 'text'
                  ? {
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }
                  : undefined
              }
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 m3-transition ${
                mode === 'text'
                  ? 'shadow-2xs'
                  : 'text-[#5A5F72] dark:text-[#9FA4B5]'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>Текст</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('photo')}
              style={
                mode === 'photo'
                  ? {
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }
                  : undefined
              }
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 m3-transition ${
                mode === 'photo'
                  ? 'shadow-2xs'
                  : 'text-[#5A5F72] dark:text-[#9FA4B5]'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Фото</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-3.5 sm:px-6 pt-5 space-y-4">
        {/* Language Pair Bar */}
        <div className="rounded-[24px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setLangQuery('');
              setPickerTarget('source');
            }}
            className="flex-1 min-w-0 min-h-[48px] px-3.5 rounded-2xl bg-[#F4F6FC] hover:bg-[#EAEFF9] dark:bg-[#232632] dark:hover:bg-[#2A2E3D] flex items-center justify-between gap-2 text-start m3-transition"
          >
            <div className="min-w-0">
              <div className="text-[10.5px] font-medium text-[#6B7185] dark:text-[#9FA4B5]">
                Исходный язык
              </div>
              <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                {sourceLang === 'auto' ? 'Автоопределение' : sourceMeta.russianName}
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-[#6B7185] shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleSwapLanguages}
            aria-label="Поменять языки местами"
            title="Поменять языки местами"
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
            className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 active:scale-[0.92] m3-transition"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setLangQuery('');
              setPickerTarget('target');
            }}
            className="flex-1 min-w-0 min-h-[48px] px-3.5 rounded-2xl bg-[#F4F6FC] hover:bg-[#EAEFF9] dark:bg-[#232632] dark:hover:bg-[#2A2E3D] flex items-center justify-between gap-2 text-start m3-transition"
          >
            <div className="min-w-0">
              <div className="text-[10.5px] font-medium text-[#6B7185] dark:text-[#9FA4B5]">
                Перевести на
              </div>
              <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                {targetMeta.russianName}
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-[#6B7185] shrink-0" />
          </button>
        </div>

        {/* Input Section: Text OR Photo/Camera */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-[26px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 flex flex-col gap-3">
            {mode === 'text' ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                    {sourceLang === 'auto'
                      ? 'Введите текст на любом языке'
                      : `${sourceMeta.russianName} (${sourceMeta.nativeName})`}
                  </span>
                  {sourceText && (
                    <button
                      type="button"
                      onClick={() => {
                        setSourceText('');
                        setResultText('');
                      }}
                      className="min-h-[32px] px-2.5 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] hover:bg-black/5 dark:hover:bg-white/10 inline-flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Очистить</span>
                    </button>
                  )}
                </div>

                <textarea
                  rows={7}
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  placeholder="Вставьте или напишите текст для перевода..."
                  className="w-full p-3.5 rounded-2xl bg-[#F4F6FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-[15px] leading-relaxed text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] resize-none focus:outline-none focus:border-[var(--m3-accent)]"
                />

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] font-mono tabular-nums text-[#7B8194] dark:text-[#8E93A6]">
                    {sourceText.length} симв.
                  </span>

                  <button
                    type="button"
                    disabled={!sourceText.trim() || isTranslating}
                    onClick={handleTranslateText}
                    style={{
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }}
                    className="min-h-[46px] px-5 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-xs disabled:opacity-45 active:scale-[0.97] m3-transition"
                  >
                    {isTranslating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>{isTranslating ? 'Перевод…' : 'Перевести'}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                    Перевод по фото и камере
                  </span>
                  {photoAttachment && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoAttachment(null);
                        setResultText('');
                      }}
                      className="min-h-[32px] px-2.5 rounded-full text-xs font-medium text-[#B3261E] dark:text-[#FFDAD6] hover:bg-[#FDECEA] dark:hover:bg-[#49181C]/60 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Убрать фото</span>
                    </button>
                  )}
                </div>

                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoSelected}
                  className="hidden"
                />
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelected}
                  className="hidden"
                />

                {photoAttachment ? (
                  <div className="rounded-2xl overflow-hidden bg-[#F4F6FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08]">
                    <img
                      src={photoAttachment.dataUrl}
                      alt={photoAttachment.name}
                      className="w-full max-h-[260px] object-contain"
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl border-2 border-dashed border-black/[0.12] dark:border-white/[0.14] bg-[#F6F8FD] dark:bg-[#20232E] p-6 text-center space-y-3">
                    <div
                      style={{
                        backgroundColor: 'var(--m3-accent-container)',
                        color: 'var(--m3-on-accent-container)',
                      }}
                      className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
                    >
                      <Camera className="w-6 h-6" />
                    </div>
                    <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-xs mx-auto leading-relaxed">
                      Сфотографируйте документ, меню, этикетку или выберите снимок из галереи — ИИ распознает текст и переведёт его
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="min-h-[44px] px-3 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition"
                  >
                    <Camera className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                    <span>Камера</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="min-h-[44px] px-3 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition"
                  >
                    <ImagePlus className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                    <span>Галерея</span>
                  </button>
                </div>

                <input
                  type="text"
                  value={photoNote}
                  onChange={(e) => setPhotoNote(e.target.value)}
                  placeholder="Уточнение (необязательно, например: только цены)"
                  className="w-full h-11 px-3.5 rounded-2xl bg-[#F4F6FC] dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-xs text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)]"
                />

                <button
                  type="button"
                  disabled={!photoAttachment || isTranslating}
                  onClick={handleTranslatePhoto}
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="w-full min-h-[46px] px-5 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-xs disabled:opacity-45 active:scale-[0.97] m3-transition"
                >
                  {isTranslating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>
                    {isTranslating ? 'Распознавание и перевод…' : 'Перевести с фото'}
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Translation Result Card */}
          <div className="rounded-[26px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="space-y-3 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                  Перевод · {targetMeta.russianName} ({targetMeta.nativeName})
                </span>
                {resultText && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleSpeakResult}
                      aria-label={isSpeaking ? 'Остановить озвучку' : 'Озвучить перевод'}
                      title={isSpeaking ? 'Остановить озвучку' : 'Озвучить перевод'}
                      className="w-9 h-9 rounded-full bg-[#F4F6FC] dark:bg-[#232632] hover:bg-[#E7ECF8] dark:hover:bg-[#2C3040] flex items-center justify-center text-[#1A1C22] dark:text-[#F0F2F8] active:scale-[0.94] m3-transition"
                    >
                      {isSpeaking ? (
                        <VolumeX className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                      ) : (
                        <Volume2 className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyResult}
                      aria-label="Копировать перевод"
                      title="Копировать перевод"
                      className="w-9 h-9 rounded-full bg-[#F4F6FC] dark:bg-[#232632] hover:bg-[#E7ECF8] dark:hover:bg-[#2C3040] flex items-center justify-center text-[#1A1C22] dark:text-[#F0F2F8] active:scale-[0.94] m3-transition"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                )}
              </div>

              {error ? (
                <div className="p-3.5 rounded-2xl bg-[#FDECEA] dark:bg-[#49181C]/80 border border-[#D93025]/25 text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6]">
                  {error}
                </div>
              ) : isTranslating ? (
                <div className="min-h-[180px] rounded-2xl bg-[#F4F6FC] dark:bg-[#232632] p-5 flex flex-col items-center justify-center gap-2.5 text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                  <Loader2
                    className="w-6 h-6 animate-spin"
                    style={{ color: 'var(--m3-accent-ink)' }}
                  />
                  <span>Переводим на {targetMeta.russianName}…</span>
                </div>
              ) : resultText ? (
                <div className="min-h-[180px] rounded-2xl bg-[#F4F6FC] dark:bg-[#232632] p-4 text-[15px] leading-relaxed text-[#111318] dark:text-[#F0F2F8] whitespace-pre-wrap select-text">
                  {resultText}
                </div>
              ) : (
                <div className="min-h-[180px] rounded-2xl bg-[#F4F6FC] dark:bg-[#232632] p-5 flex flex-col items-center justify-center text-center text-xs text-[#7B8194] dark:text-[#8E93A6] gap-2">
                  <Languages className="w-6 h-6 opacity-60" />
                  <span>Здесь появится точный перевод с поддержкой озвучки</span>
                </div>
              )}
            </div>

            {resultText && (
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSpeakResult}
                  className="min-h-[42px] px-4 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition"
                >
                  {isSpeaking ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                  )}
                  <span>{isSpeaking ? 'Стоп' : 'Озвучить'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyResult}
                  className="min-h-[42px] px-4 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? 'Скопировано' : 'Копировать'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenInChat(resultText)}
                  className="min-h-[42px] px-4 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>В чат</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Searchable 50+ Languages Modal */}
      <AnimatePresence>
        {pickerTarget && (
          <div
            className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="Выбор языка перевода"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPickerTarget(null)}
              className="fixed inset-0 bg-black/45 dark:bg-black/65 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
              className="relative z-10 w-full sm:max-w-md rounded-t-[26px] sm:rounded-[26px] bg-white dark:bg-[#1B1D26] border-t sm:border border-black/[0.08] dark:border-white/[0.09] px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl space-y-3.5"
            >
              <div className="sm:hidden w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto" />

              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  {pickerTarget === 'source'
                    ? 'Исходный язык'
                    : 'Язык перевода'}
                </h2>
                <button
                  type="button"
                  onClick={() => setPickerTarget(null)}
                  aria-label="Закрыть список языков"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5F72] dark:text-[#B5B8C5] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-[#6B7185] absolute left-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={langQuery}
                  onChange={(e) => setLangQuery(e.target.value)}
                  placeholder="Поиск языка (английский, японский, Deutsch...)"
                  className="w-full h-11 pl-10 pr-9 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#7B8194] focus:outline-none focus:border-[var(--m3-accent)]"
                />
                {langQuery && (
                  <button
                    type="button"
                    onClick={() => setLangQuery('')}
                    aria-label="Очистить"
                    className="absolute right-2 w-7 h-7 rounded-full flex items-center justify-center text-[#6B7185]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="max-h-[54vh] overflow-y-auto pr-1 space-y-1 chat-scroll">
                {filteredLanguages.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[#6B7185] dark:text-[#9FA4B5]">
                    Язык не найден
                  </p>
                ) : (
                  filteredLanguages.map((lang) => {
                    const idStr = String(lang.id);
                    const isSelected =
                      pickerTarget === 'source'
                        ? sourceLang === idStr
                        : targetLang === idStr;
                    return (
                      <button
                        key={idStr}
                        type="button"
                        onClick={() => {
                          if (pickerTarget === 'source') {
                            setSourceLang(idStr);
                          } else {
                            setTargetLang(idStr);
                          }
                          setPickerTarget(null);
                        }}
                        style={
                          isSelected
                            ? {
                                backgroundColor: 'var(--m3-accent-container)',
                                color: 'var(--m3-on-accent-container)',
                              }
                            : undefined
                        }
                        className={`w-full min-h-[46px] px-3.5 py-2 rounded-2xl flex items-center justify-between gap-2 text-start m3-transition ${
                          isSelected
                            ? 'font-semibold'
                            : 'hover:bg-[#F3F6FC] dark:hover:bg-[#232632] text-[#1A1C22] dark:text-[#E6E1E5]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-[13.5px] leading-tight truncate">
                            {lang.russianName}
                          </div>
                          <div className="text-[11px] opacity-75 truncate">
                            {lang.nativeName} · {lang.englishName}
                          </div>
                        </div>
                        {isSelected && (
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
