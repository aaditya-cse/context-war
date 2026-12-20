"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Zap } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";
import { playVerdictSlam } from "@/lib/odinAudio";

const STATUS_STEPS = [
  "CHARGING BIFROST CONDUITS...",
  "LOADING 30-RECORD ARCHIVE...",
  "TRIBUNAL READY",
];

/**
 * Sleek ~1.8s obsidian-and-gold starting loader with optional sound opt-in.
 * Controlled via `prologueOpen` / `closePrologue` (persisted in `sessionStorage`
 * so switching routes inside the app does not re-trigger it).
 */
export function OdinforceLoader() {
  const { prologueOpen, closePrologue, enableSoundAndSurge } = useCaseContext();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!prologueOpen) {
      setProgress(0);
      return;
    }

    const start = performance.now();
    const duration = 1800;
    let frame = 0;
    let closeTimer: number | null = null;

    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        frame = window.requestAnimationFrame(tick);
      } else {
        closeTimer = window.setTimeout(() => {
          closePrologue();
        }, 420);
      }
    };

    frame = window.requestAnimationFrame(tick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closePrologue();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [prologueOpen, closePrologue]);

  const statusText =
    progress >= 95
      ? STATUS_STEPS[2]
      : progress >= 45
        ? STATUS_STEPS[1]
        : STATUS_STEPS[0];

  const handleEnterWithSound = () => {
    enableSoundAndSurge();
    playVerdictSlam("eligible");
    closePrologue();
  };

  return (
    <AnimatePresence>
      {prologueOpen && (
        <motion.div
          key="asgard-odinforce-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050810]/94 px-6 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Asgard Odinforce Loading Screen"
        >
          {/* Ambient Gold/Cyan Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at center, rgba(245,158,11,0.12) 0%, rgba(56,189,248,0.06) 35%, rgba(5,8,16,0) 70%)",
            }}
          />

          <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="flex h-16 w-16 items-center justify-center rounded-sm border border-[#F59E0B]/70 bg-gradient-to-br from-[#0F172A] to-[#1E293B] font-crest text-xl font-bold tracking-widest text-[#FDE047] shadow-[0_0_28px_rgba(245,158,11,0.35)]"
            >
              CW
            </motion.div>

            <h1 className="font-crest mt-5 text-2xl font-bold tracking-[0.2em] text-[#F8FAFC] sm:text-3xl">
              ASGARD <span className="text-[#FDE047]">//</span> ODINFORCE
            </h1>

            <p className="mt-2 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#38BDF8]">
              {statusText}
            </p>

            {/* Progress Bar */}
            <div className="mt-6 w-full">
              <div className="h-1.5 w-full overflow-hidden rounded-full border border-[#F59E0B]/25 bg-[#0A101D]">
                <div
                  className="h-full bg-gradient-to-r from-[#38BDF8] via-[#F59E0B] to-[#FDE047] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[#94A3B8]">
                <span>CONTEXT WAR ENGINE</span>
                <span className="font-bold text-[#FDE047]">{progress}%</span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleEnterWithSound}
                className="cw-pulse-odin border-trace inline-flex items-center gap-2 rounded border border-[#FDE047]/80 bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#D97706] px-6 py-2.5 font-mono text-xs font-extrabold uppercase tracking-widest text-[#050810] transition hover:brightness-110 cursor-pointer"
              >
                <Zap className="h-3.5 w-3.5 fill-current" />
                <span>ENTER WITH SOUND</span>
              </button>

              <button
                type="button"
                onClick={closePrologue}
                className="rounded border border-[#38BDF8]/35 bg-[#0A101D]/80 px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#CBD5E1] transition hover:border-[#F59E0B]/60 hover:text-[#F8FAFC] cursor-pointer"
              >
                Skip
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
