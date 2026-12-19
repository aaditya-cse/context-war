"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const INTRO_STORAGE_KEY = "cw_intro_seen";
const WORDS = ["CONTEXT", "WAR", "//", "PROVE.", "CITE.", "DECIDE."];

export function IntroSequence() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore sessionStorage restrictions
    }

    setVisible(true);
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
      } catch {
        // Ignore
      }
      setVisible(false);
    }, 1450);

    return () => window.clearTimeout(timer);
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
          key="arctic-intro-curtain"
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: "-100%",
            opacity: 0,
            transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07101E]/95 px-6 backdrop-blur-2xl"
          role="dialog"
          aria-label="Context War intro sequence"
        >
          {/* Ambient Cyan Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-72 w-72 rounded-full bg-sky-500/20 blur-3xl"
          />

          {/* Skip Button */}
          <button
            type="button"
            onClick={handleSkip}
            className="cw-tag absolute top-6 right-6 font-mono text-xs"
          >
            Skip Intro &rarr;
          </button>

          {/* Step 1: Animated SVG Line-Drawing of Evidence Shield & Scales */}
          <motion.svg
            width="92"
            height="92"
            viewBox="0 0 92 92"
            fill="none"
            className="relative z-10"
            aria-hidden="true"
          >
            <motion.path
              d="M46 10L74 22V44C74 62 62 76 46 82C30 76 18 62 18 44V22L46 10Z"
              stroke="#38BDF8"
              strokeWidth="2.4"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: "easeInOut" }}
            />
            <motion.path
              d="M46 26V62M32 36L60 32"
              stroke="#BAE6FD"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
            />
            <motion.path
              d="M36 52L43 59L57 44"
              stroke="#10B981"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.45, ease: "easeOut" }}
            />
          </motion.svg>

          {/* Step 2: Kinetic Word-by-Word Reveal */}
          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-mono text-sm font-extrabold tracking-widest sm:text-lg">
            {WORDS.map((word, idx) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.28,
                  delay: 0.35 + idx * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={
                  word === "//"
                    ? "text-[#38BDF8]"
                    : word === "DECIDE."
                      ? "text-[#10B981]"
                      : "text-[#F8FAFC]"
                }
              >
                {word}
              </motion.span>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
