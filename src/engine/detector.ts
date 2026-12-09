import {
  classifyCardNetwork,
  classifyPanType,
  isValidIPv4,
  isValidIPv6,
  isValidLuhn,
  isValidVerhoeff,
  stripSeparators,
} from './validators';
import type {
  DetectionResult,
  PiiCategory,
  PiiMatch,
  RejectedCandidate,
} from './types';

export const CATEGORY_PRIORITY: Record<PiiCategory, number> = {
  CUSTOM: 10,
  SECRET: 9,
  CREDIT_CARD: 8,
  AADHAAR: 7,
  PAN: 6,
  UPI: 5,
  IFSC: 4,
  EMAIL: 3,
  IP: 2,
  PHONE: 1,
};

const SECRET_PATTERNS: { regex: RegExp; label: string }[] = [
  {
    regex:
      /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/g,
    label: 'Private key PEM block',
  },
  {
    regex:
      /(?<![A-Za-z0-9_-])eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(?![A-Za-z0-9_-])/g,
    label: 'JWT authentication token',
  },
  {
    regex: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/[^\s:@]+:[^\s@]+@[^\s"']+/gi,
    label: 'Database URI with embedded credentials',
  },
  {
    regex: /(?<![A-Z0-9])AKIA[0-9A-Z]{16}(?![A-Z0-9])/g,
    label: 'AWS Access Key ID',
  },
  {
    regex:
      /(?<![A-Za-z0-9_])(?:(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{22,})(?![A-Za-z0-9_])/g,
    label: 'GitHub personal access token',
  },
  {
    regex:
      /(?<![A-Za-z0-9_-])(?:sk_(?:live|test)_[A-Za-z0-9]{16,}|pk_(?:live|test)_[A-Za-z0-9]{16,}|sk-(?:proj-)?[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35})(?![A-Za-z0-9_-])/g,
    label: 'Cloud / Payment / AI API key',
  },
  {
    regex:
      /(?<=\bBearer\s+)[A-Za-z0-9._~+/=-]{16,}(?![A-Za-z0-9._~+/=-])/gi,
    label: 'HTTP Bearer token',
  },
];

const CARD_CANDIDATE_REGEX =
  /(?<![+\w-])(?<!\d\.)\d(?:[ -]?\d){12,18}(?![\w-])(?!(?:\.\d))/g;

const AADHAAR_CANDIDATE_REGEX =
  /(?<![+\w-])(?<!\d\.)(?:\d{4}[ -]\d{4}[ -]\d{4}|\d{12})(?![\w-])(?!(?:\.\d))/g;

const PAN_REGEX =
  /(?<![A-Za-z0-9])[A-Za-z]{5}[0-9]{4}[A-Za-z](?![A-Za-z0-9])/gi;

const UPI_REGEX =
  /(?<![A-Za-z0-9._-])[A-Za-z0-9._-]{2,64}@(?:okicici|okhdfcbank|okaxis|oksbi|ybl|ibl|axl|paytm|upi|icici|sbi|hdfcbank|axisbank|kotak|apl|abfspay|freecharge|airtel|jio|waicici|wahdfcbank|wasbi|postbank|fam|pingpay|jupiteraxis)(?![A-Za-z0-9.])/gi;

const IFSC_REGEX =
  /(?<![A-Za-z0-9])[A-Za-z]{4}0[A-Za-z0-9]{6}(?![A-Za-z0-9])/gi;

const EMAIL_REGEX =
  /(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?![A-Za-z0-9-])(?!(?:\.[A-Za-z0-9]))/g;

const IPV4_REGEX =
  /(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?![\d])(?!(?:\.\d))/g;

const IPV6_CANDIDATE_REGEX =
  /(?<![A-Fa-f0-9:])(?:[A-Fa-f0-9]{0,4}:){2,7}[A-Fa-f0-9]{0,4}(?![A-Fa-f0-9:])/g;

const INTL_PHONE_REGEX =
  /(?<![\w+])(?:\+91[\s.-]?[6-9]\d{4}[\s.-]?\d{5}|\+[1-9]\d{0,2}[\s.-]?(?:\(\d{1,4}\)[\s.-]?)?(?:\d[\s.-]?){6,12}\d)(?![\w-])(?!(?:\.\d))/g;

const LOCAL_PHONE_REGEX =
  /(?<![+\w-])(?<!\d\.)(?:0?[6-9]\d{4}[\s-]?\d{5}|\(\d{3}\)[\s.-]?\d{3}[\s.-]?\d{4})(?![\w-])(?!(?:\.\d))/g;

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 11 && /^0[6-9]/.test(digits)) {
    return `+91${digits.slice(1)}`;
  }
  return raw.trim().startsWith('+') ? `+${digits}` : digits;
}

function spansOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function emptyCounts(): Record<PiiCategory, number> {
  return {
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
}

export function detectPii(
  text: string,
  customTerms?: readonly string[],
): DetectionResult {
  if (!text) {
    return {
      matches: [],
      rejectedCandidates: [],
      counts: emptyCounts(),
      totalDetected: 0,
      luhnSkippedCount: 0,
      verhoeffSkippedCount: 0,
    };
  }

  const candidates: PiiMatch[] = [];
  const rejectedCandidates: RejectedCandidate[] = [];
  let seq = 0;

  // -1. User-supplied custom sensitive phrases (Names, DOBs, Addresses, Internal Codename)
  if (customTerms && customTerms.length > 0) {
    for (const rawTerm of customTerms) {
      const term = rawTerm.trim();
      if (term.length < 2) continue;
      const termRegex = new RegExp(escapeRegExp(term), 'gi');
      for (const m of text.matchAll(termRegex)) {
        const matched = m[0];
        const start = m.index ?? 0;
        const end = start + matched.length;
        candidates.push({
          id: `m_${++seq}`,
          category: 'CUSTOM',
          start,
          end,
          raw: matched,
          normalized: term.toLowerCase(),
          validationNote: `Custom sensitive term matched ("${term}")`,
        });
      }
    }
  }

  // 0. Secrets, API Keys, JWTs, Private Keys & DB Credentials
  for (const { regex, label } of SECRET_PATTERNS) {
    for (const m of text.matchAll(regex)) {
      const raw = m[0];
      const start = m.index ?? 0;
      const end = start + raw.length;
      candidates.push({
        id: `m_${++seq}`,
        category: 'SECRET',
        start,
        end,
        raw,
        normalized: raw.trim(),
        validationNote: `${label} detected`,
        meta: { secretKind: label },
      });
    }
  }

  // 1. Credit Cards (13-19 digits, Luhn validated)
  for (const m of text.matchAll(CARD_CANDIDATE_REGEX)) {
    const raw = m[0];
    const start = m.index ?? 0;
    const end = start + raw.length;
    const digits = stripSeparators(raw);

    if (isValidLuhn(digits)) {
      const network = classifyCardNetwork(digits);
      candidates.push({
        id: `m_${++seq}`,
        category: 'CREDIT_CARD',
        start,
        end,
        raw,
        normalized: digits,
        validationNote: `Luhn verified · ${network} (${digits.length} digits)`,
        meta: { network },
      });
    } else {
      rejectedCandidates.push({
        id: `r_${++seq}`,
        intendedCategory: 'CREDIT_CARD',
        start,
        end,
        raw,
        reason: 'FAILED_LUHN',
        detail: `Failed Luhn mod-10 checksum (${digits.length} digits) — preserved as non-card ID`,
      });
    }
  }

  // 2. Aadhaar (12 digits, UIDAI prefix + Verhoeff validated)
  for (const m of text.matchAll(AADHAAR_CANDIDATE_REGEX)) {
    const raw = m[0];
    const start = m.index ?? 0;
    const end = start + raw.length;
    const digits = stripSeparators(raw);

    if (digits[0] === '0' || digits[0] === '1') {
      rejectedCandidates.push({
        id: `r_${++seq}`,
        intendedCategory: 'AADHAAR',
        start,
        end,
        raw,
        reason: 'INVALID_AADHAAR_PREFIX',
        detail: `Starts with '${digits[0]}' (Aadhaar UIDs only begin with 2–9) — preserved`,
      });
    } else if (!isValidVerhoeff(digits)) {
      rejectedCandidates.push({
        id: `r_${++seq}`,
        intendedCategory: 'AADHAAR',
        start,
        end,
        raw,
        reason: 'FAILED_VERHOEFF',
        detail: 'Failed Verhoeff checksum — preserved as non-Aadhaar 12-digit ID',
      });
    } else {
      candidates.push({
        id: `m_${++seq}`,
        category: 'AADHAAR',
        start,
        end,
        raw,
        normalized: digits,
        validationNote: 'Verhoeff checksum verified (12-digit UIDAI Aadhaar)',
      });
    }
  }

  // 3. Indian PAN
  for (const m of text.matchAll(PAN_REGEX)) {
    const raw = m[0];
    const start = m.index ?? 0;
    const end = start + raw.length;
    const panInfo = classifyPanType(raw);
    candidates.push({
      id: `m_${++seq}`,
      category: 'PAN',
      start,
      end,
      raw,
      normalized: raw.toUpperCase(),
      validationNote: `PAN structure verified · Type '${panInfo.code}': ${panInfo.label}`,
      meta: { panTypeCode: panInfo.code, panTypeLabel: panInfo.label },
    });
  }

  // 3b. Indian UPI Handles (e.g. name@okicici, phone@ybl)
  for (const m of text.matchAll(UPI_REGEX)) {
    const raw = m[0];
    const start = m.index ?? 0;
    const end = start + raw.length;
    const psp = raw.split('@')[1]?.toLowerCase() ?? 'upi';
    candidates.push({
      id: `m_${++seq}`,
      category: 'UPI',
      start,
      end,
      raw,
      normalized: raw.toLowerCase(),
      validationNote: `Indian UPI VPA verified (@${psp})`,
    });
  }

  // 3c. Indian Bank IFSC Codes (4 letters + '0' + 6 alphanumeric)
  for (const m of text.matchAll(IFSC_REGEX)) {
    const raw = m[0];
    const start = m.index ?? 0;
    const end = start + raw.length;
    const bankCode = raw.slice(0, 4).toUpperCase();
    candidates.push({
      id: `m_${++seq}`,
      category: 'IFSC',
      start,
      end,
      raw,
      normalized: raw.toUpperCase(),
      validationNote: `RBI IFSC bank branch code (${bankCode})`,
    });
  }

  // 4. Emails
  for (const m of text.matchAll(EMAIL_REGEX)) {
    const raw = m[0];
    if (raw.includes('..')) continue;
    const start = m.index ?? 0;
    const end = start + raw.length;
    candidates.push({
      id: `m_${++seq}`,
      category: 'EMAIL',
      start,
      end,
      raw,
      normalized: raw.trim().toLowerCase(),
      validationNote: 'RFC email syntax matched',
    });
  }

  // 5. IPv4 & IPv6
  for (const m of text.matchAll(IPV4_REGEX)) {
    const raw = m[0];
    if (!isValidIPv4(raw)) continue;
    const start = m.index ?? 0;
    const end = start + raw.length;
    candidates.push({
      id: `m_${++seq}`,
      category: 'IP',
      start,
      end,
      raw,
      normalized: raw,
      validationNote: 'Valid IPv4 address (4 octets in 0–255)',
      meta: { version: 'IPv4' },
    });
  }

  for (const m of text.matchAll(IPV6_CANDIDATE_REGEX)) {
    const raw = m[0];
    if (!isValidIPv6(raw)) continue;
    const start = m.index ?? 0;
    const end = start + raw.length;
    candidates.push({
      id: `m_${++seq}`,
      category: 'IP',
      start,
      end,
      raw,
      normalized: raw.toLowerCase(),
      validationNote: 'Valid IPv6 address',
      meta: { version: 'IPv6' },
    });
  }

  // 6. Phone numbers (Indian +91 / 10-digit [6-9]xxxxxxxxx and International)
  const addPhoneCandidate = (raw: string, start: number) => {
    const end = start + raw.length;
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) return;

    // Never clip inside a rejected 12–19 digit numeric ID (e.g. failed Luhn/Verhoeff)
    const insideRejected = rejectedCandidates.some((rej) =>
      spansOverlap(start, end, rej.start, rej.end),
    );
    if (insideRejected) return;

    const isIndian =
      (digits.length === 10 && /^[6-9]/.test(digits)) ||
      (digits.length === 11 && /^0[6-9]/.test(digits)) ||
      (digits.length === 12 && /^91[6-9]/.test(digits));

    candidates.push({
      id: `m_${++seq}`,
      category: 'PHONE',
      start,
      end,
      raw,
      normalized: normalizePhone(raw),
      validationNote: isIndian
        ? 'Indian mobile format verified (+91 / [6-9]xxxxxxxxx)'
        : 'International E.164/regional phone format matched',
      meta: { region: isIndian ? 'IN' : 'INTL' },
    });
  };

  for (const m of text.matchAll(INTL_PHONE_REGEX)) {
    addPhoneCandidate(m[0], m.index ?? 0);
  }
  for (const m of text.matchAll(LOCAL_PHONE_REGEX)) {
    addPhoneCandidate(m[0], m.index ?? 0);
  }

  // Deterministic overlap resolution:
  // Higher category priority first, then longer span, then earlier start.
  const sortedForResolution = [...candidates].sort((a, b) => {
    const priDiff = CATEGORY_PRIORITY[b.category] - CATEGORY_PRIORITY[a.category];
    if (priDiff !== 0) return priDiff;
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const accepted: PiiMatch[] = [];
  for (const cand of sortedForResolution) {
    const overlaps = accepted.some((acc) =>
      spansOverlap(cand.start, cand.end, acc.start, acc.end),
    );
    if (!overlaps) {
      accepted.push(cand);
    }
  }

  accepted.sort((a, b) => a.start - b.start);

  // Filter out rejected candidates that overlap accepted matches (e.g. phone or card)
  const filteredRejected = rejectedCandidates.filter(
    (rej) =>
      !accepted.some((acc) =>
        spansOverlap(rej.start, rej.end, acc.start, acc.end),
      ),
  );

  const counts = emptyCounts();
  for (const match of accepted) {
    counts[match.category] += 1;
  }

  const luhnSkippedCount = filteredRejected.filter(
    (r) => r.intendedCategory === 'CREDIT_CARD',
  ).length;
  const verhoeffSkippedCount = filteredRejected.filter(
    (r) => r.intendedCategory === 'AADHAAR',
  ).length;

  return {
    matches: accepted,
    rejectedCandidates: filteredRejected,
    counts,
    totalDetected: accepted.length,
    luhnSkippedCount,
    verhoeffSkippedCount,
  };
}
