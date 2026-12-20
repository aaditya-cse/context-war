"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { X } from "lucide-react";
import { CaseProvider, useCaseContext } from "@/context/CaseContext";
import { OdinforcePrologue } from "./OdinforcePrologue";
import { OdinforceCanvas } from "./OdinforceCanvas";
import { Navbar } from "./Navbar";

function ShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const { isScanning, surgeCounter, toastMessage, dismissToast } =
    useCaseContext();

  const handleBackToPrologue = () => {
    if (isHome) {
      document.getElementById("prologue")?.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push("/#prologue");
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden text-[#F8FAFC]">
      <OdinforceCanvas isScanning={isScanning} surgeCounter={surgeCounter} />
      {isHome && <OdinforcePrologue />}

      <div id={isHome ? "tribunal-gate" : undefined} className="relative z-10 flex min-h-screen flex-col scroll-mt-0">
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
              className="fixed top-20 right-4 z-40 flex max-w-sm items-center gap-3 rounded border border-[#F59E0B]/45 bg-[#0A101D]/92 px-4 py-3 font-mono text-xs text-[#F8FAFC] shadow-2xl backdrop-blur-sm sm:right-6"
              role="status"
            >
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  isScanning
                    ? "bg-[#FDE047] shadow-[0_0_8px_#F59E0B] animate-pulse"
                    : toastMessage.startsWith("Tribunal Error")
                      ? "bg-[#F43F5E]"
                      : "bg-[#10B981] shadow-[0_0_8px_#10B981]"
                }`}
              />
              <span className="flex-1 truncate">{toastMessage}</span>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss status notification"
                className="text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        <footer className="relative z-10 mt-10 w-full border-t border-[#F59E0B]/20 bg-[#050810]/90 text-[#F8FAFC] backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="space-y-1">
              <div className="font-crest text-sm font-bold tracking-[0.18em] text-[#FDE047]">
                ASGARD // ODINFORCE TRIBUNAL
              </div>
              <p className="font-mono text-xs text-[#94A3B8]">
                Context War Minimal Proof Engine · Forge-Steel Authority Hierarchy · Guardrail Locked
              </p>
            </div>

            <nav
              aria-label="Footer links"
              className="flex flex-wrap items-center gap-5 font-mono text-xs font-semibold"
            >
              <button
                type="button"
                onClick={handleBackToPrologue}
                className="text-[#38BDF8] underline underline-offset-4 transition hover:text-[#FDE047] cursor-pointer"
              >
                Back to Prologue
              </button>
              <a
                href="https://github.com/aaditya-cse/context-war"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#CBD5E1] underline underline-offset-4 transition hover:text-[#FDE047]"
              >
                GitHub Repo
              </a>
              <Link
                href="/analyze"
                className="text-[#CBD5E1] underline underline-offset-4 transition hover:text-[#FDE047]"
              >
                Verdict Chamber
              </Link>
              <Link
                href="/dossier"
                className="text-[#CBD5E1] underline underline-offset-4 transition hover:text-[#FDE047]"
              >
                Iron Archive
              </Link>
              <Link
                href="/api-docs"
                className="text-[#CBD5E1] underline underline-offset-4 transition hover:text-[#FDE047]"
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
