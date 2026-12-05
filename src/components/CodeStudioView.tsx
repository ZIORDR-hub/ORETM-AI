import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { CodeDraft, CodeLanguage } from '../types/chat';
import { ORETMIK_COSTS } from '../utils/tokenEconomy';
import { OretmikBrandIcon } from './BrandIcons';

interface CodeStudioViewProps {
  draft: CodeDraft;
  onChangeDraft: (draft: CodeDraft) => void;
  onBackToChat: () => void;
  onAskAiForCode: (prompt: string) => Promise<string>;
  oretmikBalance?: number;
  onOpenStore?: () => void;
}

const STARTERS: Record<CodeLanguage, string> = {
  html: `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: system-ui, sans-serif;
      background: linear-gradient(135deg, #e3f2fd, #f8fbff);
      color: #10203a;
    }
    .card {
      background: #fff;
      padding: 24px 28px;
      border-radius: 24px;
      box-shadow: 0 12px 32px rgba(25, 118, 210, 0.12);
      text-align: center;
    }
    button {
      margin-top: 12px;
      padding: 10px 20px;
      border: 0;
      border-radius: 999px;
      background: #2b59c3;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <h2>ORETM Code Studio</h2>
    <p id="status">Готов к живому предпросмотру</p>
    <button onclick="document.getElementById('status').textContent = 'Кнопка сработала!'">Проверить JS</button>
  </div>
</body>
</html>`,
  css: `.card {
  padding: 24px;
  border-radius: 24px;
  background: linear-gradient(135deg, #2b59c3, #5d9df5);
  color: #ffffff;
  font-family: system-ui, sans-serif;
  box-shadow: 0 14px 30px rgba(43, 89, 195, 0.25);
}

.card h2 {
  margin: 0 0 8px;
}

.card button {
  margin-top: 12px;
  border: 0;
  border-radius: 999px;
  padding: 10px 18px;
  font-weight: 600;
  background: #ffffff;
  color: #10203a;
}`,
  javascript: `const items = ['Material You', 'OpenRouter', 'ORETM AI'];
items.forEach((item, index) => {
  console.log(\`\${index + 1}. \${item} готов к работе\`);
});

const sum = [10, 20, 30].reduce((a, b) => a + b, 0);
console.log('Итоговая сумма:', sum);`,
  python: `def greet_user(name: str) -> str:
    return f"Привет, {name}! Добро пожаловать в ORETM Code Studio."

for i in range(1, 4):
    print(f"Шаг {i}: выполнение кода")

print(greet_user("Разработчик"))`,
};

