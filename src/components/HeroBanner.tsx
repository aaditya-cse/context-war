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
      className="cw-hero-gradient relative overflow-hidden rounded-3xl p-7 text-white shadow-xl shadow-indigo-950/15 sm:p-10 cw-fade-in-up"
    >
      {/* Floating Translucent Circles */}
      <div
        aria-hidden="true"
        className="cw-float pointer-events-none absolute -top-12 -right-10 h-52 w-52 rounded-full bg-white/12 blur-[1px]"
      />
      <div
        aria-hidden="true"
        className="cw-float pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-amber-300/15"
        style={{ animationDelay: "1.4s" }}
      />
      <div
        aria-hidden="true"
        className="cw-float pointer-events-none absolute top-10 right-1/4 h-20 w-20 rounded-full bg-pink-300/20"
        style={{ animationDelay: "0.7s" }}
      />

      <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-4">
          {/* Translucent Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider text-white backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#fde047]" />
            <span>HACKATHON EDITION · MINIMAL PROOF ENGINE</span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            <span className="text-[#fde047]">Context War</span> Command Desk
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
            Filter 30 noisy campus &amp; policy records down to the exact{" "}
            <span className="font-mono font-bold text-[#fde047]">&le;5</span>{" "}
            authoritative proof IDs—resolving official corrigenda while rejecting
            draft traps and informal rumors.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onRunNexaDemo}
              disabled={isAnalyzing}
              className="cw-pulse-glow inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#fde047] to-[#f97316] px-6 py-3 text-xs font-extrabold uppercase tracking-wide text-[#18181B] shadow-lg transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isAnalyzing ? "Analyzing..." : "Run Nexa Demo"}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCustomJson}
              className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20 cursor-pointer"
            >
              <FileJson className="h-3.5 w-3.5" />
              <span>Paste Custom JSON</span>
            </button>

            <button
              type="button"
              onClick={onViewApiSpec}
              className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/20 cursor-pointer"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>View API Spec</span>
            </button>
          </div>
        </div>

        {/* Compact 30 -> <=5 Visual Summary Card */}
        <div className="rounded-2xl border border-white/25 bg-white/12 p-5 backdrop-blur-md lg:w-72 shrink-0">
          <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#fde047]">
            3-STAGE PIPELINE
          </div>
          <div className="mt-3 space-y-2.5 text-xs text-white/95">
            <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2">
              <span>1. Authority Ranker</span>
              <span className="font-mono font-bold text-[#fde047]">30 RECS</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2">
              <span>2. Minimal Proof</span>
              <span className="font-mono font-bold text-[#fde047]">&le;5 IDS</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2">
              <span>3. Guardrail Gate</span>
              <span className="font-mono font-bold text-[#fde047]">STRICT</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
