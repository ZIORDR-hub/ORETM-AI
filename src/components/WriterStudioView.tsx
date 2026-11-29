import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  BookOpen,
  Check,
  Copy,
  FileText,
  Loader2,
  Mail,
  Megaphone,
  MessageSquarePlus,
  Music,
  PenTool,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  VoiceModelOption,
  VoicePersonaId,
  WriterStyleId,
  WriterTemplateId,
} from '../types/chat';
import { speakUtteranceWithPersona, stopAllVoiceAudio } from '../utils/voicePersonas';

interface WriterStudioViewProps {
  languageBcp47?: string;
  voiceRate?: number;
  voicePitch?: number;
  voicePersona?: VoicePersonaId;
  voiceModel?: VoiceModelOption;
  onBackToChat: () => void;
  onAskAiWrite: (prompt: string) => Promise<string>;
  onSaveToNotes?: (title: string, content: string) => void;
  onOpenInChat: (text: string) => void;
}

const WRITER_STYLES: Array<{
  id: WriterStyleId;
  label: string;
  instruction: string;
}> = [
  {
    id: 'official',
    label: 'Официальный',
    instruction:
      'Строгий, деловой и безупречно вежливый стиль с чёткой структурой и корректными формулировками.',
  },
  {
    id: 'friendly',
    label: 'Дружелюбный',
    instruction:
      'Тёплый, живой, искренний и располагающий тон без сухого канцелярита.',
  },
  {
    id: 'creative',
    label: 'Творческий',
    instruction:
      'Выразительный художественный стиль с яркими образами, ритмом и оригинальной подачей.',
  },
  {
    id: 'academic',
    label: 'Учебный',
    instruction:
      'Академичный, логичный и аргументированный стиль с ясными определениями, тезисами и выводами.',
  },
];

const WRITER_TEMPLATES: Array<{
  id: WriterTemplateId;
  title: string;
  subtitle: string;
  icon: typeof Mail;
  placeholder: string;
  examples: string[];
}> = [
  {
    id: 'email',
    title: 'Письмо / Email',
    subtitle: 'Деловая и личная переписка',
    icon: Mail,
    placeholder:
      'Например: письмо руководителю с просьбой перенести встречу на четверг и кратким отчётом...',
    examples: [
      'Отклик на вакансию разработчика',
      'Письмо с переносом встречи',
      'Вежливый запрос информации',
    ],
  },
  {
    id: 'document',
    title: 'Документ / Заявление / Резюме',
    subtitle: 'Официальные бланки и резюме',
    icon: FileText,
    placeholder:
      'Например: заявление на отпуск на 7 дней, либо резюме на позицию Junior-дизайнера...',
    examples: [
      'Заявление на отпуск',
      'Резюме с опытом проектов',
      'Сопроводительное письмо',
    ],
  },
  {
    id: 'poetry',
    title: 'Стих / Песня / Поздравление',
    subtitle: 'Рифма, тексты песен и тосты',
    icon: Music,
    placeholder:
      'Например: тёплое поздравление с днём рождения для лучшего друга в стихах...',
    examples: [
      'Поздравление с днём рождения',
      'Текст песни о ночном городе',
      'Красивое пожелание на праздник',
    ],
  },
  {
    id: 'homework',
    title: 'Домашнее задание / Эссе / Реферат',
    subtitle: 'Учебные работы и сочинения',
    icon: BookOpen,
    placeholder:
      'Например: эссе на тему «Роль искусственного интеллекта в современном образовании»...',
    examples: [
      'Эссе о технологиях будущего',
      'План и введение для реферата',
      'Сочинение-рассуждение по литературе',
    ],
  },
  {
    id: 'social',
    title: 'Пост для соцсетей / Сценарий',
    subtitle: 'Telegram, Reels, Shorts, YouTube',
    icon: Megaphone,
    placeholder:
      'Например: цепляющий пост для Telegram-канала про 5 полезных привычек и сценарий короткого ролика...',
    examples: [
      'Пост для Telegram-канала',
      'Сценарий для Reels / Shorts на 45 сек',
      'Анонс нового проекта',
    ],
  },
];

