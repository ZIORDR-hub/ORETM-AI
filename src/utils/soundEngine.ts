import type {
  AppSettings,
  JarTierId,
  SocialCreditSoundId,
  SoundPresetOption,
} from '../types/chat';

export const DEFAULT_SOCIAL_CREDIT_UP_URL =
  '/assets/aistudio/jeancarlosmontoya-chinese-new-year-logo-01-542072_330bc37c.mp3';

export const DEFAULT_SOCIAL_CREDIT_HIGH_URL =
  '/assets/aistudio/social-credit_751J4TV_10cf6945.mp3';

export const DEFAULT_SOCIAL_CREDIT_DOWN_URL =
  '/assets/aistudio/999-social-credit-siren_28a53cb4.mp3';

export const APP_MENU_AMBIENT_URL =
  '/assets/aistudio/Level_Music_speed_6db282b5.mp3';

export const APP_NORMAL_REWARD_SFX_URL =
  '/assets/aistudio/item_get_051379b2.mp3';

export const APP_LEGENDARY_REWARD_SFX_URL =
  '/assets/aistudio/instruction1_30df79b6.mp3';

export const APP_REWARD_SFX_URL = APP_NORMAL_REWARD_SFX_URL;

// Backward-compatible alias
export const DEFAULT_SOCIAL_CREDIT_SOUND_URL = DEFAULT_SOCIAL_CREDIT_UP_URL;

export const SOCIAL_CREDIT_SOUND_PRESETS: Array<{
  id: SocialCreditSoundId;
  label: string;
  description: string;
  url: string | null;
}> = [
  {
    id: 'up',
    label: 'Рост · Китайский гонг',
    description: 'Праздничный перезвон при повышении рейтинга',
    url: DEFAULT_SOCIAL_CREDIT_UP_URL,
  },
  {
    id: 'high',
    label: 'Рубеж · Классик (+100)',
    description: 'Знакомый фирменный джингл одобрения',
    url: DEFAULT_SOCIAL_CREDIT_HIGH_URL,
  },
  {
    id: 'down',
    label: 'Тревога · Сирена (-999)',
    description: 'Экстренная сирена при потере соц. кредита',
    url: DEFAULT_SOCIAL_CREDIT_DOWN_URL,
  },
  {
    id: 'custom',
    label: 'Свой MP3 / WAV файл',
    description: 'Персональный звук из локального хранилища',
    url: null,
  },
];

export const MAX_CUSTOM_SOUND_BYTES = 2.5 * 1024 * 1024; // 2.5 MB safe localStorage limit

export type SoundEffectKind =
  | 'tap'
  | 'tab'
  | 'done'
  | 'type'
  | 'send'
  | 'chest-open'
  | 'chest-reveal'
  | 'jar-tap'
  | 'jar-shatter'
  | 'luck-up'
  | 'luck-down'
  | 'banana'
  | 'confetti'
  | 'purchase'
  | 'tokens'
  | 'oretmik'
  | 'promo'
  | 'social-credit'
  | 'advent'
  | 'casino-spin'
  | 'casino-win'
  | 'casino-lose';

export type SocialCreditSoundKind = 'up' | 'high' | 'down';

export const SOUND_PRESET_OPTIONS: Array<{
  id: SoundPresetOption;
  label: string;
  description: string;
}> = [
  {
    id: 'material',
    label: 'Google Pixel (Material You)',
    description: 'Живые тёплые маримба-клики и мягкая акустика Android 15',
  },
  {
    id: 'arcade',
    label: 'Игривый синтез',
    description: 'Звонкие мелодичные монеты и выразительные фанфары без резкости',
  },
  {
    id: 'crystal',
    label: 'Хрустальный звон',
    description: 'Чистые стеклянные переливы и воздушная акустика',
  },
  {
    id: 'soft',
    label: 'Тихий дзен',
    description: 'Мягкие приглушённые касания фетром и шёлковые ноты',
  },
];

interface SoundEngineConfig {
  enabled: boolean;
  hapticsEnabled: boolean;
  preset: SoundPresetOption;
  volume: number; // 0..1 (sfx fallback)
  sfxVolume: number; // 0..1
  musicVolume: number; // 0..1
  socialCreditSoundId: SocialCreditSoundId;
  customSocialCreditSound: string | null;
}

const engineConfig: SoundEngineConfig = {
  enabled: true,
  hapticsEnabled: true,
  preset: 'material',
  volume: 0.85,
  sfxVolume: 0.85,
  musicVolume: 0.65,
  socialCreditSoundId: 'up',
  customSocialCreditSound: null,
};

let sharedAudioCtx: AudioContext | null = null;
let lastTypeSoundAt = 0;
let activeSocialCreditAudio: HTMLAudioElement | null = null;
let unlockListenersInstalled = false;

// App Menu / Loading / Waiting Ambient (Track 6 - 18s looped ambient)
const ambientReasons = new Set<string>();
let ambientSuppressed = false;
let ambientAudioEl: HTMLAudioElement | null = null;
let ambientFadeTimer: number | null = null;
let ambientPendingGesture = false;

