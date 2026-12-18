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

const AUTHORITY_LABELS: Record<AuthorityType, string> = {
  official_correction: "Official Correction",
  final_policy: "Final Policy",
  official_record: "Official Record",
  draft_policy: "Draft Policy",
  informal_message: "Informal Message",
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
          <FileText className="h-4 w-4 text-[#18181B]" />
          <h2 className="text-sm font-semibold text-[#18181B]">Record Dossier</h2>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52525B]">
          <Filter className="h-3 w-3" />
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
                  ? "neu-pill-pressed text-[#18181B]"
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
          <div className="rounded-xl bg-[#F6F4EF]/75 p-4 text-center text-xs text-[#52525B]">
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
                  ? "border-[#059669]/50 bg-[#059669]/10"
                  : analysis.decision === "ineligible"
                    ? "border-[#DC2626]/50 bg-[#DC2626]/10"
                    : "border-[#D97706]/50 bg-[#D97706]/10"
                : "border-white/90 bg-white/80";

            return (
              <button
                key={`${filter}-${doc.id}`}
                type="button"
                onClick={() => onSelectRecord(doc.id)}
                style={{ animationDelay: `${Math.min(idx, 12) * 28}ms` }}
                className={`animate-fade-slide w-full rounded-2xl border p-3.5 text-left transition cursor-pointer ${proofHighlight} ${
                  isSelected
                    ? "ring-2 ring-[#18181B] shadow-md"
                    : "hover:border-zinc-300"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#18181B]">
                    {doc.id}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {isCited && (
                      <span className="rounded-full bg-[#18181B] px-2 py-0.5 text-[10px] font-semibold text-[#FFFFFF]">
                        PROOF
                      </span>
                    )}
                    {classified && (
                      <span className="rounded-full bg-[#F6F4EF] px-2 py-0.5 text-[10px] font-semibold text-[#52525B]">
                        {AUTHORITY_LABELS[classified.authorityType]}
                      </span>
                    )}
                    {isSuperseded && (
                      <span className="rounded-full bg-[#DC2626]/12 px-2 py-0.5 text-[10px] font-semibold text-[#DC2626]">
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
