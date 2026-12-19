"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
      {/* Left Card: Filterable 30-Record Dossier with AnimatePresence */}
      <div className="cw-card cw-card-ice flex flex-col p-6 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-300/15 pb-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#38BDF8]" />
            <h2 className="font-display text-base font-bold text-[#F8FAFC]">
              30-Record Dossier
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="mr-1 h-3.5 w-3.5 text-[#94A3B8]" />
            {tabs.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`relative rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    active ? "text-[#07101E]" : "text-[#BAE6FD] hover:text-[#F8FAFC]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dossier-filter-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.45)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-4 grid max-h-[520px] grid-cols-1 gap-3 overflow-y-auto pr-1 md:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {filteredDocs.length === 0 ? (
              <motion.div
                key="empty-dossier"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="col-span-full rounded-xl border border-sky-300/15 bg-slate-950/60 p-6 text-center text-xs text-[#94A3B8]"
              >
                No records match the current filter.
              </motion.div>
            ) : (
              filteredDocs.map((doc) => {
                const isCited = citedSet.has(doc.id);
                const isSelected = selectedId === doc.id;
                const classified = classifiedMap.get(doc.id);
                const isSuperseded = Boolean(classified?.isSuperseded);
                const isTrap =
                  classified?.authorityType === "draft_policy" ||
                  classified?.authorityType === "informal_message";

                const accentBorder = isCited
                  ? "border-l-4 border-l-[#10B981] bg-emerald-950/35"
                  : isSuperseded || isTrap
                    ? "border-l-4 border-l-[#F59E0B] bg-amber-950/25"
                    : "border-l-4 border-l-[#38BDF8]/60 bg-slate-950/55";

                return (
                  <motion.button
                    key={doc.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.22 }}
                    type="button"
                    onClick={() => onSelectRecord(doc.id)}
                    className={`group flex flex-col justify-between rounded-xl border border-sky-300/15 p-3.5 text-left transition cursor-pointer ${accentBorder} ${
                      isSelected
                        ? "ring-2 ring-[#38BDF8] shadow-md shadow-sky-500/15"
                        : "hover:border-sky-300/40 hover:bg-slate-900/75"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-mono text-xs font-bold text-[#F8FAFC]">
                          {doc.id}
                        </span>
                        <div className="flex flex-wrap items-center gap-1">
                          {isCited && (
                            <span className="rounded-full bg-[#10B981] px-2 py-0.5 text-[10px] font-bold text-[#07101E]">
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
                            ? "line-through text-[#64748B]"
                            : "text-[#CBD5E1]"
                        }`}
                      >
                        {doc.text}
                      </p>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-[#38BDF8]">
                      <span>
                        {isSuperseded && classified?.supersededBy
                          ? `Superseded by ${classified.supersededBy}`
                          : "Inspect in Terminal"}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </motion.button>
                );
              })
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Right Card: Authority & Selected Record Inspector */}
      <div className="cw-card cw-card-ice flex flex-col justify-between p-6 lg:col-span-4">
        <div>
          <div className="flex items-center justify-between border-b border-sky-300/15 pb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#38BDF8]" />
              <h3 className="font-display text-base font-bold text-[#F8FAFC]">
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
                  <span className="rounded-full bg-[#10B981]/20 border border-[#10B981]/40 px-3 py-1 text-xs font-bold text-[#10B981]">
                    Minimal Proof Cited
                  </span>
                )}

                {selectedClassified?.isSuperseded && (
                  <span className="rounded-full bg-[#F43F5E]/20 border border-[#F43F5E]/40 px-3 py-1 text-xs font-bold text-[#FB7185]">
                    {selectedClassified.supersededBy
                      ? `Superseded by ${selectedClassified.supersededBy}`
                      : "Superseded"}
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-sky-300/20 bg-slate-950/65 p-4 text-xs leading-relaxed text-[#CBD5E1]">
                {selectedDoc.text}
              </div>

              {selectedClassified?.notes && (
                <p className="text-xs text-[#CBD5E1]">
                  <strong className="text-[#F8FAFC]">Engine Note:</strong>{" "}
                  {selectedClassified.notes}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#94A3B8]">
              Select any record in the dossier or Live Reasoning Terminal to
              inspect its authority classification.
            </p>
          )}
        </div>

        <div className="mt-6 border-t border-sky-300/15 pt-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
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
              <span className="text-xs text-[#94A3B8]">
                Run analysis to populate proof jumps.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