// Bounded short non-looping Reward / Purchase / Quest SFX (Track 4)
let activeRewardStingerEl: HTMLAudioElement | null = null;
let activeRewardStingerTimer: number | null = null;
let activeRewardStingerFadeTimer: number | null = null;

function clearAmbientFade() {
  if (ambientFadeTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(ambientFadeTimer);
    ambientFadeTimer = null;
  }
}

function getDesiredAmbientVolume(): number {
  return 0;
}

function fadeAmbientAudio(targetVol: number, durationMs: number, pauseAtZero = false) {
  clearAmbientFade();
  const el = ambientAudioEl;
  if (!el || typeof window === 'undefined') return;
  try {
    el.volume = Math.max(0, Math.min(1, targetVol));
    if (pauseAtZero || targetVol <= 0.002 || durationMs <= 20) {
      el.pause();
      el.currentTime = 0;
    }
  } catch {
    // ignore cleanup
  }
}

export function syncAppMenuAmbient() {
  ambientReasons.clear();
  ambientPendingGesture = false;
  clearAmbientFade();
  if (ambientAudioEl) {
    try {
      ambientAudioEl.pause();
      ambientAudioEl.currentTime = 0;
      ambientAudioEl.removeAttribute('src');
      ambientAudioEl.load();
    } catch {
      // ignore cleanup
    }
    ambientAudioEl = null;
  }
}

export function setAppMenuAmbientReason(
  _reason: 'splash' | 'loading' | 'menu' | 'auth',
  _active: boolean
) {
  // App-wide background/menu ambient music is disabled by user request:
  // game music plays exclusively inside ORETM: Freiberg Quest and Music Studio manual play.
  syncAppMenuAmbient();
}

export function setAppMenuAmbientSuppressed(_suppressed: boolean) {
  ambientSuppressed = true;
  syncAppMenuAmbient();
}

export function stopRewardStingerSfx() {
  if (activeRewardStingerTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(activeRewardStingerTimer);
    activeRewardStingerTimer = null;
  }
  if (activeRewardStingerFadeTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(activeRewardStingerFadeTimer);
    activeRewardStingerFadeTimer = null;
  }
  if (activeRewardStingerEl) {
    try {
      activeRewardStingerEl.pause();
      activeRewardStingerEl.removeAttribute('src');
      activeRewardStingerEl.load();
    } catch {
      // ignore cleanup
    }
    activeRewardStingerEl = null;
  }
}

export type RewardStingerTier = 'normal' | 'legendary';

export function playRewardStingerSfx(
  forceEnabled?: boolean,
  tier: RewardStingerTier = 'normal'
) {
  const enabled = forceEnabled !== undefined ? forceEnabled : engineConfig.enabled;
  if (!enabled || engineConfig.sfxVolume <= 0.01) return;
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return;

  stopRewardStingerSfx();
  const audioUrl =
    tier === 'legendary' ? APP_LEGENDARY_REWARD_SFX_URL : APP_NORMAL_REWARD_SFX_URL;
  const fadeDelayMs = tier === 'legendary' ? 3200 : 2500;

  try {
    const el = new Audio(audioUrl);
    el.loop = false;
    el.preload = 'auto';
    const peakVol = Math.max(0.02, Math.min(1, engineConfig.sfxVolume * 0.78));
    el.volume = peakVol;
    activeRewardStingerEl = el;

    const fadeOut = () => {
      if (activeRewardStingerEl !== el) return;
      const startVol = el.volume;
      const steps = 14;
      let step = 0;
      activeRewardStingerFadeTimer = window.setInterval(() => {
        if (activeRewardStingerEl !== el) {
          if (activeRewardStingerFadeTimer !== null) {
            window.clearInterval(activeRewardStingerFadeTimer);
            activeRewardStingerFadeTimer = null;
          }
          return;
        }
        step += 1;
        const t = Math.min(1, step / steps);
        el.volume = Math.max(0, startVol * (1 - t));
        if (t >= 1) {
          stopRewardStingerSfx();
        }
      }, 28);
    };

    el.onended = () => {
      if (activeRewardStingerEl === el) stopRewardStingerSfx();
    };

    const p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (activeRewardStingerEl !== el) return;
        activeRewardStingerTimer = window.setTimeout(fadeOut, fadeDelayMs);
      }).catch(() => {
        stopRewardStingerSfx();
      });
    } else {
      activeRewardStingerTimer = window.setTimeout(fadeOut, fadeDelayMs);
    }
  } catch {
    stopRewardStingerSfx();
  }
}

export function playNormalRewardSfx(forceEnabled?: boolean) {
  playRewardStingerSfx(forceEnabled, 'normal');
}

export function playLegendaryRewardSfx(forceEnabled?: boolean) {
  playRewardStingerSfx(forceEnabled, 'legendary');
}

export function getMusicVolume(): number {
  return engineConfig.enabled ? engineConfig.musicVolume : 0;
}

export function getSfxVolume(): number {
  return engineConfig.enabled ? engineConfig.sfxVolume : 0;
}

