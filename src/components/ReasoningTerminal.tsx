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
    hex: "#34D399",
    badge: "border-[#34D399]/50 bg-[#1D761C]/30 text-[#34D399]",
    label: "ELIGIBLE",
  },
  ineligible: {
    hex: "#F43F5E",
    badge: "border-[#F43F5E]/50 bg-[#F43F5E]/20 text-[#FB7185]",
    label: "INELIGIBLE",
  },
  insufficient_info: {
    hex: "#F59E0B",
    badge: "border-[#B48A4E]/60 bg-[#B48A4E]/20 text-[#FBBF24]",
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
        text: `Collapsed ${documents.length} realities (${documents[0]?.id ?? "D1"}..${
          documents[documents.length - 1]?.id ?? "D30"
        }) into tribunal queue`,
        tone: "text-[#D4D8D2]",
      },
      {
        step: "[02/04]",
        tag: "AUTHORITY",
        text: `Pruned ${trapRecords.length} superseded/draft trap(s) ${supersededNote}`,
        tone: "text-[#FBBF24]",
      },
      {
        step: "[03/04]",
        tag: "CONFLICT",
        text: "Evaluated disqualifiers, missing facts & equal-authority collisions",
        tone: "text-[#B4B9B3]",
      },
      {
        step: "[04/04]",
        tag: "VERDICT",
        text: `Decree Locked ${analysis.decision.toUpperCase()} -> Proofs [${analysis.evidence.join(", ")}]`,
        tone:
          analysis.decision === "eligible"
            ? "text-[#34D399]"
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
        }, i * 170)
      );
    }
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [analysis]);

  const statusMeta = isAnalyzing
    ? {
        label: "COLLAPSING REALITIES",
        dot: "bg-[#34D399] shadow-[0_0_10px_#34D399] animate-pulse",
        text: "text-[#34D399]",
      }
    : errorMessage
      ? {
          label: "BREACH / ERROR",
          dot: "bg-[#F43F5E] shadow-[0_0_10px_#F43F5E]",
          text: "text-[#FB7185]",
        }
      : analysis
        ? {
            label: "DECREE LOCKED",
            dot:
              analysis.decision === "eligible"
                ? "bg-[#34D399] shadow-[0_0_10px_#34D399]"
                : analysis.decision === "ineligible"
                  ? "bg-[#F43F5E] shadow-[0_0_10px_#F43F5E]"
                  : "bg-[#F59E0B] shadow-[0_0_10px_#F59E0B]",
            text:
              analysis.decision === "eligible"
                ? "text-[#34D399]"
                : analysis.decision === "ineligible"
                  ? "text-[#FB7185]"
                  : "text-[#FBBF24]",
          }
        : {
            label: "STANDBY",
            dot: "bg-[#585855]",
            text: "text-[#B4B9B3]",
          };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded border border-[#585855]/50 bg-[#070908]">
        {/* Terminal Chrome Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#585855]/40 bg-[#141716] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5 text-[#34D399]" />
            <span className="font-mono text-[11px] font-bold tracking-wider text-[#F3F5F2]">
              tribunal://decree-stream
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
        <div className="relative h-1 w-full overflow-hidden bg-[#141716]">
          {isAnalyzing && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-transparent via-[#34D399] to-transparent"
              animate={{ x: ["-100%", "280%"] }}
              transition={{ duration: 1.0, repeat: Infinity, ease: "linear" }}
            />
          )}
          {!isAnalyzing && analysis && (
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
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
              <div className="text-[#D4D8D2]">
                <span className="text-[#34D399]">[01/04] INGEST     ::</span> Parsing{" "}
                {documents.length} reality records...
              </div>
              <div className="text-[#FBBF24]">
                <span className="text-[#B48A4E]">[02/04] AUTHORITY  ::</span> Pruning
                drafts, rumors &amp; superseded decrees
                <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#34D399]" />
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
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex flex-col gap-0.5 sm:flex-row sm:gap-2 ${line.tone}`}
                  >
                    <span className="shrink-0 font-bold text-[#B48A4E]">
                      {line.step} {line.tag.padEnd(10, "\u00A0")} ::
                    </span>
                    <span className="break-words">{line.text}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div className="pt-1 text-[#585855]">
                $ decree sealed
                <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#34D399]" />
              </div>
            </>
          ) : (
            <div className="space-y-1.5 text-[#B4B9B3]">
              <div>$ tribunal standby — {documents.length} realities loaded</div>
              <div>
                $ awaiting <span className="text-[#34D399]">Execute Verdict</span> command
                <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#34D399]" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Proof & Pruned Traps Strip */}
      <AnimatePresence mode="wait">
        {analysis && (
          <motion.div
            key={`strip-${analysis.decision}-${analysis.evidence.join(",")}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28 }}
            className="grid grid-cols-1 gap-3 md:grid-cols-2"
          >
            <div className="rounded border border-[#585855]/45 bg-[#0A0C0B]/85 p-4">
              <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-wider text-[#34D399]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Proofs Locked ({analysis.evidence.length}/5)
                </span>
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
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
                    className={`group inline-flex items-center gap-1 rounded border px-3 py-1 font-mono text-xs font-bold transition cursor-pointer ${
                      selectedId === id
                        ? "border-[#34D399] bg-[#34D399] text-[#050606]"
                        : "border-[#34D399]/40 bg-[#152416] text-[#34D399] hover:bg-[#1D761C]/40"
                    }`}
                  >
                    <span>{id}</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded border border-[#585855]/45 bg-[#0A0C0B]/85 p-4">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#F43F5E]">
                <ShieldAlert className="h-3.5 w-3.5" />
                Pruned / Superseded ({trapRecords.length})
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {trapRecords.length > 0 ? (
                  trapRecords.map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => onSelectRecord(rec.id)}
                      className={`rounded border px-2.5 py-1 font-mono text-xs font-semibold line-through transition cursor-pointer ${
                        selectedId === rec.id
                          ? "border-[#F43F5E] bg-[#F43F5E]/30 text-[#F3F5F2]"
                          : "border-[#F43F5E]/35 bg-[#F43F5E]/10 text-[#FB7185] hover:bg-[#F43F5E]/20"
                      }`}
                    >
                      {rec.id}
                    </button>
                  ))
                ) : (
                  <span className="font-mono text-xs text-[#B4B9B3]">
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
