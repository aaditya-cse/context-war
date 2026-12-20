"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileJson,
  Play,
  Radar,
  Terminal,
  XCircle,
} from "lucide-react";
import { AuthorityHierarchyStrip } from "@/components/AuthorityHierarchyStrip";
import { ReasoningTerminal } from "@/components/ReasoningTerminal";
import { ScoreGaugeSVG } from "@/components/ScoreGaugeSVG";
import { useCaseContext } from "@/context/CaseContext";
import { TEST_CASES } from "@/data/testCases";
import type { ContextWarRequest, Decision } from "@/types/contextWar";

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

const DECISION_BADGE: Record<
  Decision,
  { label: string; badgeClass: string; borderClass: string; icon: React.ReactNode }
> = {
  eligible: {
    label: "ELIGIBLE",
    badgeClass: "border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]",
    borderClass: "cw-card-emerald",
    icon: <CheckCircle2 className="h-4 w-4 text-[#10B981]" />,
  },
  ineligible: {
    label: "INELIGIBLE",
    badgeClass: "border-[#F43F5E]/50 bg-[#F43F5E]/15 text-[#FB7185]",
    borderClass: "cw-card-crimson",
    icon: <XCircle className="h-4 w-4 text-[#F43F5E]" />,
  },
  insufficient_info: {
    label: "INSUFFICIENT INFO",
    badgeClass: "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#FBBF24]",
    borderClass: "cw-card-amber",
    icon: <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />,
  },
};