export function configureSoundEngine(
  settings: Partial<
    Pick<
      AppSettings,
      | 'soundEffectsEnabled'
      | 'hapticsAndSound'
      | 'soundPreset'
      | 'soundVolume'
      | 'sfxVolume'
      | 'musicVolume'
      | 'socialCreditSoundId'
      | 'customSocialCreditSound'
    >
  >
) {
  if (typeof settings.hapticsAndSound === 'boolean') {
    engineConfig.hapticsEnabled = settings.hapticsAndSound;
  }
  if (typeof settings.soundEffectsEnabled === 'boolean') {
    engineConfig.enabled = settings.soundEffectsEnabled;
  }
  if (
    settings.soundPreset === 'material' ||
    settings.soundPreset === 'arcade' ||
    settings.soundPreset === 'crystal' ||
    settings.soundPreset === 'soft'
  ) {
    engineConfig.preset = settings.soundPreset;
  }
  if (
    typeof settings.soundVolume === 'number' &&
    Number.isFinite(settings.soundVolume)
  ) {
    engineConfig.volume = Math.max(0, Math.min(1, settings.soundVolume));
    if (typeof settings.sfxVolume !== 'number') {
      engineConfig.sfxVolume = engineConfig.volume;
    }
  }
  if (
    typeof settings.sfxVolume === 'number' &&
    Number.isFinite(settings.sfxVolume)
  ) {
    engineConfig.sfxVolume = Math.max(0, Math.min(1, settings.sfxVolume));
    engineConfig.volume = engineConfig.sfxVolume;
  }
  if (
    typeof settings.musicVolume === 'number' &&
    Number.isFinite(settings.musicVolume)
  ) {
    engineConfig.musicVolume = Math.max(0, Math.min(1, settings.musicVolume));
  }
  if (
    settings.socialCreditSoundId === 'up' ||
    settings.socialCreditSoundId === 'high' ||
    settings.socialCreditSoundId === 'down' ||
    settings.socialCreditSoundId === 'custom'
  ) {
    engineConfig.socialCreditSoundId = settings.socialCreditSoundId;
  }
  if (settings.customSocialCreditSound !== undefined) {
    engineConfig.customSocialCreditSound =
      settings.customSocialCreditSound || null;
  }
  syncAppMenuAmbient();
}

export function unlockAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function installAudioUnlockListeners() {
  if (typeof window === 'undefined' || unlockListenersInstalled) return;
  unlockListenersInstalled = true;

  const handleFirstGesture = () => {
    const ctx = unlockAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    try {
      if (ctx) {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      }
    } catch {
      // Ignore unlock fallback errors
    }
    if (ambientPendingGesture) {
      ambientPendingGesture = false;
      syncAppMenuAmbient();
    }
  };

  window.addEventListener('pointerdown', handleFirstGesture, {
    capture: true,
    passive: true,
  });
  window.addEventListener('touchstart', handleFirstGesture, {
    capture: true,
    passive: true,
  });
  window.addEventListener('click', handleFirstGesture, {
    capture: true,
    passive: true,
  });
  window.addEventListener('keydown', handleFirstGesture, {
    capture: true,
    passive: true,
  });
}

function getPresetTuning(): {
  pitchMul: number;
  gainMul: number;
  cutoffMul: number;
  decayMul: number;
} {
  const vol = engineConfig.sfxVolume;
  switch (engineConfig.preset) {
    case 'arcade':
      return { pitchMul: 1.07, gainMul: 0.92 * vol, cutoffMul: 1.25, decayMul: 0.92 };
    case 'crystal':
      return { pitchMul: 1.18, gainMul: 0.9 * vol, cutoffMul: 1.35, decayMul: 1.12 };
    case 'soft':
      return { pitchMul: 0.9, gainMul: 0.68 * vol, cutoffMul: 0.68, decayMul: 1.05 };
    case 'material':
    default:
      return { pitchMul: 1.0, gainMul: 0.96 * vol, cutoffMul: 1.0, decayMul: 1.0 };
  }
}

/**
 * Pure warm Pixel / Material You acoustic note:
 * Pure fundamental sine + soft octave/harmonic shimmer through a gentle lowpass filter.
 * Zero harsh square or buzz-saw oscillators.
 */
