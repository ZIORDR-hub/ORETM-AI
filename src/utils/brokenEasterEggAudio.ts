import { unlockAudioContext } from './soundEngine';

let lastBounceSfxAt = 0;

function createBitcrushedNoiseBuffer(
  ctx: AudioContext,
  durationSec: number,
  stepHold = 6
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let held = 0;
  for (let i = 0; i < length; i++) {
    if (i % stepHold === 0) {
      held = Math.random() * 2 - 1;
    }
    data[i] = held;
  }
  return buffer;
}

/**
 * Alarming 1-second cyber-glitch + shatter sub-drop SFX for the /broken easter egg.
 */
export function playBrokenGlitchAlarmSfx(enabled = true): void {
  if (!enabled) return;
  const ctx = unlockAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + 0.01;

    // 1. Alternating harsh alarm square/sawtooth bursts (0 -> 0.88s)
    const alarmTimes = [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.82];
    alarmTimes.forEach((offset, idx) => {
      const start = now + offset;
      const dur = idx === alarmTimes.length - 1 ? 0.14 : 0.105;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';

      const baseFreq = idx % 2 === 0 ? 860 : 540;
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.setValueAtTime(baseFreq * 1.24, start + dur * 0.35);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(180, baseFreq * 0.62),
        start + dur
      );

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });

    // 2. Stepped bit-crushed static bursts for digital glitch texture
    const noiseOffsets = [0.04, 0.24, 0.48, 0.74];
    noiseOffsets.forEach((offset, idx) => {
      const start = now + offset;
      const dur = idx === 3 ? 0.22 : 0.09;
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = createBitcrushedNoiseBuffer(ctx, dur, idx === 3 ? 10 : 5);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400 + idx * 550, start);
      filter.Q.setValueAtTime(2.4, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(idx === 3 ? 0.16 : 0.095, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      noiseSrc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noiseSrc.start(start);
      noiseSrc.stop(start + dur + 0.02);
    });

    // 3. Sub-bass shatter drop right as UI breaks into physical cubes (~0.92s)
    const impactStart = now + 0.9;
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(175, impactStart);
    subOsc.frequency.exponentialRampToValueAtTime(36, impactStart + 0.34);

    subGain.gain.setValueAtTime(0.0001, impactStart);
    subGain.gain.linearRampToValueAtTime(0.22, impactStart + 0.015);
    subGain.gain.exponentialRampToValueAtTime(0.0001, impactStart + 0.36);

    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(impactStart);
    subOsc.stop(impactStart + 0.38);
  } catch {
    // Ignore audio context errors on restricted platforms
  }
}

/**
 * Throttled subtle voxel/cube impact click when blocks bounce hard.
 */
export function playBrokenCubeBounceSfx(speed: number, enabled = true): void {
  if (!enabled || speed < 170) return;
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (nowMs - lastBounceSfxAt < 65) return;
  lastBounceSfxAt = nowMs;

  const ctx = unlockAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + 0.002;
    const intensity = Math.min(1, Math.max(0.15, (speed - 170) / 850));
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    const baseFreq = 210 + Math.random() * 240;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.055);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.048 * intensity, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Harmonic ascending reboot chime when UI reassembles and SYSTEM_BREAKER is awarded.
 */
export function playBrokenSystemRepairSfx(enabled = true): void {
  if (!enabled) return;
  const ctx = unlockAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + 0.01;
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.095, start + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  } catch {
    // Ignore audio errors
  }
}
