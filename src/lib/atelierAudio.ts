/**
 * Minimal Tactile UI Click Sound (Pure Web Audio API).
 * - ZERO background audio, ZERO <audio> elements, ZERO external MP3 requests.
 * - Single lazily-initialized AudioContext reused across clicks.
 * - Gentle ~28ms damped sine tap at very low volume (~0.08).
 * - Throttled (< 20ms gap ignored) and fails silently with zero console errors.
 */

let audioCtx: AudioContext | null = null;
let lastClickAt = 0;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      audioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {
      // Fail silently if blocked
    });
  }
  return audioCtx;
}

export function playClick(): void {
  if (typeof window === "undefined") return;
  const nowMs = performance.now();
  if (nowMs - lastClickAt < 20) return;
  lastClickAt = nowMs;

  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1120, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.026);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.034);
  } catch {
    // Fail silently with zero console errors
  }
}

// Harmless no-op compatibility exports
export function isSoundEnabled(): boolean {
  return false;
}
export function setSoundEnabled(): boolean {
  return false;
}
export function unlockAudio(): void {
  // Handled lazily on click
}
