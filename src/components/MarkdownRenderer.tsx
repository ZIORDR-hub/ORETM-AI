import React, { memo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Code2, Copy } from 'lucide-react';
import { useI18n } from '../i18n';

interface CodeBlockProps {
  language: string;
  code: string;
  onOpenInCodeStudio?: (code: string, language: string) => void;
}

const CODE_KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch',
  'case', 'break', 'continue', 'try', 'catch', 'finally', 'throw', 'new', 'class', 'extends',
  'import', 'export', 'from', 'default', 'async', 'await', 'type', 'interface', 'enum', 'as',
  'implements', 'public', 'private', 'protected', 'readonly', 'static', 'void', 'typeof',
  'instanceof', 'in', 'of', 'def', 'elif', 'pass', 'with', 'lambda', 'yield', 'global',
  'nonlocal', 'assert', 'del', 'raise', 'except', 'and', 'or', 'not', 'is', 'select', 'where',
  'insert', 'update', 'delete', 'create', 'table', 'join', 'inner', 'left', 'right', 'group',
  'order', 'by', 'limit', 'values', 'into', 'set', 'echo', 'fi', 'then', 'done', 'esac',
  'struct', 'fn', 'pub', 'mut', 'match', 'impl', 'package', 'func', 'defer', 'chan', 'go',
]);

const CODE_LITERALS = new Set([
  'true', 'false', 'null', 'undefined', 'NaN', 'Infinity', 'True', 'False', 'None', 'this', 'self',
]);

const CODE_TOKEN_REGEX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][\w-]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b(?=\s*\()|\b[A-Za-z_][A-Za-z0-9_]*\b|=>|===|!==|==|!=|<=|>=|&&|\|\||[{}()[\].,:;+\-*/%=<>!&|?])/g;

