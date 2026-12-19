"use client";

import React from "react";
import { Code2, FileJson, Play } from "lucide-react";

export interface HeroBannerProps {
  isAnalyzing: boolean;
  onRunNexaDemo: () => void;
  onOpenCustomJson: () => void;
  onViewApiSpec: () => void;
}

export function HeroBanner({
  isAnalyzing,
  onRunNexaDemo,
  onOpenCustomJson,
  onViewApiSpec,
}: HeroBannerProps) {
  return (
    <section
      id="overview"
      className="arctic-glass relative overflow-hidden p-7 sm:p-10 cw-fade-in-up"
    >
      {/* Subtle Arctic Ambient Glow Orbs */}
      <div
        aria-hidden="true"
        className="cw-float pointer-events-none absolute -top-16 -right-12 h-60 w-60 rounded-full bg-sky-500/15 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="cw-float pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-cyan-400/10 blur-2xl"
        style={{ animationDelay: "1.3s" }}
      />

      <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-4">
          {/* Translucent Pill Tags */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="cw-tag font-mono text-[11px]">Minimal Proof</span>
            <span className="cw-tag font-mono text-[11px]">
              30 &rarr; &le;5 Records
            </span>
            <span className="cw-tag font-mono text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              Live Engine
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
            Context War —{" "}
            <span className="bg-gradient-to-r from-[#38BDF8] to-[#BAE6FD] bg-clip-text text-transparent">
              Prove. Cite. Decide.
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
            Resolve official corrigenda, suppress draft traps and informal rumors,
            and isolate the strict minimal evidence set (&le;5 IDs) across 30
            records.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onRunNexaDemo}
              disabled={isAnalyzing}
              className="cw-pulse-glow cw-shimmer-btn inline-flex items-center gap-2 rounded-full bg-[#38BDF8] px-6 py-3 text-xs font-extrabold uppercase tracking-wide text-[#07101E] transition hover:bg-[#7DD3FC] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isAnalyzing ? "Analyzing..." : "Run Nexa Demo"}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCustomJson}
              className="cw-tag px-5 py-2.5 text-xs font-semibold"
            >
              <FileJson className="h-3.5 w-3.5" />
              <span>Paste Custom JSON</span>
            </button>

            <button
              type="button"
              onClick={onViewApiSpec}
              className="cw-tag px-5 py-2.5 text-xs font-semibold"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>View API Spec</span>
            </button>
          </div>
        </div>

        {/* Glowing Scales-of-Justice / Minimal-Evidence SVG Motif */}
        <div className="flex items-center justify-center rounded-2xl border border-sky-300/20 bg-slate-950/50 p-6 backdrop-blur-md lg:w-72 shrink-0">
          <svg
            width="160"
            height="136"
            viewBox="0 0 160 136"
            fill="none"
            aria-label="Glowing scales of justice and minimal proof motif"
          >
            <defs>
              <radialGradient id="arctic-motif-glow" cx="50%" cy="45%" r="50%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#07101E" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="80" cy="64" r="58" fill="url(#arctic-motif-glow)" />
            {/* Central Pillar */}
            <path
              d="M80 20V108M56 108H104"
              stroke="#38BDF8"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Balance Beam */}
            <path
              d="M32 42L128 34"
              stroke="#BAE6FD"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="80" cy="38" r="5" fill="#38BDF8" />
            {/* Left Pan: 30 Records */}
            <path
              d="M32 42L18 72H46L32 42Z"
              stroke="#64748B"
              strokeWidth="1.6"
              fill="rgba(15, 23, 42, 0.7)"
            />
            <text
              x="32"
              y="88"
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              30 RECS
            </text>
            {/* Right Pan: <=5 Minimal Proof */}
            <path
              d="M128 34L114 64H142L128 34Z"
              stroke="#10B981"
              strokeWidth="1.8"
              fill="rgba(16, 185, 129, 0.16)"
            />
            <text
              x="128"
              y="82"
              textAnchor="middle"
              fill="#10B981"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              &le;5 PROOF
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
