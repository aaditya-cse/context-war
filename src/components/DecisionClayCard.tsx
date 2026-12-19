"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Lock,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { ContextWarTestCase } from "@/data/testCases";
import { scoreResponse } from "@/engine/scorer";
import type { AnalysisResult, Decision } from "@/types/contextWar";
import { AuthorityHierarchyStrip } from "./AuthorityHierarchyStrip";
import { ScoreGaugeSVG } from "./ScoreGaugeSVG";

export interface DecisionClayCardProps {
  analysis: AnalysisResult | null;
  activePreset: ContextWarTestCase | null;
  selectedId: string | null;
  errorMessage: string | null;
  isAnalyzing: boolean;
  onSelectRecord: (id: string) => void;
}

const DECISION_META: Record<
  Decision,
  {
    label: string;
    cardClass: string;
    badgeClass: string;
    icon: React.ReactNode;
  }
> = {
  eligible: {
    label: "ELIGIBLE",
    cardClass: "cw-card-emerald",
    badgeClass: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40",
    icon: <CheckCircle2 className="h-4 w-4 text-[#10B981]" />,
  },
  ineligible: {
    label: "INELIGIBLE",
    cardClass: "cw-card-crimson",
    badgeClass: "bg-[#F43F5E]/15 text-[#FB7185] border-[#F43F5E]/40",
    icon: <XCircle className="h-4 w-4 text-[#F43F5E]" />,
  },
  insufficient_info: {
    label: "INSUFFICIENT INFO",
    cardClass: "cw-card-amber",
    badgeClass: "bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/40",
    icon: <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />,
  },
};

