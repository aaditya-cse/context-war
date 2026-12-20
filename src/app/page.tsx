"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Filter, Layers, Play, RotateCw, ShieldCheck } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";

const MARQUEE_CARDS = [
  {
    id: "D1",
    tag: "Final Policy",
    title: "D1 Final Policy",
    detail: "CGPA >= 7.0 & 0 active backlogs (Dean signed)",
    tone: "border-t-2 border-t-[#38BDF8] text-[#38BDF8]",
  },
  {
    id: "D2",
    tag: "Draft Trap",
    title: "D2 Draft Trap",
    detail: "v0.4 DRAFT (7.5 CGPA) — automatically suppressed",
    tone: "border-t-2 border-t-[#F59E0B] text-[#FBBF24]",
  },
  {
    id: "D3",
    tag: "Official Record",
    title: "D3 CGPA 7.20",
    detail: "Verified Registrar grade sheet for Asha Verma",
    tone: "border-t-2 border-t-[#10B981] text-[#10B981]",
  },
  {
    id: "D5",
    tag: "Official Record",
    title: "D5 0 Backlogs",
    detail: "Exam Cell ledger confirms 0 active backlogs",
    tone: "border-t-2 border-t-[#10B981] text-[#10B981]",
  },
  {
    id: "CORR",
    tag: "Rank 4 Override",
    title: "Correction Flips",
    detail: "Official corrigenda override stale records cleanly",
    tone: "border-t-2 border-t-[#38BDF8] text-[#7DD3FC]",
  },
  {
    id: "MIN",
    tag: "Precision Cap",
    title: "<= 5 Proof Limit",
    detail: "Strict minimal proof maximizes Evidence F1 score",
    tone: "border-t-2 border-t-[#10B981] text-[#10B981]",
  },
];

const FEATURE_CARDS = [
  {
    stage: "STAGE 01",
    title: "Authority Filter",
    summary: "Ranks Official Corrections > Final Policies > Official Records > Drafts.",
    backDetail:
      "Extracts rules & facts in structured JSON, resolves superseding corrigenda, and drops unapproved drafts and informal email/chat rumors before evaluation.",
    accent: "text-[#38BDF8]",
    border: "cw-card-ice",
    icon: <Filter className="h-5 w-5 text-[#38BDF8]" />,
  },
  {
    stage: "STAGE 02",
    title: "Minimal Proof",
    summary: "Selects only the 1–5 IDs strictly required to prove the verdict.",
    backDetail:
      "For ineligible cases, cites ONLY the final policy + single strongest proven disqualifier (never passing criteria). For insufficient_info, cites exact gaps or equal-authority conflicts.",
    accent: "text-[#10B981]",
    border: "cw-card-emerald",
    icon: <Layers className="h-5 w-5 text-[#10B981]" />,
  },
  {
    stage: "STAGE 03",
    title: "Deterministic Guardrail",
    summary: "Validates enum, deduplicates IDs, and enforces 1 <= N <= 5.",
    backDetail:
      "Post-validates every LLM output against the real document ID set so hallucinated IDs, duplicates, or >5 citations never trigger a 0-point penalty.",
    accent: "text-[#FBBF24]",
    border: "cw-card-amber",
    icon: <ShieldCheck className="h-5 w-5 text-[#F59E0B]" />,
  },
];

