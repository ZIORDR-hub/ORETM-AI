import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  MessageSquare,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { KeepNote, NoteColor } from '../types/chat';

interface NotesViewProps {
  notes: KeepNote[];
  onBackToChat: () => void;
  onCreateNote: (title: string, content: string, color: NoteColor, pinned: boolean) => void;
  onUpdateNote: (id: string, patch: Partial<Pick<KeepNote, 'title' | 'content' | 'color' | 'pinned'>>) => void;
  onDeleteNote: (id: string) => void;
  onSendNoteToChat: (promptText: string) => void;
}

const NOTE_PALETTE: Record<
  NoteColor,
  { label: string; dot: string; cardClass: string }
> = {
  default: {
    label: 'Стандарт',
    dot: '#94A3B8',
    cardClass:
      'bg-white dark:bg-[#1B1D26] border-black/[0.08] dark:border-white/[0.08]',
  },
  sky: {
    label: 'Небо',
    dot: '#5D9DF5',
    cardClass:
      'bg-[#EAF3FF] dark:bg-[#192638] border-[#5D9DF5]/25 dark:border-[#5D9DF5]/30',
  },
  mint: {
    label: 'Мята',
    dot: '#34D399',
    cardClass:
      'bg-[#E8F8F1] dark:bg-[#162B24] border-[#10B981]/25 dark:border-[#34D399]/25',
  },
  sand: {
    label: 'Песок',
    dot: '#F59E0B',
    cardClass:
      'bg-[#FFF6E5] dark:bg-[#2B2416] border-[#F59E0B]/25 dark:border-[#FBBF24]/25',
  },
  lavender: {
    label: 'Лаванда',
    dot: '#8B5CF6',
    cardClass:
      'bg-[#F1EDFF] dark:bg-[#231E36] border-[#8B5CF6]/25 dark:border-[#A78BFA]/25',
  },
  coral: {
    label: 'Коралл',
    dot: '#F43F5E',
    cardClass:
      'bg-[#FFECEF] dark:bg-[#311B21] border-[#F43F5E]/25 dark:border-[#FB7185]/25',
  },
};

