"use client";

import React, { useState } from "react";
import { FileJson, Play, Sparkles, X } from "lucide-react";
import type { ContextWarTestCase } from "@/data/testCases";
import type { ContextWarRequest } from "@/types/contextWar";

export interface CaseControlsProps {
  presets: ContextWarTestCase[];
  activeCaseId: string;
  activeRequest: ContextWarRequest;
  isCustomCase: boolean;
  isAnalyzing: boolean;
  onSelectPreset: (testCase: ContextWarTestCase) => void;
  onLoadCustomCase: (customCase: ContextWarRequest) => void;
  onAnalyze: () => void;
}

const SHORT_LABELS: Record<string, string> = {
  "case-01-nexa-asha-demo": "Nexa Demo",
  "case-02-correction-ineligible-to-eligible": "Correction Flip (+)",
  "case-03-correction-eligible-to-ineligible": "Correction Flip (-)",
  "case-04-single-disqualifier-minimal": "Disqualifier (2-ID)",
  "case-05-draft-policy-trap": "Draft Trap",
  "case-06-informal-email-trap": "Email Trap",
  "case-07-missing-required-record": "Missing Record",
  "case-08-equal-authority-conflict": "Authority Conflict",
  "case-09-superseded-policy-version": "Superseded Policy",
  "case-10-single-disqualifier-income-cap": "Income Cap",
  "case-11-missing-medical-clearance": "Missing Clearance",
  "case-12-correction-and-draft-combo": "Combined Traps",
};

export function CaseControls({
  presets,
  activeCaseId,
  activeRequest,
  isCustomCase,
  isAnalyzing,
  onSelectPreset,
  onLoadCustomCase,
  onAnalyze,
}: CaseControlsProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);

  const handleOpenModal = () => {
    setJsonInput(JSON.stringify(activeRequest, null, 2));
    setJsonError(null);
    setModalOpen(true);
  };

  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonInput) as Partial<ContextWarRequest>;
      if (typeof parsed.case_id !== "string" || !parsed.case_id.trim()) {
        throw new Error("JSON must include a non-empty 'case_id' string.");
      }
      if (typeof parsed.question !== "string" || !parsed.question.trim()) {
        throw new Error("JSON must include a non-empty 'question' string.");
      }
      if (!Array.isArray(parsed.documents) || parsed.documents.length === 0) {
        throw new Error("JSON must include a non-empty 'documents' array.");
      }
      for (const doc of parsed.documents) {
        if (!doc || typeof doc.id !== "string" || typeof doc.text !== "string") {
          throw new Error("Each document must have string 'id' and 'text' fields.");
        }
      }
      onLoadCustomCase({
        case_id: parsed.case_id,
        question: parsed.question,
        documents: parsed.documents,
      });
      setModalOpen(false);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : "Invalid JSON payload.");
    }
  };

  return (
    <section className="neu-surface flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#2563EB]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Preset Case Deck</span>
              {isCustomCase && (
                <span className="rounded-full bg-[#F59E0B]/15 px-2 py-0.5 text-[10px] font-bold text-[#D97706]">
                  CUSTOM JSON
                </span>
              )}
            </div>
            <h2 className="font-display text-base font-bold text-[#18181B]">
              {activeRequest.question}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleOpenModal}
              className="neu-button inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#18181B]"
            >
              <FileJson className="h-4 w-4 text-[#8B5CF6]" />
              <span>Paste Custom JSON</span>
            </button>

            <button
              type="button"
              onClick={onAnalyze}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#10B981]/30 transition hover:bg-[#059669] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{isAnalyzing ? "Analyzing..." : "Analyze Case"}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {presets.map((preset) => {
            const isActive = !isCustomCase && preset.case_id === activeCaseId;
            const label = SHORT_LABELS[preset.case_id] ?? preset.title;
            return (
              <button
                key={preset.case_id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "neu-pill-pressed text-[#2563EB]"
                    : "neu-button text-[#52525B] hover:text-[#18181B]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/25 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Paste Custom Case JSON"
        >
          <div className="glass-panel w-full max-w-2xl p-6 animate-fade-slide">
            <div className="flex items-center justify-between border-b border-zinc-200/70 pb-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#18181B]">
                  Paste Custom Case JSON
                </h3>
                <p className="text-xs text-[#52525B]">
                  Provide a packet with <code>case_id</code>, <code>question</code>, and{" "}
                  <code>documents</code> (<code>{`{ id, text }`}</code>).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="neu-button p-2 text-[#52525B] hover:text-[#18181B]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              rows={14}
              spellCheck={false}
              className="mt-4 w-full rounded-xl border border-white/90 bg-[#FFFBF2]/95 p-3 font-mono text-xs text-[#18181B] shadow-inner focus:border-[#2563EB] focus:outline-none"
            />

            {jsonError && (
              <p className="mt-2 text-xs font-semibold text-[#FF5A5F]">{jsonError}</p>
            )}

            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="neu-button px-4 py-2 text-xs font-semibold text-[#52525B]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyJson}
                className="rounded-xl bg-[#2563EB] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] cursor-pointer"
              >
                Load Custom Packet
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
