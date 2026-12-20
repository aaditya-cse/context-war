import type { Decision } from "@/types/contextWar";

/**
 * Whisper-Quiet Luxury Soundscape (Pure Web Audio API).
 * Zero external MP3s, zero harshness, zero clipping.
 * - Cabin-quiet velvet major-9th pad (~0.10 target, 800ms fade-in / 500ms fade-out)
 * - Delicate two-tone celestial chime on navigation / card flips
 * - Subtle silk sweep while /analyze evaluates 30 records
 * - Weighted coach-door thud + golden resonant chime on verdict lock
 */

const MASTER_TARGET = 0.11;

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let soundEnabled = false;

let padRunning = false;
let padGain: GainNode | null = null;
let padOscs: OscillatorNode[] = [];

let scanOsc: OscillatorNode | null = null;
let scanGain: GainNode | null = null;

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

function startAmbientPad(): void {
  if (padRunning) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const localGain = ctx.createGain();
  localGain.gain.setValueAtTime(0.0001, now);
  localGain.gain.linearRampToValueAtTime(0.82, now + 0.8);

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(420, now);
  lp.Q.value = 0.8;

  // Slow warm breathing LFO
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(0.11, now);
  lfoGain.gain.setValueAtTime(90, now);
  lfo.connect(lfoGain);
  lfoGain.connect(lp.frequency);
  lfo.start(now);

  // Soft velvet Cmaj9 chord: C2, G2, D3, E3, B3
  const notes: { hz: number; detune: number; vol: number }[] = [
    { hz: 65.41, detune: -2, vol: 0.36 },
    { hz: 98.0, detune: 2, vol: 0.24 },
    { hz: 146.83, detune: -3, vol: 0.14 },
    { hz: 164.81, detune: 3, vol: 0.12 },
    { hz: 246.94, detune: 0, vol: 0.08 },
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

function stopAmbientPad(): void {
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
    stopScanSweep();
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
  const pair = [baseHz, baseHz * 1.5];
  pair.forEach((hz, idx) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(hz, now + idx * 0.055);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + idx * 0.055);
    g.gain.linearRampToValueAtTime(idx === 0 ? 0.2 : 0.12, now + idx * 0.055 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.65);
    osc.connect(g);
    g.connect(masterGain!);
    osc.start(now + idx * 0.055);
    osc.stop(now + idx * 0.055 + 0.7);
  });
}

/**
 * Soft silk sweep while /analyze evaluates 30 records.
 */
export function startScanSweep(): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;
  stopScanSweep();

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(196, now);
  osc.frequency.linearRampToValueAtTime(293.66, now + 2.2);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.14, now + 0.4);

  osc.connect(g);
  g.connect(masterGain);
  osc.start(now);

  scanOsc = osc;
  scanGain = g;
}

export function stopScanSweep(): void {
  if (scanOsc && scanGain && audioCtx) {
    const now = audioCtx.currentTime;
    try {
      scanGain.gain.cancelScheduledValues(now);
      scanGain.gain.setValueAtTime(Math.max(0.0001, scanGain.gain.value), now);
      scanGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      scanOsc.stop(now + 0.26);
    } catch {
      // Already stopped
    }
  }
  scanOsc = null;
  scanGain = null;
}

/**
 * Refined weighted coach-door thud + golden resonant chime when verdict locks.
 */
export function playVerdictChime(decision: Decision): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  stopScanSweep();
  const now = ctx.currentTime;

  // Weighted muffled coach-door thud
  const thud = ctx.createOscillator();
  thud.type = "sine";
  thud.frequency.setValueAtTime(92, now);
  thud.frequency.exponentialRampToValueAtTime(42, now + 0.28);
  const thudGain = ctx.createGain();
  thudGain.gain.setValueAtTime(0.0001, now);
  thudGain.gain.linearRampToValueAtTime(0.42, now + 0.015);
  thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
  thud.connect(thudGain);
  thudGain.connect(masterGain);
  thud.start(now);
  thud.stop(now + 0.45);

  // Golden resonant chord chime tailored to verdict
  const chord =
    decision === "eligible"
      ? [329.63, 493.88, 659.25] // warm E major fifth bloom
      : decision === "ineligible"
        ? [261.63, 311.13] // calm low C minor velvet pulse
        : [293.66, 392.0, 440.0]; // suspended soft bell

  chord.forEach((hz, idx) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(hz, now + 0.04 + idx * 0.03);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + 0.04 + idx * 0.03);
    g.gain.linearRampToValueAtTime(0.24 / chord.length, now + 0.07 + idx * 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
    osc.connect(g);
    g.connect(masterGain!);
    osc.start(now + 0.04 + idx * 0.03);
    osc.stop(now + 1.4);
  });
}
