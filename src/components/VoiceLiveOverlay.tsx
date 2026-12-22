import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  ChevronDown,
  MessageSquare,
  Mic,
  MicOff,
  RefreshCw,
  Video,
  VideoOff,
  Volume2,
  X,
} from 'lucide-react';
import { getLanguageMeta, useI18n } from '../i18n';
import { getFeatureI18n } from '../i18n/featureTranslations';
import type {
  ResponseLanguage,
  VoiceDictionaryEntry,
  VoiceModelOption,
  VoicePersonaId,
} from '../types/chat';
import {
  VOICE_PERSONAS,
  getVoicePersonaMeta,
  loadSystemVoicesAsync,
  speakUtteranceWithPersona,
  stopAllVoiceAudio,
} from '../utils/voicePersonas';
import { MaterialFeatureIcon } from './BrandIcons';

type LiveStatus = 'listening' | 'thinking' | 'speaking' | 'muted' | 'idle';

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  0?: { transcript?: string };
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultItem>;
}

interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: Event & { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

interface VoiceLiveOverlayProps {
  isOpen: boolean;
  voiceRate: number;
  voicePitch: number;
  voicePersona: VoicePersonaId;
  voiceModel: VoiceModelOption;
  voiceLanguage: 'auto' | ResponseLanguage;
  voiceDictionary: VoiceDictionaryEntry[];
  voiceAutoSendOnPause: boolean;
  onChangeVoicePersona?: (persona: VoicePersonaId) => void;
  onClose: () => void;
  onWriteMessage: () => void;
  onAskVoiceTurn: (
    userText: string,
    cameraFrameDataUrl?: string
  ) => Promise<string>;
}

function cleanSpeechText(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_#>~]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatCallDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function VoiceLiveOverlay({
  isOpen,
  voiceRate,
  voicePitch,
  voicePersona,
  voiceModel,
  voiceLanguage,
  voiceDictionary,
  voiceAutoSendOnPause,
  onChangeVoicePersona,
  onClose,
  onWriteMessage,
  onAskVoiceTurn,
}: VoiceLiveOverlayProps) {
  const { language, languageMeta: langMeta } = useI18n();
  const f = getFeatureI18n(language);
  const personaMeta = getVoicePersonaMeta(voicePersona);
  const effectiveBcp47 =
    voiceLanguage === 'auto'
      ? langMeta.bcp47
      : getLanguageMeta(voiceLanguage).bcp47;

  const [status, setStatus] = useState<LiveStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [lastUserUtterance, setLastUserUtterance] = useState('');
  const [aiReplyText, setAiReplyText] = useState('');
  const [manualText, setManualText] = useState('');
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micAvailable, setMicAvailable] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [personaPickerOpen, setPersonaPickerOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const statusRef = useRef<LiveStatus>('idle');
  const isMutedRef = useRef(false);
  const isMountedOpenRef = useRef(false);
  const isProcessingTurnRef = useRef(false);
  const voiceAutoSendRef = useRef(voiceAutoSendOnPause);
  const voicePersonaRef = useRef(voicePersona);

  statusRef.current = status;
  isMutedRef.current = isMuted;
  voiceAutoSendRef.current = voiceAutoSendOnPause;
  voicePersonaRef.current = voicePersona;

  // Live Call Timer (MM:SS)
  useEffect(() => {
    if (!isOpen) {
      setElapsedSeconds(0);
      return;
    }
    setElapsedSeconds(0);
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isOpen]);

  const stopCameraStream = useCallback(() => {
    if (camStreamRef.current) {
      camStreamRef.current.getTracks().forEach((track) => track.stop());
      camStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const stopMicAndRecognition = useCallback(() => {
    try {
      recognitionRef.current?.abort?.();
      recognitionRef.current?.stop();
    } catch {
      // ignore stop errors
    }
    recognitionRef.current = null;

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    analyserRef.current = null;
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    stopAllVoiceAudio();
  }, []);

  const cleanupAll = useCallback(() => {
    isMountedOpenRef.current = false;
    isProcessingTurnRef.current = false;
    stopSpeaking();
    stopMicAndRecognition();
    stopCameraStream();
    setPersonaPickerOpen(false);
  }, [stopCameraStream, stopMicAndRecognition, stopSpeaking]);

  const captureCameraFrame = useCallback((): string | undefined => {
    const video = videoRef.current;
    if (!video || !isCameraOn || video.readyState < 2) return undefined;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return undefined;
    const maxW = 640;
    const scale = vw > maxW ? maxW / vw : 1;
    const w = Math.max(1, Math.round(vw * scale));
    const h = Math.max(1, Math.round(vh * scale));
    const offscreen = document.createElement('canvas');
    offscreen.width = w;
    offscreen.height = h;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return undefined;
    ctx.drawImage(video, 0, 0, w, h);
    return offscreen.toDataURL('image/jpeg', 0.78);
  }, [isCameraOn]);

  const startRecognitionLoop = useCallback(() => {
    if (!isMountedOpenRef.current || isMutedRef.current) return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      setStatus(isMutedRef.current ? 'muted' : 'idle');
      setNoticeText(
        'Распознавание речи не поддерживается в этом WebView/браузере — общайтесь через поле ввода внизу, а ORETM ответит голосом!'
      );
      return;
    }
    setSpeechSupported(true);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    const rec = new SpeechRec();
    rec.lang = effectiveBcp47;
    rec.continuous = true;
    rec.interimResults = true;
    recognitionRef.current = rec;

    rec.onresult = (event) => {
      if (!isMountedOpenRef.current || isMutedRef.current) return;
      let interim = '';
      let finalChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        const txt = res?.[0]?.transcript ?? '';
        if (res.isFinal) {
          finalChunk += `${txt} `;
        } else {
          interim += txt;
        }
      }
      const combinedInterim = interim.trim();
      if (combinedInterim) {
        setLiveTranscript(combinedInterim);
      }
      const cleanFinal = finalChunk.trim();
      if (cleanFinal && !isProcessingTurnRef.current) {
        if (voiceAutoSendRef.current) {
          void submitVoiceTurnRef.current(cleanFinal);
        } else {
          setLiveTranscript('');
          setManualText((prev) =>
            prev.trim() ? `${prev.trim()} ${cleanFinal}` : cleanFinal
          );
        }
      }
    };

    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        setNoticeText(
          'Доступ к микрофону ограничен браузером или Android. Разрешите микрофон в настройках или используйте текстовый ввод ниже.'
        );
        setMicAvailable(false);
        setSpeechSupported(false);
      } else if (ev.error === 'audio-capture') {
        setNoticeText(
          'Микрофон не обнаружен. Вы можете писать сообщения в поле внизу — ORETM AI ответит голосом.'
        );
        setMicAvailable(false);
      }
    };

    rec.onend = () => {
      if (
        isMountedOpenRef.current &&
        !isMutedRef.current &&
        !isProcessingTurnRef.current &&
        statusRef.current !== 'speaking'
      ) {
        window.setTimeout(() => {
          if (
            isMountedOpenRef.current &&
            !isMutedRef.current &&
            !isProcessingTurnRef.current &&
            statusRef.current !== 'speaking'
          ) {
            try {
              rec.start();
            } catch {
              // ignore restart error if already active
            }
          }
        }, 320);
      }
    };

    try {
      rec.start();
      setStatus('listening');
    } catch {
      // ignore if already running
    }
  }, [effectiveBcp47]);

  const speakResponse = useCallback(
    (text: string, overridePersonaId?: VoicePersonaId) => {
      if (!isMountedOpenRef.current) return;
      const clean = cleanSpeechText(text);
      if (!clean || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setStatus(isMutedRef.current ? 'muted' : 'listening');
        if (!isMutedRef.current) startRecognitionLoop();
        return;
      }

      stopSpeaking();
      const ok = speakUtteranceWithPersona({
        text: clean,
        bcp47: effectiveBcp47,
        rate: voiceRate,
        pitch: voicePitch,
        personaId: overridePersonaId ?? voicePersonaRef.current,
        voiceModel,
        dictionary: voiceDictionary,
        onEnd: () => {
          if (!isMountedOpenRef.current) return;
          if (isMutedRef.current) {
            setStatus('muted');
          } else {
            setStatus('listening');
            startRecognitionLoop();
          }
        },
        onError: () => {
          if (!isMountedOpenRef.current) return;
          setStatus(isMutedRef.current ? 'muted' : 'listening');
          if (!isMutedRef.current) startRecognitionLoop();
        },
      });

      if (ok) {
        setStatus('speaking');
      } else {
        setStatus(isMutedRef.current ? 'muted' : 'listening');
        if (!isMutedRef.current) startRecognitionLoop();
      }
    },
    [
      effectiveBcp47,
      startRecognitionLoop,
      stopSpeaking,
      voiceDictionary,
      voiceModel,
      voicePitch,
      voiceRate,
    ]
  );

  const submitVoiceTurn = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isProcessingTurnRef.current || !isMountedOpenRef.current) {
        return;
      }
      isProcessingTurnRef.current = true;
      stopSpeaking();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }

      setLiveTranscript('');
      setLastUserUtterance(trimmed);
      setNoticeText(null);
      setStatus('thinking');

      try {
        const snapshot = captureCameraFrame();
        const reply = await onAskVoiceTurn(trimmed, snapshot);
        if (!isMountedOpenRef.current) return;
        setAiReplyText(reply);
        speakResponse(reply);
      } catch (err) {
        if (!isMountedOpenRef.current) return;
        const msg =
          err instanceof Error ? err.message : f.voiceLivePermissionErr;
        setNoticeText(msg);
        setStatus(isMutedRef.current ? 'muted' : 'listening');
        if (!isMutedRef.current) startRecognitionLoop();
      } finally {
        isProcessingTurnRef.current = false;
      }
    },
    [
      captureCameraFrame,
      f.voiceLivePermissionErr,
      onAskVoiceTurn,
      speakResponse,
      startRecognitionLoop,
      stopSpeaking,
    ]
  );

  const submitVoiceTurnRef = useRef(submitVoiceTurn);
  submitVoiceTurnRef.current = submitVoiceTurn;

  const initMicSession = useCallback(async () => {
    stopMicAndRecognition();
    setNoticeText(null);
    setMicAvailable(true);

    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setMicAvailable(false);
      setNoticeText(
        'Микрофон требует безопасного HTTPS-соединения. Используйте текстовое поле внизу — ORETM ответит голосом!'
      );
      setStatus('idle');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicAvailable(false);
      setNoticeText(
        'Микрофон недоступен в этом браузере/WebView. Пишите вопросы в поле ниже — озвучка ответов работает.'
      );
      startRecognitionLoop();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (!isMountedOpenRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      micStreamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.82;
        source.connect(analyser);
        analyserRef.current = analyser;
      }
      startRecognitionLoop();
    } catch (err) {
      if (!isMountedOpenRef.current) return;
      setMicAvailable(false);
      const errName = err instanceof DOMException ? err.name : '';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        setNoticeText(
          'Разрешите микрофон в настройках браузера или Android WebView. Сейчас доступен текстовый ввод с озвучкой ответов.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setNoticeText(
          'Микрофон не найден. Используйте поле ввода ниже — ORETM Live озвучит каждый ответ.'
        );
      } else {
        setNoticeText(f.voiceLivePermissionErr);
      }
      setStatus('idle');
    }
  }, [f.voiceLivePermissionErr, startRecognitionLoop, stopMicAndRecognition]);

  // Initialize Voice Live when opened
  useEffect(() => {
    if (!isOpen) {
      cleanupAll();
      return;
    }

    isMountedOpenRef.current = true;
    void loadSystemVoicesAsync();
    setIsMuted(false);
    isMutedRef.current = false;
    setLiveTranscript('');
    setLastUserUtterance('');
    setAiReplyText('');
    setNoticeText(null);
    setStatus('listening');

    void initMicSession();

    return () => {
      cleanupAll();
    };
  }, [cleanupAll, initMicSession, isOpen]);

  // Camera stream lifecycle
  useEffect(() => {
    if (!isOpen || !isCameraOn) {
      stopCameraStream();
      return;
    }

    let cancelled = false;

    const openCamera = async () => {
      stopCameraStream();
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('No camera API');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode,
            width: { ideal: 960 },
            height: { ideal: 1280 },
          },
          audio: false,
        });
        if (cancelled || !isMountedOpenRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        camStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch {
        if (!cancelled) {
          setIsCameraOn(false);
          setNoticeText('Камера недоступна или не выдано разрешение.');
        }
      }
    };

    void openCamera();

    return () => {
      cancelled = true;
      stopCameraStream();
    };
  }, [facingMode, isCameraOn, isOpen, stopCameraStream]);

  // Escape key closes cleanly
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (personaPickerOpen) {
          setPersonaPickerOpen(false);
          return;
        }
        cleanupAll();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cleanupAll, isOpen, onClose, personaPickerOpen]);

  // 3D-feel Gemini Live Sphere + Iridescent Harmonics Canvas Loop
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let phase = 0;
    let smoothedAmp = 0.08;
    const freqBins = new Uint8Array(64);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const renderFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width || 320;
      const h = rect.height || 300;
      const cx = w / 2;
      const cy = h / 2;
      const minDim = Math.min(w, h);
      const baseRadius = Math.min(96, Math.max(62, minDim * 0.27));

      let targetAmp = 0.08;
      const currentStatus = statusRef.current;
      if (currentStatus === 'muted') {
        targetAmp = 0.025;
      } else if (currentStatus === 'speaking') {
        targetAmp =
          0.46 +
          0.25 * Math.abs(Math.sin(phase * 2.2)) +
          0.14 * Math.cos(phase * 5.1);
      } else if (currentStatus === 'thinking') {
        targetAmp = 0.26 + 0.1 * Math.sin(phase * 2.4);
      } else if (analyserRef.current && !isMutedRef.current) {
        analyserRef.current.getByteFrequencyData(freqBins);
        let sum = 0;
        const sampleCount = 24;
        for (let i = 0; i < sampleCount; i += 1) {
          sum += freqBins[i] || 0;
        }
        const avg = sum / (sampleCount * 255);
        targetAmp = Math.min(1, Math.max(0.08, avg * 2.8));
      } else {
        targetAmp = 0.09 + 0.04 * Math.sin(phase * 0.85);
      }

      smoothedAmp += (targetAmp - smoothedAmp) * (prefersReduced ? 0.25 : 0.14);
      phase += prefersReduced ? 0.008 : currentStatus === 'speaking' ? 0.056 : 0.026;

      ctx.clearRect(0, 0, w, h);

      // Gemini Iridescent Multi-Glow Outer Halo
      const auraGrad = ctx.createRadialGradient(
        cx - Math.cos(phase * 0.5) * 14,
        cy - Math.sin(phase * 0.5) * 14,
        baseRadius * 0.18,
        cx,
        cy,
        baseRadius * (2.0 + smoothedAmp * 0.72)
      );
      if (currentStatus === 'muted') {
        auraGrad.addColorStop(0, 'rgba(148, 163, 184, 0.22)');
        auraGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      } else if (currentStatus === 'thinking') {
        auraGrad.addColorStop(0, 'rgba(168, 85, 247, 0.36)');
        auraGrad.addColorStop(0.55, 'rgba(66, 133, 244, 0.18)');
        auraGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      } else {
        auraGrad.addColorStop(0, 'rgba(66, 133, 244, 0.38)');
        auraGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.20)');
        auraGrad.addColorStop(0.75, 'rgba(168, 85, 247, 0.10)');
        auraGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      }
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Dynamic Acoustic Organic Waves around Sphere
      const wavePalette =
        currentStatus === 'muted'
          ? ['rgba(148,163,184,0.22)', 'rgba(100,116,139,0.2)', 'rgba(71,85,105,0.16)']
          : currentStatus === 'thinking'
          ? ['rgba(192,132,252,0.48)', 'rgba(96,165,250,0.42)', 'rgba(56,189,248,0.34)']
          : ['rgba(125,211,252,0.52)', 'rgba(66,133,244,0.56)', 'rgba(168,85,247,0.34)'];

      const wavePoints = 84;
      for (let layer = 0; layer < 3; layer += 1) {
        const layerRadius =
          baseRadius * (1.02 + layer * 0.14) + smoothedAmp * (15 + layer * 10);
        ctx.beginPath();
        for (let i = 0; i <= wavePoints; i += 1) {
          const theta = (i / wavePoints) * Math.PI * 2;
          const harmonic =
            Math.sin(theta * (3 + layer) + phase * (1.25 + layer * 0.35)) *
              (4 + smoothedAmp * 16) +
            Math.cos(theta * (5 - layer) - phase * (1.5 - layer * 0.2)) *
              (2.5 + smoothedAmp * 10);
          const r = layerRadius + harmonic;
          const px = cx + Math.cos(theta) * r;
          const py = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = wavePalette[layer];
        ctx.lineWidth = 2.0 - layer * 0.3;
        ctx.stroke();
      }

      // 3D Core Acoustic Sphere with Moving Gemini Specular Light
      const coreRadius = baseRadius * (0.76 + smoothedAmp * 0.16);
      const lightX = cx - coreRadius * 0.28 + Math.cos(phase * 0.7) * 6;
      const lightY = cy - coreRadius * 0.3 + Math.sin(phase * 0.7) * 6;
      const coreGrad = ctx.createRadialGradient(
        lightX,
        lightY,
        coreRadius * 0.08,
        cx,
        cy,
        coreRadius
      );

      if (currentStatus === 'muted') {
        coreGrad.addColorStop(0, '#CBD5E1');
        coreGrad.addColorStop(0.55, '#475569');
        coreGrad.addColorStop(1, '#1E293B');
      } else if (currentStatus === 'thinking') {
        coreGrad.addColorStop(0, '#F3E8FF');
        coreGrad.addColorStop(0.35, '#A855F7');
        coreGrad.addColorStop(0.75, '#4F46E5');
        coreGrad.addColorStop(1, '#1E1B4B');
      } else {
        coreGrad.addColorStop(0, '#E0F2FE');
        coreGrad.addColorStop(0.3, '#60A5FA');
        coreGrad.addColorStop(0.68, '#2563EB');
        coreGrad.addColorStop(1, '#172554');
      }

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      // 3D Orbital Latitude Ellipses on the Sphere Surface
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
      ctx.clip();

      for (let orb = 0; orb < 3; orb += 1) {
        const tilt = (phase * (0.45 + orb * 0.2)) % Math.PI;
        const rx = coreRadius * 0.96;
        const ry = Math.max(8, coreRadius * (0.28 + 0.32 * Math.abs(Math.sin(tilt))));
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy,
          rx,
          ry,
          orb * 0.62 + phase * 0.18,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle =
          currentStatus === 'muted'
            ? 'rgba(255,255,255,0.12)'
            : 'rgba(224, 242, 254, 0.26)';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Glossy 3D Highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.ellipse(
        cx - coreRadius * 0.26,
        cy - coreRadius * 0.3,
        coreRadius * 0.36,
        coreRadius * 0.17,
        -0.55,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isOpen]);

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;

    if (micStreamRef.current) {
      micStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !nextMuted;
      });
    }

    if (nextMuted) {
      stopSpeaking();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setStatus('muted');
    } else {
      setStatus('listening');
      startRecognitionLoop();
    }
  };

  const handleTapSphere = () => {
    if (status === 'speaking') {
      stopSpeaking();
      if (!isMutedRef.current) {
        setStatus('listening');
        startRecognitionLoop();
      } else {
        setStatus('muted');
      }
    } else if (isMutedRef.current) {
      handleToggleMute();
    } else if (!speechSupported || !micAvailable) {
      void initMicSession();
    }
  };

  const handleManualSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    const val = manualText.trim();
    if (!val) return;
    setManualText('');
    void submitVoiceTurn(val);
  };

  const handleSelectVoicePersona = (nextPersona: VoicePersonaId) => {
    onChangeVoicePersona?.(nextPersona);
    setPersonaPickerOpen(false);
    if (status === 'speaking' && aiReplyText) {
      speakResponse(aiReplyText, nextPersona);
    }
  };

  const statusText =
    status === 'muted'
      ? f.voiceLiveMuted
      : status === 'thinking'
      ? f.voiceLiveThinking
      : status === 'speaking'
      ? `${f.voiceLiveSpeaking} · нажмите на сферу, чтобы перебить`
      : status === 'listening'
      ? f.voiceLiveListening
      : f.voiceLiveTapToSpeak;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={f.voiceLiveTitle}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
          style={{
            background:
              'radial-gradient(circle at 50% 35%, #18294A 0%, #101522 52%, #0A0D14 100%)',
          }}
          className="fixed inset-0 z-50 flex flex-col justify-between text-white overflow-hidden select-none"
        >
          {/* Top Bar: ORETM Live Title, Call Duration Timer MM:SS, Voice Persona Switcher */}
          <div className="relative z-20 flex items-start justify-between gap-3 px-4 sm:px-6 pt-[max(1.1rem,env(safe-area-inset-top))] pb-2">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    status === 'muted'
                      ? 'bg-slate-400'
                      : status === 'speaking'
                      ? 'bg-emerald-400 animate-pulse'
                      : status === 'thinking'
                      ? 'bg-violet-400 animate-ping'
                      : 'bg-sky-400 animate-pulse'
                  }`}
                />
                <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-white">
                  {f.voiceLiveTitle}
                </span>

                {/* Call Duration Timer */}
                <span
                  aria-label="Время разговора"
                  className="px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 font-mono text-[11px] font-semibold tabular-nums text-sky-100"
                >
                  {formatCallDuration(elapsedSeconds)}
                </span>

                {/* Live Voice Persona Selector Button */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setPersonaPickerOpen((v) => !v)}
                    aria-expanded={personaPickerOpen}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/12 hover:bg-white/20 border border-white/18 px-3 py-1 text-[11.5px] font-medium text-sky-100 active:scale-[0.96] transition-all"
                  >
                    <MaterialFeatureIcon
                      iconKey={personaMeta.iconKey}
                      className="w-3.5 h-3.5 text-sky-200"
                    />
                    <span className="max-w-[130px] truncate">
                      {f.voicePersonas[voicePersona].title}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 opacity-75 transition-transform ${
                        personaPickerOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {personaPickerOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                        className="absolute left-0 mt-2 w-64 max-h-64 overflow-y-auto chat-scroll rounded-[22px] bg-[#161D2F]/96 backdrop-blur-xl border border-white/15 shadow-2xl p-1.5 z-40"
                      >
                        {VOICE_PERSONAS.map((p) => {
                          const selected = p.id === voicePersona;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => handleSelectVoicePersona(p.id)}
                              className={`w-full px-3 py-2 rounded-2xl flex items-center gap-2.5 text-start text-xs transition-colors ${
                                selected
                                  ? 'bg-sky-500/25 text-white font-semibold border border-sky-400/40'
                                  : 'text-white/85 hover:bg-white/10'
                              }`}
                            >
                              <span
                                style={{ background: p.gradient }}
                                className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
                              >
                                <MaterialFeatureIcon
                                  iconKey={p.iconKey}
                                  className="w-3.5 h-3.5 text-white"
                                />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate">
                                  {f.voicePersonas[p.id].title}
                                </span>
                                <span className="block text-[10px] text-white/60 truncate">
                                  {f.voicePersonas[p.id].subtitle}
                                </span>
                              </span>
                              {selected && (
                                <Volume2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <p className="text-xs font-medium text-sky-200/85 truncate">
                {statusText}
              </p>
            </div>

            {/* Optional Compact Live Camera Preview Card */}
            {isCameraOn && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative w-26 sm:w-32 aspect-[3/4] rounded-[22px] overflow-hidden border border-white/20 bg-black/50 shadow-2xl shrink-0"
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setFacingMode((prev) =>
                      prev === 'environment' ? 'user' : 'environment'
                    )
                  }
                  aria-label={f.voiceLiveFlipCamera}
                  title={f.voiceLiveFlipCamera}
                  className="absolute bottom-2 end-2 w-8 h-8 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center justify-center active:scale-90 transition-transform"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </div>

          {/* Center 3D Gemini Sphere & Real-Time Subtitles */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 min-h-0">
            <button
              type="button"
              onClick={handleTapSphere}
              aria-label={statusText}
              className="w-full max-w-md h-[230px] sm:h-[290px] flex items-center justify-center cursor-pointer focus:outline-none"
            >
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="w-full h-full"
              />
            </button>

            <div className="w-full max-w-xl text-center space-y-2.5 px-1 mt-1">
              {(liveTranscript || lastUserUtterance) && (
                <div className="text-xs sm:text-sm font-medium text-sky-200/95 line-clamp-2">
                  <span className="opacity-65 mr-1">Вы:</span>
                  {liveTranscript ? (
                    <span className="italic">«{liveTranscript}…»</span>
                  ) : (
                    <span>«{lastUserUtterance}»</span>
                  )}
                </div>
              )}

              {aiReplyText && (
                <div className="max-h-32 overflow-y-auto chat-scroll rounded-[22px] bg-white/[0.08] backdrop-blur-lg border border-white/[0.12] px-4 py-3 text-sm sm:text-[15px] text-white/95 leading-relaxed text-start shadow-lg">
                  {aiReplyText}
                </div>
              )}

              {noticeText && (
                <div className="mx-auto max-w-lg rounded-2xl bg-amber-500/15 border border-amber-400/30 px-3.5 py-2 flex items-center justify-between gap-2 text-start">
                  <p className="text-xs text-amber-100/95 leading-snug">
                    {noticeText}
                  </p>
                  <button
                    type="button"
                    onClick={() => void initMicSession()}
                    className="px-2.5 py-1 rounded-full bg-amber-400/20 hover:bg-amber-400/30 text-[11px] font-semibold text-amber-100 shrink-0"
                  >
                    Повторить
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Controls: Always-Accessible Text Input + 4 Material 3 Live Pills */}
          <div className="relative z-10 px-4 sm:px-6 pb-[max(1.4rem,env(safe-area-inset-bottom))] pt-2 space-y-3.5">
            <form
              onSubmit={handleManualSend}
              className="mx-auto max-w-lg flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-lg border border-white/18 px-4 py-1.5 shadow-lg focus-within:border-sky-300/60 transition-colors"
            >
              <input
                type="text"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder={
                  !micAvailable || !speechSupported
                    ? 'Напишите вопрос — ORETM ответит голосом…'
                    : f.voiceLiveTypeFallbackPlaceholder
                }
                aria-label={f.voiceLiveTypeFallbackPlaceholder}
                className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder:text-white/55 focus:outline-none py-1.5"
              />
              <button
                type="submit"
                disabled={!manualText.trim() || status === 'thinking'}
                aria-label="Отправить голосовой вопрос"
                className="w-9 h-9 rounded-full bg-sky-400 hover:bg-sky-300 disabled:bg-white/15 text-[#0C192C] disabled:text-white/40 flex items-center justify-center shrink-0 transition-colors"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.25]" />
              </button>
            </form>

            {/* 4 Material 3 Expressive Live Action Buttons */}
            <div className="mx-auto max-w-lg flex items-center justify-center gap-3 sm:gap-4">
              {/* 1. Video Camera */}
              <button
                type="button"
                onClick={() => setIsCameraOn((prev) => !prev)}
                aria-pressed={isCameraOn}
                aria-label={isCameraOn ? f.voiceLiveCameraOn : f.voiceLiveCameraOff}
                title={isCameraOn ? f.voiceLiveCameraOn : f.voiceLiveCameraOff}
                className={`min-w-[58px] h-[56px] px-4 rounded-full flex items-center justify-center gap-2 border transition-all active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                  isCameraOn
                    ? 'bg-sky-400 text-[#0B172A] border-sky-300 shadow-[0_8px_24px_rgba(56,189,248,0.35)]'
                    : 'bg-white/12 hover:bg-white/18 text-white border-white/15 backdrop-blur-md'
                }`}
              >
                {isCameraOn ? (
                  <Video className="w-5 h-5" />
                ) : (
                  <VideoOff className="w-5 h-5" />
                )}
              </button>

              {/* 2. Mute / Unmute */}
              <button
                type="button"
                onClick={handleToggleMute}
                aria-pressed={isMuted}
                aria-label={isMuted ? f.voiceLiveUnmuteLabel : f.voiceLiveMuteLabel}
                title={isMuted ? f.voiceLiveUnmuteLabel : f.voiceLiveMuteLabel}
                className={`min-w-[58px] h-[56px] px-4 rounded-full flex items-center justify-center gap-2 border transition-all active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                  isMuted
                    ? 'bg-white text-[#12151C] border-white shadow-lg'
                    : 'bg-white/12 hover:bg-white/18 text-white border-white/15 backdrop-blur-md'
                }`}
              >
                {isMuted ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </button>

              {/* 3. Write Message (Switch to Text Chat) */}
              <button
                type="button"
                onClick={() => {
                  cleanupAll();
                  onWriteMessage();
                }}
                aria-label={f.voiceLiveWriteMsg}
                title={f.voiceLiveWriteMsg}
                className="min-w-[58px] h-[56px] px-4 rounded-full bg-white/12 hover:bg-white/18 text-white border border-white/15 backdrop-blur-md flex items-center justify-center gap-2 transition-all active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <MessageSquare className="w-5 h-5" />
              </button>

              {/* 4. End Call / Close */}
              <button
                type="button"
                onClick={() => {
                  cleanupAll();
                  onClose();
                }}
                aria-label={f.voiceLiveEndCall}
                title={f.voiceLiveEndCall}
                className="min-w-[74px] h-[56px] px-6 rounded-full bg-[#EA4335] hover:bg-[#D93025] text-white shadow-[0_10px_28px_rgba(234,67,53,0.4)] flex items-center justify-center gap-1.5 font-semibold text-sm transition-all active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
              >
                <X className="w-6 h-6 stroke-[2.25]" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
