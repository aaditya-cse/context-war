"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ShieldAlert, Terminal } from "lucide-react";
import type { AnalysisResult, Decision, DocumentRecord } from "@/types/contextWar";

export interface ReasoningTerminalProps {
  documents: DocumentRecord[];
  analysis: AnalysisResult | null;
  selectedId: string | null;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onSelectRecord: (id: string) => void;
}

const DECISION_COLOR: Record<Decision, { hex: string; badge: string; label: string }> = {
  eligible: {
    hex: "#10B981",
    badge: "border-[#10B981]/45 bg-[#10B981]/15 text-[#10B981]",
    label: "ELIGIBLE",
  },
  ineligible: {
    hex: "#F43F5E",
    badge: "border-[#F43F5E]/45 bg-[#F43F5E]/15 text-[#FB7185]",
    label: "INELIGIBLE",
  },
  insufficient_info: {
    hex: "#F59E0B",
    badge: "border-[#F59E0B]/45 bg-[#F59E0B]/15 text-[#FBBF24]",
    label: "INSUFFICIENT_INFO",
  },
};

export function ReasoningTerminal({
  documents,
  analysis,
  selectedId,
  isAnalyzing,
  errorMessage,
  onSelectRecord,
}: ReasoningTerminalProps) {
  const [visibleLines, setVisibleLines] = useState(0);

  const trapRecords = useMemo(
    () =>
      analysis?.classifiedRecords.filter(
        (r) =>
          r.isSuperseded ||
          r.authorityType === "draft_policy" ||
          r.authorityType === "informal_message"
      ) ?? [],
    [analysis]
  );

  const traceLines = useMemo(() => {
    if (!analysis) return [];
    const trapIds = trapRecords.map((r) => r.id);
    const supersededNote =
      trapIds.length > 0
        ? `[${trapIds.join(", ")}]`
        : "none flagged in active set";

    return [
      {
        step: "[01/04]",
        tag: "INGEST",
        text: `Parsed ${documents.length} records (${documents
          .slice(0, 1)
          .map((d) => d.id)
          .join("")}..${documents
          .slice(-1)
          .map((d) => d.id)
          .join("")}) into structured authority queue`,
        tone: "text-[#BAE6FD]",
      },
      {
        step: "[02/04]",
        tag: "AUTHORITY",
        text: `Neutralized ${trapRecords.length} superseded/draft trap(s) ${supersededNote}`,
        tone: "text-[#FBBF24]",
      },
      {
        step: "[03/04]",
        tag: "CHECK",
        text: "Verified disqualifiers, missing facts & equal-authority conflicts",
        tone: "text-[#CBD5E1]",
      },
      {
        step: "[04/04]",
        tag: "VERDICT",
        text: `Locked ${analysis.decision.toUpperCase()} -> Minimal Proof [${analysis.evidence.join(", ")}]`,
        tone:
          analysis.decision === "eligible"
            ? "text-[#10B981]"
            : analysis.decision === "ineligible"
              ? "text-[#FB7185]"
              : "text-[#FBBF24]",
      },
    ];
  }, [analysis, documents, trapRecords]);

  useEffect(() => {
    if (!analysis) {
      setVisibleLines(0);
      return;
    }

    setVisibleLines(0);
    const timers: number[] = [];
    for (let i = 1; i <= 4; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setVisibleLines(i);
        }, i * 190)
      );
    }
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [analysis]);

  const statusMeta = isAnalyzing
    ? {
        label: "SCANNING",
        dot: "bg-[#38BDF8] shadow-[0_0_10px_#38BDF8] animate-pulse",
        text: "text-[#38BDF8]",
      }
    : errorMessage
      ? {
          label: "ERROR",
          dot: "bg-[#F43F5E] shadow-[0_0_10px_#F43F5E]",
          text: "text-[#FB7185]",
        }
      : analysis
        ? {
            label: "VERDICT LOCKED",
            dot:
              analysis.decision === "eligible"
                ? "bg-[#10B981] shadow-[0_0_10px_#10B981]"
                : analysis.decision === "ineligible"
                  ? "bg-[#F43F5E] shadow-[0_0_10px_#F43F5E]"
                  : "bg-[#F59E0B] shadow-[0_0_10px_#F59E0B]",
            text:
              analysis.decision === "eligible"
                ? "text-[#10B981]"
                : analysis.decision === "ineligible"
                  ? "text-[#FB7185]"
                  : "text-[#FBBF24]",
          }
        : {
            label: "IDLE",
            dot: "bg-[#64748B]",
            text: "text-[#94A3B8]",
          };

  return (
    <div className="space-y-4">
      {/* Terminal Frame */}
      <div className="overflow-hidden rounded-2xl border border-sky-300/20 bg-slate-950/80 shadow-inner">
        {/* Terminal Chrome Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-300/15 bg-slate-900/75 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span className="font-mono text-[11px] font-bold tracking-wider text-[#BAE6FD]">
              context-war://reasoning-trace
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${statusMeta.dot}`} />
            <span className={`font-mono text-[11px] font-bold tracking-widest ${statusMeta.text}`}>
              {statusMeta.label}
            </span>
          </div>
        </div>

        {/* Scanning Progress Bar */}
        <div className="relative h-1 w-full overflow-hidden bg-slate-900">
          {isAnalyzing && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent"
              animate={{ x: ["-100%", "280%"] }}
              transition={{ duration: 1.05, repeat: Infinity, ease: "linear" }}
            />
          )}
          {!isAnalyzing && analysis && (
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: "left center",
                backgroundColor: DECISION_COLOR[analysis.decision].hex,
              }}
              className="h-full w-full"
            />
          )}
        </div>

        {/* Monospace Log Output */}
        <div className="min-h-[168px] space-y-2.5 p-5 font-mono text-xs sm:text-[13px]">
          {isAnalyzing ? (
            <>
              <div className="text-[#BAE6FD]">
                <span className="text-[#38BDF8]">[01/04] INGEST     ::</span> Parsing{" "}
                {documents.length} input records...
              </div>
              <div className="text-[#FBBF24]">
                <span className="text-[#F59E0B]">[02/04] AUTHORITY  ::</span> Ranking
                official corrections, final policies &amp; drafts
                <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#38BDF8]" />
              </div>
            </>
          ) : errorMessage ? (
            <div className="text-[#FB7185]">
              [ERR] {errorMessage}
              <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#F43F5E]" />
            </div>
          ) : analysis ? (
            <>
              <AnimatePresence initial={false}>
                {traceLines.slice(0, visibleLines).map((line) => (
                  <motion.div
                    key={line.step}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex flex-col gap-0.5 sm:flex-row sm:gap-2 ${line.tone}`}
                  >
                    <span className="shrink-0 font-bold text-[#7DD3FC]">
                      {line.step} {line.tag.padEnd(10, "\u00A0")} ::
                    </span>
                    <span className="break-words">{line.text}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div className="pt-1 text-[#64748B]">
                $ ready
                <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#38BDF8]" />
              </div>
            </>
          ) : (
            <div className="space-y-1.5 text-[#94A3B8]">
              <div>$ context-war engine standby — {documents.length} records loaded</div>
              <div>
                $ awaiting trigger (<span className="text-[#7DD3FC]">Run Nexa Demo</span>{" "}
                or <span className="text-[#7DD3FC]">Analyze Case</span>)
                <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#38BDF8]" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Proof & Neutralized Trap Quick Strip */}
      <AnimatePresence mode="wait">
        {analysis && (
          <motion.div
            key={`strip-${analysis.decision}-${analysis.evidence.join(",")}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 gap-3 md:grid-cols-2"
          >
            {/* Cited Minimal Proof IDs */}
            <div className="rounded-xl border border-sky-300/20 bg-slate-950/60 p-4">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#10B981]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Minimal Proof IDs ({analysis.evidence.length}/5)
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                    DECISION_COLOR[analysis.decision].badge
                  }`}
                >
                  {DECISION_COLOR[analysis.decision].label}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {analysis.evidence.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectRecord(id)}
                    className={`group inline-flex items-center gap-1 rounded-lg border px-3 py-1 font-mono text-xs font-bold transition cursor-pointer ${
                      selectedId === id
                        ? "border-[#38BDF8] bg-[#38BDF8] text-[#07101E]"
                        : "border-emerald-400/40 bg-emerald-500/15 text-[#10B981] hover:bg-emerald-500/25"
                    }`}
                  >
                    <span>{id}</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>

            {/* Neutralized Traps / Superseded IDs */}
            <div className="rounded-xl border border-sky-300/20 bg-slate-950/60 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FBBF24]">
                <ShieldAlert className="h-3.5 w-3.5" />
                Superseded / Draft Traps Neutralized ({trapRecords.length})
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {trapRecords.length > 0 ? (
                  trapRecords.map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => onSelectRecord(rec.id)}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold line-through transition cursor-pointer ${
                        selectedId === rec.id
                          ? "border-[#F59E0B] bg-amber-500/25 text-[#FDE68A]"
                          : "border-amber-400/30 bg-amber-950/40 text-[#FBBF24] hover:bg-amber-900/50"
                      }`}
                    >
                      {rec.id}
                    </button>
                  ))
                ) : (
                  <span className="font-mono text-xs text-[#94A3B8]">
                    No competing drafts/rumors flagged.
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
