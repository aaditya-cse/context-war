"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ExternalLink, Volume2, VolumeX } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";

const NAV_ITEMS = [
  { href: "/", label: "Tribunal Gate" },
  { href: "/analyze", label: "Verdict Chamber" },
  { href: "/dossier", label: "Iron Archive" },
  { href: "/api-docs", label: "Protocol Spec" },
];

export function Navbar() {
  const pathname = usePathname();
  const { isScanning, analysis, soundEnabled, toggleSound } = useCaseContext();

  return (
    <header className="sticky top-0 z-40 border-b border-[#585855]/45 bg-[#050606]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#B48A4E]/60 bg-gradient-to-br from-[#1C1F1E] to-[#152416] font-crest text-xs font-bold tracking-widest text-[#34D399] shadow-sm shadow-[#1D761C]/30">
            CW
          </span>
          <div className="leading-none">
            <span className="font-crest block text-sm font-bold tracking-[0.18em] text-[#F3F5F2]">
              DOOMSDAY TRIBUNAL
            </span>
            <span className="font-mono text-[10px] tracking-widest text-[#B48A4E]">
              INCURSION ENGINE
            </span>
          </div>
        </Link>

        {/* Desktop Sliding Emerald Pill Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-md border border-[#585855]/50 bg-[#141716]/90 p-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  active ? "text-[#050606]" : "text-[#B4B9B3] hover:text-[#F3F5F2]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded bg-[#34D399] shadow-[0_0_14px_rgba(52,211,153,0.45)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute storm sound" : "Enable storm sound"}
            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
              soundEnabled
                ? "border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#FEF08A]"
                : "border-[#585855]/60 bg-[#141716] text-[#B4B9B3] hover:text-[#F3F5F2]"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {soundEnabled ? "SOUND: ON" : "SOUND: OFF"}
            </span>
          </button>

          <span
            className={`hidden items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[10px] font-bold sm:inline-flex ${
              isScanning
                ? "border-[#34D399]/60 bg-[#152416] text-[#34D399]"
                : analysis
                  ? analysis.decision === "eligible"
                    ? "border-[#34D399]/50 bg-[#1D761C]/25 text-[#34D399]"
                    : analysis.decision === "ineligible"
                      ? "border-[#F43F5E]/50 bg-[#F43F5E]/15 text-[#FB7185]"
                      : "border-[#B48A4E]/60 bg-[#B48A4E]/15 text-[#FBBF24]"
                  : "border-[#585855]/50 bg-[#141716] text-[#B4B9B3]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isScanning
                  ? "bg-[#34D399] animate-pulse"
                  : analysis
                    ? analysis.decision === "eligible"
                      ? "bg-[#34D399]"
                      : analysis.decision === "ineligible"
                        ? "bg-[#F43F5E]"
                        : "bg-[#F59E0B]"
                    : "bg-[#585855]"
              }`}
            />
            {isScanning
              ? "COLLAPSING"
              : analysis
                ? analysis.decision.toUpperCase()
                : "STANDBY"}
          </span>

          <a
            href="https://github.com/aaditya-cse/context-war"
            target="_blank"
            rel="noopener noreferrer"
            className="border-trace inline-flex items-center gap-1.5 rounded border border-[#585855]/60 bg-[#1C1F1E] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#F3F5F2] transition hover:border-[#34D399]/60 hover:text-[#34D399]"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Mobile Route Bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-[#585855]/30 px-2 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition ${
                active
                  ? "bg-[#34D399] text-[#050606]"
                  : "text-[#B4B9B3] hover:text-[#F3F5F2]"
              }`}
            >
              {item.label.split(" ")[0]}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
