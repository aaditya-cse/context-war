"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const BOOT_STORAGE_KEY = "cw_boot_seen";

const BOOT_LINES: Array<{ text: string; tone: string }> = [
  { text: "> INITIALIZING CONTEXT WAR ENGINE...", tone: "text-[#BAE6FD]" },
  {
    text: "> AUTHORITY HIERARCHY: ARMED [CORRECTION > FINAL > RECORD > DRAFT]",
    tone: "text-[#38BDF8]",
  },
  { text: "> MINIMAL PROOF LIMIT: <= 5 DISTINCT IDS", tone: "text-[#CBD5E1]" },
  { text: "> STATUS: READY", tone: "text-[#10B981]" },
];

export function BootSequence() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(BOOT_STORAGE_KEY) === "1") {
        return;
      }
    } catch {
      // Ignore sessionStorage restrictions in private contexts
    }

    setVisible(true);
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(BOOT_STORAGE_KEY, "1");
      } catch {
        // Ignore
      }
      setVisible(false);
    }, 1300);

    return () => window.clearTimeout(timer);
  }, []);

  const handleSkip = () => {
    try {
      window.sessionStorage.setItem(BOOT_STORAGE_KEY, "1");
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="boot-sequence-curtain"
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: "-100%",
            opacity: 0,
            transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07101E]/95 px-6 backdrop-blur-2xl"
          role="dialog"
          aria-label="Context War boot sequence"
        >
          {/* Ambient Cyan Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-80 w-80 rounded-full bg-sky-500/15 blur-3xl"
          />

          <button
            type="button"
            onClick={handleSkip}
            className="cw-tag absolute top-6 right-6 font-mono text-xs"
          >
            Skip &rarr;
          </button>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-xl rounded-2xl border border-sky-300/25 bg-slate-950/85 p-6 shadow-2xl shadow-sky-950/50"
          >
            <div className="mb-4 flex items-center justify-between border-b border-sky-300/15 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#7DD3FC]">
                  CONTEXT_WAR :: BOOT_LOG
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#64748B]">v3.0</span>
            </div>

            <div className="space-y-2 font-mono text-xs sm:text-[13px]">
              {BOOT_LINES.map((line, idx) => (
                <motion.div
                  key={line.text}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.22,
                    delay: idx * 0.22,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`${line.tone} leading-relaxed`}
                >
                  {line.text}
                  {idx === BOOT_LINES.length - 1 && (
                    <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#10B981]" />
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
