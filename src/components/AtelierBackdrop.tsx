"use client";

import React, { useEffect, useState } from "react";
import { useCaseContext } from "@/context/CaseContext";

/**
 * Fixed full-viewport GPU-smooth bespoke sedan backdrop (60fps, zero lag).
 * - Idle: `public/media/atelier-hero.jpg` with slow Ken Burns showroom glide,
 *   horizontal champagne-gold light sweep, and subtle Starlight specks.
 * - Task Running / Verdict Complete: smoothly crossfades + zooms into
 *   `public/media/atelier-drift.jpg`, then glides gracefully back to showroom.
 */
export function AtelierBackdrop() {
  const { isScanning, surgeCounter } = useCaseContext();
  const [driftPulse, setDriftPulse] = useState(false);

  // Hold the exhilarating drift visual briefly when a verdict locks in
  useEffect(() => {
    if (surgeCounter === 0) return;
    setDriftPulse(true);
    const timer = window.setTimeout(() => {
      setDriftPulse(false);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [surgeCounter]);

  const showDrift = isScanning || driftPulse;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#06070A]"
      style={{ transform: "translate3d(0, 0, 0)", contain: "layout paint" }}
    >
      {/* Idle Showroom Hero Image */}
      <img
        src="/media/atelier-hero.jpg"
        alt=""
        aria-hidden="true"
        className={`atelier-ken-burns absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-out ${
          showDrift ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Running / Verdict Complete Night-Drift Image */}
      <img
        src="/media/atelier-drift.jpg"
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-out ${
          showDrift ? "opacity-100 scale-105" : "opacity-0 scale-100"
        }`}
        style={{ willChange: "transform, opacity" }}
      />

      {/* Horizontal Champagne-Gold Liquid Light Sweep */}
      <div className="atelier-light-sweep pointer-events-none absolute inset-0" />

      {/* Delicate Overhead Starlight Specks */}
      <div className="atelier-starlight-specks pointer-events-none absolute inset-x-0 top-0 h-1/2" />

      {/* Clean Left-Side & Bottom Obsidian Vignette for Razor-Sharp Text Readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06070A]/85 via-[#06070A]/45 to-[#06070A]/30" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#06070A]/90 via-[#06070A]/40 to-transparent" />
    </div>
  );
}
