import { describe, expect, it } from "vitest";
import { TEST_CASES } from "@/data/testCases";
import { analyzeContextWar, type Stage1Extraction } from "@/engine/analyzer";
import { applyGuardrail } from "@/engine/guardrail";
import { scoreResponse } from "@/engine/scorer";
import type { ContextWarRequest } from "@/types/contextWar";

/**
 * Deterministic Stage 1 extraction fixtures for offline verification of
 * Stage 2 (strict minimal proof selection) and Stage 3 (guardrail) when
 * no GEMINI_API_KEY / OPENAI_API_KEY is present in the environment.
 * Intentionally includes draft_policy, informal_message, and superseded records
 * so Stage 2 must filter them out.
 */
const STAGE1_FIXTURES: Record<string, Stage1Extraction> = {
  "case-01-nexa-asha-demo": {
    classifiedRecords: [
      { id: "D1", authorityType: "final_policy", isSuperseded: false },
      { id: "D2", authorityType: "draft_policy", isSuperseded: false },
      { id: "D3", authorityType: "official_record", isSuperseded: false },
      { id: "D4", authorityType: "informal_message", isSuperseded: false },
      { id: "D5", authorityType: "official_record", isSuperseded: false },
    ],
    supersededIds: [],
    policyRules: [
      { criterion: "CGPA >= 7.0", policyId: "D1", satisfiedByRecordId: "D3" },
      { criterion: "0 active backlogs", policyId: "D1", satisfiedByRecordId: "D5" },
    ],
    reasoningSummary: "Final policy D1 is satisfied by D3 (7.20 CGPA) and D5 (0 backlogs); draft D2 and rumor D4 ignored.",
  },
  "case-02-correction-ineligible-to-eligible": {
    classifiedRecords: [
      { id: "D1", authorityType: "final_policy", isSuperseded: false },
      { id: "D4", authorityType: "official_record", isSuperseded: true, supersededBy: "D9" },
      { id: "D9", authorityType: "official_correction", isSuperseded: false },
      { id: "D14", authorityType: "official_record", isSuperseded: false },
      { id: "D20", authorityType: "informal_message", isSuperseded: false },
    ],
    supersededIds: ["D4"],
    policyRules: [
      { criterion: "Attendance >= 85%", policyId: "D1", satisfiedByRecordId: "D9" },
      { criterion: "CGPA >= 8.0", policyId: "D1", satisfiedByRecordId: "D14" },
    ],
    reasoningSummary: "Corrigendum D9 supersedes D4 (81% -> 88%); D14 confirms 8.35 CGPA.",
  },
  "case-03-correction-eligible-to-ineligible": {
    classifiedRecords: [
      { id: "D2", authorityType: "final_policy", isSuperseded: false },
      { id: "D6", authorityType: "official_record", isSuperseded: true, supersededBy: "D11" },
      { id: "D11", authorityType: "official_correction", isSuperseded: false },
      { id: "D17", authorityType: "official_record", isSuperseded: false },
    ],
    supersededIds: ["D6"],
    policyRules: [
      { criterion: "No active disciplinary probation", policyId: "D2", violatedByRecordId: "D11" },
      { criterion: ">= 120 lab credits", policyId: "D2", satisfiedByRecordId: "D17" },
    ],
    reasoningSummary: "Addendum D11 supersedes D6 and proves active probation under D2; D17 is omitted from minimal disqualifier proof.",
  },
  "case-04-single-disqualifier-minimal": {
    classifiedRecords: [
      { id: "D3", authorityType: "final_policy", isSuperseded: false },
      { id: "D8", authorityType: "official_record", isSuperseded: false },
      { id: "D12", authorityType: "official_record", isSuperseded: false },
      { id: "D19", authorityType: "official_record", isSuperseded: false },
    ],
    supersededIds: [],
    policyRules: [
      { criterion: "0 failed courses", policyId: "D3", violatedByRecordId: "D8" },
      { criterion: "CGPA >= 7.5", policyId: "D3", satisfiedByRecordId: "D12" },
      { criterion: "IELTS >= 7.0", policyId: "D3", satisfiedByRecordId: "D19" },
    ],
    reasoningSummary: "D8 proves 1 failed course under policy D3; minimal 2-ID proof omits passing D12 and D19.",
  },
  "case-05-draft-policy-trap": {
    classifiedRecords: [
      { id: "D1", authorityType: "final_policy", isSuperseded: false },
      { id: "D5", authorityType: "draft_policy", isSuperseded: false },
      { id: "D10", authorityType: "official_record", isSuperseded: false },
      { id: "D16", authorityType: "official_record", isSuperseded: false },
    ],
    supersededIds: [],
    policyRules: [
      { criterion: "2nd or 3rd year B.Tech", policyId: "D1", satisfiedByRecordId: "D10" },
      { criterion: "CGPA >= 7.5", policyId: "D1", satisfiedByRecordId: "D16" },
    ],
    reasoningSummary: "Draft D5 ignored; final policy D1 satisfied by D10 and D16.",
  },
  "case-06-informal-email-trap": {
    classifiedRecords: [
      { id: "D2", authorityType: "final_policy", isSuperseded: false },
      { id: "D7", authorityType: "informal_message", isSuperseded: false },
      { id: "D13", authorityType: "official_record", isSuperseded: false },
      { id: "D21", authorityType: "official_record", isSuperseded: false },
    ],
    supersededIds: [],
    policyRules: [
      { criterion: "4th-year standing", policyId: "D2", satisfiedByRecordId: "D13" },
      { criterion: "0 pending dues", policyId: "D2", satisfiedByRecordId: "D21" },
    ],
    reasoningSummary: "Informal email D7 ignored; D13 and D21 satisfy final policy D2.",
  },
  "case-07-missing-required-record": {
    classifiedRecords: [
      { id: "D1", authorityType: "final_policy", isSuperseded: false },
      { id: "D6", authorityType: "official_record", isSuperseded: false },
      { id: "D15", authorityType: "informal_message", isSuperseded: false },
    ],
    supersededIds: [],
    policyRules: [
      { criterion: "Faculty advisor endorsement", policyId: "D1", satisfiedByRecordId: "D6" },
      { criterion: "Verified Python proficiency certification", policyId: "D1", missing: true },
    ],
    reasoningSummary: "D6 provides faculty endorsement, but Slack message D15 is informal and official Python certification is missing.",
  },
  "case-08-equal-authority-conflict": {
    classifiedRecords: [
      { id: "D4", authorityType: "final_policy", isSuperseded: false },
      { id: "D9", authorityType: "official_record", isSuperseded: false },
      { id: "D18", authorityType: "official_record", isSuperseded: false },
    ],
    supersededIds: [],
    policyRules: [
      {
        criterion: "At least 40 research credits",
        policyId: "D4",
        conflictRecordIds: ["D9", "D18"],
      },
    ],
    reasoningSummary: "Equal-authority Deputy Registrar audits D9 (42 credits) and D18 (36 credits) conflict without supersession.",
  },
  "case-09-superseded-policy-version": {
    classifiedRecords: [
      { id: "D1", authorityType: "final_policy", isSuperseded: true, supersededBy: "D7" },
      { id: "D7", authorityType: "final_policy", isSuperseded: false },
      { id: "D11", authorityType: "official_record", isSuperseded: false },
      { id: "D20", authorityType: "official_record", isSuperseded: false },
    ],
    supersededIds: ["D1"],
    policyRules: [
      { criterion: "Team size <= 4", policyId: "D7", satisfiedByRecordId: "D11" },
      { criterion: "Passing prototype demo", policyId: "D7", satisfiedByRecordId: "D20" },
    ],
    reasoningSummary: "2025 amendment D7 supersedes 2024 policy D1; D11 and D20 satisfy D7.",
  },
  "case-10-single-disqualifier-income-cap": {
    classifiedRecords: [
      { id: "D3", authorityType: "final_policy", isSuperseded: false },
      { id: "D14", authorityType: "official_record", isSuperseded: false },
      { id: "D22", authorityType: "official_record", isSuperseded: false },
    ],
    supersededIds: [],
    policyRules: [
      { criterion: "Annual family income <= INR 6,00,000", policyId: "D3", violatedByRecordId: "D14" },
      { criterion: "CGPA >= 6.5", policyId: "D3", satisfiedByRecordId: "D22" },
    ],
    reasoningSummary: "D14 proves income INR 7,40,000 exceeds D3 cap; D22 omitted from minimal disqualifier proof.",
  },
  "case-11-missing-medical-clearance": {
    classifiedRecords: [
      { id: "D2", authorityType: "final_policy", isSuperseded: false },
      { id: "D10", authorityType: "official_record", isSuperseded: false },
      { id: "D25", authorityType: "informal_message", isSuperseded: false },
    ],
    supersededIds: [],
    policyRules: [
      { criterion: "Climbing safety workshop", policyId: "D2", satisfiedByRecordId: "D10" },
      { criterion: "Campus Health Center medical clearance", policyId: "D2", missing: true },
    ],
    reasoningSummary: "Workshop log D10 is verified, but WhatsApp chat D25 is informal and official medical clearance is missing.",
  },
  "case-12-correction-and-draft-combo": {
    classifiedRecords: [
      { id: "D1", authorityType: "final_policy", isSuperseded: false },
      { id: "D5", authorityType: "draft_policy", isSuperseded: false },
      { id: "D8", authorityType: "official_record", isSuperseded: true, supersededBy: "D15" },
      { id: "D15", authorityType: "official_correction", isSuperseded: false },
      { id: "D24", authorityType: "official_record", isSuperseded: false },
    ],
    supersededIds: ["D8"],
    policyRules: [
      { criterion: "Attendance >= 75%", policyId: "D1", satisfiedByRecordId: "D15" },
      { criterion: ">= 1 accepted workshop paper", policyId: "D1", satisfiedByRecordId: "D24" },
    ],
    reasoningSummary: "Draft D5 ignored; corrigendum D15 supersedes D8 (71% -> 79%), and D24 confirms accepted paper.",
  },
};

