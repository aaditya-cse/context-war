"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { X } from "lucide-react";
import { CaseProvider, useCaseContext } from "@/context/CaseContext";
import { playCarClick, wireFirstGestureUnlock } from "@/lib/atelierAudio";
import { AtelierBackdrop } from "./AtelierBackdrop";
import { CoachlineLoader } from "./CoachlineLoader";
import { Navbar } from "./Navbar";

function ShellInner({ children }: { children: React.ReactNode }) {
  const { isScanning, toastMessage, dismissToast, replayPrologue } =
    useCaseContext();

  // Unlock audio cleanly on first gesture + delegated cockpit click sound
  useEffect(() => {
    const cleanupUnlock = wireFirstGestureUnlock();
    const onGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("button, a, [role='button']")) {
        playCarClick();
      }
    };
    document.addEventListener("click", onGlobalClick, { passive: true });
    return () => {
      cleanupUnlock();
      document.removeEventListener("click", onGlobalClick);
    };
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden text-[#E5E7EB]">
      <AtelierBackdrop />
      <CoachlineLoader />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />

        {/* Pulsing Status Toast */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key={toastMessage}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="fixed top-20 right-4 z-40 flex max-w-sm items-center gap-3 rounded-sm border border-[#D4AF37]/40 bg-[#0D1017]/95 px-4 py-3 font-mono text-xs text-[#E5E7EB] shadow-2xl backdrop-blur-sm sm:right-6"
              role="status"
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isScanning
                    ? "bg-[#E8C96D] shadow-[0_0_8px_#D4AF37] animate-pulse"
                    : toastMessage.startsWith("Tribunal Error")
                      ? "bg-[#E11D48]"
                      : "bg-[#10B981] shadow-[0_0_8px_#10B981]"
                }`}
              />
              <span className="flex-1 truncate">{toastMessage}</span>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss status notification"
                className="text-[#9CA3AF] hover:text-[#F5F5F7] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        <footer className="relative z-10 mt-10 w-full border-t border-[#D4AF37]/20 bg-[#06070A]/90 text-[#E5E7EB]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="space-y-1">
              <div className="font-crest text-sm font-semibold tracking-[0.22em] text-[#D4AF37]">
                CONTEXT WAR // BESPOKE TRIBUNAL
              </div>
              <p className="font-mono text-xs text-[#9CA3AF]">
                Starlight Atelier Edition · 3-Stage Minimal Proof Engine · Guardrail Locked
              </p>
            </div>

            <nav
              aria-label="Footer links"
              className="flex flex-wrap items-center gap-5 font-mono text-xs font-medium"
            >
              <button
                type="button"
                onClick={replayPrologue}
                className="text-[#D4AF37] underline underline-offset-4 transition hover:text-[#E8C96D] cursor-pointer"
              >
                Replay Coachline
              </button>
              <a
                href="https://github.com/aaditya-cse/context-war"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#9CA3AF] underline underline-offset-4 transition hover:text-[#E8C96D]"
              >
                GitHub Repo
              </a>
              <Link
                href="/analyze"
                className="text-[#9CA3AF] underline underline-offset-4 transition hover:text-[#E8C96D]"
              >
                Verdict Chamber
              </Link>
              <Link
                href="/dossier"
                className="text-[#9CA3AF] underline underline-offset-4 transition hover:text-[#E8C96D]"
              >
                Record Archive
              </Link>
              <Link
                href="/api-docs"
                className="text-[#9CA3AF] underline underline-offset-4 transition hover:text-[#E8C96D]"
              >
                Protocol Spec
              </Link>
            </nav>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <CaseProvider>
        <ShellInner>{children}</ShellInner>
      </CaseProvider>
    </MotionConfig>
  );
}
