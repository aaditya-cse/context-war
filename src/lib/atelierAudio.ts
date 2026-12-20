import type { Decision } from "@/types/contextWar";

/**
 * Exact 3-State Bespoke Atelier Sound Engine (Pure Web Audio API).
 * Zero external dependencies; muted by default until user clicks.
 *
 * 1) IDLE / NORMAL: Whisper-quiet serene Fmaj9 velvet pad (~0.09). ZERO car noise!
 *    (Optional: drops in `public/media/idle-theme.mp3` if present, else Web Audio pad.)
 * 2) TASK RUNNING (`startCarRunSound`): Ducks idle pad ~70% and plays refined
 *    luxury V12 engine purr & acceleration (55Hz -> 135Hz + turbine air whoosh).
 * 3) TASK COMPLETE (`playDriftFinishSound`): Fades out V12, fires crisp cinematic
 *    drift tire-scrub sweep (2400Hz -> 900Hz stereo pan) + golden luxury chime,
 *    then gently restores the serene idle ambient pad.
 */

const MASTER_TARGET = 0.095;
const PAD_FULL_GAIN = 0.85;
const PAD_DUCKED_GAIN = 0.25; // ~70% duck while V12 runs

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let masterGain: GainNode | null = null;
let soundEnabled = false;

// Optional idle MP3 hook
let idleAudioEl: HTMLAudioElement | null = null;
let idleMp3Available: boolean | null = null;

// Idle Web Audio velvet pad nodes
let padRunning = false;
let padGain: GainNode | null = null;
let padOscs: OscillatorNode[] = [];

// Running V12 engine nodes
let engineRunning = false;
let engineOscA: OscillatorNode | null = null;
let engineOscB: OscillatorNode | null = null;
let engineGain: GainNode | null = null;
let whooshSrc: AudioBufferSourceNode | null = null;
let whooshGain: GainNode | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 2.5;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function startAmbientPad(): void {
  if (typeof window === "undefined") return;

  // Try optional user-supplied royalty-free soft track first
  if (idleMp3Available !== false && !idleAudioEl) {
    const el = new Audio("/media/idle-theme.mp3");
    el.loop = true;
    el.volume = 0.2;
    el.addEventListener(
      "error",
      () => {
        idleMp3Available = false;
        idleAudioEl = null;
        if (soundEnabled) startSynthPad();
      },
      { once: true }
    );
    idleAudioEl = el;
    void el.play().then(
      () => {
        idleMp3Available = true;
      },
      () => {
        idleMp3Available = false;
        idleAudioEl = null;
        if (soundEnabled) startSynthPad();
      }
    );
    return;
  }

  if (idleMp3Available && idleAudioEl) {
    idleAudioEl.volume = 0.2;
    void idleAudioEl.play().catch(() => {});
    return;
  }

  startSynthPad();
}

function startSynthPad(): void {
  if (padRunning) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const localGain = ctx.createGain();
  localGain.gain.setValueAtTime(0.0001, now);
  localGain.gain.linearRampToValueAtTime(PAD_FULL_GAIN, now + 0.8);

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(460, now);
  lp.Q.value = 0.9;

  // Gentle breathing LFO
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(0.12, now);
  lfoGain.gain.setValueAtTime(95, now);
  lfo.connect(lfoGain);
  lfoGain.connect(lp.frequency);
  lfo.start(now);

  // Serene warm Fmaj9 chord: F2, C3, E3, G3, A3
  const notes: { hz: number; detune: number; vol: number }[] = [
    { hz: 87.31, detune: -3, vol: 0.34 },
    { hz: 130.81, detune: 2, vol: 0.22 },
    { hz: 164.81, detune: -2, vol: 0.14 },
    { hz: 196.0, detune: 3, vol: 0.11 },
    { hz: 220.0, detune: 0, vol: 0.09 },
  ];

  const oscs: OscillatorNode[] = [lfo];
  for (const n of notes) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(n.hz, now);
    osc.detune.setValueAtTime(n.detune, now);
    const g = ctx.createGain();
    g.gain.value = n.vol;
    osc.connect(g);
    g.connect(lp);
    osc.start(now);
    oscs.push(osc);
  }

  lp.connect(localGain);
  localGain.connect(masterGain);

  padGain = localGain;
  padOscs = oscs;
  padRunning = true;
}

