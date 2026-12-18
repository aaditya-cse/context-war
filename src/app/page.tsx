"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { CaseControls } from "@/components/CaseControls";
import { DecisionClayCard } from "@/components/DecisionClayCard";
import { DrivePosterCard } from "@/components/DrivePosterCard";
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

  const handleRunRandomTrap = () => {
    const trapPool = TEST_CASES.slice(1);
    const candidates = trapPool.filter(
      (tc) => tc.case_id !== activePreset?.case_id
    );
    const chosen =
      candidates[Math.floor(Math.random() * candidates.length)] ?? trapPool[0];

    const req: ContextWarRequest = {
      case_id: chosen.case_id,
      question: chosen.question,
      documents: chosen.documents,
    };
    setActivePreset(chosen);
    setActiveRequest(req);
    setAnalysis(null);
    setSelectedId(null);
    void runAnalysisFor(req);
  };

  return (
    <main className="min-h-screen px-4 py-6 text-[#18181B] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        {/* Hero Swiss-Style Campus Poster Banner */}
        <HeroBanner
          isAnalyzing={isAnalyzing}
          onRunNexaDemo={handleRunNexaDemo}
          onRunRandomTrap={handleRunRandomTrap}
        />

        {/* Controls + Active Placement Drive Mini-Poster */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <CaseControls
              presets={TEST_CASES}
              activeCaseId={activeRequest.case_id}
              activeRequest={activeRequest}
              isCustomCase={activePreset === null}
              isAnalyzing={isAnalyzing}
              onSelectPreset={handleSelectPreset}
              onLoadCustomCase={handleLoadCustomCase}
              onAnalyze={() => void runAnalysisFor(activeRequest)}
            />
          </div>
          <div className="lg:col-span-4">
            <DrivePosterCard
              activePreset={activePreset}
              activeRequest={activeRequest}
              analysis={analysis}
            />
          </div>
        </section>

        {/* Pastel Claymorphic KPI Cards & Authority Legend Poster Strip */}
        <DecisionClayCard
          analysis={analysis}
          activePreset={activePreset}
          selectedId={selectedId}
          errorMessage={errorMessage}
          isAnalyzing={isAnalyzing}
          onSelectRecord={setSelectedId}
        />

        {/* Split Workspace: 3D Evidence Vault + Frosted Glass Record Inspector */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="neu-surface overflow-hidden p-2 lg:col-span-7 xl:col-span-8">
            <div className="h-[460px] w-full lg:h-[640px]">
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
