import type { ContextWarResponse, Decision, DocumentRecord } from "@/types/contextWar";

const VALID_DECISIONS: ReadonlySet<string> = new Set<Decision>([
  "eligible",
  "ineligible",
  "insufficient_info",
]);

export interface ScoreBreakdown {
  total: number;
  decisionScore: number;
  evidenceScore: number;
  isValid: boolean;
  invalidReason?: string;
  matchingIds: string[];
  submittedCount: number;
  expectedCount: number;
  matchedSet: string[];
}

export interface ScoreOptions {
  validDocumentIds: ReadonlySet<string> | readonly string[] | readonly DocumentRecord[];
  expectedDecision: Decision;
  expectedEvidence: readonly string[];
  acceptedEvidenceSets?: readonly (readonly string[])[];
}

function toIdSet(
  input: ReadonlySet<string> | readonly string[] | readonly DocumentRecord[]
): ReadonlySet<string> {
  if (input instanceof Set) {
    return input;
  }
  const set = new Set<string>();
  for (const item of input) {
    if (typeof item === "string") {
      set.add(item);
    } else {
      set.add(item.id);
    }
  }
  return set;
}

function invalidScore(reason: string, submittedCount: number, expectedCount: number): ScoreBreakdown {
  return {
    total: 0,
    decisionScore: 0,
    evidenceScore: 0,
    isValid: false,
    invalidReason: reason,
    matchingIds: [],
    submittedCount,
    expectedCount,
    matchedSet: [],
  };
}

/**
 * Scores a Context War response using the hackathon formula:
 * - Invalid response (unknown ID, duplicate ID, 0 IDs, >5 IDs, or invalid decision) => 0 points
 * - Decision match => 40 points
 * - Evidence points => 120 * matching_IDs / (submitted_count + expected_count)
 *   (supports multiple accepted minimal sets by taking the highest-scoring set)
 */
export function scoreResponse(
  response: ContextWarResponse,
  options: ScoreOptions
): ScoreBreakdown {
  const validIds = toIdSet(options.validDocumentIds);
  const candidateSets: readonly (readonly string[])[] =
    options.acceptedEvidenceSets && options.acceptedEvidenceSets.length > 0
      ? options.acceptedEvidenceSets
      : [options.expectedEvidence];

  const defaultExpectedCount = candidateSets[0]?.length ?? 0;

  if (!response || typeof response !== "object") {
    return invalidScore("Response must be an object.", 0, defaultExpectedCount);
  }

  if (!VALID_DECISIONS.has(response.decision)) {
    return invalidScore(
      `Invalid decision "${String(response.decision)}".`,
      Array.isArray(response.evidence) ? response.evidence.length : 0,
      defaultExpectedCount
    );
  }

  if (!Array.isArray(response.evidence)) {
    return invalidScore("Evidence must be an array of document IDs.", 0, defaultExpectedCount);
  }

  const submittedCount = response.evidence.length;

  if (submittedCount === 0) {
    return invalidScore("Evidence must contain at least 1 document ID.", 0, defaultExpectedCount);
  }

  if (submittedCount > 5) {
    return invalidScore(
      `Evidence cannot exceed 5 document IDs (received ${submittedCount}).`,
      submittedCount,
      defaultExpectedCount
    );
  }

  const seen = new Set<string>();
  for (const id of response.evidence) {
    if (typeof id !== "string" || !validIds.has(id)) {
      return invalidScore(`Unknown document ID "${String(id)}".`, submittedCount, defaultExpectedCount);
    }
    if (seen.has(id)) {
      return invalidScore(`Duplicate document ID "${id}".`, submittedCount, defaultExpectedCount);
    }
    seen.add(id);
  }

  const decisionScore = response.decision === options.expectedDecision ? 40 : 0;

  let bestEvidenceScore = -1;
  let bestMatchingIds: string[] = [];
  let bestExpectedCount = defaultExpectedCount;
  let bestMatchedSet: string[] = [];

  for (const expectedSet of candidateSets) {
    const expectedLookup = new Set(expectedSet);
    const matchingIds = response.evidence.filter((id) => expectedLookup.has(id));
    const expectedCount = expectedSet.length;
    const denominator = submittedCount + expectedCount;
    const evidenceScore = denominator > 0 ? (120 * matchingIds.length) / denominator : 0;

    if (evidenceScore > bestEvidenceScore) {
      bestEvidenceScore = evidenceScore;
      bestMatchingIds = matchingIds;
      bestExpectedCount = expectedCount;
      bestMatchedSet = [...expectedSet];
    }
  }

  const roundedEvidenceScore = Math.round(bestEvidenceScore * 100) / 100;
  const total = Math.round((decisionScore + roundedEvidenceScore) * 100) / 100;

  return {
    total,
    decisionScore,
    evidenceScore: roundedEvidenceScore,
    isValid: true,
    matchingIds: bestMatchingIds,
    submittedCount,
    expectedCount: bestExpectedCount,
    matchedSet: bestMatchedSet,
  };
}