export function DecisionClayCard({
  analysis,
  activePreset,
  selectedId,
  errorMessage,
  isAnalyzing,
  onSelectRecord,
}: DecisionClayCardProps) {
  const score =
    analysis && activePreset
      ? scoreResponse(
          { decision: analysis.decision, evidence: analysis.evidence },
          {
            validDocumentIds: activePreset.documents,
            expectedDecision: activePreset.expectedDecision,
            expectedEvidence: activePreset.expectedEvidence,
            acceptedEvidenceSets: activePreset.acceptedEvidenceSets,
          }
        )
      : null;

  const trapsNeutralized = analysis
    ? analysis.classifiedRecords.filter(
        (r) =>
          r.isSuperseded ||
          r.authorityType === "draft_policy" ||
          r.authorityType === "informal_message"
      ).length
    : null;

  const card1Border = analysis
    ? DECISION_META[analysis.decision].cardClass
    : "cw-card-ice";

  return (
    <div className="space-y-4">
      {/* Typewriter / Lock-In Verdict Banner */}
      <AnimatePresence mode="wait">
        {analysis && (
          <motion.div
            key={`verdict-${analysis.decision}-${analysis.evidence.join(",")}`}
            initial={{ opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={`cw-card ${DECISION_META[analysis.decision].cardClass} flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-extrabold tracking-widest ${
                  DECISION_META[analysis.decision].badgeClass
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                VERDICT LOCKED :: {DECISION_META[analysis.decision].label}
              </span>
              <span className="font-mono text-xs text-[#CBD5E1]">
                Strict minimal proof verified ({analysis.evidence.length}/5 IDs)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {analysis.evidence.map((id, idx) => (
                <motion.button
                  key={`banner-proof-${id}`}
                  type="button"
                  onClick={() => onSelectRecord(id)}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.08 + idx * 0.07 }}
                  className={`rounded-full border px-3 py-1 font-mono text-xs font-bold transition cursor-pointer ${
                    selectedId === id
                      ? "border-[#38BDF8] bg-[#38BDF8] text-[#07101E] shadow-[0_0_14px_rgba(56,189,248,0.5)]"
                      : analysis.decision === "eligible"
                        ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.28)] hover:bg-[#10B981]/25"
                        : analysis.decision === "ineligible"
                          ? "border-[#F43F5E]/50 bg-[#F43F5E]/15 text-[#FB7185] shadow-[0_0_12px_rgba(244,63,94,0.28)] hover:bg-[#F43F5E]/25"
                          : "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#FBBF24] shadow-[0_0_12px_rgba(245,158,11,0.28)] hover:bg-[#F59E0B]/25"
                  }`}
                >
                  {id}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Card 1: Decision Badge + Minimal Cited Evidence (1-5 IDs) */}
        <div
          className={`cw-card ${card1Border} flex flex-col justify-between p-6 cw-fade-in-up cw-delay-1`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#94A3B8]">
                Decision &amp; Cited Proof
              </span>
              {analysis ? (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                    DECISION_META[analysis.decision].badgeClass
                  }`}
                >
                  {DECISION_META[analysis.decision].icon}
                  {DECISION_META[analysis.decision].label}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/25 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-[#7DD3FC]">
                  <HelpCircle className="h-3.5 w-3.5" />
                  {isAnalyzing ? "ANALYZING" : "READY"}
                </span>
              )}
            </div>

            {errorMessage ? (
              <div className="mt-4 rounded-xl border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-3 text-xs font-medium text-[#FDA4AF]">
                {errorMessage}
              </div>
            ) : analysis ? (
              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                {analysis.reasoningSummary}
              </p>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                Run a preset or custom packet to isolate the minimal 1–5 proof IDs.
              </p>
            )}
          </div>

          <div className="mt-4 border-t border-sky-300/15 pt-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
              Minimal Cited Evidence ({analysis?.evidence.length ?? 0}/5)
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {(analysis?.evidence ?? []).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectRecord(id)}
                  className={
                    selectedId === id
                      ? "rounded-full bg-[#38BDF8] px-3 py-1 font-mono text-xs font-bold text-[#07101E] cursor-pointer"
                      : "cw-tag font-mono"
                  }
                >
                  {id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Live Hackathon Score Breakdown */}
        <div className="cw-card cw-card-ice flex flex-col justify-between p-6 cw-fade-in-up cw-delay-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
              Hackathon Score Breakdown
            </span>
            <ShieldCheck className="h-4 w-4 text-[#38BDF8]" />
          </div>

          <div className="my-4">
            <ScoreGaugeSVG
              total={score ? score.total : null}
              decisionScore={score ? score.decisionScore : 0}
              evidenceScore={score ? score.evidenceScore : 0}
            />
          </div>

          <div className="border-t border-sky-300/15 pt-3 text-xs text-[#CBD5E1]">
            {score && activePreset ? (
              <span>
                Target:{" "}
                <span className="font-mono font-bold text-[#F8FAFC]">
                  {activePreset.expectedDecision}
                </span>{" "}
                [{score.matchedSet.join(", ")}]
              </span>
            ) : activePreset ? (
              <span>
                Preset target:{" "}
                <span className="font-mono font-bold text-[#F8FAFC]">
                  {activePreset.expectedDecision}
                </span>{" "}
                ({activePreset.expectedEvidence.join(", ")})
              </span>
            ) : (
              <span>Custom JSON packet — live scoring disabled.</span>
            )}
          </div>
        </div>

        {/* Card 3: Traps Neutralized & Authority Summary */}
        <div className="cw-card cw-card-amber flex flex-col justify-between p-6 cw-fade-in-up cw-delay-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-[#FBBF24]">
                Traps Neutralized
              </span>
              <ShieldAlert className="h-4 w-4 text-[#F59E0B]" />
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-mono text-4xl font-bold tracking-tight text-[#F8FAFC]">
                {trapsNeutralized !== null ? trapsNeutralized : "--"}
              </span>
              <span className="text-xs font-semibold text-[#FBBF24]">
                drafts / rumors / overrides
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
              {analysis
                ? `Superseded ${analysis.supersededIds.length} record(s) and filtered ${
                    30 - analysis.evidence.length
                  } non-minimal or noisy records.`
                : "Stage 2 automatically drops draft policies, informal emails, and superseded records."}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-sky-300/15 pt-3">
            {(analysis?.supersededIds ?? []).length > 0 ? (
              analysis!.supersededIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectRecord(id)}
                  className="cw-tag font-mono text-[11px] line-through"
                >
                  {id}
                </button>
              ))
            ) : (
              <span className="font-mono text-[11px] text-[#94A3B8]">
                {analysis ? "0 superseded IDs" : "Awaiting analysis"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Authority Legend Strip */}
      <AuthorityHierarchyStrip analysis={analysis} />
    </div>
  );
}