export default function LiveAnalyzerPage() {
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
  const [editorOpen, setEditorOpen] = useState(false);
  const [customQuestion, setCustomQuestion] = useState(activeRequest.question);
  const [jsonInput, setJsonInput] = useState(JSON.stringify(activeRequest, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    setCustomQuestion(activeRequest.question);
    setJsonInput(JSON.stringify(activeRequest, null, 2));
    setJsonError(null);
  }, [activeRequest]);

  const handleAnalyzeClick = () => {
    spotlightRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    void analyzeCase();
  };

  const handleLoadAndAnalyzeCustom = () => {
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
      setEditorOpen(false);
      spotlightRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      void analyzeCase(customReq, null);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : "Invalid JSON payload.");
    }
  };

  const isVerdictFlipped = Boolean(analysis && !isScanning);

  return (
    <div className="space-y-6">
      {/* ABOVE-THE-FOLD RESULT SPOTLIGHT: 3D Flipping Verdict Card + Live Reasoning Terminal */}
      <section
        ref={spotlightRef}
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        aria-label="Result spotlight"
      >
        {/* Left: 3D Flipping Verdict Card */}
        <div className="lg:col-span-5">
          <div
            className={`flip-card h-full min-h-[360px] w-full ${
              isVerdictFlipped ? "flipped" : ""
            }`}
          >
            <div className="flip-inner min-h-[360px]">
              {/* Front Face: Standby / Animated SCANNING... Laser Pulse */}
              <div className="flip-front cw-card cw-card-ice flex flex-col justify-between overflow-hidden p-6">
                {isScanning && (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent shadow-[0_0_16px_#38BDF8]"
                    animate={{ y: [0, 340, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}

                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
                    {isScanning ? "SCANNING PACKET..." : "VERDICT LOCK"}
                  </span>
                  <Radar
                    className={`h-5 w-5 text-[#38BDF8] ${
                      isScanning ? "animate-spin" : ""
                    }`}
                  />
                </div>

                <div className="my-auto space-y-3 py-4">
                  <div className="font-mono text-xs text-[#94A3B8]">
                    ACTIVE QUESTION // {activeRequest.case_id}
                  </div>
                  <h1 className="font-display text-xl font-bold text-[#F8FAFC]">
                    {activeRequest.question}
                  </h1>
                  {errorMessage ? (
                    <div className="rounded-xl border border-[#F43F5E]/40 bg-[#F43F5E]/10 p-3 text-xs text-[#FDA4AF]">
                      {errorMessage}
                    </div>
                  ) : (
                    <p className="text-xs leading-relaxed text-[#CBD5E1]">
                      {isScanning
                        ? `Evaluating ${activeRequest.documents.length} records through Authority Filter, Minimal Proof Selector, and Guardrail...`
                        : "Click Analyze Case below (or pick any preset) — this card flips 180° the instant the verdict locks."}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-sky-300/15 pt-4">
                  <span className="font-mono text-[11px] text-[#94A3B8]">
                    {activeRequest.documents.length} records queued
                  </span>
                  <button
                    type="button"
                    onClick={handleAnalyzeClick}
                    disabled={isScanning}
                    className="cw-pulse-glow cw-shimmer-btn inline-flex items-center gap-2 rounded-full bg-[#38BDF8] px-5 py-2.5 text-xs font-bold text-[#07101E] transition hover:bg-[#7DD3FC] disabled:opacity-60 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>{isScanning ? "Scanning..." : "Analyze Case"}</span>
                  </button>
                </div>
              </div>

              {/* Back Face: Flips 180deg to Reveal Verdict, 1-5 Proof Pills & Score Ring */}
              <div
                className={`flip-back cw-card ${
                  analysis ? DECISION_BADGE[analysis.decision].borderClass : "cw-card-ice"
                } flex flex-col justify-between p-6`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#94A3B8]">
                    VERDICT REVEAL
                  </span>
                  {analysis && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-extrabold ${
                        DECISION_BADGE[analysis.decision].badgeClass
                      }`}
                    >
                      {DECISION_BADGE[analysis.decision].icon}
                      {DECISION_BADGE[analysis.decision].label}
                    </span>
                  )}
                </div>

                <div className="my-3">
                  <ScoreGaugeSVG
                    total={lastScore ? lastScore.total : null}
                    decisionScore={lastScore ? lastScore.decisionScore : 0}
                    evidenceScore={lastScore ? lastScore.evidenceScore : 0}
                  />
                </div>

                {analysis && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 font-mono text-[10px] font-bold uppercase text-[#94A3B8]">
                        Proof:
                      </span>
                      {analysis.evidence.map((id) => (
                        <button
                          key={`flip-proof-${id}`}
                          type="button"
                          onClick={() => setSelectedId(id)}
                          className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold transition cursor-pointer ${
                            selectedId === id
                              ? "border-[#38BDF8] bg-[#38BDF8] text-[#07101E]"
                              : "border-emerald-400/45 bg-emerald-500/15 text-[#10B981]"
                          }`}
                        >
                          {id}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sky-300/15 pt-3">
                      <Link
                        href="/dossier"
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#38BDF8] hover:underline"
                      >
                        <span>Inspect All 30 Records</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={handleAnalyzeClick}
                        disabled={isScanning}
                        className="cw-tag text-[11px]"
                      >
                        Re-Run
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Reasoning Terminal */}
        <div className="cw-card cw-card-ice p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-sky-300/15 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-[#38BDF8]" />
              <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                Live Reasoning Terminal
              </h2>
            </div>
            <span className="cw-tag font-mono text-[11px]">
              {activeRequest.documents.length} Records
            </span>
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
      </section>

      {/* Preset Case Pills & Collapsible Custom JSON Editor */}
      <section className="cw-card cw-card-ice p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
              Preset Cases &amp; Custom Input
            </div>
            <p className="mt-1 text-xs text-[#CBD5E1]">
              Select a 30-record campus scenario or expand the custom JSON packet editor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setEditorOpen((o) => !o)}
              className="cw-tag font-semibold"
            >
              <FileJson className="h-3.5 w-3.5" />
              <span>{editorOpen ? "Hide Custom JSON" : "Custom JSON Editor"}</span>
              {editorOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleAnalyzeClick}
              disabled={isScanning}
              className="cw-pulse-glow cw-shimmer-btn inline-flex items-center gap-2 rounded-full bg-[#38BDF8] px-5 py-2.5 text-xs font-bold text-[#07101E] transition hover:bg-[#7DD3FC] disabled:opacity-60 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isScanning ? "Analyzing..." : "Analyze Case"}</span>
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
                    ? "inline-flex items-center rounded-full bg-[#38BDF8] px-3.5 py-1.5 text-xs font-bold text-[#07101E] shadow-sm shadow-sky-400/30 cursor-pointer"
                    : "cw-tag"
                }
              >
                {label}
              </button>
            );
          })}
        </div>

        {editorOpen && (
          <div className="mt-5 space-y-3 border-t border-sky-300/15 pt-4">
            <div>
              <label
                htmlFor="analyze-custom-question"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]"
              >
                Custom Question
              </label>
              <input
                id="analyze-custom-question"
                type="text"
                value={customQuestion}
                onChange={(e) => setCustomQuestion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-sky-300/20 bg-slate-950/75 px-3 py-2 text-xs text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="analyze-custom-json"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]"
              >
                30-Record JSON Packet
              </label>
              <textarea
                id="analyze-custom-json"
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                rows={8}
                spellCheck={false}
                className="mt-1 w-full rounded-xl border border-sky-300/20 bg-slate-950/75 p-3 font-mono text-[11px] text-[#CBD5E1] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            {jsonError && (
              <p className="text-xs font-semibold text-[#F43F5E]">{jsonError}</p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleLoadAndAnalyzeCustom}
                className="cw-shimmer-btn rounded-full bg-[#38BDF8] px-5 py-2 text-xs font-bold text-[#07101E] transition hover:bg-[#7DD3FC] cursor-pointer"
              >
                Load &amp; Analyze Custom Packet
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Authority Hierarchy Strip */}
      <AuthorityHierarchyStrip analysis={analysis} />
    </div>
  );
}
