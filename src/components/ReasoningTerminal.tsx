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
    badge: "border-[#10B981]/50 bg-[#10B981]/15 text-[#34D399]",
    label: "ELIGIBLE",
  },
  ineligible: {
    hex: "#E11D48",
    badge: "border-[#E11D48]/50 bg-[#E11D48]/15 text-[#FB7185]",
    label: "INELIGIBLE",
  },
  insufficient_info: {
    hex: "#F59E0B",
    badge: "border-[#F59E0B]/55 bg-[#F59E0B]/15 text-[#FDE047]",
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
        tone: "text-[#CBD5E1]",
      },
      {
        step: "[02/04]",
        tag: "AUTHORITY",
        text: `Pruned ${trapRecords.length} superseded/draft trap(s) ${supersededNote}`,
        tone: "text-[#FDE047]",
      },
      {
        step: "[03/04]",
        tag: "CONFLICT",
        text: "Evaluated disqualifiers, missing facts & equal-authority collisions",
        tone: "text-[#94A3B8]",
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
              : "text-[#FDE047]",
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
        dot: "bg-[#38BDF8] shadow-[0_0_10px_#38BDF8] animate-pulse",
        text: "text-[#38BDF8]",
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
                ? "bg-[#10B981] shadow-[0_0_10px_#10B981]"
                : analysis.decision === "ineligible"
                  ? "bg-[#F43F5E] shadow-[0_0_10px_#F43F5E]"
                  : "bg-[#F59E0B] shadow-[0_0_10px_#F59E0B]",
            text:
              analysis.decision === "eligible"
                ? "text-[#34D399]"
                : analysis.decision === "ineligible"
                  ? "text-[#FB7185]"
                  : "text-[#FDE047]",
          }
        : {
            label: "STANDBY",
            dot: "bg-[#64748B]",
            text: "text-[#94A3B8]",
          };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded border border-[#F59E0B]/25 bg-[#050810]/95">
        {/* Terminal Chrome Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F59E0B]/20 bg-[#0A101D] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span className="font-mono text-[11px] font-semibold tracking-wider text-[#F5F5F7]">
              atelier://decree-stream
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
        <div className="relative h-1 w-full overflow-hidden bg-[#0A101D]">
          {isAnalyzing && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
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
              <div className="text-[#CBD5E1]">
                <span className="text-[#38BDF8]">[01/04] INGEST     ::</span> Parsing{" "}
                {documents.length} reality records...
              </div>
              <div className="text-[#FDE047]">
                <span className="text-[#F59E0B]">[02/04] AUTHORITY  ::</span> Pruning
                drafts, rumors &amp; superseded decrees
                <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#F59E0B]" />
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
                    <span className="shrink-0 font-bold text-[#F59E0B]">
                      {line.step} {line.tag.padEnd(10, "\u00A0")} ::
                    </span>
                    <span className="break-words">{line.text}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div className="pt-1 text-[#64748B]">
                $ decree sealed
                <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#FDE047]" />
              </div>
            </>
          ) : (
            <div className="space-y-1.5 text-[#94A3B8]">
              <div>$ tribunal standby — {documents.length} realities loaded</div>
              <div>
                $ awaiting <span className="text-[#FDE047]">Execute Verdict</span> command
                <span className="cw-cursor ml-1.5 inline-block h-3.5 w-2 translate-y-0.5 bg-[#38BDF8]" />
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
            <div className="rounded border border-[#F59E0B]/25 bg-[#050810]/85 p-4">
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
                        ? "border-[#FDE047] bg-gradient-to-r from-[#F59E0B] to-[#FDE047] text-[#050810]"
                        : "border-[#38BDF8]/40 bg-[#38BDF8]/12 text-[#38BDF8] hover:border-[#F59E0B]/60 hover:text-[#FDE047]"
                    }`}
                  >
                    <span>{id}</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded border border-[#F59E0B]/25 bg-[#050810]/85 p-4">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FB7185]">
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
                          ? "border-[#F43F5E] bg-[#F43F5E]/30 text-[#F8FAFC]"
                          : "border-[#F43F5E]/35 bg-[#F43F5E]/10 text-[#FB7185] hover:bg-[#F43F5E]/20"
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
