/**
 * Minimal Aesthetic Audio Engine (Pure Web Audio API).
 * Zero external MP3s, zero engine/drift/thunder SFX, zero lag.
 *
 * Contains ONLY two refined sounds:
 * 1) Soft dreamy Fmaj9 ambient pad (~0.09 master gain, 600ms fade-in / 400ms fade-out)
 * 2) Subtle crisp tactile click (`playClick`, ~45ms delicate sine/triangle envelope)
 */

const MASTER_TARGET = 0.09;

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let soundEnabled = false;

let padRunning = false;
let padGain: GainNode | null = null;
let padOscs: OscillatorNode[] = [];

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
  localGain.gain.linearRampToValueAtTime(0.9, now + 0.6);

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(440, now);
  lp.Q.value = 0.85;

  // Slow breathing filter sweep
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(0.11, now);
  lfoGain.gain.setValueAtTime(95, now);
  lfo.connect(lfoGain);
  lfoGain.connect(lp.frequency);
  lfo.start(now);

  // Warm dreamy major-9th chord (F2, C3, E3, G3, A3)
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

function stopAmbientPad(): void {
  if (!padRunning || !audioCtx || !padGain) return;
  const now = audioCtx.currentTime;
  const oldGain = padGain;
  const oldOscs = padOscs;

  try {
    oldGain.gain.cancelScheduledValues(now);
    oldGain.gain.setValueAtTime(Math.max(0.0001, oldGain.gain.value), now);
    oldGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
    window.setTimeout(() => {
      for (const osc of oldOscs) {
        try {
          osc.stop();
        } catch {
          // Already stopped
        }
      }
    }, 450);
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
    masterGain.gain.linearRampToValueAtTime(MASTER_TARGET, now + 0.6);
    startAmbientPad();
  } else {
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
    masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
    stopAmbientPad();
  }
  return soundEnabled;
}

export function unlockAudio(): void {
  setSoundEnabled(true);
}

/**
 * Subtle crisp tactile UI click (~45ms delicate sine/triangle tick).
 * Plays only when Sound is enabled.
 */
export function playClick(): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(980, now);
  osc.frequency.exponentialRampToValueAtTime(620, now + 0.045);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.32, now + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

  osc.connect(g);
  g.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.055);
}
