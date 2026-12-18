"use client";

import React from "react";
import { Play, Shuffle } from "lucide-react";

export interface HeroBannerProps {
  isAnalyzing: boolean;
  onRunNexaDemo: () => void;
  onRunRandomTrap: () => void;
}

export function HeroBanner({
  isAnalyzing,
  onRunNexaDemo,
  onRunRandomTrap,
}: HeroBannerProps) {
  return (
    <section className="clay-card relative overflow-hidden p-6 sm:p-8 animate-fade-slide">
      {/* Subtle Daylight Geometric Grid / Mesh SVG Background */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.42]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="editorial-grid"
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 36 0 L 0 0 0 36"
              fill="none"
              stroke="#D6CFC2"
              strokeWidth="0.7"
            />
          </pattern>
          <radialGradient id="editorial-mesh" cx="85%" cy="20%" r="60%">
            <stop offset="0%" stopColor="#D1FAE5" stopOpacity="0.55" />
            <stop offset="55%" stopColor="#FDE8D7" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#editorial-grid)" />
        <rect width="100%" height="100%" fill="url(#editorial-mesh)" />
      </svg>

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <div
            className="inline-flex items-center gap-2 rounded-full border border-zinc-200/90 bg-[#F6F4EF]/90 px-3 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#52525B] animate-fade-slide"
            style={{ animationDelay: "40ms" }}
          >
            <span className="h-2 w-2 rounded-full bg-[#059669]" />
            <span>CONTEXT WAR // Minimal Proof Engine</span>
          </div>

          <h1
            className="text-2xl font-bold tracking-tight text-[#18181B] sm:text-4xl animate-fade-slide"
            style={{ animationDelay: "90ms" }}
          >
            Cut Through 30 Noisy Records to the Exact Legal Proof.
          </h1>

          <p
            className="text-sm leading-relaxed text-[#52525B] animate-fade-slide"
            style={{ animationDelay: "140ms" }}
          >
            Resolves official corrigenda, supersedes drafts and informal rumors, and
            isolates the strict minimal evidence set (1–5 IDs) in an interactive 3D
            Evidence Vault.
          </p>

          <div
            className="flex flex-wrap items-center gap-3 pt-1 animate-fade-slide"
            style={{ animationDelay: "190ms" }}
          >
            <button
              type="button"
              onClick={onRunNexaDemo}
              disabled={isAnalyzing}
              className="neu-button inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#059669] disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isAnalyzing ? "Analyzing..." : "Run Nexa Demo"}</span>
            </button>

            <button
              type="button"
              onClick={onRunRandomTrap}
              disabled={isAnalyzing}
              className="neu-button inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#18181B] disabled:opacity-60"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#D97706]" />
              <span>Load Random Trap Case</span>
            </button>
          </div>
        </div>

        {/* How Minimal Proof Works Visual Strip */}
        <div
          className="glass-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center lg:max-w-md animate-fade-slide"
          style={{ animationDelay: "220ms" }}
        >
          {/* Step 1: 30 Records */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6F4EF] border border-zinc-200/80">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <rect x="4" y="4" width="12" height="14" rx="2" stroke="#52525B" strokeWidth="1.6" />
                <rect x="8" y="6" width="12" height="14" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.6" />
                <path d="M11 11h6M11 14h4" stroke="#059669" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="font-mono text-xs font-bold text-[#18181B]">30 Records</div>
              <div className="text-[11px] text-[#52525B]">D1..D30 packet</div>
            </div>
          </div>

          {/* Animated Flow Arrow */}
          <svg
            width="28"
            height="14"
            viewBox="0 0 28 14"
            className="hidden shrink-0 sm:block"
            aria-hidden="true"
          >
            <path
              d="M2 7h22"
              stroke="#059669"
              strokeWidth="1.75"
              strokeLinecap="round"
              className="animate-dash-flow"
            />
            <path
              d="M20 3l4 4-4 4"
              fill="none"
              stroke="#059669"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Step 2: Authority Filter */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F6F4EF] border border-zinc-200/80">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 5h16l-6 7v5l-4 2v-7L4 5z"
                  fill="#FFFFFF"
                  stroke="#18181B"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <circle cx="18" cy="17" r="3" fill="#D97706" />
              </svg>
            </div>
            <div>
              <div className="font-mono text-xs font-bold text-[#18181B]">Authority Filter</div>
              <div className="text-[11px] text-[#52525B]">Drops drafts/rumors</div>
            </div>
          </div>

          {/* Animated Flow Arrow */}
          <svg
            width="28"
            height="14"
            viewBox="0 0 28 14"
            className="hidden shrink-0 sm:block"
            aria-hidden="true"
          >
            <path
              d="M2 7h22"
              stroke="#059669"
              strokeWidth="1.75"
              strokeLinecap="round"
              className="animate-dash-flow"
            />
            <path
              d="M20 3l4 4-4 4"
              fill="none"
              stroke="#059669"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Step 3: <=5 Proof IDs */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#059669]/12 border border-[#059669]/30">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 3l7 3v5c0 4.5-3 8.2-7 9.8C8 19.2 5 15.5 5 11V6l7-3z"
                  fill="#FFFFFF"
                  stroke="#059669"
                  strokeWidth="1.7"
                />
                <path
                  d="M9 12l2 2 4-4"
                  stroke="#059669"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <div className="font-mono text-xs font-bold text-[#059669]">&le;5 Proof IDs</div>
              <div className="text-[11px] text-[#52525B]">Minimal set</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
