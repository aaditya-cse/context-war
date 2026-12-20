"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useCaseContext } from "@/context/CaseContext";
import { OdinforceCanvas } from "./OdinforceCanvas";

const YOUTUBE_ID = "xgC2iSTqoOU";
// Adjust these two constants to fine-tune the looping Odinforce peak segment:
const ODINFORCE_START_SEC = 45; // adjust exact second if needed
const ODINFORCE_END_SEC = 75;   // loops only this 30s peak moment
const SEGMENT_DURATION_MS = Math.max(5, ODINFORCE_END_SEC - ODINFORCE_START_SEC) * 1000;

const YOUTUBE_EMBED_SRC = `https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_ID}&start=${ODINFORCE_START_SEC}&end=${ODINFORCE_END_SEC}&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&enablejsapi=1`;

/**
 * GPU-optimized full-bleed fixed background layer behind all `z-10` content:
 * - Permanently muted (`mute=1` + explicit `mute` postMessage lock).
 * - Loops ONLY `ODINFORCE_START_SEC -> ODINFORCE_END_SEC` via timer + state guard.
 * - Unmounts the procedural `OdinforceCanvas` once the YouTube iframe loads
 *   to eliminate double-GPU rendering (keeps it as an instant fallback).
 * - Pauses cleanly when tab is hidden (`document.visibilitychange`).
 */
export function VideoBackground() {
  const { isScanning, surgeCounter } = useCaseContext();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const loopTimerRef = useRef<number | null>(null);
  const [iframeReady, setIframeReady] = useState(false);

  const sendCommand = useCallback((func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({ event: "command", func, args }),
      "https://www.youtube-nocookie.com"
    );
  }, []);

  const seekToSegmentStart = useCallback(() => {
    sendCommand("mute");
    sendCommand("seekTo", [ODINFORCE_START_SEC, true]);
    sendCommand("playVideo");
  }, [sendCommand]);

  const clearLoopTimer = useCallback(() => {
    if (loopTimerRef.current !== null) {
      window.clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  }, []);

  const startLoopGuard = useCallback(() => {
    clearLoopTimer();
    loopTimerRef.current = window.setInterval(() => {
      if (!document.hidden) {
        seekToSegmentStart();
      }
    }, SEGMENT_DURATION_MS);
  }, [clearLoopTimer, seekToSegmentStart]);

  // Listen for YouTube player ended event (state === 0) as an extra loop safety net
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== "https://www.youtube-nocookie.com") return;
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data?.event === "onStateChange" && data?.info === 0) {
          seekToSegmentStart();
        }
      } catch {
        // Ignore unrelated postMessage payloads
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [seekToSegmentStart]);

  // Keep loop active while visible, pause cleanly when tab is hidden
  useEffect(() => {
    if (!iframeReady) return;
    startLoopGuard();

    const onVisibility = () => {
      if (document.hidden) {
        clearLoopTimer();
        sendCommand("pauseVideo");
        sendCommand("mute");
      } else {
        seekToSegmentStart();
        startLoopGuard();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearLoopTimer();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [iframeReady, startLoopGuard, clearLoopTimer, sendCommand, seekToSegmentStart]);

  const handleLoad = () => {
    setIframeReady(true);
    // Permanently lock YouTube audio muted and start inside highlight window
    sendCommand("mute");
    sendCommand("seekTo", [ODINFORCE_START_SEC, true]);
    sendCommand("playVideo");
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050810]"
      style={{ contain: "layout paint" }}
    >
      {/* Strictly Fallback Only: Unmounts once YouTube iframe loads (Zero Double-GPU!) */}
      {!iframeReady && (
        <OdinforceCanvas
          isScanning={isScanning}
          surgeCounter={surgeCounter}
          mode="overlay"
        />
      )}

      {/* Full-Bleed Permanently-Muted Highlight Loop (16:9 cover math) */}
      <iframe
        ref={iframeRef}
        src={YOUTUBE_EMBED_SRC}
        title="Asgard Odinforce atmospheric background video (muted loop)"
        onLoad={handleLoad}
        allow="autoplay; encrypted-media; picture-in-picture"
        tabIndex={-1}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 border-0 opacity-80"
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
