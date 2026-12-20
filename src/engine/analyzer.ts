import { createHash } from "node:crypto";
import type {
  AnalysisResult,
  AuthorityType,
  ClassifiedDocumentRecord,
  ContextWarRequest,
  ContextWarResponse,
  Decision,
  DocumentRecord,
} from "@/types/contextWar";
import { applyGuardrail } from "./guardrail";

const FAST_CACHE_MAX = 100;
const FAST_TIMEOUT_MS = 8000;
const fastCache = new Map<string, ContextWarResponse>();

export function clearFastCache(): void {
  fastCache.clear();
}

function buildCacheKey(request: ContextWarRequest): string {
  const normalizedDocs = [...request.documents]
    .map((d) => `${d.id.trim()}:${d.text.trim()}`)
    .sort()
    .join("\n");
  const normalized = `${request.question.trim()}\n---\n${normalizedDocs}`;
  return createHash("sha256").update(normalized).digest("hex");
}

function setCacheEntry(key: string, value: ContextWarResponse): void {
  if (fastCache.size >= FAST_CACHE_MAX) {
    const oldestKey = fastCache.keys().next().value;
    if (oldestKey !== undefined) fastCache.delete(oldestKey);
  }
  fastCache.set(key, value);
}

function buildFastPrompt(request: ContextWarRequest): string {
  const docs = request.documents.map((d) => `[${d.id}] ${d.text}`).join("\n");
  return [
    "Rank: official_correction > final_policy > official_record > draft_policy > informal_message. Ignore drafts, rumors, and superseded records.",
    "Rules: ineligible => cite ONLY active final_policy + 1 disqualifier. insufficient_info => cite policy + missing gap or equal-authority conflict. eligible => cite active policy + exact proving records. Max 5 unique IDs.",
    `Q: ${request.question}`,
    docs,
    'Output ONLY JSON: {"decision":"eligible|ineligible|insufficient_info","evidence":["ID1","ID2"]}',
  ].join("\n");
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = FAST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export const AUTHORITY_RANK: Record<AuthorityType, number> = {
  official_correction: 4,
  final_policy: 3,
  official_record: 2,
  draft_policy: 1,
  informal_message: 0,
};

export interface ExtractedPolicyRule {
  criterion: string;
  policyId: string;
  satisfiedByRecordId?: string;
  violatedByRecordId?: string;
  conflictRecordIds?: string[];
  missing?: boolean;
}

export interface Stage1Extraction {
  classifiedRecords: Array<{
    id: string;
    authorityType: AuthorityType;
    isSuperseded: boolean;
    supersededBy?: string;
    notes?: string;
  }>;
  supersededIds: string[];
  policyRules: ExtractedPolicyRule[];
  reasoningSummary: string;
}

export type Stage1Classifier = (
  request: ContextWarRequest
) => Promise<Stage1Extraction>;

export interface AnalyzeOptions {
  classifier?: Stage1Classifier;
}

function buildStage1Prompt(request: ContextWarRequest): string {
  const docList = request.documents
    .map((doc) => `[${doc.id}] ${doc.text}`)
    .join("\n");

  return [
    "You are a precision legal/policy document analyzer for Context War.",
    "Analyze the question and the 30 documents below.",
    "",
    `CASE ID: ${request.case_id}`,
    `QUESTION: ${request.question}`,
    "",
    "AUTHORITY HIERARCHY (highest to lowest):",
    "1. official_correction (rank 4) — official corrigendum, addendum, or reversal that supersedes an earlier record.",
    "2. final_policy (rank 3) — approved/signed final policy (if a newer final amendment supersedes an older final policy, mark the older one superseded).",
    "3. official_record (rank 2) — verified registrar, exam cell, accounts, or faculty record.",
    "4. draft_policy (rank 1) — unapproved or pending draft policy. NEVER treat a draft as active policy.",
    "5. informal_message (rank 0) — emails from friends, Telegram/WhatsApp/Slack rumors. NEVER treat informal messages as official facts.",
    "",
    "DOCUMENTS:",
    docList,
    "",
    "Return ONLY valid JSON matching this exact shape:",
    "{",
    '  "classifiedRecords": [',
    '    { "id": "D1", "authorityType": "final_policy", "isSuperseded": false, "supersededBy": null, "notes": "..." }',
    "  ],",
    '  "supersededIds": ["D4"],',
    '  "policyRules": [',
    "    {",
    '      "criterion": "short rule description",',
    '      "policyId": "D1",',
    '      "satisfiedByRecordId": "D3",',
    '      "violatedByRecordId": null,',
    '      "conflictRecordIds": [],',
    '      "missing": false',
    "    }",
    "  ],",
    '  "reasoningSummary": "Concise 1-2 sentence explanation of active policy, supersessions, and decision."',
    "}",
    "",
    "CRITICAL RULES:",
    "- Only include relevant records in classifiedRecords (omit unrelated campus noise).",
    "- Never use draft_policy or informal_message to satisfy or violate a policyRule.",
    "- If two active non-superseded official records of equal authority contradict each other on a criterion, list both IDs in conflictRecordIds.",
    "- If a required criterion has no active official record, set missing: true.",
  ].join("\n");
}

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiSingleModel(
  request: ContextWarRequest,
  apiKey: string,
  model: string
): Promise<Stage1Extraction> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: buildStage1Prompt(request) }] }],
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    const err = new Error(`Gemini API error (${res.status}): ${errText}`) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Gemini API returned an empty response.");
  }

  return JSON.parse(rawText) as Stage1Extraction;
}

