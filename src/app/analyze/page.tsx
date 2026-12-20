"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileJson,
  Grid3X3,
  Play,
  Radar,
  Terminal,
  X,
  XCircle,
} from "lucide-react";
import { AuthorityHierarchyStrip } from "@/components/AuthorityHierarchyStrip";
import { ReasoningTerminal } from "@/components/ReasoningTerminal";
import { ScoreGaugeSVG } from "@/components/ScoreGaugeSVG";
import { useCaseContext } from "@/context/CaseContext";
import { TEST_CASES } from "@/data/testCases";
import type { ClassifiedDocumentRecord, ContextWarRequest, Decision } from "@/types/contextWar";

const SHORT_LABELS: Record<string, string> = {
  "case-01-nexa-asha-demo": "Nexa Demo",
  "case-02-correction-ineligible-to-eligible": "Correction Flip (+)",
  "case-03-correction-eligible-to-ineligible": "Correction Flip (-)",
  "case-04-single-disqualifier-minimal": "Single Disqualifier",
  "case-05-draft-policy-trap": "Draft Trap",
  "case-06-informal-email-trap": "Email Trap",
  "case-07-missing-required-record": "Missing Record",
  "case-08-equal-authority-conflict": "Conflict",
  "case-09-superseded-policy-version": "Superseded Policy",
  "case-10-single-disqualifier-income-cap": "Income Cap",
  "case-11-missing-medical-clearance": "Missing Clearance",
  "case-12-correction-and-draft-combo": "Combined Traps",
};

const SEAL_META: Record<
  Decision,
  { label: string; plateClass: string; badgeClass: string; icon: React.ReactNode }
> = {
  eligible: {
    label: "ELIGIBLE",
    plateClass: "steel-plate-emerald",
    badgeClass: "border-[#10B981]/60 bg-[#10B981]/20 text-[#34D399]",
    icon: <CheckCircle2 className="h-4 w-4 text-[#34D399]" />,
  },
  ineligible: {
    label: "INELIGIBLE",
    plateClass: "steel-plate-crimson",
    badgeClass: "border-[#F43F5E]/60 bg-[#F43F5E]/20 text-[#FB7185]",
    icon: <XCircle className="h-4 w-4 text-[#F43F5E]" />,
  },
  insufficient_info: {
    label: "INSUFFICIENT INFO",
    plateClass: "steel-plate-gold",
    badgeClass: "border-[#F59E0B]/65 bg-[#F59E0B]/20 text-[#FDE047]",
    icon: <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />,
  },
};

