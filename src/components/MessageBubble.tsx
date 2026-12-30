import { memo, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bookmark,
  Brain,
  Check,
  ChevronDown,
  Clapperboard,
  Copy,
  Download,
  FileText,
  Film,
  Forward,
  Globe,
  Image as ImageIcon,
  Info,
  MapPin,
  MoreVertical,
  Music,
  Pencil,
  RotateCw,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
  Volume2,
  X,
  ZoomIn,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getLanguageMeta, useI18n } from '../i18n';
import { getFeatureI18n } from '../i18n/featureTranslations';
import type {
  AnimationEffectOption,
  BubbleStyleOption,
  ChatMessage,
  DesignSystemOption,
  LoadingStyleOption,
  RefreshRateOption,
  ReplyAnimationOption,
  ResponseLanguage,
  SendAnimationOption,
  VoiceDictionaryEntry,
  VoiceModelOption,
  VoicePersonaId,
} from '../types/chat';
import {
  getMotionDurationSeconds,
  getMotionEaseTuple,
} from '../utils/appearanceEngine';
import {
  speakUtteranceWithPersona,
  stopAllVoiceAudio,
} from '../utils/voicePersonas';
import {
  extractLiveArtifactFromText,
  stripPrimaryArtifactBlockForSummary,
} from '../utils/chatArtifacts';
import { resolveHeaderPersonaMeta } from '../utils/deepThinking';
import { LensIcon } from './LensIcon';
import { LiveArtifactCard } from './LiveArtifactCard';
import { MarkdownRenderer } from './MarkdownRenderer';
import { OretmLogo } from './OretmLogo';
import {
  SmartGifPlayerCard,
  SmartMapCard,
  SmartMusicCardList,
  SmartShoppingCardList,
} from './SmartModeCards';

