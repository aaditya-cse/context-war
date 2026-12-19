"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Box, ExternalLink, Terminal } from "lucide-react";
import { CaseControls } from "@/components/CaseControls";
import { DecisionClayCard } from "@/components/DecisionClayCard";
import { HeroBanner } from "@/components/HeroBanner";
import { RecordDossier } from "@/components/RecordDossier";
import { TEST_CASES, type ContextWarTestCase } from "@/data/testCases";
import type { AnalysisResult, ContextWarRequest } from "@/types/contextWar";

const EvidenceVault3D = dynamic(
  () => import("@/components/EvidenceVault3D").then((mod) => mod.EvidenceVault3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[420px] items-center justify-center rounded-2xl bg-[#FFFBF2] text-xs font-medium text-[#52525B]">
        Initializing 3D Evidence Vault...
      </div>
    ),
  }
);

const NAV_LINKS = [
  { label: "Overview", href: "#overview" },
  { label: "Presets", href: "#presets" },
  { label: "3D Vault", href: "#vault" },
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
    <div className="min-h-screen overflow-x-hidden text-[#18181B]">
      {/* Sticky Frosted-White Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/80 bg-white/75 backdrop-blur-xl shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <a href="#overview" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-pink-500 to-amber-500 font-mono text-xs font-extrabold tracking-tight text-white shadow-sm">
              CW
            </span>
            <span className="font-display text-base font-bold tracking-tight text-[#18181B]">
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
                className="cw-nav-link text-xs font-semibold text-[#52525B] transition-colors hover:text-[#18181B]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a
            href="https://github.com/aaditya-cse/context-war"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-500/25 transition hover:brightness-110 shrink-0"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Bold Animated Gradient Hero */}
        <HeroBanner
          isAnalyzing={isAnalyzing}
          onRunNexaDemo={handleRunNexaDemo}
          onOpenCustomJson={() => setOpenModalSignal((s) => s + 1)}
          onViewApiSpec={handleViewApiSpec}
        />

        {/* 1. Case Controls & Custom Input (2-Column Indigo & Sky Blue Cards) */}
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

        {/* 2. Decision & Score Breakdown (3-Column Card Grid + Authority Strip) */}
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

        {/* 3. 3D Evidence Vault Card (Violet 5px Top Border) */}
        <section id="vault" className="cw-card cw-card-violet p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3">
            <div className="flex items-center gap-2">
              <Box className="h-4 w-4 text-[#8B5CF6]" />
              <h2 className="font-display text-base font-bold text-[#18181B]">
                3D Evidence Vault
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="cw-tag font-mono text-[11px]">
                {activeRequest.documents.length} Records
              </span>
              <span className="cw-tag text-[11px]">Interactive 3D</span>
              {selectedId && (
                <span className="cw-tag font-mono text-[11px]">
                  Selected: {selectedId}
                </span>
              )}
            </div>
          </div>

          <div className="h-[460px] w-full overflow-hidden rounded-2xl border border-zinc-100 lg:h-[560px]">
            <EvidenceVault3D
              documents={activeRequest.documents}
              analysis={analysis}
              selectedId={selectedId}
              onSelectRecord={setSelectedId}
              isAnalyzing={isAnalyzing}
            />
          </div>
        </section>

        {/* 4. 30-Record Dossier & Authority Breakdown (Sky Blue & Pink 2-Column Grid) */}
        <section id="dossier">
          <RecordDossier
            documents={activeRequest.documents}
            analysis={analysis}
            selectedId={selectedId}
            onSelectRecord={setSelectedId}
          />
        </section>

        {/* Hackathon API Spec Quick Reference */}
        <section id="api" className="cw-card cw-card-indigo p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-[#6366F1]" />
              <h2 className="font-display text-base font-bold text-[#18181B]">
                API Specification
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="cw-tag font-mono">POST /api/context-war</span>
              <span className="cw-tag font-mono">POST /api/analyze</span>
            </div>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#52525B]">
            Send{" "}
            <code className="font-mono font-semibold text-[#18181B]">
              {`{ case_id, question, documents }`}
            </code>{" "}
            to{" "}
            <code className="font-mono font-semibold text-[#2563EB]">
              POST /api/context-war
            </code>{" "}
            to receive strictly{" "}
            <code className="font-mono font-semibold text-[#18181B]">
              {`{ decision, evidence }`}
            </code>{" "}
            validated by the 3-stage guardrail.
          </p>
        </section>
      </main>

      {/* Full-Width Gradient Footer */}
      <footer className="mt-10 w-full bg-gradient-to-r from-[#4338ca] via-[#6d28d9] to-[#be185d] text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="space-y-1">
            <div className="font-display text-sm font-bold tracking-tight">
              Context War // Minimal Proof Engine
            </div>
            <p className="text-xs text-white/80">
              3-Stage Authority Resolution · 30-Record Evidence Vault · Deterministic Guardrail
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
              className="text-white underline underline-offset-4 transition hover:text-[#fde047]"
            >
              GitHub Repo
            </a>
            <a
              href="#api"
              className="text-white underline underline-offset-4 transition hover:text-[#fde047]"
            >
              Live API Endpoint
            </a>
            <a
              href="https://github.com/aaditya-cse/context-war/blob/main/PROMPTS.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline underline-offset-4 transition hover:text-[#fde047]"
            >
              PROMPTS.md
            </a>
            <a
              href="#overview"
              className="text-white underline underline-offset-4 transition hover:text-[#fde047]"
            >
              Back to Top
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
