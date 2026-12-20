"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCaseContext } from "@/context/CaseContext";
import { playLoaderAcceleration, unlockAudio } from "@/lib/atelierAudio";

/**
 * Clean minimal hand-painted champagne-gold Coachline Loader (~1.6s).
 * - NO sound toggle / startup audio prompt clutter.
 * - Attempts luxury V12 ignition/acceleration sweep once on load;
 *   safely triggers on ENTER click if browser blocked autoplay.
 */
export function CoachlineLoader() {
  const { prologueOpen, closePrologue } = useCaseContext();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!prologueOpen) {
      setProgress(0);
      return;
    }

    // Attempt autoplay once (silently ignored if blocked by browser policy)
    playLoaderAcceleration();

    const start = performance.now();
    const duration = 1600;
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
        }, 380);
      }
    };

    frame = window.requestAnimationFrame(tick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") {
        unlockAudio();
        playLoaderAcceleration();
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

  const handleEnter = () => {
    unlockAudio();
    playLoaderAcceleration();
    closePrologue();
  };

  return (
    <AnimatePresence>
      {prologueOpen && (
        <motion.div
          key="atelier-coachline-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06070A] px-6"
          role="dialog"
          aria-modal="true"
          aria-label="Context War Loading Screen"
        >
          <div className="relative flex w-full max-w-md flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.38em] text-[#9CA3AF]"
            >
              ATELIER NO. 01
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="font-crest mt-3 text-3xl font-semibold tracking-[0.26em] text-[#F5F5F7] sm:text-5xl"
            >
              CONTEXT WAR
            </motion.h1>

            {/* Razor-thin Hand-Painted Champagne-Gold Coachline Brushstroke */}
            <svg
              width="100%"
              height="18"
              viewBox="0 0 420 18"
              fill="none"
              aria-hidden="true"
              className="my-3.5 w-full max-w-sm"
            >
              <motion.path
                d="M10 9 H410"
                stroke="url(#coachline-gold)"
                strokeWidth="1.25"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.circle
                cx="210"
                cy="9"
                r="2.2"
                fill="#E8C96D"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.3 }}
              />
              <defs>
                <linearGradient id="coachline-gold" x1="10" y1="9" x2="410" y2="9" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
                  <stop offset="30%" stopColor="#D4AF37" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#F3E1A6" stopOpacity="1" />
                  <stop offset="70%" stopColor="#D4AF37" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.42 }}
              className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#D4AF37]"
            >
              BESPOKE VERIFICATION TRIBUNAL
            </motion.p>

            {/* Minimal Progress Bar */}
            <div className="mt-7 w-full max-w-xs">
              <div className="h-[2px] w-full overflow-hidden bg-[#1F2430]">
                <div
                  className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F3E1A6] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2 font-mono text-[10px] tracking-[0.2em] text-[#9CA3AF]">
                {progress}%
              </div>
            </div>

            <motion.button
              type="button"
              onClick={handleEnter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.55 }}
              className="gold-shimmer-btn mt-7 inline-flex items-center justify-center rounded-sm border border-[#D4AF37]/80 bg-[#D4AF37] px-9 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.24em] text-[#06070A] transition hover:bg-[#E8C96D] cursor-pointer"
            >
              ENTER
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
