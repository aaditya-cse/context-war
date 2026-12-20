"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Volume2, VolumeX, Zap } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";

export function OdinforcePrologue() {
  const {
    prologueOpen,
    soundEnabled,
    toggleSound,
    enableSoundAndSurge,
    closePrologue,
  } = useCaseContext();

  const [videoFailed, setVideoFailed] = useState(false);

  // Allow scrolling down to advance straight into the feed
  useEffect(() => {
    if (!prologueOpen) return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 24) {
        closePrologue();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "ArrowDown") {
        closePrologue();
      }
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [prologueOpen, closePrologue]);

  const handleEnterWithSound = () => {
    enableSoundAndSurge();
    window.setTimeout(() => {
      closePrologue();
    }, 320);
  };

  return (
    <AnimatePresence>
      {prologueOpen && (
        <motion.div
          key="asgard-odinforce-prologue"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -36 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#050810]/70"
          role="dialog"
          aria-modal="true"
          aria-label="Asgard Odinforce Prologue"
        >
          {/* Optional Custom Full-Bleed Video Background (falls back silently to live OdinforceCanvas) */}
          {!videoFailed && (
            <video
              src="/media/prologue.mp4"
              autoPlay
              loop
              playsInline
              muted={!soundEnabled}
              onError={() => setVideoFailed(true)}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
            />
          )}

          {/* Dark Radial + Bottom-Edge Vignettes for Razor-Sharp HUD Legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at center, rgba(5,8,16,0.28) 0%, rgba(5,8,16,0.82) 72%, rgba(5,8,16,0.95) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#050810] via-[#050810]/65 to-transparent"
          />

          {/* Top Bar: SOUND toggle (left) + SKIP PROLOGUE (right) */}
          <div className="relative z-10 flex items-center justify-between px-5 py-5 sm:px-8">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? "Mute prologue audio" : "Enable prologue audio"}
              className={`inline-flex items-center gap-2 rounded border px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-widest transition cursor-pointer ${
                soundEnabled
                  ? "border-[#F59E0B]/70 bg-[#F59E0B]/20 text-[#FDE047] shadow-[0_0_16px_rgba(245,158,11,0.3)]"
                  : "border-[#38BDF8]/35 bg-[#0A101D]/75 text-[#CBD5E1] hover:border-[#F59E0B]/50 hover:text-[#F8FAFC]"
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
              onClick={closePrologue}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/65 bg-[#0A101D]/70 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-[#FDE047] transition hover:bg-[#F59E0B]/20 hover:border-[#FDE047] cursor-pointer"
            >
              <span>SKIP PROLOGUE</span>
              <span aria-hidden="true">&darr;</span>
            </button>
          </div>

          {/* Center Minimal HUD */}
          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/40 bg-[#0A101D]/80 px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#38BDF8]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
              <span>ASGARD // ODINFORCE</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="font-crest mt-5 text-4xl font-bold tracking-[0.14em] text-[#F8FAFC] sm:text-6xl"
              style={{
                textShadow:
                  "0 0 28px rgba(245, 158, 11, 0.35), 0 0 56px rgba(56, 189, 248, 0.18)",
              }}
            >
              CONTEXT <span className="text-[#FDE047]">WAR</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24 }}
              className="mt-3 font-mono text-xs uppercase tracking-[0.22em] text-[#CBD5E1] sm:text-sm"
            >
              30 Realities &rarr; &le;5 Proofs
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.32 }}
              className="mt-8 flex flex-col items-center gap-3 sm:flex-row"
            >
              <button
                type="button"
                onClick={handleEnterWithSound}
                className="cw-pulse-odin border-trace inline-flex items-center gap-2 rounded border border-[#FDE047]/80 bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#D97706] px-7 py-3.5 font-mono text-xs font-extrabold uppercase tracking-widest text-[#050810] transition hover:brightness-110 cursor-pointer"
              >
                <Zap className="h-4 w-4 fill-current" />
                <span>ENTER WITH SOUND</span>
              </button>

              <button
                type="button"
                onClick={closePrologue}
                className="rounded border border-[#38BDF8]/35 bg-[#0A101D]/75 px-5 py-3 font-mono text-[11px] font-bold uppercase tracking-wider text-[#CBD5E1] transition hover:border-[#38BDF8] hover:text-[#F8FAFC] cursor-pointer"
              >
                Enter Silently
              </button>
            </motion.div>
          </div>

          {/* Bottom-Center Scroll Cue */}
          <div className="relative z-10 flex justify-center pb-7">
            <button
              type="button"
              onClick={closePrologue}
              className="group inline-flex flex-col items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#94A3B8] transition hover:text-[#FDE047] cursor-pointer"
            >
              <span>SCROLL TO ADVANCE FEED</span>
              <ChevronDown className="h-4 w-4 animate-bounce text-[#F59E0B]" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
