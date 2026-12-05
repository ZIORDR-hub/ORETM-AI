// Audio engine for ORETM: Freiberg Quest
// Supports 5 embedded OST MP3 tracks (looped + synced to musicVolume),
// warm OneShot-inspired electric-piano / ambient Web Audio synth, and 8-bit chiptune SFX.

export type RpgBgmTrackKey =
  | 'town'
  | 'remember'
  | 'someplace'
  | 'my_burden'
  | 'dark_room'
  | 'wind_ambience'
  | 'boss'
  | 'kaufland'
  | 'school'
  | 'chinese'
  | 'pool'
  | 'skate'
  | 'polizei';

export type RpgAudioEngineMode = 'mp3' | 'oneshot_synth' | 'chiptune';

export interface RpgMp3TrackMeta {
  key: RpgBgmTrackKey;
  url: string;
  title: string;
  subtitle: string;
  durationLabel: string;
}

export const RPG_MP3_TRACK_ORDER: RpgBgmTrackKey[] = [
  'town',
  'remember',
  'someplace',
  'my_burden',
  'dark_room',
  'wind_ambience',
  'boss',
];

export const RPG_MP3_TRACKS: Record<RpgBgmTrackKey, RpgMp3TrackMeta> = {
  town: {
    key: 'town',
    url: '/assets/aistudio/OnLittleCatFeet_8a1aff54.mp3',
    title: 'On Little Cat Feet',
    subtitle: 'Прогулка по центру Фрайберга, Обермаркт и Kebab Haus',
    durationLabel: '2:07',
  },
  remember: {
    key: 'remember',
    url: '/assets/aistudio/03._Remember_a89e0834.mp3',
    title: '03. Remember',
    subtitle: 'Квартира Чайковского 6, офис ZIORDR и Фридебург',
    durationLabel: '1:54',
  },
  someplace: {
    key: 'someplace',
    url: '/assets/aistudio/02._Someplace_I_knew_7d7c3306.mp3',
    title: '02. Someplace I Knew',
    subtitle: 'Школа Oehain, район Армина и Дениса, вечерний двор',
    durationLabel: '2:12',
  },
  my_burden: {
    key: 'my_burden',
    url: '/assets/aistudio/01._My_Burden_Is_Lead_19019be8.mp3',
    title: '01. My Burden Is Lead',
    subtitle: 'Драматичный финал у 4-го этажа и погоня Polizei',
    durationLabel: '2:04',
  },
  dark_room: {
    key: 'dark_room',
    url: '/assets/aistudio/computer_room_1678103a.mp3',
    title: 'Computer Room',
    subtitle: 'Тёмная комната ORETM AI · неоновый монитор ПК',
    durationLabel: '1:48',
  },
  wind_ambience: {
    key: 'wind_ambience',
    url: '/assets/aistudio/MinesAmbienceWind_3e0d2c8a.mp3',
    title: 'Mines Ambience Wind',
    subtitle: 'Серверная ZIORDR Studio и тихий холодный ветер',
    durationLabel: '2:15',
  },
  boss: {
    key: 'boss',
    url: '/assets/aistudio/30_Factory_f6e397b9.mp3',
    title: '30. Factory',
    subtitle: 'Динамичная битва с боссами и рейдом на Женю',
    durationLabel: '2:32',
  },
  kaufland: {
    key: 'kaufland',
    url: '/assets/aistudio/OnLittleCatFeet_8a1aff54.mp3',
    title: 'Kaufland Market',
    subtitle: 'Покупки, кассы и перекусы в супермаркете Kaufland',
    durationLabel: '2:07',
  },
  school: {
    key: 'school',
    url: '/assets/aistudio/02._Someplace_I_knew_7d7c3306.mp3',
    title: 'Schule Oehain',
    subtitle: 'Школьные коридоры, класс и столовая Oehain',
    durationLabel: '2:12',
  },
  chinese: {
    key: 'chinese',
    url: '/assets/aistudio/03._Remember_a89e0834.mp3',
    title: 'China Bistro Lanterns',
    subtitle: 'Уютный Китайский ресторанчик с красными фонарями',
    durationLabel: '1:54',
  },
  pool: {
    key: 'pool',
    url: '/assets/aistudio/02._Someplace_I_knew_7d7c3306.mp3',
    title: 'Johannisbad Pool',
    subtitle: 'Эхо голубых дорожек крытого бассейна Йоханнис',
    durationLabel: '2:12',
  },
  skate: {
    key: 'skate',
    url: '/assets/aistudio/OnLittleCatFeet_8a1aff54.mp3',
    title: 'Freiberg Skatepark',
    subtitle: 'Рампы, перила и трюки на скейт-площадке',
    durationLabel: '2:07',
  },
  polizei: {
    key: 'polizei',
    url: '/assets/aistudio/01._My_Burden_Is_Lead_19019be8.mp3',
    title: 'Polizei Pursuit',
    subtitle: 'Погоня патрульной машины с мигалками по Фрайбергу',
    durationLabel: '2:04',
  },
};

