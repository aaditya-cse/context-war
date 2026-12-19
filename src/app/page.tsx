"use client";

import React, { useState } from "react";
import { MotionConfig } from "framer-motion";
import { ExternalLink, Terminal } from "lucide-react";
import { BootSequence } from "@/components/BootSequence";
import { CaseControls } from "@/components/CaseControls";
import { CircuitBackground } from "@/components/CircuitBackground";
import { DecisionClayCard } from "@/components/DecisionClayCard";
import { HeroBanner } from "@/components/HeroBanner";
import { ReasoningTerminal } from "@/components/ReasoningTerminal";
import { RecordDossier } from "@/components/RecordDossier";
import { TEST_CASES, type ContextWarTestCase } from "@/data/testCases";
import type { AnalysisResult, ContextWarRequest } from "@/types/contextWar";

const NAV_LINKS = [
  { label: "Overview", href: "#overview" },
  { label: "Presets", href: "#presets" },
  { label: "Terminal", href: "#terminal" },
  { label: "Dossier", href: "#dossier" },
  { label: "Score", href: "#score" },
  { label: "API", href: "#api" },
];

export default function ContextWarCommandDesk() {
  const [activePreset, setActivePreset] = useState<ContextWarTestCase | null>(
    TEST_CASES[0]
  );
  const [activeRequest, setActiveRequest] = useState<ContextWarRequest>({
    case_id: TEST_CASES[0].case_id,
    question: TEST_CASES[0].question,
    documents: TEST_CASES[0].documents,
  });
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [openModalSignal, setOpenModalSignal] = useState(0);

  const runAnalysisFor = async (payload: ContextWarRequest) => {
    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as AnalysisResult & { error?: string };
      if (!response.ok) {
        throw new Error(data.error || `Analysis failed with status ${response.status}.`);
      }

      setAnalysis(data);
      if (data.evidence.length > 0) {
        setSelectedId(data.evidence[0]);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to analyze case packet."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectPreset = (preset: ContextWarTestCase) => {
    setActivePreset(preset);
    setActiveRequest({
      case_id: preset.case_id,
      question: preset.question,
      documents: preset.documents,
    });
    setAnalysis(null);
    setSelectedId(null);
    setErrorMessage(null);
  };

  const handleLoadCustomCase = (customCase: ContextWarRequest) => {
    setActivePreset(null);
    setActiveRequest(customCase);
    setAnalysis(null);
    setSelectedId(null);
    setErrorMessage(null);
  };

  const handleRunNexaDemo = () => {
    const demo = TEST_CASES[0];
    const req: ContextWarRequest = {
      case_id: demo.case_id,
      question: demo.question,
      documents: demo.documents,
    };
    setActivePreset(demo);
    setActiveRequest(req);
    setAnalysis(null);
    setSelectedId(null);
    void runAnalysisFor(req);
  };

  const handleViewApiSpec = () => {
    document.getElementById("api")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-hidden text-[#F8FAFC]">
        {/* Living Arctic PCB Circuit Grid Background */}
        <CircuitBackground isScanning={isAnalyzing} />

        {/* Skippable ~1.3s Terminal Boot Intro */}
        <BootSequence />

        {/* Sticky Frosted Arctic Glass Navbar */}
        <header className="sticky top-0 z-40 border-b border-sky-300/15 bg-slate-950/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <a href="#overview" className="flex items-center gap-2.5 shrink-0">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-300/35 bg-sky-500/20 font-mono text-xs font-extrabold tracking-tight text-[#38BDF8] shadow-sm shadow-sky-500/20">
                CW
              </span>
              <span className="font-display text-base font-bold tracking-tight text-[#F8FAFC]">
                Context War
              </span>
            </a>

            <nav
              aria-label="Primary navigation"
              className="hidden items-center gap-6 md:flex"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="cw-nav-link text-xs font-semibold text-[#CBD5E1] transition-colors hover:text-[#F8FAFC]"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <a
              href="https://github.com/aaditya-cse/context-war"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/35 bg-sky-500/15 px-4 py-2 text-xs font-bold text-[#7DD3FC] transition hover:bg-sky-500/25 hover:text-[#F8FAFC] shrink-0"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        <main className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          {/* Arctic Glass Hero */}
          <HeroBanner
            isAnalyzing={isAnalyzing}
            onRunNexaDemo={handleRunNexaDemo}
            onOpenCustomJson={() => setOpenModalSignal((s) => s + 1)}
            onViewApiSpec={handleViewApiSpec}
          />

          {/* Case Controls & Custom Input */}
          <section id="presets">
            <CaseControls
              presets={TEST_CASES}
              activeCaseId={activeRequest.case_id}
              activeRequest={activeRequest}
              isCustomCase={activePreset === null}
              isAnalyzing={isAnalyzing}
              openModalSignal={openModalSignal}
              onSelectPreset={handleSelectPreset}
              onLoadCustomCase={handleLoadCustomCase}
              onAnalyze={() => void runAnalysisFor(activeRequest)}
            />
          </section>

          {/* Decision Verdict Banner & Score Breakdown */}
          <section id="score">
            <DecisionClayCard
              analysis={analysis}
              activePreset={activePreset}
              selectedId={selectedId}
              errorMessage={errorMessage}
              isAnalyzing={isAnalyzing}
              onSelectRecord={setSelectedId}
            />
          </section>

          {/* Live Thought-Trace Reasoning Terminal (Replacing 3D Vault) */}
          <section id="terminal" className="cw-card cw-card-ice p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-sky-300/15 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#38BDF8]" />
                <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                  Live Reasoning Terminal
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="cw-tag font-mono text-[11px]">
                  {activeRequest.documents.length} Records
                </span>
                <span className="cw-tag text-[11px]">Circuit Grid Telemetry</span>
                {selectedId && (
                  <span className="cw-tag font-mono text-[11px]">
                    Selected: {selectedId}
                  </span>
                )}
              </div>
            </div>

            <ReasoningTerminal
              documents={activeRequest.documents}
              analysis={analysis}
              selectedId={selectedId}
              isAnalyzing={isAnalyzing}
              errorMessage={errorMessage}
              onSelectRecord={setSelectedId}
            />
          </section>

          {/* 30-Record Dossier & Authority Breakdown */}
          <section id="dossier">
            <RecordDossier
              documents={activeRequest.documents}
              analysis={analysis}
              selectedId={selectedId}
              onSelectRecord={setSelectedId}
            />
          </section>

          {/* Hackathon API Spec Quick Reference */}
          <section id="api" className="cw-card cw-card-ice p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#38BDF8]" />
                <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                  API Specification
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="cw-tag font-mono">POST /api/context-war</span>
                <span className="cw-tag font-mono">POST /api/analyze</span>
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
              Send{" "}
              <code className="font-mono font-semibold text-[#F8FAFC]">
                {`{ case_id, question, documents }`}
              </code>{" "}
              to{" "}
              <code className="font-mono font-semibold text-[#38BDF8]">
                POST /api/context-war
              </code>{" "}
              to receive strictly{" "}
              <code className="font-mono font-semibold text-[#F8FAFC]">
                {`{ decision, evidence }`}
              </code>{" "}
              validated by the 3-stage guardrail.
            </p>
          </section>
        </main>

        {/* Arctic Glass Footer */}
        <footer className="relative z-10 mt-10 w-full border-t border-sky-300/15 bg-slate-950/75 text-[#F8FAFC] backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="space-y-1">
              <div className="font-display text-sm font-bold tracking-tight text-[#F8FAFC]">
                Context War — Prove. Cite. Decide.
              </div>
              <p className="text-xs text-[#94A3B8]">
                Live Reasoning Terminal · Circuit Grid · Deterministic Guardrail
              </p>
            </div>

            <nav
              aria-label="Footer links"
              className="flex flex-wrap items-center gap-5 text-xs font-semibold"
            >
              <a
                href="https://github.com/aaditya-cse/context-war"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#CBD5E1] underline underline-offset-4 transition hover:text-[#38BDF8]"
              >
                GitHub Repo
              </a>
              <a
                href="#api"
                className="text-[#CBD5E1] underline underline-offset-4 transition hover:text-[#38BDF8]"
              >
                Live API Endpoint
              </a>
              <a
                href="https://github.com/aaditya-cse/context-war/blob/main/PROMPTS.md"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#CBD5E1] underline underline-offset-4 transition hover:text-[#38BDF8]"
              >
                PROMPTS.md
              </a>
              <a
                href="#overview"
                className="text-[#CBD5E1] underline underline-offset-4 transition hover:text-[#38BDF8]"
              >
                Back to Top
              </a>
            </nav>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
