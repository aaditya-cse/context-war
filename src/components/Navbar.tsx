"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ExternalLink, Volume2, VolumeX } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";
import { playAtelierChime } from "@/lib/atelierAudio";

const NAV_ITEMS = [
  { href: "/", label: "Atelier" },
  { href: "/analyze", label: "Verdict Chamber" },
  { href: "/dossier", label: "Record Archive" },
  { href: "/api-docs", label: "Protocol Spec" },
];

export function Navbar() {
  const pathname = usePathname();
  const { isScanning, analysis, soundEnabled, toggleSound } = useCaseContext();

  return (
    <header className="sticky top-0 z-40 border-b border-[#D4AF37]/20 bg-[#06070A]/85 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={() => playAtelierChime(523.25)}
          className="flex items-center gap-3 shrink-0"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#D4AF37]/60 bg-[#0D1017] font-crest text-xs font-semibold tracking-widest text-[#D4AF37] shadow-[0_0_14px_rgba(212,175,55,0.16)]">
            CW
          </span>
          <div className="leading-none">
            <span className="font-crest block text-sm font-semibold tracking-[0.22em] text-[#F5F5F7]">
              CONTEXT WAR
            </span>
            <span className="font-mono text-[9px] tracking-[0.24em] text-[#D4AF37]">
              BESPOKE TRIBUNAL
            </span>
          </div>
        </Link>

        {/* Desktop Sliding Champagne-Gold Pill Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-sm border border-[#D4AF37]/20 bg-[#0D1017]/90 p-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => playAtelierChime(587.33)}
                className={`relative rounded-sm px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  active ? "text-[#06070A]" : "text-[#9CA3AF] hover:text-[#F5F5F7]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-sm bg-gradient-to-r from-[#D4AF37] to-[#E8C96D]"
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
            aria-label={soundEnabled ? "Mute atelier sound" : "Enable atelier sound"}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition cursor-pointer ${
              soundEnabled
                ? "border-[#D4AF37]/65 bg-[#D4AF37]/15 text-[#E8C96D]"
                : "border-[#E5E7EB]/20 bg-[#0D1017] text-[#9CA3AF] hover:border-[#D4AF37]/45 hover:text-[#F5F5F7]"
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
            className={`hidden items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[10px] font-semibold sm:inline-flex ${
              isScanning
                ? "border-[#D4AF37]/55 bg-[#D4AF37]/12 text-[#E8C96D]"
                : analysis
                  ? analysis.decision === "eligible"
                    ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#34D399]"
                    : analysis.decision === "ineligible"
                      ? "border-[#E11D48]/50 bg-[#E11D48]/15 text-[#FB7185]"
                      : "border-[#F59E0B]/55 bg-[#F59E0B]/15 text-[#FDE047]"
                  : "border-[#E5E7EB]/18 bg-[#0D1017] text-[#9CA3AF]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isScanning
                  ? "bg-[#E8C96D] animate-pulse"
                  : analysis
                    ? analysis.decision === "eligible"
                      ? "bg-[#10B981]"
                      : analysis.decision === "ineligible"
                        ? "bg-[#E11D48]"
                        : "bg-[#F59E0B]"
                    : "bg-[#6B7280]"
              }`}
            />
            {isScanning
              ? "EVALUATING"
              : analysis
                ? analysis.decision.toUpperCase()
                : "STANDBY"}
          </span>

          <a
            href="https://github.com/aaditya-cse/context-war"
            target="_blank"
            rel="noopener noreferrer"
            className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-sm border border-[#D4AF37]/30 bg-[#0D1017] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E5E7EB] transition hover:border-[#D4AF37]/70 hover:text-[#E8C96D]"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Mobile Route Bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-[#D4AF37]/15 px-2 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => playAtelierChime(587.33)}
              className={`rounded-sm px-2.5 py-1 font-mono text-[10px] font-semibold uppercase transition ${
                active
                  ? "bg-[#D4AF37] text-[#06070A]"
                  : "text-[#9CA3AF] hover:text-[#F5F5F7]"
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
