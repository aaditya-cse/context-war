"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2 } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";
import { playAtelierChime } from "@/lib/atelierAudio";

/**
 * Hand-Painted Champagne-Gold Coachline Loader (~1.5s, skippable, sessionStorage-gated).
 */
export function CoachlineLoader() {
  const { prologueOpen, closePrologue, enableSoundAndSurge } = useCaseContext();

  useEffect(() => {
    if (!prologueOpen) return;

    const timer = window.setTimeout(() => {
      closePrologue();
    }, 2400);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closePrologue();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [prologueOpen, closePrologue]);

  const handleEnterWithSound = () => {
    enableSoundAndSurge();
    playAtelierChime(523.25);
    closePrologue();
  };

  return (
    <AnimatePresence>
      {prologueOpen && (
        <motion.div
          key="atelier-coachline-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06070A] px-6"
          role="dialog"
          aria-modal="true"
          aria-label="Context War Bespoke Atelier Entry"
        >
          <div className="relative flex w-full max-w-lg flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.38em] text-[#9CA3AF]"
            >
              ATELIER NO. 01
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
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
              className="my-4 w-full max-w-sm"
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
                transition={{ delay: 0.65, duration: 0.3 }}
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
              transition={{ duration: 0.45, delay: 0.5 }}
              className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#D4AF37]"
            >
              BESPOKE VERIFICATION TRIBUNAL
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.7 }}
              className="mt-9 flex flex-wrap items-center justify-center gap-4"
            >
              <button
                type="button"
                onClick={handleEnterWithSound}
                className="gold-shimmer-btn inline-flex items-center gap-2 rounded-sm border border-[#D4AF37]/75 bg-[#D4AF37] px-6 py-2.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#06070A] transition hover:bg-[#E8C96D] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Enter with Sound</span>
              </button>

              <button
                type="button"
                onClick={closePrologue}
                className="rounded-sm border border-[#E5E7EB]/20 bg-transparent px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9CA3AF] transition hover:border-[#D4AF37]/50 hover:text-[#F5F5F7] cursor-pointer"
              >
                Enter Silently
              </button>
            </motion.div>

            <button
              type="button"
              onClick={closePrologue}
              className="mt-6 font-mono text-[10px] uppercase tracking-[0.24em] text-[#6B7280] transition hover:text-[#D4AF37] cursor-pointer"
            >
              Skip
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