function duckPad(ducked: boolean): void {
  if (idleAudioEl && idleMp3Available) {
    idleAudioEl.volume = ducked ? 0.06 : 0.2;
  }
  if (!audioCtx || !padGain || !padRunning) return;
  const now = audioCtx.currentTime;
  const target = ducked ? PAD_DUCKED_GAIN : PAD_FULL_GAIN;
  padGain.gain.cancelScheduledValues(now);
  padGain.gain.setValueAtTime(Math.max(0.0001, padGain.gain.value), now);
  padGain.gain.linearRampToValueAtTime(target, now + (ducked ? 0.25 : 0.9));
}

function stopAmbientPad(): void {
  if (idleAudioEl) {
    idleAudioEl.pause();
  }
  if (!padRunning || !audioCtx || !padGain) return;
  const now = audioCtx.currentTime;
  const oldGain = padGain;
  const oldOscs = padOscs;

  try {
    oldGain.gain.cancelScheduledValues(now);
    oldGain.gain.setValueAtTime(Math.max(0.0001, oldGain.gain.value), now);
    oldGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    window.setTimeout(() => {
      for (const osc of oldOscs) {
        try {
          osc.stop();
        } catch {
          // Already stopped
        }
      }
    }, 550);
  } catch {
    // Ignore teardown errors
  }

  padGain = null;
  padOscs = [];
  padRunning = false;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): boolean {
  soundEnabled = enabled;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return soundEnabled;

  const now = ctx.currentTime;
  if (enabled) {
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(MASTER_TARGET, now + 0.8);
    startAmbientPad();
  } else {
    stopCarRunSound();
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    stopAmbientPad();
  }
  return soundEnabled;
}

export function unlockAudio(): void {
  setSoundEnabled(true);
}

/**
 * Delicate celestial two-tone luxury chime for navigation & card flips.
 */
export function playAtelierChime(baseHz = 523.25): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  [baseHz, baseHz * 1.5].forEach((hz, idx) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(hz, now + idx * 0.055);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + idx * 0.055);
    g.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.12, now + idx * 0.055 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.65);
    osc.connect(g);
    g.connect(masterGain!);
    osc.start(now + idx * 0.055);
    osc.stop(now + idx * 0.055 + 0.7);
  });
}

/**
 * STATE 2 — TASK RUNNING ONLY:
 * Ducks idle pad ~70% and plays refined luxury V12 engine purr & acceleration
 * (dual-oscillator 55Hz -> 135Hz + gentle bandpass turbine air whoosh).
 */
export function startCarRunSound(): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;
  stopCarRunSound();

  duckPad(true);
  const now = ctx.currentTime;

  const engFilter = ctx.createBiquadFilter();
  engFilter.type = "lowpass";
  engFilter.frequency.setValueAtTime(220, now);
  engFilter.frequency.linearRampToValueAtTime(520, now + 2.4);

  const engGain = ctx.createGain();
  engGain.gain.setValueAtTime(0.0001, now);
  engGain.gain.linearRampToValueAtTime(0.85, now + 0.28);

  // Dual-oscillator V12 harmonic purr
  const oscA = ctx.createOscillator();
  oscA.type = "sawtooth";
  oscA.frequency.setValueAtTime(55, now);
  oscA.frequency.exponentialRampToValueAtTime(135, now + 2.4);

  const oscB = ctx.createOscillator();
  oscB.type = "triangle";
  oscB.frequency.setValueAtTime(82.5, now);
  oscB.frequency.exponentialRampToValueAtTime(202.5, now + 2.4);

  const oscBGain = ctx.createGain();
  oscBGain.gain.value = 0.45;

  oscA.connect(engFilter);
  oscB.connect(oscBGain);
  oscBGain.connect(engFilter);
  engFilter.connect(engGain);
  engGain.connect(masterGain);

  // Subtle turbine air whoosh
  const wSrc = ctx.createBufferSource();
  wSrc.buffer = getNoiseBuffer(ctx);
  wSrc.loop = true;
  const wFilter = ctx.createBiquadFilter();
  wFilter.type = "bandpass";
  wFilter.frequency.setValueAtTime(600, now);
  wFilter.frequency.linearRampToValueAtTime(1350, now + 2.4);
  wFilter.Q.value = 1.6;
  const wGain = ctx.createGain();
  wGain.gain.setValueAtTime(0.0001, now);
  wGain.gain.linearRampToValueAtTime(0.24, now + 0.35);
  wSrc.connect(wFilter);
  wFilter.connect(wGain);
  wGain.connect(masterGain);

  oscA.start(now);
  oscB.start(now);
  wSrc.start(now);

  engineOscA = oscA;
  engineOscB = oscB;
  engineGain = engGain;
  whooshSrc = wSrc;
  whooshGain = wGain;
  engineRunning = true;
}

