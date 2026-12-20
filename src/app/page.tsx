"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Filter, Layers, Play, RotateCw, ShieldCheck } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";
import { playAtelierChime } from "@/lib/atelierAudio";

const INCURSION_TICKER_CARDS = [
  {
    id: "D1",
    tag: "FINAL POLICY",
    title: "D1 Final Policy",
    detail: "CGPA >= 7.0 & 0 active backlogs (Dean sealed)",
    tone: "steel-plate-silver text-[#E5E7EB]",
  },
  {
    id: "D2",
    tag: "PRUNED DRAFT",
    title: "D2 Draft Trap",
    detail: "v0.4 DRAFT (7.5 CGPA) — excluded by Tribunal",
    tone: "steel-plate-gold text-[#E8C96D]",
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
    tone: "steel-plate-gold text-[#D4AF37]",
  },
  {
    id: "MIN",
    tag: "PROTOCOL CAP",
    title: "<= 5 Proof Limit",
    detail: "Minimal proof maximizes Evidence F1 precision",
    tone: "steel-plate-silver text-[#E5E7EB]",
  },
];

const ENGINE_PLATES = [
  {
    stage: "STAGE 01",
    title: "Authority Hierarchy",
    summary: "Ranks Official Corrections > Final Policies > Official Records > Drafts.",
    backDetail:
      "Extracts structured rules & facts, resolves superseding corrigenda, and prunes unapproved drafts and informal chat/email rumors before verdict evaluation.",
    accent: "text-[#D4AF37]",
    plateClass: "steel-plate-gold",
    icon: <Filter className="h-5 w-5 text-[#D4AF37]" />,
  },
  {
    stage: "STAGE 02",
    title: "Minimal Proof Solver",
    summary: "Collapses 30 records to the 1–5 IDs strictly proving the decree.",
    backDetail:
      "For ineligible cases, cites ONLY final policy + single strongest proven disqualifier (never passing criteria). For insufficient_info, cites missing gaps or equal-authority conflicts.",
    accent: "text-[#E5E7EB]",
    plateClass: "steel-plate-silver",
    icon: <Layers className="h-5 w-5 text-[#E5E7EB]" />,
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
    playAtelierChime(587.33);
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
              <span className="cw-tag border-[#D4AF37]/45 font-mono text-[10px] tracking-[0.16em] text-[#D4AF37]">
                CONTEXT WAR // BESPOKE TRIBUNAL
              </span>
              <span className="cw-tag border-[#E5E7EB]/25 font-mono text-[10px] tracking-[0.14em] text-[#E5E7EB]">
                30 RECORDS &rarr; &le;5 PROOFS
              </span>
            </div>

            <h1 className="font-crest text-3xl font-semibold tracking-[0.06em] text-[#F5F5F7] sm:text-5xl">
              Prove. Cite.{" "}
              <span className="text-[#D4AF37]">Decide.</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
              A bespoke verification atelier crafted in satin obsidian and
              champagne gold. Distill 30 records—draft policies, informal rumors,
              and official corrigenda—into a singular verdict backed by 1–5
              minimal proofs.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/analyze"
                className="gold-shimmer-btn inline-flex items-center gap-2 rounded-sm border border-[#D4AF37]/80 bg-[#D4AF37] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#06070A] transition hover:bg-[#E8C96D]"
              >
                <span>Enter Verdict Chamber</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <button
                type="button"
                onClick={handleRunDemoAndEnter}
                disabled={isScanning}
                className="gold-shimmer-btn inline-flex items-center gap-2 rounded-sm border border-[#E5E7EB]/25 bg-[#0D1017] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#E5E7EB] transition hover:border-[#D4AF37]/60 hover:text-[#E8C96D] disabled:opacity-60 cursor-pointer"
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
            className="rounded-sm border border-[#D4AF37]/25 bg-[#06070A]/90 p-5 lg:w-80 shrink-0"
          >
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">
              SCORING SPECIFICATION
            </div>
            <div className="mt-2 font-mono text-lg font-bold text-[#F5F5F7]">
              40 + 120 * M / (S + E)
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#9CA3AF]">
              40 pts Decision match + 60 pts Evidence F1. Over-citing pruned drafts
              or passing criteria reduces precision.
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-[#D4AF37]/20 pt-3 font-mono text-[11px]">
              <span className="text-[#9CA3AF]">12-Case Benchmark</span>
              <span className="font-bold text-[#D4AF37]">100.00 / 100</span>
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
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">
            RECORD GALLERY // HOVER TO PAUSE
          </span>
          <Link
            href="/dossier"
            className="font-mono text-[11px] font-semibold text-[#D4AF37] hover:underline"
          >
            Open Record Archive &rarr;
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
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
            3-STAGE VERIFICATION ARCHITECTURE // CLICK TO FLIP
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