type SynthSequence = {
  tempoMs: number;
  cutoffHz: number;
  lead: number[];
  pad: number[];
};

const ONESHOT_SYNTH_PATTERNS: Record<RpgBgmTrackKey, SynthSequence> = {
  town: {
    tempoMs: 260,
    cutoffHz: 1650,
    lead: [
      523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
      440, 0, 523.25, 659.25, 587.33, 0, 493.88, 392,
      523.25, 0, 659.25, 783.99, 880, 0, 783.99, 659.25,
      587.33, 659.25, 523.25, 493.88, 523.25, 0, 0, 0,
    ],
    pad: [
      130.81, 0, 196, 0, 146.83, 0, 196, 0,
      110, 0, 164.81, 0, 123.47, 0, 196, 0,
      130.81, 0, 196, 0, 174.61, 0, 196, 0,
      146.83, 0, 196, 0, 130.81, 0, 196, 0,
    ],
  },
  remember: {
    tempoMs: 310,
    cutoffHz: 1450,
    lead: [
      440, 0, 523.25, 0, 659.25, 0, 587.33, 523.25,
      392, 0, 493.88, 0, 523.25, 0, 440, 0,
      349.23, 0, 440, 0, 523.25, 0, 493.88, 440,
      392, 0, 329.63, 0, 392, 0, 0, 0,
    ],
    pad: [
      110, 0, 0, 164.81, 0, 0, 146.83, 0,
      98, 0, 0, 146.83, 0, 0, 130.81, 0,
      87.31, 0, 0, 130.81, 0, 0, 123.47, 0,
      98, 0, 0, 146.83, 0, 0, 110, 0,
    ],
  },
  dark_room: {
    tempoMs: 280,
    cutoffHz: 1200,
    lead: [
      392, 0, 0, 466.16, 0, 523.25, 0, 0,
      349.23, 0, 0, 440, 0, 392, 0, 0,
      311.13, 0, 0, 392, 0, 466.16, 0, 0,
      349.23, 0, 311.13, 0, 293.66, 0, 0, 0,
    ],
    pad: [
      98, 0, 146.83, 0, 98, 0, 155.56, 0,
      87.31, 0, 130.81, 0, 87.31, 0, 146.83, 0,
      77.78, 0, 116.54, 0, 77.78, 0, 130.81, 0,
      87.31, 0, 116.54, 0, 98, 0, 0, 0,
    ],
  },
  wind_ambience: {
    tempoMs: 360,
    cutoffHz: 950,
    lead: [
      293.66, 0, 0, 0, 349.23, 0, 0, 440,
      0, 0, 392, 0, 0, 0, 329.63, 0,
      261.63, 0, 0, 0, 329.63, 0, 0, 392,
      0, 0, 349.23, 0, 0, 0, 293.66, 0,
    ],
    pad: [
      73.42, 0, 0, 0, 110, 0, 0, 0,
      65.41, 0, 0, 0, 98, 0, 0, 0,
      87.31, 0, 0, 0, 130.81, 0, 0, 0,
      73.42, 0, 0, 0, 110, 0, 0, 0,
    ],
  },
  boss: {
    tempoMs: 145,
    cutoffHz: 2200,
    lead: [
      293.66, 293.66, 587.33, 440, 0, 415.3, 392, 349.23,
      293.66, 349.23, 392, 523.25, 587.33, 0, 698.46, 659.25,
      261.63, 261.63, 523.25, 392, 0, 369.99, 349.23, 329.63,
      293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 0,
    ],
    pad: [
      73.42, 146.83, 73.42, 146.83, 73.42, 146.83, 98, 116.54,
      73.42, 146.83, 87.31, 130.81, 98, 146.83, 116.54, 130.81,
      65.41, 130.81, 65.41, 130.81, 65.41, 130.81, 87.31, 98,
      73.42, 110, 130.81, 146.83, 164.81, 146.83, 130.81, 110,
    ],
  },
  someplace: {
    tempoMs: 320,
    cutoffHz: 1350,
    lead: [
      392, 0, 493.88, 587.33, 523.25, 0, 440, 392,
      329.63, 0, 392, 493.88, 440, 0, 0, 0,
      349.23, 0, 440, 523.25, 493.88, 0, 392, 349.23,
      329.63, 0, 293.66, 0, 392, 0, 0, 0,
    ],
    pad: [
      98, 0, 146.83, 0, 130.81, 0, 164.81, 0,
      82.41, 0, 123.47, 0, 110, 0, 164.81, 0,
      87.31, 0, 130.81, 0, 98, 0, 146.83, 0,
      82.41, 0, 98, 0, 98, 0, 0, 0,
    ],
  },
  my_burden: {
    tempoMs: 250,
    cutoffHz: 1150,
    lead: [
      311.13, 0, 349.23, 392, 466.16, 0, 392, 349.23,
      311.13, 0, 293.66, 261.63, 293.66, 0, 0, 0,
      392, 0, 466.16, 523.25, 587.33, 0, 466.16, 392,
      349.23, 0, 311.13, 293.66, 261.63, 0, 0, 0,
    ],
    pad: [
      77.78, 0, 116.54, 0, 98, 0, 146.83, 0,
      77.78, 0, 116.54, 0, 73.42, 0, 110, 0,
      98, 0, 146.83, 0, 87.31, 0, 130.81, 0,
      77.78, 0, 98, 0, 65.41, 0, 0, 0,
    ],
  },
  kaufland: {
    tempoMs: 230,
    cutoffHz: 1850,
    lead: [
      587.33, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 0,
      440, 523.25, 587.33, 0, 523.25, 440, 392, 0,
      587.33, 783.99, 880, 0, 783.99, 659.25, 587.33, 0,
      523.25, 587.33, 659.25, 587.33, 523.25, 0, 0, 0,
    ],
    pad: [
      146.83, 0, 220, 0, 130.81, 0, 196, 0,
      110, 0, 164.81, 0, 98, 0, 196, 0,
      146.83, 0, 220, 0, 164.81, 0, 246.94, 0,
      130.81, 0, 196, 0, 130.81, 0, 0, 0,
    ],
  },
  school: {
    tempoMs: 270,
    cutoffHz: 1550,
    lead: [
      440, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25,
      440, 0, 392, 440, 523.25, 0, 440, 0,
      392, 0, 493.88, 587.33, 659.25, 0, 587.33, 493.88,
      440, 0, 392, 349.23, 440, 0, 0, 0,
    ],
    pad: [
      110, 0, 164.81, 0, 130.81, 0, 196, 0,
      98, 0, 146.83, 0, 110, 0, 164.81, 0,
      98, 0, 146.83, 0, 123.47, 0, 196, 0,
      110, 0, 146.83, 0, 110, 0, 0, 0,
    ],
  },
  chinese: {
    tempoMs: 245,
    cutoffHz: 1700,
    lead: [
      659.25, 783.99, 880, 0, 783.99, 659.25, 523.25, 0,
      587.33, 659.25, 783.99, 0, 659.25, 523.25, 440, 0,
      523.25, 587.33, 659.25, 880, 783.99, 659.25, 587.33, 0,
      523.25, 440, 392, 440, 523.25, 0, 0, 0,
    ],
    pad: [
      130.81, 0, 196, 0, 130.81, 0, 196, 0,
      146.83, 0, 220, 0, 110, 0, 164.81, 0,
      130.81, 0, 196, 0, 146.83, 0, 220, 0,
      110, 0, 164.81, 0, 130.81, 0, 0, 0,
    ],
  },
  pool: {
    tempoMs: 310,
    cutoffHz: 1300,
    lead: [
      523.25, 0, 659.25, 0, 783.99, 0, 987.77, 0,
      783.99, 0, 659.25, 0, 587.33, 0, 523.25, 0,
      493.88, 0, 659.25, 0, 783.99, 0, 880, 0,
      783.99, 0, 587.33, 0, 523.25, 0, 0, 0,
    ],
    pad: [
      130.81, 0, 0, 196, 0, 0, 261.63, 0,
      110, 0, 0, 164.81, 0, 0, 220, 0,
      123.47, 0, 0, 196, 0, 0, 246.94, 0,
      130.81, 0, 0, 196, 0, 0, 130.81, 0,
    ],
  },
  skate: {
    tempoMs: 175,
    cutoffHz: 2000,
    lead: [
      440, 523.25, 659.25, 0, 587.33, 523.25, 440, 392,
      440, 523.25, 659.25, 783.99, 659.25, 0, 587.33, 0,
      392, 493.88, 587.33, 0, 523.25, 493.88, 392, 349.23,
      392, 493.88, 587.33, 659.25, 523.25, 0, 0, 0,
    ],
    pad: [
      110, 164.81, 110, 164.81, 130.81, 196, 130.81, 196,
      110, 164.81, 110, 164.81, 98, 146.83, 98, 146.83,
      98, 146.83, 98, 146.83, 87.31, 130.81, 87.31, 130.81,
      98, 146.83, 123.47, 196, 110, 0, 0, 0,
    ],
  },
  polizei: {
    tempoMs: 140,
    cutoffHz: 2150,
    lead: [
      587.33, 0, 783.99, 0, 587.33, 0, 783.99, 0,
      622.25, 0, 830.61, 0, 622.25, 0, 830.61, 0,
      587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25,
      440, 523.25, 587.33, 659.25, 783.99, 0, 587.33, 0,
    ],
    pad: [
      146.83, 146.83, 196, 196, 146.83, 146.83, 196, 196,
      155.56, 155.56, 207.65, 207.65, 155.56, 155.56, 207.65, 207.65,
      130.81, 196, 130.81, 196, 110, 164.81, 110, 164.81,
      98, 146.83, 110, 164.81, 146.83, 0, 146.83, 0,
    ],
  },
};

class FreibergRpgAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicVolume = 0.72;
  private sfxVolume = 0.82;
  private audioMode: RpgAudioEngineMode = 'mp3';
  private manualTrackOverride: RpgBgmTrackKey | null = null;
  private activeTrackKey: RpgBgmTrackKey | null = null;
  private bgmTimer: number | null = null;
  private stepIndex = 0;

  private bgmEl: HTMLAudioElement | null = null;
  private bgmElUrl = '';
  private playSeqToken = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  setMusicVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.72));
    this.musicVolume = clamped;
    if (this.bgmEl) {
      this.bgmEl.volume = this.muted ? 0 : Math.max(0, Math.min(1, clamped * 0.88));
    }
  }

  getMusicVolume(): number {
    return this.musicVolume;
  }

  setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0.82));
  }

  getSfxVolume(): number {
    return this.sfxVolume;
  }

  setAudioMode(mode: RpgAudioEngineMode) {
    if (this.audioMode === mode) return;
    this.audioMode = mode;
    if (this.activeTrackKey && !this.muted) {
      const target = this.activeTrackKey;
      this.stopMusic(false);
      this.playTrack(target);
    }
  }

  getAudioMode(): RpgAudioEngineMode {
    return this.audioMode;
  }

  setManualTrackOverride(track: RpgBgmTrackKey | null) {
    this.manualTrackOverride = track;
    if (!this.muted) {
      const target = track ?? this.activeTrackKey ?? 'town';
      this.playTrack(target);
    }
  }

  getManualTrackOverride(): RpgBgmTrackKey | null {
    return this.manualTrackOverride;
  }

  getCurrentTrackKey(): RpgBgmTrackKey | null {
    return this.activeTrackKey;
  }

  getEffectiveTrackKey(): RpgBgmTrackKey {
    return this.manualTrackOverride ?? this.activeTrackKey ?? 'town';
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusic(false);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'square',
    volume = 0.06,
    delaySec = 0,
    slideToFreq?: number
  ) {
    const scaled = volume * this.sfxVolume;
    if (this.muted || freq <= 0 || scaled <= 0.0005) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideToFreq && slideToFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + durationSec);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(scaled, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.02, durationSec));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  private playMusicTone(
    freq: number,
    durationSec: number,
    type: OscillatorType,
    baseVolume: number,
    cutoffHz?: number
  ) {
    const scaled = baseVolume * this.musicVolume;
    if (this.muted || freq <= 0 || scaled <= 0.0004) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(scaled, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.04, durationSec));

      if (cutoffHz) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoffHz, now);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.03);
    } catch {
      // Ignore synth scheduling errors
    }
  }

  playStep() {
    this.playTone(135, 0.045, 'triangle', 0.035, 0, 95);
  }

  playVoiceBlip(pitchHz = 420) {
    const jitter = (Math.random() - 0.5) * 28;
    this.playTone(Math.max(180, pitchHz + jitter), 0.038, 'square', 0.032);
  }

  playSelect() {
    this.playTone(587.33, 0.055, 'square', 0.05, 0);
    this.playTone(880, 0.08, 'square', 0.045, 0.045);
  }

  playCancel() {
    this.playTone(392, 0.06, 'square', 0.045, 0);
    this.playTone(261.63, 0.08, 'square', 0.04, 0.05);
  }

  playDoor() {
    this.playTone(220, 0.08, 'triangle', 0.055, 0, 330);
    this.playTone(440, 0.11, 'square', 0.04, 0.07, 523.25);
  }

  playCoin() {
    this.playTone(987.77, 0.07, 'square', 0.055, 0);
    this.playTone(1318.51, 0.16, 'square', 0.055, 0.065);
  }

  playHonk() {
    this.playTone(310, 0.14, 'sawtooth', 0.05, 0);
    this.playTone(370, 0.2, 'sawtooth', 0.045, 0.16);
  }

  playTvStatic() {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const length = Math.floor(ctx.sampleRate * 0.14);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.18;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.04 * this.sfxVolume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // ignore
    }
  }

  playHeal() {
    this.playTone(523.25, 0.08, 'triangle', 0.06, 0);
    this.playTone(659.25, 0.08, 'triangle', 0.06, 0.07);
    this.playTone(783.99, 0.12, 'triangle', 0.06, 0.14);
    this.playTone(1046.5, 0.16, 'square', 0.04, 0.21);
  }

  playAttack() {
    this.playTone(460, 0.07, 'sawtooth', 0.06, 0, 180);
    this.playTone(220, 0.09, 'square', 0.05, 0.05, 110);
  }

  playHit() {
    this.playTone(170, 0.12, 'sawtooth', 0.065, 0, 72);
    this.playTone(620, 0.06, 'square', 0.045, 0.03, 280);
  }

  playHurt() {
    this.playTone(210, 0.09, 'sawtooth', 0.07, 0, 95);
    this.playTone(145, 0.13, 'square', 0.06, 0.07, 70);
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.11, 'square', 0.055, idx * 0.075);
    });
  }

  playVictory() {
    const notes = [392, 523.25, 659.25, 783.99, 659.25, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(
        n,
        idx === notes.length - 1 ? 0.34 : 0.11,
        'square',
        0.06,
        idx * 0.11
      );
    });
  }

  playLaserCharge() {
    this.playTone(320, 0.18, 'triangle', 0.035, 0, 740);
  }

  playLaserFire() {
    this.playTone(780, 0.16, 'sawtooth', 0.055, 0, 140);
    this.playTone(520, 0.14, 'square', 0.04, 0.02, 110);
  }

  playStamp() {
    this.playTone(150, 0.08, 'square', 0.06, 0, 68);
  }

  playTramBell() {
    this.playTone(1174.66, 0.08, 'triangle', 0.05, 0);
    this.playTone(1174.66, 0.14, 'triangle', 0.05, 0.1);
  }

  playGlitch() {
    this.playTone(190, 0.04, 'sawtooth', 0.045, 0, 640);
    this.playTone(580, 0.04, 'square', 0.04, 0.04, 140);
  }

  playPhaseShift() {
    const seq = [261.63, 311.13, 392, 523.25, 622.25, 783.99];
    seq.forEach((f, idx) => {
      this.playTone(f, 0.1, 'sawtooth', 0.05, idx * 0.06);
    });
  }

  playBusChime() {
    this.playTone(659.25, 0.12, 'triangle', 0.055, 0);
    this.playTone(523.25, 0.16, 'triangle', 0.055, 0.11);
    this.playTone(783.99, 0.2, 'triangle', 0.05, 0.22);
  }

  playPolizeiSiren() {
    this.playTone(690, 0.22, 'sawtooth', 0.06, 0, 880);
    this.playTone(880, 0.22, 'sawtooth', 0.06, 0.22, 620);
    this.playTone(690, 0.22, 'sawtooth', 0.055, 0.44, 880);
  }

  playIntercomRing() {
    this.playTone(932.33, 0.09, 'square', 0.05, 0);
    this.playTone(1174.66, 0.12, 'square', 0.05, 0.1);
    this.playTone(932.33, 0.09, 'square', 0.045, 0.24);
  }

  playRocketLaunch() {
    this.playTone(140, 0.45, 'sawtooth', 0.075, 0, 680);
    this.playTone(95, 0.4, 'square', 0.055, 0.08, 420);
  }

  playWaterSplash() {
    this.playTone(380, 0.09, 'triangle', 0.05, 0, 170);
    this.playTone(520, 0.11, 'sine', 0.04, 0.06, 240);
  }

  playChineseGong() {
    this.playTone(220, 0.38, 'triangle', 0.065, 0, 196);
    this.playTone(440, 0.26, 'sine', 0.045, 0.02, 392);
  }

  playSkateOllie() {
    this.playTone(260, 0.06, 'square', 0.045, 0, 520);
    this.playTone(180, 0.07, 'triangle', 0.045, 0.08, 120);
  }

  private startSynthLoop(
    trackKey: RpgBgmTrackKey,
    style: 'oneshot_synth' | 'chiptune'
  ) {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.stepIndex = 0;
    const spec = ONESHOT_SYNTH_PATTERNS[trackKey] ?? ONESHOT_SYNTH_PATTERNS.town;
    const tempo =
      style === 'chiptune'
        ? Math.max(125, Math.round(spec.tempoMs * 0.78))
        : spec.tempoMs;

    this.bgmTimer = window.setInterval(() => {
      if (this.muted) return;
      const idx = this.stepIndex % spec.lead.length;
      const leadFreq = spec.lead[idx];
      const padFreq = spec.pad[idx];

      if (style === 'oneshot_synth') {
        if (leadFreq > 0) {
          this.playMusicTone(
            leadFreq,
            tempo / 1000 + 0.16,
            'triangle',
            0.044,
            spec.cutoffHz
          );
          this.playMusicTone(
            leadFreq * 2,
            tempo / 1000 + 0.08,
            'sine',
            0.012,
            spec.cutoffHz
          );
        }
        if (padFreq > 0) {
          this.playMusicTone(
            padFreq,
            tempo / 1000 + 0.28,
            'sine',
            0.055,
            spec.cutoffHz * 0.75
          );
        }
      } else {
        if (leadFreq > 0) {
          this.playMusicTone(
            leadFreq,
            tempo / 1000 + 0.02,
            'square',
            0.026
          );
        }
        if (padFreq > 0) {
          this.playMusicTone(
            padFreq,
            tempo / 1000 + 0.04,
            trackKey === 'boss' ? 'sawtooth' : 'triangle',
            0.032
          );
        }
      }
      this.stepIndex += 1;
    }, tempo);
  }

  playTrack(sceneTrackKey: RpgBgmTrackKey) {
    const resolvedKey = this.manualTrackOverride ?? sceneTrackKey;
    const prevKey = this.activeTrackKey;
    this.activeTrackKey = resolvedKey;

    if (this.muted) {
      this.stopMusic(false);
      return;
    }

    if (this.audioMode === 'oneshot_synth' || this.audioMode === 'chiptune') {
      if (this.bgmEl && !this.bgmEl.paused) {
        this.bgmEl.pause();
      }
      if (prevKey !== resolvedKey || this.bgmTimer === null) {
        this.startSynthLoop(resolvedKey, this.audioMode);
      }
      return;
    }

    // MP3 mode: play embedded loop track and fall back smoothly to OneShot Synth if blocked
    const trackMeta = RPG_MP3_TRACKS[resolvedKey] ?? RPG_MP3_TRACKS.town;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }

    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      this.startSynthLoop(resolvedKey, 'oneshot_synth');
      return;
    }

    if (
      this.bgmEl &&
      this.bgmElUrl === trackMeta.url &&
      !this.bgmEl.paused &&
      !this.bgmEl.ended
    ) {
      this.bgmEl.volume = Math.max(0, Math.min(1, this.musicVolume * 0.88));
      return;
    }

    const token = ++this.playSeqToken;
    try {
      if (!this.bgmEl) {
        this.bgmEl = new Audio();
        this.bgmEl.loop = true;
        this.bgmEl.preload = 'auto';
      }
      if (this.bgmElUrl !== trackMeta.url) {
        this.bgmEl.pause();
        this.bgmEl.src = trackMeta.url;
        this.bgmEl.currentTime = 0;
        this.bgmElUrl = trackMeta.url;
      }
      this.bgmEl.loop = true;
      this.bgmEl.volume = Math.max(0, Math.min(1, this.musicVolume * 0.88));
      const p = this.bgmEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (token !== this.playSeqToken || this.muted) return;
          this.startSynthLoop(resolvedKey, 'oneshot_synth');
        });
      }
    } catch {
      this.startSynthLoop(resolvedKey, 'oneshot_synth');
    }
  }

  playOverworldMusic() {
    this.playTrack('town');
  }

  playBossMusic() {
    this.playTrack('boss');
  }

  stopMusic(disposeAudio = false) {
    this.playSeqToken += 1;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.bgmEl) {
      try {
        this.bgmEl.pause();
        if (disposeAudio) {
          this.bgmEl.removeAttribute('src');
          this.bgmEl.load();
          this.bgmEl = null;
          this.bgmElUrl = '';
        }
      } catch {
        // ignore audio pause errors
      }
    }
    if (disposeAudio) {
      this.activeTrackKey = null;
    }
  }
}

export const freibergAudio = new FreibergRpgAudioEngine();
