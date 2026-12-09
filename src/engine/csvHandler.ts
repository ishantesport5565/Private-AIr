import { detectPii } from './detector';
import {
  computeRiskSummary,
  createPseudonymizerState,
  filterDetectionByCategories,
  redactWithDetection,
  type RedactionOptions,
} from './redactor';
import type {
  DetectionResult,
  PiiCategory,
  PseudonymEntry,
  RedactedSegment,
  RejectedCandidate,
  RiskSummary,
} from './types';

export interface CsvCellAnalysis {
  original: string;
  sanitized: string;
  detection: DetectionResult;
  segments: RedactedSegment[];
}

export interface CsvSanitizationResult {
  headers: string[];
  rows: CsvCellAnalysis[][];
  sanitizedCsv: string;
  aggregatedDetection: DetectionResult;
  pseudonymMap: PseudonymEntry[];
  risk: RiskSummary;
}

/**
 * Lightweight RFC-4180 compliant CSV parser supporting quoted fields,
 * escaped double quotes (""), embedded commas, and embedded newlines.
 */
export function parseCsv(input: string): string[][] {
  if (!input) return [];

  // Strip UTF-8 BOM if present
  const content = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;

  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let i = 0;

  while (i < content.length) {
    const ch = content[i];

    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < content.length && content[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }

    if (ch === ',') {
      row.push(field);
      field = '';
      i += 1;
      continue;
    }

    if (ch === '\r') {
      if (i + 1 < content.length && content[i + 1] === '\n') {
        i += 2;
      } else {
        i += 1;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      continue;
    }

    if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
      continue;
    }

    field += ch;
    i += 1;
  }

  // Push trailing field/row if non-empty or if line ended with a comma
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

export function serializeCsvField(value: string): string {
  if (
    value.includes(',') ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r')
  ) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function serializeCsv(rows: string[][]): string {
  return rows
    .map((row) => row.map(serializeCsvField).join(','))
    .join('\n');
}

export function sanitizeCsv(
  csvText: string,
  options: RedactionOptions,
): CsvSanitizationResult {
  const parsed = parseCsv(csvText);
  if (parsed.length === 0) {
    return {
      headers: [],
      rows: [],
      sanitizedCsv: '',
      aggregatedDetection: {
        matches: [],
        rejectedCandidates: [],
        counts: {
          CUSTOM: 0,
          SECRET: 0,
          CREDIT_CARD: 0,
          AADHAAR: 0,
          PAN: 0,
          UPI: 0,
          IFSC: 0,
          EMAIL: 0,
          IP: 0,
          PHONE: 0,
        },
        totalDetected: 0,
        luhnSkippedCount: 0,
        verhoeffSkippedCount: 0,
      },
      pseudonymMap: [],
      risk: { score: 0, level: 'LOW', frameworks: [] },
    };
  }

  const headers = parsed[0];
  const dataRows = parsed.slice(1);
  const pseudonymState = createPseudonymizerState();

  const counts: Record<PiiCategory, number> = {
    CUSTOM: 0,
    SECRET: 0,
    CREDIT_CARD: 0,
    AADHAAR: 0,
    PAN: 0,
    UPI: 0,
    IFSC: 0,
    EMAIL: 0,
    IP: 0,
    PHONE: 0,
  };
  const allMatches: DetectionResult['matches'] = [];
  const allRejected: RejectedCandidate[] = [];

  const analyzedRows: CsvCellAnalysis[][] = dataRows.map((row) =>
    row.map((cell) => {
      const detection = filterDetectionByCategories(
        detectPii(cell, options.customTerms),
        options.disabledCategories,
      );
      const redaction = redactWithDetection(
        cell,
        detection,
        options,
        pseudonymState,
      );

      for (const match of detection.matches) {
        counts[match.category] += 1;
        allMatches.push(match);
      }
      for (const rej of detection.rejectedCandidates) {
        allRejected.push(rej);
      }

      return {
        original: cell,
        sanitized: redaction.sanitizedText,
        detection,
        segments: redaction.segments,
      };
    }),
  );

  const sanitizedGrid: string[][] = [
    headers,
    ...analyzedRows.map((r) => r.map((c) => c.sanitized)),
  ];

  const luhnSkippedCount = allRejected.filter(
    (r) => r.intendedCategory === 'CREDIT_CARD',
  ).length;
  const verhoeffSkippedCount = allRejected.filter(
    (r) => r.intendedCategory === 'AADHAAR',
  ).length;

  return {
    headers,
    rows: analyzedRows,
    sanitizedCsv: serializeCsv(sanitizedGrid),
    aggregatedDetection: {
      matches: allMatches,
      rejectedCandidates: allRejected,
      counts,
      totalDetected: allMatches.length,
      luhnSkippedCount,
      verhoeffSkippedCount,
    },
    pseudonymMap: Array.from(pseudonymState.map.values()),
    risk: computeRiskSummary(counts),
  };
}
