import type {
  ContextWarResponse,
  Decision,
  DocumentRecord,
} from "@/types/contextWar";

const VALID_DECISIONS: ReadonlySet<string> = new Set<Decision>([
  "eligible",
  "ineligible",
  "insufficient_info",
]);

export interface GuardrailResult extends ContextWarResponse {
  adjustments: string[];
}

/**
 * Stage 3 deterministic post-validator:
 * - Ensures decision is one of eligible | ineligible | insufficient_info
 * - Filters evidence to only valid IDs present in the input documents
 * - Deduplicates evidence IDs while preserving order
 * - Enforces 1 <= evidence.length <= 5
 */
export function applyGuardrail(
  candidate: Partial<ContextWarResponse>,
  documents: readonly DocumentRecord[]
): GuardrailResult {
  const adjustments: string[] = [];
  const validIds = new Set(documents.map((doc) => doc.id));

  let decision: Decision = "insufficient_info";
  if (candidate.decision && VALID_DECISIONS.has(candidate.decision)) {
    decision = candidate.decision;
  } else {
    adjustments.push(
      `Invalid decision "${String(candidate.decision)}" normalized to "insufficient_info".`
    );
  }

  const rawEvidence = Array.isArray(candidate.evidence) ? candidate.evidence : [];
  const seen = new Set<string>();
  const filtered: string[] = [];

  for (const id of rawEvidence) {
    if (typeof id !== "string" || !validIds.has(id)) {
      adjustments.push(`Removed unknown document ID "${String(id)}".`);
      continue;
    }
    if (seen.has(id)) {
      adjustments.push(`Removed duplicate document ID "${id}".`);
      continue;
    }
    seen.add(id);
    filtered.push(id);
  }

  if (filtered.length > 5) {
    adjustments.push(
      `Truncated evidence from ${filtered.length} IDs to maximum 5 IDs.`
    );
    filtered.length = 5;
  }

  if (filtered.length === 0) {
    if (documents.length > 0) {
      filtered.push(documents[0].id);
      adjustments.push(
        `Evidence was empty after validation; fell back to "${documents[0].id}" to satisfy 1 <= evidence.length <= 5.`
      );
    } else {
      throw new Error("Guardrail cannot validate a request with zero input documents.");
    }
  }

  return {
    decision,
    evidence: filtered,
    adjustments,
  };
}
