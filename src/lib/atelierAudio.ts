/**
 * Luxury Atelier Web Audio Engine (Pure Web Audio API).
 * Zero external MP3s, zero lag, zero harsh noise.
 *
 * 1) `playLoaderAcceleration()`: silky ~1.7s luxury turbine/rev swell synced
 *    to the 0% -> 100% loader bar; fails silently if autoplay is blocked.
 * 2) Cabin Tuning Ambience: ultra-soft luxury automotive instrument-cluster
 *    warm hum + subtle harmonic shimmer (~0.08 target volume, NOT raw exhaust).
 * 3) `playCarClick()`: crisp ~40ms weighted cockpit switch detent.
 */

const TUNING_MASTER_TARGET = 0.08;

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let sfxGain: GainNode | null = null;
let tuningGain: GainNode | null = null;

let soundMuted = false;
let loaderPlayed = false;
let tuningRunning = false;
let tuningOscs: OscillatorNode[] = [];
let firstGestureWired = false;

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();

    sfxGain = audioCtx.createGain();
    sfxGain.gain.value = soundMuted ? 0.0001 : 0.24;
    sfxGain.connect(audioCtx.destination);

    tuningGain = audioCtx.createGain();
    tuningGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    tuningGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {
      // Autoplay blocked until user gesture — fail silently
    });
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function startCabinTuning(): void {
  if (tuningRunning || soundMuted) return;
  const ctx = ensureContext();
  if (!ctx || !tuningGain || ctx.state !== "running") return;

  const now = ctx.currentTime;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(380, now);
  filter.Q.value = 1.1;

  // Slow precision breathing modulation for instrument-cluster feel
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(0.16, now);
  lfoGain.gain.setValueAtTime(65, now);
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start(now);

  // Silky electronic cluster warm hum + subtle harmonic shimmer (NOT raw exhaust)
  const layers: { hz: number; type: OscillatorType; detune: number; vol: number }[] = [
    { hz: 98.0, type: "sine", detune: -2, vol: 0.36 },     // warm G2 cabin hum
    { hz: 146.83, type: "sine", detune: 2, vol: 0.22 },    // fifth D3 resonance
    { hz: 196.0, type: "triangle", detune: 0, vol: 0.08 }, // subtle G3 satin overtone
    { hz: 293.66, type: "sine", detune: 3, vol: 0.07 },    // airy D4 electronic shimmer
  ];

  const oscs: OscillatorNode[] = [lfo];
  for (const l of layers) {
    const osc = ctx.createOscillator();
    osc.type = l.type;
    osc.frequency.setValueAtTime(l.hz, now);
    osc.detune.setValueAtTime(l.detune, now);
    const g = ctx.createGain();
    g.gain.value = l.vol;
    osc.connect(g);
    g.connect(filter);
    osc.start(now);
    oscs.push(osc);
  }

  filter.connect(tuningGain);

  tuningGain.gain.cancelScheduledValues(now);
  tuningGain.gain.setValueAtTime(Math.max(0.0001, tuningGain.gain.value), now);
  tuningGain.gain.linearRampToValueAtTime(TUNING_MASTER_TARGET, now + 0.85);

  tuningOscs = oscs;
  tuningRunning = true;
}

function stopCabinTuning(): void {
  if (!tuningRunning || !audioCtx || !tuningGain) return;
  const now = audioCtx.currentTime;
  const oldOscs = tuningOscs;

  try {
    tuningGain.gain.cancelScheduledValues(now);
    tuningGain.gain.setValueAtTime(Math.max(0.0001, tuningGain.gain.value), now);
    tuningGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
    window.setTimeout(() => {
      for (const osc of oldOscs) {
        try {
          osc.stop();
        } catch {
          // Already stopped
        }
      }
    }, 400);
  } catch {
    // Ignore teardown errors
  }

  tuningOscs = [];
  tuningRunning = false;
}

export function isSoundEnabled(): boolean {
  return !soundMuted;
}

export function setSoundEnabled(enabled: boolean): boolean {
  soundMuted = !enabled;
  const ctx = ensureContext();
  if (!ctx || !sfxGain || !tuningGain) return enabled;

  const now = ctx.currentTime;
  sfxGain.gain.cancelScheduledValues(now);
  sfxGain.gain.setValueAtTime(soundMuted ? 0.0001 : 0.24, now);

  if (soundMuted) {
    stopCabinTuning();
  } else {
    startCabinTuning();
  }
  return enabled;
}

export function unlockAudio(): void {
  if (soundMuted) return;
  const ctx = ensureContext();
  if (!ctx) return;

  if (ctx.state === "running") {
    startCabinTuning();
  } else {
    void ctx
      .resume()
      .then(() => {
        if (!soundMuted) startCabinTuning();
      })
      .catch(() => {
        // Ignore autoplay rejection silently
      });
  }
}

/**
 * Registers one-time silent unlock on first click/keydown anywhere on page.
 */
