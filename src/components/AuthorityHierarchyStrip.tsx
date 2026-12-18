"use client";

import React from "react";
import type { AnalysisResult, AuthorityType } from "@/types/contextWar";

export interface AuthorityHierarchyStripProps {
  analysis: AnalysisResult | null;
}

interface PosterTier {
  key: AuthorityType | "noise";
  rank: string;
  label: string;
  subtitle: string;
  types: AuthorityType[];
  accentBg: string;
  accentBorder: string;
  accentText: string;
  isTrapTier?: boolean;
  icon: React.ReactNode;
}

const POSTER_TIERS: PosterTier[] = [
  {
    key: "official_correction",
    rank: "RANK 4",
    label: "Official Correction",
    subtitle: "Corrigenda & addenda",
    types: ["official_correction"],
    accentBg: "bg-[#F5F3FF]",
    accentBorder: "border-[#8B5CF6]/40",
    accentText: "text-[#7C3AED]",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.3l-4.8 2.6.9-5.4-3.9-3.8 5.4-.8L12 3z" fill="#EDE9FE" stroke="#8B5CF6" strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    key: "final_policy",
    rank: "RANK 3",
    label: "Final Policy",
    subtitle: "Approved Senate rules",
    types: ["final_policy"],
    accentBg: "bg-[#EFF6FF]",
    accentBorder: "border-[#2563EB]/40",
    accentText: "text-[#2563EB]",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 3h9l4 4v14H6V3z" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M9 12h6M9 16h4" stroke="#2563EB" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: "official_record",
    rank: "RANK 2",
    label: "Official Record",
    subtitle: "Registrar & Exam Cell",
    types: ["official_record"],
    accentBg: "bg-[#ECFDF5]",
    accentBorder: "border-[#10B981]/40",
    accentText: "text-[#059669]",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="3" fill="#D1FAE5" stroke="#10B981" strokeWidth="1.7" />
        <path d="M8.5 12.5l2.5 2.5 4.5-5" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    key: "noise",
    rank: "RANK 0–1",
    label: "Draft / Rumor Trap",
    subtitle: "Auto-suppressed noise",
    types: ["draft_policy", "informal_message"],
    accentBg: "bg-[#FFFBEB]",
    accentBorder: "border-[#F59E0B]/45",
    accentText: "text-[#D97706]",
    isTrapTier: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 4L3 20h18L12 4z" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M12 10v4M12 17h.01" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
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
      {POSTER_TIERS.map((tier) => {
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
            className={`clay-card flex items-center gap-3 border p-3.5 ${tier.accentBg} ${tier.accentBorder} ${
              isActive ? "ring-2 ring-[#18181B]/20" : ""
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/90 shadow-xs">
              {tier.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className={`font-mono text-[10px] font-bold ${tier.accentText}`}>
                  {tier.rank}
                </span>
                {analysis && (isActive || isSuppressed) && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      isActive
                        ? "bg-[#10B981] text-white"
                        : "bg-[#FF5A5F]/15 text-[#E11D48]"
                    }`}
                  >
                    {isActive ? `${activeCount} ACTIVE` : `${suppressedCount} DROPPED`}
                  </span>
                )}
              </div>
              <div
                className={`truncate text-xs font-bold text-[#18181B] ${
                  tier.isTrapTier && isSuppressed ? "line-through opacity-75" : ""
                }`}
              >
                {tier.label}
              </div>
              <div className="truncate text-[11px] text-[#52525B]">
                {tier.subtitle}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
