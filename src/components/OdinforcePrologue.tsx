"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown, Volume2, VolumeX } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";
import { OdinforceCanvas } from "./OdinforceCanvas";

/**
 * Permanent full-bleed 100vh unobstructed cinematic Prologue at the top of `/`.
 * Supports an optional `public/media/prologue.mp4` clip and seamlessly falls back
 * to `public/media/odinforce-hero.jpg` with slow Ken Burns zoom + mouse parallax
 * and the live 60fps `OdinforceCanvas` layered cleanly on top (`mix-blend-screen`).
 */
export function OdinforcePrologue() {
  const { isScanning, surgeCounter, soundEnabled, toggleSound } = useCaseContext();
  const [videoFailed, setVideoFailed] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const handleMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -14;
      const ny = (e.clientY / window.innerHeight - 0.5) * -10;
      setParallax({ x: nx, y: ny });
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  const scrollToGate = () => {
    const target = document.getElementById("tribunal-gate");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="prologue"
      aria-label="Asgard Odinforce Prologue"
      className="relative z-20 flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#050810]"
    >
      {/* Layer 1: Optional Custom Video OR Full-Bleed Mythic Hero Image with Ken Burns + Parallax */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.06)`,
          transition: "transform 0.35s ease-out",
        }}
      >
        {!videoFailed ? (
          <video
            src="/media/prologue.mp4"
            autoPlay
            loop
            playsInline
            muted={!soundEnabled}
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <img
            src="/media/odinforce-hero.jpg"
            alt=""
            aria-hidden="true"
            className="prologue-ken-burns h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* Layer 2: Drifting Translucent Storm-Fog Atmosphere */}
      <div
        aria-hidden="true"
        className="prologue-storm-fog pointer-events-none absolute inset-0 z-[5]"
      />

      {/* Layer 3: Live 60fps Lichtenberg Lightning + Odinforce Sparks Overlay */}
      <OdinforceCanvas
        isScanning={isScanning}
        surgeCounter={surgeCounter}
        mode="overlay"
      />

      {/* Layer 4: Atmospheric Edge & Seamless Bottom Obsidian Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[15]"
        style={{
          background:
            "radial-gradient(circle at center, rgba(5,8,16,0.06) 0%, rgba(5,8,16,0.48) 72%, rgba(5,8,16,0.88) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-48 bg-gradient-to-t from-[#050810] via-[#050810]/65 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[15] h-28 bg-gradient-to-b from-[#050810]/60 to-transparent"
      />

      {/* Top HUD Bar: Minimal SOUND Toggle (left) + SKIP PROLOGUE (right) */}
      <div className="relative z-20 flex items-center justify-between px-5 py-5 sm:px-8">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundEnabled ? "Mute storm audio" : "Enable storm audio"}
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest backdrop-blur-sm transition cursor-pointer ${
            soundEnabled
              ? "border-[#F59E0B]/75 bg-[#F59E0B]/20 text-[#FDE047] shadow-[0_0_18px_rgba(245,158,11,0.35)]"
              : "border-[#F8FAFC]/25 bg-[#050810]/55 text-[#E2E8F0] hover:border-[#F59E0B]/60 hover:text-[#FDE047]"
          }`}
        >
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" />
          )}
          <span>{soundEnabled ? "SOUND: ON" : "SOUND: OFF"}</span>
        </button>

        <button
          type="button"
          onClick={scrollToGate}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/75 bg-[#050810]/55 px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[#FDE047] backdrop-blur-sm transition hover:border-[#FDE047] hover:bg-[#F59E0B]/20 cursor-pointer"
        >
          <span>SKIP PROLOGUE</span>
          <span aria-hidden="true">&darr;</span>
        </button>
      </div>

      {/* Bottom-Center Scroll Cue Only — Keeps Full Center Scene Unobstructed */}
      <div className="relative z-20 flex justify-center pb-8">
        <button
          type="button"
          onClick={scrollToGate}
          className="group inline-flex flex-col items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-[#E2E8F0]/90 transition hover:text-[#FDE047] cursor-pointer"
        >
          <span>SCROLL TO ADVANCE FEED</span>
          <ChevronDown className="h-4 w-4 animate-bounce text-[#F59E0B]" />
        </button>
      </div>
    </section>
  );
}
