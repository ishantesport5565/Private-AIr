import { detectPii } from './detector';
import { stripSeparators } from './validators';
import type {
  ComplianceFramework,
  DetectionResult,
  PiiCategory,
  PiiMatch,
  PseudonymEntry,
  RedactedSegment,
  RedactionMode,
  RedactionResult,
  RiskSummary,
} from './types';

export interface RedactionOptions {
  mode: RedactionMode;
  useTypedBlocks?: boolean;
  disabledCategories?: ReadonlySet<PiiCategory>;
  customTerms?: readonly string[];
}

/**
 * Filters a DetectionResult by excluding any categories in `disabledCategories`.
 */
export function filterDetectionByCategories(
  detection: DetectionResult,
  disabledCategories?: ReadonlySet<PiiCategory>,
): DetectionResult {
  if (!disabledCategories || disabledCategories.size === 0) {
    return detection;
  }
  const matches = detection.matches.filter(
    (m) => !disabledCategories.has(m.category),
  );
  const counts = { ...detection.counts };
  for (const cat of disabledCategories) {
    counts[cat] = 0;
  }
  return {
    ...detection,
    matches,
    counts,
    totalDetected: matches.length,
  };
}

const TYPED_BLOCK_LABELS: Record<PiiCategory, string> = {
  CUSTOM: '[REDACTED_CUSTOM]',
  SECRET: '[REDACTED_SECRET]',
  CREDIT_CARD: '[REDACTED_CARD]',
  AADHAAR: '[REDACTED_AADHAAR]',
  PAN: '[REDACTED_PAN]',
  UPI: '[REDACTED_UPI]',
  IFSC: '[REDACTED_IFSC]',
  EMAIL: '[REDACTED_EMAIL]',
  IP: '[REDACTED_IP]',
  PHONE: '[REDACTED_PHONE]',
};

const PSEUDONYM_PREFIX: Record<PiiCategory, string> = {
  CUSTOM: 'TERM',
  SECRET: 'SECRET',
  EMAIL: 'USER',
  CREDIT_CARD: 'CARD',
  PAN: 'PAN',
  UPI: 'UPI',
  IFSC: 'IFSC',
  AADHAAR: 'AADHAAR',
  PHONE: 'PHONE',
  IP: 'IP',
};

export interface PseudonymizerState {
  map: Map<string, PseudonymEntry>;
  counters: Record<PiiCategory, number>;
}

