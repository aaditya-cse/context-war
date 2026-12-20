import type { Decision } from "@/types/contextWar";

/**
 * Aesthetic Odinforce Ambient Soundscape (Pure Web Audio API).
 * - Zero external MP3s, zero clipping, zero lag.
 * - Tasteful master level (~0.18) with smooth 600ms fade-in / 400ms fade-out.
 * - Completely decoupled from the permanently-muted background YouTube clip.
 */

const MASTER_TARGET = 0.18;

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let masterGain: GainNode | null = null;
let soundEnabled = false;

// Ambient Nordic drone nodes
let droneRunning = false;
let droneGain: GainNode | null = null;
let droneOscs: OscillatorNode[] = [];
let rumbleSource: AudioBufferSourceNode | null = null;

// Scan shimmer swell nodes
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

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 3;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  // Soft brown-ish filtered noise for calm atmospheric rumble
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.025 * white) / 1.025;
    data[i] = last * 2.8;
  }
  noiseBuffer = buffer;
  return buffer;
}

function startAmbientDrone(): void {
  if (droneRunning) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const localGain = ctx.createGain();
  localGain.gain.setValueAtTime(0.0001, now);
  localGain.gain.linearRampToValueAtTime(0.75, now + 0.6);

  // Warm breathing low-pass filter swept gently by a slow LFO
  const lpFilter = ctx.createBiquadFilter();
  lpFilter.type = "lowpass";
  lpFilter.frequency.setValueAtTime(340, now);
  lpFilter.Q.value = 1.2;

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(0.14, now);
  lfoGain.gain.setValueAtTime(110, now);
  lfo.connect(lfoGain);
  lfoGain.connect(lpFilter.frequency);
  lfo.start(now);

  // Nordic cosmic chord: D2 (73.42Hz) + A2 (110.00Hz) + airy D3 (146.83Hz)
  const freqs: { hz: number; type: OscillatorType; detune: number; vol: number }[] = [
    { hz: 73.42, type: "sine", detune: -4, vol: 0.42 },
    { hz: 73.42, type: "triangle", detune: 5, vol: 0.16 },
    { hz: 110.0, type: "sine", detune: -3, vol: 0.28 },
    { hz: 146.83, type: "sine", detune: 4, vol: 0.16 },
  ];

  const oscs: OscillatorNode[] = [lfo];
  for (const spec of freqs) {
    const osc = ctx.createOscillator();
    osc.type = spec.type;
    osc.frequency.setValueAtTime(spec.hz, now);
    osc.detune.setValueAtTime(spec.detune, now);
    const g = ctx.createGain();
    g.gain.value = spec.vol;
    osc.connect(g);
    g.connect(lpFilter);
    osc.start(now);
    oscs.push(osc);
  }

  lpFilter.connect(localGain);

  // Faint distant atmospheric rumble
  const rumSrc = ctx.createBufferSource();
  rumSrc.buffer = getNoiseBuffer(ctx);
  rumSrc.loop = true;
  const rumFilter = ctx.createBiquadFilter();
  rumFilter.type = "lowpass";
  rumFilter.frequency.setValueAtTime(140, now);
  const rumGain = ctx.createGain();
  rumGain.gain.value = 0.22;
  rumSrc.connect(rumFilter);
  rumFilter.connect(rumGain);
  rumGain.connect(localGain);
  rumSrc.start(now);

  localGain.connect(masterGain);

  droneGain = localGain;
  droneOscs = oscs;
  rumbleSource = rumSrc;
  droneRunning = true;
}