export function WriterStudioView({
  languageBcp47 = 'ru-RU',
  voiceRate = 1.0,
  voicePitch = 1.05,
  voicePersona = 'classic-woman',
  voiceModel = 'live',
  onBackToChat,
  onAskAiWrite,
  onSaveToNotes,
  onOpenInChat,
}: WriterStudioViewProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<WriterTemplateId>('email');
  const [selectedStyle, setSelectedStyle] = useState<WriterStyleId>('friendly');
  const [lengthOption, setLengthOption] = useState<'short' | 'medium' | 'long'>('medium');
  const [topicPrompt, setTopicPrompt] = useState('');
  const [extraDetails, setExtraDetails] = useState('');

  const [generatedText, setGeneratedText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      stopAllVoiceAudio();
    };
  }, []);

  const activeTemplateMeta =
    WRITER_TEMPLATES.find((item) => item.id === selectedTemplate) ?? WRITER_TEMPLATES[0];
  const activeStyleMeta =
    WRITER_STYLES.find((item) => item.id === selectedStyle) ?? WRITER_STYLES[0];

  const handleGenerate = async () => {
    const cleanTopic = topicPrompt.trim();
    if (!cleanTopic || isGenerating) return;
    setError(null);
    setSavedNote(false);
    setIsGenerating(true);

    const lengthRule =
      lengthOption === 'short'
        ? 'Сделай текст компактным и лаконичным (1–2 коротких абзаца).'
        : lengthOption === 'long'
        ? 'Сделай текст развёрнутым, подробным и хорошо структурированным.'
        : 'Выдержи сбалансированный средний объём.';

    try {
      const prompt = `Задача для студии «Сочинение текстов»:
Шаблон: ${activeTemplateMeta.title} (${activeTemplateMeta.subtitle})
Стиль: ${activeStyleMeta.label} — ${activeStyleMeta.instruction}
Объём: ${lengthRule}
Тема и содержание от пользователя: ${cleanTopic}${
        extraDetails.trim()
          ? `\nДополнительные детали / адресат / ключевые слова: ${extraDetails.trim()}`
          : ''
      }

Сразу напиши готовый, качественный и полностью оформленный текст без лишних вступительных комментариев от ассистента.`;

      const result = await onAskAiWrite(prompt);
      setGeneratedText(result.trim());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Не удалось сгенерировать текст.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedText.trim()) return;
    try {
      await navigator.clipboard.writeText(generatedText.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSpeak = () => {
    if (!generatedText.trim()) return;
    if (isSpeaking) {
      stopAllVoiceAudio();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakUtteranceWithPersona({
      text: generatedText.replace(/[#*_`]/g, '').slice(0, 1600),
      bcp47: languageBcp47,
      rate: voiceRate,
      pitch: voicePitch,
      personaId: voicePersona,
      voiceModel,
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleSaveNote = () => {
    if (!generatedText.trim() || !onSaveToNotes) return;
    const title = topicPrompt.trim()
      ? `${activeTemplateMeta.title}: ${topicPrompt.trim().slice(0, 40)}`
      : activeTemplateMeta.title;
    onSaveToNotes(title, generatedText.trim());
    setSavedNote(true);
  };

  return (
    <div className="min-h-full pb-[max(2rem,env(safe-area-inset-bottom))]">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 px-3.5 sm:px-6 py-3 m3-glass-bar bg-[#F7F9FD]/90 dark:bg-[#121318]/90 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
        <div className="mx-auto max-w-5xl flex items-center justify-between gap-3">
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
                Сочинение текстов
              </h1>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                Готовые шаблоны, выбор стиля и быстрый генератор
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-3.5 sm:px-6 pt-5 space-y-5">
        {/* Templates Grid */}
        <section className="space-y-2">
          <h2 className="px-1 text-xs font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
            Выберите шаблон
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {WRITER_TEMPLATES.map((tpl) => {
              const Icon = tpl.icon;
              const active = tpl.id === selectedTemplate;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedTemplate(tpl.id)}
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                          borderColor: 'var(--m3-accent)',
                        }
                      : undefined
                  }
                  className={`min-h-[76px] p-3.5 rounded-[22px] border text-start flex flex-col justify-between gap-2 active:scale-[0.97] m3-transition ${
                    active
                      ? 'shadow-xs font-semibold'
                      : 'bg-white dark:bg-[#1B1D26] border-black/[0.06] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#F0F2F8] hover:bg-[#F3F6FC] dark:hover:bg-[#232632]'
                  }`}
                >
                  <Icon
                    className="w-5 h-5 shrink-0"
                    style={!active ? { color: 'var(--m3-accent-ink)' } : undefined}
                  />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold leading-tight">
                      {tpl.title}
                    </div>
                    <div className="text-[11px] opacity-75 truncate mt-0.5">
                      {tpl.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Composer + Output Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls Column */}
          <section className="lg:col-span-5 rounded-[26px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 space-y-4">
            {/* Style Selector */}
            <div>
              <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5] mb-2">
                Стиль текста
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {WRITER_STYLES.map((style) => {
                  const active = style.id === selectedStyle;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedStyle(style.id)}
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--m3-accent)',
                              color: 'var(--m3-on-accent)',
                            }
                          : undefined
                      }
                      className={`min-h-[42px] px-3 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition ${
                        active
                          ? 'shadow-xs'
                          : 'bg-[#F2F4FA] dark:bg-[#232632] text-[#323746] dark:text-[#D5D9E6] hover:bg-[#E7ECF8] dark:hover:bg-[#2A2E3D]'
                      }`}
                    >
                      <span>{style.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Length Pills */}
            <div>
              <div className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5] mb-2">
                Объём
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'short', label: 'Короткий' },
                    { id: 'medium', label: 'Средний' },
                    { id: 'long', label: 'Подробный' },
                  ] as const
                ).map((len) => {
                  const active = lengthOption === len.id;
                  return (
                    <button
                      key={len.id}
                      type="button"
                      onClick={() => setLengthOption(len.id)}
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--m3-accent-container)',
                              color: 'var(--m3-on-accent-container)',
                            }
                          : undefined
                      }
                      className={`min-h-[38px] px-2.5 rounded-full text-xs font-semibold m3-transition ${
                        active
                          ? ''
                          : 'bg-[#F2F4FA] dark:bg-[#232632] text-[#323746] dark:text-[#D5D9E6]'
                      }`}
                    >
                      {len.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Topic Prompt */}
            <div>
              <label className="block text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                О чём написать
              </label>
              <textarea
                rows={4}
                value={topicPrompt}
                onChange={(e) => setTopicPrompt(e.target.value)}
                placeholder={activeTemplateMeta.placeholder}
                className="w-full p-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] resize-none focus:outline-none focus:border-[var(--m3-accent)]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeTemplateMeta.examples.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => setTopicPrompt(ex)}
                    className="min-h-[30px] px-2.5 py-1 rounded-full bg-[#F4F6FC] hover:bg-[#EAEFF9] dark:bg-[#232632] dark:hover:bg-[#2D3140] text-[11px] font-medium text-[#323746] dark:text-[#D5D9E6] m3-transition"
                  >
                    + {ex}
                  </button>
                ))}
              </div>
            </div>

            {/* Extra Details */}
            <div>
              <label className="block text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5] mb-1.5">
                Детали / адресат (необязательно)
              </label>
              <input
                type="text"
                value={extraDetails}
                onChange={(e) => setExtraDetails(e.target.value)}
                placeholder="Имя адресата, ключевые факты или формат"
                className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)]"
              />
            </div>

            <button
              type="button"
              disabled={!topicPrompt.trim() || isGenerating}
              onClick={handleGenerate}
              style={{
                backgroundColor: 'var(--m3-accent)',
                color: 'var(--m3-on-accent)',
              }}
              className="w-full min-h-[48px] rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm disabled:opacity-45 active:scale-[0.97] m3-transition"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{isGenerating ? 'Сочиняем текст…' : 'Сгенерировать текст'}</span>
            </button>
          </section>

          {/* Output Column */}
          <section className="lg:col-span-7 rounded-[26px] m3-glass-surface m3-pretty-card bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PenTool className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span className="text-xs font-semibold text-[#5A5F72] dark:text-[#9FA4B5]">
                    Готовый текст · {activeStyleMeta.label}
                  </span>
                </div>
                {generatedText && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="min-h-[34px] px-3 rounded-full bg-[#F4F6FC] dark:bg-[#232632] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center gap-1.5"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? 'Скопировано' : 'Копировать'}</span>
                  </button>
                )}
              </div>

              {error ? (
                <div className="p-4 rounded-2xl bg-[#FDECEA] dark:bg-[#49181C]/80 border border-[#D93025]/25 text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6]">
                  {error}
                </div>
              ) : isGenerating ? (
                <div className="min-h-[280px] rounded-2xl bg-[#F4F6FC] dark:bg-[#232632] p-6 flex flex-col items-center justify-center gap-3 text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                  <Loader2
                    className="w-7 h-7 animate-spin"
                    style={{ color: 'var(--m3-accent-ink)' }}
                  />
                  <span>Пишем в стиле «{activeStyleMeta.label}»…</span>
                </div>
              ) : generatedText ? (
                <div className="min-h-[280px] rounded-2xl bg-[#F4F6FC] dark:bg-[#232632] p-4 sm:p-5 text-[15px] leading-relaxed text-[#111318] dark:text-[#F0F2F8] whitespace-pre-wrap select-text">
                  {generatedText}
                </div>
              ) : (
                <div className="min-h-[280px] rounded-2xl bg-[#F4F6FC] dark:bg-[#232632] p-6 flex flex-col items-center justify-center text-center gap-2.5 text-xs text-[#7B8194] dark:text-[#8E93A6]">
                  <PenTool className="w-7 h-7 opacity-60" />
                  <p className="max-w-xs leading-relaxed">
                    Выберите шаблон, стиль и укажите тему слева — здесь появится готовый текст, который можно озвучить, скопировать или сохранить в заметки.
                  </p>
                </div>
              )}
            </div>

            {generatedText && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSpeak}
                  className="min-h-[42px] px-4 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition"
                >
                  {isSpeaking ? (
                    <VolumeX className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                  )}
                  <span>{isSpeaking ? 'Стоп' : 'Озвучить'}</span>
                </button>

                {onSaveToNotes && (
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    className="min-h-[42px] px-4 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition"
                  >
                    {savedNote ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <BookmarkPlus
                        className="w-3.5 h-3.5"
                        style={{ color: 'var(--m3-accent-ink)' }}
                      />
                    )}
                    <span>{savedNote ? 'Сохранено в заметки' : 'В заметки'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenInChat(generatedText)}
                  className="min-h-[42px] px-4 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3344] text-xs font-semibold text-[#1A1C22] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.97] m3-transition"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Доработать в чате</span>
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