export function createPseudonymizerState(): PseudonymizerState {
  return {
    map: new Map(),
    counters: {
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
  };
}

export function getOrAssignPseudonym(
  state: PseudonymizerState,
  match: PiiMatch,
): string {
  const key = `${match.category}::${match.normalized}`;
  const existing = state.map.get(key);
  if (existing) {
    existing.occurrences += 1;
    return existing.token;
  }

  state.counters[match.category] += 1;
  const num = String(state.counters[match.category]).padStart(2, '0');
  const token = `${PSEUDONYM_PREFIX[match.category]}_${num}`;
  state.map.set(key, {
    token,
    category: match.category,
    normalized: match.normalized,
    sampleOriginal: match.raw,
    occurrences: 1,
  });
  return token;
}

function partialMaskValue(match: PiiMatch): string {
  switch (match.category) {
    case 'CUSTOM': {
      const trimmed = match.raw.trim();
      if (trimmed.length <= 3) return '****';
      return `${trimmed[0]}${'*'.repeat(Math.min(6, trimmed.length - 2))}${trimmed[trimmed.length - 1]}`;
    }
    case 'CREDIT_CARD': {
      const digits = stripSeparators(match.raw);
      const last4 = digits.slice(-4);
      if (digits.length === 15) {
        return `XXXX-XXXXXX-${last4}`;
      }
      if (digits.length <= 14) {
        return `XXXX-XXXX-${last4}`;
      }
      return `XXXX-XXXX-XXXX-${last4}`;
    }
    case 'AADHAAR': {
      const digits = stripSeparators(match.raw);
      return `XXXX-XXXX-${digits.slice(-4)}`;
    }
    case 'PAN': {
      const upper = match.raw.toUpperCase();
      return `${upper.slice(0, 5)}****${upper.slice(9)}`;
    }
    case 'UPI': {
      const atIdx = match.raw.indexOf('@');
      if (atIdx <= 0) return '***@upi';
      const handle = match.raw.slice(0, atIdx);
      const bank = match.raw.slice(atIdx + 1);
      const visible = handle.length <= 2 ? handle.slice(0, 1) : handle.slice(0, 2);
      return `${visible}***@${bank}`;
    }
    case 'IFSC': {
      const upper = match.raw.toUpperCase();
      return `${upper.slice(0, 4)}0XXXXX${upper.slice(-1)}`;
    }
    case 'EMAIL': {
      const atIdx = match.raw.indexOf('@');
      if (atIdx <= 0) return '***@***';
      const local = match.raw.slice(0, atIdx);
      const domain = match.raw.slice(atIdx + 1);
      const visible = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
      return `${visible}***@${domain}`;
    }
    case 'PHONE': {
      const digits = match.raw.replace(/\D/g, '');
      const last4 = digits.slice(-4);
      if (match.meta?.region === 'IN') {
        return `+91-XXXXXX${last4}`;
      }
      const trimmed = match.raw.trim();
      if (trimmed.startsWith('+')) {
        const ccMatch = /^\+(\d{1,3})/.exec(trimmed);
        const cc = ccMatch ? ccMatch[1] : '';
        const maskedLen = Math.max(4, digits.length - cc.length - 4);
        return `+${cc}-${'X'.repeat(maskedLen)}${last4}`;
      }
      const maskedLen = Math.max(4, digits.length - 4);
      return `${'X'.repeat(maskedLen)}${last4}`;
    }
    case 'SECRET': {
      if (match.raw.startsWith('-----BEGIN')) {
        return '-----BEGIN PRIVATE KEY-----[MASKED]-----END PRIVATE KEY-----';
      }
      const dbMatch = /^([a-zA-Z0-9+]+:\/\/)([^:@\s]+):(.+)@([^@\s]+)$/.exec(
        match.raw,
      );
      if (dbMatch) {
        return `${dbMatch[1]}***:***@${dbMatch[4]}`;
      }
      if (match.raw.length <= 10) {
        return '••••••••';
      }
      return `${match.raw.slice(0, 4)}••••••••${match.raw.slice(-4)}`;
    }
    case 'IP': {
      if (match.meta?.version === 'IPv6' || match.raw.includes(':')) {
        const parts = match.raw.split(':').filter(Boolean);
        if (parts.length >= 2) {
          return `${parts[0]}:${parts[1]}:XXXX::XXXX`;
        }
        return 'XXXX:XXXX::XXXX';
      }
      const octets = match.raw.split('.');
      if (octets.length === 4) {
        return `${octets[0]}.${octets[1]}.XXX.XXX`;
      }
      return 'XXX.XXX.XXX.XXX';
    }
  }
}

export function formatReplacement(
  match: PiiMatch,
  options: RedactionOptions,
  pseudonymState: PseudonymizerState,
): string {
  switch (options.mode) {
    case 'full':
      return options.useTypedBlocks
        ? TYPED_BLOCK_LABELS[match.category]
        : '[REDACTED]';
    case 'partial':
      return partialMaskValue(match);
    case 'pseudonymize':
      return getOrAssignPseudonym(pseudonymState, match);
  }
}

export function computeRiskSummary(counts: Record<PiiCategory, number>): RiskSummary {
  const scoreCategory = (count: number, base: number, extra: number) =>
    count > 0 ? base + Math.min(count - 1, 4) * extra : 0;

  const rawScore =
    scoreCategory(counts.CUSTOM, 15, 4) +
    scoreCategory(counts.SECRET, 34, 8) +
    scoreCategory(counts.CREDIT_CARD, 28, 7) +
    scoreCategory(counts.AADHAAR, 26, 7) +
    scoreCategory(counts.PAN, 20, 5) +
    scoreCategory(counts.UPI, 16, 4) +
    scoreCategory(counts.IFSC, 12, 3) +
    scoreCategory(counts.EMAIL, 12, 3) +
    scoreCategory(counts.PHONE, 12, 3) +
    scoreCategory(counts.IP, 8, 2);

  const score = Math.min(100, rawScore);
  let level: RiskSummary['level'] = 'LOW';
  if (score >= 85) level = 'CRITICAL';
  else if (score >= 60) level = 'HIGH';
  else if (score >= 30) level = 'MODERATE';

  const frameworks: ComplianceFramework[] = [];
  if (counts.SECRET > 0) {
    frameworks.push('SOC 2 / ISO 27001');
  }
  if (counts.CREDIT_CARD > 0) {
    frameworks.push('PCI-DSS');
  }
  if (
    counts.AADHAAR > 0 ||
    counts.PAN > 0 ||
    counts.UPI > 0 ||
    counts.IFSC > 0 ||
    counts.PHONE > 0 ||
    counts.EMAIL > 0
  ) {
    frameworks.push('India DPDP Act');
  }
  if (
    counts.EMAIL > 0 ||
    counts.PHONE > 0 ||
    counts.IP > 0 ||
    counts.CREDIT_CARD > 0
  ) {
    frameworks.push('GDPR');
  }

  return { score, level, frameworks };
}

export function redactWithDetection(
  text: string,
  detection: DetectionResult,
  options: RedactionOptions,
  sharedPseudonymState?: PseudonymizerState,
): RedactionResult {
  const pseudonymState = sharedPseudonymState ?? createPseudonymizerState();
  const segments: RedactedSegment[] = [];
  let cursor = 0;

  for (const match of detection.matches) {
    if (match.start > cursor) {
      segments.push({
        text: text.slice(cursor, match.start),
        isRedacted: false,
      });
    }
    const replacement = formatReplacement(match, options, pseudonymState);
    segments.push({
      text: replacement,
      isRedacted: true,
      category: match.category,
      original: match.raw,
      validationNote: match.validationNote,
      matchId: match.id,
    });
    cursor = match.end;
  }

  if (cursor < text.length) {
    segments.push({
      text: text.slice(cursor),
      isRedacted: false,
    });
  }

  const sanitizedText = segments.map((s) => s.text).join('');
  const pseudonymMap = Array.from(pseudonymState.map.values());
  const risk = computeRiskSummary(detection.counts);

  return {
    sanitizedText,
    segments,
    detection,
    pseudonymMap,
    risk,
  };
}

export function redactText(
  text: string,
  options: RedactionOptions,
  sharedPseudonymState?: PseudonymizerState,
): RedactionResult {
  const detection = detectPii(text, options.customTerms);
  return redactWithDetection(text, detection, options, sharedPseudonymState);
}

/**
 * Replaces Fake Label tokens (e.g. USER_01, PAN_01, UPI_01) inside an AI response
 * back to their original values using the volatile browser-only pseudonym map.
 */
export function rehydrateAiReply(
  aiReply: string,
  entries: readonly PseudonymEntry[],
): { restoredText: string; replacementsCount: number } {
  if (!aiReply || entries.length === 0) {
    return { restoredText: aiReply, replacementsCount: 0 };
  }
  const byToken = new Map<string, string>();
  for (const entry of entries) {
    byToken.set(entry.token, entry.sampleOriginal);
  }
  const escapedTokens = Array.from(byToken.keys())
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escapedTokens.length === 0) {
    return { restoredText: aiReply, replacementsCount: 0 };
  }
  const tokenRegex = new RegExp(`\\b(${escapedTokens.join('|')})\\b`, 'g');
  let replacementsCount = 0;
  const restoredText = aiReply.replace(tokenRegex, (matched) => {
    const orig = byToken.get(matched);
    if (orig !== undefined) {
      replacementsCount += 1;
      return orig;
    }
    return matched;
  });
  return { restoredText, replacementsCount };
}
