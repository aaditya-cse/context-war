"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Layers,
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
    bg: string;
    text: string;
    border: string;
    stroke: string;
    icon: React.ReactNode;
  }
> = {
  eligible: {
    label: "ELIGIBLE",
    bg: "bg-[#10B981]/14",
    text: "text-[#059669]",
    border: "border-[#10B981]/40",
    stroke: "#10B981",
    icon: <CheckCircle2 className="h-4 w-4 text-[#10B981]" />,
  },
  ineligible: {
    label: "INELIGIBLE",
    bg: "bg-[#FF5A5F]/14",
    text: "text-[#E11D48]",
    border: "border-[#FF5A5F]/40",
    stroke: "#FF5A5F",
    icon: <XCircle className="h-4 w-4 text-[#FF5A5F]" />,
  },
  insufficient_info: {
    label: "INSUFFICIENT INFO",
    bg: "bg-[#F59E0B]/15",
    text: "text-[#D97706]",
    border: "border-[#F59E0B]/40",
    stroke: "#F59E0B",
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

  const classifiedMap = new Map(
    (analysis?.classifiedRecords ?? []).map((r) => [r.id, r])
  );

  const trapsNeutralized = analysis
    ? analysis.classifiedRecords.filter(
        (r) =>
          r.isSuperseded ||
          r.authorityType === "draft_policy" ||
          r.authorityType === "informal_message"
      ).length
    : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
        {/* Card 1: Pastel Cobalt Clay Verdict & Proof Connector Card */}
        <div className="clay-card clay-cobalt p-5 md:col-span-2 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              Decision Status &amp; Proof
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
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/25 bg-white/80 px-3 py-1 text-xs font-semibold text-[#2563EB]">
                <HelpCircle className="h-3.5 w-3.5" />
                {isAnalyzing ? "ANALYZING" : "READY"}
              </span>
            )}
          </div>

          {errorMessage ? (
            <div className="mt-4 rounded-xl border border-[#FF5A5F]/35 bg-[#FF5A5F]/10 p-3 text-xs font-medium text-[#E11D48]">
              {errorMessage}
            </div>
          ) : analysis ? (
            <>
              <p className="mt-3 text-sm leading-relaxed text-[#18181B]">
                {analysis.reasoningSummary}
              </p>

              <div className="mt-4 space-y-2">
                {analysis.evidence.map((id, idx) => {
                  const rec = classifiedMap.get(id);
                  const isSelected = selectedId === id;
                  const meta = DECISION_META[analysis.decision];
                  const roleLabel = rec
                    ? rec.authorityType.replace("_", " ").toUpperCase()
                    : "ACTIVE PROOF";
                  const snippet =
                    rec?.notes || rec?.text || "Verified authoritative record";

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectRecord(id)}
                      style={{ animationDelay: `${idx * 65}ms` }}
                      className={`animate-fade-slide flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                        isSelected
                          ? "border-[#18181B] bg-white ring-1 ring-[#18181B]"
                          : "border-white/90 bg-white/75 hover:bg-white"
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
              Click <strong className="font-semibold text-[#2563EB]">Run Nexa Demo</strong>{" "}
              above or choose any preset pill to run the 3-stage Minimal Proof engine.
            </p>
          )}
        </div>

        {/* Card 2: Pastel Emerald Clay Score Gauge */}
        <div className="clay-card clay-emerald flex flex-col justify-between p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#059669]">
              Score Gauge
            </span>
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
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
                <span className="font-mono font-bold text-[#18181B]">
                  {activePreset.expectedDecision}
                </span>{" "}
                [{score.matchedSet.join(", ")}]
              </span>
            ) : activePreset ? (
              <span>
                Target:{" "}
                <span className="font-mono font-bold text-[#18181B]">
                  {activePreset.expectedDecision}
                </span>{" "}
                ({activePreset.expectedEvidence.join(", ")})
              </span>
            ) : (
              <span>Custom packet — live scoring disabled.</span>
            )}
          </div>
        </div>

        {/* Card 3: Pastel Plum Clay Minimal Proof Count */}
        <div className="clay-card clay-plum flex flex-col justify-between p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#7C3AED]">
              Proof Count
            </span>
            <Layers className="h-4 w-4 text-[#8B5CF6]" />
          </div>

          <div className="my-3">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-4xl font-bold tracking-tight text-[#18181B]">
                {analysis ? analysis.evidence.length : "--"}
              </span>
              <span className="font-mono text-sm font-bold text-[#7C3AED]">/ 5</span>
            </div>
            <p className="mt-1 text-xs text-[#52525B]">
              {analysis
                ? "Strict minimal proof set"
                : "Max 5 IDs allowed"}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(analysis?.evidence ?? []).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onSelectRecord(id)}
                className={`rounded-lg px-2 py-0.5 font-mono text-[11px] font-bold transition cursor-pointer ${
                  selectedId === id
                    ? "bg-[#8B5CF6] text-white"
                    : "bg-white/90 text-[#7C3AED] border border-[#8B5CF6]/25"
                }`}
              >
                {id}
              </button>
            ))}
          </div>
        </div>

        {/* Card 4: Pastel Marigold Clay Traps Neutralized */}
        <div className="clay-card clay-marigold flex flex-col justify-between p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D97706]">
              Traps Blocked
            </span>
            <ShieldAlert className="h-4 w-4 text-[#F59E0B]" />
          </div>

          <div className="my-3">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-4xl font-bold tracking-tight text-[#18181B]">
                {trapsNeutralized !== null ? trapsNeutralized : "--"}
              </span>
              <span className="text-xs font-semibold text-[#D97706]">neutralized</span>
            </div>
            <p className="mt-1 text-xs text-[#52525B]">
              {analysis
                ? `${analysis.supersededIds.length} superseded + drafts/rumors`
                : "Drafts, rumors & overrides"}
            </p>
          </div>

          <div className="rounded-lg bg-white/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#D97706]">
            {analysis
              ? `${30 - analysis.evidence.length} / 30 records filtered`
              : "30 records queued"}
          </div>
        </div>
      </div>

      {/* Colourful 4-Card Visual Authority Legend Poster Strip */}
      <AuthorityHierarchyStrip analysis={analysis} />
    </div>
  );
}