export default function VerdictChamberPage() {
  const {
    activePreset,
    activeRequest,
    analysis,
    selectedId,
    isScanning,
    errorMessage,
    lastScore,
    selectPreset,
    loadCustomCase,
    analyzeCase,
    setSelectedId,
  } = useCaseContext();

  const spotlightRef = useRef<HTMLElement>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [customQuestion, setCustomQuestion] = useState(activeRequest.question);
  const [jsonInput, setJsonInput] = useState(JSON.stringify(activeRequest, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    setCustomQuestion(activeRequest.question);
    setJsonInput(JSON.stringify(activeRequest, null, 2));
    setJsonError(null);
  }, [activeRequest]);

  // Close Custom JSON modal on Escape for keyboard accessibility
  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  const citedSet = useMemo(() => new Set(analysis?.evidence ?? []), [analysis]);
  const classifiedMap = useMemo(() => {
    const map = new Map<string, ClassifiedDocumentRecord>();
    for (const rec of analysis?.classifiedRecords ?? []) {
      map.set(rec.id, rec);
    }
    return map;
  }, [analysis]);

  const handleExecuteVerdict = () => {
    spotlightRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    void analyzeCase();
  };

  const handleLoadAndExecuteCustom = () => {
    try {
      const parsed = JSON.parse(jsonInput) as Partial<ContextWarRequest>;
      if (typeof parsed.case_id !== "string" || !parsed.case_id.trim()) {
        throw new Error("JSON must include a non-empty 'case_id' string.");
      }
      const finalQuestion = customQuestion.trim() || parsed.question;
      if (typeof finalQuestion !== "string" || !finalQuestion.trim()) {
        throw new Error("Provide a non-empty 'question' string.");
      }
      if (!Array.isArray(parsed.documents) || parsed.documents.length === 0) {
        throw new Error("JSON must include a non-empty 'documents' array.");
      }
      for (const doc of parsed.documents) {
        if (!doc || typeof doc.id !== "string" || typeof doc.text !== "string") {
          throw new Error("Each document must have string 'id' and 'text' fields.");
        }
      }
      setJsonError(null);
      const customReq: ContextWarRequest = {
        case_id: parsed.case_id,
        question: finalQuestion,
        documents: parsed.documents,
      };
      loadCustomCase(customReq);
      setModalOpen(false);
      spotlightRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      void analyzeCase(customReq, null);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : "Invalid JSON payload.");
    }
  };

  return (
    <div className="space-y-6">
      {/* ABOVE-THE-FOLD VERDICT CHAMBER SPOTLIGHT */}
      <section
        ref={spotlightRef}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        aria-label="Verdict Chamber Spotlight"
      >
        {/* Left: Verdict Seal Pedestal + Animated Score Ring */}
        <div
          className={`steel-plate steel-rivets ${
            analysis ? SEAL_META[analysis.decision].plateClass : "steel-plate-gold"
          } flex flex-col justify-between p-6 lg:col-span-5`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F59E0B]/20 pb-3">
            <span className="font-crest text-xs font-bold tracking-[0.2em] text-[#FDE047]">
              VERDICT SEAL PEDESTAL
            </span>
            {analysis ? (
              <span
                key={`seal-${analysis.decision}-${analysis.evidence.join(",")}`}
                className={`animate-seal-slam inline-flex items-center gap-1.5 rounded border-2 px-3 py-1 font-mono text-xs font-extrabold tracking-widest ${
                  SEAL_META[analysis.decision].badgeClass
                }`}
              >
                {SEAL_META[analysis.decision].icon}
                {SEAL_META[analysis.decision].label}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded border border-[#38BDF8]/35 bg-[#050810] px-2.5 py-1 font-mono text-[11px] font-bold text-[#CBD5E1]">
                <Radar className={`h-3.5 w-3.5 text-[#38BDF8] ${isScanning ? "animate-spin" : ""}`} />
                {isScanning ? "COLLAPSING..." : "AWAITING DECREE"}
              </span>
            )}
          </div>

          <div className="my-4 space-y-3">
            <div className="font-mono text-[11px] text-[#38BDF8]">
              CASE // {activeRequest.case_id}
            </div>
            <h1 className="font-display text-lg font-bold leading-snug text-[#F8FAFC]">
              {activeRequest.question}
            </h1>

            {errorMessage && (
              <div className="rounded border border-[#F43F5E]/50 bg-[#F43F5E]/15 p-3 font-mono text-xs text-[#FB7185]">
                {errorMessage}
              </div>
            )}

            <div className="pt-1">
              <ScoreGaugeSVG
                total={lastScore ? lastScore.total : null}
                decisionScore={lastScore ? lastScore.decisionScore : 0}
                evidenceScore={lastScore ? lastScore.evidenceScore : 0}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-[#F59E0B]/20 pt-4">
            {analysis && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-mono text-[10px] font-bold uppercase text-[#94A3B8]">
                  Proofs:
                </span>
                {analysis.evidence.map((id) => (
                  <button
                    key={`seal-proof-${id}`}
                    type="button"
                    onClick={() => setSelectedId(id)}
                    className={`rounded border px-2.5 py-0.5 font-mono text-xs font-bold transition cursor-pointer ${
                      selectedId === id
                        ? "border-[#FDE047] bg-gradient-to-r from-[#F59E0B] to-[#FDE047] text-[#050810]"
                        : "border-[#38BDF8]/45 bg-[#38BDF8]/12 text-[#38BDF8]"
                    }`}
                  >
                    {id}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleExecuteVerdict}
                disabled={isScanning}
                className="cw-pulse-odin border-trace inline-flex items-center gap-2 rounded border border-[#FDE047]/80 bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#D97706] px-4 py-2 font-mono text-xs font-extrabold uppercase tracking-wider text-[#050810] transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{isScanning ? "Collapsing..." : "Execute Verdict"}</span>
              </button>

              <Link
                href="/dossier"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#38BDF8] hover:text-[#FDE047] hover:underline"
              >
                <span>Iron Archive</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right: 30-Cell Reality Collapse Matrix + Live Decree Terminal */}
        <div className="steel-plate steel-rivets steel-plate-cyan flex flex-col justify-between gap-5 p-6 lg:col-span-7">
          {/* 30-Cell Reality Collapse Matrix */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#38BDF8]/20 pb-2.5">
              <div className="flex items-center gap-2">
                <Grid3X3 className="h-4 w-4 text-[#38BDF8]" />
                <h2 className="font-crest text-xs font-bold uppercase tracking-[0.18em] text-[#F8FAFC]">
                  30-Cell Reality Collapse Matrix
                </h2>
              </div>
              <span className="font-mono text-[10px] text-[#FDE047]">
                {analysis
                  ? `${analysis.evidence.length} LOCKED // ${
                      activeRequest.documents.length - analysis.evidence.length
                    } COLLAPSED`
                  : `${activeRequest.documents.length} REALITIES ARMED`}
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
              {activeRequest.documents.map((doc, idx) => {
                const isCited = citedSet.has(doc.id);
                const rec = classifiedMap.get(doc.id);
                const isPruned = Boolean(
                  analysis &&
                    !isCited &&
                    (rec?.isSuperseded ||
                      rec?.authorityType === "draft_policy" ||
                      rec?.authorityType === "informal_message")
                );
                const isDimmed = Boolean(analysis && !isCited && !isPruned);
                const isSelected = selectedId === doc.id;

                let cellStyle =
                  "border-[#38BDF8]/25 bg-[#050810] text-[#CBD5E1] hover:border-[#F59E0B]/60";
                if (isCited && analysis) {
                  cellStyle =
                    analysis.decision === "eligible"
                      ? "border-[#10B981] bg-[#10B981]/30 text-[#F8FAFC] shadow-[0_0_12px_rgba(16,185,129,0.45)]"
                      : analysis.decision === "ineligible"
                        ? "border-[#F43F5E] bg-[#F43F5E]/30 text-[#F8FAFC] shadow-[0_0_12px_rgba(244,63,94,0.4)]"
                        : "border-[#F59E0B] bg-[#F59E0B]/30 text-[#F8FAFC] shadow-[0_0_12px_rgba(245,158,11,0.4)]";
                } else if (isPruned) {
                  cellStyle =
                    "border-[#F43F5E]/35 bg-[#140B0D] text-[#FB7185]/70 line-through opacity-60";
                } else if (isDimmed) {
                  cellStyle =
                    "border-[#1E293B] bg-[#050810]/70 text-[#64748B] opacity-55";
                }

                return (
                  <motion.button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedId(doc.id)}
                    animate={
                      isScanning
                        ? { opacity: [0.45, 1, 0.45] }
                        : { opacity: isPruned ? 0.6 : isDimmed ? 0.5 : 1 }
                    }
                    transition={
                      isScanning
                        ? { duration: 1.1, repeat: Infinity, delay: (idx % 6) * 0.1 }
                        : { duration: 0.25 }
                    }
                    title={
                      isCited
                        ? `${doc.id}: LOCKED PROOF`
                        : isPruned
                          ? `${doc.id}: PRUNED`
                          : doc.id
                    }
                    className={`rounded border py-1.5 text-center font-mono text-[11px] font-bold transition cursor-pointer ${cellStyle} ${
                      isSelected ? "ring-2 ring-[#FDE047]" : ""
                    }`}
                  >
                    {doc.id}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Live Monospace Decree Terminal */}
          <div>
            <div className="mb-2 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FDE047]">
              <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Decree Execution Log</span>
            </div>
            <ReasoningTerminal
              documents={activeRequest.documents}
              analysis={analysis}
              selectedId={selectedId}
              isAnalyzing={isScanning}
              errorMessage={errorMessage}
              onSelectRecord={setSelectedId}
            />
          </div>
        </div>
      </section>

      {/* Preset Case Pills & Custom JSON Modal Trigger */}
      <section className="steel-plate steel-rivets p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#FDE047]">
              Tribunal Case Selector
            </div>
            <p className="mt-1 text-xs text-[#CBD5E1]">
              Choose a 30-record campus reality packet or inject custom JSON.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="cw-tag font-mono text-xs"
            >
              <FileJson className="h-3.5 w-3.5 text-[#FDE047]" />
              <span>Custom JSON Packet</span>
            </button>

            <button
              type="button"
              onClick={handleExecuteVerdict}
              disabled={isScanning}
              className="border-trace inline-flex items-center gap-2 rounded border border-[#FDE047]/80 bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#D97706] px-5 py-2.5 font-mono text-xs font-extrabold uppercase tracking-wider text-[#050810] transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isScanning ? "Collapsing..." : "Execute Verdict"}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {TEST_CASES.map((preset) => {
            const isActive =
              activePreset !== null && preset.case_id === activeRequest.case_id;
            const label = SHORT_LABELS[preset.case_id] ?? preset.title;
            return (
              <button
                key={preset.case_id}
                type="button"
                onClick={() => selectPreset(preset)}
                className={
                  isActive
                    ? "rounded border border-[#FDE047] bg-[#F59E0B]/25 px-3.5 py-1.5 font-mono text-xs font-bold text-[#FDE047] cursor-pointer"
                    : "cw-tag font-mono"
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <AuthorityHierarchyStrip analysis={analysis} />

      {/* Custom JSON Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050810]/82 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Custom JSON Packet Modal"
        >
          <div className="steel-plate steel-rivets steel-plate-gold w-full max-w-2xl p-6">
            <div className="flex items-center justify-between border-b border-[#F59E0B]/25 pb-3">
              <div>
                <h3 className="font-crest text-base font-bold tracking-wider text-[#F8FAFC]">
                  INJECT CUSTOM REALITY PACKET
                </h3>
                <p className="font-mono text-xs text-[#94A3B8]">
                  Provide <code>case_id</code>, <code>question</code>, and{" "}
                  <code>documents</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cw-tag p-2"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="modal-custom-question"
                  className="block font-mono text-[11px] font-bold uppercase text-[#FDE047]"
                >
                  Question
                </label>
                <input
                  id="modal-custom-question"
                  type="text"
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  className="mt-1 w-full rounded border border-[#38BDF8]/35 bg-[#050810] px-3 py-2 text-xs text-[#F8FAFC] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-custom-json"
                  className="block font-mono text-[11px] font-bold uppercase text-[#FDE047]"
                >
                  JSON Packet
                </label>
                <textarea
                  id="modal-custom-json"
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  rows={10}
                  spellCheck={false}
                  className="mt-1 w-full rounded border border-[#38BDF8]/35 bg-[#050810] p-3 font-mono text-[11px] text-[#CBD5E1] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              {jsonError && (
                <p className="font-mono text-xs font-semibold text-[#FB7185]">
                  {jsonError}
                </p>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cw-tag font-mono"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLoadAndExecuteCustom}
                className="border-trace rounded border border-[#FDE047]/80 bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#D97706] px-5 py-2 font-mono text-xs font-bold uppercase text-[#050810] transition hover:brightness-110 cursor-pointer"
              >
                Load &amp; Execute Verdict
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
