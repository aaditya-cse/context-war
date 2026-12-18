"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import type { AnalysisResult, AuthorityType } from "@/types/contextWar";

export interface AuthorityHierarchyStripProps {
  analysis: AnalysisResult | null;
}

interface HierarchyTier {
  key: AuthorityType | "noise";
  label: string;
  rank: string;
  types: AuthorityType[];
  isSuppressedTier?: boolean;
}

const TIERS: HierarchyTier[] = [
  {
    key: "official_correction",
    label: "Official Correction",
    rank: "RANK 4",
    types: ["official_correction"],
  },
  {
    key: "final_policy",
    label: "Final Policy",
    rank: "RANK 3",
    types: ["final_policy"],
  },
  {
    key: "official_record",
    label: "Official Record",
    rank: "RANK 2",
    types: ["official_record"],
  },
  {
    key: "noise",
    label: "Draft / Informal",
    rank: "RANK 0–1",
    types: ["draft_policy", "informal_message"],
    isSuppressedTier: true,
  },
];

export function AuthorityHierarchyStrip({
  analysis,
}: AuthorityHierarchyStripProps) {
  const citedSet = new Set(analysis?.evidence ?? []);

  return (
    <div className="glass-panel px-4 py-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-[#52525B]">
          Authority Hierarchy
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {TIERS.map((tier, idx) => {
            const matching =
              analysis?.classifiedRecords.filter((r) =>
                tier.types.includes(r.authorityType)
              ) ?? [];

            const activeCount = matching.filter(
              (r) => !r.isSuperseded && citedSet.has(r.id)
            ).length;
            const suppressedCount = matching.filter(
              (r) => r.isSuperseded || tier.isSuppressedTier
            ).length;

            let pillStyle =
              "border-zinc-200/80 bg-[#F6F4EF]/85 text-[#52525B]";
            if (analysis) {
              if (activeCount > 0) {
                pillStyle =
                  "border-[#059669]/45 bg-[#059669]/12 text-[#059669] shadow-xs";
              } else if (suppressedCount > 0) {
                pillStyle =
                  "border-[#DC2626]/30 bg-[#DC2626]/8 text-[#DC2626] line-through";
              }
            }

            return (
              <React.Fragment key={tier.key}>
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${pillStyle}`}
                  title={`${tier.rank}: ${tier.label}`}
                >
                  <span className="font-mono text-[9px] opacity-75">
                    {tier.rank}
                  </span>
                  <span>{tier.label}</span>
                  {analysis && (activeCount > 0 || suppressedCount > 0) && (
                    <span className="rounded-full bg-white/80 px-1.5 py-0.2 font-mono text-[10px] font-bold text-[#18181B]">
                      {activeCount > 0 ? activeCount : suppressedCount}
                    </span>
                  )}
                </div>
                {idx < TIERS.length - 1 && (
                  <ChevronRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
