import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  Calculator,
  Check,
  Copy,
  Flashlight,
  Globe,
  ImagePlus,
  Languages,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  ScanSearch,
  Send,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { getFeatureI18n } from '../i18n/featureTranslations';
import type { FontSizeOption, GroundingSource } from '../types/chat';
import { ORETMIK_COSTS } from '../utils/tokenEconomy';
import { OretmikBrandIcon } from './BrandIcons';
import { LensIcon } from './LensIcon';
import { MarkdownRenderer } from './MarkdownRenderer';

export type AiCameraMode = 'identify' | 'translate' | 'solve' | 'custom';

interface AiCameraOverlayProps {
  isOpen: boolean;
  fontSize?: FontSizeOption;
  onClose: () => void;
  onAnalyzeCapture: (payload: {
    dataUrl: string;
    mode: AiCameraMode;
    modeLabel: string;
    userQuestion: string;
    onStreamUpdate: (partialText: string, sources?: GroundingSource[]) => void;
    signal: AbortSignal;
  }) => Promise<{ text: string; sources?: GroundingSource[] }>;
  onContinueInChat: () => void;
  oretmikBalance?: number;
  onOpenStoreOretmiki?: () => void;
}

function getCameraSourceDomain(uri: string): string {
  try {
    return new URL(uri).hostname.replace(/^www\./, '');
  } catch {
    return uri;
  }
}

