"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Filter, Layers, Play, RotateCw, ShieldCheck } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";
import { playUiChime } from "@/lib/odinAudio";

const INCURSION_TICKER_CARDS = [
  {
    id: "D1",
    tag: "FINAL POLICY",
    title: "D1 Final Policy",
    detail: "CGPA >= 7.0 & 0 active backlogs (Dean sealed)",
    tone: "steel-plate-cyan text-[#38BDF8]",
  },
  {
    id: "D2",
    tag: "PRUNED DRAFT",
    title: "D2 Draft Trap",
    detail: "v0.4 DRAFT (7.5 CGPA) — pruned by Tribunal",
    tone: "steel-plate-gold text-[#FDE047]",
  },
  {
    id: "D3",
    tag: "LOCKED PROOF",
    title: "D3 CGPA 7.20",
    detail: "Verified Registrar grade sheet for Asha Verma",
    tone: "steel-plate-emerald text-[#34D399]",
  },
  {
    id: "D5",
    tag: "LOCKED PROOF",
    title: "D5 0 Backlogs",
    detail: "Exam Cell ledger confirms 0 active backlogs",
    tone: "steel-plate-emerald text-[#34D399]",
  },
  {
    id: "CORR",
    tag: "RANK 4 OVERRIDE",
    title: "Correction Flips",
    detail: "Official corrigenda override stale records cleanly",
    tone: "steel-plate-gold text-[#F59E0B]",
  },
  {
    id: "MIN",
    tag: "PROTOCOL CAP",
    title: "<= 5 Proof Limit",
    detail: "Minimal proof maximizes Evidence F1 precision",
    tone: "steel-plate-cyan text-[#38BDF8]",
  },
];

const ENGINE_PLATES = [
  {
    stage: "STAGE 01",
    title: "Authority Hierarchy",
    summary: "Ranks Official Corrections > Final Policies > Official Records > Drafts.",
    backDetail:
      "Extracts structured rules & facts, resolves superseding corrigenda, and prunes unapproved drafts and informal chat/email rumors before verdict evaluation.",
    accent: "text-[#FDE047]",
    plateClass: "steel-plate-gold",
    icon: <Filter className="h-5 w-5 text-[#FDE047]" />,
  },
  {
    stage: "STAGE 02",
    title: "Minimal Proof Solver",
    summary: "Collapses 30 realities to the 1–5 IDs strictly proving the decree.",
    backDetail:
      "For ineligible cases, cites ONLY final policy + single strongest proven disqualifier (never passing criteria). For insufficient_info, cites missing gaps or equal-authority conflicts.",
    accent: "text-[#38BDF8]",
    plateClass: "steel-plate-cyan",
    icon: <Layers className="h-5 w-5 text-[#38BDF8]" />,
  },
  {
    stage: "STAGE 03",
    title: "Deterministic Guardrail",
    summary: "Validates decision enum, deduplicates IDs, and enforces 1 <= N <= 5.",
    backDetail:
      "Post-validates every LLM extraction against real input document IDs so hallucinated IDs, duplicates, or >5 citations never incur a 0-point penalty.",
    accent: "text-[#34D399]",
    plateClass: "steel-plate-emerald",
    icon: <ShieldCheck className="h-5 w-5 text-[#34D399]" />,
  },
];

