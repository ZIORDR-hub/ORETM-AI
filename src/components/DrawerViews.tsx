import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  CalendarClock,
  Check,
  Clock,
  Copy,
  Crown,
  Download,
  FileText,
  Film,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  MessageSquare,
  Play,
  Plus,
  Share2,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  PHOTO_DAILY_LIMIT,
  VIDEO_DAILY_LIMIT,
  type ChatSession,
  type LibraryItem,
  type ProjectItem,
  type ScheduleFrequency,
  type ScheduledTask,
} from '../types/chat';

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64Data] = dataUrl.split(',');
  const mimeMatch = /data:([^;]+);/.exec(header || '');
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binaryString = atob(base64Data || '');
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function getDomainLabel(uri: string): string {
  try {
    return new URL(uri).hostname.replace(/^www\./, '');
  } catch {
    return 'Источник';
  }
}

interface LibraryViewProps {
  sessions: ChatSession[];
  items: LibraryItem[];
  onBackToChat: () => void;
  onOpenSession: (sessionId: string) => void;
  onStartImageMode: () => void;
  onAddPrompt: (title: string, content: string) => void;
  onDeleteItem: (id: string) => void;
  onUseInChat: (text: string) => void;
}

export function LibraryView({
  sessions,
  items,
  onBackToChat,
  onOpenSession,
  onStartImageMode,
  onAddPrompt,
  onDeleteItem,
  onUseInChat,
}: LibraryViewProps) {
  const [activeTab, setActiveTab] = useState<'images' | 'files'>('images');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Collect ALL generated images AND uploaded user photos across chats
  const allImages = useMemo(() => {
    const list: Array<{
      id: string;
      sessionId: string;
      sessionTitle: string;
      imageUrl: string;
      mimeType?: string;
      label: string;
      kind: 'generated' | 'uploaded';
      createdAt: number;
    }> = [];

    for (const session of sessions) {
      for (const msg of session.messages) {
        if (msg.imageUrl) {
          list.push({
            id: `gen-${msg.id}`,
            sessionId: session.id,
            sessionTitle: session.title,
            imageUrl: msg.imageUrl,
            mimeType: msg.imageMimeType,
            label: msg.imagePrompt || 'Сгенерировано в ORETM AI',
            kind: 'generated',
            createdAt: msg.createdAt,
          });
        }
        if (Array.isArray(msg.attachments)) {
          for (const att of msg.attachments) {
            if (att.mimeType.startsWith('image/') && att.dataUrl) {
              list.push({
                id: `att-${msg.id}-${att.id}`,
                sessionId: session.id,
                sessionTitle: session.title,
                imageUrl: att.dataUrl,
                mimeType: att.mimeType,
                label: att.name || 'Загруженное фото',
                kind: 'uploaded',
                createdAt: msg.createdAt,
              });
            }
          }
        }
      }
    }
    return list.sort((a, b) => b.createdAt - a.createdAt);
  }, [sessions]);

  // Collect uploaded non-image files (docs, videos) and web source links from chats
  const chatFiles = useMemo(() => {
    const files: Array<{
      id: string;
      sessionId: string;
      name: string;
      mimeType: string;
      dataUrl: string;
      createdAt: number;
    }> = [];
    for (const session of sessions) {
      for (const msg of session.messages) {
        if (Array.isArray(msg.attachments)) {
          for (const att of msg.attachments) {
            if (!att.mimeType.startsWith('image/')) {
              files.push({
                id: `${msg.id}-${att.id}`,
                sessionId: session.id,
                name: att.name,
                mimeType: att.mimeType,
                dataUrl: att.dataUrl,
                createdAt: msg.createdAt,
              });
            }
          }
        }
      }
    }
    return files.sort((a, b) => b.createdAt - a.createdAt);
  }, [sessions]);

  const chatLinks = useMemo(() => {
    const map = new Map<
      string,
      { uri: string; title: string; sessionId: string; createdAt: number }
    >();
    for (const session of sessions) {
      for (const msg of session.messages) {
        if (Array.isArray(msg.sources)) {
          for (const s of msg.sources) {
            if (s.uri && !map.has(s.uri)) {
              map.set(s.uri, {
                uri: s.uri,
                title: s.title || getDomainLabel(s.uri),
                sessionId: session.id,
                createdAt: msg.createdAt,
              });
            }
          }
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
  }, [sessions]);

  const handleDownloadImage = (
    imageUrl: string,
    createdAt: number,
    mime?: string
  ) => {
    try {
      const blob = imageUrl.startsWith('data:')
        ? dataUrlToBlob(imageUrl)
        : null;
      const ext = mime?.includes('jpeg') ? 'jpg' : 'png';
      const url = blob ? URL.createObjectURL(blob) : imageUrl;
      const a = document.createElement('a');
      a.href = url;
      a.download = `oretm-ai-${createdAt}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (blob) {
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      const a = document.createElement('a');
      a.href = imageUrl;
      a.download = `oretm-ai-${createdAt}.png`;
      a.click();
    }
  };

  const handleShareImage = async (
    imageUrl: string,
    label?: string,
    mime?: string
  ) => {
    try {
      if (!navigator.share) return;
      const blob = imageUrl.startsWith('data:')
        ? dataUrlToBlob(imageUrl)
        : await (await fetch(imageUrl)).blob();
      const ext = (mime || blob.type)?.includes('jpeg') ? 'jpg' : 'png';
      const file = new File([blob], `oretm-ai.${ext}`, {
        type: blob.type || 'image/png',
      });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'ORETM AI',
          text: label || 'Изображение ORETM AI',
        });
        return;
      }
      await navigator.share({
        title: 'ORETM AI',
        text: label || 'Изображение ORETM AI',
      });
    } catch {
      // User cancelled or share unavailable
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddPrompt(title.trim() || 'Сохранённый промпт', content.trim());
    setTitle('');
    setContent('');
    setShowAdd(false);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore
    }
  };

  const filesAndLinksCount = items.length + chatFiles.length + chatLinks.length;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToChat}
            aria-label="Назад к чату"
            className="w-10 h-10 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.94] transition-all shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
              Библиотека
            </h1>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate tabular-nums">
              Изображения ({allImages.length}) · Файлы и ссылки ({filesAndLinksCount})
            </p>
          </div>
        </div>

        {activeTab === 'images' ? (
          <button
            type="button"
            onClick={onStartImageMode}
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
            className="min-h-[40px] px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 active:scale-[0.96] transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Создать</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
            className="min-h-[40px] px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 active:scale-[0.96] transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Заметка</span>
          </button>
        )}
      </div>

      {/* Material You Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Вкладки библиотеки"
        className="grid grid-cols-2 gap-1.5 p-1.5 rounded-[22px] bg-[#E8EDF7] dark:bg-[#191B23] border border-black/[0.05] dark:border-white/[0.06]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'images'}
          onClick={() => setActiveTab('images')}
          style={
            activeTab === 'images'
              ? {
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }
              : undefined
          }
          className={`min-h-[42px] px-3 rounded-[16px] text-[13px] font-semibold flex items-center justify-center gap-2 transition-all ${
            activeTab === 'images'
              ? 'shadow-xs'
              : 'text-[#5A5F72] dark:text-[#9FA4B5]'
          }`}
        >
          <ImageIcon className="w-4 h-4 shrink-0" />
          <span>Изображения</span>
          <span className="font-mono tabular-nums text-[11px] opacity-80">
            {allImages.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'files'}
          onClick={() => setActiveTab('files')}
          style={
            activeTab === 'files'
              ? {
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }
              : undefined
          }
          className={`min-h-[42px] px-3 rounded-[16px] text-[13px] font-semibold flex items-center justify-center gap-2 transition-all ${
            activeTab === 'files'
              ? 'shadow-xs'
              : 'text-[#5A5F72] dark:text-[#9FA4B5]'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>Файлы и ссылки</span>
          <span className="font-mono tabular-nums text-[11px] opacity-75">
            {filesAndLinksCount}
          </span>
        </button>
      </div>

      {/* TAB 1: IMAGES (Generated + Uploaded) */}
      {activeTab === 'images' &&
        (allImages.length === 0 ? (
          <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.07] p-8 text-center space-y-3">
            <span
              className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
              style={{
                backgroundColor: 'var(--m3-accent-container)',
                color: 'var(--m3-on-accent-container)',
              }}
            >
              <ImageIcon className="w-6 h-6" />
            </span>
            <h2 className="font-display text-base font-semibold text-[#1A1C22] dark:text-[#F0F2F8]">
              Пока нет изображений
            </h2>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-sm mx-auto leading-relaxed">
              Здесь собираются все сгенерированные картинки и фотографии, загруженные вами в чаты.
            </p>
            <button
              type="button"
              onClick={onStartImageMode}
              style={{
                backgroundColor: 'var(--m3-accent)',
                color: 'var(--m3-on-accent)',
              }}
              className="min-h-[42px] px-5 rounded-full text-sm font-medium active:scale-[0.96] transition-all"
            >
              Создать картинку
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {allImages.map((img) => (
              <div
                key={img.id}
                className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.07] overflow-hidden flex flex-col"
              >
                <div className="relative">
                  <img
                    src={img.imageUrl}
                    alt={img.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-56 object-cover bg-[#F1F4FA] dark:bg-[#121318]"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/55 text-white backdrop-blur-sm">
                    {img.kind === 'generated' ? 'Создано ИИ' : 'Загружено'}
                  </span>
                </div>
                <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
                  <p className="text-xs font-medium text-[#323746] dark:text-[#D5D9E6] line-clamp-2">
                    {img.label}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenSession(img.sessionId)}
                      className="min-h-[36px] px-3 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-xs font-medium text-[#1A1C22] dark:text-[#E6E1E5]"
                    >
                      Открыть чат
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadImage(
                            img.imageUrl,
                            img.createdAt,
                            img.mimeType
                          )
                        }
                        aria-label="Скачать"
                        className="w-9 h-9 rounded-full bg-[#F2F4FA] dark:bg-[#232632] flex items-center justify-center text-[#323746] dark:text-[#D5D9E6]"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleShareImage(
                            img.imageUrl,
                            img.label,
                            img.mimeType
                          )
                        }
                        aria-label="Поделиться"
                        className="w-9 h-9 rounded-full bg-[#F2F4FA] dark:bg-[#232632] flex items-center justify-center text-[#323746] dark:text-[#D5D9E6]"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}

      {/* TAB 2: FILES & LINKS (Saved answers/prompts, uploaded files, web links) */}
      {activeTab === 'files' && (
        <div className="space-y-4">
          {showAdd && (
            <form
              onSubmit={handleSave}
              className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 space-y-3"
            >
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Название заметки или промпта"
                className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#1A1C22] dark:text-[#E6E1E5] focus:outline-none"
              />
              <textarea
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Текст запроса или сохранённого материала..."
                className="w-full p-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#1A1C22] dark:text-[#E6E1E5] resize-none focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="min-h-[40px] px-4 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="min-h-[40px] px-5 rounded-full text-xs font-semibold"
                >
                  Сохранить
                </button>
              </div>
            </form>
          )}

          {filesAndLinksCount === 0 && !showAdd && (
            <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.07] p-8 text-center space-y-2.5">
              <span
                className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
              >
                <Bookmark className="w-6 h-6" />
              </span>
              <h2 className="font-display text-base font-semibold text-[#1A1C22] dark:text-[#F0F2F8]">
                Файлов и ссылок пока нет
              </h2>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-sm mx-auto leading-relaxed">
                Сохраняйте ответы ORETM AI кнопкой закладки, прикрепляйте документы в чатах или используйте веб-поиск — все материалы появятся здесь.
              </p>
            </div>
          )}

          {/* Uploaded Documents & Videos from Chats */}
          {chatFiles.length > 0 && (
            <section className="space-y-2">
              <h2 className="px-2 text-xs font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                Прикреплённые файлы ({chatFiles.length})
              </h2>
              <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.07] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                {chatFiles.map((file) => {
                  const isVid = file.mimeType.startsWith('video/');
                  return (
                    <div
                      key={file.id}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#EEF2FA] dark:bg-[#252836] flex items-center justify-center shrink-0">
                          {isVid ? (
                            <Film
                              className="w-4 h-4"
                              style={{ color: 'var(--m3-accent)' }}
                            />
                          ) : (
                            <FileText
                              className="w-4 h-4"
                              style={{ color: 'var(--m3-accent)' }}
                            />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8] truncate">
                            {file.name}
                          </div>
                          <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">
                            {new Date(file.createdAt).toLocaleDateString('ru-RU')}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenSession(file.sessionId)}
                        className="min-h-[34px] px-3 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-xs font-medium shrink-0"
                      >
                        В чат
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Web Links & Grounding Sources from Chats */}
          {chatLinks.length > 0 && (
            <section className="space-y-2">
              <h2 className="px-2 text-xs font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                Ссылки из чатов ({chatLinks.length})
              </h2>
              <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.07] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                {chatLinks.map((lnk) => (
                  <a
                    key={lnk.uri}
                    href={lnk.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F5F7FC] dark:hover:bg-[#212430] transition-colors first:rounded-t-[24px] last:rounded-b-[24px]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-[#EEF2FA] dark:bg-[#252836] flex items-center justify-center shrink-0">
                        <Globe
                          className="w-4 h-4"
                          style={{ color: 'var(--m3-accent)' }}
                        />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8] truncate">
                          {lnk.title}
                        </div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                          {getDomainLabel(lnk.uri)}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#8A90A2] shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Saved Notes & Prompts */}
          {items.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="px-2 text-xs font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                Сохранённые материалы ({items.length})
              </h2>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                        {item.kind === 'prompt' ? 'Промпт' : 'Сохранённый ответ'} ·{' '}
                        {new Date(item.createdAt).toLocaleDateString('ru-RU')}
                      </div>
                      <h3 className="font-display text-[15px] font-semibold text-[#1A1C22] dark:text-[#F0F2F8] mt-0.5 truncate">
                        {item.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label="Удалить из библиотеки"
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] hover:text-[#D93025] dark:hover:text-[#F2B8B5] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[13.5px] leading-relaxed text-[#323746] dark:text-[#D5D9E6] whitespace-pre-wrap line-clamp-4">
                    {item.content}
                  </p>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.content)}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-xs font-medium text-[#323746] dark:text-[#D5D9E6]"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Скопировано</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Копировать</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUseInChat(item.content)}
                      style={{
                        backgroundColor: 'var(--m3-accent-container)',
                        color: 'var(--m3-on-accent-container)',
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-semibold"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>В чат</span>
                    </button>
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

interface PlansViewProps {
  onBackToChat: () => void;
  onSelectPremium: () => void;
}

export function PlansView({ onBackToChat, onSelectPremium }: PlansViewProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-5 space-y-5">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBackToChat}
          aria-label="Назад к чату"
          className="w-10 h-10 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.94] transition-all shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F0F2F8]">
            Планы
          </h1>
          <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
            Выберите подходящий тариф для ORETM AI
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: ORETM Базовый */}
        <div className="rounded-[26px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  ORETM Базовый
                </h2>
                <p className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                  0 €/мес — Текущий
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#EEF2FA] dark:bg-[#252836] text-[#323746] dark:text-[#D5D9E6] shrink-0">
                Текущий
              </span>
            </div>

            <div className="font-display text-2xl font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
              0 € <span className="text-xs font-normal text-[#5A5F72] dark:text-[#9FA4B5]">/ мес</span>
            </div>

            <ul className="space-y-2.5 text-[13.5px] text-[#323746] dark:text-[#D5D9E6]">
              {[
                'Чат через OpenRouter (:online) и Google Gemini',
                `${PHOTO_DAILY_LIMIT} генераций фото в сутки через Pollinations`,
                `${VIDEO_DAILY_LIMIT} тестовые попытки генерации видео в сутки`,
                'Веб-поиск в реальном времени и источники',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#EEF2FA] dark:bg-[#252836] flex items-center justify-center shrink-0 mt-0.5">
                    <Check
                      className="w-3 h-3"
                      style={{ color: 'var(--m3-accent)' }}
                    />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            disabled
            className="w-full min-h-[46px] rounded-full bg-[#EEF2FA] dark:bg-[#232632] text-sm font-medium text-[#5A5F72] dark:text-[#9FA4B5] cursor-default"
          >
            Активный тариф
          </button>
        </div>

        {/* Card 2: Премиум ORETM */}
        <div
          style={{ borderColor: 'var(--m3-accent)' }}
          className="rounded-[26px] bg-white dark:bg-[#1E212D] border-2 p-5 flex flex-col justify-between space-y-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.35)]"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  style={{
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                  }}
                  className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                >
                  <Crown className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-display text-[17px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                    Премиум ORETM
                  </h2>
                  <p className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                    11,99 €/мес
                  </p>
                </div>
              </div>
              <span
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0"
              >
                Скоро
              </span>
            </div>

            <div className="font-display text-2xl font-semibold text-[#111318] dark:text-[#F0F2F8] tabular-nums">
              11,99 € <span className="text-xs font-normal text-[#5A5F72] dark:text-[#9FA4B5]">/ мес</span>
            </div>

            <ul className="space-y-2.5 text-[13.5px] text-[#323746] dark:text-[#D5D9E6]">
              {[
                'Увеличенные 3-часовые и недельные лимиты запросов',
                'Безлимитная генерация фото высокого разрешения',
                'Приоритетный доступ к генерации видео и новым моделям',
                'Расширенный анализ видео, фото и больших документов',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span
                    style={{
                      backgroundColor: 'var(--m3-accent-container)',
                      color: 'var(--m3-on-accent-container)',
                    }}
                    className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  >
                    <Sparkles className="w-3 h-3" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onSelectPremium}
            style={{
              backgroundColor: 'var(--m3-accent)',
              color: 'var(--m3-on-accent)',
            }}
            className="w-full min-h-[46px] px-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-sm"
          >
            <Star className="w-4 h-4 shrink-0" />
            <span>Выбрать Премиум ORETM</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface ScheduledTasksViewProps {
  tasks: ScheduledTask[];
  onBackToChat: () => void;
  onCreateTask: (
    title: string,
    prompt: string,
    time: string,
    frequency: ScheduleFrequency
  ) => void;
  onToggleTask: (id: string) => void;
  onRunTaskNow: (task: ScheduledTask) => void;
  onDeleteTask: (id: string) => void;
}

const FREQUENCY_LABELS: Record<ScheduleFrequency, string> = {
  daily: 'Каждый день',
  weekdays: 'По будням',
  weekly: 'Раз в неделю',
  once: 'Один раз',
};

export function ScheduledTasksView({
  tasks,
  onBackToChat,
  onCreateTask,
  onToggleTask,
  onRunTaskNow,
  onDeleteTask,
}: ScheduledTasksViewProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [time, setTime] = useState('09:00');
  const [frequency, setFrequency] = useState<ScheduleFrequency>('daily');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) return;
    const cleanTitle =
      title.trim() ||
      (cleanPrompt.length > 42 ? `${cleanPrompt.slice(0, 42)}…` : cleanPrompt);
    onCreateTask(cleanTitle, cleanPrompt, time || '09:00', frequency);
    setTitle('');
    setPrompt('');
    setTime('09:00');
    setFrequency('daily');
    setShowCreate(false);
  };

  const applyNewsPreset = () => {
    setTitle('Утренняя сводка новостей');
    setPrompt('Собери краткую и актуальную сводку главных мировых и технологических новостей на сегодня.');
    setTime('09:00');
    setFrequency('daily');
    setShowCreate(true);
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-5 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToChat}
            aria-label="Назад к чату"
            className="w-10 h-10 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.94] transition-all shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
              Запланировано
            </h1>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
              Отложенные задачи и напоминания для ИИ ({tasks.length})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          style={{
            backgroundColor: 'var(--m3-accent-container)',
            color: 'var(--m3-on-accent-container)',
          }}
          className="min-h-[40px] px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 active:scale-[0.96] transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Создать</span>
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
              Новая задача для ИИ
            </span>
            <button
              type="button"
              onClick={applyNewsPreset}
              className="text-xs font-medium hover:underline"
              style={{ color: 'var(--m3-accent)' }}
            >
              Пример: Сводка в 09:00
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Название (например, Сводка новостей)"
            className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#1A1C22] dark:text-[#E6E1E5] focus:outline-none"
          />

          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Что должен сделать ORETM AI? (например: Каждый день в 09:00 присылать сводку новостей)"
            className="w-full p-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#1A1C22] dark:text-[#E6E1E5] resize-none focus:outline-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1">
                Время запуска
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm font-mono text-[#1A1C22] dark:text-[#E6E1E5] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5] mb-1">
                Повторение
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as ScheduleFrequency)}
                className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#1A1C22] dark:text-[#E6E1E5] focus:outline-none"
              >
                <option value="daily">Каждый день</option>
                <option value="weekdays">По будням</option>
                <option value="weekly">Раз в неделю</option>
                <option value="once">Один раз</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="min-h-[40px] px-4 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]"
            >
              Отмена
            </button>
            <button
              type="submit"
              style={{
                backgroundColor: 'var(--m3-accent)',
                color: 'var(--m3-on-accent)',
              }}
              className="min-h-[40px] px-5 rounded-full text-xs font-semibold"
            >
              Сохранить задачу
            </button>
          </div>
        </form>
      )}

      {tasks.length === 0 ? (
        <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.07] p-8 text-center space-y-3">
          <span
            className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
          >
            <CalendarClock className="w-6 h-6" />
          </span>
          <h2 className="font-display text-base font-semibold text-[#1A1C22] dark:text-[#F0F2F8]">
            Запланированных задач пока нет
          </h2>
          <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-sm mx-auto leading-relaxed">
            Создайте регулярное задание для ORETM AI — например, ежедневную утреннюю сводку новостей в 09:00 — и запускайте его в один клик.
          </p>
          <button
            type="button"
            onClick={applyNewsPreset}
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
            className="min-h-[40px] px-4 rounded-full text-xs font-semibold"
          >
            Создать: «Сводка новостей в 09:00»
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                    <span className="inline-flex items-center gap-1 font-medium tabular-nums">
                      <Clock
                        className="w-3.5 h-3.5"
                        style={{ color: 'var(--m3-accent)' }}
                      />
                      {FREQUENCY_LABELS[task.frequency]} · {task.time}
                    </span>
                    {task.lastRunAt && (
                      <span className="opacity-80">
                        · Запускалось{' '}
                        {new Date(task.lastRunAt).toLocaleTimeString('ru-RU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-[15.5px] font-semibold text-[#111318] dark:text-[#F0F2F8] mt-1">
                    {task.title}
                  </h3>
                </div>

                {/* Material You Switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={task.enabled}
                  aria-label={`Переключить задачу ${task.title}`}
                  onClick={() => onToggleTask(task.id)}
                  style={
                    task.enabled
                      ? { backgroundColor: 'var(--m3-accent)' }
                      : undefined
                  }
                  className={`relative w-12 h-7 rounded-full shrink-0 transition-colors duration-200 ${
                    task.enabled ? '' : 'bg-[#D3D8E4] dark:bg-[#353947]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white dark:bg-[#121318] shadow transition-transform duration-200 ${
                      task.enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <p className="text-[13.5px] leading-relaxed text-[#323746] dark:text-[#D5D9E6] bg-[#F5F7FC] dark:bg-[#222530] rounded-2xl p-3">
                {task.prompt}
              </p>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`Удалить задачу ${task.title}`}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-medium text-[#5A5F72] hover:text-[#D93025] dark:text-[#9FA4B5] dark:hover:text-[#F2B8B5] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Удалить</span>
                </button>

                <button
                  type="button"
                  onClick={() => onRunTaskNow(task)}
                  style={{
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold active:scale-[0.96] transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Запустить сейчас</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface ProjectsViewProps {
  projects: ProjectItem[];
  activeProjectId?: string;
  onBackToChat: () => void;
  onCreateProject: (name: string, description: string, instruction: string) => void;
  onDeleteProject: (id: string) => void;
  onStartProjectChat: (projectId: string) => void;
}

export function ProjectsView({
  projects,
  activeProjectId,
  onBackToChat,
  onCreateProject,
  onDeleteProject,
  onStartProjectChat,
}: ProjectsViewProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [instruction, setInstruction] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateProject(name.trim(), description.trim(), instruction.trim());
    setName('');
    setDescription('');
    setInstruction('');
    setShowCreate(false);
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-5 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToChat}
            aria-label="Назад к чату"
            className="w-10 h-10 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.94] transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F0F2F8]">
              Проекты
            </h1>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
              Рабочие пространства с собственными инструкциями ({projects.length})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          style={{
            backgroundColor: 'var(--m3-accent-container)',
            color: 'var(--m3-on-accent-container)',
          }}
          className="min-h-[40px] px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 active:scale-[0.96] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Создать</span>
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.07] dark:border-white/[0.08] p-4 space-y-3"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Название проекта (например, Мобильное приложение)"
            className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#1A1C22] dark:text-[#E6E1E5] focus:outline-none"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Краткое описание"
            className="w-full h-11 px-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#1A1C22] dark:text-[#E6E1E5] focus:outline-none"
          />
          <textarea
            rows={3}
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="Системный контекст проекта для ИИ..."
            className="w-full p-3.5 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#1A1C22] dark:text-[#E6E1E5] resize-none focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="min-h-[40px] px-4 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]"
            >
              Отмена
            </button>
            <button
              type="submit"
              style={{
                backgroundColor: 'var(--m3-accent)',
                color: 'var(--m3-on-accent)',
              }}
              className="min-h-[40px] px-5 rounded-full text-xs font-semibold"
            >
              Создать проект
            </button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.07] p-8 text-center space-y-2.5">
          <span
            className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
          >
            <FolderKanban className="w-6 h-6" />
          </span>
          <h2 className="font-display text-base font-semibold text-[#1A1C22] dark:text-[#F0F2F8]">
            Проектов пока нет
          </h2>
          <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-sm mx-auto leading-relaxed">
            Создавайте проекты со своими правилами и контекстом, чтобы быстро переключаться между задачами.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((proj) => {
            const isActive = proj.id === activeProjectId;
            return (
              <div
                key={proj.id}
                className="rounded-[24px] bg-white dark:bg-[#1A1C24] border border-black/[0.06] dark:border-white/[0.07] p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-[15.5px] font-semibold text-[#1A1C22] dark:text-[#F0F2F8] truncate">
                      {proj.name}
                    </h3>
                    {proj.description && (
                      <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
                        {proj.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(proj.id)}
                    aria-label={`Удалить проект ${proj.name}`}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] hover:text-[#D93025] dark:hover:text-[#F2B8B5] hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {proj.instruction && (
                  <p className="text-xs text-[#323746] dark:text-[#B5B8C5] bg-[#F5F7FC] dark:bg-[#222530] rounded-2xl p-3 line-clamp-3">
                    {proj.instruction}
                  </p>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => onStartProjectChat(proj.id)}
                    style={{
                      backgroundColor: isActive
                        ? 'var(--m3-accent)'
                        : 'var(--m3-accent-container)',
                      color: isActive
                        ? 'var(--m3-on-accent)'
                        : 'var(--m3-on-accent-container)',
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold active:scale-[0.96] transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{isActive ? 'Активный проект · Чат' : 'Начать чат в проекте'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