function playWarmNote(
  ctx: AudioContext,
  opts: {
    freq: number;
    endFreq?: number;
    duration: number;
    delay?: number;
    gain?: number;
    attack?: number;
    harmonicMix?: number;
    harmonicRatio?: number;
    cutoff?: number;
    ignorePresetPitch?: boolean;
  }
) {
  const tuning = getPresetTuning();
  const volScale = tuning.gainMul;
  if (volScale <= 0.005) return;

  const start = ctx.currentTime + (opts.delay ?? 0);
  const dur = Math.max(0.018, opts.duration * tuning.decayMul);
  const attack = Math.min(dur * 0.35, opts.attack ?? 0.004);
  const pitchMul = opts.ignorePresetPitch ? 1 : tuning.pitchMul;

  const f1 = Math.max(40, opts.freq * pitchMul);
  const f2 = opts.endFreq ? Math.max(35, opts.endFreq * pitchMul) : f1;

  // Lowpass smoothing removes digital clicks & metallic edge
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  const baseCutoff = Math.min(9000, Math.max(450, (opts.cutoff ?? f1 * 3.8) * tuning.cutoffMul));
  filter.frequency.setValueAtTime(baseCutoff, start);
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(280, baseCutoff * 0.42),
    start + dur
  );
  filter.Q.setValueAtTime(0.7, start);

  const masterGain = ctx.createGain();
  const peak = Math.max(0.0002, Math.min(0.36, (opts.gain ?? 0.2) * volScale));
  masterGain.gain.setValueAtTime(0.0001, start);
  masterGain.gain.linearRampToValueAtTime(peak, start + attack);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

  // Fundamental sine body
  const osc1 = ctx.createOscillator();
  osc1.type = engineConfig.preset === 'arcade' ? 'triangle' : 'sine';
  osc1.frequency.setValueAtTime(f1, start);
  if (f2 !== f1) {
    osc1.frequency.exponentialRampToValueAtTime(f2, start + dur);
  }
  osc1.connect(filter);
  osc1.start(start);
  osc1.stop(start + dur + 0.03);

  // Optional gentle marimba/bell overtone
  const harmMix = opts.harmonicMix ?? 0.16;
  if (harmMix > 0.01) {
    const osc2 = ctx.createOscillator();
    const harmGain = ctx.createGain();
    const ratio = opts.harmonicRatio ?? 2;
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(f1 * ratio, start);
    if (f2 !== f1) {
      osc2.frequency.exponentialRampToValueAtTime(f2 * ratio, start + dur * 0.65);
    }
    harmGain.gain.setValueAtTime(harmMix, start);
    harmGain.gain.exponentialRampToValueAtTime(0.001, start + dur * 0.65);

    osc2.connect(harmGain);
    harmGain.connect(filter);
    osc2.start(start);
    osc2.stop(start + dur * 0.7 + 0.02);
  }
}

/**
 * Tactile Google Pixel wood/felt tap (like Gboard / Android 15 acoustic touch)
 * paired with subtle organic body click.
 */
function playOrganicPop(
  ctx: AudioContext,
  opts: {
    freq: number;
    endFreq: number;
    duration?: number;
    delay?: number;
    gain?: number;
    noiseMix?: number;
  }
) {
  const tuning = getPresetTuning();
  const volScale = tuning.gainMul;
  if (volScale <= 0.005) return;

  const start = ctx.currentTime + (opts.delay ?? 0);
  const dur = opts.duration ?? 0.032;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gainNode = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(opts.freq * tuning.pitchMul, start);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(45, opts.endFreq * tuning.pitchMul),
    start + dur
  );

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2100 * tuning.cutoffMul, start);
  filter.Q.setValueAtTime(0.65, start);

  const peak = Math.max(0.0002, Math.min(0.28, (opts.gain ?? 0.14) * volScale));
  gainNode.gain.setValueAtTime(0.0001, start);
  gainNode.gain.linearRampToValueAtTime(peak, start + 0.0022);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, start + dur);

  osc.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);

  if ((opts.noiseMix ?? 0.16) > 0.01) {
    playFilteredNoiseBurst(ctx, {
      duration: Math.min(0.018, dur * 0.65),
      delay: opts.delay ?? 0,
      filterFreq: 1650 * tuning.cutoffMul,
      q: 1.8,
      gain: (opts.gain ?? 0.14) * (opts.noiseMix ?? 0.16),
      filterType: 'bandpass',
    });
  }
}

/**
 * Natural metallic brass coin clink using authentic slightly inharmonic partials.
 */
function playBrassCoinClink(
  ctx: AudioContext,
  opts: {
    baseFreq: number;
    delay?: number;
    gain?: number;
    duration?: number;
  }
) {
  const tuning = getPresetTuning();
  const volScale = tuning.gainMul;
  if (volScale <= 0.005) return;

  const start = ctx.currentTime + (opts.delay ?? 0);
  const dur = opts.duration ?? 0.24;
  const ratios = [1, 2.31, 3.84];
  const weights = [0.65, 0.28, 0.12];

  ratios.forEach((r, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(opts.baseFreq * r, start);
    const amp = Math.max(
      0.0002,
      Math.min(0.24, (opts.gain ?? 0.16) * weights[idx] * volScale)
    );
    const partialDur = dur * (1 - idx * 0.22);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(amp, start + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, start + partialDur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + partialDur + 0.02);
  });
}

function playFilteredNoiseBurst(
  ctx: AudioContext,
  opts: {
    duration: number;
    delay?: number;
    filterFreq: number;
    q?: number;
    gain?: number;
    filterType?: BiquadFilterType;
  }
) {
  const volScale = engineConfig.sfxVolume;
  if (volScale <= 0.005) return;

  const start = ctx.currentTime + (opts.delay ?? 0);
  const sampleCount = Math.max(64, Math.floor(ctx.sampleRate * opts.duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    const env = Math.pow(1 - i / sampleCount, 2.0);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = opts.filterType ?? 'bandpass';
  filter.frequency.setValueAtTime(opts.filterFreq, start);
  filter.Q.setValueAtTime(opts.q ?? 3.6, start);

  const gainNode = ctx.createGain();
  const peak = Math.max(0.0002, Math.min(0.36, (opts.gain ?? 0.2) * volScale));
  gainNode.gain.setValueAtTime(peak, start);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, start + opts.duration);

  src.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);
  src.start(start);
  src.stop(start + opts.duration + 0.02);
}

