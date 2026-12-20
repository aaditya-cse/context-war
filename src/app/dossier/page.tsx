"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, FileText, Filter, Play, RotateCw } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";
import type { AuthorityType, ClassifiedDocumentRecord } from "@/types/contextWar";

type DossierTab = "all" | "proof" | "superseded";

const AUTHORITY_LABELS: Record<AuthorityType, string> = {
  official_correction: "Official Correction",
  final_policy: "Final Policy",
  official_record: "Official Record",
  draft_policy: "Draft Policy",
  informal_message: "Informal Message",
};

export default function DossierPage() {
  const {
    activeRequest,
    analysis,
    selectedId,
    isScanning,
    runNexaDemo,
    setSelectedId,
  } = useCaseContext();

  const [filter, setFilter] = useState<DossierTab>("all");
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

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
    return activeRequest.documents.filter((doc) => {
      if (filter === "proof") return citedSet.has(doc.id);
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
  }, [activeRequest.documents, filter, citedSet, classifiedMap]);

  const tabs: { key: DossierTab; label: string }[] = [
    { key: "all", label: `All ${activeRequest.documents.length}` },
    { key: "proof", label: `Proof Only (${analysis?.evidence.length ?? 0})` },
    { key: "superseded", label: "Superseded / Ignored" },
  ];

  const toggleCardFlip = (id: string) => {
    setSelectedId(id);
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <section className="cw-card cw-card-ice p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
              <FileText className="h-4 w-4" />
              <span>Interactive 30-Record Dossier</span>
            </div>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#F8FAFC]">
              {activeRequest.question}
            </h1>
            <p className="mt-1 font-mono text-xs text-[#94A3B8]">
              Click any card to flip 180&deg; for full record text &amp; authority
              rationale.
            </p>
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
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active ? "text-[#07101E]" : "text-[#BAE6FD] hover:text-[#F8FAFC]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dossier-route-filter-pill"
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

        {/* Prompt CTA if not yet analyzed */}
        {!analysis && (
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-sky-300/25 bg-slate-950/65 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-[#CBD5E1]">
              <strong className="text-[#F8FAFC]">No analysis result loaded yet.</strong>{" "}
              Run the Nexa Demo in 1 click or open the Live Analyzer to see Proof
              vs. Superseded badges.
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => void runNexaDemo()}
                disabled={isScanning}
                className="cw-shimmer-btn inline-flex items-center gap-1.5 rounded-full bg-[#38BDF8] px-4 py-2 text-xs font-bold text-[#07101E] transition hover:bg-[#7DD3FC] disabled:opacity-60 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{isScanning ? "Running..." : "Run Nexa Demo"}</span>
              </button>
              <Link
                href="/analyze"
                className="cw-tag inline-flex items-center gap-1 text-xs"
              >
                <span>Open Analyzer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 30 Interactive 3D Flipping Record Cards (Click Only, No layout prop on .flip-card) */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {filteredDocs.length === 0 ? (
            <motion.div
              key="empty-dossier-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="cw-card col-span-full p-8 text-center text-sm text-[#94A3B8]"
            >
              No records match this filter.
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
              const isFlipped = Boolean(flippedIds[doc.id]);

              const borderVariant = isCited
                ? "cw-card-emerald"
                : isSuperseded || isTrap
                  ? "cw-card-amber"
                  : "cw-card-ice";

              const reasonText = isCited
                ? classified?.notes ||
                  `Cited as minimal proof (${AUTHORITY_LABELS[classified?.authorityType ?? "official_record"]}).`
                : isSuperseded
                  ? classified?.supersededBy
                    ? `Superseded by ${classified.supersededBy} (excluded from active proof).`
                    : "Superseded by a higher-authority record."
                  : isTrap
                    ? `${AUTHORITY_LABELS[classified!.authorityType]} — ignored by Stage 2 authority filter.`
                    : classified?.notes ||
                      "Background/noise record excluded from the minimal 1–5 proof set.";

              return (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.2 }}
                >
                  <button
                    type="button"
                    onClick={() => toggleCardFlip(doc.id)}
                    className={`flip-card h-56 w-full text-left cursor-pointer ${
                      isFlipped ? "flipped" : ""
                    }`}
                  >
                    <div className="flip-inner">
                      {/* Front Face */}
                      <div
                        className={`flip-front cw-card ${borderVariant} flex flex-col justify-between p-5 ${
                          isSelected ? "ring-2 ring-[#38BDF8]" : ""
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-sm font-extrabold text-[#F8FAFC]">
                              {doc.id}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {isCited && (
                                <span className="rounded-full bg-[#10B981] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#07101E]">
                                  CITED PROOF
                                </span>
                              )}
                              {isSuperseded && (
                                <span className="rounded-full bg-[#F43F5E]/20 border border-[#F43F5E]/40 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FB7185]">
                                  SUPERSEDED
                                </span>
                              )}
                              {!isSuperseded && isTrap && (
                                <span className="rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/40 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FBBF24]">
                                  TRAP
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-2">
                            <span className="cw-tag py-0.5 px-2 text-[10px]">
                              {classified
                                ? AUTHORITY_LABELS[classified.authorityType]
                                : "Neutral / Unclassified"}
                            </span>
                          </div>

                          <p
                            className={`mt-2.5 line-clamp-3 text-xs leading-relaxed ${
                              isSuperseded || isTrap
                                ? "line-through text-[#64748B]"
                                : "text-[#CBD5E1]"
                            }`}
                          >
                            {doc.text}
                          </p>
                        </div>

                        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#7DD3FC]">
                          <RotateCw className="h-3 w-3" />
                          <span>Click to flip for full text &amp; reason</span>
                        </div>
                      </div>

                      {/* Back Face */}
                      <div
                        className={`flip-back cw-card ${borderVariant} flex flex-col justify-between bg-slate-950/90 p-5`}
                      >
                        <div className="flex items-center justify-between border-b border-sky-300/15 pb-2">
                          <span className="font-mono text-xs font-bold text-[#38BDF8]">
                            {doc.id} // RATIONALE
                          </span>
                          <span className="font-mono text-[10px] text-[#94A3B8]">
                            Click to return
                          </span>
                        </div>

                        <div className="my-2 max-h-24 overflow-y-auto pr-1 text-xs leading-relaxed text-[#F8FAFC]">
                          {doc.text}
                        </div>

                        <div className="rounded-xl border border-sky-300/20 bg-slate-900/80 p-2.5 text-[11px] text-[#CBD5E1]">
                          <strong className="text-[#38BDF8]">Status:</strong>{" "}
                          {reasonText}
                        </div>
                      </div>
                    </div>
                  </button>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
