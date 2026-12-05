import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUp,
  MessageSquare,
  Mic,
  MicOff,
  RefreshCw,
  Video,
  VideoOff,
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

export function VoiceLiveOverlay({
  isOpen,
  voiceRate,
  voicePitch,
  voicePersona,
  voiceModel,
  voiceLanguage,
  voiceDictionary,
  voiceAutoSendOnPause,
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
  const [aiReplyText, setAiReplyText] = useState('');
  const [manualText, setManualText] = useState('');
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);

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

  statusRef.current = status;
  isMutedRef.current = isMuted;
  voiceAutoSendRef.current = voiceAutoSendOnPause;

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
        setNoticeText(f.voiceLivePermissionErr);
        setSpeechSupported(false);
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
        }, 250);
      }
    };

    try {
      rec.start();
      setStatus('listening');
    } catch {
      // ignore if already running
    }
  }, [f.voiceLivePermissionErr, effectiveBcp47]);

  const speakResponse = useCallback(
    (text: string) => {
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
        personaId: voicePersona,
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
      voicePersona,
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

      setLiveTranscript(trimmed);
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

  // Initialize Mic Audio Analyser & SpeechRecognition when opened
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
    setAiReplyText('');
    setNoticeText(null);
    setStatus('listening');

    let cancelled = false;

    const initMic = async () => {
      try {
        if (navigator.mediaDevices?.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          if (cancelled || !isMountedOpenRef.current) {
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
            analyser.smoothingTimeConstant = 0.8;
            source.connect(analyser);
            analyserRef.current = analyser;
          }
        }
      } catch {
        if (!cancelled && isMountedOpenRef.current) {
          setNoticeText(f.voiceLivePermissionErr);
        }
      }

      if (!cancelled && isMountedOpenRef.current) {
        startRecognitionLoop();
      }
    };

    void initMic();

    return () => {
      cancelled = true;
      cleanupAll();
    };
  }, [cleanupAll, f.voiceLivePermissionErr, isOpen, startRecognitionLoop]);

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
          setNoticeText(f.voiceLivePermissionErr);
        }
      }
    };

    void openCamera();

    return () => {
      cancelled = true;
      stopCameraStream();
    };
  }, [facingMode, f.voiceLivePermissionErr, isCameraOn, isOpen, stopCameraStream]);

  // Escape key closes cleanly
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cleanupAll();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cleanupAll, isOpen, onClose]);

  // Living Equalizer Sphere + Blue/Light-Blue Acoustic Waves Canvas Loop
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
      const h = rect.height || 320;
      const cx = w / 2;
      const cy = h / 2;
      const minDim = Math.min(w, h);
      const baseRadius = Math.min(92, Math.max(58, minDim * 0.24));

      // Compute target acoustic energy (0..1)
      let targetAmp = 0.08;
      const currentStatus = statusRef.current;
      if (currentStatus === 'muted') {
        targetAmp = 0.03;
      } else if (currentStatus === 'speaking') {
        targetAmp =
          0.42 +
          0.26 * Math.abs(Math.sin(phase * 2.1)) +
          0.14 * Math.sin(phase * 5.3);
      } else if (currentStatus === 'thinking') {
        targetAmp = 0.24 + 0.08 * Math.sin(phase * 1.8);
      } else if (analyserRef.current && !isMutedRef.current) {
        analyserRef.current.getByteFrequencyData(freqBins);
        let sum = 0;
        const sampleCount = 24;
        for (let i = 0; i < sampleCount; i += 1) {
          sum += freqBins[i] || 0;
        }
        const avg = sum / (sampleCount * 255);
        targetAmp = Math.min(1, Math.max(0.08, avg * 2.6));
      } else {
        targetAmp = 0.1 + 0.04 * Math.sin(phase * 0.9);
      }

      smoothedAmp += (targetAmp - smoothedAmp) * (prefersReduced ? 0.25 : 0.14);
      phase += prefersReduced ? 0.008 : currentStatus === 'speaking' ? 0.058 : 0.028;

      ctx.clearRect(0, 0, w, h);

      // Ambient outer blue aura
      const auraGrad = ctx.createRadialGradient(
        cx,
        cy,
        baseRadius * 0.2,
        cx,
        cy,
        baseRadius * (1.85 + smoothedAmp * 0.65)
      );
      auraGrad.addColorStop(0, 'rgba(96, 165, 250, 0.34)');
      auraGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.14)');
      auraGrad.addColorStop(1, 'rgba(30, 58, 95, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Layered shimmering equalizer rings
      const waveColors = [
        'rgba(147, 197, 253, 0.42)',
        'rgba(56, 189, 248, 0.56)',
        'rgba(37, 99, 235, 0.48)',
      ];
      const wavePoints = 84;
      for (let layer = 0; layer < 3; layer += 1) {
        const layerRadius =
          baseRadius * (1.02 + layer * 0.16) + smoothedAmp * (16 + layer * 10);
        ctx.beginPath();
        for (let i = 0; i <= wavePoints; i += 1) {
          const theta = (i / wavePoints) * Math.PI * 2;
          const harmonic =
            Math.sin(theta * (3 + layer) + phase * (1.2 + layer * 0.35)) *
              (6 + smoothedAmp * 18) +
            Math.cos(theta * (5 - layer) - phase * (1.6 - layer * 0.2)) *
              (3 + smoothedAmp * 11);
          const r = layerRadius + harmonic;
          const px = cx + Math.cos(theta) * r;
          const py = cy + Math.sin(theta) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = waveColors[layer];
        ctx.lineWidth = 2.2 - layer * 0.35;
        ctx.stroke();
      }

      // Horizontal smooth equalizer ribbons flowing across center
      for (let ribbon = 0; ribbon < 2; ribbon += 1) {
        ctx.beginPath();
        const span = Math.min(w * 0.84, 420);
        const startX = cx - span / 2;
        const steps = 60;
        for (let i = 0; i <= steps; i += 1) {
          const t = i / steps;
          const x = startX + t * span;
          const envelope = Math.sin(t * Math.PI);
          const yOffset =
            Math.sin(t * Math.PI * (3.5 + ribbon) + phase * (2.2 + ribbon * 0.7)) *
            envelope *
            (10 + smoothedAmp * 34);
          const y = cy + yOffset;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          ribbon === 0 ? 'rgba(125, 211, 252, 0.55)' : 'rgba(96, 165, 250, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Core shimmering sphere
      const coreRadius = baseRadius * (0.72 + smoothedAmp * 0.18);
      const coreGrad = ctx.createRadialGradient(
        cx - coreRadius * 0.25,
        cy - coreRadius * 0.28,
        coreRadius * 0.1,
        cx,
        cy,
        coreRadius
      );
      if (currentStatus === 'muted') {
        coreGrad.addColorStop(0, '#94A3B8');
        coreGrad.addColorStop(0.55, '#475569');
        coreGrad.addColorStop(1, '#1E293B');
      } else {
        coreGrad.addColorStop(0, '#E0F2FE');
        coreGrad.addColorStop(0.35, '#60A5FA');
        coreGrad.addColorStop(0.75, '#2563EB');
        coreGrad.addColorStop(1, '#1E3A8A');
      }
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle inner specular highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
      ctx.beginPath();
      ctx.ellipse(
        cx - coreRadius * 0.24,
        cy - coreRadius * 0.28,
        coreRadius * 0.34,
        coreRadius * 0.18,
        -0.55,
        0,
        Math.PI * 2
      );
      ctx.fill();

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

  const handleManualSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    const val = manualText.trim();
    if (!val) return;
    setManualText('');
    void submitVoiceTurn(val);
  };

  const statusText =
    status === 'muted'
      ? f.voiceLiveMuted
      : status === 'thinking'
      ? f.voiceLiveThinking
      : status === 'speaking'
      ? f.voiceLiveSpeaking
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
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
          style={{
            background:
              'linear-gradient(160deg, #12151C 0%, #172336 48%, #1C3557 100%)',
          }}
          className="fixed inset-0 z-50 flex flex-col justify-between text-white overflow-hidden select-none"
        >
          {/* Top Bar */}
          <div className="relative z-10 flex items-start justify-between gap-3 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse" />
                <span className="font-display text-base font-semibold tracking-tight text-white">
                  {f.voiceLiveTitle}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-100">
                  <MaterialFeatureIcon iconKey={personaMeta.iconKey} className="w-3.5 h-3.5 text-sky-200" />
                  <span>{f.voicePersonas[voicePersona].title}</span>
                </span>
              </div>
              <p className="text-xs font-medium text-sky-200/85">{statusText}</p>
            </div>

            {/* Optional Compact Live Camera Preview Card */}
            {isCameraOn && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative w-28 sm:w-36 aspect-[3/4] rounded-[22px] overflow-hidden border border-white/20 bg-black/50 shadow-2xl shrink-0"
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
                  className="absolute bottom-2 end-2 w-9 h-9 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-white flex items-center justify-center active:scale-90 transition-transform"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </div>

          {/* Center Living Equalizer Sphere & Transcript */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 min-h-0">
            <div className="w-full max-w-md h-[250px] sm:h-[310px] flex items-center justify-center">
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="w-full h-full"
              />
            </div>

            <div className="w-full max-w-lg text-center space-y-2.5 px-2 mt-1">
              {liveTranscript && (
                <p className="text-sm sm:text-base font-medium text-sky-100/90 line-clamp-2">
                  “{liveTranscript}”
                </p>
              )}
              {aiReplyText && (
                <div className="max-h-28 overflow-y-auto chat-scroll rounded-2xl bg-white/[0.08] backdrop-blur-md border border-white/[0.1] px-4 py-2.5 text-sm text-white/95 leading-relaxed">
                  {aiReplyText}
                </div>
              )}
              {noticeText && (
                <p className="text-xs text-amber-200/90 leading-snug">
                  {noticeText}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Controls (Optional fallback text bar + 4 Material You Live Buttons) */}
          <div className="relative z-10 px-4 sm:px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2 space-y-4">
            {(!speechSupported || isMuted || noticeText || !voiceAutoSendOnPause) && (
              <form
                onSubmit={handleManualSend}
                className="mx-auto max-w-md flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-1.5"
              >
                <input
                  type="text"
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder={f.voiceLiveTypeFallbackPlaceholder}
                  aria-label={f.voiceLiveTypeFallbackPlaceholder}
                  className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder:text-white/55 focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  disabled={!manualText.trim()}
                  aria-label={f.voiceLiveTitle}
                  className="w-9 h-9 rounded-full bg-sky-400 hover:bg-sky-300 disabled:bg-white/15 text-[#0C192C] disabled:text-white/40 flex items-center justify-center shrink-0 transition-colors"
                >
                  <ArrowUp className="w-4 h-4 stroke-[2.2]" />
                </button>
              </form>
            )}

            {/* 4 Material You Bottom Control Pills */}
            <div className="mx-auto max-w-lg flex items-center justify-center gap-3 sm:gap-4">
              {/* 1. Video Camera */}
              <button
                type="button"
                onClick={() => setIsCameraOn((prev) => !prev)}
                aria-pressed={isCameraOn}
                aria-label={isCameraOn ? f.voiceLiveCameraOn : f.voiceLiveCameraOff}
                title={isCameraOn ? f.voiceLiveCameraOn : f.voiceLiveCameraOff}
                className={`min-w-[58px] h-[58px] px-4 rounded-full flex items-center justify-center gap-2 border transition-all active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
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
                className={`min-w-[58px] h-[58px] px-4 rounded-full flex items-center justify-center gap-2 border transition-all active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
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
                className="min-w-[58px] h-[58px] px-4 rounded-full bg-white/12 hover:bg-white/18 text-white border border-white/15 backdrop-blur-md flex items-center justify-center gap-2 transition-all active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <MessageSquare className="w-5 h-5" />
              </button>

              {/* 4. End Call / Close (High-contrast Red Pill) */}
              <button
                type="button"
                onClick={() => {
                  cleanupAll();
                  onClose();
                }}
                aria-label={f.voiceLiveEndCall}
                title={f.voiceLiveEndCall}
                className="min-w-[74px] h-[58px] px-6 rounded-full bg-[#EA4335] hover:bg-[#D93025] text-white shadow-[0_10px_28px_rgba(234,67,53,0.4)] flex items-center justify-center gap-1.5 font-semibold text-sm transition-all active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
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
