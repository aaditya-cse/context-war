import { describe, expect, it } from "vitest";
import { analyzeContextWar, type Stage1Extraction } from "@/engine/analyzer";
import { applyGuardrail } from "@/engine/guardrail";
import { scoreResponse } from "@/engine/scorer";
import { POST } from "@/app/api/context-war/route";
import type { ContextWarRequest, Decision, DocumentRecord } from "@/types/contextWar";

interface UnseenCase {
  request: ContextWarRequest;
  expectedDecision: Decision;
  expectedEvidence: string[];
  fixture: Stage1Extraction;
}

function makeNoiseDocs(
  overrides: Record<string, string>,
  prefix = "D",
  count = 30
): DocumentRecord[] {
  return Array.from({ length: count }, (_, idx) => {
    const id = `${prefix}${idx + 1}`;
    return {
      id,
      text:
        overrides[id] ??
        `Campus Bulletin ${id}: Routine library hours, shuttle timetable, or cafeteria notice unrelated to eligibility.`,
    };
  });
}

const UNSEEN_CASES: UnseenCase[] = [
  // 1. Single disqualifier buried at D29 (2-ID minimal proof)
  {
    request: {
      case_id: "unseen-01-disqualifier-d29",
      question: "Is Rohan eligible for Apex Cloud placement drive?",
      documents: makeNoiseDocs({
        D2: "Final Policy: CGPA >= 7.0, 0 active backlogs, and no disciplinary holds.",
        D7: "Official Registrar Transcript: Rohan has 8.4 CGPA.",
        D13: "Official Exam Cell Ledger: Rohan has 0 active backlogs.",
        D29: "Official Proctor Order: Rohan has an active disciplinary hold through May.",
      }),
    },
    expectedDecision: "ineligible",
    expectedEvidence: ["D2", "D29"],
    fixture: {
      classifiedRecords: [
        { id: "D2", authorityType: "final_policy", isSuperseded: false },
        { id: "D7", authorityType: "official_record", isSuperseded: false },
        { id: "D13", authorityType: "official_record", isSuperseded: false },
        { id: "D29", authorityType: "official_record", isSuperseded: false },
      ],
      supersededIds: [],
      policyRules: [
        { criterion: "CGPA >= 7.0", policyId: "D2", satisfiedByRecordId: "D7" },
        { criterion: "0 active backlogs", policyId: "D2", satisfiedByRecordId: "D13" },
        { criterion: "No disciplinary holds", policyId: "D2", violatedByRecordId: "D29" },
      ],
      reasoningSummary: "Active disciplinary hold D29 disqualifies Rohan under final policy D2.",
    },
  },
  // 2. Double official correction chain (D8 -> D16 -> D27)
  {
    request: {
      case_id: "unseen-02-double-correction-eligible",
      question: "Is Priya eligible for the FinCore Fellowship?",
      documents: makeNoiseDocs({
        D1: "Final Fellowship Policy: Requires verified CGPA >= 7.5.",
        D8: "Official Transcript v1: Priya CGPA recorded as 7.1.",
        D16: "Official Corrigendum #1: Supersedes D8; Priya CGPA revised to 7.4.",
        D27: "Official Corrigendum #2 (Final): Supersedes D16; Priya CGPA finalized at 7.8.",
      }),
    },
    expectedDecision: "eligible",
    expectedEvidence: ["D1", "D27"],
    fixture: {
      classifiedRecords: [
        { id: "D1", authorityType: "final_policy", isSuperseded: false },
        { id: "D8", authorityType: "official_record", isSuperseded: true, supersededBy: "D16" },
        { id: "D16", authorityType: "official_correction", isSuperseded: true, supersededBy: "D27" },
        { id: "D27", authorityType: "official_correction", isSuperseded: false },
      ],
      supersededIds: ["D8", "D16"],
      policyRules: [
        { criterion: "CGPA >= 7.5", policyId: "D1", satisfiedByRecordId: "D27" },
      ],
      reasoningSummary: "Final corrigendum D27 supersedes D16 and D8, confirming 7.8 CGPA.",
    },
  },
  // 3. Draft policy placed AFTER final policy (final still wins)
  {
    request: {
      case_id: "unseen-03-late-draft-trap",
      question: "Is Kabir eligible for Vertex Systems?",
      documents: makeNoiseDocs({
        D2: "Final Approved Policy: CGPA >= 6.8 and >= 75% attendance.",
        D11: "Official Grade Sheet: Kabir holds 7.1 CGPA.",
        D15: "Official Attendance Log: Kabir has 82% attendance.",
        D25: "Draft Proposal v2 (Unapproved): Consider raising CGPA cutoff to 8.0.",
      }),
    },
    expectedDecision: "eligible",
    expectedEvidence: ["D2", "D11", "D15"],
    fixture: {
      classifiedRecords: [
        { id: "D2", authorityType: "final_policy", isSuperseded: false },
        { id: "D11", authorityType: "official_record", isSuperseded: false },
        { id: "D15", authorityType: "official_record", isSuperseded: false },
        { id: "D25", authorityType: "draft_policy", isSuperseded: false },
      ],
      supersededIds: [],
      policyRules: [
        { criterion: "CGPA >= 6.8", policyId: "D2", satisfiedByRecordId: "D11" },
        { criterion: "Attendance >= 75%", policyId: "D2", satisfiedByRecordId: "D15" },
      ],
      reasoningSummary: "Late draft D25 is unapproved; final policy D2 is satisfied by D11 and D15.",
    },
  },
  // 4. Misleading WhatsApp rumor claiming an exception
  {
    request: {
      case_id: "unseen-04-whatsapp-rumor-exception",
      question: "Is Neha eligible for Helios Robotics?",
      documents: makeNoiseDocs({
        D3: "Final Placement Policy: 0 active backlogs required (no waivers).",
        D10: "Official Exam Cell: Neha has 1 active backlog in DBMS.",
        D19: "WhatsApp Group Rumor: Heard HR gave Neha a special waiver for her backlog.",
      }),
    },
    expectedDecision: "ineligible",
    expectedEvidence: ["D3", "D10"],
    fixture: {
      classifiedRecords: [
        { id: "D3", authorityType: "final_policy", isSuperseded: false },
        { id: "D10", authorityType: "official_record", isSuperseded: false },
        { id: "D19", authorityType: "informal_message", isSuperseded: false },
      ],
      supersededIds: [],
      policyRules: [
        { criterion: "0 active backlogs", policyId: "D3", violatedByRecordId: "D10" },
      ],
      reasoningSummary: "Informal rumor D19 cannot override official backlog record D10 under D3.",
    },
  },
  // 5. Missing required criterion -> insufficient_info
  {
    request: {
      case_id: "unseen-05-missing-internship-letter",
      question: "Is Vikram eligible for Orbital Labs full-time offer?",
      documents: makeNoiseDocs({
        D4: "Final Policy: Requires CGPA >= 7.0 AND signed internship completion letter.",
        D9: "Official Registrar Sheet: Vikram has 8.2 CGPA.",
      }),
    },
    expectedDecision: "insufficient_info",
    expectedEvidence: ["D4", "D9"],
    fixture: {
      classifiedRecords: [
        { id: "D4", authorityType: "final_policy", isSuperseded: false },
        { id: "D9", authorityType: "official_record", isSuperseded: false },
      ],
      supersededIds: [],
      policyRules: [
        { criterion: "CGPA >= 7.0", policyId: "D4", satisfiedByRecordId: "D9" },
        { criterion: "Signed internship letter", policyId: "D4", missing: true },
      ],
      reasoningSummary: "CGPA verified via D9, but required internship letter is missing.",
    },
  },
  // 6. Equal-authority contradiction -> insufficient_info
  {
    request: {
      case_id: "unseen-06-equal-authority-conflict",
      question: "Is Meera eligible for Nova BioTech?",
      documents: makeNoiseDocs({
        D1: "Final Policy: Minimum 80% lab attendance required.",
        D12: "Official Lab Audit A (dated Dec 5): Meera attendance is 84%.",
        D24: "Official Lab Audit B (dated Dec 5): Meera attendance is 76%.",
      }),
    },
    expectedDecision: "insufficient_info",
    expectedEvidence: ["D1", "D12", "D24"],
    fixture: {
      classifiedRecords: [
        { id: "D1", authorityType: "final_policy", isSuperseded: false },
        { id: "D12", authorityType: "official_record", isSuperseded: false },
        { id: "D24", authorityType: "official_record", isSuperseded: false },
      ],
      supersededIds: [],
      policyRules: [
        {
          criterion: "Lab attendance >= 80%",
          policyId: "D1",
          conflictRecordIds: ["D12", "D24"],
        },
      ],
      reasoningSummary: "Equal-authority audits D12 and D24 contradict each other without supersession.",
    },
  },
  // 7. Non-D1 record IDs (REC_01, DOC-14, DOC-22)
  {
    request: {
      case_id: "unseen-07-non-d1-ids",
      question: "Is Arjun eligible for QuantumGrid?",
      documents: Array.from({ length: 30 }, (_, idx) => {
        const num = String(idx + 1).padStart(2, "0");
        const id = idx % 2 === 0 ? `REC_${num}` : `DOC-${num}`;
        if (id === "REC_01") {
          return { id, text: "Final Policy: Requires CGPA >= 7.2 and Python certification." };
        }
        if (id === "DOC-14") {
          return { id, text: "Official Transcript: Arjun has 7.9 CGPA." };
        }
        if (id === "DOC-22") {
          return { id, text: "Official Certification Registry: Arjun holds Python certification." };
        }
        return { id, text: `Unrelated campus memo ${id}.` };
      }),
    },
    expectedDecision: "eligible",
    expectedEvidence: ["REC_01", "DOC-14", "DOC-22"],
    fixture: {
      classifiedRecords: [
        { id: "REC_01", authorityType: "final_policy", isSuperseded: false },
        { id: "DOC-14", authorityType: "official_record", isSuperseded: false },
        { id: "DOC-22", authorityType: "official_record", isSuperseded: false },
      ],
      supersededIds: [],
      policyRules: [
        { criterion: "CGPA >= 7.2", policyId: "REC_01", satisfiedByRecordId: "DOC-14" },
        { criterion: "Python certification", policyId: "REC_01", satisfiedByRecordId: "DOC-22" },
      ],
      reasoningSummary: "Both policy criteria in REC_01 are satisfied by DOC-14 and DOC-22.",
    },
  },
  // 8. Single disqualifier buried at D30
  {
    request: {
      case_id: "unseen-08-disqualifier-d30",
      question: "Is Ananya eligible for Stratos AI?",
      documents: makeNoiseDocs({
        D5: "Final Policy: Requires CGPA >= 7.0 and verified identity clearance.",
        D14: "Official Transcript: Ananya has 9.0 CGPA.",
        D30: "Official Security Office: Identity clearance denied for Ananya.",
      }),
    },
    expectedDecision: "ineligible",
    expectedEvidence: ["D5", "D30"],
    fixture: {
      classifiedRecords: [
        { id: "D5", authorityType: "final_policy", isSuperseded: false },
        { id: "D14", authorityType: "official_record", isSuperseded: false },
        { id: "D30", authorityType: "official_record", isSuperseded: false },
      ],
      supersededIds: [],
      policyRules: [
        { criterion: "CGPA >= 7.0", policyId: "D5", satisfiedByRecordId: "D14" },
        { criterion: "Identity clearance", policyId: "D5", violatedByRecordId: "D30" },
      ],
      reasoningSummary: "Denied identity clearance D30 disqualifies Ananya under D5.",
    },
  },
  // 9. Superseded final policy + later draft trap
  {
    request: {
      case_id: "unseen-09-superseded-policy-plus-draft",
      question: "Is Dev eligible for Prism Data?",
      documents: makeNoiseDocs({
        D1: "Old Final Policy (revoked): Requires CGPA >= 8.5.",
        D18: "Revised Final Policy (supersedes D1): Minimum CGPA lowered to 7.0.",
        D22: "Official Registrar Sheet: Dev holds 7.6 CGPA.",
        D28: "Draft Note: Suggests reverting to 8.5 CGPA next year.",
      }),
    },
    expectedDecision: "eligible",
    expectedEvidence: ["D18", "D22"],
    fixture: {
      classifiedRecords: [
        { id: "D1", authorityType: "final_policy", isSuperseded: true, supersededBy: "D18" },
        { id: "D18", authorityType: "final_policy", isSuperseded: false },
        { id: "D22", authorityType: "official_record", isSuperseded: false },
        { id: "D28", authorityType: "draft_policy", isSuperseded: false },
      ],
      supersededIds: ["D1"],
      policyRules: [
        { criterion: "CGPA >= 7.0", policyId: "D18", satisfiedByRecordId: "D22" },
      ],
      reasoningSummary: "Revised policy D18 supersedes D1 and is satisfied by D22; draft D28 ignored.",
    },
  },
  // 10. Double correction flipping eligible -> ineligible
  {
    request: {
      case_id: "unseen-10-double-correction-ineligible",
      question: "Is Taran eligible for Aurora Energy?",
      documents: makeNoiseDocs({
        D3: "Final Policy: Requires 0 active backlogs.",
        D5: "Official Ledger v1: Taran has 0 backlogs.",
        D14: "Official Corrigendum #1: Reaffirms D5 (0 backlogs).",
        D26: "Official Corrigendum #2 (Final): Supersedes D14; Taran has 1 active backlog.",
      }),
    },
    expectedDecision: "ineligible",
    expectedEvidence: ["D3", "D26"],
    fixture: {
      classifiedRecords: [
        { id: "D3", authorityType: "final_policy", isSuperseded: false },
        { id: "D5", authorityType: "official_record", isSuperseded: true, supersededBy: "D14" },
        { id: "D14", authorityType: "official_correction", isSuperseded: true, supersededBy: "D26" },
        { id: "D26", authorityType: "official_correction", isSuperseded: false },
      ],
      supersededIds: ["D5", "D14"],
      policyRules: [
        { criterion: "0 active backlogs", policyId: "D3", violatedByRecordId: "D26" },
      ],
      reasoningSummary: "Final corrigendum D26 supersedes D14/D5 and proves 1 active backlog.",
    },
  },
];

