"use client";

import React, { useState } from "react";
import { Play, ShieldCheck, Terminal } from "lucide-react";
import { TEST_CASES } from "@/data/testCases";

const DEMO_PAYLOAD = {
  case_id: TEST_CASES[0].case_id,
  question: TEST_CASES[0].question,
  documents: TEST_CASES[0].documents,
};

export default function ApiDocsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [rawResponse, setRawResponse] = useState<string | null>(null);

  const handleSendLiveTest = async () => {
    setIsLoading(true);
    const start = performance.now();

    try {
      const res = await fetch("/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(DEMO_PAYLOAD),
      });
      const elapsed = Math.round(performance.now() - start);
      const data = await res.json();
      setStatusCode(res.status);
      setLatencyMs(elapsed);
      setRawResponse(JSON.stringify(data, null, 2));
    } catch (err) {
      const elapsed = Math.round(performance.now() - start);
      setStatusCode(0);
      setLatencyMs(elapsed);
      setRawResponse(
        JSON.stringify(
          { error: err instanceof Error ? err.message : "Network error" },
          null,
          2
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="cw-card cw-card-ice p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#38BDF8]">
              <Terminal className="h-4 w-4" />
              <span>API Specification &amp; Live Tester</span>
            </div>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#F8FAFC]">
              POST /api/context-war
            </h1>
            <p className="mt-1 text-xs text-[#CBD5E1]">
              Returns strictly{" "}
              <code className="font-mono font-bold text-[#38BDF8]">
                {`{ decision, evidence }`}
              </code>{" "}
              matching the hackathon evaluation schema.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleSendLiveTest()}
            disabled={isLoading}
            className="cw-pulse-glow cw-shimmer-btn inline-flex items-center gap-2 rounded-full bg-[#38BDF8] px-5 py-2.5 text-xs font-bold text-[#07101E] transition hover:bg-[#7DD3FC] disabled:opacity-60 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{isLoading ? "Sending..." : "Send Live Test Request"}</span>
          </button>
        </div>
      </section>

      {/* Live Response Inspector */}
      {(statusCode !== null || rawResponse !== null) && (
        <section className="cw-card cw-card-emerald p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-300/15 pb-3">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#10B981]">
              Live Endpoint Response
            </span>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span
                className={`rounded-full border px-3 py-0.5 font-bold ${
                  statusCode === 200
                    ? "border-[#10B981]/45 bg-[#10B981]/15 text-[#10B981]"
                    : "border-[#F43F5E]/45 bg-[#F43F5E]/15 text-[#FB7185]"
                }`}
              >
                HTTP {statusCode}
              </span>
              {latencyMs !== null && (
                <span className="cw-tag font-mono text-[11px]">{latencyMs} ms</span>
              )}
            </div>
          </div>

          <pre className="mt-4 overflow-x-auto rounded-xl border border-sky-300/20 bg-slate-950/80 p-4 font-mono text-xs text-[#F8FAFC]">
            {rawResponse}
          </pre>
        </section>
      )}

      {/* Request & Response Spec Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="cw-card cw-card-ice p-6">
          <h2 className="font-display text-base font-bold text-[#F8FAFC]">
            Request Payload
          </h2>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-sky-300/20 bg-slate-950/75 p-4 font-mono text-xs text-[#CBD5E1]">
{`{
  "case_id": "case-01-nexa-asha-demo",
  "question": "Is Asha Verma eligible for Nexa Systems?",
  "documents": [
    { "id": "D1", "text": "Final Policy: CGPA >= 7.0 & 0 backlogs." },
    { "id": "D2", "text": "Draft Policy: Proposed CGPA >= 7.5." },
    { "id": "D3", "text": "Registrar Sheet: Asha Verma CGPA 7.20." },
    { "id": "D5", "text": "Exam Ledger: Asha Verma 0 backlogs." }
  ]
}`}
          </pre>
        </section>

        <section className="cw-card cw-card-emerald p-6">
          <h2 className="font-display text-base font-bold text-[#F8FAFC]">
            Strict Response Schema
          </h2>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-sky-300/20 bg-slate-950/75 p-4 font-mono text-xs text-[#10B981]">
{`{
  "decision": "eligible",
  "evidence": ["D1", "D3", "D5"]
}`}
          </pre>
          <p className="mt-3 text-xs leading-relaxed text-[#CBD5E1]">
            Note: <code className="font-mono text-[#38BDF8]">POST /api/analyze</code>{" "}
            returns the extended{" "}
            <code className="font-mono text-[#F8FAFC]">AnalysisResult</code>{" "}
            (including <code className="font-mono">classifiedRecords</code>,{" "}
            <code className="font-mono">supersededIds</code>, and{" "}
            <code className="font-mono">reasoningSummary</code>) for the UI.
          </p>
        </section>
      </div>

      {/* Scoring Formula & Guardrail Rules */}
      <section className="cw-card cw-card-amber p-6">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#FBBF24]">
          <ShieldCheck className="h-4 w-4" />
          <span>Scoring Formula &amp; Invalid-Response Rules</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-sky-300/20 bg-slate-950/65 p-4">
            <div className="font-mono text-xs font-bold text-[#38BDF8]">
              Formula
            </div>
            <div className="mt-1 font-mono text-base font-bold text-[#F8FAFC]">
              Total = Decision (40) + 120 * M / (S + E)
            </div>
            <p className="mt-2 text-xs text-[#CBD5E1]">
              Where <strong>M</strong> = matching proof IDs, <strong>S</strong> =
              submitted count, and <strong>E</strong> = expected minimal proof count.
            </p>
          </div>

          <div className="rounded-xl border border-rose-400/25 bg-slate-950/65 p-4">
            <div className="font-mono text-xs font-bold text-[#FB7185]">
              Zero-Point Conditions
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#CBD5E1]">
              <li>Unknown document ID not in input packet</li>
              <li>Duplicate document IDs in evidence array</li>
              <li>0 IDs or more than 5 IDs submitted</li>
              <li>Decision outside eligible | ineligible | insufficient_info</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
