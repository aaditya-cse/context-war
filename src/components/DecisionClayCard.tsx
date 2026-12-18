"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, HelpCircle, ShieldCheck, XCircle } from "lucide-react";
import type { ContextWarTestCase } from "@/data/testCases";
import { scoreResponse } from "@/engine/scorer";
import type { AnalysisResult, Decision } from "@/types/contextWar";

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
  { label: string; bg: string; text: string; border: string; icon: React.ReactNode }
> = {
  eligible: {
    label: "ELIGIBLE",
    bg: "bg-[#059669]/12",
    text: "text-[#059669]",
    border: "border-[#059669]/30",
    icon: <CheckCircle2 className="h-4 w-4 text-[#059669]" />,
  },
  ineligible: {
    label: "INELIGIBLE",
    bg: "bg-[#DC2626]/12",
    text: "text-[#DC2626]",
    border: "border-[#DC2626]/30",
    icon: <XCircle className="h-4 w-4 text-[#DC2626]" />,
  },
  insufficient_info: {
    label: "INSUFFICIENT INFO",
    bg: "bg-[#D97706]/12",
    text: "text-[#D97706]",
    border: "border-[#D97706]/30",
    icon: <AlertTriangle className="h-4 w-4 text-[#D97706]" />,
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

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Decision & Minimal Proof Card */}
      <div className="clay-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#52525B]">
            Verdict &amp; Minimal Proof
          </span>
          {analysis ? (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                DECISION_META[analysis.decision].bg
              } ${DECISION_META[analysis.decision].text} ${
                DECISION_META[analysis.decision].border
              }`}
            >
              {DECISION_META[analysis.decision].icon}
              {DECISION_META[analysis.decision].label}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-[#F6F4EF] px-3 py-1 text-xs font-semibold text-[#52525B]">
              <HelpCircle className="h-3.5 w-3.5" />
              {isAnalyzing ? "ANALYZING" : "READY"}
            </span>
          )}
        </div>

        {errorMessage ? (
          <div className="mt-4 rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/8 p-3 text-xs text-[#DC2626]">
            {errorMessage}
          </div>
        ) : analysis ? (
          <>
            <p className="mt-3 text-sm leading-relaxed text-[#18181B]">
              {analysis.reasoningSummary}
            </p>
            <div className="mt-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
                Cited Evidence ({analysis.evidence.length}/5)
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {analysis.evidence.map((id) => {
                  const isSelected = selectedId === id;
                  const meta = DECISION_META[analysis.decision];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectRecord(id)}
                      className={`rounded-lg border px-3 py-1 font-mono text-xs font-bold transition cursor-pointer ${
                        isSelected
                          ? "bg-[#18181B] text-[#FFFFFF] border-[#18181B]"
                          : `${meta.bg} ${meta.text} ${meta.border} hover:opacity-85`
                      }`}
                    >
                      {id}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <p className="mt-3 text-sm text-[#52525B]">
            Select a preset case or paste a custom 30-record JSON packet, then click{" "}
            <strong className="font-semibold text-[#18181B]">Analyze Case</strong> to
            run the 3-stage authority engine.
          </p>
        )}
      </div>

      {/* Live Score Breakdown Card */}
      <div className="clay-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#52525B]">
            Hackathon Score Breakdown
          </span>
          <ShieldCheck className="h-4 w-4 text-[#059669]" />
        </div>

        {score ? (
          <div className="mt-3 space-y-3">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-[#18181B]">
                {score.total}
              </span>
              <span className="text-sm font-medium text-[#52525B]">/ 100</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#F6F4EF] p-2.5">
                <div className="text-[#52525B]">Decision</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-[#18181B]">
                  {score.decisionScore} / 40
                </div>
              </div>
              <div className="rounded-xl bg-[#F6F4EF] p-2.5">
                <div className="text-[#52525B]">Evidence F1</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-[#18181B]">
                  {score.evidenceScore} / 60
                </div>
              </div>
            </div>

            <div className="text-[11px] text-[#52525B]">
              Expected:{" "}
              <span className="font-mono font-semibold text-[#18181B]">
                {activePreset?.expectedDecision}
              </span>{" "}
              [{score.matchedSet.join(", ")}]
            </div>
          </div>
        ) : activePreset ? (
          <div className="mt-3 space-y-2">
            <p className="text-sm text-[#52525B]">
              Preset benchmark target:{" "}
              <span className="font-mono font-semibold text-[#18181B]">
                {activePreset.expectedDecision}
              </span>{" "}
              ({activePreset.expectedEvidence.join(", ")}).
            </p>
            <p className="text-xs text-[#52525B]">{activePreset.notes}</p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#52525B]">
            Custom JSON packet loaded — live scoring is available on the 12 built-in
            benchmark presets.
          </p>
        )}
      </div>
    </div>
  );
}
