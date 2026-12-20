/**
 * Soft Relaxing Lo-Fi / Ambient Electric-Piano (Rhodes-style) Audio Engine.
 * - ZERO car sounds, engines, acceleration, drifts, or clicks.
 * - Pure Web Audio API default (`Fmaj7 -> Em7 -> Dm7 -> Cmaj7`, 4s chords)
 *   with delicate bell/piano melody notes and a warm subtle delay/reverb tail.
 * - Optional royalty-free track hook: drop `public/media/bg-music.mp3` to loop
 *   your own soft lyrical track automatically; falls back seamlessly on error.
 * - Smooth 700ms fade-in on start and 500ms fade-out on mute (~0.12 master level).
 */

const MASTER_TARGET = 0.12;
const CHORD_DURATION_MS = 4000;

// Warm Rhodes-style progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
const PROGRESSION: { chord: number[]; melody: number[] }[] = [
  {
    chord: [174.61, 220.0, 261.63, 329.63], // F3 A3 C4 E4
    melody: [523.25, 659.25, 587.33],       // C5 E5 D5
  },
  {
    chord: [164.81, 196.0, 246.94, 293.66], // E3 G3 B3 D4
    melody: [493.88, 587.33, 392.0],        // B4 D5 G4
  },
  {
    chord: [146.83, 174.61, 220.0, 261.63], // D3 F3 A3 C4
    melody: [440.0, 523.25, 349.23],        // A4 C5 F4
  },
  {
    chord: [130.81, 164.81, 196.0, 246.94], // C3 E3 G3 B3
    melody: [392.0, 493.88, 523.25],        // G4 B4 C5
  },
];

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let delaySend: GainNode | null = null;

let soundEnabled = true;
let synthRunning = false;
let chordTimer: number | null = null;
let stepIndex = 0;
let firstGestureWired = false;

// Optional user-supplied MP3 hook
let bgAudioEl: HTMLAudioElement | null = null;
let mp3State: "unknown" | "ready" | "missing" = "unknown";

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

    // Subtle warm delay/reverb feel
    const delay = audioCtx.createDelay(1.0);
    delay.delayTime.value = 0.42;

    const feedback = audioCtx.createGain();
    feedback.gain.value = 0.3;

    const delayFilter = audioCtx.createBiquadFilter();
    delayFilter.type = "lowpass";
    delayFilter.frequency.value = 1100;

    delaySend = audioCtx.createGain();
    delaySend.gain.value = 0.28;

    delaySend.connect(delay);
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(masterGain);
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {
      // Autoplay blocked until first gesture — fail silently
    });
  }
  return audioCtx;
}

function playRhodesNote(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  volume: number,
  isMelody = false
): void {
  if (!masterGain) return;
  const start = ctx.currentTime + startOffsetSec;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(isMelody ? 1500 : 880, start);
  filter.frequency.exponentialRampToValueAtTime(isMelody ? 680 : 380, start + durationSec);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(volume, start + (isMelody ? 0.045 : 0.22));
  env.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  // Warm fundamental sine
  const osc1 = ctx.createOscillator();
  osc1.type = "sine";
  osc1.frequency.setValueAtTime(freq, start);

  // Soft Rhodes-like harmonic overtone
  const osc2 = ctx.createOscillator();
  osc2.type = "triangle";
  osc2.frequency.setValueAtTime(freq * 2, start);
  const osc2Gain = ctx.createGain();
  osc2Gain.gain.value = isMelody ? 0.14 : 0.08;

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);
  filter.connect(env);
  env.connect(masterGain);
  if (delaySend && isMelody) {
    env.connect(delaySend);
  }

  osc1.start(start);
  osc2.start(start);
  osc1.stop(start + durationSec + 0.08);
  osc2.stop(start + durationSec + 0.08);
}

function scheduleChordStep(): void {
  if (!synthRunning || !soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || ctx.state !== "running") return;

  const bar = PROGRESSION[stepIndex % PROGRESSION.length];
  stepIndex += 1;

  // Gentle spread electric-piano chord
  bar.chord.forEach((hz, idx) => {
    playRhodesNote(ctx, hz, idx * 0.09, 4.1, 0.22, false);
  });

  // Calm delicate bell/piano melody notes gliding above the chord
  bar.melody.forEach((hz, idx) => {
    playRhodesNote(ctx, hz, 0.75 + idx * 1.05, 1.9, 0.12, true);
  });
}

