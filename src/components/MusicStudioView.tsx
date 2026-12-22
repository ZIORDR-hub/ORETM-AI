import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Disc3,
  Headphones,
  Music,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { GeneratedMusicTrack, MusicGenreId } from '../types/chat';
import {
  MUSIC_GENRES,
  buildFallbackLyrics,
  getMusicGenreMeta,
  type MusicGenreMeta,
} from '../utils/pluginsAndMusic';
import { ORETMIK_COSTS } from '../utils/tokenEconomy';
import { MaterialFeatureIcon, OretmikBrandIcon } from './BrandIcons';
import {
  RPG_MP3_TRACK_ORDER,
  RPG_MP3_TRACKS,
  type RpgBgmTrackKey,
} from '../utils/freibergRpgAudio';

const TRACKS_STORAGE_KEY = 'oretm_music_tracks_v1';
const TRACK_DURATION_SEC = 60;

interface MusicStudioViewProps {
  onBackToChat: () => void;
  onAskAiLyrics: (prompt: string) => Promise<string>;
  onTrackCreated?: () => void;
  oretmikBalance?: number;
  musicVolume?: number;
  onMusicVolumeChange?: (nextVol: number) => void;
  onOpenStore?: () => void;
}

function loadSavedTracks(): GeneratedMusicTrack[] {
  try {
    const raw = localStorage.getItem(TRACKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is GeneratedMusicTrack =>
        Boolean(t) &&
        typeof t.id === 'string' &&
        typeof t.title === 'string' &&
        typeof t.genre === 'string' &&
        typeof t.lyrics === 'string'
    );
  } catch {
    return [];
  }
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

function TrackCoverArt({
  title,
  genre,
  spinning = false,
  sizeClass = 'w-20 h-20',
}: {
  title: string;
  genre: MusicGenreMeta;
  spinning?: boolean;
  sizeClass?: string;
}) {
  const hash = useMemo(() => {
    let h = 0;
    for (let i = 0; i < title.length; i++) {
      h = (h * 31 + title.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  }, [title]);

  const [c1, c2] = genre.gradient;
  const ringRadius = 24 + (hash % 10);

  return (
    <div
      className={`${sizeClass} relative rounded-[24px] overflow-hidden shadow-md border border-white/15 shrink-0 select-none`}
      style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
    >
      <svg
        viewBox="0 0 100 100"
        className={`w-full h-full ${spinning ? 'animate-[spin_10s_linear_infinite]' : ''}`}
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="42" fill="rgba(255,255,255,0.08)" />
        <circle
          cx="50"
          cy="50"
          r={ringRadius}
          fill="none"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="2.5"
          strokeDasharray="10 6"
        />
        <circle cx="50" cy="50" r="14" fill="rgba(15,17,24,0.65)" />
        <circle cx="50" cy="50" r="4.5" fill="#FFFFFF" />
      </svg>
      <span className="absolute bottom-1.5 end-1.5 w-6 h-6 rounded-full bg-black/45 backdrop-blur-xs text-white flex items-center justify-center shadow">
        <MaterialFeatureIcon iconKey={genre.iconKey} className="w-3.5 h-3.5" />
      </span>
    </div>
  );
}

export function MusicStudioView({
  onBackToChat,
  onAskAiLyrics,
  onTrackCreated,
  oretmikBalance = 0,
  musicVolume = 0.72,
  onMusicVolumeChange,
  onOpenStore,
}: MusicStudioViewProps) {
  const [tracks, setTracks] = useState<GeneratedMusicTrack[]>(() => loadSavedTracks());
  const [prompt, setPrompt] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<MusicGenreId>('turkish-beat');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(
    () => tracks[0]?.id ?? null
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [volume, setVolume] = useState(musicVolume);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Curated ORETM & OneShot MP3 soundtrack player state (Track #1: 144. Underwater Main Menu)
  const [activeOstKey, setActiveOstKey] = useState<RpgBgmTrackKey>(
    () => RPG_MP3_TRACK_ORDER[0] ?? 'school'
  );
  const [ostPlaying, setOstPlaying] = useState(false);
  const [ostLoop, setOstLoop] = useState(true);
  const [ostCurrentSec, setOstCurrentSec] = useState(0);
  const [ostDurationSec, setOstDurationSec] = useState(0);
  const [ostNotice, setOstNotice] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const schedulerTimerRef = useRef<number | null>(null);
  const clockTimerRef = useRef<number | null>(null);
  const stepIndexRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const mp3AudioRef = useRef<HTMLAudioElement | null>(null);
  const ostFadeRafRef = useRef<number | null>(null);
  const ostEqCanvasRef = useRef<HTMLCanvasElement>(null);
  const ostRafRef = useRef<number | null>(null);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;

  const activeTrack = useMemo(
    () => tracks.find((t) => t.id === activeTrackId) ?? tracks[0] ?? null,
    [tracks, activeTrackId]
  );

  const activeGenreMeta = useMemo(
    () => getMusicGenreMeta(activeTrack?.genre ?? selectedGenre),
    [activeTrack?.genre, selectedGenre]
  );

  useEffect(() => {
    try {
      localStorage.setItem(TRACKS_STORAGE_KEY, JSON.stringify(tracks.slice(0, 24)));
    } catch {
      // Ignore storage quota errors
    }
  }, [tracks]);

  const stopAudioEngine = useCallback(() => {
    if (schedulerTimerRef.current !== null) {
      window.clearInterval(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
    if (clockTimerRef.current !== null) {
      window.clearInterval(clockTimerRef.current);
      clockTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
      masterGainRef.current = null;
      analyserRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const cancelOstFade = useCallback(() => {
    if (ostFadeRafRef.current !== null) {
      cancelAnimationFrame(ostFadeRafRef.current);
      ostFadeRafRef.current = null;
    }
  }, []);

  const fadeAudioTo = useCallback(
    (
      el: HTMLAudioElement,
      fromVol: number,
      toVol: number,
      durationMs: number,
      onDone?: () => void
    ) => {
      cancelOstFade();
      const startTs = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startTs) / Math.max(1, durationMs));
        const eased = t * t * (3 - 2 * t);
        try {
          el.volume = Math.max(0, Math.min(1, fromVol + (toVol - fromVol) * eased));
        } catch {
          // ignore
        }
        if (t < 1) {
          ostFadeRafRef.current = requestAnimationFrame(step);
        } else {
          ostFadeRafRef.current = null;
          onDone?.();
        }
      };
      ostFadeRafRef.current = requestAnimationFrame(step);
    },
    [cancelOstFade]
  );

  const stopMp3Player = useCallback(
    (release = false) => {
      cancelOstFade();
      const el = mp3AudioRef.current;
      if (el) {
        try {
          el.pause();
          if (release) {
            el.removeAttribute('src');
            el.load();
          }
        } catch {
          // ignore audio cleanup error
        }
      }
      setOstPlaying(false);
    },
    [cancelOstFade]
  );

  useEffect(() => {
    return () => {
      stopAudioEngine();
      stopMp3Player(true);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (ostRafRef.current !== null) {
        cancelAnimationFrame(ostRafRef.current);
      }
    };
  }, [stopAudioEngine, stopMp3Player]);

  useEffect(() => {
    setVolume(musicVolume);
  }, [musicVolume]);

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        volume,
        audioCtxRef.current.currentTime,
        0.04
      );
    }
    if (mp3AudioRef.current) {
      if (ostFadeRafRef.current === null) {
        mp3AudioRef.current.volume = Math.max(0, Math.min(1, volume));
      }
      mp3AudioRef.current.loop = ostLoop;
    }
  }, [volume, ostLoop]);

  const handleVolumeChange = useCallback(
    (nextVol: number) => {
      const clamped = Math.max(0, Math.min(1, nextVol));
      setVolume(clamped);
      onMusicVolumeChange?.(clamped);
    },
    [onMusicVolumeChange]
  );

  // Animated Equalizer Canvas for OST MP3 Player (resolves CSS vars cleanly for Canvas 2D)
  useEffect(() => {
    const canvas = ostEqCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bars = 24;
    const smooth = new Float32Array(bars).fill(4);
    let tick = 0;

    const renderBars = () => {
      tick += 0.14;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const gap = 3;
      const bw = Math.max(3, (w - gap * (bars - 1)) / bars);

      const cs = getComputedStyle(document.documentElement);
      const accentTop = cs.getPropertyValue('--m3-accent').trim() || '#2563eb';
      const accentBottom = cs.getPropertyValue('--m3-accent-ink').trim() || '#1d4ed8';

      for (let i = 0; i < bars; i++) {
        const target = ostPlaying
          ? 6 +
            Math.abs(Math.sin(tick + i * 0.55) * 0.6 + Math.cos(tick * 1.4 - i * 0.35) * 0.4) *
              (h - 8)
          : 4;
        smooth[i] += (target - smooth[i]) * (ostPlaying ? 0.32 : 0.18);
        const bh = smooth[i];
        const x = i * (bw + gap);
        const y = h - bh;
        if (ostPlaying) {
          const grad = ctx.createLinearGradient(0, y, 0, h);
          grad.addColorStop(0, accentTop);
          grad.addColorStop(1, accentBottom);
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = 'rgba(130, 140, 165, 0.32)';
        }
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, 2);
        ctx.fill();
      }
      ostRafRef.current = requestAnimationFrame(renderBars);
    };

    ostRafRef.current = requestAnimationFrame(renderBars);
    return () => {
      if (ostRafRef.current !== null) {
        cancelAnimationFrame(ostRafRef.current);
        ostRafRef.current = null;
      }
    };
  }, [ostPlaying]);

  // Live AnalyserNode Canvas Equalizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const barCount = 28;
    const smoothHeights = new Float32Array(barCount).fill(4);

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const analyser = analyserRef.current;
      let freqData: Uint8Array<ArrayBuffer> | null = null;
      if (analyser && isPlaying) {
        freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        analyser.getByteFrequencyData(freqData);
      }

      const gap = 4;
      const barWidth = Math.max(3, (width - gap * (barCount - 1)) / barCount);

      for (let i = 0; i < barCount; i++) {
        let targetH = 5;
        if (freqData && isPlaying) {
          const bin = Math.min(
            freqData.length - 1,
            Math.floor((i / barCount) * freqData.length * 0.85)
          );
          const norm = freqData[bin] / 255;
          targetH = Math.max(6, norm * (height - 6));
        }
        smoothHeights[i] += (targetH - smoothHeights[i]) * (isPlaying ? 0.35 : 0.16);
        const h = smoothHeights[i];
        const x = i * (barWidth + gap);
        const y = height - h;

        const grad = ctx.createLinearGradient(0, y, 0, height);
        grad.addColorStop(0, activeGenreMeta.gradient[1]);
        grad.addColorStop(1, activeGenreMeta.gradient[0]);
        ctx.fillStyle = isPlaying ? grad : 'rgba(130, 140, 165, 0.35)';

        ctx.beginPath();
        const radius = Math.min(4, barWidth / 2);
        ctx.roundRect(x, y, barWidth, h, [radius, radius, 2, 2]);
        ctx.fill();
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [activeGenreMeta.gradient, isPlaying]);

  const scheduleBeatStep = useCallback(
    (ctx: AudioContext, master: GainNode, genre: MusicGenreMeta, step: number) => {
      const now = ctx.currentTime + 0.02;
      const barStep = step % 16;
      const barIdx = Math.floor(step / 16) % genre.bassNotes.length;

      // Kick drum pattern
      const kickHits =
        genre.id === 'pop' || genre.id === 'cyberpunk'
          ? [0, 4, 8, 12]
          : genre.id === 'turkish-beat'
          ? [0, 3, 6, 8, 12]
          : [0, 6, 8, 14];
      if (kickHits.includes(barStep)) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.13);
        gain.gain.setValueAtTime(0.85, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.23);
      }

      // Snare / Clap on 4 & 12
      if (barStep === 4 || barStep === 12) {
        const bufferSize = Math.floor(ctx.sampleRate * 0.14);
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = genre.id === 'lofi' ? 1100 : 1850;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(genre.id === 'lofi' ? 0.24 : 0.42, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        noise.start(now);
      }

      // Hi-hat on even steps + trap rolls for phonk/rap
      const hatHit =
        barStep % 2 === 0 ||
        ((genre.id === 'phonk' || genre.id === 'rap') &&
          (barStep === 11 || barStep === 15));
      if (hatHit) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 6500;
        osc.type = 'square';
        osc.frequency.value = 340 + (barStep % 3) * 70;
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(hp);
        hp.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.05);
      }

      // Bass on downbeats & syncopation
      if (barStep === 0 || barStep === 6 || barStep === 10) {
        const bassMidi = genre.bassNotes[barIdx];
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = genre.id === 'lofi' ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(midiToFreq(bassMidi), now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(genre.id === 'cyberpunk' ? 420 : 260, now);
        gain.gain.setValueAtTime(0.38, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.37);
      }

      // Lead / Arp melody
      if (barStep % 2 === 0) {
        const noteIdx = (Math.floor(barStep / 2) + barIdx) % genre.leadNotes.length;
        const leadMidi = genre.leadNotes[noteIdx];
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type =
          genre.id === 'phonk'
            ? 'square'
            : genre.id === 'lofi'
            ? 'sine'
            : genre.id === 'turkish-beat'
            ? 'triangle'
            : 'sawtooth';
        osc.frequency.setValueAtTime(midiToFreq(leadMidi), now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(genre.id === 'lofi' ? 1400 : 2800, now);
        gain.gain.setValueAtTime(genre.id === 'phonk' ? 0.14 : 0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 0.25);
      }
    },
    []
  );

  const startPlayback = useCallback(
    async (trackToPlay?: GeneratedMusicTrack | null) => {
      const targetTrack = trackToPlay ?? activeTrack;
      if (!targetTrack) return;
      stopMp3Player();
      stopAudioEngine();

      const genreMeta = getMusicGenreMeta(targetTrack.genre);
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) {
        setStatusNotice('Web Audio API не поддерживается в этом браузере.');
        return;
      }

      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      const master = ctx.createGain();
      master.gain.value = volume;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;

      master.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      masterGainRef.current = master;
      analyserRef.current = analyser;
      stepIndexRef.current = 0;
      setIsPlaying(true);

      const stepMs = Math.max(90, Math.round((60_000 / targetTrack.bpm) / 4));
      scheduleBeatStep(ctx, master, genreMeta, 0);

      schedulerTimerRef.current = window.setInterval(() => {
        stepIndexRef.current += 1;
        if (audioCtxRef.current && masterGainRef.current) {
          scheduleBeatStep(
            audioCtxRef.current,
            masterGainRef.current,
            genreMeta,
            stepIndexRef.current
          );
        }
      }, stepMs);

      clockTimerRef.current = window.setInterval(() => {
        setCurrentSec((prev) => {
          const next = prev + 1;
          if (next >= TRACK_DURATION_SEC) {
            return 0;
          }
          return next;
        });
      }, 1000);
    },
    [activeTrack, scheduleBeatStep, stopAudioEngine, stopMp3Player, volume]
  );

  const playOstTrack = useCallback(
    async (key: RpgBgmTrackKey) => {
      stopAudioEngine();
      cancelOstFade();
      setOstNotice(null);
      const trackMeta = RPG_MP3_TRACKS[key];
      const audioEl = mp3AudioRef.current;
      if (!audioEl || !trackMeta) return;

      const isSame = activeOstKey === key && audioEl.src.endsWith(trackMeta.url);
      if (isSame && ostPlaying) {
        const startVol = audioEl.volume;
        fadeAudioTo(audioEl, startVol, 0, 220, () => {
          audioEl.pause();
          setOstPlaying(false);
        });
        return;
      }

      const targetVol = Math.max(0, Math.min(1, volumeRef.current));
      const startTrackOnEl = async () => {
        if (!isSame) {
          audioEl.pause();
          audioEl.src = trackMeta.url;
          audioEl.currentTime = 0;
          setOstCurrentSec(0);
          setOstDurationSec(0);
        }
        audioEl.loop = ostLoop;
        audioEl.volume = 0;
        try {
          await audioEl.play();
          setOstPlaying(true);
          fadeAudioTo(audioEl, 0, targetVol, 380);
        } catch {
          setOstPlaying(false);
          setOstNotice('Нажмите Play ещё раз для запуска аудиопотока в браузере.');
        }
      };

      setActiveOstKey(key);
      if (!isSame && !audioEl.paused && audioEl.volume > 0.02) {
        fadeAudioTo(audioEl, audioEl.volume, 0, 180, () => {
          void startTrackOnEl();
        });
      } else {
        await startTrackOnEl();
      }
    },
    [activeOstKey, cancelOstFade, fadeAudioTo, ostLoop, ostPlaying, stopAudioEngine]
  );

  const stepOstTrack = useCallback(
    (delta: -1 | 1) => {
      const idx = Math.max(0, RPG_MP3_TRACK_ORDER.indexOf(activeOstKey));
      const nextIdx =
        (idx + delta + RPG_MP3_TRACK_ORDER.length) % RPG_MP3_TRACK_ORDER.length;
      const nextKey = RPG_MP3_TRACK_ORDER[nextIdx] ?? RPG_MP3_TRACK_ORDER[0];
      if (nextKey) {
        void playOstTrack(nextKey);
      }
    },
    [activeOstKey, playOstTrack]
  );

  const handleStopOstTrack = useCallback(() => {
    const audioEl = mp3AudioRef.current;
    if (!audioEl) {
      setOstPlaying(false);
      setOstCurrentSec(0);
      return;
    }
    if (!audioEl.paused && audioEl.volume > 0.02) {
      fadeAudioTo(audioEl, audioEl.volume, 0, 220, () => {
        audioEl.pause();
        audioEl.currentTime = 0;
        setOstPlaying(false);
        setOstCurrentSec(0);
      });
    } else {
      audioEl.pause();
      audioEl.currentTime = 0;
      setOstPlaying(false);
      setOstCurrentSec(0);
    }
  }, [fadeAudioTo]);

  const handleTogglePlay = () => {
    if (!activeTrack) return;
    if (isPlaying) {
      stopAudioEngine();
    } else {
      void startPlayback(activeTrack);
    }
  };

  const handleStopTrack = () => {
    stopAudioEngine();
    setCurrentSec(0);
  };

  const handleGenerateTrack = async () => {
    if (isGenerating) return;
    const genre = getMusicGenreMeta(selectedGenre);
    const cleanTopic = prompt.trim() || `${genre.label} вайб для ORETM AI`;
    setIsGenerating(true);
    setStatusNotice(null);

    let generatedTitle = `${genre.label}: ${cleanTopic.slice(0, 32)}`;
    let generatedLyrics = '';

    try {
      const aiPrompt = `Напиши короткий, яркий и ритмичный текст песни (Куплет 1, Припев, Куплет 2) в жанре «${genre.label}» (${genre.bpm} BPM) на тему: «${cleanTopic}». Первой строкой напиши строго название трека в формате: НАЗВАНИЕ: <короткое название>. Затем сразу текст песни.`;
      const reply = await onAskAiLyrics(aiPrompt);
      const lines = reply.split('\n');
      const titleLineIdx = lines.findIndex((l) =>
        /^\s*(название|title)\s*:/i.test(l)
      );
      if (titleLineIdx >= 0) {
        const parsedTitle = lines[titleLineIdx]
          .replace(/^\s*(название|title)\s*:/i, '')
          .replace(/[*#«»"]/g, '')
          .trim();
        if (parsedTitle.length >= 2) {
          generatedTitle = parsedTitle.slice(0, 56);
        }
        generatedLyrics = lines
          .filter((_, idx) => idx !== titleLineIdx)
          .join('\n')
          .trim();
      } else {
        generatedLyrics = reply.trim();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (/оретмик/i.test(msg)) {
        setStatusNotice(msg);
        setIsGenerating(false);
        return;
      }
      generatedLyrics = buildFallbackLyrics(cleanTopic, genre);
      setStatusNotice('Текст создан встроенным генератором студии (офлайн-режим).');
    }

    if (!generatedLyrics) {
      generatedLyrics = buildFallbackLyrics(cleanTopic, genre);
    }

    const newTrack: GeneratedMusicTrack = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: generatedTitle,
      prompt: cleanTopic,
      genre: genre.id,
      bpm: genre.bpm,
      lyrics: generatedLyrics,
      createdAt: Date.now(),
    };

    setTracks((prev) => [newTrack, ...prev].slice(0, 24));
    setActiveTrackId(newTrack.id);
    setCurrentSec(0);
    setIsGenerating(false);
    onTrackCreated?.();
    void startPlayback(newTrack);
  };

  return (
    <div className="min-h-full pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 px-3.5 sm:px-6 py-2 m3-glass-bar bg-[#F7F9FD]/92 dark:bg-[#121318]/92 backdrop-blur-xl border-b border-black/[0.05] dark:border-white/[0.06]">
        <div className="mx-auto max-w-4xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                stopAudioEngine();
                stopMp3Player(true);
                onBackToChat();
              }}
              aria-label="Назад в чат"
              className="w-11 h-11 rounded-full flex items-center justify-center bg-white/80 dark:bg-[#1E2028] border border-black/[0.06] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#F0F2F8] hover:bg-white dark:hover:bg-[#262936] active:scale-[0.94] m3-transition shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                ORETM Music Studio
              </h1>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                ИИ-лирика, обложки и живой Web Audio бит-синтезатор
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenStore && (
              <button
                type="button"
                onClick={onOpenStore}
                title="Открыть магазин Оретмиков"
                className="min-h-[38px] px-3 rounded-full bg-white dark:bg-[#1E2028] border border-black/[0.07] dark:border-white/[0.08] text-xs font-mono font-semibold text-[#111318] dark:text-[#F0F2F8] inline-flex items-center gap-1.5 active:scale-[0.96] m3-transition tabular-nums"
              >
                <OretmikBrandIcon className="w-4 h-4 shrink-0" />
                <span>{oretmikBalance}</span>
              </button>
            )}
            <span
              style={{
                backgroundColor: 'var(--m3-accent-soft)',
                color: 'var(--m3-accent-ink)',
              }}
              className="px-3 py-1 rounded-full text-xs font-semibold tabular-nums shrink-0"
            >
              {tracks.length} трек.
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-3.5 sm:px-6 pt-5 space-y-5">
        {/* Curated ORETM & OneShot MP3 Soundtrack Player (Track #1: 144. Underwater Main Menu) */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className="m3-airy-card rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-4 shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none"
        >
          <audio
            ref={mp3AudioRef}
            preload="metadata"
            loop={ostLoop}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setOstDurationSec(d);
            }}
            onTimeUpdate={(e) => {
              setOstCurrentSec(e.currentTarget.currentTime);
            }}
            onEnded={() => {
              if (!ostLoop) setOstPlaying(false);
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                  Саундтреки ORETM: Freiberg Quest
                </h2>
                <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                  Фрайберг, Дрезден, мировые города, школа Охайн и атмосферный эмбиент меню
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setOstLoop((v) => !v)}
                aria-label="Повтор трека"
                className={`min-h-[38px] px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 m3-transition ${
                  ostLoop
                    ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8]'
                    : 'border-black/[0.07] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#5A5F72] dark:text-[#9FA4B5]'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>Повтор</span>
              </button>
              {ostPlaying && (
                <button
                  type="button"
                  onClick={handleStopOstTrack}
                  aria-label="Остановить OST"
                  className="w-9 h-9 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-[#111318] dark:text-[#F0F2F8] flex items-center justify-center"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Active OST Track Control Strip */}
          <div className="rounded-2xl bg-[#F4F6FB] dark:bg-[#14161D] border border-black/[0.05] dark:border-white/[0.06] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => stepOstTrack(-1)}
                  aria-label="Предыдущий трек OST"
                  className="w-8 h-8 rounded-full bg-white dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-[#111318] dark:text-[#F0F2F8] flex items-center justify-center active:scale-[0.94] shrink-0"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void playOstTrack(activeOstKey)}
                  aria-label={ostPlaying ? 'Пауза OST' : 'Воспроизвести OST'}
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="w-11 h-11 rounded-full flex items-center justify-center shadow-sm active:scale-[0.94] shrink-0"
                >
                  {ostPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 ms-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => stepOstTrack(1)}
                  aria-label="Следующий трек OST"
                  className="w-8 h-8 rounded-full bg-white dark:bg-[#232632] border border-black/[0.06] dark:border-white/[0.08] text-[#111318] dark:text-[#F0F2F8] flex items-center justify-center active:scale-[0.94] shrink-0"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
                <div className="min-w-0 ps-1">
                  <div className="font-display text-sm font-bold text-[#111318] dark:text-[#F0F2F8] truncate">
                    {RPG_MP3_TRACKS[activeOstKey].title}
                  </div>
                  <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                    {RPG_MP3_TRACKS[activeOstKey].subtitle}
                  </div>
                </div>
              </div>

              <canvas
                ref={ostEqCanvasRef}
                width={150}
                height={34}
                className="hidden sm:block w-[150px] h-[34px] shrink-0"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="flex-1 flex items-center gap-2">
                <span className="text-[11px] font-mono tabular-nums text-[#5A5F72] dark:text-[#9FA4B5] w-9">
                  {formatClock(ostCurrentSec)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1, Math.floor(ostDurationSec || 120))}
                  value={Math.min(
                    Math.floor(ostCurrentSec),
                    Math.max(1, Math.floor(ostDurationSec || 120))
                  )}
                  onChange={(e) => {
                    const nextSec = Number(e.target.value);
                    setOstCurrentSec(nextSec);
                    if (mp3AudioRef.current) {
                      mp3AudioRef.current.currentTime = nextSec;
                    }
                  }}
                  aria-label="Перемотка OST"
                  className="m3-slider flex-1 bg-[#DCE2F0] dark:bg-[#2D3142]"
                />
                <span className="text-[11px] font-mono tabular-nums text-[#5A5F72] dark:text-[#9FA4B5] w-9 text-end">
                  {ostDurationSec > 0
                    ? formatClock(ostDurationSec)
                    : RPG_MP3_TRACKS[activeOstKey].durationLabel}
                </span>
              </div>

              <div className="flex items-center gap-2 sm:w-32 shrink-0">
                <Volume2 className="w-4 h-4 text-[#5A5F72] dark:text-[#9FA4B5] shrink-0" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="Громкость плеера"
                  className="m3-slider flex-1 bg-[#DCE2F0] dark:bg-[#2D3142]"
                />
              </div>
            </div>

            {ostNotice && (
              <p className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5]">{ostNotice}</p>
            )}
          </div>

          {/* Soundtrack Playlist (144. Underwater Main Menu is #1) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {RPG_MP3_TRACK_ORDER.map((key, idx) => {
              const item = RPG_MP3_TRACKS[key];
              const isSelected = activeOstKey === key;
              const isTrackPlaying = isSelected && ostPlaying;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => void playOstTrack(key)}
                  className={`min-h-[54px] px-3.5 py-2.5 rounded-2xl border text-start flex items-center justify-between gap-2.5 active:scale-[0.98] m3-transition ${
                    isSelected
                      ? 'border-[var(--m3-accent)] bg-[var(--m3-accent-soft)] text-[#111318] dark:text-[#F0F2F8]'
                      : 'border-black/[0.06] dark:border-white/[0.08] bg-[#F5F7FC] dark:bg-[#232632] text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-[#ECF0F9] dark:hover:bg-[#2B2F3D]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      style={
                        isSelected
                          ? {
                              backgroundColor: 'var(--m3-accent)',
                              color: 'var(--m3-on-accent)',
                            }
                          : undefined
                      }
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 tabular-nums ${
                        isSelected
                          ? ''
                          : 'bg-white dark:bg-[#1B1D26] text-[#5A5F72] dark:text-[#9FA4B5]'
                      }`}
                    >
                      {isTrackPlaying ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : isSelected ? (
                        <Play className="w-3.5 h-3.5 ms-0.5" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold truncate">
                        {item.title}
                      </span>
                      <span className="block text-[10.5px] text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                        {item.subtitle}
                      </span>
                    </span>
                  </span>
                  <span className="text-[11px] font-mono text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums shrink-0">
                    {item.durationLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.section>

        {/* Track Creator Card */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
          className="m3-airy-card rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-4 shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 m3-icon-badge flex items-center justify-center shrink-0">
              <Music className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-[#111318] dark:text-[#F0F2F8]">
                Создать новый трек
              </h2>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                Выберите жанр, опишите идею — студия сгенерирует бит и слова
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {MUSIC_GENRES.map((genre) => {
              const selected = selectedGenre === genre.id;
              return (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => setSelectedGenre(genre.id)}
                  style={
                    selected
                      ? {
                          backgroundColor: 'var(--m3-accent-container)',
                          color: 'var(--m3-on-accent-container)',
                          borderColor: 'var(--m3-accent)',
                        }
                      : undefined
                  }
                  className={`min-h-[54px] px-3 py-2 rounded-2xl border text-start flex items-center justify-between gap-2 active:scale-[0.97] m3-transition ${
                    selected
                      ? 'font-semibold shadow-2xs'
                      : 'bg-[#F5F7FC] dark:bg-[#232632] border-black/[0.06] dark:border-white/[0.08] text-[#1A1C22] dark:text-[#E6E1E5] hover:bg-[#ECF0F9] dark:hover:bg-[#2A2E3D]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] flex items-center justify-center shrink-0">
                      <MaterialFeatureIcon iconKey={genre.iconKey} className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs sm:text-[13px] truncate">{genre.label}</span>
                  </span>
                  <span className="text-[10.5px] font-mono opacity-75 tabular-nums shrink-0">
                    {genre.bpm}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleGenerateTrack();
              }}
              placeholder="О чём трек? Например: ночной Стамбул, дрифт по автобану, кодинг..."
              className="flex-1 min-h-[48px] px-4 rounded-2xl bg-[#F2F4FA] dark:bg-[#232632] border border-black/[0.07] dark:border-white/[0.08] text-sm text-[#111318] dark:text-[#F0F2F8] placeholder:text-[#8A90A2] focus:outline-none focus:border-[var(--m3-accent)]"
            />
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void handleGenerateTrack()}
              style={{
                backgroundColor: 'var(--m3-accent)',
                color: 'var(--m3-on-accent)',
              }}
              className="min-h-[48px] px-6 rounded-full font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm active:scale-[0.97] m3-transition disabled:opacity-60 shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isGenerating
                  ? 'Сочиняю…'
                  : `Создать трек · ${ORETMIK_COSTS.musicTrack} Ор.`}
              </span>
            </button>
          </div>

          {statusNotice && (
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">{statusNotice}</p>
          )}
        </motion.section>

        {/* Active Player + Equalizer + Lyrics */}
        {activeTrack && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
            className="m3-airy-card rounded-[28px] m3-glass-surface bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-5 space-y-4 shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <TrackCoverArt
                  title={activeTrack.title}
                  genre={activeGenreMeta}
                  spinning={isPlaying}
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      style={{
                        backgroundColor: 'var(--m3-accent-container)',
                        color: 'var(--m3-on-accent-container)',
                      }}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5"
                    >
                      <MaterialFeatureIcon iconKey={activeGenreMeta.iconKey} className="w-3.5 h-3.5" />
                      <span>{activeGenreMeta.label}</span>
                    </span>
                    <span className="text-[11px] font-mono text-[#5A5F72] dark:text-[#9FA4B5] tabular-nums">
                      {activeTrack.bpm} BPM
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111318] dark:text-[#F0F2F8] truncate">
                    {activeTrack.title}
                  </h3>
                  <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                    {activeGenreMeta.moodDesc}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Пауза' : 'Играть'}
                  style={{
                    backgroundColor: 'var(--m3-accent)',
                    color: 'var(--m3-on-accent)',
                  }}
                  className="w-12 h-12 rounded-full flex items-center justify-center shadow-md active:scale-[0.94] m3-transition"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 ms-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleStopTrack}
                  aria-label="Стоп"
                  className="w-11 h-11 rounded-full bg-[#F2F4FA] dark:bg-[#232632] text-[#323746] dark:text-[#D5D9E6] flex items-center justify-center hover:bg-[#E7ECF7] dark:hover:bg-[#2C3040] active:scale-[0.94] m3-transition"
                >
                  <Square className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Real-time Equalizer Canvas */}
            <div className="rounded-2xl bg-[#F4F6FB] dark:bg-[#14161D] border border-black/[0.05] dark:border-white/[0.06] px-3 py-2.5">
              <canvas
                ref={canvasRef}
                width={560}
                height={68}
                className="w-full h-[68px] block"
              />
            </div>

            {/* Progress Bar & Volume */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 flex items-center gap-2.5">
                <span className="text-[11px] font-mono tabular-nums text-[#5A5F72] dark:text-[#9FA4B5] w-9">
                  {formatClock(currentSec)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={TRACK_DURATION_SEC}
                  value={currentSec}
                  onChange={(e) => setCurrentSec(Number(e.target.value))}
                  aria-label="Позиция трека"
                  className="m3-slider flex-1 bg-[#DCE2F0] dark:bg-[#2D3142]"
                />
                <span className="text-[11px] font-mono tabular-nums text-[#5A5F72] dark:text-[#9FA4B5] w-9 text-end">
                  {formatClock(TRACK_DURATION_SEC)}
                </span>
              </div>

              <div className="flex items-center gap-2 sm:w-36 shrink-0">
                <Volume2 className="w-4 h-4 text-[#5A5F72] dark:text-[#9FA4B5] shrink-0" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="Громкость"
                  className="m3-slider flex-1 bg-[#DCE2F0] dark:bg-[#2D3142]"
                />
              </div>
            </div>

            {/* Lyrics Display */}
            <div className="rounded-2xl bg-[#F5F7FC] dark:bg-[#232632] p-4 max-h-60 overflow-y-auto chat-scroll">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5A5F72] dark:text-[#9FA4B5] mb-2">
                Текст трека
              </div>
              <pre className="whitespace-pre-wrap font-sans text-[13.5px] leading-relaxed text-[#1A1C22] dark:text-[#E6E1E5]">
                {activeTrack.lyrics}
              </pre>
            </div>
          </motion.section>
        )}

        {/* Saved Tracks List */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-sm font-semibold text-[#111318] dark:text-[#F0F2F8]">
              Ваша фонотека
            </h2>
          </div>

          {tracks.length === 0 ? (
            <div className="rounded-[24px] bg-white dark:bg-[#1B1D26] border border-black/[0.06] dark:border-white/[0.08] p-6 text-center space-y-2">
              <Disc3 className="w-8 h-8 mx-auto opacity-60" style={{ color: 'var(--m3-accent-ink)' }} />
              <p className="text-sm font-medium text-[#111318] dark:text-[#F0F2F8]">
                Пока нет созданных треков
              </p>
              <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5]">
                Выберите жанр выше и нажмите «Создать трек», чтобы запустить живой бит!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {tracks.map((track) => {
                const g = getMusicGenreMeta(track.genre);
                const selected = activeTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    className={`rounded-[22px] border p-3 flex items-center justify-between gap-3 m3-transition ${
                      selected
                        ? 'bg-[var(--m3-accent-soft)] border-[var(--m3-accent)]/45'
                        : 'bg-white dark:bg-[#1B1D26] border-black/[0.06] dark:border-white/[0.08]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTrackId(track.id);
                        setCurrentSec(0);
                        void startPlayback(track);
                      }}
                      className="flex-1 min-w-0 flex items-center gap-3 text-start"
                    >
                      <TrackCoverArt
                        title={track.title}
                        genre={g}
                        spinning={selected && isPlaying}
                        sizeClass="w-12 h-12"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#111318] dark:text-[#F0F2F8] truncate">
                          {track.title}
                        </div>
                        <div className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] truncate">
                          {g.label} · {track.bpm} BPM
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (activeTrack?.id === track.id) {
                          stopAudioEngine();
                        }
                        setTracks((prev) => prev.filter((item) => item.id !== track.id));
                      }}
                      aria-label={`Удалить трек ${track.title}`}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-[#5A5F72] hover:text-[#B3261E] hover:bg-[#FDECEA] dark:hover:bg-[#49181C]/70 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