async function callGeminiStage1(
  request: ContextWarRequest,
  apiKey: string
): Promise<Stage1Extraction> {
  const primary = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const candidateModels = Array.from(
    new Set([
      primary,
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash",
      "gemini-2.5-flash-lite",
      "gemini-2.0-flash",
    ])
  );

  let lastError: unknown;

  for (const model of candidateModels) {
    const maxAttempts = model === primary ? 2 : 1;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        return await callGeminiSingleModel(request, apiKey, model);
      } catch (err) {
        lastError = err;
        const status = (err as { status?: number }).status;
        // Retry transient 503/429/5xx, or fall back to next model on 404/503/429
        if (status && (RETRYABLE_STATUSES.has(status) || status === 404)) {
          if (attempt < maxAttempts) {
            await sleep(400 * attempt);
            continue;
          }
          break;
        }
        throw err;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Gemini API failed after retries and model fallbacks.");
}

async function callOpenAIStage1(
  request: ContextWarRequest,
  apiKey: string
): Promise<Stage1Extraction> {
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You are a strict structured JSON policy analyzer.",
        },
        { role: "user", content: buildStage1Prompt(request) },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error("OpenAI API returned an empty response.");
  }

  return JSON.parse(rawText) as Stage1Extraction;
}

async function defaultLLMClassifier(
  request: ContextWarRequest
): Promise<Stage1Extraction> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (geminiKey) {
    try {
      return await callGeminiStage1(request, geminiKey);
    } catch (err) {
      if (openaiKey) {
        return callOpenAIStage1(request, openaiKey);
      }
      throw err;
    }
  }
  if (openaiKey) {
    return callOpenAIStage1(request, openaiKey);
  }

  throw new Error(
    "Missing LLM API key: set GEMINI_API_KEY or OPENAI_API_KEY in your environment to run Context War analysis."
  );
}

function hydrateClassifiedRecords(
  extraction: Stage1Extraction,
  documents: readonly DocumentRecord[]
): ClassifiedDocumentRecord[] {
  const docMap = new Map(documents.map((d) => [d.id, d.text]));
  const supersededSet = new Set(extraction.supersededIds ?? []);
  const records: ClassifiedDocumentRecord[] = [];

  for (const item of extraction.classifiedRecords ?? []) {
    const text = docMap.get(item.id);
    if (!text) continue;

    const authorityType: AuthorityType =
      item.authorityType in AUTHORITY_RANK
        ? item.authorityType
        : "informal_message";

    records.push({
      id: item.id,
      text,
      authorityType,
      authorityRank: AUTHORITY_RANK[authorityType],
      isSuperseded: Boolean(item.isSuperseded || supersededSet.has(item.id)),
      supersededBy: item.supersededBy ?? undefined,
      notes: item.notes,
    });
  }

  return records;
}

/**
 * Stage 2: Deterministic decision & strict minimal proof set selector.
 * - Filters out draft_policy, informal_message, and superseded records.
 * - Prioritizes:
 *   1) Equal-authority conflict -> insufficient_info (policy + conflicting IDs)
 *   2) Proven disqualifier -> ineligible (ONLY final policy + single strongest disqualifier)
 *   3) Missing required criterion -> insufficient_info (policy + established active records)
 *   4) All criteria satisfied -> eligible (final policy + exact proving records)
 */
