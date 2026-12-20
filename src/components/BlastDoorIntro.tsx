"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Zap } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";

const PROLOGUE_STORAGE_KEY = "cw_tribunal_prologue_seen";

export function BlastDoorIntro() {
  const { enableSoundAndSurge, triggerSurge } = useCaseContext();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(PROLOGUE_STORAGE_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore sessionStorage restrictions
    }
    setVisible(true);
  }, []);

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(PROLOGUE_STORAGE_KEY, "1");
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  const handleEnterWithSound = () => {
    enableSoundAndSurge();
    window.setTimeout(dismiss, 240);
  };

  const handleEnterSilently = () => {
    triggerSurge();
    dismiss();
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="odinforce-prologue"
          initial={{ opacity: 1 }}
          exit={{
            y: "-100%",
            opacity: 0,
            transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040706]/55 px-6"
          role="dialog"
          aria-label="Doomsday Tribunal real-time prologue"
        >
          {/* Top-Right Outlined Emerald Skip Button */}
          <button
            type="button"
            onClick={dismiss}
            className="absolute top-6 right-6 rounded border border-[#34D399]/60 bg-[#050606]/70 px-4 py-2 font-mono text-xs font-bold tracking-widest text-[#34D399] transition hover:bg-[#1D761C]/35 cursor-pointer"
          >
            SKIP PROLOGUE &darr;
          </button>

          {/* Center Emblem & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center text-center"
          >
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-[#B48A4E]">
              30 REALITIES DETECTED // COLLAPSING TO &le; 5 PROOFS
            </div>
            <h1 className="font-crest mt-3 text-3xl font-bold tracking-[0.18em] text-[#F3F5F2] sm:text-5xl">
              DOOMSDAY TRIBUNAL
            </h1>
            <p className="mt-2 font-mono text-xs text-[#B4B9B3] sm:text-sm">
              CONTEXT WAR // REAL-TIME ODINFORCE ENGINE
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleEnterWithSound}
                className="cw-pulse-sovereign border-trace inline-flex items-center gap-2 rounded bg-[#1D761C] px-7 py-3.5 font-mono text-xs font-extrabold uppercase tracking-widest text-[#F3F5F2] transition hover:bg-[#238E22] cursor-pointer"
              >
                <span>ENTER WITH SOUND</span>
                <Zap className="h-4 w-4 text-[#FEF08A] fill-current" />
              </button>

              <button
                type="button"
                onClick={handleEnterSilently}
                className="rounded border border-[#585855]/60 bg-[#0B0F0E]/70 px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#B4B9B3] transition hover:border-[#34D399]/50 hover:text-[#F3F5F2] cursor-pointer"
              >
                Enter Silently
              </button>
            </div>
          </motion.div>

          {/* Bottom-Center Pulsing Scroll Cue */}
          <button
            type="button"
            onClick={handleEnterSilently}
            className="absolute bottom-8 flex flex-col items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#34D399] animate-pulse cursor-pointer"
          >
            <span>SCROLL TO ADVANCE FEED</span>
            <ChevronDown className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
