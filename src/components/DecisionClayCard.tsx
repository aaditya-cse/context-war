"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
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
    badgeClass: "bg-[#10B981]/15 text-[#059669] border-[#10B981]/40",
    icon: <CheckCircle2 className="h-4 w-4 text-[#10B981]" />,
  },
  ineligible: {
    label: "INELIGIBLE",
    cardClass: "cw-card-pink",
    badgeClass: "bg-[#EC4899]/15 text-[#BE185D] border-[#EC4899]/40",
    icon: <XCircle className="h-4 w-4 text-[#EC4899]" />,
  },
  insufficient_info: {
    label: "INSUFFICIENT INFO",
    cardClass: "cw-card-amber",
    badgeClass: "bg-[#F59E0B]/15 text-[#D97706] border-[#F59E0B]/40",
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
    : "cw-card-amber";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Card 1: Decision Badge + Minimal Cited Evidence (1-5 IDs) */}
        <div
          className={`cw-card ${card1Border} flex flex-col justify-between p-6 cw-fade-in-up cw-delay-1`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#52525B]">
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
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  <HelpCircle className="h-3.5 w-3.5" />
                  {isAnalyzing ? "ANALYZING" : "READY"}
                </span>
              )}
            </div>

            {errorMessage ? (
              <div className="mt-4 rounded-xl border border-[#EC4899]/35 bg-[#FFF1F2] p-3 text-xs font-medium text-[#BE185D]">
                {errorMessage}
              </div>
            ) : analysis ? (
              <p className="mt-3 text-sm leading-relaxed text-[#18181B]">
                {analysis.reasoningSummary}
              </p>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                Run a preset or custom packet to isolate the minimal 1–5 proof IDs.
              </p>
            )}
          </div>

          <div className="mt-4 border-t border-zinc-100 pt-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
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
                      ? "rounded-full bg-gradient-to-r from-[#6366f1] to-[#ec4899] px-3 py-1 font-mono text-xs font-bold text-white cursor-pointer"
                      : "cw-tag font-mono"
                  }
                >
                  {id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2 (Indigo 5px Top Border): Live Hackathon Score Breakdown */}
        <div className="cw-card cw-card-indigo flex flex-col justify-between p-6 cw-fade-in-up cw-delay-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#6366F1]">
              Hackathon Score Breakdown
            </span>
            <ShieldCheck className="h-4 w-4 text-[#6366F1]" />
          </div>

          <div className="my-4">
            <ScoreGaugeSVG
              total={score ? score.total : null}
              decisionScore={score ? score.decisionScore : 0}
              evidenceScore={score ? score.evidenceScore : 0}
            />
          </div>

          <div className="border-t border-zinc-100 pt-3 text-xs text-[#52525B]">
            {score && activePreset ? (
              <span>
                Target:{" "}
                <span className="font-mono font-bold text-[#18181B]">
                  {activePreset.expectedDecision}
                </span>{" "}
                [{score.matchedSet.join(", ")}]
              </span>
            ) : activePreset ? (
              <span>
                Preset target:{" "}
                <span className="font-mono font-bold text-[#18181B]">
                  {activePreset.expectedDecision}
                </span>{" "}
                ({activePreset.expectedEvidence.join(", ")})
              </span>
            ) : (
              <span>Custom JSON packet — live scoring disabled.</span>
            )}
          </div>
        </div>

        {/* Card 3 (Violet 5px Top Border): Traps Neutralized & Authority Summary */}
        <div className="cw-card cw-card-violet flex flex-col justify-between p-6 cw-fade-in-up cw-delay-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-[#8B5CF6]">
                Traps Neutralized
              </span>
              <ShieldAlert className="h-4 w-4 text-[#8B5CF6]" />
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-mono text-4xl font-bold tracking-tight text-[#18181B]">
                {trapsNeutralized !== null ? trapsNeutralized : "--"}
              </span>
              <span className="text-xs font-semibold text-[#8B5CF6]">
                drafts / rumors / overrides
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
              {analysis
                ? `Superseded ${analysis.supersededIds.length} record(s) and filtered ${
                    30 - analysis.evidence.length
                  } non-minimal or noisy records.`
                : "Stage 2 automatically drops draft policies, informal emails, and superseded records."}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-3">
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
              <span className="font-mono text-[11px] text-[#52525B]">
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
