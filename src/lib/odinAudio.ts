import type { Decision } from "@/types/contextWar";

/**
 * Pure Web Audio API 4-layer MCU-style thunder & Odinforce synthesis engine.
 * Zero external audio assets; stays strictly muted until user unlocks audio.
 */

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let masterGain: GainNode | null = null;
let soundEnabled = false;

let humOsc: OscillatorNode | null = null;
let humGain: GainNode | null = null;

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
    masterGain.gain.value = 0.72;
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
  const length = sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): boolean {
  soundEnabled = enabled;
  if (enabled) {
    ensureContext();
  } else {
    stopScanHum();
  }
  return soundEnabled;
}

export function unlockAudio(): void {
  soundEnabled = true;
  ensureContext();
}

/**
 * 4-Layer Lightning Strike SFX:
 * 1) Transient Crack (bandpass-filtered white noise, 15ms attack)
 * 2) Sub-Bass Weight (28Hz-55Hz deep sine/triangle pitch drop)
 * 3) Ionization Tail (detuned sawtooth/bandpass static crackle)
 * 4) Stereo Thunder Roll (lowpass-filtered rolling noise panned by bolt X)
 */
export function playLightningStrike(
  pan = 0,
  isOdinforceGold = false
): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const clampedPan = Math.max(-1, Math.min(1, pan));
  const panner =
    typeof ctx.createStereoPanner === "function"
      ? ctx.createStereoPanner()
      : null;
  if (panner) {
    panner.pan.value = clampedPan;
    panner.connect(masterGain);
  }
  const dest: AudioNode = panner ?? masterGain;

  const buf = getNoiseBuffer(ctx);

  // Layer 1: Transient Crack (15ms attack)
  const crackSrc = ctx.createBufferSource();
  crackSrc.buffer = buf;
  const crackFilter = ctx.createBiquadFilter();
  crackFilter.type = "bandpass";
  crackFilter.frequency.setValueAtTime(isOdinforceGold ? 2200 : 3200, now);
  crackFilter.Q.value = 1.4;
  const crackGain = ctx.createGain();
  crackGain.gain.setValueAtTime(0.0001, now);
  crackGain.gain.linearRampToValueAtTime(isOdinforceGold ? 0.65 : 0.42, now + 0.015);
  crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  crackSrc.connect(crackFilter);
  crackFilter.connect(crackGain);
  crackGain.connect(dest);
  crackSrc.start(now);
  crackSrc.stop(now + 0.16);

  // Layer 2: Sub-Bass Weight (28Hz - 55Hz deep pitch drop)
  const subOsc = ctx.createOscillator();
  subOsc.type = isOdinforceGold ? "triangle" : "sine";
  subOsc.frequency.setValueAtTime(isOdinforceGold ? 55 : 48, now);
  subOsc.frequency.exponentialRampToValueAtTime(28, now + 0.65);
  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.0001, now);
  subGain.gain.linearRampToValueAtTime(isOdinforceGold ? 0.55 : 0.32, now + 0.03);
  subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
  subOsc.connect(subGain);
  subGain.connect(dest);
  subOsc.start(now);
  subOsc.stop(now + 0.9);

  // Layer 3: Ionization Tail (subtle detuned sawtooth crackle)
  const ionOsc = ctx.createOscillator();
  ionOsc.type = "sawtooth";
  ionOsc.frequency.setValueAtTime(isOdinforceGold ? 180 : 260, now);
  ionOsc.detune.setValueAtTime(22, now);
  const ionFilter = ctx.createBiquadFilter();
  ionFilter.type = "bandpass";
  ionFilter.frequency.setValueAtTime(1400, now);
  ionFilter.Q.value = 3.2;
  const ionGain = ctx.createGain();
  ionGain.gain.setValueAtTime(0.0001, now);
  ionGain.gain.linearRampToValueAtTime(isOdinforceGold ? 0.09 : 0.055, now + 0.02);
  ionGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
  ionOsc.connect(ionFilter);
  ionFilter.connect(ionGain);
  ionGain.connect(dest);
  ionOsc.start(now);
  ionOsc.stop(now + 0.45);

  // Layer 4: Stereo Thunder Roll
  const rollSrc = ctx.createBufferSource();
  rollSrc.buffer = buf;
  const rollFilter = ctx.createBiquadFilter();
  rollFilter.type = "lowpass";
  rollFilter.frequency.setValueAtTime(isOdinforceGold ? 240 : 185, now);
  rollFilter.frequency.exponentialRampToValueAtTime(75, now + 1.4);
  const rollGain = ctx.createGain();
  rollGain.gain.setValueAtTime(0.0001, now);
  rollGain.gain.linearRampToValueAtTime(isOdinforceGold ? 0.42 : 0.25, now + 0.08);
  rollGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
  rollSrc.connect(rollFilter);
  rollFilter.connect(rollGain);
  rollGain.connect(dest);
  rollSrc.start(now);
  rollSrc.stop(now + 1.6);
}

/**
 * Rising soft electromagnetic hum while /analyze is running.
 */
export function startScanHum(): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;
  stopScanHum();

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(64, now);
  osc.frequency.linearRampToValueAtTime(128, now + 2.8);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.08, now + 0.25);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);

  humOsc = osc;
  humGain = gain;
}

export function stopScanHum(): void {
  if (humOsc && humGain && audioCtx) {
    const now = audioCtx.currentTime;
    try {
      humGain.gain.cancelScheduledValues(now);
      humGain.gain.setValueAtTime(Math.max(0.0001, humGain.gain.value), now);
      humGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      humOsc.stop(now + 0.16);
    } catch {
      // Node may already be stopped
    }
  }
  humOsc = null;
  humGain = null;
}

/**
 * Heavy metallic thunder-anvil slam when verdict locks in.
 */
export function playVerdictSlam(decision: Decision): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  stopScanHum();
  const now = ctx.currentTime;

  // Metallic anvil chime harmonic
  const baseFreq =
    decision === "eligible" ? 220 : decision === "ineligible" ? 138 : 174;
  const anvil = ctx.createOscillator();
  anvil.type = "triangle";
  anvil.frequency.setValueAtTime(baseFreq * 1.5, now);
  anvil.frequency.exponentialRampToValueAtTime(baseFreq * 0.5, now + 0.45);

  const anvilGain = ctx.createGain();
  anvilGain.gain.setValueAtTime(0.0001, now);
  anvilGain.gain.linearRampToValueAtTime(0.28, now + 0.01);
  anvilGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

  anvil.connect(anvilGain);
  anvilGain.connect(masterGain);
  anvil.start(now);
  anvil.stop(now + 0.75);

  // Pair with Odinforce gold thunder boom centered
  playLightningStrike(0, true);
}
