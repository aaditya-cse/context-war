"use client";

import React from "react";
import type { AnalysisResult, AuthorityType } from "@/types/contextWar";

export interface AuthorityHierarchyStripProps {
  analysis: AnalysisResult | null;
}

interface TribunalTier {
  key: AuthorityType | "noise";
  rank: string;
  label: string;
  subtitle: string;
  types: AuthorityType[];
  accentText: string;
  isTrapTier?: boolean;
  icon: React.ReactNode;
}

const TRIBUNAL_TIERS: TribunalTier[] = [
  {
    key: "official_correction",
    rank: "RANK 4",
    label: "Official Correction",
    subtitle: "Corrigenda & addenda",
    types: ["official_correction"],
    accentText: "text-[#FDE047]",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.3l-4.8 2.6.9-5.4-3.9-3.8 5.4-.8L12 3z"
          fill="rgba(245, 158, 11, 0.22)"
          stroke="#FDE047"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    key: "final_policy",
    rank: "RANK 3",
    label: "Final Policy",
    subtitle: "Approved Senate decree",
    types: ["final_policy"],
    accentText: "text-[#38BDF8]",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6 3h9l4 4v14H6V3z"
          fill="rgba(56, 189, 248, 0.18)"
          stroke="#38BDF8"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M9 12h6M9 16h4"
          stroke="#38BDF8"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    key: "official_record",
    rank: "RANK 2",
    label: "Official Record",
    subtitle: "Registrar & Exam Cell",
    types: ["official_record"],
    accentText: "text-[#34D399]",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="2"
          fill="rgba(16, 185, 129, 0.18)"
          stroke="#34D399"
          strokeWidth="1.7"
        />
        <path
          d="M8.5 12.5l2.5 2.5 4.5-5"
          stroke="#34D399"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    key: "noise",
    rank: "RANK 0–1",
    label: "Draft / Rumor Trap",
    subtitle: "Pruned by Tribunal",
    types: ["draft_policy", "informal_message"],
    accentText: "text-[#FB7185]",
    isTrapTier: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 4L3 20h18L12 4z"
          fill="rgba(244, 63, 94, 0.16)"
          stroke="#F43F5E"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M12 10v4M12 17h.01"
          stroke="#F43F5E"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export function AuthorityHierarchyStrip({
  analysis,
}: AuthorityHierarchyStripProps) {
  const citedSet = new Set(analysis?.evidence ?? []);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {TRIBUNAL_TIERS.map((tier) => {
        const matching =
          analysis?.classifiedRecords.filter((r) =>
            tier.types.includes(r.authorityType)
          ) ?? [];

        const activeCount = matching.filter(
          (r) => !r.isSuperseded && citedSet.has(r.id)
        ).length;
        const suppressedCount = matching.filter(
          (r) => r.isSuperseded || tier.isTrapTier
        ).length;

        const isActive = activeCount > 0;
        const isSuppressed = !isActive && suppressedCount > 0;

        return (
          <div
            key={tier.key}
            className={`steel-plate steel-rivets flex items-center gap-3 p-3.5 ${
              isActive ? "steel-plate-gold" : ""
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#F59E0B]/25 bg-[#050810]">
              {tier.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className={`font-mono text-[10px] font-bold ${tier.accentText}`}>
                  {tier.rank}
                </span>
                {analysis && (isActive || isSuppressed) && (
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                      isActive
                        ? "bg-[#10B981]/25 text-[#34D399]"
                        : "bg-[#F43F5E]/20 text-[#FB7185]"
                    }`}
                  >
                    {isActive ? `${activeCount} LOCKED` : `${suppressedCount} PRUNED`}
                  </span>
                )}
              </div>
              <div
                className={`truncate text-xs font-bold text-[#F8FAFC] ${
                  tier.isTrapTier && isSuppressed ? "line-through opacity-65" : ""
                }`}
              >
                {tier.label}
              </div>
              <div className="truncate font-mono text-[10px] text-[#94A3B8]">
                {tier.subtitle}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
