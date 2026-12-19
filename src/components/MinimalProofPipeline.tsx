"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Filter, Layers, ShieldAlert, Sparkles } from "lucide-react";
import type { AnalysisResult, Decision, DocumentRecord } from "@/types/contextWar";

export interface MinimalProofPipelineProps {
  documents: DocumentRecord[];
  analysis: AnalysisResult | null;
  selectedId: string | null;
  isAnalyzing: boolean;
  onSelectRecord: (id: string) => void;
}

const DECISION_STYLE: Record<
  Decision,
  { label: string; color: string; bg: string; border: string }
> = {
  eligible: {
    label: "ELIGIBLE",
    color: "#10B981",
    bg: "bg-[#10B981]/15 text-[#10B981]",
    border: "border-[#10B981]/45",
  },
  ineligible: {
    label: "INELIGIBLE",
    color: "#F43F5E",
    bg: "bg-[#F43F5E]/15 text-[#FB7185]",
    border: "border-[#F43F5E]/45",
  },
  insufficient_info: {
    label: "INSUFFICIENT INFO",
    color: "#F59E0B",
    bg: "bg-[#F59E0B]/15 text-[#FBBF24]",
    border: "border-[#F59E0B]/45",
  },
};

export function MinimalProofPipeline({
  documents,
  analysis,
  selectedId,
  isAnalyzing,
  onSelectRecord,
}: MinimalProofPipelineProps) {
  const citedSet = new Set(analysis?.evidence ?? []);
  const suppressedRecords =
    analysis?.classifiedRecords.filter(
      (r) =>
        r.isSuperseded ||
        r.authorityType === "draft_policy" ||
        r.authorityType === "informal_message"
    ) ?? [];

  const verdictStyle = analysis ? DECISION_STYLE[analysis.decision] : null;

  return (
    <div className="space-y-5">
      {/* Top 3-Stage Animated Progress Flow */}
      <div className="relative grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Stage 1: 30 Input Records */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-2xl border border-sky-300/20 bg-slate-950/65 p-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#38BDF8]">
              <Layers className="h-3.5 w-3.5" />
              Stage 1 · Input Packet
            </span>
            <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#BAE6FD]">
              {documents.length} RECS
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {documents.slice(0, 15).map((doc) => {
              const isCited = citedSet.has(doc.id);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onSelectRecord(doc.id)}
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold transition cursor-pointer ${
                    isCited
                      ? "bg-[#38BDF8] text-[#07101E]"
                      : "bg-slate-800/80 text-[#94A3B8] hover:text-[#F8FAFC]"
                  }`}
                >
                  {doc.id}
                </button>
              );
            })}
            {documents.length > 15 && (
              <span className="px-1.5 py-0.5 font-mono text-[10px] text-[#64748B]">
                +{documents.length - 15} more
              </span>
            )}
          </div>
        </motion.div>

        {/* Stage 2: Authority & Supersession Filter */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="relative overflow-hidden rounded-2xl border border-sky-300/20 bg-slate-950/65 p-4"
        >
          {isAnalyzing && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-sky-400/20 to-transparent"
              animate={{ x: ["-100%", "220%"] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
            />
          )}

          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FBBF24]">
              <Filter className="h-3.5 w-3.5" />
              Stage 2 · Authority Filter
            </span>
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#FBBF24]">
              {analysis ? `${suppressedRecords.length} DROPPED` : "FILTER"}
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {analysis ? (
              suppressedRecords.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {suppressedRecords.map((rec, idx) => (
                    <motion.button
                      key={rec.id}
                      type="button"
                      onClick={() => onSelectRecord(rec.id)}
                      initial={{ opacity: 1, scale: 1 }}
                      animate={{ opacity: 0.6, scale: 0.96 }}
                      transition={{ delay: idx * 0.05 }}
                      className="inline-flex items-center gap-1 rounded-md border border-amber-400/30 bg-amber-950/40 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FBBF24] line-through cursor-pointer hover:opacity-100"
                    >
                      <ShieldAlert className="h-2.5 w-2.5" />
                      {rec.id}
                    </motion.button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#94A3B8]">
                  No conflicting drafts/rumors flagged; noise filtered.
                </p>
              )
            ) : (
              <p className="text-xs text-[#94A3B8]">
                {isAnalyzing
                  ? "Scanning authority ranks & supersessions..."
                  : "Drops draft_policy, informal_message & superseded IDs."}
              </p>
            )}
          </div>
        </motion.div>

        {/* Stage 3: 1-5 Minimal Proof IDs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.16 }}
          className="rounded-2xl border border-sky-300/20 bg-slate-950/65 p-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#10B981]">
              <Sparkles className="h-3.5 w-3.5" />
              Stage 3 · Minimal Proof
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#10B981]">
              {analysis ? `${analysis.evidence.length} / 5 IDS` : "<= 5 IDS"}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {analysis ? (
              analysis.evidence.map((id, idx) => (
                <motion.button
                  key={id}
                  type="button"
                  onClick={() => onSelectRecord(id)}
                  initial={{ opacity: 0, scale: 0.8, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 340,
                    damping: 22,
                    delay: idx * 0.08,
                  }}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold transition cursor-pointer ${
                    selectedId === id
                      ? "border-[#38BDF8] bg-[#38BDF8] text-[#07101E]"
                      : "border-emerald-400/40 bg-emerald-500/15 text-[#10B981] hover:bg-emerald-500/25"
                  }`}
                >
                  {id}
                </motion.button>
              ))
            ) : (
              <span className="text-xs text-[#94A3B8]">
                Awaiting strict minimal proof extraction.
              </span>
            )}
          </div>
        </motion.div>
      </div>

      {/* Animated SVG Connector Beams from Winning Proof Cards -> Decision Verdict */}
      <AnimatePresence mode="wait">
        {analysis && verdictStyle ? (
          <motion.div
            key={`${analysis.decision}-${analysis.evidence.join(",")}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="rounded-2xl border border-sky-300/20 bg-slate-950/75 p-5"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              {/* Winning Proof Cards */}
              <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {analysis.evidence.map((id, idx) => {
                  const rec = analysis.classifiedRecords.find((r) => r.id === id);
                  const isSelected = selectedId === id;
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      onClick={() => onSelectRecord(id)}
                      initial={{ opacity: 0, scale: 0.9, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 22,
                        delay: idx * 0.09,
                      }}
                      className={`group rounded-xl border p-3 text-left transition cursor-pointer ${
                        isSelected
                          ? "border-[#38BDF8] bg-sky-500/15"
                          : "border-sky-300/20 bg-slate-900/75 hover:border-sky-300/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#38BDF8]">
                          {id}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#7DD3FC] transition-transform group-hover:translate-x-0.5" />
                      </div>
                      <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                        {rec?.authorityType.replace("_", " ") ?? "ACTIVE PROOF"}
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] text-[#CBD5E1]">
                        {rec?.notes ?? rec?.text ?? "Verified proof record"}
                      </p>
                    </motion.button>
                  );
                })}
              </div>

              {/* Animated SVG Connector Beam */}
              <svg
                width="68"
                height="28"
                viewBox="0 0 68 28"
                className="hidden shrink-0 lg:block"
                aria-hidden="true"
              >
                <motion.path
                  d="M4 14H60"
                  stroke={verdictStyle.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                />
                <motion.path
                  d="M54 8L62 14L54 20"
                  fill="none"
                  stroke={verdictStyle.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                />
              </svg>

              {/* Central Decision Verdict Node */}
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.25, type: "spring", stiffness: 280 }}
                className={`flex shrink-0 flex-col items-center justify-center rounded-2xl border px-6 py-4 text-center ${verdictStyle.border} ${verdictStyle.bg}`}
              >
                <CheckCircle2 className="h-5 w-5" />
                <span className="mt-1 font-mono text-xs font-extrabold tracking-widest">
                  {verdictStyle.label}
                </span>
                <span className="mt-0.5 text-[10px] opacity-80">
                  Guardrail Verified
                </span>
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="pipeline-idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center rounded-2xl border border-dashed border-sky-300/20 bg-slate-950/40 px-4 py-8 text-center text-xs text-[#94A3B8]"
          >
            {isAnalyzing
              ? "Running 3-Stage Authority & Minimal Proof Pipeline..."
              : "Click Run Nexa Demo or Analyze Case to watch the 30 -> <=5 Minimal Proof Pipeline execute."}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
