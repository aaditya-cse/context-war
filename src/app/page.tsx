"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Scale } from "lucide-react";
import { CaseControls } from "@/components/CaseControls";
import { DecisionClayCard } from "@/components/DecisionClayCard";
import { RecordDossier } from "@/components/RecordDossier";
import { TEST_CASES, type ContextWarTestCase } from "@/data/testCases";
import type { AnalysisResult, ContextWarRequest } from "@/types/contextWar";

const EvidenceVault3D = dynamic(
  () => import("@/components/EvidenceVault3D").then((mod) => mod.EvidenceVault3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[420px] items-center justify-center rounded-2xl bg-[#F6F4EF] text-xs font-medium text-[#52525B]">
        Initializing 3D Evidence Vault...
      </div>
    ),
  }
);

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

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(activeRequest),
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

  return (
    <main className="min-h-screen bg-[#F6F4EF] px-4 py-6 text-[#18181B] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        {/* Editorial Header */}
        <header className="flex flex-col gap-2 border-b border-zinc-300/60 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#52525B]">
              <Scale className="h-4 w-4 text-[#059669]" />
              <span>Daylight Editorial Command Desk</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
              Context War — Evidence Vault
            </h1>
          </div>
          <p className="text-xs font-medium text-[#52525B]">
            Authority Hierarchy · Minimal Proof Selection · 30-Record Spatial Gallery
          </p>
        </header>

        {/* Neumorphic Case Controls */}
        <CaseControls
          presets={TEST_CASES}
          activeCaseId={activeRequest.case_id}
          activeRequest={activeRequest}
          isCustomCase={activePreset === null}
          isAnalyzing={isAnalyzing}
          onSelectPreset={handleSelectPreset}
          onLoadCustomCase={handleLoadCustomCase}
          onAnalyze={handleAnalyze}
        />

        {/* Claymorphic Decision & Score Breakdown */}
        <DecisionClayCard
          analysis={analysis}
          activePreset={activePreset}
          selectedId={selectedId}
          errorMessage={errorMessage}
          isAnalyzing={isAnalyzing}
          onSelectRecord={setSelectedId}
        />

        {/* Split Workspace: 3D Evidence Vault + Glassmorphic Record Dossier */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="neu-surface overflow-hidden p-2 lg:col-span-7 xl:col-span-8">
            <div className="h-[460px] w-full lg:h-[620px]">
              <EvidenceVault3D
                documents={activeRequest.documents}
                analysis={analysis}
                selectedId={selectedId}
                onSelectRecord={setSelectedId}
                isAnalyzing={isAnalyzing}
              />
            </div>
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <RecordDossier
              documents={activeRequest.documents}
              analysis={analysis}
              selectedId={selectedId}
              onSelectRecord={setSelectedId}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