function resizeDataUrlToJpeg(
  sourceDataUrl: string,
  maxDim = 1024,
  quality = 0.85
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (!iw || !ih) {
        resolve(sourceDataUrl);
        return;
      }
      const scale = Math.min(1, maxDim / Math.max(iw, ih));
      const w = Math.max(1, Math.round(iw * scale));
      const h = Math.max(1, Math.round(ih * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(sourceDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Image load error'));
    img.src = sourceDataUrl;
  });
}

export function AiCameraOverlay({
  isOpen,
  fontSize = 'medium',
  onClose,
  onAnalyzeCapture,
  onContinueInChat,
  oretmikBalance = 0,
  onOpenStoreOretmiki,
}: AiCameraOverlayProps) {
  const { language, t } = useI18n();
  const f = getFeatureI18n(language);

  const [mode, setMode] = useState<AiCameraMode>('identify');
  const [customQuestion, setCustomQuestion] = useState('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [focusTapPos, setFocusTapPos] = useState<{ x: number; y: number; id: number } | null>(null);

  const [capturedImageUrl, setCapturedImageUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [streamText, setStreamText] = useState('');
  const [resultSources, setResultSources] = useState<GroundingSource[]>([]);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [copiedResult, setCopiedResult] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const analyzeAbortRef = useRef<AbortController | null>(null);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
    setTorchSupported(false);
    setTorchEnabled(false);
  }, []);

  const startCameraStream = useCallback(
    async (targetFacing: 'environment' | 'user') => {
      stopCameraStream();
      setCameraError(null);

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraError(f.aiCameraNoAccess);
        return;
      }

      try {
        let mediaStream: MediaStream;
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: targetFacing },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
            audio: false,
          });
        } catch {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        streamRef.current = mediaStream;
        const videoTrack = mediaStream.getVideoTracks()[0];
        if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
          const caps = videoTrack.getCapabilities() as MediaTrackCapabilities & {
            torch?: boolean;
          };
          setTorchSupported(Boolean(caps?.torch));
        }

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          await videoRef.current.play().catch(() => {});
          setCameraReady(true);
        }
      } catch {
        setCameraError(f.aiCameraNoAccess);
      }
    },
    [f.aiCameraNoAccess, stopCameraStream]
  );

  useEffect(() => {
    if (!isOpen) {
      analyzeAbortRef.current?.abort();
      analyzeAbortRef.current = null;
      stopCameraStream();
      setCapturedImageUrl(null);
      setStreamText('');
      setResultSources([]);
      setAnalysisError(null);
      setIsAnalyzing(false);
      return;
    }

    if (!capturedImageUrl) {
      void startCameraStream(facingMode);
    }

    return () => {
      stopCameraStream();
    };
  }, [isOpen, facingMode, capturedImageUrl, startCameraStream, stopCameraStream]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleToggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    const next = !torchEnabled;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchEnabled(next);
    } catch {
      // Ignore unsupported torch constraint
    }
  };

  const getModeMeta = useCallback(
    (m: AiCameraMode) => {
      switch (m) {
        case 'translate':
          return {
            label: f.aiCameraModeTranslate,
            prompt:
              'Переведи весь текст, который виден на этом изображении, максимально точно и аккуратно. Сначала приведи перевод, а при необходимости кратко поясни контекст или термины.',
          };
        case 'solve':
          return {
            label: f.aiCameraModeSolve,
            prompt:
              'Внимательно изучи задачу, уравнение, тест или вопрос на изображении. Дай подробное пошаговое решение и выдели итоговый ответ.',
          };
        case 'custom':
          return {
            label: f.aiCameraModeCustom,
            prompt:
              customQuestion.trim() ||
              'Подробно опиши, что изображено на фото, и ответь на возможные ключевые вопросы об этом объекте.',
          };
        case 'identify':
        default:
          return {
            label: f.aiCameraModeIdentify,
            prompt:
              'Распознай главный объект, место, продукт, текст или предмет на этом изображении. Дай понятное описание, ключевые факты и полезные детали.',
          };
      }
    },
    [
      customQuestion,
      f.aiCameraModeCustom,
      f.aiCameraModeIdentify,
      f.aiCameraModeSolve,
      f.aiCameraModeTranslate,
    ]
  );

  const runAnalysisForImage = useCallback(
    async (imageDataUrl: string, chosenMode: AiCameraMode) => {
      analyzeAbortRef.current?.abort();
      const controller = new AbortController();
      analyzeAbortRef.current = controller;

      const meta = getModeMeta(chosenMode);
      setCapturedImageUrl(imageDataUrl);
      stopCameraStream();
      setIsAnalyzing(true);
      setStreamText('');
      setResultSources([]);
      setAnalysisError(null);

      try {
        const res = await onAnalyzeCapture({
          dataUrl: imageDataUrl,
          mode: chosenMode,
          modeLabel: meta.label,
          userQuestion: meta.prompt,
          signal: controller.signal,
          onStreamUpdate: (partial, sources) => {
            setStreamText(partial);
            if (sources && sources.length > 0) {
              setResultSources(sources);
            }
          },
        });
        if (!controller.signal.aborted) {
          setStreamText(res.text);
          if (res.sources) setResultSources(res.sources);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setAnalysisError(
            err instanceof Error ? err.message : 'Не удалось проанализировать изображение.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsAnalyzing(false);
        }
      }
    },
    [getModeMeta, onAnalyzeCapture, stopCameraStream]
  );

  const handleCaptureShutter = async () => {
    const video = videoRef.current;
    if (!video || !cameraReady || video.readyState < 2) {
      galleryInputRef.current?.click();
      return;
    }
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return;
    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(vw, vh));
    const w = Math.max(1, Math.round(vw * scale));
    const h = Math.max(1, Math.round(vh * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    await runAnalysisForImage(dataUrl, mode);
  };

  const handlePickGalleryFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      try {
        const compressed = await resizeDataUrlToJpeg(reader.result, 1024, 0.85);
        await runAnalysisForImage(compressed, mode);
      } catch {
        await runAnalysisForImage(reader.result, mode);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetShot = () => {
    analyzeAbortRef.current?.abort();
    analyzeAbortRef.current = null;
    setCapturedImageUrl(null);
    setStreamText('');
    setResultSources([]);
    setAnalysisError(null);
    setIsAnalyzing(false);
  };

  const handleCopyResult = async () => {
    if (!streamText) return;
    try {
      await navigator.clipboard.writeText(streamText);
      setCopiedResult(true);
      window.setTimeout(() => setCopiedResult(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const modes: Array<{
    id: AiCameraMode;
    label: string;
    Icon: typeof ScanSearch;
  }> = [
    { id: 'identify', label: f.aiCameraModeIdentify, Icon: ScanSearch },
    { id: 'translate', label: f.aiCameraModeTranslate, Icon: Languages },
    { id: 'solve', label: f.aiCameraModeSolve, Icon: Calculator },
    { id: 'custom', label: f.aiCameraModeCustom, Icon: MessageSquareText },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label={f.aiCameraTitle}
          className="fixed inset-0 z-[80] bg-[#0B0D12] text-white flex flex-col overflow-hidden select-none"
        >
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handlePickGalleryFile}
            className="hidden"
          />

          {/* Live Camera or Captured Freeze-Frame */}
          <div
            className="relative flex-1 w-full overflow-hidden flex items-center justify-center bg-[#0B0D12]"
            onClick={(e) => {
              if (capturedImageUrl || !cameraReady) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              setFocusTapPos({ x, y, id: Date.now() });
              window.setTimeout(() => setFocusTapPos(null), 900);
            }}
          >
            {capturedImageUrl ? (
              <img
                src={capturedImageUrl}
                alt={f.aiCameraTitle}
                className="w-full h-full object-contain bg-[#0B0D12]"
              />
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${
                  facingMode === 'user' ? '-scale-x-100' : ''
                } ${cameraReady ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
              />
            )}

            {/* Subtle top/bottom vignette scrims for high legibility */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 via-black/30 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

            {/* Top Bar */}
            <div className="absolute inset-x-0 top-0 z-20 px-4 pt-[max(0.9rem,env(safe-area-inset-top))] pb-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                aria-label={t.back}
                className="w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 flex items-center justify-center text-white active:scale-[0.94] transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="px-4 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center gap-2">
                <LensIcon className="w-4 h-4 text-[#A8C7FA]" />
                <div className="text-center leading-tight">
                  <div className="text-[13.5px] font-semibold tracking-tight text-white">
                    {f.aiCameraTitle}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenStoreOretmiki?.()}
                  title="Баланс Оретмиков"
                  className="ml-1 px-2 py-0.5 rounded-full bg-white/12 hover:bg-white/20 text-[11px] font-mono font-bold text-sky-200 inline-flex items-center gap-1 tabular-nums"
                >
                  <OretmikBrandIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{oretmikBalance} · {ORETMIK_COSTS.aiCamera} Ор.</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {torchSupported && !capturedImageUrl && (
                  <button
                    type="button"
                    onClick={handleToggleTorch}
                    aria-label="Flashlight"
                    className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center active:scale-[0.94] transition-all ${
                      torchEnabled
                        ? 'bg-[#FFE082] text-[#1D1B10] border-[#FFE082]'
                        : 'bg-black/45 hover:bg-black/65 border-white/15 text-white'
                    }`}
                  >
                    <Flashlight className="w-4.5 h-4.5" />
                  </button>
                )}

                {!capturedImageUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setFacingMode((prev) =>
                        prev === 'environment' ? 'user' : 'environment'
                      )
                    }
                    aria-label={f.aiCameraFlipBtn}
                    title={f.aiCameraFlipBtn}
                    className="w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/15 flex items-center justify-center text-white active:scale-[0.94] transition-all"
                  >
                    <RefreshCw className="w-4.5 h-4.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Google Lens Corner-Bracket Focusing Reticle */}
            {!capturedImageUrl && !cameraError && (
              <div className="pointer-events-none relative z-10 w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
                <span className="absolute top-0 left-0 w-10 h-10 border-t-[3.5px] border-l-[3.5px] border-white/90 rounded-tl-3xl shadow-[0_0_12px_rgba(0,0,0,0.45)]" />
                <span className="absolute top-0 right-0 w-10 h-10 border-t-[3.5px] border-r-[3.5px] border-white/90 rounded-tr-3xl shadow-[0_0_12px_rgba(0,0,0,0.45)]" />
                <span className="absolute bottom-0 left-0 w-10 h-10 border-b-[3.5px] border-l-[3.5px] border-white/90 rounded-bl-3xl shadow-[0_0_12px_rgba(0,0,0,0.45)]" />
                <span className="absolute bottom-0 right-0 w-10 h-10 border-b-[3.5px] border-r-[3.5px] border-white/90 rounded-br-3xl shadow-[0_0_12px_rgba(0,0,0,0.45)]" />
                <div className="w-6 h-6 rounded-full border border-white/40 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-white/80" />
                </div>
              </div>
            )}

            {/* Tap-to-Focus Ring */}
            {focusTapPos && (
              <motion.div
                key={focusTapPos.id}
                initial={{ scale: 1.35, opacity: 0.9 }}
                animate={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.65, ease: [0.2, 0, 0, 1] }}
                style={{
                  left: focusTapPos.x - 28,
                  top: focusTapPos.y - 28,
                }}
                className="pointer-events-none absolute z-20 w-14 h-14 rounded-full border-2 border-[#A8C7FA]"
              />
            )}

            {/* Scanning Line Overlay During Analysis */}
            {capturedImageUrl && isAnalyzing && (
              <motion.div
                initial={{ top: '12%' }}
                animate={{ top: ['14%', '52%', '14%'] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-x-10 h-0.5 bg-gradient-to-r from-transparent via-[#A8C7FA] to-transparent shadow-[0_0_18px_#A8C7FA]"
              />
            )}

            {/* Camera Unavailable / Permission Denied Fallback */}
            {cameraError && !capturedImageUrl && (
              <div className="relative z-20 max-w-xs mx-4 rounded-[28px] bg-[#181B24]/90 backdrop-blur-xl border border-white/12 p-5 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#A8C7FA]/15 text-[#A8C7FA] mx-auto flex items-center justify-center">
                  <LensIcon className="w-6 h-6" />
                </div>
                <p className="text-[13.5px] leading-relaxed text-white/85">
                  {cameraError}
                </p>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="w-full min-h-[46px] px-4 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.97] transition-transform"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>{f.aiCameraOpenGalleryHint}</span>
                </button>
              </div>
            )}
          </div>

          {/* Bottom Viewfinder Controls OR Live Streaming Result Sheet */}
          {!capturedImageUrl ? (
            <div className="relative z-20 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 bg-[#0B0D12] space-y-3.5">
              {/* Custom question input when "Свой вопрос" mode is active */}
              <AnimatePresence initial={false}>
                {mode === 'custom' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden max-w-lg mx-auto w-full"
                  >
                    <div className="flex items-center gap-2 rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2 backdrop-blur-md">
                      <input
                        type="text"
                        value={customQuestion}
                        onChange={(e) => setCustomQuestion(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleCaptureShutter();
                          }
                        }}
                        placeholder={f.aiCameraCustomPlaceholder}
                        className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder:text-white/55 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCaptureShutter()}
                        aria-label={f.aiCameraCaptureBtn}
                        className="w-9 h-9 rounded-full bg-white text-[#0B0D12] flex items-center justify-center shrink-0 active:scale-[0.94] transition-transform"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* 4 Quick Lens Mode Buttons */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar justify-start sm:justify-center pb-0.5">
                {modes.map((item) => {
                  const active = mode === item.id;
                  const Icon = item.Icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMode(item.id)}
                      className={`min-h-[40px] px-3.5 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 border transition-all active:scale-[0.96] ${
                        active
                          ? 'bg-white text-[#111318] border-white shadow-sm'
                          : 'bg-white/10 hover:bg-white/15 text-white/90 border-white/15'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Ergonomic Shutter Row */}
              <div className="max-w-sm mx-auto flex items-center justify-between gap-6 pt-1">
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  aria-label={f.aiCameraGalleryBtn}
                  title={f.aiCameraGalleryBtn}
                  className="w-12 h-12 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white active:scale-[0.94] transition-all"
                >
                  <ImagePlus className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => void handleCaptureShutter()}
                  aria-label={f.aiCameraCaptureBtn}
                  title={f.aiCameraCaptureBtn}
                  className="w-[74px] h-[74px] rounded-full p-1.5 border-[3px] border-white/85 flex items-center justify-center active:scale-[0.93] transition-transform"
                >
                  <span className="w-full h-full rounded-full bg-white text-[#111318] flex items-center justify-center shadow-lg">
                    <LensIcon className="w-7 h-7" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setFacingMode((prev) =>
                      prev === 'environment' ? 'user' : 'environment'
                    )
                  }
                  aria-label={f.aiCameraFlipBtn}
                  title={f.aiCameraFlipBtn}
                  className="w-12 h-12 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white active:scale-[0.94] transition-all"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
              className="relative z-30 w-full max-w-2xl mx-auto rounded-t-[28px] bg-[#FFFFFF] dark:bg-[#1B1D26] text-[#111318] dark:text-[#F0F2F8] border-t border-black/[0.08] dark:border-white/[0.1] shadow-[0_-16px_48px_rgba(0,0,0,0.45)] flex flex-col max-h-[62dvh]"
            >
              <div className="w-10 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mt-2.5 mb-1 shrink-0" />

              <div className="px-4 py-2.5 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    style={{
                      backgroundColor: 'var(--m3-accent-container)',
                      color: 'var(--m3-on-accent-container)',
                    }}
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  >
                    <LensIcon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold truncate">
                      {getModeMeta(mode).label}
                    </div>
                    <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                      {isAnalyzing ? f.aiCameraAnalyzing : f.aiCameraSubtitle}
                    </div>
                  </div>
                </div>

                {streamText && !isAnalyzing && (
                  <button
                    type="button"
                    onClick={handleCopyResult}
                    aria-label={t.copy}
                    className="min-h-[38px] px-3 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-medium inline-flex items-center gap-1.5 active:scale-[0.96]"
                  >
                    {copiedResult ? (
                      <Check className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent)' }} />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedResult ? t.copied : t.copy}</span>
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3.5 chat-scroll space-y-3">
                {analysisError ? (
                  <div className="rounded-2xl bg-[#FDECEA] dark:bg-[#49181C]/90 border border-[#D93025]/35 p-3.5 text-sm text-[#8C1D18] dark:text-[#FFDAD6] flex items-start gap-2.5">
                    <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                    <span className="break-words">{analysisError}</span>
                  </div>
                ) : streamText ? (
                  <MarkdownRenderer content={streamText} fontSize={fontSize} />
                ) : (
                  <div className="flex items-center gap-2 py-4 text-sm text-[#5A5F72] dark:text-[#9FA4B5]">
                    <span
                      className="w-1.5 h-4 rounded-full m3-typing-bar"
                      style={{ animationDelay: '0ms', backgroundColor: 'var(--m3-accent)' }}
                    />
                    <span
                      className="w-1.5 h-5 rounded-full m3-typing-bar"
                      style={{ animationDelay: '160ms', backgroundColor: 'var(--m3-accent)' }}
                    />
                    <span
                      className="w-1.5 h-3.5 rounded-full m3-typing-bar"
                      style={{ animationDelay: '320ms', backgroundColor: 'var(--m3-accent)' }}
                    />
                    <span>{f.aiCameraAnalyzing}</span>
                  </div>
                )}

                {!isAnalyzing && resultSources.length > 0 && (
                  <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                      <Globe className="w-3.5 h-3.5" style={{ color: 'var(--m3-accent-ink)' }} />
                      <span>{t.sources}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {resultSources.map((src) => {
                        const domain = getCameraSourceDomain(src.uri);
                        return (
                          <a
                            key={src.uri}
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-2xl px-3 py-2 bg-[#F3F6FC] hover:bg-[#E7EEF9] dark:bg-[#232633] dark:hover:bg-[#2D3142] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">
                                {src.title || domain}
                              </div>
                              <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                                {domain}
                              </div>
                            </div>
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="px-4 py-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] border-t border-black/[0.06] dark:border-white/[0.08] flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleResetShot}
                  className="min-h-[44px] px-4 rounded-full bg-[#EEF2FA] hover:bg-[#E2E8F5] dark:bg-[#252836] dark:hover:bg-[#2E3242] text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.97]"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{f.aiCameraNewShot}</span>
                </button>

                <button
                  type="button"
                  onClick={onContinueInChat}
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="flex-1 min-h-[44px] px-4 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs active:scale-[0.97]"
                >
                  <span>{f.aiCameraContinueChat}</span>
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