function triggerHaptic(pattern: number | number[]) {
  if (!engineConfig.hapticsEnabled) return;
  try {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function'
    ) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported devices
  }
}

export function playJarTapSound(
  crackProgress = 0.5,
  tierOrForce?: JarTierId | boolean,
  forceEnabled?: boolean
) {
  const tier: JarTierId =
    typeof tierOrForce === 'string' ? tierOrForce : 'plain';
  const enabled =
    typeof tierOrForce === 'boolean'
      ? tierOrForce
      : forceEnabled ?? engineConfig.enabled;
  if (!enabled) return;

  const clamped = Math.max(0, Math.min(1, crackProgress));
  triggerHaptic(tier === 'titanium' ? [16, 20, 18] : [10, 18, 12]);
  const ctx = unlockAudioContext();
  if (!ctx) return;

  if (tier === 'titanium') {
    // Dense titanium armor clang + crisp electrical micro-spark
    const anvilFreq = 460 + clamped * 220;
    playWarmNote(ctx, {
      freq: anvilFreq,
      endFreq: anvilFreq * 0.94,
      duration: 0.22,
      gain: 0.21,
      attack: 0.002,
      harmonicMix: 0.34,
      harmonicRatio: 1.73,
      cutoff: 4400,
      ignorePresetPitch: true,
    });
    playBrassCoinClink(ctx, {
      baseFreq: 1380 + clamped * 440,
      delay: 0.006,
      gain: 0.14,
      duration: 0.14,
    });
    playFilteredNoiseBurst(ctx, {
      duration: 0.045,
      filterFreq: 4800 + clamped * 1600,
      q: 4.2,
      gain: 0.18 + clamped * 0.08,
      filterType: 'bandpass',
    });
    return;
  }

  // Realistic crystal glass clink + micro-fracture transient
  const baseGlass = 1780 + clamped * 640;
  playWarmNote(ctx, {
    freq: baseGlass,
    endFreq: baseGlass * 0.96,
    duration: 0.15,
    gain: 0.19,
    attack: 0.002,
    harmonicMix: 0.28,
    harmonicRatio: 1.5,
    cutoff: 6200,
    ignorePresetPitch: true,
  });
  playWarmNote(ctx, {
    freq: baseGlass * 1.48,
    duration: 0.1,
    delay: 0.008,
    gain: 0.11,
    attack: 0.002,
    harmonicMix: 0,
    cutoff: 6800,
    ignorePresetPitch: true,
  });
  playFilteredNoiseBurst(ctx, {
    duration: 0.05,
    filterFreq: 3500 + clamped * 1500,
    q: 3.0,
    gain: 0.2 + clamped * 0.1,
    filterType: 'bandpass',
  });
}

export function playJarShatterSound(
  tierOrForce?: JarTierId | boolean,
  forceEnabled?: boolean
) {
  const tier: JarTierId =
    typeof tierOrForce === 'string' ? tierOrForce : 'plain';
  const enabled =
    typeof tierOrForce === 'boolean'
      ? tierOrForce
      : forceEnabled ?? engineConfig.enabled;
  if (!enabled) return;

  triggerHaptic(tier === 'titanium' ? [34, 28, 48] : [24, 30, 40]);
  const ctx = unlockAudioContext();
  if (!ctx) return;

  if (tier === 'titanium') {
    // Deep armored breach boom + resonant metallic cascade + spark shimmer
    playWarmNote(ctx, {
      freq: 155,
      endFreq: 68,
      duration: 0.36,
      gain: 0.28,
      attack: 0.003,
      harmonicMix: 0.26,
      harmonicRatio: 1.85,
      cutoff: 1200,
      ignorePresetPitch: true,
    });
    playFilteredNoiseBurst(ctx, {
      duration: 0.24,
      filterFreq: 3800,
      q: 1.6,
      gain: 0.3,
      filterType: 'highpass',
    });
    [980, 1480, 2120, 2840, 3560].forEach((f, idx) => {
      playBrassCoinClink(ctx, {
        baseFreq: f,
        delay: 0.02 + idx * 0.04,
        gain: 0.16 * (1 - idx * 0.12),
        duration: 0.22,
      });
    });
    return;
  }

  // Crisp glass shatter transient
  playFilteredNoiseBurst(ctx, {
    duration: 0.22,
    filterFreq: 3000,
    q: 1.5,
    gain: 0.32,
    filterType: 'highpass',
  });

  // Shimmering crystalline shard cascade
  const shardFreqs = [2960, 4180, 2540, 4920, 3420, 4490, 2840, 3820];
  shardFreqs.forEach((f, i) => {
    const delay = 0.015 + i * 0.032;
    playWarmNote(ctx, {
      freq: f,
      endFreq: f * 0.93,
      duration: 0.16,
      delay,
      gain: 0.14 * (1 - i * 0.08),
      attack: 0.002,
      harmonicMix: 0.2,
      harmonicRatio: 1.42,
      cutoff: 7200,
      ignorePresetPitch: true,
    });
    playFilteredNoiseBurst(ctx, {
      duration: 0.06,
      delay,
      filterFreq: f,
      q: 5.5,
      gain: 0.14 * (1 - i * 0.07),
      filterType: 'bandpass',
    });
  });
}

