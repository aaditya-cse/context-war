"use client";

import React, { useState } from "react";
import { Play, ShieldCheck, Terminal } from "lucide-react";
import { TEST_CASES } from "@/data/testCases";

const DEMO_PAYLOAD = {
  case_id: TEST_CASES[0].case_id,
  question: TEST_CASES[0].question,
  documents: TEST_CASES[0].documents,
};

export default function ProtocolSpecPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [rawResponse, setRawResponse] = useState<string | null>(null);

  const handleLiveApiProbe = async () => {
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
      <section className="steel-plate steel-rivets steel-plate-emerald p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-crest text-xs font-bold uppercase tracking-[0.2em] text-[#34D399]">
              <Terminal className="h-4 w-4" />
              <span>PROTOCOL SPEC // LIVE API PROBE</span>
            </div>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#F3F5F2]">
              POST /api/context-war
            </h1>
            <p className="mt-1 text-xs text-[#B4B9B3]">
              Returns strictly{" "}
              <code className="font-mono font-bold text-[#34D399]">
                {`{ decision, evidence }`}
              </code>{" "}
              enforced by the deterministic Stage 3 Guardrail.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleLiveApiProbe()}
            disabled={isLoading}
            className="cw-pulse-sovereign border-trace inline-flex items-center gap-2 rounded bg-[#1D761C] px-5 py-2.5 font-mono text-xs font-extrabold uppercase tracking-wider text-[#F3F5F2] transition hover:bg-[#238E22] disabled:opacity-60 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{isLoading ? "Probing..." : "Live API Probe"}</span>
          </button>
        </div>
      </section>

      {/* Live Response Output */}
      {(statusCode !== null || rawResponse !== null) && (
        <section className="steel-plate steel-rivets steel-plate-emerald p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#585855]/45 pb-3">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#34D399]">
              Live Probe Telemetry
            </span>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span
                className={`rounded border px-3 py-0.5 font-bold ${
                  statusCode === 200
                    ? "border-[#34D399]/50 bg-[#1D761C]/30 text-[#34D399]"
                    : "border-[#F43F5E]/50 bg-[#F43F5E]/20 text-[#FB7185]"
                }`}
              >
                HTTP {statusCode}
              </span>
              {latencyMs !== null && (
                <span className="cw-tag font-mono text-[11px]">{latencyMs} ms</span>
              )}
            </div>
          </div>

          <pre className="mt-4 overflow-x-auto rounded border border-[#585855]/50 bg-[#070908] p-4 font-mono text-xs text-[#F3F5F2]">
            {rawResponse}
          </pre>
        </section>
      )}

      {/* Request & Response Schema */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="steel-plate steel-rivets p-6">
          <h2 className="font-display text-base font-bold text-[#F3F5F2]">
            Request Payload
          </h2>
          <pre className="mt-3 overflow-x-auto rounded border border-[#585855]/45 bg-[#070908] p-4 font-mono text-xs text-[#B4B9B3]">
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

        <section className="steel-plate steel-rivets steel-plate-emerald p-6">
          <h2 className="font-display text-base font-bold text-[#F3F5F2]">
            Strict Response Schema
          </h2>
          <pre className="mt-3 overflow-x-auto rounded border border-[#585855]/45 bg-[#070908] p-4 font-mono text-xs text-[#34D399]">
{`{
  "decision": "eligible",
  "evidence": ["D1", "D3", "D5"]
}`}
          </pre>
          <p className="mt-3 text-xs leading-relaxed text-[#B4B9B3]">
            Note: <code className="font-mono text-[#34D399]">POST /api/analyze</code>{" "}
            returns the extended{" "}
            <code className="font-mono text-[#F3F5F2]">AnalysisResult</code>{" "}
            consumed by the Verdict Chamber and Iron Archive.
          </p>
        </section>
      </div>

      {/* Scoring Formula & Zero-Point Guardrails */}
      <section className="steel-plate steel-rivets steel-plate-bronze p-6">
        <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#B48A4E]">
          <ShieldCheck className="h-4 w-4" />
          <span>Scoring Formula &amp; Guardrail Rules</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded border border-[#585855]/45 bg-[#070908] p-4">
            <div className="font-mono text-xs font-bold text-[#34D399]">
              Formula
            </div>
            <div className="mt-1 font-mono text-base font-bold text-[#F3F5F2]">
              Total = Decision (40) + 120 * M / (S + E)
            </div>
            <p className="mt-2 text-xs text-[#B4B9B3]">
              Where <strong>M</strong> = matching proof IDs, <strong>S</strong> =
              submitted count, and <strong>E</strong> = expected minimal proof count.
            </p>
          </div>

          <div className="rounded border border-[#F43F5E]/35 bg-[#070908] p-4">
            <div className="font-mono text-xs font-bold text-[#FB7185]">
              Zero-Point Violations
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#B4B9B3]">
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
