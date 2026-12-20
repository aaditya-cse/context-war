/**
 * Clean Real-MP3 Background Track Player (`public/media/theme-song.mp3`).
 * - ZERO Web Audio API synthesizers, oscillators, chords, pads, or beeps.
 * - Uses a lightweight HTML5 `<audio loop preload="none">` element.
 * - Stays cleanly silent with zero 404 console spam if `theme-song.mp3` is absent.
 * - Smooth fade-in / fade-out (default volume: 0.25).
 */

const TRACK_SRC = "/media/theme-song.mp3";
const TARGET_VOLUME = 0.25;

let audioEl: HTMLAudioElement | null = null;
let trackAvailable: boolean | null = null;
let soundEnabled = false;
let fadeTimer: number | null = null;
const listeners = new Set<(available: boolean) => void>();

function notify(available: boolean): void {
  listeners.forEach((cb) => cb(available));
}

export function subscribeTrackAvailability(
  cb: (available: boolean) => void
): () => void {
  listeners.add(cb);
  if (trackAvailable !== null) {
    cb(trackAvailable);
  }
  return () => {
    listeners.delete(cb);
  };
}

export function isTrackAvailable(): boolean {
  return trackAvailable === true;
}

function clearFade(): void {
  if (fadeTimer !== null) {
    window.clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function fadeTo(target: number, pauseAtEnd = false): void {
  if (!audioEl) return;
  clearFade();
  const el = audioEl;
  const step = target > el.volume ? 0.025 : -0.025;
  fadeTimer = window.setInterval(() => {
    const next = Math.max(0, Math.min(1, el.volume + step));
    el.volume = next;
    const done = step > 0 ? next >= target : next <= target;
    if (done) {
      el.volume = target;
      clearFade();
      if (pauseAtEnd) el.pause();
    }
  }, 45);
}

function ensureAudioElement(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (trackAvailable === false) return null;
  if (!audioEl) {
    const el = new Audio(TRACK_SRC);
    el.loop = true;
    el.preload = "none";
    el.volume = 0;
    el.addEventListener(
      "canplay",
      () => {
        trackAvailable = true;
        notify(true);
      },
      { once: true }
    );
    el.addEventListener(
      "error",
      () => {
        trackAvailable = false;
        soundEnabled = false;
        audioEl = null;
        clearFade();
        notify(false);
      },
      { once: true }
    );
    audioEl = el;
  }
  return audioEl;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): boolean {
  soundEnabled = enabled;
  if (typeof window === "undefined") return soundEnabled;

  if (enabled) {
    const el = ensureAudioElement();
    if (!el) return false;
    void el
      .play()
      .then(() => {
        trackAvailable = true;
        notify(true);
        fadeTo(TARGET_VOLUME, false);
      })
      .catch(() => {
        // File missing or autoplay blocked — stay cleanly silent
        if (el.error) {
          trackAvailable = false;
          notify(false);
        }
        soundEnabled = false;
      });
  } else if (audioEl) {
    fadeTo(0, true);
  }
  return soundEnabled;
}

export function startBackgroundMusic(): void {
  // Real MP3 player stays silently ready until user explicitly toggles play
}

export function unlockAudio(): void {
  // No Web Audio context to resume
}

export function wireFirstGestureUnlock(): () => void {
  return () => {};
}
