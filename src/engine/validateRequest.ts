import type { ContextWarRequest } from "@/types/contextWar";

export function validateContextWarRequest(body: unknown): ContextWarRequest {
  if (!body || typeof body !== "object") {
    throw new Error("Request body must be a JSON object.");
  }

  const candidate = body as Partial<ContextWarRequest>;
  if (typeof candidate.case_id !== "string" || !candidate.case_id.trim()) {
    throw new Error("Missing or invalid 'case_id' string.");
  }
  if (typeof candidate.question !== "string" || !candidate.question.trim()) {
    throw new Error("Missing or invalid 'question' string.");
  }
  if (!Array.isArray(candidate.documents) || candidate.documents.length === 0) {
    throw new Error("'documents' must be a non-empty array.");
  }

  for (const doc of candidate.documents) {
    if (
      !doc ||
      typeof doc.id !== "string" ||
      !doc.id.trim() ||
      typeof doc.text !== "string"
    ) {
      throw new Error("Each document must have string 'id' and 'text' fields.");
    }
  }

  return {
    case_id: candidate.case_id,
    question: candidate.question,
    documents: candidate.documents,
  };
}
