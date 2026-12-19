"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, FileText, Filter, ShieldCheck } from "lucide-react";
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

  const selectedDoc = useMemo(
    () => documents.find((d) => d.id === selectedId) ?? documents[0] ?? null,
    [documents, selectedId]
  );
  const selectedClassified = selectedDoc
    ? classifiedMap.get(selectedDoc.id)
    : undefined;

  const tabs: { key: DossierFilter; label: string }[] = [
    { key: "all", label: `All (${documents.length})` },
    { key: "proof", label: `Proof Only (${analysis?.evidence.length ?? 0})` },
    { key: "superseded", label: "Superseded / Ignored" },
    { key: "selected", label: "Selected" },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Card (Sky Blue 5px Top Border): Filterable 30-Record Grid */}
      <div className="cw-card cw-card-sky flex flex-col p-6 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#0EA5E9]" />
            <h2 className="font-display text-base font-bold text-[#18181B]">
              30-Record Dossier
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-[#52525B]" />
            {tabs.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={
                    active
                      ? "rounded-full bg-gradient-to-r from-[#6366f1] to-[#ec4899] px-3 py-1 text-xs font-bold text-white cursor-pointer"
                      : "cw-tag text-xs"
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid max-h-[520px] grid-cols-1 gap-3 overflow-y-auto pr-1 md:grid-cols-2">
          {filteredDocs.length === 0 ? (
            <div className="col-span-full rounded-xl bg-zinc-50 p-6 text-center text-xs text-[#52525B]">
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

              const accentBorder = isCited
                ? "border-l-4 border-l-[#10B981] bg-[#ECFDF5]/60"
                : isSuperseded || isTrap
                  ? "border-l-4 border-l-[#F59E0B] bg-[#FFFBEB]/60"
                  : "border-l-4 border-l-[#0EA5E9] bg-zinc-50/60";

              return (
                <button
                  key={`${filter}-${doc.id}`}
                  type="button"
                  onClick={() => onSelectRecord(doc.id)}
                  style={{ animationDelay: `${Math.min(idx, 10) * 25}ms` }}
                  className={`group cw-fade-in-up flex flex-col justify-between rounded-xl border border-zinc-200/80 p-3.5 text-left transition cursor-pointer ${accentBorder} ${
                    isSelected
                      ? "ring-2 ring-[#6366F1] shadow-sm"
                      : "hover:bg-white"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-mono text-xs font-bold text-[#18181B]">
                        {doc.id}
                      </span>
                      <div className="flex flex-wrap items-center gap-1">
                        {isCited && (
                          <span className="rounded-full bg-[#10B981] px-2 py-0.5 text-[10px] font-bold text-white">
                            PROOF
                          </span>
                        )}
                        {classified && (
                          <span className="cw-tag py-0.5 px-2 text-[10px]">
                            {AUTHORITY_LABELS[classified.authorityType]}
                          </span>
                        )}
                      </div>
                    </div>

                    <p
                      className={`mt-2 text-xs leading-relaxed line-clamp-3 ${
                        isSuperseded || isTrap
                          ? "line-through text-[#71717A]"
                          : "text-[#18181B]"
                      }`}
                    >
                      {doc.text}
                    </p>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-[#6366F1]">
                    <span>
                      {isSuperseded && classified?.supersededBy
                        ? `Superseded by ${classified.supersededBy}`
                        : "Inspect in 3D Vault"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Card (Pink 5px Top Border): Authority & Selected Record Inspector */}
      <div className="cw-card cw-card-pink flex flex-col justify-between p-6 lg:col-span-4">
        <div>
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#EC4899]" />
              <h3 className="font-display text-base font-bold text-[#18181B]">
                Authority Breakdown
              </h3>
            </div>
            {selectedDoc && (
              <span className="cw-tag font-mono text-xs">{selectedDoc.id}</span>
            )}
          </div>

          {selectedDoc ? (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap gap-2">
                {selectedClassified ? (
                  <span className="cw-tag">
                    {AUTHORITY_LABELS[selectedClassified.authorityType]} (Rank{" "}
                    {selectedClassified.authorityRank})
                  </span>
                ) : (
                  <span className="cw-tag">Unclassified / Neutral Record</span>
                )}

                {citedSet.has(selectedDoc.id) && (
                  <span className="rounded-full bg-[#10B981]/15 px-3 py-1 text-xs font-bold text-[#059669]">
                    Minimal Proof Cited
                  </span>
                )}

                {selectedClassified?.isSuperseded && (
                  <span className="rounded-full bg-[#EC4899]/15 px-3 py-1 text-xs font-bold text-[#BE185D]">
                    {selectedClassified.supersededBy
                      ? `Superseded by ${selectedClassified.supersededBy}`
                      : "Superseded"}
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 text-xs leading-relaxed text-[#18181B]">
                {selectedDoc.text}
              </div>

              {selectedClassified?.notes && (
                <p className="text-xs text-[#52525B]">
                  <strong className="text-[#18181B]">Engine Note:</strong>{" "}
                  {selectedClassified.notes}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#52525B]">
              Select any record in the dossier or 3D Evidence Vault to inspect its
              authority classification.
            </p>
          )}
        </div>

        <div className="mt-6 border-t border-zinc-100 pt-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B]">
            Quick Jump to Cited Proof
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {(analysis?.evidence ?? []).length > 0 ? (
              analysis!.evidence.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectRecord(id)}
                  className="group cw-tag font-mono text-xs"
                >
                  <span>{id}</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))
            ) : (
              <span className="text-xs text-[#52525B]">
                Run analysis to populate proof jumps.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