export function wireFirstGestureUnlock(): () => void {
  if (typeof window === "undefined" || firstGestureWired) return () => {};
  firstGestureWired = true;

  const handleGesture = () => {
    if (!soundMuted) {
      unlockAudio();
    }
    cleanup();
  };

  const cleanup = () => {
    window.removeEventListener("pointerdown", handleGesture);
    window.removeEventListener("keydown", handleGesture);
    firstGestureWired = false;
  };

  window.addEventListener("pointerdown", handleGesture, { passive: true });
  window.addEventListener("keydown", handleGesture, { passive: true });
  return cleanup;
}

/**
 * Silky ~1.7s luxury acceleration swell synced with 0% -> 100% loader bar.
 * Fails silently if browser blocks unmuted autoplay before first gesture.
 */
export function playLoaderAcceleration(): void {
  if (loaderPlayed || soundMuted) return;
  const ctx = ensureContext();
  if (!ctx || !sfxGain || ctx.state !== "running") return;

  loaderPlayed = true;
  const now = ctx.currentTime;

  // Warm harmonic turbine/rev swell
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(220, now);
  filter.frequency.linearRampToValueAtTime(520, now + 1.05);
  filter.frequency.exponentialRampToValueAtTime(180, now + 1.7);

  const swellGain = ctx.createGain();
  swellGain.gain.setValueAtTime(0.0001, now);
  swellGain.gain.linearRampToValueAtTime(0.45, now + 0.2);
  swellGain.gain.linearRampToValueAtTime(0.36, now + 1.15);
  swellGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.72);

  const oscA = ctx.createOscillator();
  oscA.type = "triangle";
  oscA.frequency.setValueAtTime(58, now);
  oscA.frequency.exponentialRampToValueAtTime(148, now + 1.15);
  oscA.frequency.exponentialRampToValueAtTime(84, now + 1.7);

  const oscB = ctx.createOscillator();
  oscB.type = "sine";
  oscB.frequency.setValueAtTime(116, now);
  oscB.frequency.exponentialRampToValueAtTime(296, now + 1.15);
  oscB.frequency.exponentialRampToValueAtTime(168, now + 1.7);

  const oscBGain = ctx.createGain();
  oscBGain.gain.value = 0.42;

  oscA.connect(filter);
  oscB.connect(oscBGain);
  oscBGain.connect(filter);
  filter.connect(swellGain);
  swellGain.connect(sfxGain);

  // Gentle air sweep
  const airSrc = ctx.createBufferSource();
  airSrc.buffer = getNoiseBuffer(ctx);
  const airFilter = ctx.createBiquadFilter();
  airFilter.type = "bandpass";
  airFilter.frequency.setValueAtTime(500, now);
  airFilter.frequency.linearRampToValueAtTime(1250, now + 1.05);
  airFilter.frequency.exponentialRampToValueAtTime(420, now + 1.68);
  airFilter.Q.value = 1.9;

  const airGain = ctx.createGain();
  airGain.gain.setValueAtTime(0.0001, now);
  airGain.gain.linearRampToValueAtTime(0.14, now + 0.28);
  airGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);

  airSrc.connect(airFilter);
  airFilter.connect(airGain);
  airGain.connect(sfxGain);

  oscA.start(now);
  oscB.start(now);
  airSrc.start(now);
  oscA.stop(now + 1.75);
  oscB.stop(now + 1.75);
  airSrc.stop(now + 1.74);

  // Fade gently into soft cabin tuning ambience right as loader completes
  window.setTimeout(() => {
    if (!soundMuted) startCabinTuning();
  }, 1450);
}

/**
 * Crisp ~40ms weighted luxury cockpit switch detent.
 */
export function playCarClick(): void {
  if (soundMuted) return;
  const ctx = ensureContext();
  if (!ctx || !sfxGain || ctx.state !== "running") return;

  const now = ctx.currentTime;

  const thump = ctx.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(185, now);
  thump.frequency.exponentialRampToValueAtTime(76, now + 0.036);

  const thumpGain = ctx.createGain();
  thumpGain.gain.setValueAtTime(0.0001, now);
  thumpGain.gain.linearRampToValueAtTime(0.28, now + 0.004);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.044);

  thump.connect(thumpGain);
  thumpGain.connect(sfxGain);
  thump.start(now);
  thump.stop(now + 0.048);

  const tap = ctx.createBufferSource();
  tap.buffer = getNoiseBuffer(ctx);
  const tapFilter = ctx.createBiquadFilter();
  tapFilter.type = "bandpass";
  tapFilter.frequency.setValueAtTime(1600, now);
  tapFilter.Q.value = 3.4;

  const tapGain = ctx.createGain();
  tapGain.gain.setValueAtTime(0.0001, now);
  tapGain.gain.linearRampToValueAtTime(0.2, now + 0.003);
  tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

  tap.connect(tapFilter);
  tapFilter.connect(tapGain);
  tapGain.connect(sfxGain);
  tap.start(now);
  tap.stop(now + 0.028);
}

export const playClick = playCarClick;