function stopAmbientDrone(): void {
  if (!droneRunning || !audioCtx || !droneGain) return;
  const now = audioCtx.currentTime;
  const oldGain = droneGain;
  const oldOscs = droneOscs;
  const oldRum = rumbleSource;

  try {
    oldGain.gain.cancelScheduledValues(now);
    oldGain.gain.setValueAtTime(Math.max(0.0001, oldGain.gain.value), now);
    oldGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
    window.setTimeout(() => {
      for (const osc of oldOscs) {
        try {
          osc.stop();
        } catch {
          // Ignore already stopped
        }
      }
      try {
        oldRum?.stop();
      } catch {
        // Ignore already stopped
      }
    }, 450);
  } catch {
    // Ignore teardown errors
  }

  droneGain = null;
  droneOscs = [];
  rumbleSource = null;
  droneRunning = false;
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
    masterGain.gain.linearRampToValueAtTime(MASTER_TARGET, now + 0.6);
    startAmbientDrone();
  } else {
    stopScanHum();
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
    stopAmbientDrone();
  }
  return soundEnabled;
}

export function unlockAudio(): void {
  setSoundEnabled(true);
}

/**
 * Soft crystalline harmonic chime for UI interactions (tabs, flips, toggles).
 */
export function playUiChime(freq = 587.33): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.22, now + 0.018);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

  osc.connect(g);
  g.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.6);
}

/**
 * Subtle ambient shimmer pulse used by fallback canvas flashes (no harsh crackle).
 */
export function playLightningStrike(
  pan = 0,
  isOdinforceGold = false
): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(isOdinforceGold ? 293.66 : 220, now);
  osc.frequency.exponentialRampToValueAtTime(isOdinforceGold ? 146.83 : 110, now + 0.7);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(isOdinforceGold ? 0.16 : 0.08, now + 0.06);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

  if (typeof ctx.createStereoPanner === "function") {
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.8, Math.min(0.8, pan));
    osc.connect(g);
    g.connect(panner);
    panner.connect(masterGain);
  } else {
    osc.connect(g);
    g.connect(masterGain);
  }

  osc.start(now);
  osc.stop(now + 0.9);
}

/**
 * Gentle rising shimmer swell while /analyze is scanning 30 records.
 */
export function startScanHum(): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;
  stopScanHum();

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(146.83, now);
  osc.frequency.linearRampToValueAtTime(220, now + 2.4);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.35);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);

  scanOsc = osc;
  scanGain = gain;
}

export function stopScanHum(): void {
  if (scanOsc && scanGain && audioCtx) {
    const now = audioCtx.currentTime;
    try {
      scanGain.gain.cancelScheduledValues(now);
      scanGain.gain.setValueAtTime(Math.max(0.0001, scanGain.gain.value), now);
      scanGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      scanOsc.stop(now + 0.24);
    } catch {
      // Ignore already stopped
    }
  }
  scanOsc = null;
  scanGain = null;
}

/**
 * Majestic deep bass bloom + resonant metallic chime when verdict locks:
 * - eligible: warm D-major-fifth bloom (D3 + A3 + F#4)
 * - ineligible: tense D-minor pulse (D3 + F3)
 * - insufficient_info: suspended airy chime (D3 + G3 + A3)
 */
export function playVerdictSlam(decision: Decision): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  stopScanHum();
  const now = ctx.currentTime;

  // Deep warm bass bloom
  const bass = ctx.createOscillator();
  bass.type = "sine";
  bass.frequency.setValueAtTime(73.42, now);
  bass.frequency.exponentialRampToValueAtTime(55, now + 0.9);
  const bassGain = ctx.createGain();
  bassGain.gain.setValueAtTime(0.0001, now);
  bassGain.gain.linearRampToValueAtTime(0.45, now + 0.05);
  bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
  bass.connect(bassGain);
  bassGain.connect(masterGain);
  bass.start(now);
  bass.stop(now + 1.3);

  // Resonant verdict chord chime
  const chord =
    decision === "eligible"
      ? [293.66, 440.0, 739.99]
      : decision === "ineligible"
        ? [293.66, 349.23]
        : [293.66, 392.0, 440.0];

  chord.forEach((hz, idx) => {
    const osc = ctx.createOscillator();
    osc.type = idx === chord.length - 1 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(hz, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.24 / chord.length, now + 0.03 + idx * 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    osc.connect(g);
    g.connect(masterGain!);
    osc.start(now);
    osc.stop(now + 1.2);
  });
}