function playFallbackSocialCreditChime(kind: SocialCreditSoundKind = 'up') {
  const ctx = unlockAudioContext();
  if (!ctx) return;
  if (kind === 'down') {
    [415.3, 311.13, 277.18].forEach((f, idx) => {
      playWarmNote(ctx, {
        freq: f,
        endFreq: f * 0.88,
        duration: 0.28,
        delay: idx * 0.16,
        gain: 0.22,
        harmonicMix: 0.18,
        harmonicRatio: 1.5,
        cutoff: 1800,
      });
    });
    return;
  }

  const notes =
    kind === 'high'
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
      : [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    playWarmNote(ctx, {
      freq: f,
      duration: 0.32,
      delay: idx * 0.075,
      gain: 0.22,
      harmonicMix: 0.2,
      cutoff: 4800,
    });
  });
}

export function playSocialCreditEventSound(
  kind: SocialCreditSoundKind = 'up',
  overrideEnabled?: boolean,
  overrideCustomUrl?: string | null
) {
  const enabled = overrideEnabled ?? engineConfig.enabled;
  if (!enabled) return;

  unlockAudioContext();
  triggerHaptic(kind === 'down' ? [40, 40, 60] : [14, 28, 18]);

  const preferredId = engineConfig.socialCreditSoundId;
  const upResolved =
    preferredId === 'high'
      ? DEFAULT_SOCIAL_CREDIT_HIGH_URL
      : preferredId === 'down'
      ? DEFAULT_SOCIAL_CREDIT_DOWN_URL
      : DEFAULT_SOCIAL_CREDIT_UP_URL;

  const defaultByKind =
    kind === 'down'
      ? DEFAULT_SOCIAL_CREDIT_DOWN_URL
      : kind === 'high'
      ? DEFAULT_SOCIAL_CREDIT_HIGH_URL
      : upResolved;

  const customUrl =
    overrideCustomUrl !== undefined
      ? overrideCustomUrl
      : preferredId === 'custom'
      ? engineConfig.customSocialCreditSound
      : null;

  const src = customUrl || defaultByKind;

  try {
    if (activeSocialCreditAudio) {
      activeSocialCreditAudio.pause();
      activeSocialCreditAudio.currentTime = 0;
    }
    const audio = new Audio(src);
    audio.volume = Math.max(0.05, Math.min(1, 0.9 * engineConfig.sfxVolume));
    activeSocialCreditAudio = audio;
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        playFallbackSocialCreditChime(kind);
      });
    }
  } catch {
    playFallbackSocialCreditChime(kind);
  }
}

export function playSocialCreditSound(
  overrideEnabled?: boolean,
  overrideCustomUrl?: string | null
) {
  playSocialCreditEventSound('up', overrideEnabled, overrideCustomUrl);
}