const FILE_EXTENSIONS: Record<CodeLanguage, string> = {
  html: 'index.html',
  css: 'styles.css',
  javascript: 'script.js',
  python: 'main.py',
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightSyntax(code: string, lang: CodeLanguage): string {
  const escaped = escapeHtml(code);

  if (lang === 'html') {
    return escaped
      .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span style="color:#6A9955">$1</span>')
      .replace(
        /(&lt;\/?)([a-zA-Z0-9-]+)([\s\S]*?)(\/?&gt;)/g,
        '<span style="color:#808080">$1</span><span style="color:#569CD6">$2</span><span style="color:#9CDCFE">$3</span><span style="color:#808080">$4</span>'
      );
  }

  if (lang === 'css') {
    return escaped
      .replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color:#6A9955">$1</span>')
      .replace(
        /([a-zA-Z-]+)(\s*:)/g,
        '<span style="color:#9CDCFE">$1</span>$2'
      )
      .replace(
        /(#[0-9a-fA-F]{3,8}|\b\d+(?:px|rem|em|%|vh|vw|s|ms)?\b)/g,
        '<span style="color:#B5CEA8">$1</span>'
      );
  }

  // JS or Python
  const kwPattern =
    lang === 'python'
      ? /\b(def|class|return|if|elif|else|for|while|in|import|from|as|try|except|with|True|False|None|pass|break|continue|lambda|async|await)\b/g
      : /\b(const|let|var|function|return|if|else|for|while|switch|case|break|import|export|from|async|await|try|catch|new|class|true|false|null|undefined)\b/g;

  const commentPattern =
    lang === 'python' ? /(#.*$)/gm : /(\/\/.*$|\/\*[\s\S]*?\*\/)/gm;

  return escaped
    .replace(commentPattern, '<span style="color:#6A9955">$1</span>')
    .replace(
      /(&quot;.*?&quot;|&#39;.*?&#39;|'.*?'|".*?"|`[^`]*`)/g,
      '<span style="color:#CE9178">$1</span>'
    )
    .replace(kwPattern, '<span style="color:#C586C0">$1</span>')
    .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span style="color:#B5CEA8">$1</span>');
}

function buildLivePreviewSrcDoc(code: string, lang: CodeLanguage): string {
  if (lang === 'html') {
    return code;
  }
  if (lang === 'css') {
    return `<!doctype html>
<html>
<head><meta charset="utf-8" /><style>${code}</style></head>
<body style="margin:24px;font-family:system-ui,sans-serif;background:#f7f9fd;">
  <div class="card">
    <h2>ORETM CSS Preview</h2>
    <p>Этот демонстрационный блок стилизован вашим CSS-кодом.</p>
    <button type="button">Действие</button>
  </div>
</body>
</html>`;
  }
  if (lang === 'javascript') {
    const safeCode = code.replace(/<\/script>/gi, '<\\/script>');
    return `<!doctype html>
<html>
<head><meta charset="utf-8" />
<style>
  body { margin:0; padding:16px; font-family: ui-monospace, Menlo, monospace; font-size:13px; background:#0f1219; color:#e6e8f0; }
  .line { padding:4px 0; border-bottom:1px solid rgba(255,255,255,0.06); white-space:pre-wrap; }
  .err { color:#ff8a80; }
</style>
</head>
<body>
  <div id="out"></div>
  <script>
    const out = document.getElementById('out');
    const append = (txt, isErr) => {
      const d = document.createElement('div');
      d.className = isErr ? 'line err' : 'line';
      d.textContent = txt;
      out.appendChild(d);
    };
    console.log = (...args) => append(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '), false);
    console.error = (...args) => append(args.join(' '), true);
    window.onerror = (msg) => append('Ошибка: ' + msg, true);
    try {
      ${safeCode}
    } catch (e) {
      append('Ошибка: ' + (e && e.message ? e.message : String(e)), true);
    }
  </script>
</body>
</html>`;
  }
  return '';
}

export function CodeStudioView({
  draft,
  onChangeDraft,
  onBackToChat,
  onAskAiForCode,
  oretmikBalance = 0,
  onOpenStore,
}: CodeStudioViewProps) {
  const [tab, setTab] = useState<'editor' | 'preview'>(
    draft.language === 'html' ? 'preview' : 'editor'
  );
  const [copied, setCopied] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiRunning, setIsAiRunning] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [pythonOutput, setPythonOutput] = useState<string | null>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const highlightedHtml = useMemo(
    () => highlightSyntax(draft.code, draft.language),
    [draft.code, draft.language]
  );

  const lineCount = useMemo(
    () => Math.max(1, draft.code.split('\n').length),
    [draft.code]
  );

  const srcDoc = useMemo(
    () => buildLivePreviewSrcDoc(draft.code, draft.language),
    [draft.code, draft.language]
  );

  const handleSyncScroll = () => {
    if (preRef.current && textareaRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handleLanguageChange = (lang: CodeLanguage) => {
    const isStarter = Object.values(STARTERS).some(
      (s) => s.trim() === draft.code.trim()
    );
    onChangeDraft({
      language: lang,
      code: !draft.code.trim() || isStarter ? STARTERS[lang] : draft.code,
      filename: FILE_EXTENSIONS[lang],
    });
    setPythonOutput(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draft.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore
    }
  };

  const handleDownload = () => {
    const blob = new Blob([draft.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = draft.filename || FILE_EXTENSIONS[draft.language];
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleRunAiAssist = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = aiPrompt.trim();
    if (!q || isAiRunning) return;
    setIsAiRunning(true);
    setAiError(null);
    try {
      const reply = await onAskAiForCode(
        `Язык: ${draft.language}. Вот текущий код:\n\`\`\`${draft.language}\n${draft.code}\n\`\`\`\nЗадача: ${q}\nВерни обновлённый рабочий код внутри блока \`\`\`${draft.language} ... \`\`\`.`
      );
      const codeMatch = /```[\w-]*\n([\s\S]*?)```/.exec(reply);
      if (codeMatch?.[1]) {
        onChangeDraft({ ...draft, code: codeMatch[1].trim() });
        setAiPrompt('');
      } else if (reply.trim()) {
        onChangeDraft({ ...draft, code: reply.trim() });
        setAiPrompt('');
      }
    } catch (err) {
      setAiError(
        err instanceof Error && err.message.trim()
          ? err.message
          : 'Не удалось обновить код. 1 Оретмик возвращён на баланс.'
      );
    } finally {
      setIsAiRunning(false);
    }
  };

  const handleRunPythonSimulation = async () => {
    if (isAiRunning) return;
    setIsAiRunning(true);
    setTab('preview');
    setPythonOutput('Выполняем анализ и вывод Python через ORETM AI...');
    try {
      const reply = await onAskAiForCode(
        `Симулируй точный вывод в консоль (stdout) для этого Python-кода без лишних вступлений. Если есть ошибка — укажи её:\n\`\`\`python\n${draft.code}\n\`\`\``
      );
      setPythonOutput(reply);
    } catch (err) {
      setPythonOutput(
        err instanceof Error ? err.message : 'Не удалось выполнить проверку.'
      );
    } finally {
      setIsAiRunning(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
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
              Code Studio
            </h1>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
              Редактор кода с подсветкой и Live Preview
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onOpenStore && (
            <button
              type="button"
              onClick={onOpenStore}
              className="min-h-[40px] px-3 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.07] dark:border-white/[0.08] text-xs font-mono font-semibold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition tabular-nums"
              title="Открыть магазин Оретмиков"
            >
              <OretmikBrandIcon className="w-4 h-4 shrink-0" />
              <span>{oretmikBalance}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[40px] px-3.5 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.07] dark:border-white/[0.08] text-xs font-medium text-[#1A1C22] dark:text-[#E6E1E5] flex items-center gap-1.5 active:scale-[0.96] m3-transition whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent)' }} />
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
            onClick={handleDownload}
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
            className="min-h-[40px] px-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5 active:scale-[0.96] m3-transition whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Скачать</span>
          </button>
        </div>
      </div>

      {/* Language Selector + Code/Preview Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'html', label: 'HTML' },
              { id: 'css', label: 'CSS' },
              { id: 'javascript', label: 'JS' },
              { id: 'python', label: 'Python' },
            ] as const
          ).map((lang) => {
            const active = draft.language === lang.id;
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => handleLanguageChange(lang.id)}
                style={
                  active
                    ? {
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }
                    : undefined
                }
                className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold m3-transition whitespace-nowrap ${
                  active
                    ? 'shadow-xs'
                    : 'bg-white dark:bg-[#1E2028] border border-black/[0.07] dark:border-white/[0.08] text-[#323746] dark:text-[#D5D9E6]'
                }`}
              >
                {lang.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-full bg-[#E8EDF7] dark:bg-[#191B23] border border-black/[0.05] dark:border-white/[0.07]">
          <button
            type="button"
            onClick={() => setTab('editor')}
            className={`min-h-[36px] px-3.5 rounded-full text-xs font-medium flex items-center gap-1.5 m3-transition ${
              tab === 'editor'
                ? 'bg-white dark:bg-[#262B3A] text-[#111318] dark:text-[#F0F2F8] shadow-xs'
                : 'text-[#5A5F72] dark:text-[#9FA4B5]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Код</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (draft.language === 'python' && !pythonOutput) {
                void handleRunPythonSimulation();
              } else {
                setTab('preview');
              }
            }}
            className={`min-h-[36px] px-3.5 rounded-full text-xs font-medium flex items-center gap-1.5 m3-transition ${
              tab === 'preview'
                ? 'bg-white dark:bg-[#262B3A] text-[#111318] dark:text-[#F0F2F8] shadow-xs'
                : 'text-[#5A5F72] dark:text-[#9FA4B5]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live Preview</span>
          </button>
        </div>
      </div>

      {/* Main Editor / Preview Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Syntax Highlighted Editor */}
        <div
          className={`${
            tab === 'editor' ? 'block' : 'hidden lg:block'
          } rounded-[24px] overflow-hidden bg-[#12141B] border border-black/[0.15] dark:border-white/[0.1] shadow-sm`}
        >
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#191C26] border-b border-white/[0.08]">
            <span className="font-mono text-xs text-[#A8B1C6]">
              {draft.filename || FILE_EXTENSIONS[draft.language]}
            </span>
            <span className="font-mono text-[11px] text-[#7D8599] tabular-nums">
              {lineCount} строк
            </span>
          </div>

          <div className="relative flex h-[360px] sm:h-[420px] font-mono text-[13px] leading-[1.6]">
            {/* Line Numbers */}
            <div
              aria-hidden="true"
              className="select-none py-3.5 px-2.5 text-right text-[#565E73] bg-[#0F1117] border-r border-white/[0.06] overflow-hidden tabular-nums shrink-0"
            >
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>

            {/* Highlighted Layer + Editable Textarea */}
            <div className="relative flex-1 min-w-0 overflow-hidden">
              <pre
                ref={preRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 m-0 p-3.5 overflow-auto whitespace-pre text-[#E6E8F0] no-scrollbar"
                dangerouslySetInnerHTML={{ __html: `${highlightedHtml}\n` }}
              />
              <textarea
                ref={textareaRef}
                value={draft.code}
                onChange={(e) =>
                  onChangeDraft({ ...draft, code: e.target.value })
                }
                onScroll={handleSyncScroll}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Редактор исходного кода"
                className="relative z-10 w-full h-full m-0 p-3.5 bg-transparent text-transparent caret-white resize-none focus:outline-none overflow-auto whitespace-pre chat-scroll selection:bg-[var(--m3-accent-soft)]"
              />
            </div>
          </div>
        </div>

        {/* Live Preview Panel */}
        <div
          className={`${
            tab === 'preview' ? 'block' : 'hidden lg:block'
          } rounded-[24px] overflow-hidden bg-white dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.09] flex flex-col`}
        >
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#F4F7FC] dark:bg-[#222531] border-b border-black/[0.06] dark:border-white/[0.07]">
            <span className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8] flex items-center gap-1.5">
              {draft.language === 'python' ? (
                <Terminal className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent)' }} />
              ) : (
                <Play className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent)' }} />
              )}
              <span>
                {draft.language === 'python'
                  ? 'Вывод Python (ORETM AI)'
                  : 'Живой предпросмотр'}
              </span>
            </span>

            {draft.language === 'python' && (
              <button
                type="button"
                disabled={isAiRunning}
                onClick={handleRunPythonSimulation}
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="h-7 px-3 rounded-full text-[11px] font-semibold active:scale-[0.96] m3-transition disabled:opacity-60"
              >
                {isAiRunning ? 'Запуск...' : `Запустить · ${ORETMIK_COSTS.codeStudio} Ор.`}
              </button>
            )}
          </div>

          {draft.language === 'python' ? (
            <div className="h-[360px] sm:h-[420px] p-4 bg-[#0F1219] text-[#E6E8F0] font-mono text-[13px] leading-relaxed overflow-auto chat-scroll whitespace-pre-wrap">
              {pythonOutput ||
                'Нажмите «Запустить», чтобы ORETM AI выполнил и вывел результат Python-скрипта.'}
            </div>
          ) : (
            <iframe
              title="Live Preview"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className="w-full h-[360px] sm:h-[420px] bg-white border-0"
            />
          )}
        </div>
      </div>

      {aiError && (
        <div className="rounded-2xl bg-[#FDECEA] dark:bg-[#49181C]/90 border border-[#D93025]/25 px-4 py-2.5 text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6]">
          {aiError}
        </div>
      )}

      {/* AI Code Assistant Bar */}
      <form
        onSubmit={handleRunAiAssist}
        className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] p-2.5 flex items-center gap-2"
      >
        <Sparkles
          className="w-4 h-4 ml-2 shrink-0"
          style={{ color: 'var(--m3-accent)' }}
        />
        <input
          type="text"
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
          placeholder="Попросите ИИ изменить, украсить или исправить код..."
          className="flex-1 min-w-0 h-10 bg-transparent text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#7B8194] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!aiPrompt.trim() || isAiRunning}
          style={{
            backgroundColor: 'var(--m3-accent)',
            color: 'var(--m3-on-accent)',
          }}
          className="min-h-[40px] px-4 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 active:scale-[0.96] m3-transition disabled:opacity-50"
        >
          {isAiRunning
            ? 'Пишем...'
            : `Обновить код · ${ORETMIK_COSTS.codeStudio} Ор.`}
        </button>
      </form>
    </div>
  );
}
