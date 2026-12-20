"use client";

import React, { useEffect, useRef } from "react";
import { useCaseContext } from "@/context/CaseContext";
import { OdinforceCanvas } from "./OdinforceCanvas";

const YOUTUBE_ID = "xgC2iSTqoOU";
const YOUTUBE_EMBED_SRC = `https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_ID}&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&enablejsapi=1`;

/**
 * Full-bleed fixed background layer sitting behind all `z-10` content.
 * - Renders `OdinforceCanvas` underneath as an instant fallback (zero black screen).
 * - Layers the looping privacy-enhanced YouTube iframe scaled with 16:9 cover math.
 * - Syncs YouTube audio via IFrame API `postMessage` when `soundEnabled` toggles.
 */
export function VideoBackground() {
  const { isScanning, surgeCounter, soundEnabled } = useCaseContext();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const sendCommand = (func: string, args: unknown[] = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({ event: "command", func, args }),
      "https://www.youtube-nocookie.com"
    );
  };

  useEffect(() => {
    if (soundEnabled) {
      sendCommand("unMute");
      sendCommand("setVolume", [65]);
      sendCommand("playVideo");
    } else {
      sendCommand("mute");
    }
  }, [soundEnabled]);

  const handleLoad = () => {
    if (soundEnabled) {
      sendCommand("unMute");
      sendCommand("setVolume", [65]);
    } else {
      sendCommand("mute");
    }
    sendCommand("playVideo");
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050810]"
    >
      {/* Instant Procedural Fallback Underneath */}
      <OdinforceCanvas
        isScanning={isScanning}
        surgeCounter={surgeCounter}
        mode="overlay"
      />

      {/* Full-Bleed Looping YouTube Background (16:9 cover math, zero black bars) */}
      <iframe
        ref={iframeRef}
        src={YOUTUBE_EMBED_SRC}
        title="Asgard Odinforce atmospheric background video"
        onLoad={handleLoad}
        allow="autoplay; encrypted-media; picture-in-picture"
        tabIndex={-1}
        className="pointer-events-none absolute top-1/2 left-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 border-0 opacity-80"
      />

      {/* Dark Storm Vignette Overlay for Crisp Card & Text Readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050810]/65 via-[#050810]/45 to-[#050810]/85" />
    </div>
  );
}