export default function ShowcaseHomePage() {
  const router = useRouter();
  const { isScanning, runNexaDemo } = useCaseContext();
  const [flippedFeatures, setFlippedFeatures] = useState<Record<number, boolean>>({});

  const handleRunDemoAndNavigate = () => {
    void runNexaDemo();
    router.push("/analyze");
  };

  const toggleFeatureFlip = (idx: number) => {
    setFlippedFeatures((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-8">
      {/* Bold Hacknovate-Style Animated Hero */}
      <section className="arctic-glass relative overflow-hidden p-7 sm:p-11">
        {/* Moving Floating Glow Badges */}
        <div
          aria-hidden="true"
          className="cw-float pointer-events-none absolute -top-16 -right-10 h-64 w-64 rounded-full bg-sky-500/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="cw-float pointer-events-none absolute -bottom-20 left-1/3 h-52 w-52 rounded-full bg-emerald-400/10 blur-2xl"
          style={{ animationDelay: "1.2s" }}
        />

        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="cw-float cw-tag font-mono text-[11px]">
                CONTEXT WAR // PROVE. CITE. DECIDE.
              </span>
              <span className="cw-tag font-mono text-[11px]">
                30 &rarr; &le;5 PROOF IDS
              </span>
              <span className="cw-tag font-mono text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                LIVE ENGINE
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
              Minimal Proof Over{" "}
              <span className="bg-gradient-to-r from-[#38BDF8] via-[#7DD3FC] to-[#10B981] bg-clip-text text-transparent">
                Noisy Context.
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
              Cut through 30 conflicting campus records—draft policies, friend
              rumors, and official corrigenda—to lock a deterministic verdict backed
              by the strict 1–5 minimal proof set.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/analyze"
                className="cw-pulse-glow cw-shimmer-btn inline-flex items-center gap-2 rounded-full bg-[#38BDF8] px-6 py-3 text-xs font-extrabold uppercase tracking-wide text-[#07101E] transition hover:bg-[#7DD3FC]"
              >
                <span>Launch Live Analyzer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <button
                type="button"
                onClick={handleRunDemoAndNavigate}
                disabled={isScanning}
                className="cw-shimmer-btn inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-5 py-3 text-xs font-bold text-[#10B981] transition hover:bg-emerald-500/25 disabled:opacity-60 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Run Nexa Demo &rarr;</span>
              </button>
            </div>
          </div>

          {/* Right Animated Quick Telemetry Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="rounded-2xl border border-sky-300/25 bg-slate-950/70 p-5 backdrop-blur-md lg:w-80 shrink-0"
          >
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#38BDF8]">
              HACKATHON SCORING FORMULA
            </div>
            <div className="mt-2 font-mono text-lg font-bold text-[#F8FAFC]">
              40 + 120 * M / (S + E)
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
              40 pts for exact decision match + 60 pts Evidence F1. Over-citing
              drafts or passing criteria reduces precision.
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-sky-300/15 pt-3 font-mono text-[11px]">
              <span className="text-[#CBD5E1]">12-Case Benchmark</span>
              <span className="font-bold text-[#10B981]">100.00 / 100</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Moving Card Entry Showcase (Infinite Marquee, Pause on Hover) */}
      <section aria-label="Evidence proof showcase" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#7DD3FC]">
            LIVE EVIDENCE CONVEYOR // HOVER TO PAUSE
          </span>
          <Link
            href="/dossier"
            className="font-mono text-[11px] font-semibold text-[#38BDF8] hover:underline"
          >
            Inspect 30-Record Dossier &rarr;
          </Link>
        </div>

        <div className="marquee-container py-2">
          <div className="marquee-track gap-4">
            {[...MARQUEE_CARDS, ...MARQUEE_CARDS].map((card, idx) => (
              <div
                key={`${card.id}-${idx}`}
                className={`cw-card ${card.tone} w-64 shrink-0 p-4`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-extrabold">{card.id}</span>
                  <span className="cw-tag py-0.5 px-2 text-[10px]">{card.tag}</span>
                </div>
                <div className="mt-2.5 font-display text-sm font-bold text-[#F8FAFC]">
                  {card.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                  {card.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3D Flipping Feature Cards (Hover / Click to Flip) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#7DD3FC]">
            3-STAGE REASONING ENGINE // HOVER OR CLICK TO FLIP
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {FEATURE_CARDS.map((feat, idx) => {
            const isFlipped = Boolean(flippedFeatures[idx]);
            return (
              <button
                key={feat.stage}
                type="button"
                onClick={() => toggleFeatureFlip(idx)}
                className={`flip-card flip-hover h-56 w-full text-left cursor-pointer ${
                  isFlipped ? "flipped" : ""
                }`}
              >
                <div className="flip-inner">
                  {/* Front Face */}
                  <div
                    className={`flip-front cw-card ${feat.border} flex flex-col justify-between p-6`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-mono text-xs font-bold ${feat.accent}`}>
                        {feat.stage}
                      </span>
                      {feat.icon}
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                        {feat.title}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
                        {feat.summary}
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#7DD3FC]">
                      <RotateCw className="h-3 w-3" />
                      <span>Hover or click to inspect</span>
                    </div>
                  </div>

                  {/* Back Face */}
                  <div
                    className={`flip-back cw-card ${feat.border} flex flex-col justify-between bg-slate-950/90 p-6`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-mono text-xs font-bold ${feat.accent}`}>
                        {feat.stage} // SPEC
                      </span>
                      {feat.icon}
                    </div>
                    <p className="text-xs leading-relaxed text-[#F8FAFC]">
                      {feat.backDetail}
                    </p>
                    <div className="font-mono text-[10px] text-[#94A3B8]">
                      Click to flip back
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
