"use client";

import React, { useMemo, useState } from "react";
import { FileText, Filter } from "lucide-react";
import type {
  AnalysisResult,
  AuthorityType,
  ClassifiedDocumentRecord,
  DocumentRecord,
} from "@/types/contextWar";

export type DossierFilter = "all" | "proof" | "superseded" | "selected";

export interface RecordDossierProps {
  documents: DocumentRecord[];
  analysis: AnalysisResult | null;
  selectedId: string | null;
  onSelectRecord: (id: string) => void;
}

const AUTHORITY_META: Record<
  AuthorityType,
  { label: string; badgeClass: string }
> = {
  official_correction: {
    label: "Official Correction",
    badgeClass: "bg-[#8B5CF6]/14 text-[#7C3AED]",
  },
  final_policy: {
    label: "Final Policy",
    badgeClass: "bg-[#2563EB]/14 text-[#2563EB]",
  },
  official_record: {
    label: "Official Record",
    badgeClass: "bg-[#10B981]/14 text-[#059669]",
  },
  draft_policy: {
    label: "Draft Policy",
    badgeClass: "bg-[#F59E0B]/16 text-[#D97706]",
  },
  informal_message: {
    label: "Informal Message",
    badgeClass: "bg-[#F59E0B]/16 text-[#D97706]",
  },
};

export function RecordDossier({
  documents,
  analysis,
  selectedId,
  onSelectRecord,
}: RecordDossierProps) {
  const [filter, setFilter] = useState<DossierFilter>("all");

  const citedSet = useMemo(
    () => new Set(analysis?.evidence ?? []),
    [analysis]
  );

  const classifiedMap = useMemo(() => {
    const map = new Map<string, ClassifiedDocumentRecord>();
    for (const rec of analysis?.classifiedRecords ?? []) {
      map.set(rec.id, rec);
    }
    return map;
  }, [analysis]);

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      if (filter === "proof") return citedSet.has(doc.id);
      if (filter === "selected") return doc.id === selectedId;
      if (filter === "superseded") {
        const rec = classifiedMap.get(doc.id);
        return Boolean(
          rec &&
            (rec.isSuperseded ||
              rec.authorityType === "draft_policy" ||
              rec.authorityType === "informal_message")
        );
      }
      return true;
    });
  }, [documents, filter, citedSet, classifiedMap, selectedId]);

  const tabs: { key: DossierFilter; label: string }[] = [
    { key: "all", label: `All (${documents.length})` },
    { key: "proof", label: `Proof Only (${analysis?.evidence.length ?? 0})` },
    { key: "superseded", label: "Superseded / Ignored" },
    { key: "selected", label: "Selected" },
  ];

  return (
    <aside className="glass-panel flex h-full flex-col p-5">
      <div className="flex items-center justify-between border-b border-zinc-200/70 pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#2563EB]" />
          <h2 className="font-display text-sm font-bold text-[#18181B]">
            Record Inspector
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52525B]">
          <Filter className="h-3 w-3 text-[#8B5CF6]" />
          Synced with 3D Vault
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                active
                  ? "neu-pill-pressed text-[#2563EB]"
                  : "neu-button text-[#52525B] hover:text-[#18181B]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1 max-h-[540px]">
        {filteredDocs.length === 0 ? (
          <div className="rounded-xl bg-[#FFFBF2]/80 p-4 text-center text-xs text-[#52525B]">
            No records match the current filter.
          </div>
        ) : (
          filteredDocs.map((doc, idx) => {
            const isCited = citedSet.has(doc.id);
            const isSelected = selectedId === doc.id;
            const classified = classifiedMap.get(doc.id);
            const isSuperseded = Boolean(classified?.isSuperseded);
            const isTrap =
              classified?.authorityType === "draft_policy" ||
              classified?.authorityType === "informal_message";

            const proofHighlight =
              isCited && analysis
                ? analysis.decision === "eligible"
                  ? "border-[#10B981]/55 bg-[#ECFDF5]/85"
                  : analysis.decision === "ineligible"
                    ? "border-[#FF5A5F]/55 bg-[#FFF1F2]/85"
                    : "border-[#F59E0B]/55 bg-[#FFFBEB]/85"
                : "border-white/90 bg-white/80";

            return (
              <button
                key={`${filter}-${doc.id}`}
                type="button"
                onClick={() => onSelectRecord(doc.id)}
                style={{ animationDelay: `${Math.min(idx, 12) * 28}ms` }}
                className={`animate-fade-slide w-full rounded-2xl border p-3.5 text-left transition cursor-pointer ${proofHighlight} ${
                  isSelected
                    ? "ring-2 ring-[#2563EB] shadow-md"
                    : "hover:border-zinc-300"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#18181B]">
                    {doc.id}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {isCited && (
                      <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[10px] font-bold text-white">
                        PROOF
                      </span>
                    )}
                    {classified && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          AUTHORITY_META[classified.authorityType].badgeClass
                        }`}
                      >
                        {AUTHORITY_META[classified.authorityType].label}
                      </span>
                    )}
                    {isSuperseded && (
                      <span className="rounded-full bg-[#FF5A5F]/15 px-2 py-0.5 text-[10px] font-bold text-[#E11D48]">
                        {classified?.supersededBy
                          ? `Superseded by ${classified.supersededBy}`
                          : "Superseded"}
                      </span>
                    )}
                  </div>
                </div>

                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    isSuperseded || isTrap
                      ? "line-through text-[#71717A]"
                      : "text-[#18181B]"
                  }`}
                >
                  {doc.text}
                </p>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