function selectMinimalProof(
  extraction: Stage1Extraction,
  classifiedRecords: readonly ClassifiedDocumentRecord[]
): { decision: Decision; evidence: string[] } {
  const recordMap = new Map(classifiedRecords.map((r) => [r.id, r]));
  const isActiveAuthoritative = (id?: string): id is string => {
    if (!id) return false;
    const rec = recordMap.get(id);
    if (!rec) return false;
    if (rec.isSuperseded) return false;
    return rec.authorityRank >= AUTHORITY_RANK.official_record;
  };

  const activePolicy = classifiedRecords.find(
    (r) => r.authorityType === "final_policy" && !r.isSuperseded
  );

  const rules = extraction.policyRules ?? [];

  // 1. Equal-authority conflicts => insufficient_info
  for (const rule of rules) {
    const activeConflicts = (rule.conflictRecordIds ?? []).filter(isActiveAuthoritative);
    if (activeConflicts.length >= 2) {
      const policyId = isActiveAuthoritative(rule.policyId)
        ? rule.policyId
        : activePolicy?.id;
      const evidence = policyId ? [policyId, ...activeConflicts] : activeConflicts;
      return { decision: "insufficient_info", evidence };
    }
  }

  // 2. Single strongest proven disqualifier => ineligible (STRICT 2-ID minimal proof)
  for (const rule of rules) {
    if (isActiveAuthoritative(rule.violatedByRecordId)) {
      const policyId = isActiveAuthoritative(rule.policyId)
        ? rule.policyId
        : activePolicy?.id;
      const evidence = policyId
        ? [policyId, rule.violatedByRecordId]
        : [rule.violatedByRecordId];
      return { decision: "ineligible", evidence };
    }
  }

  // 3. Missing required criterion => insufficient_info
  const missingRules = rules.filter((r) => r.missing);
  if (missingRules.length > 0 || rules.length === 0) {
    const evidence: string[] = [];
    if (activePolicy) evidence.push(activePolicy.id);
    for (const rule of rules) {
      if (isActiveAuthoritative(rule.policyId) && !evidence.includes(rule.policyId)) {
        evidence.push(rule.policyId);
      }
      if (
        isActiveAuthoritative(rule.satisfiedByRecordId) &&
        !evidence.includes(rule.satisfiedByRecordId)
      ) {
        evidence.push(rule.satisfiedByRecordId);
      }
    }
    return { decision: "insufficient_info", evidence };
  }

  // 4. All rules satisfied => eligible (minimal proof set)
  const evidence: string[] = [];
  for (const rule of rules) {
    const policyId = isActiveAuthoritative(rule.policyId)
      ? rule.policyId
      : activePolicy?.id;
    if (policyId && !evidence.includes(policyId)) {
      evidence.push(policyId);
    }
    if (
      isActiveAuthoritative(rule.satisfiedByRecordId) &&
      !evidence.includes(rule.satisfiedByRecordId)
    ) {
      evidence.push(rule.satisfiedByRecordId);
    } else if (!isActiveAuthoritative(rule.satisfiedByRecordId)) {
      // If a rule is neither violated nor satisfied by an active authoritative record,
      // we cannot prove eligibility.
      return {
        decision: "insufficient_info",
        evidence: activePolicy ? [activePolicy.id, ...evidence] : evidence,
      };
    }
  }

  return { decision: "eligible", evidence };
}

/**
 * Runs the 3-stage Context War reasoning engine:
 * - Stage 1: LLM structured JSON authority classification & rule/fact extraction
 * - Stage 2: Deterministic decision & strict minimal proof set selection
 * - Stage 3: Deterministic guardrail post-validation
 */
export async function analyzeContextWar(
  request: ContextWarRequest,
  options: AnalyzeOptions = {}
): Promise<AnalysisResult> {
  const classifier = options.classifier ?? defaultLLMClassifier;
  const extraction = await classifier(request);

  const classifiedRecords = hydrateClassifiedRecords(
    extraction,
    request.documents
  );
  const supersededIds = Array.from(
    new Set(
      classifiedRecords.filter((r) => r.isSuperseded).map((r) => r.id)
    )
  );

  const minimalProof = selectMinimalProof(extraction, classifiedRecords);
  const validated = applyGuardrail(minimalProof, request.documents);

  return {
    decision: validated.decision,
    evidence: validated.evidence,
    classifiedRecords,
    supersededIds,
    reasoningSummary:
      extraction.reasoningSummary ||
      `Evaluated ${classifiedRecords.length} authoritative/noisy records; decision is ${validated.decision}.`,
  };
}

