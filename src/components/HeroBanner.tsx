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
    <section className="clay-card relative overflow-hidden border-2 border-[#18181B]/10 p-6 sm:p-8 animate-fade-slide">
      {/* Swiss Colour-Block Accent Ribbon */}
      <div className="absolute inset-x-0 top-0 flex h-2">
        <div className="flex-1 bg-[#2563EB]" />
        <div className="flex-1 bg-[#10B981]" />
        <div className="flex-1 bg-[#F59E0B]" />
        <div className="flex-1 bg-[#8B5CF6]" />
        <div className="flex-1 bg-[#FF5A5F]" />
      </div>

      {/* Subtle Geometric Poster Grid SVG */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.45]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="swiss-poster-grid"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              stroke="#E5DEC9"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#swiss-poster-grid)" />
      </svg>

      <div className="relative z-10 flex flex-col gap-6 pt-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-white shadow-xs">
              CONTEXT WAR // PLACEMENT OFFICE BRIEF
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-[#FF5A5F] bg-[#FF5A5F]/10 px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-widest text-[#FF5A5F] -rotate-2">
              LIVE HACKATHON BUILD
            </span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl">
            Campus Placement &amp; Minimal Proof Command Desk
          </h1>

          <p className="text-sm leading-relaxed text-[#52525B]">
            Separates approved policies and official corrigenda from draft traps and
            rumors—pinpointing the exact 1–5 proof IDs across 30 noisy records.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onRunNexaDemo}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#2563EB]/25 transition hover:bg-[#1D4ED8] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isAnalyzing ? "Analyzing..." : "Run Nexa Demo"}</span>
            </button>

            <button
              type="button"
              onClick={onRunRandomTrap}
              disabled={isAnalyzing}
              className="neu-button inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#18181B] disabled:opacity-60"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#8B5CF6]" />
              <span>Load Random Trap Case</span>
            </button>
          </div>
        </div>

        {/* Geometric Swiss SVG Illustration: Document Stack -> Magnifying Prism -> 30->5 Funnel */}
        <div className="glass-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center lg:max-w-lg">
          {/* 1. Document Stack */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] border border-[#2563EB]/25">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="3" width="12" height="14" rx="2" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
                <rect x="7" y="6" width="13" height="15" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.6" />
                <path d="M10 11h7M10 14h5" stroke="#2563EB" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="font-mono text-xs font-bold text-[#18181B]">30 Records</div>
              <div className="text-[11px] text-[#52525B]">D1..D30 Stack</div>
            </div>
          </div>

          <svg width="24" height="12" viewBox="0 0 24 12" className="hidden shrink-0 sm:block" aria-hidden="true">
            <path d="M2 6h18" stroke="#2563EB" strokeWidth="1.8" className="animate-dash-flow" />
            <path d="M16 2l4 4-4 4" fill="none" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          {/* 2. Magnifying Prism */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5F3FF] border border-[#8B5CF6]/25">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <polygon points="12,3 21,18 3,18" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="1.6" strokeLinejoin="round" />
                <circle cx="12" cy="13" r="3.2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
                <path d="M14.5 15.5L17 18" stroke="#18181B" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="font-mono text-xs font-bold text-[#18181B]">Authority Prism</div>
              <div className="text-[11px] text-[#52525B]">Drops Traps</div>
            </div>
          </div>

          <svg width="24" height="12" viewBox="0 0 24 12" className="hidden shrink-0 sm:block" aria-hidden="true">
            <path d="M2 6h18" stroke="#10B981" strokeWidth="1.8" className="animate-dash-flow" />
            <path d="M16 2l4 4-4 4" fill="none" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          {/* 3. 30 -> <=5 Funnel */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] border border-[#10B981]/30">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 5h16l-6 7v6l-4 2v-8L4 5z" fill="#D1FAE5" stroke="#10B981" strokeWidth="1.6" strokeLinejoin="round" />
                <circle cx="12" cy="19" r="2" fill="#10B981" />
              </svg>
            </div>
            <div>
              <div className="font-mono text-xs font-bold text-[#10B981]">30 &rarr; &le;5 IDs</div>
              <div className="text-[11px] text-[#52525B]">Minimal Proof</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