function highlightCodeToNodes(code: string, language: string): React.ReactNode[] {
  const lang = language.toLowerCase();
  const isMarkup = lang === 'html' || lang === 'xml' || lang === 'svg' || lang === 'jsx' || lang === 'tsx';
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  CODE_TOKEN_REGEX.lastIndex = 0;
  while ((match = CODE_TOKEN_REGEX.exec(code)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(code.slice(lastIndex, match.index));
    }
    const token = match[0];
    const nextChar = code[match.index + token.length];
    let color: string | undefined;

    if (token.startsWith('//') || token.startsWith('/*') || (token.startsWith('#') && !isMarkup && lang !== 'css')) {
      color = '#6F7A94';
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
      color = '#ECC48D';
    } else if (token.startsWith('<') && token.length > 1 && /[A-Za-z/]/.test(token[1])) {
      color = '#7FDBCA';
    } else if (/^\d/.test(token)) {
      color = '#F78C6C';
    } else if (CODE_KEYWORDS.has(token)) {
      color = '#C792EA';
    } else if (CODE_LITERALS.has(token)) {
      color = '#FF869A';
    } else if (/[A-Za-z_]/.test(token[0]) && nextChar === '(') {
      color = '#82AAFF';
    } else if (/^(=>|===|!==|==|!=|<=|>=|&&|\|\||[=+\-*/%<>!&|?])$/.test(token)) {
      color = '#89DDFF';
    }

    if (color) {
      nodes.push(
        <span key={key++} style={{ color }}>
          {token}
        </span>
      );
    } else {
      nodes.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < code.length) {
    nodes.push(code.slice(lastIndex));
  }
  return nodes;
}

function CodeBlock({ language, code, onOpenInCodeStudio }: CodeBlockProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const langBadge = (language || 'code').toUpperCase();
  const shouldHighlight = code.length <= 16000;

  return (
    <div
      dir="ltr"
      className="my-3 rounded-[20px] overflow-hidden bg-[#12141B] dark:bg-[#0E1015] border border-black/[0.12] dark:border-white/[0.1] shadow-[0_8px_24px_rgba(0,0,0,0.22)] text-left"
    >
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#1A1D27] dark:bg-[#161820] border-b border-white/[0.08]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]/80" />
          </div>
          <span className="font-mono text-[11.5px] font-semibold text-[#C9D1E3] tracking-wide truncate">
            {langBadge}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenInCodeStudio && (
            <button
              type="button"
              onClick={() => onOpenInCodeStudio(code, language)}
              style={{
                color: 'var(--m3-accent)',
                backgroundColor: 'color-mix(in srgb, var(--m3-accent) 14%, transparent)',
              }}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-full text-xs font-medium hover:brightness-110 active:scale-[0.97] m3-transition whitespace-nowrap shrink-0"
              aria-label="Code Studio"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Code Studio</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-full text-xs font-medium text-[#E3E5EC] bg-white/[0.07] hover:bg-white/[0.14] active:scale-[0.97] m3-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] whitespace-nowrap shrink-0"
            aria-label={t.copy}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" style={{ color: 'var(--accent-color)' }} />
                <span style={{ color: 'var(--accent-color)' }}>{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#B5B8C5]" />
                <span>{t.copy}</span>
              </>
            )}
          </button>
        </div>
      </div>
      <div className="overflow-x-auto p-4">
        <pre className="m-0 font-mono text-[13px] leading-[1.62] text-[#E6E8F0]">
          <code>{shouldHighlight ? highlightCodeToNodes(code, language) : code}</code>
        </pre>
      </div>
    </div>
  );
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

interface MarkdownRendererProps {
  content: string;
  fontSize?: 'small' | 'medium' | 'large';
  onOpenInCodeStudio?: (code: string, language: string) => void;
}

export const MarkdownRenderer = memo(function MarkdownRenderer({
  content,
  fontSize = 'medium',
  onOpenInCodeStudio,
}: MarkdownRendererProps) {
  const sizeClass =
    fontSize === 'small'
      ? 'text-[14px] leading-[1.58]'
      : fontSize === 'large'
      ? 'text-[17px] leading-[1.7]'
      : 'text-[15.5px] leading-[1.65]';

  return (
    <div
      className={`${sizeClass} text-[#1A1C22] dark:text-[#E6E1E5] tracking-[0.005em] break-words space-y-2.5`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="font-display text-xl font-semibold text-[#111318] dark:text-[#F2F4FA] mt-4 mb-2 first:mt-0 text-balance">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-display text-lg font-semibold text-[#111318] dark:text-[#F2F4FA] mt-4 mb-1.5 first:mt-0 text-balance">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-display text-base font-semibold text-[#1E222E] dark:text-[#E8ECF8] mt-3 mb-1 first:mt-0 text-balance">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="leading-[1.65] text-[#1A1C22] dark:text-[#E6E1E5]">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#0F1218] dark:text-[#F5F7FC]">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-[#323746] dark:text-[#D8DCE8]">
              {children}
            </em>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 space-y-1.5 marker:text-[var(--m3-accent-ink)]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 space-y-1.5 marker:text-[var(--m3-accent-ink)] marker:font-medium">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-[1.6] pl-0.5">{children}</li>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--m3-accent-ink)' }}
              className="underline decoration-current/45 underline-offset-3 hover:decoration-current transition-colors"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-2.5 rounded-2xl bg-[#EEF2FA] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08] px-4 py-2.5 text-[#363C4E] dark:text-[#D2D6E2]">
              {children}
            </blockquote>
          ),
          hr: () => (
            <hr className="my-4 border-black/[0.08] dark:border-white/[0.08]" />
          ),
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-[#F8FAFD] dark:bg-[#14161C]">
              <table className="w-full text-left text-sm border-collapse">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-black/[0.04] dark:bg-white/[0.04] text-[#111318] dark:text-[#F0F2F8] font-medium">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-3.5 py-2.5 border-b border-black/[0.08] dark:border-white/[0.08] whitespace-nowrap">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3.5 py-2 border-b border-black/[0.05] dark:border-white/[0.05] text-[#2B303E] dark:text-[#D8DCE6]">
              {children}
            </td>
          ),
          pre: ({ children }) => {
            if (
              React.isValidElement<{
                className?: string;
                children?: React.ReactNode;
              }>(children)
            ) {
              const className = children.props.className || '';
              const match = /language-([\w-]+)/.exec(className);
              const language = match ? match[1] : '';
              const rawCode = extractText(children.props.children).replace(
                /\n$/,
                ''
              );
              return (
                <CodeBlock
                  language={language}
                  code={rawCode}
                  onOpenInCodeStudio={onOpenInCodeStudio}
                />
              );
            }
            const fallbackCode = extractText(children).replace(/\n$/, '');
            return (
              <CodeBlock
                language=""
                code={fallbackCode}
                onOpenInCodeStudio={onOpenInCodeStudio}
              />
            );
          },
          code: ({ children }) => (
            <code className="font-mono text-[0.875em] bg-[#E8EEF8] dark:bg-[#282B36] text-[#1E429F] dark:text-[#C2E7FF] px-1.5 py-0.5 rounded-md">
              {children}
            </code>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});