export function stopCarRunSound(): void {
  if (!engineRunning || !audioCtx) return;
  const now = audioCtx.currentTime;
  const oldA = engineOscA;
  const oldB = engineOscB;
  const oldEG = engineGain;
  const oldW = whooshSrc;
  const oldWG = whooshGain;

  try {
    if (oldEG) {
      oldEG.gain.cancelScheduledValues(now);
      oldEG.gain.setValueAtTime(Math.max(0.0001, oldEG.gain.value), now);
      oldEG.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    }
    if (oldWG) {
      oldWG.gain.cancelScheduledValues(now);
      oldWG.gain.setValueAtTime(Math.max(0.0001, oldWG.gain.value), now);
      oldWG.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    }
    oldA?.stop(now + 0.28);
    oldB?.stop(now + 0.28);
    oldW?.stop(now + 0.26);
  } catch {
    // Already stopped
  }

  engineOscA = null;
  engineOscB = null;
  engineGain = null;
  whooshSrc = null;
  whooshGain = null;
  engineRunning = false;
}

/**
 * STATE 3 — TASK COMPLETE:
 * Smoothly fades out V12, triggers crisp cinematic drift tire-scrub sweep
 * (bandpass noise 2400Hz -> 900Hz with stereo pan) + golden luxury chime,
 * then gently restores the soft serene idle ambient pad.
 */
export function playDriftFinishSound(decision: Decision): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  stopCarRunSound();
  const now = ctx.currentTime;

  // Drift tire-scrub sweep (2400Hz -> 900Hz with stereo pan left->right)
  const driftSrc = ctx.createBufferSource();
  driftSrc.buffer = getNoiseBuffer(ctx);
  const driftFilter = ctx.createBiquadFilter();
  driftFilter.type = "bandpass";
  driftFilter.frequency.setValueAtTime(2400, now);
  driftFilter.frequency.exponentialRampToValueAtTime(900, now + 0.95);
  driftFilter.Q.value = 3.2;

  const driftGain = ctx.createGain();
  driftGain.gain.setValueAtTime(0.0001, now);
  driftGain.gain.linearRampToValueAtTime(0.32, now + 0.08);
  driftGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

  if (typeof ctx.createStereoPanner === "function") {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(-0.65, now);
    panner.pan.linearRampToValueAtTime(0.65, now + 0.95);
    driftSrc.connect(driftFilter);
    driftFilter.connect(driftGain);
    driftGain.connect(panner);
    panner.connect(masterGain);
  } else {
    driftSrc.connect(driftFilter);
    driftFilter.connect(driftGain);
    driftGain.connect(masterGain);
  }

  driftSrc.start(now);
  driftSrc.stop(now + 1.1);

  // Golden luxury finish chime
  const chord =
    decision === "eligible"
      ? [349.23, 523.25, 659.25] // Fmaj finish
      : decision === "ineligible"
        ? [293.66, 349.23] // Dmin calm pulse
        : [293.66, 392.0, 440.0]; // suspended bell

  chord.forEach((hz, idx) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(hz, now + 0.35 + idx * 0.035);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + 0.35 + idx * 0.035);
    g.gain.linearRampToValueAtTime(0.28 / chord.length, now + 0.39 + idx * 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.75);
    osc.connect(g);
    g.connect(masterGain!);
    osc.start(now + 0.35 + idx * 0.035);
    osc.stop(now + 1.8);
  });

  // Restore serene idle ambient pad gently after drift settles
  window.setTimeout(() => {
    if (soundEnabled && !engineRunning) {
      duckPad(false);
    }
  }, 1150);
}

// Backwards-compatible aliases
export const startScanSweep = startCarRunSound;
export const stopScanSweep = stopCarRunSound;
export const playVerdictChime = playDriftFinishSound;
