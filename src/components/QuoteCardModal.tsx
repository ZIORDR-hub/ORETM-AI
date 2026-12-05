import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Image as ImageIcon, Send, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ChatMessage } from '../types/chat';
import { ORETM_TRIO_LOGO } from '../utils/socialCredit';

interface QuoteCardModalProps {
  message: ChatMessage | null;
  onClose: () => void;
}

type CardThemeId = 'ziordr-dark' | 'material-sky' | 'berlin-night' | 'istanbul-sunset';

const CARD_THEMES: Array<{
  id: CardThemeId;
  label: string;
  bgStart: string;
  bgEnd: string;
  orbA: string;
  orbB: string;
  cardBg: string;
  cardBorder: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
}> = [
  {
    id: 'ziordr-dark',
    label: 'ZIORDR Dark',
    bgStart: '#0D111C',
    bgEnd: '#19223B',
    orbA: 'rgba(59, 130, 246, 0.34)',
    orbB: 'rgba(139, 92, 246, 0.28)',
    cardBg: 'rgba(18, 23, 38, 0.84)',
    cardBorder: 'rgba(255, 255, 255, 0.14)',
    textColor: '#F3F6FD',
    mutedColor: '#9AA8C7',
    accentColor: '#60A5FA',
  },
  {
    id: 'material-sky',
    label: 'Material Sky',
    bgStart: '#E8F0FE',
    bgEnd: '#D4E4FC',
    orbA: 'rgba(37, 99, 235, 0.22)',
    orbB: 'rgba(14, 165, 233, 0.2)',
    cardBg: 'rgba(255, 255, 255, 0.9)',
    cardBorder: 'rgba(37, 99, 235, 0.16)',
    textColor: '#111827',
    mutedColor: '#4B5563',
    accentColor: '#2563EB',
  },
  {
    id: 'berlin-night',
    label: 'Berlin Neon',
    bgStart: '#120F1D',
    bgEnd: '#231636',
    orbA: 'rgba(236, 72, 153, 0.3)',
    orbB: 'rgba(34, 211, 238, 0.24)',
    cardBg: 'rgba(22, 18, 36, 0.85)',
    cardBorder: 'rgba(244, 114, 182, 0.25)',
    textColor: '#FDF4FF',
    mutedColor: '#C4B5FD',
    accentColor: '#F472B6',
  },
  {
    id: 'istanbul-sunset',
    label: 'Istanbul Tea',
    bgStart: '#23110C',
    bgEnd: '#431912',
    orbA: 'rgba(245, 158, 11, 0.32)',
    orbB: 'rgba(239, 68, 68, 0.25)',
    cardBg: 'rgba(36, 17, 13, 0.85)',
    cardBorder: 'rgba(251, 191, 36, 0.25)',
    textColor: '#FFFBEB',
    mutedColor: '#FDE68A',
    accentColor: '#FBBF24',
  },
];

