/**
 * Minimal Luxury Car Audio Engine (Pure Web Audio API).
 * - ZERO continuous background/ambient audio, pads, drones, or loops.
 * - `playLoaderAcceleration()`: sleek ~1.6s V12 ignition + acceleration sweep
 *   (48Hz -> 145Hz + subtle turbine air whoosh) that plays ONLY once on initial load.
 * - `playCarClick()`: crisp ~45ms luxury cockpit toggle/switch detent
 *   (muted metallic tap + soft low thump) on interactive clicks after load.
 */

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let masterGain: GainNode | null = null;
let loaderPlayed = false;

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
    masterGain.gain.value = 0.28;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {
      // Ignore autoplay restriction until user gesture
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

export function isSoundEnabled(): boolean {
  return true;
}

export function setSoundEnabled(): boolean {
  return true;
}

export function unlockAudio(): void {
  ensureContext();
}

/**
 * Plays ONCE on initial loading / entry:
 * Sleek ~1.6s luxury V12 ignition + smooth acceleration sweep (48Hz -> 145Hz)
 * + subtle turbine air whoosh, tapering cleanly to complete silence.
 */
export function playLoaderAcceleration(): void {
  if (loaderPlayed) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain || ctx.state !== "running") return;

  loaderPlayed = true;
  const now = ctx.currentTime;

  // Warm V12 low-end rumble rising 48Hz -> 145Hz
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(190, now);
  filter.frequency.linearRampToValueAtTime(480, now + 0.95);
  filter.frequency.exponentialRampToValueAtTime(140, now + 1.65);

  const engGain = ctx.createGain();
  engGain.gain.setValueAtTime(0.0001, now);
  engGain.gain.linearRampToValueAtTime(0.55, now + 0.14);
  engGain.gain.linearRampToValueAtTime(0.42, now + 0.95);
  engGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.68);

  const oscA = ctx.createOscillator();
  oscA.type = "sawtooth";
  oscA.frequency.setValueAtTime(48, now);
  oscA.frequency.exponentialRampToValueAtTime(145, now + 1.0);
  oscA.frequency.exponentialRampToValueAtTime(62, now + 1.65);

  const oscB = ctx.createOscillator();
  oscB.type = "triangle";
  oscB.frequency.setValueAtTime(72, now);
  oscB.frequency.exponentialRampToValueAtTime(217.5, now + 1.0);
  oscB.frequency.exponentialRampToValueAtTime(93, now + 1.65);

  const oscBGain = ctx.createGain();
  oscBGain.gain.value = 0.48;

  oscA.connect(filter);
  oscB.connect(oscBGain);
  oscBGain.connect(filter);
  filter.connect(engGain);
  engGain.connect(masterGain);

  // Subtle turbine air whoosh
  const wSrc = ctx.createBufferSource();
  wSrc.buffer = getNoiseBuffer(ctx);
  const wFilter = ctx.createBiquadFilter();
  wFilter.type = "bandpass";
  wFilter.frequency.setValueAtTime(520, now);
  wFilter.frequency.linearRampToValueAtTime(1300, now + 0.95);
  wFilter.frequency.exponentialRampToValueAtTime(480, now + 1.62);
  wFilter.Q.value = 1.8;

  const wGain = ctx.createGain();
  wGain.gain.setValueAtTime(0.0001, now);
  wGain.gain.linearRampToValueAtTime(0.18, now + 0.25);
  wGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);

  wSrc.connect(wFilter);
  wFilter.connect(wGain);
  wGain.connect(masterGain);

  oscA.start(now);
  oscB.start(now);
  wSrc.start(now);
  oscA.stop(now + 1.72);
  oscB.stop(now + 1.72);
  wSrc.stop(now + 1.7);
}

/**
 * Crisp ~45ms luxury car cockpit switch detent:
 * Muted metallic tap + soft low weighted thump (zero harsh beeps).
 */
export function playCarClick(): void {
  const ctx = ensureContext();
  if (!ctx || !masterGain || ctx.state !== "running") return;

  const now = ctx.currentTime;

  // Soft low weighted detent thump
  const thump = ctx.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(190, now);
  thump.frequency.exponentialRampToValueAtTime(75, now + 0.038);

  const thumpGain = ctx.createGain();
  thumpGain.gain.setValueAtTime(0.0001, now);
  thumpGain.gain.linearRampToValueAtTime(0.32, now + 0.004);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

  thump.connect(thumpGain);
  thumpGain.connect(masterGain);
  thump.start(now);
  thump.stop(now + 0.052);

  // Subtle muted metallic tap
  const tap = ctx.createBufferSource();
  tap.buffer = getNoiseBuffer(ctx);
  const tapFilter = ctx.createBiquadFilter();
  tapFilter.type = "bandpass";
  tapFilter.frequency.setValueAtTime(1650, now);
  tapFilter.Q.value = 3.5;

  const tapGain = ctx.createGain();
  tapGain.gain.setValueAtTime(0.0001, now);
  tapGain.gain.linearRampToValueAtTime(0.22, now + 0.003);
  tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);

  tap.connect(tapFilter);
  tapFilter.connect(tapGain);
  tapGain.connect(masterGain);
  tap.start(now);
  tap.stop(now + 0.03);
}

// Backwards-compatible alias
export const playClick = playCarClick;
