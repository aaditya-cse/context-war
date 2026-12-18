/**
 * Core domain types for Context War document authority & eligibility analysis.
 */

export interface DocumentRecord {
  id: string;
  text: string;
}

export interface ContextWarRequest {
  case_id: string;
  question: string;
  documents: DocumentRecord[];
}

export type Decision = "eligible" | "ineligible" | "insufficient_info";

export interface ContextWarResponse {
  decision: Decision;
  evidence: string[];
}

export type AuthorityType =
  | "final_policy"
  | "draft_policy"
  | "official_correction"
  | "official_record"
  | "informal_message";

export interface ClassifiedDocumentRecord extends DocumentRecord {
  authorityType: AuthorityType;
  authorityRank: number;
  isSuperseded: boolean;
  supersededBy?: string;
  notes?: string;
}

export interface AnalysisResult extends ContextWarResponse {
  classifiedRecords: ClassifiedDocumentRecord[];
  supersededIds: string[];
  reasoningSummary: string;
}