export function playAppSound(
  kind: SoundEffectKind,
  forceEnabled?: boolean
) {
  const enabled =
    forceEnabled !== undefined ? forceEnabled : engineConfig.enabled;

  if (!enabled) return;

  if (kind === 'social-credit') {
    playSocialCreditEventSound('up', true);
    return;
  }
  if (kind === 'jar-tap') {
    playJarTapSound(0.45, true);
    return;
  }
  if (kind === 'jar-shatter') {
    playJarShatterSound(true);
    return;
  }

  if (
    kind === 'purchase' ||
    kind === 'promo' ||
    kind === 'advent' ||
    kind === 'chest-reveal'
  ) {
    playRewardStingerSfx(enabled);
  }

  if (kind === 'type') {
    const now = performance.now();
    if (now - lastTypeSoundAt < 48) return;
    lastTypeSoundAt = now;
  } else if (
    kind === 'done' ||
    kind === 'purchase' ||
    kind === 'promo' ||
    kind === 'advent' ||
    kind === 'luck-up' ||
    kind === 'banana' ||
    kind === 'oretmik'
  ) {
    triggerHaptic([8, 22, 10]);
  } else if (kind === 'chest-reveal' || kind === 'confetti') {
    triggerHaptic([18, 25, 28]);
  } else if (kind === 'chest-open') {
    triggerHaptic([12, 40, 12, 40, 16]);
  } else if (kind === 'luck-down') {
    triggerHaptic([22, 30, 22]);
  } else {
    triggerHaptic(8);
  }

  try {
    const ctx = unlockAudioContext();
    if (!ctx) return;

    switch (kind) {
      case 'type':
        // Soft damped wooden mechanical keystroke
        playOrganicPop(ctx, {
          freq: 640,
          endFreq: 240,
          duration: 0.02,
          gain: 0.075,
          noiseMix: 0.24,
        });
        break;

      case 'tap':
        // Organic droplet/wood tactile bubble tap
        playOrganicPop(ctx, {
          freq: 490,
          endFreq: 230,
          duration: 0.03,
          gain: 0.125,
          noiseMix: 0.14,
        });
        break;

      case 'tab':
        // Crisp organic bamboo navigation switch
        playOrganicPop(ctx, {
          freq: 440,
          endFreq: 670,
          duration: 0.045,
          gain: 0.135,
          noiseMix: 0.12,
        });
        break;

      case 'send':
        // Airy upward whoosh-marimba (Messages style)
        playWarmNote(ctx, {
          freq: 493.88,
          endFreq: 739.99,
          duration: 0.095,
          gain: 0.17,
          attack: 0.003,
          harmonicMix: 0.14,
          cutoff: 3200,
        });
        playWarmNote(ctx, {
          freq: 783.99,
          duration: 0.14,
          delay: 0.045,
          gain: 0.14,
          attack: 0.004,
          harmonicMix: 0.18,
          cutoff: 3800,
        });
        break;

      case 'done':
        // Pixel two-note warm marimba chime (D5 -> A5)
        playWarmNote(ctx, {
          freq: 587.33,
          duration: 0.13,
          gain: 0.18,
          attack: 0.004,
          harmonicMix: 0.18,
          cutoff: 3400,
        });
        playWarmNote(ctx, {
          freq: 880,
          duration: 0.22,
          delay: 0.065,
          gain: 0.2,
          attack: 0.004,
          harmonicMix: 0.2,
          cutoff: 4200,
        });
        break;

      case 'tokens':
        // Realistic brass dual-coin acoustic clink
        playBrassCoinClink(ctx, {
          baseFreq: 1480,
          gain: 0.17,
          duration: 0.18,
        });
        playBrassCoinClink(ctx, {
          baseFreq: 1975,
          delay: 0.065,
          gain: 0.18,
          duration: 0.25,
        });
        break;

      case 'oretmik':
        // Acoustic crystal harp triad (E5 - B5 - E6 - G#6)
        [659.25, 987.77, 1318.51, 1661.22].forEach((f, idx) => {
          playWarmNote(ctx, {
            freq: f,
            duration: 0.28,
            delay: idx * 0.055,
            gain: 0.17,
            attack: 0.004,
            harmonicMix: 0.22,
            harmonicRatio: 1.5,
            cutoff: 5400,
          });
        });
        break;

      case 'purchase':
        // Warm wooden marimba + subtle coin confirmation triad
        playWarmNote(ctx, {
          freq: 783.99,
          duration: 0.11,
          gain: 0.19,
          attack: 0.003,
          harmonicMix: 0.18,
          cutoff: 4000,
        });
        playWarmNote(ctx, {
          freq: 987.77,
          duration: 0.16,
          delay: 0.065,
          gain: 0.19,
          attack: 0.003,
          harmonicMix: 0.2,
          cutoff: 4500,
        });
        playBrassCoinClink(ctx, {
          baseFreq: 1568,
          delay: 0.13,
          gain: 0.18,
          duration: 0.3,
        });
        break;

      case 'promo':
        // Warm uplifting major triad (C5 -> E5 -> G5)
        [523.25, 659.25, 783.99].forEach((f, idx) => {
          playWarmNote(ctx, {
            freq: f,
            duration: 0.24 + idx * 0.04,
            delay: idx * 0.07,
            gain: 0.19,
            attack: 0.004,
            harmonicMix: 0.18,
            cutoff: 4000,
          });
        });
        break;

      case 'luck-up':
        // Sparkling clover arpeggio (D5 -> F#5 -> A5 -> D6)
        [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
          playWarmNote(ctx, {
            freq: f,
            duration: 0.24,
            delay: idx * 0.055,
            gain: 0.18,
            attack: 0.004,
            harmonicMix: 0.2,
            cutoff: 4800,
          });
        });
        break;

      case 'luck-down':
        // Smooth warm descending two-tone (no buzz sawtooth)
        playWarmNote(ctx, {
          freq: 440,
          endFreq: 329.63,
          duration: 0.18,
          gain: 0.18,
          attack: 0.006,
          harmonicMix: 0.1,
          cutoff: 1800,
        });
        playWarmNote(ctx, {
          freq: 311.13,
          endFreq: 220,
          duration: 0.24,
          delay: 0.12,
          gain: 0.17,
          attack: 0.006,
          harmonicMix: 0.08,
          cutoff: 1400,
        });
        break;

      case 'banana':
        // Playful tropical marimba bounce
        [523.25, 659.25, 783.99, 1046.5, 987.77, 1318.51].forEach((f, idx) => {
          playWarmNote(ctx, {
            freq: f,
            duration: 0.2,
            delay: idx * 0.05,
            gain: 0.19,
            attack: 0.003,
            harmonicMix: 0.22,
            cutoff: 4600,
          });
        });
        break;

      case 'confetti':
        // Soft airy shimmer + sparkle notes
        [880, 1174.66, 1396.91, 1760].forEach((f, idx) => {
          playWarmNote(ctx, {
            freq: f,
            duration: 0.22,
            delay: idx * 0.038,
            gain: 0.15,
            attack: 0.003,
            harmonicMix: 0.2,
            cutoff: 5800,
          });
        });
        playFilteredNoiseBurst(ctx, {
          duration: 0.12,
          filterFreq: 4600,
          q: 2.0,
          gain: 0.12,
          filterType: 'highpass',
        });
        break;

      case 'chest-open':
        // Felt tympani anticipation heartbeat + soft wooden latch ticks
        [0, 0.14, 0.27, 0.39, 0.51, 0.62, 0.72].forEach((d, idx) => {
          playOrganicPop(ctx, {
            freq: 195 + idx * 24,
            endFreq: 110 + idx * 14,
            duration: 0.06,
            delay: d,
            gain: 0.16,
            noiseMix: 0.22,
          });
        });
        [329.63, 440, 587.33, 783.99].forEach((f, idx) => {
          playWarmNote(ctx, {
            freq: f,
            endFreq: f * 1.03,
            duration: 0.2,
            delay: idx * 0.18,
            gain: 0.15,
            attack: 0.012,
            harmonicMix: 0.15,
            cutoff: 3200,
          });
        });
        break;

      case 'chest-reveal':
        // Warm tympani bloom + acoustic celesta chord (C5-E5-G5-C6-E6-G6)
        playWarmNote(ctx, {
          freq: 130.81,
          endFreq: 98,
          duration: 0.28,
          gain: 0.22,
          attack: 0.008,
          harmonicMix: 0.08,
          cutoff: 720,
        });
        [
          { freq: 523.25, delay: 0 },
          { freq: 659.25, delay: 0.045 },
          { freq: 783.99, delay: 0.09 },
          { freq: 1046.5, delay: 0.145 },
          { freq: 1318.51, delay: 0.2 },
          { freq: 1567.98, delay: 0.255 },
        ].forEach((n) => {
          playWarmNote(ctx, {
            freq: n.freq,
            duration: 0.46,
            delay: n.delay,
            gain: 0.19,
            attack: 0.006,
            harmonicMix: 0.22,
            cutoff: 4800,
          });
        });
        break;

      case 'advent':
        // Festive winter celesta chimes (G5-B5-D6-G6)
        [783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
          playWarmNote(ctx, {
            freq: f,
            duration: 0.34,
            delay: idx * 0.075,
            gain: 0.2,
            attack: 0.004,
            harmonicMix: 0.28,
            cutoff: 5400,
          });
        });
        break;

      case 'casino-spin':
        // Rapid mechanical slot reel ratchet clicks
        [0, 0.08, 0.16, 0.25, 0.35, 0.46, 0.58, 0.72].forEach((d, idx) => {
          playOrganicPop(ctx, {
            freq: 520 + idx * 35,
            endFreq: 210,
            duration: 0.032,
            delay: d,
            gain: 0.13,
            noiseMix: 0.25,
          });
        });
        break;

      case 'casino-win':
        // Jackpot brass coin cascade + celebratory arpeggio
        [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, idx) => {
          playWarmNote(ctx, {
            freq: f,
            duration: 0.36,
            delay: idx * 0.06,
            gain: 0.22,
            attack: 0.003,
            harmonicMix: 0.26,
            cutoff: 5600,
          });
        });
        playBrassCoinClink(ctx, {
          baseFreq: 1760,
          delay: 0.22,
          gain: 0.2,
          duration: 0.34,
        });
        break;

      case 'casino-lose':
        // Playful comic descending trombone slide
        playWarmNote(ctx, {
          freq: 349.23,
          endFreq: 277.18,
          duration: 0.2,
          gain: 0.17,
          attack: 0.006,
          harmonicMix: 0.12,
          cutoff: 1600,
        });
        playWarmNote(ctx, {
          freq: 261.63,
          endFreq: 164.81,
          duration: 0.32,
          delay: 0.18,
          gain: 0.18,
          attack: 0.008,
          harmonicMix: 0.1,
          cutoff: 1100,
        });
        break;
    }
  } catch {
    // Ignore audio context autoplay limits
  }
}

export async function readAudioFileAsDataUrl(file: File): Promise<string> {
  const isAudioType =
    file.type.startsWith('audio/') ||
    /\.(mp3|wav|ogg|m4a|aac|webm)$/i.test(file.name);
  if (!isAudioType) {
    throw new Error('Выберите аудиофайл в формате .mp3, .wav, .ogg или .m4a');
  }
  if (file.size > MAX_CUSTOM_SOUND_BYTES) {
    throw new Error('Файл слишком большой (максимум 2.5 МБ)');
  }
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:')) {
        resolve(reader.result);
      } else {
        reject(new Error('Не удалось загрузить аудиофайл'));
      }
    };
    reader.onerror = () => reject(new Error('Ошибка чтения аудиофайла'));
    reader.readAsDataURL(file);
  });
}
