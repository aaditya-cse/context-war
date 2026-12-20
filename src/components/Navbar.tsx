"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";

const NAV_ITEMS = [
  { href: "/", label: "Showcase" },
  { href: "/analyze", label: "Analyze" },
  { href: "/dossier", label: "Dossier" },
  { href: "/api-docs", label: "API Docs" },
];

export function Navbar() {
  const pathname = usePathname();
  const { isScanning, analysis } = useCaseContext();

  return (
    <header className="sticky top-0 z-40 border-b border-sky-300/15 bg-slate-950/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-300/35 bg-sky-500/20 font-mono text-xs font-extrabold tracking-tight text-[#38BDF8] shadow-sm shadow-sky-500/20">
            CW
          </span>
          <span className="font-display text-base font-bold tracking-tight text-[#F8FAFC]">
            Context War
          </span>
        </Link>

        {/* Desktop Sliding Pill Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-sky-300/20 bg-slate-900/70 p-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active ? "text-[#07101E]" : "text-[#CBD5E1] hover:text-[#F8FAFC]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#38BDF8] shadow-[0_0_14px_rgba(56,189,248,0.45)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold sm:inline-flex ${
              isScanning
                ? "border-[#38BDF8]/50 bg-sky-500/15 text-[#38BDF8]"
                : analysis
                  ? "border-[#10B981]/45 bg-emerald-500/15 text-[#10B981]"
                  : "border-sky-300/20 bg-slate-900/60 text-[#94A3B8]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isScanning
                  ? "bg-[#38BDF8] animate-pulse"
                  : analysis
                    ? "bg-[#10B981]"
                    : "bg-[#64748B]"
              }`}
            />
            {isScanning
              ? "SCANNING"
              : analysis
                ? analysis.decision.toUpperCase()
                : "READY"}
          </span>

          <a
            href="https://github.com/aaditya-cse/context-war"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/35 bg-sky-500/15 px-4 py-2 text-xs font-bold text-[#7DD3FC] transition hover:bg-sky-500/25 hover:text-[#F8FAFC]"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Mobile Route Pill Bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-sky-300/10 px-2 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                active
                  ? "bg-[#38BDF8] text-[#07101E]"
                  : "text-[#CBD5E1] hover:text-[#F8FAFC]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