/**
 * Ultra-fast cached path for `POST /api/context-war`:
 * - SHA-256 in-memory Map cache (capped at 100 entries) for ~1-5ms repeat hits
 * - Single lean call: temperature 0, maxOutputTokens 200, compact JSON prompt
 * - Hard 8000ms AbortController timeout with deterministic guardrail fallback
 */
export async function decideContextWarFast(
  request: ContextWarRequest
): Promise<ContextWarResponse> {
  const key = buildCacheKey(request);
  const cached = fastCache.get(key);
  if (cached) return cached;

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (!geminiKey && !openaiKey) {
    throw new Error(
      "Missing LLM API key: set GEMINI_API_KEY or OPENAI_API_KEY in your environment to run Context War analysis."
    );
  }

  let parsed: Record<string, unknown> | null = null;
  let lastError: unknown = null;

  const parseFastJson = (rawText: string): Record<string, unknown> => {
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");
    return JSON.parse(cleaned) as Record<string, unknown>;
  };

  if (geminiKey) {
    const primary = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const models = Array.from(
      new Set([
        primary,
        "gemini-3.5-flash-lite",
        "gemini-3.5-flash",
        "gemini-2.5-flash-lite",
        "gemini-2.0-flash",
      ])
    );

    for (const model of models) {
      const maxAttempts = model === primary ? 2 : 1;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
            geminiKey
          )}`;
          const res = await fetchWithTimeout(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: buildFastPrompt(request) }] }],
              generationConfig: {
                temperature: 0,
                maxOutputTokens: 200,
                responseMimeType: "application/json",
              },
            }),
          });

          if (!res.ok) {
            const errText = await res.text();
            const err = new Error(`Gemini API error (${res.status}): ${errText}`) as Error & {
              status?: number;
            };
            err.status = res.status;
            throw err;
          }

          const data = (await res.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!rawText) throw new Error("Gemini API returned empty response.");
          parsed = parseFastJson(rawText);
          break;
        } catch (err) {
          lastError = err;
          const isAbort = err instanceof Error && err.name === "AbortError";
          if (isAbort) break;
          const status = (err as { status?: number }).status;
          if (status && (RETRYABLE_STATUSES.has(status) || status === 404)) {
            if (attempt < maxAttempts) {
              await sleep(400 * attempt);
              continue;
            }
            break;
          }
          break;
        }
      }
      if (parsed) break;
    }
  }

  if (!parsed && openaiKey) {
    try {
      const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
      const res = await fetchWithTimeout("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0,
          max_tokens: 200,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                'Return strictly JSON: {"decision":"eligible|ineligible|insufficient_info","evidence":["ID1"]}.',
            },
            { role: "user", content: buildFastPrompt(request) },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const rawText = data.choices?.[0]?.message?.content;
        if (rawText) parsed = parseFastJson(rawText);
      } else {
        lastError = new Error(`OpenAI API error (${res.status})`);
      }
    } catch (err) {
      lastError = err;
    }
  }

  // Timeout/transient outage fallback: stay valid under guardrail (never 504 hang)
  if (!parsed) {
    if (lastError instanceof Error && lastError.name === "AbortError") {
      const fallback = applyGuardrail(
        { decision: "insufficient_info", evidence: [request.documents[0].id] },
        request.documents
      );
      return { decision: fallback.decision, evidence: fallback.evidence };
    }
    throw lastError instanceof Error
      ? lastError
      : new Error("Failed to resolve Context War decision.");
  }

  // Support both compact { decision, evidence } AND Stage 1 extraction payloads
  let candidate: Partial<ContextWarResponse>;
  if ("classifiedRecords" in parsed && "policyRules" in parsed) {
    const ext = parsed as unknown as Stage1Extraction;
    const hydrated = hydrateClassifiedRecords(ext, request.documents);
    candidate = selectMinimalProof(ext, hydrated);
  } else {
    candidate = {
      decision: parsed.decision as Decision,
      evidence: Array.isArray(parsed.evidence)
        ? (parsed.evidence as string[])
        : [],
    };
  }

  const guarded = applyGuardrail(candidate, request.documents);
  const strict: ContextWarResponse = {
    decision: guarded.decision,
    evidence: guarded.evidence,
  };
  setCacheEntry(key, strict);
  return strict;
}