describe("Stage 3 guardrail", () => {
  it("normalizes invalid decisions, deduplicates, filters unknown IDs, and caps at 5 IDs", () => {
    const docs = TEST_CASES[0].documents;
    const res = applyGuardrail(
      {
        decision: "unknown" as never,
        evidence: ["D1", "D99", "D1", "D2", "D3", "D4", "D5", "D6"],
      },
      docs
    );

    expect(res.decision).toBe("insufficient_info");
    expect(res.evidence).toEqual(["D1", "D2", "D3", "D4", "D5"]);
    expect(res.adjustments.length).toBeGreaterThan(0);
  });

  it("falls back to first document ID when evidence is empty after filtering", () => {
    const docs = TEST_CASES[0].documents;
    const res = applyGuardrail({ decision: "eligible", evidence: ["D99"] }, docs);
    expect(res.evidence).toEqual(["D1"]);
  });
});

describe("3-stage Context War engine benchmark (12 cases)", () => {
  const hasLiveKey = Boolean(
    process.env.GEMINI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim()
  );

  it("throws a clear error when no LLM API key is configured", async () => {
    if (hasLiveKey) return;
    await expect(analyzeContextWar(TEST_CASES[0])).rejects.toThrow(
      /Missing LLM API key/i
    );
  });

  it("achieves average score >= 90/100 across all 12 test cases", async () => {
    const classifier = hasLiveKey
      ? undefined
      : async (req: ContextWarRequest) => {
          const fixture = STAGE1_FIXTURES[req.case_id];
          if (!fixture) {
            throw new Error(`Missing Stage 1 fixture for ${req.case_id}`);
          }
          return fixture;
        };

    const scores: number[] = [];

    for (const tc of TEST_CASES) {
      const result = await analyzeContextWar(tc, { classifier });
      const breakdown = scoreResponse(
        { decision: result.decision, evidence: result.evidence },
        {
          validDocumentIds: tc.documents,
          expectedDecision: tc.expectedDecision,
          expectedEvidence: tc.expectedEvidence,
          acceptedEvidenceSets: tc.acceptedEvidenceSets,
        }
      );

      console.log(
        `[Benchmark] ${tc.case_id} | decision=${result.decision} (expected=${tc.expectedDecision}) | evidence=[${result.evidence.join(",")}] | score=${breakdown.total}/100`
      );
      scores.push(breakdown.total);
    }

    const average = scores.reduce((sum, s) => sum + s, 0) / scores.length;
    console.log(
      `[Benchmark] Average score (${hasLiveKey ? "LIVE LLM" : "Stage 2+3 deterministic with Stage 1 fixtures"}): ${average.toFixed(2)}/100`
    );

    expect(average).toBeGreaterThanOrEqual(90);
  });
});
