"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Layers,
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
    bg: string;
    text: string;
    border: string;
    stroke: string;
    icon: React.ReactNode;
  }
> = {
  eligible: {
    label: "ELIGIBLE",
    bg: "bg-[#059669]/12",
    text: "text-[#059669]",
    border: "border-[#059669]/35",
    stroke: "#059669",
    icon: <CheckCircle2 className="h-4 w-4 text-[#059669]" />,
  },
  ineligible: {
    label: "INELIGIBLE",
    bg: "bg-[#DC2626]/12",
    text: "text-[#DC2626]",
    border: "border-[#DC2626]/35",
    stroke: "#DC2626",
    icon: <XCircle className="h-4 w-4 text-[#DC2626]" />,
  },
  insufficient_info: {
    label: "INSUFFICIENT INFO",
    bg: "bg-[#D97706]/12",
    text: "text-[#D97706]",
    border: "border-[#D97706]/35",
    stroke: "#D97706",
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

  const classifiedMap = new Map(
    (analysis?.classifiedRecords ?? []).map((r) => [r.id, r])
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Card 1: Verdict & Animated Proof Connector Badges */}
        <div className="clay-card p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#52525B]">
              Verdict &amp; Proof Links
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

              {/* Animated SVG/CSS Connector Badges linking each Proof ID to its Proven Role */}
              <div className="mt-4 space-y-2">
                {analysis.evidence.map((id, idx) => {
                  const rec = classifiedMap.get(id);
                  const isSelected = selectedId === id;
                  const meta = DECISION_META[analysis.decision];
                  const roleLabel = rec
                    ? rec.authorityType.replace("_", " ").toUpperCase()
                    : "ACTIVE PROOF";
                  const snippet = rec?.notes || rec?.text || "Verified authoritative record";

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectRecord(id)}
                      style={{ animationDelay: `${idx * 65}ms` }}
                      className={`animate-fade-slide flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                        isSelected
                          ? "border-[#18181B] bg-[#18181B]/5 ring-1 ring-[#18181B]"
                          : "border-zinc-200/80 bg-[#F6F4EF]/70 hover:bg-[#F6F4EF]"
                      }`}
                    >
                      <span
                        className={`shrink-0 rounded-lg border px-2 py-0.5 font-mono text-xs font-bold ${meta.bg} ${meta.text} ${meta.border}`}
                      >
                        {id}
                      </span>

                      <svg
                        width="22"
                        height="10"
                        viewBox="0 0 22 10"
                        className="shrink-0"
                        aria-hidden="true"
                      >
                        <path
                          d="M1 5h18"
                          stroke={meta.stroke}
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          className="animate-dash-flow"
                        />
                        <circle cx="19" cy="5" r="2.2" fill={meta.stroke} />
                      </svg>

                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[10px] font-bold tracking-wider text-[#52525B]">
                          {roleLabel}
                        </div>
                        <div className="truncate text-xs text-[#18181B]">
                          {snippet}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
              Click <strong className="font-semibold text-[#18181B]">Run Nexa Demo</strong>{" "}
              above or select any preset packet below to inspect how the 3-stage engine
              isolates minimal proof.
            </p>
          )}
        </div>

        {/* Card 2: Animated Circular SVG Score Gauge */}
        <div className="clay-card flex flex-col justify-between p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#52525B]">
              Hackathon Score Gauge
            </span>
            <ShieldCheck className="h-4 w-4 text-[#059669]" />
          </div>

          <div className="my-3">
            <ScoreGaugeSVG
              total={score ? score.total : null}
              decisionScore={score ? score.decisionScore : 0}
              evidenceScore={score ? score.evidenceScore : 0}
            />
          </div>

          <div className="text-[11px] text-[#52525B]">
            {score && activePreset ? (
              <span>
                Target:{" "}
                <span className="font-mono font-semibold text-[#18181B]">
                  {activePreset.expectedDecision}
                </span>{" "}
                [{score.matchedSet.join(", ")}]
              </span>
            ) : activePreset ? (
              <span>
                Preset target:{" "}
                <span className="font-mono font-semibold text-[#18181B]">
                  {activePreset.expectedDecision}
                </span>{" "}
                ({activePreset.expectedEvidence.join(", ")})
              </span>
            ) : (
              <span>Custom JSON packet — live scoring disabled.</span>
            )}
          </div>
        </div>

        {/* Card 3: Cited Evidence & Suppression KPI */}
        <div className="clay-card flex flex-col justify-between p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#52525B]">
              Proof Compression
            </span>
            <Layers className="h-4 w-4 text-[#18181B]" />
          </div>

          <div className="my-3 space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold tracking-tight text-[#18181B]">
                {analysis ? analysis.evidence.length : "--"}
              </span>
              <span className="text-xs font-semibold text-[#52525B]">
                / 5 max proof IDs
              </span>
            </div>
            <p className="text-xs text-[#52525B]">
              {analysis
                ? `Filtered ${30 - analysis.evidence.length} noisy/superseded records (${analysis.supersededIds.length} explicitly superseded).`
                : "30 input records awaiting authority filtering."}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(analysis?.evidence ?? []).map((id) => {
              const isSelected = selectedId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectRecord(id)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition cursor-pointer ${
                    isSelected
                      ? "bg-[#18181B] text-[#FFFFFF]"
                      : "bg-[#F6F4EF] text-[#18181B] hover:bg-[#EAE5DA]"
                  }`}
                >
                  {id}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Authority Hierarchy Mini-Graphic */}
      <AuthorityHierarchyStrip analysis={analysis} />
    </div>
  );
}
