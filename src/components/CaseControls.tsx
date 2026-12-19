"use client";

import React, { useEffect, useRef, useState } from "react";
import { FileJson, Play, Sparkles } from "lucide-react";
import type { ContextWarTestCase } from "@/data/testCases";
import type { ContextWarRequest } from "@/types/contextWar";

export interface CaseControlsProps {
  presets: ContextWarTestCase[];
  activeCaseId: string;
  activeRequest: ContextWarRequest;
  isCustomCase: boolean;
  isAnalyzing: boolean;
  openModalSignal?: number;
  onSelectPreset: (testCase: ContextWarTestCase) => void;
  onLoadCustomCase: (customCase: ContextWarRequest) => void;
  onAnalyze: () => void;
}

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

export function CaseControls({
  presets,
  activeCaseId,
  activeRequest,
  isCustomCase,
  isAnalyzing,
  openModalSignal,
  onSelectPreset,
  onLoadCustomCase,
  onAnalyze,
}: CaseControlsProps) {
  const [customQuestion, setCustomQuestion] = useState(activeRequest.question);
  const [jsonInput, setJsonInput] = useState(
    JSON.stringify(activeRequest, null, 2)
  );
  const [jsonError, setJsonError] = useState<string | null>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setCustomQuestion(activeRequest.question);
    setJsonInput(JSON.stringify(activeRequest, null, 2));
    setJsonError(null);
  }, [activeRequest]);

  useEffect(() => {
    if (openModalSignal && openModalSignal > 0) {
      editorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      editorRef.current?.focus();
    }
  }, [openModalSignal]);

  const handleApplyAndAnalyze = () => {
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
      onLoadCustomCase({
        case_id: parsed.case_id,
        question: finalQuestion,
        documents: parsed.documents,
      });
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : "Invalid JSON payload.");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Left Card (Indigo 5px Top Border): Preset Selector Pills */}
      <div className="cw-card cw-card-indigo flex flex-col justify-between p-6 cw-fade-in-up cw-delay-1">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#6366F1]">
              <Sparkles className="h-4 w-4" />
              <span>Preset Case Deck</span>
            </div>
            <span className="cw-tag font-mono text-[11px]">
              {isCustomCase ? "CUSTOM" : `${presets.length} PRESETS`}
            </span>
          </div>

          <h2 className="mt-3 font-display text-lg font-bold text-[#18181B]">
            {activeRequest.question}
          </h2>

          <p className="mt-1 font-mono text-xs text-[#52525B]">
            Case ID: {activeRequest.case_id} · {activeRequest.documents.length} records
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {presets.map((preset) => {
              const isActive = !isCustomCase && preset.case_id === activeCaseId;
              const label = SHORT_LABELS[preset.case_id] ?? preset.title;
              return (
                <button
                  key={preset.case_id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  className={
                    isActive
                      ? "inline-flex items-center rounded-full bg-gradient-to-r from-[#6366f1] to-[#ec4899] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm cursor-pointer"
                      : "cw-tag"
                  }
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4">
          <span className="text-xs text-[#52525B]">
            Click any preset or edit JSON on the right
          </span>
          <button
            type="button"
            onClick={onAnalyze}
            disabled={isAnalyzing}
            className="cw-pulse-glow inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#6366F1] px-5 py-2.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{isAnalyzing ? "Analyzing..." : "Analyze Case"}</span>
          </button>
        </div>
      </div>

      {/* Right Card (Sky Blue 5px Top Border): Custom Question & 30-Record JSON Editor */}
      <div className="cw-card cw-card-sky flex flex-col justify-between p-6 cw-fade-in-up cw-delay-2">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#0EA5E9]">
              <FileJson className="h-4 w-4" />
              <span>Custom Question &amp; 30-Record JSON</span>
            </div>
            <span className="cw-tag font-mono text-[11px]">LIVE EDITOR</span>
          </div>

          <div>
            <label
              htmlFor="cw-custom-question"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#52525B]"
            >
              Case Question
            </label>
            <input
              id="cw-custom-question"
              type="text"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-xs text-[#18181B] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cw-custom-json"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#52525B]"
            >
              Documents Packet (JSON)
            </label>
            <textarea
              id="cw-custom-json"
              ref={editorRef}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              rows={6}
              spellCheck={false}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 font-mono text-[11px] text-[#18181B] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
            />
          </div>

          {jsonError && (
            <p className="text-xs font-semibold text-[#DC2626]">{jsonError}</p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-100 pt-4">
          <button
            type="button"
            onClick={handleApplyAndAnalyze}
            className="cw-tag font-semibold"
          >
            Load Custom JSON
          </button>
          <button
            type="button"
            onClick={onAnalyze}
            disabled={isAnalyzing}
            className="cw-pulse-glow inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#6366F1] px-5 py-2.5 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{isAnalyzing ? "Analyzing..." : "Analyze Case"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
