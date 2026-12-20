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
    <header className="sticky top-0 z-40 border-b border-[#F59E0B]/20 bg-[#050810]/85 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#F59E0B]/60 bg-gradient-to-br from-[#0F172A] to-[#1E293B] font-crest text-xs font-bold tracking-widest text-[#FDE047] shadow-[0_0_12px_rgba(245,158,11,0.22)]">
            CW
          </span>
          <div className="leading-none">
            <span className="font-crest block text-sm font-bold tracking-[0.18em] text-[#F8FAFC]">
              ASGARD // ODINFORCE
            </span>
            <span className="font-mono text-[10px] tracking-widest text-[#38BDF8]">
              CONTEXT WAR TRIBUNAL
            </span>
          </div>
        </Link>

        {/* Desktop Sliding Odinforce Gold Pill Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-md border border-[#F59E0B]/25 bg-[#0A101D]/90 p-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  active ? "text-[#050810]" : "text-[#CBD5E1] hover:text-[#F8FAFC]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded bg-gradient-to-r from-[#F59E0B] to-[#FDE047] shadow-[0_0_14px_rgba(245,158,11,0.45)]"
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
                ? "border-[#F59E0B]/65 bg-[#F59E0B]/20 text-[#FDE047]"
                : "border-[#38BDF8]/30 bg-[#0A101D] text-[#CBD5E1] hover:border-[#F59E0B]/45 hover:text-[#F8FAFC]"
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
                ? "border-[#38BDF8]/60 bg-[#38BDF8]/15 text-[#38BDF8]"
                : analysis
                  ? analysis.decision === "eligible"
                    ? "border-[#10B981]/55 bg-[#10B981]/18 text-[#34D399]"
                    : analysis.decision === "ineligible"
                      ? "border-[#F43F5E]/55 bg-[#F43F5E]/15 text-[#FB7185]"
                      : "border-[#F59E0B]/60 bg-[#F59E0B]/15 text-[#FDE047]"
                  : "border-[#38BDF8]/25 bg-[#0A101D] text-[#94A3B8]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isScanning
                  ? "bg-[#38BDF8] animate-pulse"
                  : analysis
                    ? analysis.decision === "eligible"
                      ? "bg-[#10B981]"
                      : analysis.decision === "ineligible"
                        ? "bg-[#F43F5E]"
                        : "bg-[#F59E0B]"
                    : "bg-[#64748B]"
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
            className="border-trace inline-flex items-center gap-1.5 rounded border border-[#F59E0B]/35 bg-[#0A101D] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#F8FAFC] transition hover:border-[#FDE047]/70 hover:text-[#FDE047]"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Mobile Route Bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-[#F59E0B]/15 px-2 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition ${
                active
                  ? "bg-gradient-to-r from-[#F59E0B] to-[#FDE047] text-[#050810]"
                  : "text-[#CBD5E1] hover:text-[#F8FAFC]"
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
