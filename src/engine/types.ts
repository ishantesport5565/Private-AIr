export type PiiCategory =
  | 'CUSTOM'
  | 'SECRET'
  | 'CREDIT_CARD'
  | 'AADHAAR'
  | 'PAN'
  | 'UPI'
  | 'IFSC'
  | 'EMAIL'
  | 'IP'
  | 'PHONE';

export type RedactionMode = 'full' | 'partial' | 'pseudonymize';

export type RejectedReason =
  | 'FAILED_LUHN'
  | 'INVALID_AADHAAR_PREFIX'
  | 'FAILED_VERHOEFF';

export interface PiiMatch {
  id: string;
  category: PiiCategory;
  start: number;
  end: number;
  raw: string;
  normalized: string;
  validationNote: string;
  meta?: Record<string, string>;
}

export interface RejectedCandidate {
  id: string;
  intendedCategory: 'CREDIT_CARD' | 'AADHAAR';
  start: number;
  end: number;
  raw: string;
  reason: RejectedReason;
  detail: string;
}

export interface DetectionResult {
  matches: PiiMatch[];
  rejectedCandidates: RejectedCandidate[];
  counts: Record<PiiCategory, number>;
  totalDetected: number;
  luhnSkippedCount: number;
  verhoeffSkippedCount: number;
}

export interface PseudonymEntry {
  token: string;
  category: PiiCategory;
  normalized: string;
  sampleOriginal: string;
  occurrences: number;
}

export type ComplianceFramework =
  | 'SOC 2 / ISO 27001'
  | 'PCI-DSS'
  | 'India DPDP Act'
  | 'GDPR';

export interface RiskSummary {
  score: number;
  level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  frameworks: ComplianceFramework[];
}

export interface RedactedSegment {
  text: string;
  isRedacted: boolean;
  category?: PiiCategory;
  original?: string;
  validationNote?: string;
  matchId?: string;
}

export interface RedactionResult {
  sanitizedText: string;
  segments: RedactedSegment[];
  detection: DetectionResult;
  pseudonymMap: PseudonymEntry[];
  risk: RiskSummary;
}
