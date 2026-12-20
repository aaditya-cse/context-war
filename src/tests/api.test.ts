import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/context-war/route";

describe("POST /api/context-war edge cases", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("returns 400 for malformed JSON and missing required fields", async () => {
    const badJsonReq = new Request("http://localhost/api/context-war", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ not-valid-json",
    });
    const badJsonRes = await POST(badJsonReq);
    expect(badJsonRes.status).toBe(400);

    const missingDocsReq = new Request("http://localhost/api/context-war", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        case_id: "edge-01",
        question: "Is candidate eligible?",
        documents: [],
      }),
    });
    const missingDocsRes = await POST(missingDocsReq);
    expect(missingDocsRes.status).toBe(400);

    const badDocShapeReq = new Request("http://localhost/api/context-war", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        case_id: "edge-02",
        question: "Is candidate eligible?",
        documents: [{ id: "", text: "Missing ID" }],
      }),
    });
    const badDocShapeRes = await POST(badDocShapeReq);
    expect(badDocShapeRes.status).toBe(400);
  });

  it("supports non-D1 ID formats (DOC-101, R5) and returns strictly { decision, evidence }", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-gemini-key");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        classifiedRecords: [
                          { id: "DOC-101", authorityType: "final_policy", isSuperseded: false },
                          { id: "R5", authorityType: "official_record", isSuperseded: false },
                          { id: "NOTE-9", authorityType: "draft_policy", isSuperseded: false },
                        ],
                        supersededIds: [],
                        policyRules: [
                          {
                            criterion: "Minimum 75% attendance",
                            policyId: "DOC-101",
                            satisfiedByRecordId: "R5",
                          },
                        ],
                        reasoningSummary: "DOC-101 satisfied by R5; draft NOTE-9 ignored.",
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    const req = new Request("http://localhost/api/context-war", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        case_id: "non-d1-ids",
        question: "Is Maya eligible for the lab grant?",
        documents: [
          { id: "DOC-101", text: "Final Lab Grant Policy: Requires >= 75% attendance." },
          { id: "R5", text: "Official Registrar Attendance: Maya has 84% attendance." },
          { id: "NOTE-9", text: "Draft Lab Grant Policy: Proposed 90% attendance." },
        ],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = (await res.json()) as Record<string, unknown>;

    expect(Object.keys(json).sort()).toEqual(["decision", "evidence"]);
    expect(json.decision).toBe("eligible");
    expect(json.evidence).toEqual(["DOC-101", "R5"]);
  });

  it("handles 30 very similar records and strips extra/unknown IDs cleanly", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-gemini-key");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        classifiedRecords: [
                          { id: "SIM-01", authorityType: "final_policy", isSuperseded: false },
                          { id: "SIM-14", authorityType: "official_record", isSuperseded: false },
                          { id: "SIM-22", authorityType: "official_record", isSuperseded: false },
                        ],
                        supersededIds: [],
                        policyRules: [
                          {
                            criterion: "0 active backlogs",
                            policyId: "SIM-01",
                            violatedByRecordId: "SIM-14",
                          },
                          {
                            criterion: "CGPA >= 7.0",
                            policyId: "SIM-01",
                            satisfiedByRecordId: "SIM-22",
                          },
                        ],
                        reasoningSummary: "SIM-14 proves 1 active backlog under SIM-01.",
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    const similarDocs = Array.from({ length: 30 }, (_, idx) => {
      const id = `SIM-${String(idx + 1).padStart(2, "0")}`;
      if (id === "SIM-01") {
        return { id, text: "Final Placement Policy (Batch 2026): Requires CGPA >= 7.0 and 0 active backlogs." };
      }
      if (id === "SIM-14") {
        return { id, text: "Official Exam Ledger (Batch 2026, Entry 14): Candidate A. Sharma has 1 active backlog." };
      }
      if (id === "SIM-22") {
        return { id, text: "Official Exam Ledger (Batch 2026, Entry 22): Candidate A. Sharma has 7.45 CGPA." };
      }
      return {
        id,
        text: `Official Exam Ledger (Batch 2026, Entry ${idx + 1}): Candidate Student-${idx + 1} has 7.50 CGPA and 0 active backlogs.`,
      };
    });

    const req = new Request("http://localhost/api/context-war", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        case_id: "similar-30-records",
        question: "Is Candidate A. Sharma eligible for placement?",
        documents: similarDocs,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = (await res.json()) as Record<string, unknown>;

    expect(Object.keys(json).sort()).toEqual(["decision", "evidence"]);
    expect(json.decision).toBe("ineligible");
    // Strict 2-ID minimal proof: final policy + single proven disqualifier
    expect(json.evidence).toEqual(["SIM-01", "SIM-14"]);
  });

  it("retries on Gemini 503 high-demand errors and succeeds on subsequent 200", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-gemini-key");
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 503,
              message: "This model is currently experiencing high demand.",
              status: "UNAVAILABLE",
            },
          }),
          { status: 503, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        classifiedRecords: [
                          { id: "D1", authorityType: "final_policy", isSuperseded: false },
                          { id: "D2", authorityType: "official_record", isSuperseded: false },
                        ],
                        supersededIds: [],
                        policyRules: [
                          {
                            criterion: "CGPA >= 7.0",
                            policyId: "D1",
                            satisfiedByRecordId: "D2",
                          },
                        ],
                        reasoningSummary: "D1 satisfied by D2 after 503 retry.",
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );
    vi.stubGlobal("fetch", fetchMock);

    const req = new Request("http://localhost/api/context-war", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        case_id: "retry-503",
        question: "Is candidate eligible?",
        documents: [
          { id: "D1", text: "Final Policy: CGPA >= 7.0." },
          { id: "D2", text: "Official Record: CGPA 7.5." },
        ],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const json = (await res.json()) as Record<string, unknown>;
    expect(json).toEqual({ decision: "eligible", evidence: ["D1", "D2"] });
  });

  it("strips hallucinated/unknown IDs strictly and logs local API latency", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-gemini-key");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        classifiedRecords: [
                          { id: "D1", authorityType: "final_policy", isSuperseded: false },
                          { id: "D3", authorityType: "official_record", isSuperseded: false },
                          { id: "HALLUCINATED-99", authorityType: "official_record", isSuperseded: false },
                          { id: "D5", authorityType: "official_record", isSuperseded: false },
                        ],
                        supersededIds: [],
                        policyRules: [
                          { criterion: "CGPA >= 7.0", policyId: "D1", satisfiedByRecordId: "D3" },
                          { criterion: "0 backlogs", policyId: "D1", satisfiedByRecordId: "D5" },
                          { criterion: "Fake rule", policyId: "HALLUCINATED-99", satisfiedByRecordId: "HALLUCINATED-99" },
                        ],
                        reasoningSummary: "Should never cite HALLUCINATED-99.",
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      )
    );

    const start = performance.now();
    const req = new Request("http://localhost/api/context-war", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        case_id: "anti-hallucination-audit",
        question: "Is Asha eligible?",
        documents: [
          { id: "D1", text: "Final Policy: CGPA >= 7.0 and 0 backlogs." },
          { id: "D3", text: "Official Grade Sheet: Asha CGPA 7.20." },
          { id: "D5", text: "Official Backlog Ledger: Asha 0 backlogs." },
        ],
      }),
    });

    const res = await POST(req);
    const elapsedMs = (performance.now() - start).toFixed(2);
    console.log(`[Audit] Local POST /api/context-war latency: ${elapsedMs} ms`);

    expect(res.status).toBe(200);
    const json = (await res.json()) as { decision: string; evidence: string[] };
    expect(Object.keys(json).sort()).toEqual(["decision", "evidence"]);
    expect(json.evidence).not.toContain("HALLUCINATED-99");
    expect(json.evidence.length).toBeGreaterThanOrEqual(1);
    expect(json.evidence.length).toBeLessThanOrEqual(5);
    expect(new Set(json.evidence).size).toBe(json.evidence.length);
  });
});