function SourceCardItem({
  source,
  domain,
}: {
  source: { uri: string; title: string };
  domain: string;
}) {
  const [faviconFailed, setFaviconFailed] = useState(false);
  const displayTitle =
    source.title && source.title.trim() && source.title.trim() !== domain
      ? source.title.trim()
      : domain;

  return (
    <a
      href={source.uri}
      target="_blank"
      rel="noopener noreferrer"
      title={`${displayTitle} (${domain})`}
      className="group rounded-2xl px-3 py-2.5 bg-[#F4F7FC] hover:bg-[#E7EEF9] dark:bg-[#232633] dark:hover:bg-[#2C3042] border border-black/[0.06] dark:border-white/[0.08] flex items-center gap-2.5 min-h-[50px] active:scale-[0.98] m3-transition"
    >
      <span className="w-8 h-8 rounded-xl bg-white dark:bg-[#191C26] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center shrink-0 overflow-hidden">
        {!faviconFailed ? (
          <img
            src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`}
            alt={domain}
            referrerPolicy="no-referrer"
            onError={() => setFaviconFailed(true)}
            className="w-4 h-4 object-contain"
          />
        ) : (
          <Globe className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[12.5px] font-semibold text-[#111318] dark:text-[#F0F2F8] truncate leading-snug">
          {displayTitle}
        </div>
        <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate leading-tight mt-0.5">
          {domain}
        </div>
      </div>
      <ArrowUpRight className="w-4 h-4 shrink-0 text-[#5A5F72] dark:text-[#9FA4B5] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
    </a>
  );
}

interface MessageBubbleProps {
  message: ChatMessage;
  isStreaming?: boolean;
  isImageGenerating?: boolean;
  fontSize?: 'small' | 'medium' | 'large';
  voiceRate?: number;
  voicePitch?: number;
  voicePersona?: VoicePersonaId;
  voiceModel?: VoiceModelOption;
  voiceLanguage?: 'auto' | ResponseLanguage;
  voiceDictionary?: VoiceDictionaryEntry[];
  designSystem?: DesignSystemOption;
  bubbleStyle?: BubbleStyleOption;
  loadingStyle?: LoadingStyleOption;
  sendAnimation?: SendAnimationOption;
  replyAnimation?: ReplyAnimationOption;
  refreshRateHz?: RefreshRateOption;
  animationEffect?: AnimationEffectOption;
  glassBlur?: boolean;
  glowEffect?: boolean;
  prettyEffects?: boolean;
  onRetry?: (errorType?: 'chat' | 'image' | 'video' | 'gif') => void;
  onSaveToLibrary?: (text: string) => void;
  onOpenInCodeStudio?: (code: string, language: string) => void;
  onEditUserMessage?: (messageId: string, nextText: string) => void;
  onResendUserMessage?: (messageId: string) => void;
  onForwardUserMessage?: (message: ChatMessage) => void;
  onDeleteUserMessage?: (messageId: string) => void;
  onOpenQuoteCard?: (message: ChatMessage) => void;
  onRegenerate?: (message: ChatMessage) => void;
  onTransformMessage?: (message: ChatMessage, mode: 'simplify' | 'elaborate') => void;
}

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

function formatBytes(
  bytes: number,
  units: { b: string; kb: string; mb: string }
): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} ${units.b}`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} ${units.kb}`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} ${units.mb}`;
}

function getDomainLabel(uri: string, fallback = 'Source'): string {
  try {
    return new URL(uri).hostname.replace(/^www\./, '');
  } catch {
    return fallback;
  }
}

function stripSmartJsonFences(text: string): string {
  if (!text) return '';
  return text
    .replace(/```oretm_(?:map|music|shopping)\b[\s\S]*?```/gi, '')
    .replace(/```oretm_(?:map|music|shopping)\b[\s\S]*$/gi, '')
    .trim();
}

function mergeSourcesWithTextLinks(
  existing: Array<{ uri: string; title: string }> | undefined,
  text: string,
  fallbackLabel: string
): Array<{ uri: string; title: string }> {
  const map = new Map<string, { uri: string; title: string }>();
  if (Array.isArray(existing)) {
    for (const s of existing) {
      if (s?.uri && !map.has(s.uri)) {
        map.set(s.uri, s);
      }
    }
  }
  if (text) {
    const mdRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
    let m: RegExpExecArray | null;
    while ((m = mdRegex.exec(text)) !== null) {
      const uri = m[2].trim().replace(/[.,;:!?)]+$/, '');
      if (!map.has(uri)) {
        map.set(uri, { uri, title: m[1].trim() || getDomainLabel(uri, fallbackLabel) });
      }
    }
    const bareRegex = /https?:\/\/[^\s<>()[\]"']+/g;
    while ((m = bareRegex.exec(text)) !== null) {
      const uri = m[0].trim().replace(/[.,;:!?)]+$/, '');
      if (!map.has(uri)) {
        map.set(uri, { uri, title: getDomainLabel(uri, fallbackLabel) });
      }
    }
  }
  return Array.from(map.values());
}

export const MessageBubble = memo(function MessageBubble({
  message,
  isStreaming = false,
  isImageGenerating = false,
  fontSize = 'medium',
  voiceRate = 1.0,
  voicePitch = 1.15,
  voicePersona = 'classic-woman',
  voiceModel = 'live',
  voiceLanguage = 'auto',
  voiceDictionary,
  designSystem = 'material-you',
  bubbleStyle = 'material-you',
  loadingStyle,
  sendAnimation = 'slide',
  replyAnimation = 'fade-slide',
  refreshRateHz = 60,
  animationEffect = 'soft',
  glassBlur = false,
  glowEffect = true,
  prettyEffects = true,
  onRetry,
  onSaveToLibrary,
  onOpenInCodeStudio,
  onEditUserMessage,
  onResendUserMessage,
  onForwardUserMessage,
  onDeleteUserMessage,
  onOpenQuoteCard,
  onRegenerate,
  onTransformMessage,
}: MessageBubbleProps) {
  const { language, t, languageMeta, isRtl } = useI18n();
  const f = getFeatureI18n(language);
  const motionDuration = getMotionDurationSeconds(refreshRateHz, animationEffect);
  const motionEase = getMotionEaseTuple(animationEffect, refreshRateHz);
  const showMessengerTail = bubbleStyle === 'messenger';
  const [copied, setCopied] = useState(false);
  const [savedLib, setSavedLib] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [sourcesExpanded, setSourcesExpanded] = useState(false);
  const [thinkingExpanded, setThinkingExpanded] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [userCopiedBadge, setUserCopiedBadge] = useState(false);
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [editDraft, setEditDraft] = useState(message.text);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; alt: string } | null>(
    null
  );
  const longPressTimerRef = useRef<number | null>(null);
  const pressStartRef = useRef<{ x: number; y: number } | null>(null);
  const isUser = message.role === 'user';
  const userTextSizeClass =
    fontSize === 'small'
      ? 'text-[14px]'
      : fontSize === 'large'
      ? 'text-[17px]'
      : 'text-[15.5px]';

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isUserMenuOpen && !lightboxImage) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsUserMenuOpen(false);
        setLightboxImage(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isUserMenuOpen, lightboxImage]);

  const cancelLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    pressStartRef.current = null;
  };

  const copyFallback = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        return document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleCopyMessage = async () => {
    if (!message.text) return;
    const ok = await copyFallback(message.text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSaveLib = () => {
    if (!message.text || !onSaveToLibrary) return;
    onSaveToLibrary(message.text);
    setSavedLib(true);
    window.setTimeout(() => setSavedLib(false), 1800);
  };

  const handleSpeak = () => {
    if (!message.text || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    if (isSpeaking) {
      stopAllVoiceAudio();
      setIsSpeaking(false);
      return;
    }
    const targetBcp47 =
      voiceLanguage === 'auto'
        ? languageMeta.bcp47
        : getLanguageMeta(voiceLanguage).bcp47;
    const ok = speakUtteranceWithPersona({
      text: message.text,
      bcp47: targetBcp47,
      rate: voiceRate,
      pitch: voicePitch,
      personaId: voicePersona,
      voiceModel,
      dictionary: voiceDictionary,
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
    setIsSpeaking(ok);
  };

  const handleShareText = async () => {
    if (!message.text) return;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'ORETM AI',
          text: message.text,
        });
        return;
      }
      const ok = await copyFallback(message.text);
      setShareNote(ok ? t.copied : null);
      window.setTimeout(() => setShareNote(null), 2000);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const ok = await copyFallback(message.text);
      setShareNote(ok ? t.copied : null);
      window.setTimeout(() => setShareNote(null), 2000);
    }
  };

  const handleDownloadImage = async (targetUrl?: string) => {
    const srcUrl = targetUrl || message.imageUrl;
    if (!srcUrl) return;
    const triggerDownload = (href: string, ext: string, shouldRevoke: boolean) => {
      const link = document.createElement('a');
      link.href = href;
      link.download = `oretm-ai-${message.createdAt}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (shouldRevoke) {
        window.setTimeout(() => URL.revokeObjectURL(href), 1200);
      }
    };
    try {
      let blob: Blob;
      if (srcUrl.startsWith('data:')) {
        blob = dataUrlToBlob(srcUrl);
      } else {
        const res = await fetch(srcUrl);
        if (!res.ok) throw new Error('Image fetch failed');
        blob = await res.blob();
      }
      const objectUrl = URL.createObjectURL(blob);
      const ext =
        blob.type.includes('jpeg') || message.imageMimeType?.includes('jpeg')
          ? 'jpg'
          : blob.type.includes('webp')
          ? 'webp'
          : 'png';
      triggerDownload(objectUrl, ext, true);
    } catch {
      triggerDownload(srcUrl, 'png', false);
    }
  };

  const handleShareImage = async () => {
    if (!message.imageUrl) return;
    try {
      const blob = dataUrlToBlob(message.imageUrl);
      const ext = message.imageMimeType?.includes('jpeg') ? 'jpg' : 'png';
      const file = new File([blob], `oretm-ai-${message.createdAt}.${ext}`, {
        type: blob.type || 'image/png',
      });

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'ORETM AI',
          text: message.imagePrompt || 'ORETM AI',
        });
        return;
      }

      if (navigator.share) {
        await navigator.share({
          title: 'ORETM AI',
          text: message.imagePrompt || 'ORETM AI',
        });
        return;
      }

      if (navigator.clipboard && 'ClipboardItem' in window) {
        await navigator.clipboard.write([
          new ClipboardItem({
            [blob.type || 'image/png']: blob,
          }),
        ]);
        setShareNote(t.copied);
        window.setTimeout(() => setShareNote(null), 2000);
        return;
      }

      setShareNote(t.download);
      window.setTimeout(() => setShareNote(null), 2200);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setShareNote(t.download);
      window.setTimeout(() => setShareNote(null), 2200);
    }
  };

  const lightboxOverlay = (
    <AnimatePresence>
      {lightboxImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImage.alt}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl flex items-center justify-between gap-3 pb-3"
          >
            <div className="min-w-0 text-xs font-medium text-white/85 truncate">
              {lightboxImage.alt}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleDownloadImage(lightboxImage.url)}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full text-xs font-semibold active:scale-[0.96] transition-transform"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.download}</span>
              </button>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center active:scale-[0.94] transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <motion.img
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            src={lightboxImage.url}
            alt={lightboxImage.alt}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[82dvh] rounded-[22px] object-contain shadow-2xl border border-white/10"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (isUser) {
    const hasAttachments = Array.isArray(message.attachments) && message.attachments.length > 0;

    const handleUserPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (isEditingUser) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      cancelLongPress();
      pressStartRef.current = { x: e.clientX, y: e.clientY };
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTimerRef.current = null;
        pressStartRef.current = null;
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(12);
        }
        setIsUserMenuOpen(true);
      }, 400);
    };

    const handleUserPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!longPressTimerRef.current || !pressStartRef.current) return;
      const dist = Math.hypot(
        e.clientX - pressStartRef.current.x,
        e.clientY - pressStartRef.current.y
      );
      if (dist > 10) {
        cancelLongPress();
      }
    };

    const handleCopyUserMessage = async () => {
      const textToCopy =
        message.text || message.attachments?.map((a) => a.name).join(', ') || '';
      if (textToCopy) {
        await copyFallback(textToCopy);
        setUserCopiedBadge(true);
        window.setTimeout(() => setUserCopiedBadge(false), 1800);
      }
      setIsUserMenuOpen(false);
    };

    const handleSubmitEdit = () => {
      const trimmed = editDraft.trim();
      if (!trimmed && !hasAttachments) return;
      setIsEditingUser(false);
      onEditUserMessage?.(message.id, trimmed);
    };

    const userMotionInitial =
      sendAnimation === 'none'
        ? { opacity: 1, y: 0, x: 0, scale: 1 }
        : sendAnimation === 'pop'
        ? { opacity: 0, scale: 0.9, y: 12, x: 0 }
        : sendAnimation === 'fade-scale'
        ? { opacity: 0, scale: 0.94, y: 0, x: 0 }
        : sendAnimation === 'glide'
        ? { opacity: 0, x: isRtl ? -18 : 18, y: 4, scale: 1 }
        : { opacity: 0, y: 14, x: 0, scale: 1 };

    const userTransition =
      sendAnimation === 'none'
        ? { duration: 0 }
        : sendAnimation === 'pop'
        ? { type: 'spring' as const, stiffness: 420, damping: 24 }
        : { duration: motionDuration, ease: motionEase };

    return (
      <>
        <motion.div
          initial={userMotionInitial}
          animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
          transition={userTransition}
          className="chat-msg-item m3-gpu flex flex-col items-end w-full gap-1"
        >
          <div className="flex items-end justify-end gap-1 w-full">
            {!isEditingUser && (
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(true)}
                aria-label={f.messageMenuLabel}
                title={f.messageMenuLabel}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B7185] dark:text-[#8E93A6] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] active:scale-[0.92] transition-all shrink-0 mb-0.5"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            )}

            <div
              onPointerDown={handleUserPointerDown}
              onPointerMove={handleUserPointerMove}
              onPointerUp={cancelLongPress}
              onPointerCancel={cancelLongPress}
              onPointerLeave={cancelLongPress}
              onContextMenu={(e) => {
                if (!isEditingUser) {
                  e.preventDefault();
                  setIsUserMenuOpen(true);
                }
              }}
              style={
                bubbleStyle === 'gradient' || bubbleStyle === 'cyberpunk'
                  ? undefined
                  : {
                      backgroundColor:
                        bubbleStyle === 'glass' || designSystem === 'ios-liquid-glass'
                          ? 'color-mix(in srgb, var(--m3-accent-container) 82%, transparent)'
                          : 'var(--m3-accent-container)',
                      color: 'var(--m3-on-accent-container)',
                    }
              }
              className={`relative ${
                isEditingUser ? 'w-full sm:max-w-[82%]' : 'max-w-[82%] sm:max-w-[75%]'
              } m3-user-bubble ${prettyEffects ? 'm3-pretty-card' : ''} ${
                glowEffect ? 'm3-glow-surface' : ''
              } border border-black/[0.06] dark:border-white/[0.1] px-4 py-3 ${userTextSizeClass} leading-[1.55] space-y-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.06)] dark:shadow-[0_2px_12px_rgba(0,0,0,0.18)] touch-pan-y select-text m3-transition`}
            >
              {showMessengerTail && !isEditingUser && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 12 14"
                  className={`pointer-events-none absolute bottom-0 w-3 h-3.5 ${
                    isRtl ? '-left-1.5 -scale-x-100' : '-right-1.5'
                  }`}
                >
                  <path
                    d="M0 0 C2 7 7 12 12 13.5 C6 14 2 12.5 0 10.5 Z"
                    fill="var(--m3-accent-container)"
                  />
                </svg>
              )}
              {hasAttachments && (
                <div className="flex flex-wrap gap-2">
                  {message.attachments!.map((att) => {
                    const isImg = att.mimeType.startsWith('image/');
                    const isVid = att.mimeType.startsWith('video/');
                    if (isImg && att.dataUrl) {
                      return (
                        <button
                          key={att.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLightboxImage({
                              url: att.dataUrl,
                              alt: att.name || 'ORETM AI',
                            });
                          }}
                          className="group relative rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 cursor-zoom-in block"
                        >
                          <img
                            src={att.dataUrl}
                            alt={att.name}
                            className="max-h-44 rounded-2xl object-cover"
                          />
                          <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <ZoomIn className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      );
                    }
                    if (isVid && att.dataUrl) {
                      return (
                        <video
                          key={att.id}
                          src={att.dataUrl}
                          controls
                          className="max-h-44 max-w-full rounded-2xl border border-black/10 dark:border-white/10"
                        />
                      );
                    }
                    return (
                      <div
                        key={att.id}
                        className="inline-flex items-center gap-2 rounded-xl bg-white/60 dark:bg-black/25 px-2.5 py-1.5 text-xs font-medium max-w-full"
                      >
                        {isVid ? (
                          <Film className="w-4 h-4 shrink-0" />
                        ) : (
                          <FileText className="w-4 h-4 shrink-0" />
                        )}
                        <span className="truncate max-w-[160px]">{att.name}</span>
                        {att.size > 0 && (
                          <span className="opacity-70 shrink-0">
                            {formatBytes(att.size, {
                              b: f.byteUnit,
                              kb: f.kbUnit,
                              mb: f.mbUnit,
                            })}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {isEditingUser ? (
                <div className="space-y-2.5">
                  <textarea
                    rows={3}
                    autoFocus
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setIsEditingUser(false);
                        setEditDraft(message.text);
                      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                        e.preventDefault();
                        handleSubmitEdit();
                      }
                    }}
                    className="w-full p-2.5 rounded-2xl bg-white/80 dark:bg-black/25 text-[#111318] dark:text-[#F0F2F8] border border-black/10 dark:border-white/15 text-[14.5px] leading-relaxed resize-y focus:outline-none"
                  />
                    <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingUser(false);
                        setEditDraft(message.text);
                      }}
                      className="min-h-[36px] px-3.5 rounded-full bg-white/75 dark:bg-black/25 text-xs font-medium text-[#111318] dark:text-[#F0F2F8]"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmitEdit}
                      style={{
                        backgroundColor: 'var(--m3-accent)',
                        color: 'var(--m3-on-accent)',
                      }}
                      className="min-h-[36px] px-4 rounded-full text-xs font-semibold shadow-xs"
                    >
                      {t.saveAndSend}
                    </button>
                  </div>
                </div>
              ) : (
                message.text && (
                  <div className="whitespace-pre-wrap break-words">{message.text}</div>
                )
              )}
            </div>
          </div>

          {userCopiedBadge && (
            <span className="text-[11px] font-medium text-[#5A5F72] dark:text-[#9FA4B5] px-2">
              {t.copied}
            </span>
          )}
        </motion.div>

        {/* User Message 5-Item Action Menu (Long Press 400ms / ⋮ Button) */}
        <AnimatePresence>
          {isUserMenuOpen && (
            <div
              className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4"
              role="dialog"
              aria-modal="true"
              aria-label={f.messageMenuLabel}
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                onClick={() => setIsUserMenuOpen(false)}
                className="fixed inset-0 bg-black/40 dark:bg-black/65 backdrop-blur-[2px]"
              />
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.96 }}
                transition={{ duration: motionDuration, ease: motionEase }}
                className="relative z-10 w-full max-w-xs rounded-[24px] bg-white dark:bg-[#1E212B] border border-black/[0.08] dark:border-white/[0.1] shadow-[0_18px_46px_rgba(15,23,42,0.18)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.58)] overflow-hidden p-2 space-y-1 m3-glass-surface"
              >
                <div className="px-3.5 py-2 border-b border-black/[0.05] dark:border-white/[0.07] mb-1">
                  <div className="text-[11px] font-semibold text-[#6B7185] dark:text-[#8E93A6]">
                    {f.yourMessageLabel}
                  </div>
                  <div className="text-xs text-[#111318] dark:text-[#F0F2F8] truncate mt-0.5">
                    {message.text.trim() || message.attachments?.[0]?.name || f.attachmentLabel}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    setEditDraft(message.text);
                    setIsEditingUser(true);
                  }}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl flex items-center gap-3 text-start text-[14px] font-medium text-[#111318] dark:text-[#F0F2F8] hover:bg-[#EEF2FA] dark:hover:bg-[#272B38] active:scale-[0.98] m3-transition"
                >
                  <Pencil className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                  <span>{t.editText}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyUserMessage}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl flex items-center gap-3 text-start text-[14px] font-medium text-[#111318] dark:text-[#F0F2F8] hover:bg-[#EEF2FA] dark:hover:bg-[#272B38] active:scale-[0.98] m3-transition"
                >
                  <Copy className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                  <span>{t.copy}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    onResendUserMessage?.(message.id);
                  }}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl flex items-center gap-3 text-start text-[14px] font-medium text-[#111318] dark:text-[#F0F2F8] hover:bg-[#EEF2FA] dark:hover:bg-[#272B38] active:scale-[0.98] m3-transition"
                >
                  <RotateCw className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                  <span>{t.resend}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    onForwardUserMessage?.(message);
                  }}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl flex items-center gap-3 text-start text-[14px] font-medium text-[#111318] dark:text-[#F0F2F8] hover:bg-[#EEF2FA] dark:hover:bg-[#272B38] active:scale-[0.98] m3-transition"
                >
                  <Forward className="w-4 h-4 shrink-0" style={{ color: 'var(--m3-accent)' }} />
                  <span>{t.forward}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    onDeleteUserMessage?.(message.id);
                  }}
                  className="w-full min-h-[44px] px-3.5 rounded-2xl flex items-center gap-3 text-start text-[14px] font-medium text-[#B3261E] dark:text-[#F2B8B5] hover:bg-[#FDECEA] dark:hover:bg-[#49181C]/70 active:scale-[0.98] m3-transition"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  <span>{t.deleteMsg}</span>
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
        {lightboxOverlay}
      </>
    );
  }

  if (message.isError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
        className="chat-msg-item flex justify-start w-full"
      >
        <div
          role="alert"
          className="w-full sm:max-w-[92%] rounded-[24px] rounded-bl-[8px] bg-[#FDECEA] dark:bg-[#49181C]/90 border border-[#D93025]/35 dark:border-[#F2B8B5]/35 px-4 py-3.5 text-[#8C1D18] dark:text-[#FFDAD6] shadow-[0_2px_12px_rgba(217,48,37,0.08)]"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#D93025] dark:text-[#F2B8B5]" />
            <div className="flex-1 min-w-0 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#B3261E] dark:text-[#F2B8B5]">
                ORETM AI
              </div>
              <p className="text-[14px] leading-relaxed break-words select-text">
                {message.text}
              </p>
              {onRetry && (
                <button
                  type="button"
                  onClick={() => onRetry(message.errorType)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#D93025]/12 hover:bg-[#D93025]/20 dark:bg-[#F2B8B5]/15 dark:hover:bg-[#F2B8B5]/25 text-xs font-medium text-[#8C1D18] dark:text-[#FFDAD6] active:scale-[0.96] m3-transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D93025] dark:focus-visible:ring-[#F2B8B5]"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{t.retry}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  const rawVisibleText = stripSmartJsonFences(message.text);
  const resolvedArtifact =
    message.artifactData ??
    (!isStreaming && rawVisibleText
      ? extractLiveArtifactFromText(rawVisibleText, {
          idSeed: message.id,
          artifactModeHint: message.artifactMode,
        })
      : null);
  const visibleMarkdownText =
    !isStreaming && resolvedArtifact
      ? stripPrimaryArtifactBlockForSummary(rawVisibleText)
      : rawVisibleText;
  const personaMeta = message.personaId
    ? resolveHeaderPersonaMeta(message.personaId)
    : null;
  const hasThinkingBlock =
    Boolean(message.isThinking) ||
    (Array.isArray(message.thinkingSteps) && message.thinkingSteps.length > 0);
  const mergedSources = mergeSourcesWithTextLinks(
    message.sources,
    rawVisibleText,
    f.sourceFallback
  );
  const hasSources = mergedSources.length > 0;
  const hasGif = Array.isArray(message.gifFrames) && message.gifFrames.length > 0;
  const isGifGenerating = message.modeTag === 'gif' && !hasGif && !message.text;

  const replyMotionInitial =
    replyAnimation === 'none'
      ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
      : replyAnimation === 'type-glow'
      ? { opacity: 0, y: 6, scale: 1, filter: 'blur(3px)' }
      : replyAnimation === 'pop'
      ? { opacity: 0, scale: 0.94, y: 8, filter: 'blur(0px)' }
      : replyAnimation === 'fade-scale'
      ? { opacity: 0, scale: 0.94, y: 0, filter: 'blur(0px)' }
      : { opacity: 0, y: 12, scale: 1, filter: 'blur(0px)' };

  const replyTransition =
    replyAnimation === 'none'
      ? { duration: 0 }
      : replyAnimation === 'pop'
      ? { type: 'spring' as const, stiffness: 420, damping: 24 }
      : { duration: motionDuration, ease: motionEase };

  const modeBadge = message.cameraModeLabel
    ? { label: `${f.aiCameraBadge} · ${message.cameraModeLabel}`, Icon: LensIcon }
    : message.modeTag === 'map'
    ? { label: f.aiMapBadge, Icon: MapPin }
    : message.modeTag === 'music'
    ? { label: f.musicBadge, Icon: Music }
    : message.modeTag === 'shopping'
    ? { label: f.shoppingBadge, Icon: ShoppingBag }
    : message.modeTag === 'gif'
    ? { label: f.gifBadge, Icon: Film }
    : null;

  return (
    <motion.div
      initial={replyMotionInitial}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      transition={replyTransition}
      className="chat-msg-item m3-gpu flex justify-start w-full"
    >
      <div
        className={`relative w-full sm:max-w-[92%] rounded-[24px] rounded-bl-[8px] m3-ai-surface m3-shell-card ${
          glassBlur ? 'm3-glass-surface' : ''
        } ${
          prettyEffects ? 'm3-pretty-card' : ''
        } bg-[#FFFFFF] dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_4px_18px_rgba(15,23,42,0.045)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.22)] m3-transition`}
      >
        {showMessengerTail && (
          <svg
            aria-hidden="true"
            viewBox="0 0 12 14"
            className={`pointer-events-none absolute bottom-0 w-3 h-3.5 text-[#FFFFFF] dark:text-[#1B1D26] ${
              isRtl ? '-right-1.5' : '-left-1.5 -scale-x-100'
            }`}
          >
            <path
              d="M0 0 C2 7 7 12 12 13.5 C6 14 2 12.5 0 10.5 Z"
              fill="currentColor"
            />
          </svg>
        )}
        <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <OretmLogo size={20} shape="standard" className="shrink-0" />
            <span className="font-display text-xs font-semibold tracking-wide text-[#5A5F72] dark:text-[#B5B8C5]">
              ORETM AI
            </span>
            {personaMeta && personaMeta.id !== 'standard' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[var(--m3-accent-container)] text-[var(--m3-on-accent-container)] border border-[var(--m3-accent)]/20">
                {personaMeta.label}
              </span>
            )}
          </div>

          {modeBadge && (
            <span
              style={{
                backgroundColor: 'var(--m3-accent-soft)',
                color: 'var(--m3-accent-ink)',
              }}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-xl text-[11px] font-semibold"
            >
              <modeBadge.Icon className="w-3 h-3" />
              <span>{modeBadge.label}</span>
            </span>
          )}
        </div>

        {/* Collapsible Deep Thinking / Reasoning Accordion */}
        {hasThinkingBlock && (
          <div className="mb-3 rounded-[18px] bg-[#F3F6FD] dark:bg-[#141721] border border-[var(--m3-accent)]/20 overflow-hidden">
            <button
              type="button"
              onClick={() => setThinkingExpanded((prev) => !prev)}
              aria-expanded={Boolean(message.isThinking || thinkingExpanded)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-start hover:bg-black/[0.03] dark:hover:bg-white/[0.03] m3-transition"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                    message.isThinking ? 'animate-pulse' : ''
                  }`}
                  style={{
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                  }}
                >
                  <Brain className="w-3.5 h-3.5" />
                </span>
                <span className="text-[12.5px] font-semibold text-[#1A1C22] dark:text-[#E8ECF4] truncate">
                  {message.isThinking
                    ? 'Ход размышлений и анализа...'
                    : `Ход размышлений (${
                        typeof message.thinkingDurationMs === 'number'
                          ? `${(message.thinkingDurationMs / 1000).toFixed(1)} сек.`
                          : 'готово'
                      })`}
                </span>
              </div>
              <ChevronDown
                className={`w-4 h-4 shrink-0 text-[#5A5F72] dark:text-[#9FA4B5] transition-transform duration-200 ${
                  message.isThinking || thinkingExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {(message.isThinking || thinkingExpanded) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-3.5 pb-3 pt-1 space-y-1.5 border-t border-black/[0.05] dark:border-white/[0.06]">
                    {(message.thinkingSteps ?? []).map((step, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-[12px] leading-snug">
                        <span
                          className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                            message.isThinking && idx === (message.thinkingSteps?.length ?? 1) - 1
                              ? 'animate-ping'
                              : ''
                          }`}
                          style={{ backgroundColor: 'var(--m3-accent)' }}
                        />
                        <span className="text-[#4B5266] dark:text-[#AEB5C9]">{step}</span>
                      </div>
                    ))}
                    {!message.isThinking && message.thinkingSummary && (
                      <p className="text-[11.5px] text-[#5A5F72] dark:text-[#8E95AA] pt-1">
                        {message.thinkingSummary}
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* GIF / Image / Video / Smart Cards / Text Output */}
        {hasGif ? (
          <div className="space-y-2.5">
            <SmartGifPlayerCard
              frames={message.gifFrames!}
              gifDataUrl={message.gifDataUrl}
              prompt={message.imagePrompt || message.text}
              language={language}
            />
            {visibleMarkdownText && (
              <MarkdownRenderer
                content={visibleMarkdownText}
                fontSize={fontSize}
                onOpenInCodeStudio={onOpenInCodeStudio}
              />
            )}
          </div>
        ) : isGifGenerating ? (
          <div className="py-2 space-y-2.5" aria-label={f.creatingGif}>
            <div className="w-full h-52 rounded-[20px] bg-[#EEF2FA] dark:bg-[#232632] animate-pulse flex flex-col items-center justify-center gap-2 px-4 text-center">
              <Sparkles className="w-5 h-5" style={{ color: 'var(--m3-accent-ink)' }} />
              <span className="text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5]">
                {f.creatingGif}
              </span>
            </div>
          </div>
        ) : message.imageUrl ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() =>
                setLightboxImage({
                  url: message.imageUrl!,
                  alt: message.imagePrompt || f.imageStylesNavTitle,
                })
              }
              className="group relative w-full rounded-[18px] overflow-hidden border border-black/[0.08] dark:border-white/[0.08] bg-[#F1F4FA] dark:bg-[#11131A] cursor-zoom-in block"
            >
              <img
                src={message.imageUrl}
                alt={message.imagePrompt || f.imageStylesNavTitle}
                referrerPolicy="no-referrer"
                className="w-full max-h-[440px] object-contain mx-auto block"
              />
              <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 text-white text-[11px] font-medium opacity-85 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3.5 h-3.5" />
              </span>
            </button>

            {visibleMarkdownText && (
              <MarkdownRenderer
                content={visibleMarkdownText}
                fontSize={fontSize}
                onOpenInCodeStudio={onOpenInCodeStudio}
              />
            )}

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => void handleDownloadImage()}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full text-[13px] font-medium bg-[#EEF2FA] hover:bg-[#E1E8F7] dark:bg-[#252834] dark:hover:bg-[#2E3241] text-[#1A1C22] dark:text-[#E6E1E5] border border-black/[0.06] dark:border-white/[0.08] active:scale-[0.96] m3-transition whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" style={{ color: 'var(--m3-accent-ink)' }} />
                <span>{t.download}</span>
              </button>

              <button
                type="button"
                onClick={handleShareImage}
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full text-[13px] font-semibold border border-black/[0.06] dark:border-white/[0.1] active:scale-[0.96] m3-transition whitespace-nowrap shrink-0"
              >
                <Share2 className="w-4 h-4" />
                <span>{shareNote || t.share}</span>
              </button>
            </div>
          </div>
        ) : message.isVideoGenerating ? (
          <div className="py-1.5 space-y-3" aria-label={t.renderingVideo}>
            <div className="w-full rounded-[20px] bg-[#EEF2FA] dark:bg-[#222532] border border-black/[0.06] dark:border-white/[0.08] p-4 space-y-3.5">
              <div className="flex items-center gap-3">
                <span
                  style={{
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                  }}
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                >
                  <Clapperboard className="w-5 h-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold text-[#111318] dark:text-[#F0F2F8]">
                    {t.renderingVideo}
                  </div>
                  <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                    1080p · 24 fps
                  </div>
                </div>
              </div>

              <div className="w-full h-2 rounded-full bg-black/[0.08] dark:bg-white/[0.1] overflow-hidden">
                <motion.div
                  initial={{ width: '6%' }}
                  animate={{ width: '96%' }}
                  transition={{ duration: 2.85, ease: [0.2, 0, 0, 1] }}
                  style={{ backgroundColor: 'var(--m3-accent)' }}
                  className="h-full rounded-full"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#5A5F72] dark:text-[#9FA4B5]">
                <span>1080p · 24 fps</span>
                <span>~3s</span>
              </div>
            </div>
          </div>
        ) : message.isBetaNotice ? (
          <div className="rounded-[20px] bg-[#EEF2FA] dark:bg-[#222633] border border-black/[0.06] dark:border-white/[0.08] p-4">
            <div className="flex items-start gap-3">
              <span
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              >
                <Info className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-semibold uppercase tracking-wide text-[#49536E] dark:text-[#A9B5D1]">
                  {f.videoBetaLabel}
                </div>
                <p className="text-[14px] leading-relaxed text-[#1A1C22] dark:text-[#E6E1E5]">
                  {message.text}
                </p>
              </div>
            </div>
          </div>
        ) : visibleMarkdownText ? (
          <div className={isStreaming ? 'gemini-stream-active' : undefined}>
            <MarkdownRenderer
              content={visibleMarkdownText}
              fontSize={fontSize}
              onOpenInCodeStudio={onOpenInCodeStudio}
            />
            {isStreaming && (
              <span className="inline-flex items-center gap-1.5 align-middle ml-1.5 text-[11.5px] font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                <span
                  aria-hidden="true"
                  className="inline-block w-2 h-4 rounded-xs animate-pulse"
                  style={{ backgroundColor: 'var(--m3-accent)' }}
                />
              </span>
            )}
          </div>
        ) : isImageGenerating ? (
          <div className="py-2 space-y-2.5" aria-label={t.drawingImage}>
            <div className="w-full h-52 rounded-[18px] bg-[#EEF2FA] dark:bg-[#232632] animate-pulse flex items-center justify-center">
              <span className="text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5]">
                {t.drawingImage}
              </span>
            </div>
          </div>
        ) : (() => {
          const activeLoadingStyle: LoadingStyleOption =
            loadingStyle ??
            ((typeof document !== 'undefined'
              ? (document.documentElement.dataset.loadingStyle as LoadingStyleOption | undefined)
              : undefined) ||
              'minimal');

          if (activeLoadingStyle === 'neon-wave') {
            return (
              <div className="flex items-center gap-2.5 py-2 px-1" aria-label="ORETM AI печатает...">
                <div className="flex items-center gap-1">
                  {[0, 1, 2, 3].map((idx) => (
                    <span
                      key={idx}
                      className="w-1.5 h-4 rounded-full ai-neon-bar"
                      style={{
                        animationDelay: `${idx * 100}ms`,
                        background:
                          'linear-gradient(180deg, var(--m3-accent), var(--m3-accent-ink))',
                      }}
                    />
                  ))}
                </div>
                <span className="text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5]">
                  ORETM AI печатает...
                </span>
              </div>
            );
          }

          if (activeLoadingStyle === 'ziordr-pulse') {
            return (
              <div className="flex items-center gap-2.5 py-2" aria-label="ORETM AI печатает...">
                <span
                  className="relative w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--m3-accent), var(--m3-accent-ink))',
                  }}
                >
                  <Sparkles className="w-2.5 h-2.5 text-white animate-pulse" />
                </span>
                <span className="text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5]">
                  ORETM AI печатает...
                </span>
              </div>
            );
          }

          if (activeLoadingStyle === 'matrix') {
            const glyphs = ['0', '1', 'λ', '1', '0'];
            return (
              <div
                className="flex items-center gap-2 py-1.5 px-2.5 rounded-xl bg-emerald-950/15 dark:bg-emerald-950/40 border border-emerald-500/20 w-fit"
                aria-label="ORETM AI печатает..."
              >
                <div className="flex items-center gap-1">
                  {glyphs.map((glyph, idx) => (
                    <span
                      key={idx}
                      className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 ai-matrix-char"
                      style={{ animationDelay: `${idx * 90}ms` }}
                    >
                      {glyph}
                    </span>
                  ))}
                </div>
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  ORETM AI печатает...
                </span>
              </div>
            );
          }

          return (
            <div className="flex items-center gap-2.5 py-2" aria-label="ORETM AI печатает...">
              <div className="flex items-center gap-1 shrink-0">
                <span
                  className="w-1.5 h-3.5 rounded-full m3-typing-bar"
                  style={{ animationDelay: '0ms', backgroundColor: 'var(--m3-accent-ink)' }}
                />
                <span
                  className="w-1.5 h-4 rounded-full m3-typing-bar"
                  style={{ animationDelay: '140ms', backgroundColor: 'var(--m3-accent-ink)' }}
                />
                <span
                  className="w-1.5 h-3 rounded-full m3-typing-bar"
                  style={{ animationDelay: '280ms', backgroundColor: 'var(--m3-accent-ink)' }}
                />
              </div>
              <span className="text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5]">
                ORETM AI печатает...
              </span>
            </div>
          );
        })()}

        {/* Live Interactive Artifact Card (Canvas / HTML / SVG Preview) */}
        {!isStreaming && resolvedArtifact && (
          <LiveArtifactCard artifact={resolvedArtifact} />
        )}

        {/* Structured Smart Mode Interactive Cards */}
        {!isStreaming && message.mapCard && (
          <SmartMapCard place={message.mapCard} language={language} />
        )}
        {!isStreaming &&
          Array.isArray(message.musicCards) &&
          message.musicCards.length > 0 && (
            <SmartMusicCardList tracks={message.musicCards} language={language} />
          )}
        {!isStreaming &&
          Array.isArray(message.shoppingCards) &&
          message.shoppingCards.length > 0 && (
            <SmartShoppingCardList
              products={message.shoppingCards}
              language={language}
            />
          )}

        {/* Collapsible Grounding / Global Web Sources Pill + Smooth Expandable Cards */}
        {!isStreaming && hasSources && (
          <div className="mt-3 pt-2.5 border-t border-black/[0.06] dark:border-white/[0.06]">
            <button
              type="button"
              onClick={() => setSourcesExpanded((v) => !v)}
              aria-expanded={sourcesExpanded}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-full bg-[#F1F5FC] hover:bg-[#E4ECF9] dark:bg-[#242836] dark:hover:bg-[#2E3345] border border-black/[0.07] dark:border-white/[0.08] text-xs font-medium text-[#323746] dark:text-[#D5D9E6] active:scale-[0.96] m3-transition"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-accent-ink)' }} />
              <span className="tabular-nums">
                {t.sources} ({mergedSources.length})
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 opacity-75 transition-transform duration-200 ${
                  sourcesExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence initial={false}>
              {sourcesExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2.5">
                    {mergedSources.map((source) => {
                      const domain = getDomainLabel(source.uri, f.sourceFallback);
                      return (
                        <SourceCardItem
                          key={source.uri}
                          source={source}
                          domain={domain}
                        />
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Text Response Actions */}
        {!isStreaming &&
          !isImageGenerating &&
          !isGifGenerating &&
          !hasGif &&
          !message.isVideoGenerating &&
          !message.isBetaNotice &&
          !message.imageUrl &&
          visibleMarkdownText && (
            <div className="flex flex-wrap items-center justify-end gap-1 mt-2.5 pt-1">
              {onRegenerate && (
                <button
                  type="button"
                  onClick={() => onRegenerate(message)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                  aria-label="Перегенерировать ответ"
                  title="Перегенерировать ответ"
                >
                  <RotateCw className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span className="hidden sm:inline">Перегенерировать</span>
                </button>
              )}

              {onTransformMessage && (
                <>
                  <button
                    type="button"
                    onClick={() => onTransformMessage(message, 'simplify')}
                    className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                    aria-label="Упростить ответ"
                    title="Сделать проще и короче"
                  >
                    <span>Упростить</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onTransformMessage(message, 'elaborate')}
                    className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                    aria-label="Углубить ответ"
                    title="Углубить ответ"
                  >
                    <span>Углубить ответ</span>
                  </button>
                </>
              )}

              {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                <button
                  type="button"
                  onClick={handleSpeak}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                  aria-label={isSpeaking ? t.stopSpeak : t.speak}
                  title={isSpeaking ? t.stopSpeak : t.speak}
                >
                  <Volume2
                    className="w-3.5 h-3.5"
                    style={isSpeaking ? { color: 'var(--m3-accent)' } : undefined}
                  />
                  <span className="hidden sm:inline">{isSpeaking ? t.stopSpeak : t.speak}</span>
                </button>
              )}

              {onSaveToLibrary && (
                <button
                  type="button"
                  onClick={handleSaveLib}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                  aria-label={t.saveToLibrary}
                  title={t.saveToLibrary}
                >
                  {savedLib ? (
                    <Check className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent)' }} />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                </button>
              )}

              {onOpenQuoteCard && (
                <button
                  type="button"
                  onClick={() => onOpenQuoteCard(message)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                  aria-label="Карточка цитаты"
                >
                  <ImageIcon className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                  <span>Карточка цитаты</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleShareText}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                aria-label={t.share}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{shareNote || t.share}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const content = `# Ответ ORETM AI\n\n${visibleMarkdownText}\n`;
                  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `oretm-ai-${new Date().toISOString().slice(0, 10)}.md`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                aria-label="Экспорт ответа в Markdown (.md)"
                title="Скачать ответ как .md"
              >
                <Download className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                <span>Экспорт</span>
              </button>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full text-xs font-medium text-[#5A5F72] dark:text-[#B5B8C5] hover:text-[#1A1C22] dark:hover:text-[#E6E1E5] hover:bg-black/[0.05] dark:hover:bg-white/[0.06] active:scale-[0.95] m3-transition whitespace-nowrap shrink-0"
                aria-label={t.copy}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent)' }} />
                    <span style={{ color: 'var(--m3-accent)' }}>{t.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{t.copy}</span>
                  </>
                )}
              </button>
            </div>
          )}
      </div>
      {lightboxOverlay}
    </motion.div>
  );
}, (prev: MessageBubbleProps, next: MessageBubbleProps) =>
  prev.message === next.message &&
  prev.isStreaming === next.isStreaming &&
  prev.isImageGenerating === next.isImageGenerating &&
  prev.fontSize === next.fontSize &&
  prev.voiceRate === next.voiceRate &&
  prev.voicePitch === next.voicePitch &&
  prev.voicePersona === next.voicePersona &&
  prev.voiceModel === next.voiceModel &&
  prev.voiceLanguage === next.voiceLanguage &&
  prev.voiceDictionary === next.voiceDictionary &&
  prev.designSystem === next.designSystem &&
  prev.bubbleStyle === next.bubbleStyle &&
  prev.loadingStyle === next.loadingStyle &&
  prev.sendAnimation === next.sendAnimation &&
  prev.replyAnimation === next.replyAnimation &&
  prev.refreshRateHz === next.refreshRateHz &&
  prev.animationEffect === next.animationEffect &&
  prev.glassBlur === next.glassBlur &&
  prev.glowEffect === next.glowEffect &&
  prev.prettyEffects === next.prettyEffects &&
  Boolean(prev.onRetry) === Boolean(next.onRetry) &&
  Boolean(prev.onSaveToLibrary) === Boolean(next.onSaveToLibrary) &&
  Boolean(prev.onOpenQuoteCard) === Boolean(next.onOpenQuoteCard) &&
  Boolean(prev.onRegenerate) === Boolean(next.onRegenerate) &&
  Boolean(prev.onTransformMessage) === Boolean(next.onTransformMessage)
);
