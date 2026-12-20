"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { TEST_CASES, type ContextWarTestCase } from "@/data/testCases";
import { scoreResponse, type ScoreBreakdown } from "@/engine/scorer";
import {
  playVerdictChime,
  setSoundEnabled,
  startScanSweep,
  stopScanSweep,
  unlockAudio,
} from "@/lib/atelierAudio";
import type { AnalysisResult, ContextWarRequest } from "@/types/contextWar";

const SESSION_STORAGE_KEY = "cw_shared_state_v1";

interface PersistedCaseState {
  activePresetId: string | null;
  activeRequest: ContextWarRequest;
  analysis: AnalysisResult | null;
  selectedId: string | null;
}

interface CaseContextValue {
  activePreset: ContextWarTestCase | null;
  activeRequest: ContextWarRequest;
  analysis: AnalysisResult | null;
  selectedId: string | null;
  isScanning: boolean;
  errorMessage: string | null;
  lastScore: ScoreBreakdown | null;
  toastMessage: string | null;
  soundEnabled: boolean;
  surgeCounter: number;
  prologueOpen: boolean;
  selectPreset: (preset: ContextWarTestCase) => void;
  loadCustomCase: (customCase: ContextWarRequest) => void;
  analyzeCase: (
    overrideRequest?: ContextWarRequest,
    overridePreset?: ContextWarTestCase | null
  ) => Promise<AnalysisResult | null>;
  runNexaDemo: () => Promise<AnalysisResult | null>;
  setSelectedId: (id: string | null) => void;
  dismissToast: () => void;
  toggleSound: () => void;
  enableSoundAndSurge: () => void;
  triggerSurge: () => void;
  closePrologue: () => void;
  replayPrologue: () => void;
}

const DEFAULT_PRESET = TEST_CASES[0];
const DEFAULT_REQUEST: ContextWarRequest = {
  case_id: DEFAULT_PRESET.case_id,
  question: DEFAULT_PRESET.question,
  documents: DEFAULT_PRESET.documents,
};

const CaseContext = createContext<CaseContextValue | undefined>(undefined);

export function CaseProvider({ children }: { children: React.ReactNode }) {
  const [activePreset, setActivePreset] = useState<ContextWarTestCase | null>(DEFAULT_PRESET);
  const [activeRequest, setActiveRequest] = useState<ContextWarRequest>(DEFAULT_REQUEST);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabledState] = useState(false);
  const [surgeCounter, setSurgeCounter] = useState(0);
  const [prologueOpen, setPrologueOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const seen = window.sessionStorage.getItem("cw_atelier_loader_seen");
      if (seen !== "1") {
        setPrologueOpen(true);
      }
    } catch {
      // Ignore sessionStorage restrictions
    }
    try {
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedCaseState;
        if (parsed.activeRequest && Array.isArray(parsed.activeRequest.documents)) {
          const matchedPreset = parsed.activePresetId
            ? TEST_CASES.find((tc) => tc.case_id === parsed.activePresetId) ?? null
            : null;
          setActivePreset(matchedPreset);
          setActiveRequest(parsed.activeRequest);
          setAnalysis(parsed.analysis ?? null);
          setSelectedId(parsed.selectedId ?? null);
        }
      }
    } catch {
      // Ignore corrupt sessionStorage
    } finally {
      setHydrated(true);
    }

    return () => {
      stopScanSweep();
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedCaseState = {
        activePresetId: activePreset?.case_id ?? null,
        activeRequest,
        analysis,
        selectedId,
      };
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, activePreset, activeRequest, analysis, selectedId]);

  useEffect(() => {
    if (!toastMessage || isScanning) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toastMessage, isScanning]);

  const lastScore = useMemo<ScoreBreakdown | null>(() => {
    if (!analysis || !activePreset) return null;
    return scoreResponse(
      { decision: analysis.decision, evidence: analysis.evidence },
      {
        validDocumentIds: activePreset.documents,
        expectedDecision: activePreset.expectedDecision,
        expectedEvidence: activePreset.expectedEvidence,
        acceptedEvidenceSets: activePreset.acceptedEvidenceSets,
      }
    );
  }, [analysis, activePreset]);

  const selectPreset = useCallback((preset: ContextWarTestCase) => {
    setActivePreset(preset);
    setActiveRequest({
      case_id: preset.case_id,
      question: preset.question,
      documents: preset.documents,
    });
    setAnalysis(null);
    setSelectedId(null);
    setErrorMessage(null);
  }, []);

  const loadCustomCase = useCallback((customCase: ContextWarRequest) => {
    setActivePreset(null);
    setActiveRequest(customCase);
    setAnalysis(null);
    setSelectedId(null);
    setErrorMessage(null);
  }, []);

  const triggerSurge = useCallback(() => {
    setSurgeCounter((c) => c + 1);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      setSoundEnabled(next);
      return next;
    });
  }, []);

  const enableSoundAndSurge = useCallback(() => {
    unlockAudio();
    setSoundEnabledState(true);
    setSurgeCounter((c) => c + 1);
  }, []);

  const analyzeCase = useCallback(
    async (
      overrideRequest?: ContextWarRequest,
      overridePreset?: ContextWarTestCase | null
    ): Promise<AnalysisResult | null> => {
      const payload = overrideRequest ?? activeRequest;
      if (overridePreset !== undefined) {
        setActivePreset(overridePreset);
      }
      if (overrideRequest) {
        setActiveRequest(overrideRequest);
      }

      setIsScanning(true);
      setErrorMessage(null);
      setAnalysis(null);
      setToastMessage(`Collapsing ${payload.documents.length} realities...`);
      startScanSweep();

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
        setSurgeCounter((c) => c + 1);
        playVerdictChime(data.decision);
        setToastMessage(
          `DECREE LOCKED: ${data.decision.toUpperCase()} [${data.evidence.join(", ")}]`
        );
        return data;
      } catch (err) {
        stopScanSweep();
        const msg =
          err instanceof Error ? err.message : "Failed to analyze case packet.";
        setErrorMessage(msg);
        setToastMessage(`Tribunal Error: ${msg}`);
        return null;
      } finally {
        stopScanSweep();
        setIsScanning(false);
      }
    },
    [activeRequest]
  );

  const runNexaDemo = useCallback(async () => {
    const demo = TEST_CASES[0];
    const req: ContextWarRequest = {
      case_id: demo.case_id,
      question: demo.question,
      documents: demo.documents,
    };
    return analyzeCase(req, demo);
  }, [analyzeCase]);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const closePrologue = useCallback(() => {
    try {
      window.sessionStorage.setItem("cw_atelier_loader_seen", "1");
    } catch {
      // Ignore
    }
    setPrologueOpen(false);
  }, []);

  const replayPrologue = useCallback(() => {
    setPrologueOpen(true);
  }, []);

  const value: CaseContextValue = {
    activePreset,
    activeRequest,
    analysis,
    selectedId,
    isScanning,
    errorMessage,
    lastScore,
    toastMessage,
    soundEnabled,
    surgeCounter,
    prologueOpen,
    selectPreset,
    loadCustomCase,
    analyzeCase,
    runNexaDemo,
    setSelectedId,
    dismissToast,
    toggleSound,
    enableSoundAndSurge,
    triggerSurge,
    closePrologue,
    replayPrologue,
  };

  return <CaseContext.Provider value={value}>{children}</CaseContext.Provider>;
}

export function useCaseContext(): CaseContextValue {
  const ctx = useContext(CaseContext);
  if (!ctx) {
    throw new Error("useCaseContext must be used inside CaseProvider.");
  }
  return ctx;
}
