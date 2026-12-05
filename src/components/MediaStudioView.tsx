import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crop,
  Download,
  Film,
  FlipHorizontal2,
  Image as ImageIcon,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Scissors,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { ChatSession, MediaAttachment } from '../types/chat';
import { ORETMIK_COSTS } from '../utils/tokenEconomy';
import { OretmikBrandIcon } from './BrandIcons';

interface PhotoFilters {
  brightness: number; // 50..200
  contrast: number; // 50..200
  saturate: number; // 0..200
  blur: number; // 0..12
  grayscale: number; // 0..100
}

type CropRatio = 'original' | '1:1' | '4:3' | '16:9' | '3:4';

const DEFAULT_FILTERS: PhotoFilters = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  blur: 0,
  grayscale: 0,
};

const CROP_RATIOS: Array<{ id: CropRatio; label: string; ratio: number | null }> = [
  { id: 'original', label: 'Оригинал', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
];

interface MediaStudioViewProps {
  sessions: ChatSession[];
  onBackToChat: () => void;
  onAttachEditedPhotoToChat: (attachment: MediaAttachment) => void;
  onAskAiAboutMedia: (prompt: string, attachments?: MediaAttachment[]) => Promise<string>;
  onAskAiPhotoEnhance?: (prompt: string, attachments?: MediaAttachment[]) => Promise<string>;
  oretmikBalance?: number;
  onOpenStore?: () => void;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00.0';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const tenths = Math.floor((sec % 1) * 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
}

export function MediaStudioView({
  sessions,
  onBackToChat,
  onAttachEditedPhotoToChat,
  onAskAiAboutMedia,
  onAskAiPhotoEnhance,
  oretmikBalance = 0,
  onOpenStore,
}: MediaStudioViewProps) {
  const [mediaKind, setMediaKind] = useState<'photo' | 'video'>('photo');

  // Photo state
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [photoName, setPhotoName] = useState<string>('photo.png');
  const [filters, setFilters] = useState<PhotoFilters>(DEFAULT_FILTERS);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [cropRatio, setCropRatio] = useState<CropRatio>('original');
  const [photoStatus, setPhotoStatus] = useState<string | null>(null);
  const [isAiEnhancing, setIsAiEnhancing] = useState(false);
  const [aiEnhanceSummary, setAiEnhanceSummary] = useState<string | null>(null);

  // Video state
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [videoName, setVideoName] = useState<string>('video.mp4');
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isExportingVideo, setIsExportingVideo] = useState<boolean>(false);
  const [isAnalyzingVideo, setIsAnalyzingVideo] = useState<boolean>(false);
  const [videoScript, setVideoScript] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Recent photos from chats for 1-tap editing
  const recentChatPhotos = useMemo(() => {
    const out: Array<{ id: string; url: string; label: string }> = [];
    for (const s of sessions) {
      for (const m of s.messages) {
        if (m.imageUrl) {
          out.push({
            id: `gen-${m.id}`,
            url: m.imageUrl,
            label: m.imagePrompt || 'Картинка ИИ',
          });
        }
        if (Array.isArray(m.attachments)) {
          for (const att of m.attachments) {
            if (att.mimeType.startsWith('image/') && att.dataUrl) {
              out.push({
                id: `att-${m.id}-${att.id}`,
                url: att.dataUrl,
                label: att.name,
              });
            }
          }
        }
      }
    }
    return out.slice(0, 8);
  }, [sessions]);

  const drawPhotoCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = loadedImageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rotNorm = ((rotation % 360) + 360) % 360;
    const swapped = rotNorm === 90 || rotNorm === 270;
    const orientedW = swapped ? img.naturalHeight : img.naturalWidth;
    const orientedH = swapped ? img.naturalWidth : img.naturalHeight;

    const ratioDef = CROP_RATIOS.find((r) => r.id === cropRatio);
    let targetW = orientedW;
    let targetH = orientedH;
    if (ratioDef?.ratio) {
      const targetRatio = ratioDef.ratio;
      if (orientedW / orientedH > targetRatio) {
        targetH = orientedH;
        targetW = Math.round(orientedH * targetRatio);
      } else {
        targetW = orientedW;
        targetH = Math.round(orientedW / targetRatio);
      }
    }

    // Scale down canvas preview smoothly up to 1400px max side for snappy mobile FPS
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(targetW, targetH));
    const cw = Math.max(1, Math.round(targetW * scale));
    const ch = Math.max(1, Math.round(targetH * scale));

    canvas.width = cw;
    canvas.height = ch;

    ctx.clearRect(0, 0, cw, ch);
    ctx.save();
    ctx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%) blur(${filters.blur}px) grayscale(${filters.grayscale}%)`;
    ctx.translate(cw / 2, ch / 2);
    ctx.rotate((rotNorm * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, 1);
    ctx.drawImage(
      img,
      (-img.naturalWidth * scale) / 2,
      (-img.naturalHeight * scale) / 2,
      img.naturalWidth * scale,
      img.naturalHeight * scale
    );
    ctx.restore();
  }, [cropRatio, filters, flipH, rotation]);

  useEffect(() => {
    if (!photoUrl) {
      loadedImageRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImageRef.current = img;
      drawPhotoCanvas();
    };
    img.src = photoUrl;
  }, [photoUrl, drawPhotoCanvas]);

  useEffect(() => {
    if (loadedImageRef.current) {
      drawPhotoCanvas();
    }
  }, [drawPhotoCanvas]);

  useEffect(() => {
    return () => {
      if (videoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  const handleUploadMedia = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.type.startsWith('video/')) {
      const nextUrl = URL.createObjectURL(file);
      setMediaKind('video');
      setVideoUrl(nextUrl);
      setVideoName(file.name);
      setVideoDuration(0);
      setCurrentTime(0);
      setTrimStart(0);
      setTrimEnd(0);
      setIsPlaying(false);
      setVideoScript(null);
      setVideoStatus(null);
      return;
    }

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setMediaKind('photo');
          setPhotoUrl(reader.result);
          setPhotoName(file.name);
          setFilters(DEFAULT_FILTERS);
          setRotation(0);
          setFlipH(false);
          setCropRatio('original');
          setAiEnhanceSummary(null);
          setPhotoStatus(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetPhoto = () => {
    setFilters(DEFAULT_FILTERS);
    setRotation(0);
    setFlipH(false);
    setCropRatio('original');
    setAiEnhanceSummary(null);
    setPhotoStatus(null);
  };

  const handleDownloadPhoto = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const base = photoName.replace(/\.[^.]+$/, '') || 'oretm-photo';
        a.download = `${base}-edited.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setPhotoStatus('Фото сохранено на устройство');
        window.setTimeout(() => setPhotoStatus(null), 2200);
      },
      'image/png',
      0.95
    );
  };

  const handleSendEditedPhotoToChat = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const base = photoName.replace(/\.[^.]+$/, '') || 'edited-photo';
    onAttachEditedPhotoToChat({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${base}-edited.jpg`,
      mimeType: 'image/jpeg',
      dataUrl,
      size: Math.round(dataUrl.length * 0.75),
    });
  };

  const handleAiEnhancePhoto = async () => {
    if (!photoUrl || isAiEnhancing) return;
    setIsAiEnhancing(true);
    setAiEnhanceSummary(null);

    // Apply balanced local enhancement immediately for instant tactile feedback
    const smartPreset: PhotoFilters = {
      brightness: 106,
      contrast: 114,
      saturate: 118,
      blur: 0,
      grayscale: 0,
    };

    try {
      const canvas = canvasRef.current;
      const snapshotDataUrl = canvas ? canvas.toDataURL('image/jpeg', 0.75) : photoUrl;
      const enhanceFn = onAskAiPhotoEnhance ?? onAskAiAboutMedia;
      const aiReply = await enhanceFn(
        'Проанализируй это фото для цветокоррекции. Верни ТОЛЬКО JSON без markdown в формате {"brightness": 106, "contrast": 114, "saturate": 118, "note": "краткий совет по улучшению на русском языке"} (значения от 85 до 135).',
        [
          {
            id: 'studio-photo',
            name: photoName,
            mimeType: 'image/jpeg',
            dataUrl: snapshotDataUrl,
            size: 0,
          },
        ]
      );

      const jsonMatch = /\{[\s\S]*\}/.exec(aiReply);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as {
          brightness?: number;
          contrast?: number;
          saturate?: number;
          note?: string;
        };
        const clamp = (val: unknown, fallback: number) =>
          typeof val === 'number' && Number.isFinite(val)
            ? Math.min(150, Math.max(70, Math.round(val)))
            : fallback;

        setFilters((prev) => ({
          ...prev,
          brightness: clamp(parsed.brightness, smartPreset.brightness),
          contrast: clamp(parsed.contrast, smartPreset.contrast),
          saturate: clamp(parsed.saturate, smartPreset.saturate),
        }));
        setAiEnhanceSummary(
          parsed.note?.trim() ||
            'ORETM AI сбалансировал экспозицию, контраст и насыщенность цветов.'
        );
      } else {
        setFilters((prev) => ({ ...prev, ...smartPreset }));
        setAiEnhanceSummary(
          aiReply.trim().slice(0, 220) ||
            'Применена автокоррекция цвета, контраста и яркости.'
        );
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message.trim()
          ? err.message
          : 'Не удалось выполнить ИИ-улучшение. 1 Оретмик возвращён на баланс.';
      setAiEnhanceSummary(msg);
    } finally {
      setIsAiEnhancing(false);
    }
  };

  // Video playback handlers
  const handleLoadedMetadata = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const dur = Number.isFinite(vid.duration) ? vid.duration : 0;
    setVideoDuration(dur);
    setTrimStart(0);
    setTrimEnd(dur);
  };

  const handleVideoTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
    setCurrentTime(vid.currentTime);
    if (trimEnd > trimStart && vid.currentTime >= trimEnd) {
      vid.pause();
      vid.currentTime = trimStart;
      setIsPlaying(false);
    }
  };

  const toggleVideoPlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      if (vid.currentTime < trimStart || vid.currentTime >= trimEnd) {
        vid.currentTime = trimStart;
      }
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const handleExportTrimmedVideo = async () => {
    const vid = videoRef.current;
    if (!vid || isExportingVideo) return;

    const captureFn =
      (vid as unknown as { captureStream?: () => MediaStream }).captureStream ||
      (vid as unknown as { mozCaptureStream?: () => MediaStream }).mozCaptureStream;

    if (!captureFn || typeof MediaRecorder === 'undefined') {
      setVideoStatus(
        `Обрезка [${formatSeconds(trimStart)} — ${formatSeconds(trimEnd)}] настроена. Ваш браузер не поддерживает экспорт потока напрямую.`
      );
      return;
    }

    setIsExportingVideo(true);
    setVideoStatus('Запись выбранного фрагмента...');

    try {
      const stream = captureFn.call(vid);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
        ? 'video/webm;codecs=vp8'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      await new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
        vid.currentTime = trimStart;
        vid.muted = true;
        recorder.start();
        vid.play().catch(() => {});
        const stopAtMs = Math.max(400, (trimEnd - trimStart) * 1000);
        window.setTimeout(() => {
          vid.pause();
          if (recorder.state !== 'inactive') recorder.stop();
        }, stopAtMs);
      });

      vid.muted = false;
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const base = videoName.replace(/\.[^.]+$/, '') || 'oretm-clip';
      a.download = `${base}-trim.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setVideoStatus('Обрезанный фрагмент скачан');
    } catch {
      setVideoStatus('Не удалось записать фрагмент в этом браузере.');
    } finally {
      setIsExportingVideo(false);
    }
  };

  const handleDescribeVideoScript = async () => {
    const vid = videoRef.current;
    if (!vid || isAnalyzingVideo) return;
    setIsAnalyzingVideo(true);
    setVideoScript(null);

    try {
      const captureFrame = (atTime: number): Promise<MediaAttachment | null> =>
        new Promise((resolve) => {
          const onSeeked = () => {
            vid.removeEventListener('seeked', onSeeked);
            const c = document.createElement('canvas');
            const w = Math.min(720, vid.videoWidth || 640);
            const h = Math.round(
              w * ((vid.videoHeight || 360) / (vid.videoWidth || 640))
            );
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            if (!ctx) return resolve(null);
            ctx.drawImage(vid, 0, 0, w, h);
            const dataUrl = c.toDataURL('image/jpeg', 0.8);
            resolve({
              id: `frame-${atTime}`,
              name: `frame-${atTime.toFixed(1)}s.jpg`,
              mimeType: 'image/jpeg',
              dataUrl,
              size: 0,
            });
          };
          vid.addEventListener('seeked', onSeeked);
          vid.currentTime = Math.min(Math.max(0, atTime), videoDuration || 0);
        });

      const wasPaused = vid.paused;
      vid.pause();
      const firstFrame = await captureFrame(trimStart);
      const midTime = trimStart + (trimEnd - trimStart) * 0.5;
      const secondFrame =
        trimEnd - trimStart > 0.8 ? await captureFrame(midTime) : null;
      const frames = [firstFrame, secondFrame].filter(
        (x): x is MediaAttachment => Boolean(x)
      );

      if (!wasPaused) {
        vid.play().catch(() => {});
      }

      const reply = await onAskAiAboutMedia(
        `По этим кадрам из видеофрагмента (от ${formatSeconds(trimStart)} до ${formatSeconds(
          trimEnd
        )}) опиши сценарий ролика: что происходит в кадре, динамика, настроение и короткая идея для подписи/озвучки на русском языке.`,
        frames
      );
      setVideoScript(reply);
    } catch (err) {
      setVideoScript(
        err instanceof Error
          ? err.message
          : 'Не удалось получить описание сценария. Проверьте подключение или API-ключ в Настройках.'
      );
    } finally {
      setIsAnalyzingVideo(false);
    }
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
              Медиа-студия
            </h1>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
              Редактор фото и видео с инструментами ИИ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onOpenStore && (
            <button
              type="button"
              onClick={onOpenStore}
              className="min-h-[42px] px-3.5 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.07] dark:border-white/[0.08] text-xs font-mono font-semibold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition tabular-nums"
              title="Открыть магазин Оретмиков"
            >
              <OretmikBrandIcon className="w-4 h-4" />
              <span>{oretmikBalance}</span>
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            onChange={handleUploadMedia}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              backgroundColor: 'var(--m3-accent)',
              color: 'var(--m3-on-accent)',
            }}
            className="min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 active:scale-[0.96] m3-transition whitespace-nowrap shrink-0 shadow-xs"
          >
            <Upload className="w-4 h-4" />
            <span>Загрузить</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Тип редактора"
        className="grid grid-cols-2 gap-1.5 p-1.5 rounded-[22px] bg-[#E8EDF7] dark:bg-[#191B23] border border-black/[0.05] dark:border-white/[0.07]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mediaKind === 'photo'}
          onClick={() => setMediaKind('photo')}
          style={
            mediaKind === 'photo'
              ? {
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }
              : undefined
          }
          className={`min-h-[44px] px-3 rounded-[16px] text-[13px] font-semibold flex items-center justify-center gap-2 m3-transition ${
            mediaKind === 'photo'
              ? 'shadow-xs'
              : 'text-[#5A5F72] dark:text-[#9FA4B5]'
          }`}
        >
          <ImageIcon className="w-4 h-4 shrink-0" />
          <span>Фоторедактор</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mediaKind === 'video'}
          onClick={() => setMediaKind('video')}
          style={
            mediaKind === 'video'
              ? {
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }
              : undefined
          }
          className={`min-h-[44px] px-3 rounded-[16px] text-[13px] font-semibold flex items-center justify-center gap-2 m3-transition ${
            mediaKind === 'video'
              ? 'shadow-xs'
              : 'text-[#5A5F72] dark:text-[#9FA4B5]'
          }`}
        >
          <Film className="w-4 h-4 shrink-0" />
          <span>Видеостудия</span>
        </button>
      </div>

      {/* PHOTO EDITOR */}
      {mediaKind === 'photo' && (
        <div className="space-y-4">
          {!photoUrl ? (
            <div className="rounded-[26px] bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] p-6 sm:p-8 text-center space-y-4">
              <span
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="w-14 h-14 rounded-[20px] mx-auto flex items-center justify-center"
              >
                <ImageIcon className="w-7 h-7" />
              </span>
              <div className="space-y-1.5">
                <h2 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  Загрузите фото для обработки
                </h2>
                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-sm mx-auto leading-relaxed">
                  Доступны фильтры яркости, контраста, насыщенности, размытия, Ч/Б, обрезка, поворот и ИИ-улучшение.
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="min-h-[44px] px-5 rounded-full text-sm font-medium inline-flex items-center gap-2 active:scale-[0.97] m3-transition"
              >
                <Upload className="w-4 h-4" />
                <span>Выбрать фото с устройства</span>
              </button>

              {recentChatPhotos.length > 0 && (
                <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.07] text-left space-y-2">
                  <p className="text-xs font-medium text-[#5A5F72] dark:text-[#9FA4B5]">
                    Или выберите из недавних чатов:
                  </p>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {recentChatPhotos.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setPhotoUrl(item.url);
                          setPhotoName(`${item.label.slice(0, 20)}.png`);
                          handleResetPhoto();
                        }}
                        className="shrink-0 w-16 h-16 rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 active:scale-[0.95] m3-transition"
                        title={item.label}
                      >
                        <img
                          src={item.url}
                          alt={item.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              {/* Preview Canvas */}
              <div className="lg:col-span-7 rounded-[26px] bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] p-3.5 space-y-3">
                <div className="rounded-[20px] overflow-hidden bg-[#EEF2FA] dark:bg-[#111319] flex items-center justify-center min-h-[240px] max-h-[420px]">
                  <canvas
                    ref={canvasRef}
                    className="max-w-full max-h-[400px] w-auto h-auto object-contain"
                  />
                </div>

                {/* Transform & Crop Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                      aria-label="Повернуть влево"
                      title="Повернуть -90°"
                      className="w-10 h-10 rounded-full bg-[#EEF2FA] dark:bg-[#252836] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.94] m3-transition"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRotation((r) => (r + 90) % 360)}
                      aria-label="Повернуть вправо"
                      title="Повернуть +90°"
                      className="w-10 h-10 rounded-full bg-[#EEF2FA] dark:bg-[#252836] flex items-center justify-center text-[#1A1C22] dark:text-[#E6E1E5] active:scale-[0.94] m3-transition"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFlipH((f) => !f)}
                      aria-label="Отразить по горизонтали"
                      title="Отразить"
                      className={`w-10 h-10 rounded-full flex items-center justify-center active:scale-[0.94] m3-transition ${
                        flipH
                          ? 'bg-[var(--m3-accent-container)] text-[var(--m3-on-accent-container)]'
                          : 'bg-[#EEF2FA] dark:bg-[#252836] text-[#1A1C22] dark:text-[#E6E1E5]'
                      }`}
                    >
                      <FlipHorizontal2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <Crop className="w-3.5 h-3.5 text-[#5A5F72] dark:text-[#9FA4B5] mr-1" />
                    {CROP_RATIOS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCropRatio(c.id)}
                        style={
                          cropRatio === c.id
                            ? {
                                backgroundColor: 'var(--m3-accent-container)',
                                color: 'var(--m3-on-accent-container)',
                              }
                            : undefined
                        }
                        className={`h-8 px-2.5 rounded-full text-xs font-medium m3-transition ${
                          cropRatio === c.id
                            ? ''
                            : 'bg-[#F2F4FA] dark:bg-[#232632] text-[#5A5F72] dark:text-[#9FA4B5]'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isAiEnhancing}
                    onClick={handleAiEnhancePhoto}
                    style={{
                      backgroundColor: 'var(--m3-accent-container)',
                      color: 'var(--m3-on-accent-container)',
                    }}
                    className="flex-1 min-w-[160px] min-h-[44px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition disabled:opacity-60"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>
                      {isAiEnhancing
                        ? 'Улучшаем...'
                        : `Улучшение фото (${ORETMIK_COSTS.photoEnhance} Оретм.)`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPhoto}
                    style={{
                      backgroundColor: 'var(--m3-accent)',
                      color: 'var(--m3-on-accent)',
                    }}
                    className="min-h-[44px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>Скачать</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendEditedPhotoToChat}
                    className="min-h-[44px] px-4 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-xs font-medium text-[#1A1C22] dark:text-[#E6E1E5] flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>В чат</span>
                  </button>
                </div>

                {photoStatus && (
                  <p style={{ color: 'var(--m3-accent-ink)' }} className="text-xs font-medium flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>{photoStatus}</span>
                  </p>
                )}

                {aiEnhanceSummary && (
                  <div className="rounded-2xl bg-[#EEF2FA] dark:bg-[#232736] p-3 text-xs leading-relaxed text-[#1A1C22] dark:text-[#E6E1E5]">
                    {aiEnhanceSummary}
                  </div>
                )}
              </div>

              {/* Filter Sliders Panel */}
              <div className="lg:col-span-5 rounded-[26px] bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
                    Фильтры и коррекция
                  </h2>
                  <button
                    type="button"
                    onClick={handleResetPhoto}
                    className="text-xs font-medium hover:underline"
                    style={{ color: 'var(--m3-accent)' }}
                  >
                    Сбросить
                  </button>
                </div>

                {[
                  {
                    key: 'brightness' as const,
                    label: 'Яркость',
                    min: 50,
                    max: 200,
                    unit: '%',
                  },
                  {
                    key: 'contrast' as const,
                    label: 'Контраст',
                    min: 50,
                    max: 200,
                    unit: '%',
                  },
                  {
                    key: 'saturate' as const,
                    label: 'Насыщенность',
                    min: 0,
                    max: 200,
                    unit: '%',
                  },
                  {
                    key: 'blur' as const,
                    label: 'Размытие',
                    min: 0,
                    max: 12,
                    unit: 'px',
                  },
                  {
                    key: 'grayscale' as const,
                    label: 'Ч/Б',
                    min: 0,
                    max: 100,
                    unit: '%',
                  },
                ].map((ctrl) => (
                  <div key={ctrl.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#323746] dark:text-[#D5D9E6]">
                        {ctrl.label}
                      </span>
                      <span className="font-mono tabular-nums text-[#5A5F72] dark:text-[#9FA4B5]">
                        {filters[ctrl.key]}
                        {ctrl.unit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={ctrl.min}
                      max={ctrl.max}
                      value={filters[ctrl.key]}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          [ctrl.key]: Number(e.target.value),
                        }))
                      }
                      className="w-full m3-slider bg-[#E2E7F3] dark:bg-[#2A2E3D]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIDEO STUDIO */}
      {mediaKind === 'video' && (
        <div className="space-y-4">
          {!videoUrl ? (
            <div className="rounded-[26px] bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] p-6 sm:p-8 text-center space-y-4">
              <span
                style={{
                  backgroundColor: 'var(--m3-accent-container)',
                  color: 'var(--m3-on-accent-container)',
                }}
                className="w-14 h-14 rounded-[20px] mx-auto flex items-center justify-center"
              >
                <Film className="w-7 h-7" />
              </span>
              <div className="space-y-1.5">
                <h2 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  Загрузите видео для монтажа
                </h2>
                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] max-w-sm mx-auto leading-relaxed">
                  Просматривайте ролик, обрезайте начало и конец таймлайна и получайте описание сценария через ИИ.
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  backgroundColor: 'var(--m3-accent)',
                  color: 'var(--m3-on-accent)',
                }}
                className="min-h-[44px] px-5 rounded-full text-sm font-medium inline-flex items-center gap-2 active:scale-[0.97] m3-transition"
              >
                <Upload className="w-4 h-4" />
                <span>Выбрать видео с устройства</span>
              </button>
            </div>
          ) : (
            <div className="rounded-[26px] bg-white dark:bg-[#1B1D26] border border-black/[0.07] dark:border-white/[0.08] p-4 space-y-4">
              <div className="rounded-[20px] overflow-hidden bg-black flex items-center justify-center">
                <video
                  ref={videoRef}
                  src={videoUrl}
                  playsInline
                  onLoadedMetadata={handleLoadedMetadata}
                  onTimeUpdate={handleVideoTimeUpdate}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full max-h-[360px] object-contain"
                />
              </div>

              {/* Player Controls */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleVideoPlay}
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  aria-label={isPlaying ? 'Пауза' : 'Воспроизвести фрагмент'}
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 active:scale-[0.94] m3-transition"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>

                <div className="flex-1 space-y-1">
                  <input
                    type="range"
                    min={0}
                    max={videoDuration || 1}
                    step={0.1}
                    value={currentTime}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setCurrentTime(next);
                      if (videoRef.current) videoRef.current.currentTime = next;
                    }}
                    className="w-full m3-slider bg-[#E2E7F3] dark:bg-[#2A2E3D]"
                  />
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#5A5F72] dark:text-[#9FA4B5]">
                    <span>{formatSeconds(currentTime)}</span>
                    <span>{formatSeconds(videoDuration)}</span>
                  </div>
                </div>
              </div>

              {/* Timeline Trim Range */}
              <div className="rounded-2xl bg-[#F4F7FC] dark:bg-[#222531] p-3.5 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]">
                  <span className="flex items-center gap-1.5">
                    <Scissors className="w-4 h-4" style={{ color: 'var(--m3-accent)' }} />
                    Обрезка таймлайна
                  </span>
                  <span className="font-mono tabular-nums text-[#5A5F72] dark:text-[#9FA4B5]">
                    {formatSeconds(trimStart)} — {formatSeconds(trimEnd)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                      <span>Начало</span>
                      <span className="font-mono tabular-nums">
                        {formatSeconds(trimStart)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0.1, trimEnd - 0.2)}
                      step={0.1}
                      value={trimStart}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setTrimStart(val);
                        if (videoRef.current) videoRef.current.currentTime = val;
                      }}
                      className="w-full m3-slider bg-[#DDE4F2] dark:bg-[#313647]"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                      <span>Конец</span>
                      <span className="font-mono tabular-nums">
                        {formatSeconds(trimEnd)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={Math.min(videoDuration, trimStart + 0.2)}
                      max={videoDuration || 1}
                      step={0.1}
                      value={trimEnd}
                      onChange={(e) => setTrimEnd(Number(e.target.value))}
                      className="w-full m3-slider bg-[#DDE4F2] dark:bg-[#313647]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isAnalyzingVideo}
                  onClick={handleDescribeVideoScript}
                  style={{
                    backgroundColor: 'var(--m3-accent-container)',
                    color: 'var(--m3-on-accent-container)',
                  }}
                  className="flex-1 min-w-[200px] min-h-[44px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>
                    {isAnalyzingVideo
                      ? 'Анализируем кадры...'
                      : 'Описать сценарий через ИИ'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isExportingVideo}
                  onClick={handleExportTrimmedVideo}
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="min-h-[44px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-[0.97] m3-transition disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {isExportingVideo ? 'Запись...' : 'Скачать фрагмент'}
                  </span>
                </button>
              </div>

              {videoStatus && (
                <p style={{ color: 'var(--m3-accent-ink)' }} className="text-xs font-medium">
                  {videoStatus}
                </p>
              )}

              {videoScript && (
                <div className="rounded-2xl bg-[#EEF2FA] dark:bg-[#232736] p-4 space-y-2">
                  <div className="text-xs font-semibold text-[#111318] dark:text-[#F0F2F8]">
                    Сценарий по версии ORETM AI
                  </div>
                  <p className="text-[13.5px] leading-relaxed text-[#323746] dark:text-[#D5D9E6] whitespace-pre-wrap">
                    {videoScript}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
