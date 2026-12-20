"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const INTRO_STORAGE_KEY = "cw_tribunal_intro_seen";

export function BlastDoorIntro() {
  const [visible, setVisible] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore sessionStorage restrictions
    }

    setVisible(true);
    const openTimer = window.setTimeout(() => setDoorsOpen(true), 240);
    const hideTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
      } catch {
        // Ignore
      }
      setVisible(false);
    }, 1250);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  const handleSkip = () => {
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="blast-door-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#050606]/95"
          role="dialog"
          aria-label="Doomsday Tribunal blast door sequence"
        >
          {/* Left Brushed-Steel Shutter */}
          <motion.div
            initial={{ x: 0 }}
            animate={{ x: doorsOpen ? "-100%" : 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 left-0 w-1/2 border-r-2 border-[#34D399]/50 bg-gradient-to-r from-[#0B0D0C] via-[#141716] to-[#1C1F1E] shadow-2xl"
          />

          {/* Right Brushed-Steel Shutter */}
          <motion.div
            initial={{ x: 0 }}
            animate={{ x: doorsOpen ? "100%" : 0 }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 w-1/2 border-l-2 border-[#34D399]/50 bg-gradient-to-l from-[#0B0D0C] via-[#141716] to-[#1C1F1E] shadow-2xl"
          />

          <button
            type="button"
            onClick={handleSkip}
            className="cw-tag absolute top-6 right-6 z-20 font-mono text-xs"
          >
            Skip &rarr;
          </button>

          {/* Engraved Emerald/Bronze Starburst Scales Emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex flex-col items-center px-6 text-center"
          >
            <svg
              width="96"
              height="96"
              viewBox="0 0 96 96"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="#B48A4E"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <polygon
                points="48,10 56,36 84,48 56,60 48,86 40,60 12,48 40,36"
                fill="rgba(29, 118, 28, 0.25)"
                stroke="#34D399"
                strokeWidth="1.8"
              />
              <path
                d="M48 28V66M34 38L62 34"
                stroke="#F3F5F2"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            <div className="font-crest mt-4 text-sm font-bold tracking-[0.26em] text-[#34D399] sm:text-base">
              DOOMSDAY TRIBUNAL
            </div>
            <div className="mt-1.5 font-mono text-xs font-semibold tracking-widest text-[#B4B9B3]">
              30 REALITIES DETECTED // COLLAPSING TO &le; 5 PROOFS
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