function cleanMarkdownForQuoteCard(raw: string): string {
  return raw
    .replace(/```oretm_(?:map|music|shopping)[\s\S]*?```/gi, '')
    .replace(/```[\s\S]*?```/g, (block) =>
      block.replace(/^```[^\n]*\n?/, '').replace(/```$/, '')
    )
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapParagraphLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      if (lines.length > 0 && lines[lines.length - 1] !== '') {
        lines.push('');
      }
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export function QuoteCardModal({ message, onClose }: QuoteCardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [themeId, setThemeId] = useState<CardThemeId>('ziordr-dark');
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  const cleanedQuote = useMemo(
    () => (message ? cleanMarkdownForQuoteCard(message.text) : ''),
    [message]
  );

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLogoImg(img);
    img.onerror = () => setLogoImg(null);
    img.src = ORETM_TRIO_LOGO;
  }, []);

  useEffect(() => {
    if (!message) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [message, onClose]);

  useEffect(() => {
    if (!message || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1080;
    const height = 1350;
    canvas.width = width;
    canvas.height = height;

    const theme = CARD_THEMES.find((t) => t.id === themeId) ?? CARD_THEMES[0];

    // Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, theme.bgStart);
    bgGrad.addColorStop(1, theme.bgEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Ambient Orbs
    const orb1 = ctx.createRadialGradient(200, 220, 20, 200, 220, 440);
    orb1.addColorStop(0, theme.orbA);
    orb1.addColorStop(1, 'transparent');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, width, height);

    const orb2 = ctx.createRadialGradient(890, 1100, 20, 890, 1100, 460);
    orb2.addColorStop(0, theme.orbB);
    orb2.addColorStop(1, 'transparent');
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, width, height);

    // Inner Card Surface
    const padX = 76;
    const padY = 86;
    const cardW = width - padX * 2;
    const cardH = height - padY * 2;

    ctx.save();
    drawRoundedRect(ctx, padX, padY, cardW, cardH, 52);
    ctx.fillStyle = theme.cardBg;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = theme.cardBorder;
    ctx.stroke();
    ctx.restore();

    // Header: Logo + ORETM AI
    const innerX = padX + 64;
    const innerW = cardW - 128;
    const headerY = padY + 62;

    if (logoImg) {
      ctx.save();
      drawRoundedRect(ctx, innerX, headerY, 84, 84, 24);
      ctx.clip();
      ctx.drawImage(logoImg, innerX, headerY, 84, 84);
      ctx.restore();
    } else {
      ctx.save();
      drawRoundedRect(ctx, innerX, headerY, 84, 84, 24);
      ctx.fillStyle = theme.accentColor;
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = theme.textColor;
    ctx.font = '700 40px system-ui, -apple-system, sans-serif';
    ctx.fillText('ORETM AI', innerX + 108, headerY + 38);

    ctx.fillStyle = theme.mutedColor;
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    const subTag = message.modelUsed ? `${message.modelUsed} · Карточка цитаты` : 'Карточка цитаты';
    ctx.fillText(subTag, innerX + 108, headerY + 74);

    // Decorative Quote Mark
    ctx.fillStyle = theme.accentColor;
    ctx.globalAlpha = 0.26;
    ctx.font = '800 130px Georgia, serif';
    ctx.fillText('“', innerX - 6, headerY + 210);
    ctx.globalAlpha = 1;

    // Quote Body Text with dynamic font sizing
    const quoteText = cleanedQuote || 'Ответ ORETM AI';
    const bodyTop = headerY + 215;
    const bodyMaxH = cardH - 390;

    let fontSize = quoteText.length < 180 ? 44 : quoteText.length < 420 ? 36 : 30;
    let lineHeight = Math.round(fontSize * 1.42);
    let wrappedLines: string[] = [];

    for (let attempt = 0; attempt < 5; attempt++) {
      ctx.font = `500 ${fontSize}px system-ui, -apple-system, sans-serif`;
      wrappedLines = wrapParagraphLines(ctx, quoteText, innerW);
      if (wrappedLines.length * lineHeight <= bodyMaxH || fontSize <= 24) {
        break;
      }
      fontSize -= 4;
      lineHeight = Math.round(fontSize * 1.4);
    }

    const maxVisibleLines = Math.max(4, Math.floor(bodyMaxH / lineHeight));
    const displayLines = wrappedLines.slice(0, maxVisibleLines);
    if (wrappedLines.length > maxVisibleLines && displayLines.length > 0) {
      const last = displayLines[displayLines.length - 1];
      displayLines[displayLines.length - 1] = `${last.slice(0, Math.max(0, last.length - 3))}...`;
    }

    ctx.fillStyle = theme.textColor;
    ctx.font = `500 ${fontSize}px system-ui, -apple-system, sans-serif`;
    let cursorY = bodyTop;
    for (const line of displayLines) {
      if (line) {
        ctx.fillText(line, innerX, cursorY);
      }
      cursorY += lineHeight;
    }

    // Footer Divider + Signature
    const footerY = padY + cardH - 74;
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(innerX, footerY - 46);
    ctx.lineTo(innerX + innerW, footerY - 46);
    ctx.stroke();

    ctx.fillStyle = theme.accentColor;
    ctx.font = '700 28px system-ui, -apple-system, sans-serif';
    ctx.fillText('@ziordr_studio', innerX, footerY);

    const dateLabel = new Date(message.createdAt || Date.now()).toLocaleDateString('ru-RU');
    ctx.fillStyle = theme.mutedColor;
    ctx.font = '500 24px system-ui, -apple-system, sans-serif';
    const rightText = `ZIORDR Studio · ${dateLabel}`;
    const rightW = ctx.measureText(rightText).width;
    ctx.fillText(rightText, innerX + innerW - rightW, footerY);
  }, [cleanedQuote, logoImg, message, themeId]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `oretm-quote-${Date.now()}.png`;
      a.click();
      setShareStatus('PNG-карточка сохранена!');
      window.setTimeout(() => setShareStatus(null), 2400);
    } catch {
      setShareStatus('Не удалось сохранить изображение.');
    }
  };

  const handleShareTelegram = async () => {
    const canvas = canvasRef.current;
    const excerpt = cleanedQuote.slice(0, 700);
    const shareText = `«${excerpt}${cleanedQuote.length > 700 ? '...' : ''}»\n\n— ORETM AI (@ziordr_studio)`;

    if (canvas && navigator.share) {
      try {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/png')
        );
        if (blob) {
          const file = new File([blob], 'oretm-quote.png', { type: 'image/png' });
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'Цитата ORETM AI',
              text: shareText,
              files: [file],
            });
            return;
          }
        }
      } catch {
        // Fallback to Telegram URL below
      }
    }

    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent('https://t.me/ziordr_studio')}&text=${encodeURIComponent(shareText)}`;
    const link = document.createElement('a');
    link.href = tgUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
    setShareStatus('Открыт обмен в Telegram!');
    window.setTimeout(() => setShareStatus(null), 2400);
  };

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm flex items-center justify-center p-3.5 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Карточка цитаты ORETM AI"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] bg-[#FAFBFD] dark:bg-[#1B1D26] border border-black/[0.08] dark:border-white/[0.1] p-4 sm:p-5 space-y-3.5 shadow-2xl max-h-[92dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 m3-icon-badge flex items-center justify-center shrink-0">
                  <ImageIcon className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                    Карточка цитаты
                  </h2>
                  <p className="text-[11.5px] text-[#5A5F72] dark:text-[#9FA4B5]">
                    Стильная PNG-открытка для Telegram и соцсетей
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#5A5F72] hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Card Theme Picker */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {CARD_THEMES.map((t) => {
                const active = t.id === themeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--m3-accent-container)',
                            color: 'var(--m3-on-accent-container)',
                            borderColor: 'var(--m3-accent)',
                          }
                        : undefined
                    }
                    className={`min-h-[36px] px-2.5 rounded-full border text-[11px] font-semibold truncate transition-all ${
                      active
                        ? 'shadow-2xs'
                        : 'bg-[#F2F4FA] dark:bg-[#232632] border-black/[0.06] dark:border-white/[0.08] text-[#323746] dark:text-[#D5D9E6]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Canvas Preview */}
            <div className="rounded-[22px] overflow-hidden border border-black/[0.08] dark:border-white/[0.1] bg-[#0D111C] shadow-inner">
              <canvas
                ref={canvasRef}
                className="w-full h-auto block max-h-[50dvh] object-contain mx-auto"
              />
            </div>

            {shareStatus && (
              <div className="rounded-2xl bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{shareStatus}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="min-h-[46px] rounded-full bg-[#EEF2FA] hover:bg-[#E1E8F6] dark:bg-[#252836] dark:hover:bg-[#2F3447] text-xs sm:text-sm font-semibold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition"
              >
                <Download className="w-4 h-4" />
                <span>Скачать PNG</span>
              </button>

              <button
                type="button"
                onClick={() => void handleShareTelegram()}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="min-h-[46px] rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.97] m3-transition"
              >
                <Send className="w-4 h-4" />
                <span>В Telegram</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
