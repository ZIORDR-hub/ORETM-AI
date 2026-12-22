import { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Maximize2,
  Minimize2,
  Sparkles,
  X,
} from 'lucide-react';
import { LiveArtifactData } from '../types/chat';

interface LiveArtifactCardProps {
  artifact: LiveArtifactData;
}

function renderHighlightedLine(line: string, lineIndex: number) {
  // Safe lightweight syntax highlighting via React spans (no raw HTML injection)
  const tokenRegex =
    /(\/\/.*$|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`|<\/?[a-zA-Z0-9-]+|\b(?:const|let|var|function|return|if|else|for|while|switch|case|break|async|await|import|export|from|class|new|true|false|null|undefined|try|catch|throw|document|window|Math)\b|\b\d+(?:\.\d+)?\b)/g;

  const parts: Array<{ text: string; kind: 'plain' | 'comment' | 'string' | 'tag' | 'keyword' | 'number' }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: line.slice(lastIndex, match.index), kind: 'plain' });
    }
    const token = match[0];
    let kind: 'plain' | 'comment' | 'string' | 'tag' | 'keyword' | 'number' = 'plain';
    if (token.startsWith('//') || token.startsWith('/*') || token.startsWith('<!--')) {
      kind = 'comment';
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
      kind = 'string';
    } else if (token.startsWith('<')) {
      kind = 'tag';
    } else if (/^\d/.test(token)) {
      kind = 'number';
    } else {
      kind = 'keyword';
    }
    parts.push({ text: token, kind });
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    parts.push({ text: line.slice(lastIndex), kind: 'plain' });
  }

  return (
    <div key={lineIndex} className="table-row">
      <span className="table-cell select-none pr-3.5 text-right text-[11px] text-slate-500/70 w-9 align-top">
        {lineIndex + 1}
      </span>
      <span className="table-cell whitespace-pre-wrap break-all">
        {parts.map((part, idx) => {
          if (part.kind === 'comment') {
            return (
              <span key={idx} className="text-slate-400 italic">
                {part.text}
              </span>
            );
          }
          if (part.kind === 'string') {
            return (
              <span key={idx} className="text-emerald-300">
                {part.text}
              </span>
            );
          }
          if (part.kind === 'tag') {
            return (
              <span key={idx} className="text-sky-300 font-medium">
                {part.text}
              </span>
            );
          }
          if (part.kind === 'keyword') {
            return (
              <span key={idx} className="text-violet-300 font-semibold">
                {part.text}
              </span>
            );
          }
          if (part.kind === 'number') {
            return (
              <span key={idx} className="text-amber-300">
                {part.text}
              </span>
            );
          }
          return (
            <span key={idx} className="text-slate-200">
              {part.text}
            </span>
          );
        })}
      </span>
    </div>
  );
}

export function LiveArtifactCard({ artifact }: LiveArtifactCardProps) {
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  const codeText = artifact.rawCode || artifact.html;
  const codeLines = useMemo(() => codeText.split('\n'), [codeText]);

  const langBadge =
    artifact.language === 'svg'
      ? 'SVG'
      : artifact.language === 'web'
      ? 'HTML+JS'
      : 'HTML5';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadHtml = () => {
    const slug =
      artifact.title
        .toLowerCase()
        .replace(/[^a-z0-9а-яё_-]+/gi, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40) || 'oretm-artifact';
    const blob = new Blob([artifact.html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const cardBody = (fullscreenMode: boolean) => (
    <div
      className={
        fullscreenMode
          ? 'w-full h-full flex flex-col bg-[#0F131D] text-slate-100 rounded-none sm:rounded-[24px] overflow-hidden border border-white/10 shadow-2xl'
          : 'mt-3 rounded-[22px] overflow-hidden border border-black/[0.08] dark:border-white/[0.11] bg-white dark:bg-[#161923] shadow-[0_8px_28px_rgba(15,23,42,0.08)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]'
      }
    >
      {/* Top Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b ${
          fullscreenMode
            ? 'bg-[#171C29] border-white/10'
            : 'bg-gradient-to-r from-[#F4F7FC] via-[#EEF3FC] to-[#F7F3FF] dark:from-[#1B1F2D] dark:via-[#1C2131] dark:to-[#221D31] border-black/[0.06] dark:border-white/[0.08]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border border-[var(--m3-accent)]/25 shadow-2xs"
            style={{
              backgroundColor: 'var(--m3-accent-container)',
              color: 'var(--m3-on-accent-container)',
            }}
          >
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={`text-[13px] font-bold truncate max-w-[180px] sm:max-w-[260px] ${
                  fullscreenMode ? 'text-white' : 'text-[#1A1C22] dark:text-[#F1F4FA]'
                }`}
              >
                {artifact.title}
              </span>
              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-400/30 shrink-0">
                {langBadge}
              </span>
            </div>
            <p
              className={`text-[11px] truncate ${
                fullscreenMode ? 'text-slate-400' : 'text-[#5A5F72] dark:text-[#9FA6BA]'
              }`}
            >
              Живой интерактивный Артефакт
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Mode Tabs */}
          <div
            className={`inline-flex p-0.5 rounded-xl border ${
              fullscreenMode
                ? 'bg-[#0F131D] border-white/10'
                : 'bg-black/[0.04] dark:bg-[#11141C] border-black/[0.06] dark:border-white/[0.08]'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] text-[11.5px] font-semibold m3-transition ${
                activeTab === 'preview'
                  ? 'bg-white dark:bg-[#252B3B] text-[#1A1C22] dark:text-white shadow-xs'
                  : fullscreenMode
                  ? 'text-slate-300 hover:text-white'
                  : 'text-[#5A5F72] dark:text-[#9FA6BA] hover:text-[#1A1C22] dark:hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Предпросмотр</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] text-[11.5px] font-semibold m3-transition ${
                activeTab === 'code'
                  ? 'bg-white dark:bg-[#252B3B] text-[#1A1C22] dark:text-white shadow-xs'
                  : fullscreenMode
                  ? 'text-slate-300 hover:text-white'
                  : 'text-[#5A5F72] dark:text-[#9FA6BA] hover:text-[#1A1C22] dark:hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Код</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            title="Копировать код"
            className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-xl text-[11.5px] font-semibold border m3-transition ${
              fullscreenMode
                ? 'bg-[#212737] hover:bg-[#2A3246] border-white/10 text-slate-100'
                : 'bg-white/90 hover:bg-white dark:bg-[#222736] dark:hover:bg-[#2B3144] border-black/[0.07] dark:border-white/[0.09] text-[#1A1C22] dark:text-[#E6E1E5]'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Скопировано' : 'Копировать'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadHtml}
            title="Скачать .html файл"
            className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-xl text-[11.5px] font-semibold border m3-transition ${
              fullscreenMode
                ? 'bg-[#212737] hover:bg-[#2A3246] border-white/10 text-slate-100'
                : 'bg-white/90 hover:bg-white dark:bg-[#222736] dark:hover:bg-[#2B3144] border-black/[0.07] dark:border-white/[0.09] text-[#1A1C22] dark:text-[#E6E1E5]'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">.html</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={fullscreenMode ? 'Свернуть Артефакт' : 'На весь экран'}
            title={fullscreenMode ? 'Свернуть' : 'Развернуть на весь экран'}
            className={`w-8 h-8 rounded-xl border flex items-center justify-center m3-transition ${
              fullscreenMode
                ? 'bg-[#212737] hover:bg-[#2A3246] border-white/10 text-slate-100'
                : 'bg-white/90 hover:bg-white dark:bg-[#222736] dark:hover:bg-[#2B3144] border-black/[0.07] dark:border-white/[0.09] text-[#1A1C22] dark:text-[#E6E1E5]'
            }`}
          >
            {fullscreenMode ? <X className="w-4 h-4" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Viewport */}
      {activeTab === 'preview' ? (
        <div
          className={`relative w-full bg-[#0F172A] ${
            fullscreenMode ? 'flex-1 min-h-0' : 'h-[360px] sm:h-[430px]'
          }`}
        >
          <iframe
            title={artifact.title}
            srcDoc={artifact.html}
            sandbox="allow-scripts"
            className="w-full h-full border-0 block bg-[#0F172A]"
          />
          {fullscreenMode && (
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="fixed bottom-5 right-5 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900/90 text-white border border-white/15 text-xs font-semibold shadow-lg hover:bg-slate-800"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Выйти из полноэкранного режима</span>
            </button>
          )}
        </div>
      ) : (
        <div
          className={`w-full overflow-auto bg-[#0D111A] text-slate-200 font-mono text-[12px] leading-[1.6] p-3.5 chat-scroll ${
            fullscreenMode ? 'flex-1 min-h-0' : 'max-h-[430px]'
          }`}
        >
          <div className="table w-full">
            {codeLines.map((line, i) => renderHighlightedLine(line, i))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {cardBody(false)}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Артефакт: ${artifact.title}`}
          className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-md p-0 sm:p-4 flex items-center justify-center"
        >
          <div className="w-full h-full max-w-6xl">{cardBody(true)}</div>
        </div>
      )}
    </>
  );
}
