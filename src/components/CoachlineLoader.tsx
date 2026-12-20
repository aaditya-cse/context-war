"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCaseContext } from "@/context/CaseContext";
import { startBackgroundMusic } from "@/lib/atelierAudio";

/**
 * Pure auto-dismiss obsidian & champagne-gold Coachline Loader (~1.8s).
 * - NO Enter, Skip, or Sound buttons.
 * - Hand-painted champagne-gold coachline brushstroke + CONTEXT WAR serif title + 0% -> 100% bar.
 * - Auto-fades cleanly at 100% (sessionStorage-gated so internal routes don't replay it).
 */
export function CoachlineLoader() {
  const { prologueOpen, closePrologue } = useCaseContext();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!prologueOpen) {
      setProgress(0);
      return;
    }

    // Attempt gentle music autoplay on load (silently unlocks on first gesture if blocked)
    startBackgroundMusic();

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
        }, 280);
      }
    };

    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
    };
  }, [prologueOpen, closePrologue]);

  return (
    <AnimatePresence>
      {prologueOpen && (
        <motion.div
          key="atelier-coachline-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06070A] px-6"
          role="status"
          aria-live="polite"
          aria-label="Loading Context War"
        >
          <div className="relative flex w-full max-w-md flex-col items-center text-center">
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.08 }}
              className="font-crest text-3xl font-semibold tracking-[0.28em] text-[#F5F5F7] sm:text-5xl"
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
              className="my-4 w-full max-w-sm"
            >
              <motion.path
                d="M10 9 H410"
                stroke="url(#coachline-gold)"
                strokeWidth="1.25"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.25 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.circle
                cx="210"
                cy="9"
                r="2.2"
                fill="#E8C96D"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.72, duration: 0.3 }}
              />
              <defs>
                <linearGradient
                  id="coachline-gold"
                  x1="10"
                  y1="9"
                  x2="410"
                  y2="9"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
                  <stop offset="30%" stopColor="#D4AF37" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#F3E1A6" stopOpacity="1" />
                  <stop offset="70%" stopColor="#D4AF37" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>

            {/* Crisp 0% -> 100% Progress Bar */}
            <div className="mt-4 w-full max-w-xs">
              <div className="h-[2px] w-full overflow-hidden bg-[#1F2430]">
                <div
                  className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F3E1A6] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2.5 font-mono text-[11px] tracking-[0.24em] text-[#D4AF37]">
                {progress}%
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