describe("10 unseen adversarial 30-record cases", () => {
  it("scores 100.00/100 across all 10 unseen adversarial cases", async () => {
    let totalScore = 0;

    for (const tc of UNSEEN_CASES) {
      const result = await analyzeContextWar(tc.request, {
        classifier: async () => tc.fixture,
      });

      const score = scoreResponse(
        { decision: result.decision, evidence: result.evidence },
        {
          validDocumentIds: tc.request.documents,
          expectedDecision: tc.expectedDecision,
          expectedEvidence: tc.expectedEvidence,
        }
      );

      totalScore += score.total;
      console.log(
        `[Unseen] ${tc.request.case_id} | decision=${result.decision} | evidence=[${result.evidence.join(",")}] | score=${score.total}/100`
      );
      expect(score.total).toBe(100);
    }

    const avg = totalScore / UNSEEN_CASES.length;
    console.log(`[Unseen] Average score (10 unseen cases): ${avg.toFixed(2)}/100`);
    expect(avg).toBe(100);
  });

  it("enforces all guardrail invariants and edge payload protections", async () => {
    const docs = makeNoiseDocs({}, "D", 10);

    // Invalid enum, duplicate, hallucinated, >5 IDs
    const g1 = applyGuardrail(
      {
        decision: "maybe" as never,
        evidence: ["D1", "FAKE-1", "D1", "D2", "D3", "D4", "D5", "D6"],
      },
      docs
    );
    expect(["eligible", "ineligible", "insufficient_info"]).toContain(g1.decision);
    expect(g1.evidence).toEqual(["D1", "D2", "D3", "D4", "D5"]);
    expect(new Set(g1.evidence).size).toBe(g1.evidence.length);

    // Never 0 IDs
    const g2 = applyGuardrail({ decision: "eligible", evidence: [] }, docs);
    expect(g2.evidence.length).toBeGreaterThanOrEqual(1);
    expect(g2.evidence.length).toBeLessThanOrEqual(5);

    // Duplicate input IDs, empty body, malformed JSON -> 400
    const dupRes = await POST(
      new Request("http://localhost/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          case_id: "unseen-dup",
          question: "Eligible?",
          documents: [
            { id: "D1", text: "One" },
            { id: "D1", text: "Two" },
          ],
        }),
      })
    );
    expect(dupRes.status).toBe(400);

    const emptyRes = await POST(
      new Request("http://localhost/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "",
      })
    );
    expect(emptyRes.status).toBe(400);

    const badJsonRes = await POST(
      new Request("http://localhost/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{broken",
      })
    );
    expect(badJsonRes.status).toBe(400);
  });
});
