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
    accentText: "text-[#E8C96D]",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.3l-4.8 2.6.9-5.4-3.9-3.8 5.4-.8L12 3z"
          fill="rgba(212, 175, 55, 0.2)"
          stroke="#D4AF37"
          strokeWidth="1.6"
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
    accentText: "text-[#E5E7EB]",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6 3h9l4 4v14H6V3z"
          fill="rgba(229, 231, 235, 0.12)"
          stroke="#E5E7EB"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M9 12h6M9 16h4"
          stroke="#E5E7EB"
          strokeWidth="1.6"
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
          fill="rgba(16, 185, 129, 0.15)"
          stroke="#10B981"
          strokeWidth="1.6"
        />
        <path
          d="M8.5 12.5l2.5 2.5 4.5-5"
          stroke="#10B981"
          strokeWidth="1.7"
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
    subtitle: "Excluded by Tribunal",
    types: ["draft_policy", "informal_message"],
    accentText: "text-[#FB7185]",
    isTrapTier: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 4L3 20h18L12 4z"
          fill="rgba(225, 29, 72, 0.14)"
          stroke="#E11D48"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M12 10v4M12 17h.01"
          stroke="#E11D48"
          strokeWidth="1.7"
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
            className={`steel-plate flex items-center gap-3 p-3.5 ${
              isActive ? "steel-plate-gold" : ""
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#D4AF37]/20 bg-[#06070A]">
              {tier.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className={`font-mono text-[10px] font-bold ${tier.accentText}`}>
                  {tier.rank}
                </span>
                {analysis && (isActive || isSuppressed) && (
                  <span
                    className={`rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold ${
                      isActive
                        ? "bg-[#10B981]/20 text-[#34D399]"
                        : "bg-[#E11D48]/18 text-[#FB7185]"
                    }`}
                  >
                    {isActive ? `${activeCount} LOCKED` : `${suppressedCount} PRUNED`}
                  </span>
                )}
              </div>
              <div
                className={`truncate text-xs font-semibold text-[#F5F5F7] ${
                  tier.isTrapTier && isSuppressed ? "line-through opacity-65" : ""
                }`}
              >
                {tier.label}
              </div>
              <div className="truncate font-mono text-[10px] text-[#9CA3AF]">
                {tier.subtitle}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
