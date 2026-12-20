"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useCaseContext } from "@/context/CaseContext";
import { OdinforceCanvas } from "./OdinforceCanvas";

const YOUTUBE_ID = "xgC2iSTqoOU";
const YOUTUBE_EMBED_SRC = `https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_ID}&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&enablejsapi=1`;
const TARGET_VOLUME = 60;

/**
 * GPU-optimized full-bleed fixed background layer behind all `z-10` content:
 * - Unmounts the procedural `OdinforceCanvas` once the YouTube iframe loads
 *   to eliminate double-GPU rendering (keeps it as an instant fallback if blocked/slow).
 * - Uses GPU compositing (`translate3d`, `will-change`, `contain: layout paint`).
 * - Pauses/mutes cleanly on hidden tabs (`document.visibilitychange`).
 * - Smoothly ramps YouTube volume (0 -> 60) via IFrame API `postMessage`.
 */
export function VideoBackground() {
  const { isScanning, surgeCounter, soundEnabled } = useCaseContext();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const rampTimerRef = useRef<number | null>(null);
  const [iframeReady, setIframeReady] = useState(false);

  const sendCommand = useCallback((func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({ event: "command", func, args }),
      "https://www.youtube-nocookie.com"
    );
  }, []);

  const clearRamp = useCallback(() => {
    if (rampTimerRef.current !== null) {
      window.clearInterval(rampTimerRef.current);
      rampTimerRef.current = null;
    }
  }, []);

  const rampVolumeUp = useCallback(() => {
    clearRamp();
    let current = 0;
    sendCommand("setVolume", [0]);
    sendCommand("unMute");
    sendCommand("playVideo");
    rampTimerRef.current = window.setInterval(() => {
      current = Math.min(TARGET_VOLUME, current + 12);
      sendCommand("setVolume", [current]);
      if (current >= TARGET_VOLUME) {
        clearRamp();
      }
    }, 60);
  }, [clearRamp, sendCommand]);

  useEffect(() => {
    if (!iframeReady) return;
    if (soundEnabled) {
      rampVolumeUp();
    } else {
      clearRamp();
      sendCommand("mute");
    }
    return clearRamp;
  }, [iframeReady, soundEnabled, rampVolumeUp, clearRamp, sendCommand]);

  // Pause & mute cleanly when tab is hidden to save CPU/RAM
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        clearRamp();
        sendCommand("pauseVideo");
        sendCommand("mute");
      } else if (iframeReady) {
        sendCommand("playVideo");
        if (soundEnabled) {
          rampVolumeUp();
        }
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      clearRamp();
    };
  }, [iframeReady, soundEnabled, rampVolumeUp, clearRamp, sendCommand]);

  const handleLoad = () => {
    setIframeReady(true);
    sendCommand("mute");
    sendCommand("playVideo");
    if (soundEnabled) {
      rampVolumeUp();
    }
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050810]"
      style={{ contain: "layout paint" }}
    >
      {/* Strictly Fallback Only: Unmounts once YouTube iframe is ready (Zero Double-GPU!) */}
      {!iframeReady && (
        <OdinforceCanvas
          isScanning={isScanning}
          surgeCounter={surgeCounter}
          mode="overlay"
        />
      )}

      {/* Full-Bleed Hardware-Accelerated Looping YouTube Background (16:9 cover math) */}
      <iframe
        ref={iframeRef}
        src={YOUTUBE_EMBED_SRC}
        title="Asgard Odinforce atmospheric background video"
        onLoad={handleLoad}
        allow="autoplay; encrypted-media; picture-in-picture"
        tabIndex={-1}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full border-0 opacity-80"
        style={{
          transform: "translate3d(-50%, -50%, 0)",
          willChange: "transform",
          contain: "layout paint",
        }}
      />

      {/* Lightweight Dark Storm Vignette Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050810]/65 via-[#050810]/45 to-[#050810]/85" />
    </div>
  );
}