function startSynthTune(): void {
  if (synthRunning || !soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx || !masterGain || ctx.state !== "running") return;

  synthRunning = true;
  const now = ctx.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
  masterGain.gain.linearRampToValueAtTime(MASTER_TARGET, now + 0.7);

  scheduleChordStep();
  chordTimer = window.setInterval(scheduleChordStep, CHORD_DURATION_MS);
}

function stopSynthTune(): void {
  if (chordTimer !== null) {
    window.clearInterval(chordTimer);
    chordTimer = null;
  }
  synthRunning = false;

  if (audioCtx && masterGain) {
    const now = audioCtx.currentTime;
    try {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.5);
    } catch {
      // Ignore teardown errors
    }
  }
}

function fadeInMp3(el: HTMLAudioElement): void {
  el.volume = 0;
  let v = 0;
  const iv = window.setInterval(() => {
    if (!soundEnabled || el.paused) {
      window.clearInterval(iv);
      return;
    }
    v = Math.min(0.26, v + 0.035);
    el.volume = v;
    if (v >= 0.26) window.clearInterval(iv);
  }, 85);
}

function fadeOutMp3(el: HTMLAudioElement): void {
  let v = el.volume;
  const iv = window.setInterval(() => {
    v = Math.max(0, v - 0.04);
    el.volume = v;
    if (v <= 0) {
      el.pause();
      window.clearInterval(iv);
    }
  }, 60);
}

/**
 * Starts the soft relaxing tune (prefers optional `public/media/bg-music.mp3`,
 * otherwise seamlessly runs the synthesized Rhodes electric-piano loop).
 */
export function startBackgroundMusic(): void {
  if (typeof window === "undefined" || !soundEnabled) return;

  if (mp3State === "ready" && bgAudioEl) {
    void bgAudioEl.play().then(() => fadeInMp3(bgAudioEl!)).catch(() => {});
    return;
  }

  if (mp3State === "missing") {
    startSynthTune();
    return;
  }

  // First attempt: silently check optional local MP3 hook; fallback cleanly to Web Audio
  const el = new Audio("/media/bg-music.mp3");
  el.loop = true;
  el.preload = "none";
  el.addEventListener(
    "error",
    () => {
      mp3State = "missing";
      bgAudioEl = null;
      if (soundEnabled) startSynthTune();
    },
    { once: true }
  );
  bgAudioEl = el;

  void el
    .play()
    .then(() => {
      mp3State = "ready";
      if (soundEnabled) {
        fadeInMp3(el);
      } else {
        el.pause();
      }
    })
    .catch(() => {
      // Either autoplay blocked or missing — try Web Audio seamlessly
      if (mp3State !== "ready") {
        mp3State = "missing";
        bgAudioEl = null;
        startSynthTune();
      }
    });
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): boolean {
  soundEnabled = enabled;
  if (enabled) {
    const ctx = ensureContext();
    if (ctx && ctx.state === "suspended") {
      void ctx
        .resume()
        .then(() => {
          if (soundEnabled) startBackgroundMusic();
        })
        .catch(() => {});
    } else {
      startBackgroundMusic();
    }
  } else {
    stopSynthTune();
    if (bgAudioEl) fadeOutMp3(bgAudioEl);
  }
  return soundEnabled;
}

export function unlockAudio(): void {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx) return;

  if (ctx.state === "running") {
    startBackgroundMusic();
  } else {
    void ctx
      .resume()
      .then(() => {
        if (soundEnabled) startBackgroundMusic();
      })
      .catch(() => {
        // Ignore autoplay rejection silently
      });
  }
}

/**
 * Registers one-time silent unlock on first click/tap/keydown anywhere on page.
 */
export function wireFirstGestureUnlock(): () => void {
  if (typeof window === "undefined" || firstGestureWired) return () => {};
  firstGestureWired = true;

  const handleGesture = () => {
    if (soundEnabled) {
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
