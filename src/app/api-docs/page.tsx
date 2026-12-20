"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Play, ShieldCheck, Terminal } from "lucide-react";
import { TEST_CASES } from "@/data/testCases";

const DEMO_PAYLOAD = {
  case_id: TEST_CASES[0].case_id,
  question: TEST_CASES[0].question,
  documents: TEST_CASES[0].documents,
};

const CURL_SAMPLE_BODY = JSON.stringify(
  {
    case_id: "case-01-nexa-asha-demo",
    question: "Is Asha Verma eligible for the Nexa Systems campus placement drive?",
    documents: [
      {
        id: "D1",
        text: "Final Placement Policy (Approved by Dean of Placements): CGPA >= 7.0 and 0 active backlogs.",
      },
      {
        id: "D2",
        text: "Draft Placement Policy (v0.4 DRAFT - Unapproved): Proposed CGPA >= 7.5.",
      },
      {
        id: "D3",
        text: "Official Registrar Grade Sheet: Asha Verma holds a verified CGPA of 7.20.",
      },
      {
        id: "D5",
        text: "Official Exam Cell Backlog Ledger: Asha Verma has 0 active backlogs.",
      },
    ],
  },
  null,
  2
);

export default function ApiDocsPage() {
  const [origin, setOrigin] = useState("https://context-war-alpha.vercel.app");
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [rawResponse, setRawResponse] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const curlSnippet = `curl -X POST ${origin}/api/context-war \\
  -H "Content-Type: application/json" \\
  -d '${CURL_SAMPLE_BODY.replace(/'/g, "'\\''")}'`;

  const handleCopyCurl = async () => {
    try {
      await navigator.clipboard.writeText(curlSnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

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
      <section className="steel-plate steel-plate-gold p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 font-crest text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
              <Terminal className="h-4 w-4" />
              <span>API SPECIFICATION // LIVE PROBE</span>
            </div>
            <h1 className="font-display mt-1 text-2xl font-semibold text-[#F5F5F7]">
              POST /api/context-war
            </h1>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              Returns strictly{" "}
              <code className="font-mono font-semibold text-[#E5E7EB]">
                {`{ decision, evidence }`}
              </code>{" "}
              for campus placement eligibility verification, enforced by the
              deterministic Stage 3 Guardrail.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleLiveApiProbe()}
            disabled={isLoading}
            className="gold-shimmer-btn inline-flex items-center gap-2 rounded-sm border border-[#D4AF37]/80 bg-[#D4AF37] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#06070A] transition hover:bg-[#E8C96D] disabled:opacity-60 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{isLoading ? "Probing..." : "Run Live Probe"}</span>
          </button>
        </div>
      </section>

      {/* Live Response Output */}
      {(statusCode !== null || rawResponse !== null) && (
        <section className="steel-plate steel-plate-silver p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF37]/20 pb-3">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
              Live Probe Telemetry
            </span>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span
                className={`rounded-sm border px-3 py-0.5 font-bold ${
                  statusCode === 200
                    ? "border-[#10B981]/50 bg-[#10B981]/18 text-[#34D399]"
                    : "border-[#E11D48]/50 bg-[#E11D48]/18 text-[#FB7185]"
                }`}
              >
                HTTP {statusCode}
              </span>
              {latencyMs !== null && (
                <span className="cw-tag font-mono text-[11px]">{latencyMs} ms</span>
              )}
            </div>
          </div>

          <pre className="mt-4 overflow-x-auto rounded-sm border border-[#D4AF37]/20 bg-[#06070A] p-4 font-mono text-xs text-[#F5F5F7]">
            {rawResponse}
          </pre>
        </section>
      )}

      {/* 1-Click Copy cURL Snippet */}
      <section className="steel-plate steel-plate-gold p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F5F5F7]">
              Quick Verify (`curl`)
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-[#9CA3AF]">
              Pre-filled with live origin: <span className="text-[#D4AF37]">{origin}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyCurl()}
            className="cw-tag font-mono text-xs"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#10B981]" />
                <span className="text-[#34D399]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>Copy curl</span>
              </>
            )}
          </button>
        </div>

        <pre className="mt-3 overflow-x-auto rounded-sm border border-[#D4AF37]/20 bg-[#06070A] p-4 font-mono text-[11px] text-[#CBD5E1]">
          {curlSnippet}
        </pre>
      </section>

      {/* Request & Response Schema */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="steel-plate p-6">
          <h2 className="font-display text-base font-semibold text-[#F5F5F7]">
            Request Payload
          </h2>
          <pre className="mt-3 overflow-x-auto rounded-sm border border-[#D4AF37]/20 bg-[#06070A] p-4 font-mono text-xs text-[#CBD5E1]">
            {CURL_SAMPLE_BODY}
          </pre>
        </section>

        <section className="steel-plate steel-plate-emerald p-6">
          <h2 className="font-display text-base font-semibold text-[#F5F5F7]">
            Strict Response Schema
          </h2>
          <pre className="mt-3 overflow-x-auto rounded-sm border border-[#10B981]/30 bg-[#06070A] p-4 font-mono text-xs text-[#34D399]">
{`{
  "decision": "eligible",
  "evidence": ["D1", "D3", "D5"]
}`}
          </pre>
          <p className="mt-3 text-xs leading-relaxed text-[#9CA3AF]">
            Note: <code className="font-mono text-[#E5E7EB]">POST /api/analyze</code>{" "}
            returns the extended{" "}
            <code className="font-mono text-[#F5F5F7]">AnalysisResult</code>{" "}
            consumed by the Analyzer and 30-Record Inspector UI.
          </p>
        </section>
      </div>

      {/* Scoring Formula & Zero-Point Guardrails */}
      <section className="steel-plate steel-plate-gold p-6">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
          <ShieldCheck className="h-4 w-4" />
          <span>Scoring Formula &amp; Guardrail Rules</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-sm border border-[#D4AF37]/20 bg-[#06070A] p-4">
            <div className="font-mono text-xs font-bold text-[#E5E7EB]">
              Formula
            </div>
            <div className="mt-1 font-mono text-base font-bold text-[#F5F5F7]">
              Total = Decision (40) + 120 * M / (S + E)
            </div>
            <p className="mt-2 text-xs text-[#9CA3AF]">
              Where <strong>M</strong> = matching proof IDs, <strong>S</strong> =
              submitted count, and <strong>E</strong> = expected minimal proof count.
            </p>
          </div>

          <div className="rounded-sm border border-[#E11D48]/30 bg-[#06070A] p-4">
            <div className="font-mono text-xs font-bold text-[#FB7185]">
              Zero-Point Violations
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#9CA3AF]">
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