export default function TribunalGatePage() {
  const router = useRouter();
  const { isScanning, runNexaDemo } = useCaseContext();
  const [flippedIdx, setFlippedIdx] = useState<Record<number, boolean>>({});

  const handleRunDemoAndEnter = () => {
    void runNexaDemo();
    router.push("/analyze");
  };

  const togglePlate = (idx: number) => {
    playUiChime(587.33);
    setFlippedIdx((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-8">
      {/* Cinematic Forge-Steel Hero */}
      <motion.section
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="steel-plate steel-rivets steel-plate-gold border-trace p-7 sm:p-11"
      >
        <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="cw-tag border-[#F59E0B]/50 font-mono text-[11px] text-[#FDE047]">
                ASGARD // ODINFORCE TRIBUNAL
              </span>
              <span className="cw-tag border-[#38BDF8]/40 font-mono text-[11px] text-[#38BDF8]">
                30 REALITIES &rarr; &le;5 PROOFS
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
              Prove. Cite.{" "}
              <span className="font-crest text-[#FDE047]">Decide.</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
              A forge-steel authority engine forged in midnight storm obsidian.
              Collapse 30 noisy realities—draft policies, friend rumors, and official
              corrigenda—into a single verdict backed by 1–5 minimal proofs.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/analyze"
                className="cw-pulse-odin border-trace inline-flex items-center gap-2 rounded border border-[#FDE047]/80 bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#D97706] px-6 py-3 font-mono text-xs font-extrabold uppercase tracking-widest text-[#050810] transition hover:brightness-110"
              >
                <span>Enter Verdict Chamber</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <button
                type="button"
                onClick={handleRunDemoAndEnter}
                disabled={isScanning}
                className="border-trace inline-flex items-center gap-2 rounded border border-[#38BDF8]/50 bg-[#0A101D] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#38BDF8] transition hover:border-[#F59E0B]/70 hover:text-[#FDE047] disabled:opacity-60 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Run Nexa Demo &rarr;</span>
              </button>
            </div>
          </div>

          {/* Engraved Tribunal Telemetry Plate */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="rounded border border-[#F59E0B]/30 bg-[#050810]/90 p-5 lg:w-80 shrink-0"
          >
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#38BDF8]">
              TRIBUNAL SCORING EQUATION
            </div>
            <div className="mt-2 font-mono text-lg font-bold text-[#F8FAFC]">
              40 + 120 * M / (S + E)
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
              40 pts Decision match + 60 pts Evidence F1. Over-citing pruned drafts
              or passing criteria lowers precision.
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-[#F59E0B]/20 pt-3 font-mono text-[11px]">
              <span className="text-[#94A3B8]">12-Case Benchmark</span>
              <span className="font-bold text-[#FDE047]">100.00 / 100</span>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* Infinite Smooth Incursion Ticker */}
      <motion.section
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Incursion ticker"
        className="space-y-3"
      >
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#38BDF8]">
            INCURSION TICKER // HOVER TO PAUSE
          </span>
          <Link
            href="/dossier"
            className="font-mono text-[11px] font-semibold text-[#FDE047] hover:underline"
          >
            Open Iron Archive &rarr;
          </Link>
        </div>

        <div className="marquee-container py-2">
          <div className="marquee-track gap-4">
            {[...INCURSION_TICKER_CARDS, ...INCURSION_TICKER_CARDS].map(
              (card, idx) => (
                <div
                  key={`${card.id}-${idx}`}
                  className={`steel-plate steel-rivets ${card.tone} w-64 shrink-0 p-4`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold">{card.id}</span>
                    <span className="cw-tag py-0.5 px-2 font-mono text-[10px]">
                      {card.tag}
                    </span>
                  </div>
                  <div className="mt-2.5 font-display text-sm font-bold text-[#F8FAFC]">
                    {card.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                    {card.detail}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </motion.section>

      {/* 3 Click-Only Mechanical Steel-Plate Flip Cards */}
      <motion.section
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#FDE047]">
            3-STAGE ODINFORCE ARCHITECTURE // CLICK TO FLIP
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {ENGINE_PLATES.map((plate, idx) => {
            const isFlipped = Boolean(flippedIdx[idx]);
            return (
              <button
                key={plate.stage}
                type="button"
                onClick={() => togglePlate(idx)}
                className={`flip-card h-56 w-full text-left cursor-pointer ${
                  isFlipped ? "flipped" : ""
                }`}
              >
                <div className="flip-inner">
                  {/* Front Face */}
                  <div
                    className={`flip-front steel-plate steel-rivets ${plate.plateClass} border-trace flex flex-col justify-between p-6`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-mono text-xs font-bold ${plate.accent}`}>
                        {plate.stage}
                      </span>
                      {plate.icon}
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                        {plate.title}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
                        {plate.summary}
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#F59E0B]">
                      <RotateCw className="h-3 w-3" />
                      <span>Click to flip plate</span>
                    </div>
                  </div>

                  {/* Back Face */}
                  <div
                    className={`flip-back steel-plate steel-rivets ${plate.plateClass} flex flex-col justify-between p-6`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-mono text-xs font-bold ${plate.accent}`}>
                        {plate.stage} // DECREE
                      </span>
                      {plate.icon}
                    </div>
                    <p className="text-xs leading-relaxed text-[#F8FAFC]">
                      {plate.backDetail}
                    </p>
                    <div className="font-mono text-[10px] text-[#94A3B8]">
                      Click to return
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </motion.section>
    </div>
  );
}
