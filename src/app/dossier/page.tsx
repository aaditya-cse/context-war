"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, FileText, Filter, Play, RotateCw } from "lucide-react";
import { useCaseContext } from "@/context/CaseContext";
import { playClick } from "@/lib/atelierAudio";
import type { AuthorityType, ClassifiedDocumentRecord } from "@/types/contextWar";

type ArchiveTab = "all" | "proof" | "pruned";

const AUTHORITY_LABELS: Record<AuthorityType, string> = {
  official_correction: "Official Correction",
  final_policy: "Final Policy",
  official_record: "Official Record",
  draft_policy: "Draft Policy",
  informal_message: "Informal Message",
};

export default function IronArchivePage() {
  const {
    activeRequest,
    analysis,
    selectedId,
    isScanning,
    runNexaDemo,
    setSelectedId,
  } = useCaseContext();

  const [filter, setFilter] = useState<ArchiveTab>("all");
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
      if (filter === "pruned") {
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

  const tabs: { key: ArchiveTab; label: string }[] = [
    { key: "all", label: `All ${activeRequest.documents.length}` },
    { key: "proof", label: `Proofs Locked (${analysis?.evidence.length ?? 0})` },
    { key: "pruned", label: "Pruned / Superseded" },
  ];

  const toggleCardFlip = (id: string) => {
    playClick();
    setSelectedId(id);
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls */}
      <section className="steel-plate steel-rivets steel-plate-gold p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 font-crest text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
              <FileText className="h-4 w-4" />
              <span>RECORD ARCHIVE // 30-RECORD DOSSIER</span>
            </div>
            <h1 className="font-display mt-1 text-2xl font-semibold text-[#F5F5F7]">
              {activeRequest.question}
            </h1>
            <p className="mt-1 font-mono text-xs text-[#9CA3AF]">
              Click any velvet-graphite plate to flip 180&deg; for full text &amp;
              tribunal rationale.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="mr-1 h-3.5 w-3.5 text-[#D4AF37]" />
            {tabs.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    playClick();
                    setFilter(tab.key);
                  }}
                  className={`relative rounded-sm px-3.5 py-1.5 font-mono text-xs font-semibold transition cursor-pointer ${
                    active ? "text-[#06070A]" : "text-[#9CA3AF] hover:text-[#F5F5F7]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dossier-route-filter-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-sm bg-gradient-to-r from-[#D4AF37] to-[#E8C96D]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {!analysis && (
          <div className="mt-5 flex flex-col gap-3 rounded-sm border border-[#D4AF37]/30 bg-[#06070A]/85 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-[#9CA3AF]">
              <strong className="text-[#F5F5F7]">No decree locked yet.</strong>{" "}
              Execute the Nexa Demo in 1 click or enter the Verdict Chamber to
              classify all 30 records.
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => void runNexaDemo()}
                disabled={isScanning}
                className="gold-shimmer-btn inline-flex items-center gap-1.5 rounded-sm border border-[#D4AF37]/80 bg-[#D4AF37] px-4 py-2 font-mono text-xs font-bold uppercase text-[#06070A] transition hover:bg-[#E8C96D] disabled:opacity-60 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{isScanning ? "Evaluating..." : "Run Nexa Demo"}</span>
              </button>
              <Link
                href="/analyze"
                className="cw-tag inline-flex items-center gap-1 font-mono text-xs"
              >
                <span>Verdict Chamber</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 30 Click-Only Forge-Steel Flip Plates */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {filteredDocs.length === 0 ? (
            <motion.div
              key="empty-archive"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="steel-plate col-span-full p-8 text-center font-mono text-sm text-[#94A3B8]"
            >
              No records match this archive filter.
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

              const plateVariant = isCited
                ? "steel-plate-emerald"
                : isSuperseded || isTrap
                  ? "steel-plate-gold"
                  : "";

              const reasonText = isCited
                ? classified?.notes ||
                  `Locked as minimal proof (${AUTHORITY_LABELS[classified?.authorityType ?? "official_record"]}).`
                : isSuperseded
                  ? classified?.supersededBy
                    ? `Pruned: superseded by ${classified.supersededBy}.`
                    : "Pruned: superseded by a higher-authority record."
                  : isTrap
                    ? `Pruned: ${AUTHORITY_LABELS[classified!.authorityType]} ignored by authority hierarchy.`
                    : classified?.notes ||
                      "Background/noise record collapsed from minimal proof set.";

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
                        className={`flip-front steel-plate steel-rivets ${plateVariant} border-trace flex flex-col justify-between p-5 ${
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
                                <span className="rounded bg-[#10B981] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#050810]">
                                  PROOF LOCKED
                                </span>
                              )}
                              {isSuperseded && (
                                <span className="rounded border border-[#F43F5E]/50 bg-[#F43F5E]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FB7185]">
                                  PRUNED
                                </span>
                              )}
                              {!isSuperseded && isTrap && (
                                <span className="rounded border border-[#F59E0B]/60 bg-[#F59E0B]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FDE047]">
                                  TRAP
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-2">
                            <span className="cw-tag py-0.5 px-2 font-mono text-[10px]">
                              {classified
                                ? AUTHORITY_LABELS[classified.authorityType]
                                : "Neutral Reality"}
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

                        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#F59E0B]">
                          <RotateCw className="h-3 w-3" />
                          <span>Click to flip plate</span>
                        </div>
                      </div>

                      {/* Back Face */}
                      <div
                        className={`flip-back steel-plate steel-rivets ${plateVariant} flex flex-col justify-between p-5`}
                      >
                        <div className="flex items-center justify-between border-b border-[#F59E0B]/25 pb-2">
                          <span className="font-mono text-xs font-bold text-[#38BDF8]">
                            {doc.id} // ARCHIVE RECORD
                          </span>
                          <span className="font-mono text-[10px] text-[#94A3B8]">
                            Click to return
                          </span>
                        </div>

                        <div className="my-2 max-h-24 overflow-y-auto pr-1 text-xs leading-relaxed text-[#F8FAFC]">
                          {doc.text}
                        </div>

                        <div className="rounded border border-[#F59E0B]/25 bg-[#050810]/90 p-2.5 text-[11px] text-[#CBD5E1]">
                          <strong className="font-mono text-[#FDE047]">DECREE:</strong>{" "}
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