export function NotesView({
  notes,
  onBackToChat,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onSendNoteToChat,
}: NotesViewProps) {
  const [search, setSearch] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState<NoteColor>('default');
  const [pinned, setPinned] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editColor, setEditColor] = useState<NoteColor>('default');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }, [notes, search]);

  const pinnedNotes = useMemo(() => filtered.filter((n) => n.pinned), [filtered]);
  const otherNotes = useMemo(() => filtered.filter((n) => !n.pinned), [filtered]);

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    onCreateNote(title.trim(), content.trim(), color, pinned);
    setTitle('');
    setContent('');
    setColor('default');
    setPinned(false);
    setComposerOpen(false);
  };

  const startEdit = (note: KeepNote) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditColor(note.color);
  };

  const saveEdit = () => {
    if (!editingId) return;
    onUpdateNote(editingId, {
      title: editTitle.trim(),
      content: editContent.trim(),
      color: editColor,
    });
    setEditingId(null);
  };

  const formatChatPayload = (note: KeepNote, mode: 'summarize' | 'continue' | 'send') => {
    const body = [note.title, note.content].filter(Boolean).join('\n\n');
    if (mode === 'summarize') {
      return `Кратко перескажи и выдели главные мысли из моей заметки:\n\n${body}`;
    }
    if (mode === 'continue') {
      return `Продолжи и дополни мою заметку в том же стиле:\n\n${body}`;
    }
    return body;
  };

  const renderNoteCard = (note: KeepNote) => {
    const isEditing = editingId === note.id;
    const palette = NOTE_PALETTE[note.color] || NOTE_PALETTE.default;

    if (isEditing) {
      return (
        <div
          key={note.id}
          className={`rounded-[24px] border p-4 space-y-3 ${NOTE_PALETTE[editColor].cardClass} m3-transition`}
        >
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Заголовок"
            className="w-full bg-transparent font-display text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8] focus:outline-none"
          />
          <textarea
            rows={4}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            placeholder="Текст заметки..."
            className="w-full bg-transparent text-[14px] leading-relaxed text-[#1A1C22] dark:text-[#E6E1E5] resize-none focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              {(Object.keys(NOTE_PALETTE) as NoteColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setEditColor(c)}
                  aria-label={NOTE_PALETTE[c].label}
                  style={{ backgroundColor: NOTE_PALETTE[c].dot }}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    editColor === c
                      ? 'border-[#111318] dark:border-white scale-110'
                      : 'border-transparent opacity-75'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="min-h-[36px] px-3 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={saveEdit}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="min-h-[36px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Готово</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        key={note.id}
        className={`rounded-[24px] border p-4 flex flex-col justify-between gap-3 ${palette.cardClass} m3-transition`}
      >
        <div
          onClick={() => startEdit(note)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              startEdit(note);
            }
          }}
          className="cursor-pointer space-y-1.5 text-left focus:outline-none"
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8] leading-snug">
              {note.title || 'Без названия'}
            </h3>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUpdateNote(note.id, { pinned: !note.pinned });
              }}
              aria-label={note.pinned ? 'Открепить заметку' : 'Закрепить заметку'}
              title={note.pinned ? 'Открепить' : 'Закрепить'}
              className={`w-8 h-8 -mt-1 -mr-1 rounded-full flex items-center justify-center shrink-0 m3-transition ${
                note.pinned
                  ? 'bg-black/10 dark:bg-white/15 text-[var(--m3-accent)]'
                  : 'text-[#5A5F72] dark:text-[#9FA4B5] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Pin className={`w-4 h-4 ${note.pinned ? 'fill-current' : ''}`} />
            </button>
          </div>

          {note.content && (
            <p className="text-[13.5px] leading-relaxed text-[#2C3140] dark:text-[#D5D9E6] whitespace-pre-wrap line-clamp-6">
              {note.content}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSendNoteToChat(formatChatPayload(note, 'send'))}
              style={{
                backgroundColor: 'var(--m3-accent-container)',
                color: 'var(--m3-on-accent-container)',
              }}
              className="min-h-[34px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Отправить заметку в чат ORETM AI</span>
            </button>

            <button
              type="button"
              onClick={() => onSendNoteToChat(formatChatPayload(note, 'summarize'))}
              className="min-h-[34px] px-2.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[11.5px] font-medium text-[#323746] dark:text-[#D5D9E6] inline-flex items-center gap-1 active:scale-[0.96] m3-transition"
            >
              <Sparkles className="w-3 h-3" />
              <span>Пересказать</span>
            </button>

            <button
              type="button"
              onClick={() => onSendNoteToChat(formatChatPayload(note, 'continue'))}
              className="min-h-[34px] px-2.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[11.5px] font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.96] m3-transition"
            >
              Продолжить
            </button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">
            <span>{new Date(note.updatedAt).toLocaleDateString('ru-RU')}</span>
            <button
              type="button"
              onClick={() => onDeleteNote(note.id)}
              aria-label="Удалить заметку"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:text-[#D93025] dark:hover:text-[#F2B8B5] hover:bg-black/5 dark:hover:bg-white/10 m3-transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBackToChat}
            aria-label="Назад к чату"
            className="w-11 h-11 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.07] dark:border-white/[0.08] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.94] m3-transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
              Заметки
            </h1>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate tabular-nums">
              Блокнот в стиле Google Keep · {notes.length}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          style={{
            backgroundColor: 'var(--m3-accent)',
            color: 'var(--m3-on-accent)',
          }}
          className="min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 active:scale-[0.96] m3-transition shrink-0 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Заметка</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-[#6B7185] dark:text-[#8E93A6] absolute left-4 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по заметкам..."
          className="w-full h-11 pl-11 pr-10 rounded-full bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#7B8194] focus:outline-none focus:border-[var(--m3-accent)]"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Очистить поиск"
            className="absolute right-2.5 w-8 h-8 rounded-full flex items-center justify-center text-[#5A5F72]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick Keep Composer */}
      {composerOpen && (
        <form
          onSubmit={handleSaveNew}
          className={`rounded-[26px] border p-4 space-y-3 shadow-sm ${NOTE_PALETTE[color].cardClass} m3-transition`}
        >
          <div className="flex items-center justify-between gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Заголовок заметки"
              className="flex-1 bg-transparent font-display text-[15px] font-semibold text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#7B8194] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setPinned((p) => !p)}
              aria-label="Закрепить"
              className={`w-9 h-9 rounded-full flex items-center justify-center m3-transition ${
                pinned
                  ? 'bg-black/10 dark:bg-white/15 text-[var(--m3-accent)]'
                  : 'text-[#5A5F72] dark:text-[#9FA4B5]'
              }`}
            >
              <Pin className={`w-4 h-4 ${pinned ? 'fill-current' : ''}`} />
            </button>
          </div>

          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Запишите идею, список дел или черновик текста..."
            className="w-full bg-transparent text-[14px] leading-relaxed text-[#1A1C22] dark:text-[#E6E1E5] placeholder:text-[#7B8194] resize-none focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              {(Object.keys(NOTE_PALETTE) as NoteColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={NOTE_PALETTE[c].label}
                  style={{ backgroundColor: NOTE_PALETTE[c].dot }}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    color === c
                      ? 'border-[#111318] dark:border-white scale-110'
                      : 'border-transparent opacity-75'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="min-h-[38px] px-3.5 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]"
              >
                Закрыть
              </button>
              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="min-h-[38px] px-4 rounded-full text-xs font-semibold"
              >
                Сохранить
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Notes Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-[26px] bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] p-8 text-center space-y-2.5">
          <h2 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
            {search.trim() ? 'Заметки не найдены' : 'Заметок пока нет'}
          </h2>
          <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-sm mx-auto leading-relaxed">
            Создавайте заметки, закрепляйте важные сверху и отправляйте их в чат ORETM AI для пересказа или продолжения.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {pinnedNotes.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="px-1 text-xs font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                Закреплённые
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pinnedNotes.map(renderNoteCard)}
              </div>
            </section>
          )}

          {otherNotes.length > 0 && (
            <section className="space-y-2.5">
              {pinnedNotes.length > 0 && (
                <h2 className="px-1 text-xs font-semibold tracking-wide text-[#5A5F72] dark:text-[#9FA4B5]">
                  Другие заметки
                </h2>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {otherNotes.map(renderNoteCard)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
