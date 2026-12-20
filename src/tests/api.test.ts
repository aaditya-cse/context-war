import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/context-war/route";
import { POST as ANALYZE_POST } from "@/app/api/analyze/route";
import { clearFastCache } from "@/engine/analyzer";
import { applyGuardrail } from "@/engine/guardrail";

describe("POST /api/context-war edge cases", () => {
  afterEach(() => {
    clearFastCache();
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

  it("rejects empty body, array body, missing documents, and duplicate input IDs with 400", async () => {
    const emptyBodyRes = await POST(
      new Request("http://localhost/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "",
      })
    );
    expect(emptyBodyRes.status).toBe(400);

    const arrayBodyRes = await POST(
      new Request("http://localhost/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([{ id: "D1", text: "Invalid root array" }]),
      })
    );
    expect(arrayBodyRes.status).toBe(400);

    const missingDocsKeyRes = await POST(
      new Request("http://localhost/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ case_id: "c1", question: "Eligible?" }),
      })
    );
    expect(missingDocsKeyRes.status).toBe(400);

    const dupIdsRes = await POST(
      new Request("http://localhost/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          case_id: "dup-ids",
          question: "Eligible?",
          documents: [
            { id: "D1", text: "First D1" },
            { id: "D1", text: "Duplicate D1" },
          ],
        }),
      })
    );
    expect(dupIdsRes.status).toBe(400);
    const dupJson = (await dupIdsRes.json()) as { error: string };
    expect(dupJson.error).toContain("Duplicate document ID");
  });

  it("handles >30 records, UUID-style IDs, extra fields, and POST /api/analyze cleanly", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-gemini-key");
    const uuidPolicy = "550e8400-e29b-41d4-a716-446655440001";
    const recId = "REC_7";

    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              candidates: [
                {
                  content: {
                    parts: [
                      {
                        text: JSON.stringify({
                          classifiedRecords: [
                            { id: uuidPolicy, authorityType: "final_policy", isSuperseded: false },
                            { id: recId, authorityType: "official_record", isSuperseded: false },
                          ],
                          supersededIds: [],
                          policyRules: [
                            {
                              criterion: "CGPA >= 7.0",
                              policyId: uuidPolicy,
                              satisfiedByRecordId: recId,
                            },
                          ],
                          reasoningSummary: "UUID policy satisfied by REC_7.",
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
      )
    );

    const docs = [
      { id: uuidPolicy, text: "Final Policy: CGPA >= 7.0." },
      { id: recId, text: "Official Transcript: CGPA 8.1." },
      ...Array.from({ length: 33 }, (_, i) => ({
        id: `EXTRA-${i + 1}`,
        text: `Campus notice #${i + 1} unrelated to eligibility.`,
      })),
    ];

    const payload = {
      case_id: "fuzz-35-records",
      question: "Is candidate eligible?",
      documents: docs,
      unexpected_extra_field: "should-be-ignored",
    };

    const cwRes = await POST(
      new Request("http://localhost/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    );
    expect(cwRes.status).toBe(200);
    expect(cwRes.headers.get("content-type")).toContain("application/json");
    const cwJson = (await cwRes.json()) as Record<string, unknown>;
    expect(Object.keys(cwJson).sort()).toEqual(["decision", "evidence"]);
    expect(cwJson).toEqual({ decision: "eligible", evidence: [uuidPolicy, recId] });

    const analyzeRes = await ANALYZE_POST(
      new Request("http://localhost/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    );
    expect(analyzeRes.status).toBe(200);
    const analyzeJson = (await analyzeRes.json()) as Record<string, unknown>;
    expect(analyzeJson).toHaveProperty("decision", "eligible");
    expect(analyzeJson).toHaveProperty("evidence");
    expect(analyzeJson).toHaveProperty("classifiedRecords");
    expect(analyzeJson).toHaveProperty("reasoningSummary");
  });

  it("guardrail blocks invalid enum, unknown IDs, duplicate IDs, 0 IDs, and >5 IDs", () => {
    const docs = [
      { id: "D1", text: "Doc 1" },
      { id: "D2", text: "Doc 2" },
      { id: "D3", text: "Doc 3" },
      { id: "D4", text: "Doc 4" },
      { id: "D5", text: "Doc 5" },
      { id: "D6", text: "Doc 6" },
    ];

    const res = applyGuardrail(
      {
        decision: "definitely_yes" as never,
        evidence: ["D1", "INVENTED-999", "D1", "D2", "D3", "D4", "D5", "D6"],
      },
      docs
    );
    expect(res.decision).toBe("insufficient_info");
    expect(res.evidence).toEqual(["D1", "D2", "D3", "D4", "D5"]);
    expect(res.adjustments.length).toBeGreaterThanOrEqual(3);

    const emptyRes = applyGuardrail({ decision: "eligible", evidence: [] }, docs);
    expect(emptyRes.evidence).toEqual(["D1"]);
    expect(emptyRes.evidence.length).toBe(1);
  });

  it("caches repeated payloads via SHA-256 and logs cold vs warm latency", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-gemini-key");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  { text: JSON.stringify({ decision: "eligible", evidence: ["D1", "D3", "D5"] }) },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const body = JSON.stringify({
      case_id: "cache-latency-test",
      question: "Is Asha eligible?",
      documents: [
        { id: "D1", text: "Final Policy: CGPA >= 7.0 and 0 backlogs." },
        { id: "D3", text: "Official Sheet: Asha 7.20 CGPA." },
        { id: "D5", text: "Official Ledger: Asha 0 backlogs." },
      ],
    });

    const t0 = performance.now();
    const resCold = await POST(
      new Request("http://localhost/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      })
    );
    const coldMs = performance.now() - t0;

    const t1 = performance.now();
    const resWarm = await POST(
      new Request("http://localhost/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      })
    );
    const warmMs = performance.now() - t1;

    console.log(
      `[Latency] POST /api/context-war cold=${coldMs.toFixed(2)}ms warm(cached)=${warmMs.toFixed(2)}ms`
    );

    expect(resCold.status).toBe(200);
    expect(resWarm.status).toBe(200);
    expect(await resCold.json()).toEqual({ decision: "eligible", evidence: ["D1", "D3", "D5"] });
    expect(await resWarm.json()).toEqual({ decision: "eligible", evidence: ["D1", "D3", "D5"] });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
