import { describe, expect, it } from "vitest";
import { TEST_CASES } from "../data/testCases";
import { scoreResponse } from "./scorer";
import type { Decision } from "../types/contextWar";

const demoCase = TEST_CASES[0];

describe("TEST_CASES integrity", () => {
  it("contains 12 cases with exactly 30 documents (D1..D30) each", () => {
    expect(TEST_CASES).toHaveLength(12);

    for (const tc of TEST_CASES) {
      expect(tc.documents).toHaveLength(30);
      const ids = tc.documents.map((d) => d.id);
      const expectedIds = Array.from({ length: 30 }, (_, idx) => `D${idx + 1}`);
      expect(ids).toEqual(expectedIds);

      const idSet = new Set(ids);
      expect(tc.expectedEvidence.length).toBeGreaterThanOrEqual(1);
      expect(tc.expectedEvidence.length).toBeLessThanOrEqual(5);
      for (const evId of tc.expectedEvidence) {
        expect(idSet.has(evId)).toBe(true);
      }
    }
  });
});

describe("scoreResponse — Nexa/Asha demo case", () => {
  const baseOptions = {
    validDocumentIds: demoCase.documents,
    expectedDecision: demoCase.expectedDecision,
    expectedEvidence: demoCase.expectedEvidence,
  };

  it("scores 100 for exact minimal evidence D1, D3, D5", () => {
    const result = scoreResponse(
      { decision: "eligible", evidence: ["D1", "D3", "D5"] },
      baseOptions
    );
    expect(result.isValid).toBe(true);
    expect(result.decisionScore).toBe(40);
    expect(result.evidenceScore).toBe(60);
    expect(result.total).toBe(100);
  });

  it("scores 88 for partial minimal evidence D1, D3", () => {
    const result = scoreResponse(
      { decision: "eligible", evidence: ["D1", "D3"] },
      baseOptions
    );
    expect(result.isValid).toBe(true);
    expect(result.decisionScore).toBe(40);
    expect(result.evidenceScore).toBe(48);
    expect(result.total).toBe(88);
  });

  it("scores 85 for D1, D3, D5 plus 2 extra IDs", () => {
    const result = scoreResponse(
      { decision: "eligible", evidence: ["D1", "D3", "D5", "D2", "D4"] },
      baseOptions
    );
    expect(result.isValid).toBe(true);
    expect(result.decisionScore).toBe(40);
    expect(result.evidenceScore).toBe(45);
    expect(result.total).toBe(85);
  });

  it("scores 0 for duplicate document IDs", () => {
    const result = scoreResponse(
      { decision: "eligible", evidence: ["D1", "D1", "D3"] },
      baseOptions
    );
    expect(result.isValid).toBe(false);
    expect(result.total).toBe(0);
  });

  it("scores 0 for more than 5 document IDs (6 IDs)", () => {
    const result = scoreResponse(
      { decision: "eligible", evidence: ["D1", "D3", "D5", "D2", "D4", "D6"] },
      baseOptions
    );
    expect(result.isValid).toBe(false);
    expect(result.total).toBe(0);
  });

  it("scores 0 for 0 IDs, unknown IDs, or invalid decision", () => {
    expect(
      scoreResponse({ decision: "eligible", evidence: [] }, baseOptions).total
    ).toBe(0);
    expect(
      scoreResponse({ decision: "eligible", evidence: ["D99"] }, baseOptions).total
    ).toBe(0);
    expect(
      scoreResponse(
        { decision: "maybe" as Decision, evidence: ["D1", "D3", "D5"] },
        baseOptions
      ).total
    ).toBe(0);
  });

  it("awards 0 decision points on wrong decision while keeping valid evidence points", () => {
    const result = scoreResponse(
      { decision: "ineligible", evidence: ["D1", "D3", "D5"] },
      baseOptions
    );
    expect(result.isValid).toBe(true);
    expect(result.decisionScore).toBe(0);
    expect(result.evidenceScore).toBe(60);
    expect(result.total).toBe(60);
  });

  it("supports multiple accepted minimal sets by taking the best match", () => {
    const conflictCase = TEST_CASES.find(
      (tc) => tc.case_id === "case-08-equal-authority-conflict"
    )!;
    const result = scoreResponse(
      { decision: "insufficient_info", evidence: ["D9", "D18"] },
      {
        validDocumentIds: conflictCase.documents,
        expectedDecision: conflictCase.expectedDecision,
        expectedEvidence: conflictCase.expectedEvidence,
        acceptedEvidenceSets: conflictCase.acceptedEvidenceSets,
      }
    );
    expect(result.isValid).toBe(true);
    expect(result.total).toBe(100);
    expect(result.matchedSet).toEqual(["D9", "D18"]);
  });
});
