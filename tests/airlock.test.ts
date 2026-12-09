import { describe, expect, it } from 'vitest';
import { parseCsv, sanitizeCsv, serializeCsv } from '../src/engine/csvHandler';
import { detectPii } from '../src/engine/detector';
import {
  filterDetectionByCategories,
  redactText,
  redactWithDetection,
  rehydrateAiReply,
} from '../src/engine/redactor';
import { SAMPLE_PRESETS } from '../src/engine/samples';
import {
  classifyPanType,
  computeVerhoeffCheckDigit,
  isValidIPv4,
  isValidIPv6,
  isValidLuhn,
  isValidVerhoeff,
} from '../src/engine/validators';

describe('Validators', () => {
  it('validates real Luhn cards and rejects random 16-digit IDs', () => {
    expect(isValidLuhn('4532-0155-7812-3454')).toBe(true);
    expect(isValidLuhn('5425 2334 3010 9903')).toBe(true);
    expect(isValidLuhn('3782-822463-10005')).toBe(true); // 15-digit Amex

    // Random 16-digit order/tracking IDs failing Luhn
    expect(isValidLuhn('9988-7766-5544-3321')).toBe(false);
    expect(isValidLuhn('8472910485729104')).toBe(false);
    // Uniform digits and out-of-range lengths
    expect(isValidLuhn('0000000000000000')).toBe(false);
    expect(isValidLuhn('123456789012')).toBe(false);
  });

  it('validates Verhoeff Aadhaar numbers and rejects invalid prefixes/checksums', () => {
    const valid1 = '49283710562' + computeVerhoeffCheckDigit('49283710562');
    const valid2 = '73829104561' + computeVerhoeffCheckDigit('73829104561');
    expect(isValidVerhoeff(valid1)).toBe(true);
    expect(isValidVerhoeff('4928 3710 5620')).toBe(true);
    expect(isValidVerhoeff(valid2)).toBe(true);

    // Rejects leading 0 or 1 regardless of checksum
    const startsWithZero = '01234567890' + computeVerhoeffCheckDigit('01234567890');
    const startsWithOne = '11234567890' + computeVerhoeffCheckDigit('11234567890');
    expect(isValidVerhoeff(startsWithZero)).toBe(false);
    expect(isValidVerhoeff(startsWithOne)).toBe(false);

    // Rejects corrupted checksum
    expect(isValidVerhoeff('4928 3710 5629')).toBe(false);
  });

  it('classifies PAN 4th character entity types', () => {
    expect(classifyPanType('ABCDE1234F').code).toBe('D');
    expect(classifyPanType('ABCPX1234F')).toEqual({
      code: 'P',
      label: 'Individual / Person',
    });
    expect(classifyPanType('AABCU9603R')).toEqual({
      code: 'C',
      label: 'Company',
    });
    expect(classifyPanType('AAEHA1111B')).toEqual({
      code: 'H',
      label: 'HUF (Hindu Undivided Family)',
    });
  });

  it('validates IPv4 and IPv6 addresses strictly', () => {
    expect(isValidIPv4('192.168.1.1')).toBe(true);
    expect(isValidIPv4('255.255.255.0')).toBe(true);
    expect(isValidIPv4('256.1.1.1')).toBe(false);
    expect(isValidIPv4('192.168.01.1')).toBe(false);

    expect(isValidIPv6('2001:0db8:85a3:0000:0000:8a2e:0370:7334')).toBe(true);
    expect(isValidIPv6('2001:db8::1')).toBe(true);
    expect(isValidIPv6('::1')).toBe(true);
    expect(isValidIPv6('10:54:13')).toBe(false);
  });
});

describe('Detector', () => {
  it('detects all 6 PII categories and tracks skipped false positives', () => {
    const text = [
      'Card: 4532-0155-7812-3454',
      'OrderID: 9988-7766-5544-3321',
      'Aadhaar: 4928 3710 5620',
      'FakeAadhaar: 0123 4567 8901',
      'PAN: BNZPM2501F',
      'Email: ishant.dev@airlock.io',
      'IP: 192.168.42.108',
      'Phone: +91 98765 43210',
    ].join('\n');

    const res = detectPii(text);
    expect(res.counts.CREDIT_CARD).toBe(1);
    expect(res.counts.AADHAAR).toBe(1);
    expect(res.counts.PAN).toBe(1);
    expect(res.counts.EMAIL).toBe(1);
    expect(res.counts.IP).toBe(1);
    expect(res.counts.PHONE).toBe(1);
    expect(res.totalDetected).toBe(6);

    // OrderID failed Luhn and FakeAadhaar failed prefix, neither redacted
    expect(res.luhnSkippedCount).toBe(1);
    expect(res.verhoeffSkippedCount).toBe(1);
    expect(res.rejectedCandidates.map((r) => r.raw)).toEqual([
      '9988-7766-5544-3321',
      '0123 4567 8901',
    ]);
  });

  it('does not falsely clip phone substrings out of rejected 16-digit IDs', () => {
    const text = 'Tracking: 9876543210123456 and Phone: 9876543210';
    const res = detectPii(text);
    // 9876543210123456 fails Luhn -> skipped, not matched as phone
    expect(res.counts.PHONE).toBe(1);
    expect(res.matches[0].raw).toBe('9876543210');
  });

  it('resolves overlapping spans deterministically (EMAIL over PHONE)', () => {
    const text = 'Contact 9876543210@corp.example.com immediately';
    const res = detectPii(text);
    expect(res.totalDetected).toBe(1);
    expect(res.matches[0].category).toBe('EMAIL');
  });

  it('detects PII cleanly when followed by sentence punctuation', () => {
    const text =
      'Email is a@b.co.in. IP is 10.0.0.1. Card is 4532-0155-7812-3454. Aadhaar is 4928 3710 5620. Phone is +91 98765 43210.';
    const res = detectPii(text);
    expect(res.counts.EMAIL).toBe(1);
    expect(res.counts.IP).toBe(1);
    expect(res.counts.CREDIT_CARD).toBe(1);
    expect(res.counts.AADHAAR).toBe(1);
    expect(res.counts.PHONE).toBe(1);
  });
});

describe('Redactor', () => {
  const sample =
    'User ishant@example.com paid with 4532-0155-7812-3454 (ref 9988-7766-5544-3321), Aadhaar 4928 3710 5620, PAN BNZPM2501F, IP 192.168.10.5, phone +91 98765 43210.';

  it('supports Full Mask mode with generic and typed block toggles', () => {
    const generic = redactText(sample, { mode: 'full', useTypedBlocks: false });
    expect(generic.sanitizedText).toContain('[REDACTED]');
    expect(generic.sanitizedText).toContain('9988-7766-5544-3321');
    expect(generic.sanitizedText).not.toContain('4532-0155-7812-3454');

    const typed = redactText(sample, { mode: 'full', useTypedBlocks: true });
    expect(typed.sanitizedText).toContain('[REDACTED_EMAIL]');
    expect(typed.sanitizedText).toContain('[REDACTED_CARD]');
    expect(typed.sanitizedText).toContain('[REDACTED_AADHAAR]');
    expect(typed.sanitizedText).toContain('[REDACTED_PAN]');
    expect(typed.sanitizedText).toContain('[REDACTED_IP]');
    expect(typed.sanitizedText).toContain('[REDACTED_PHONE]');
  });

  it('supports Partial Mask mode preserving verification context', () => {
    const res = redactText(sample, { mode: 'partial' });
    expect(res.sanitizedText).toContain('is***@example.com');
    expect(res.sanitizedText).toContain('XXXX-XXXX-XXXX-3454');
    expect(res.sanitizedText).toContain('XXXX-XXXX-5620');
    expect(res.sanitizedText).toContain('BNZPM****F');
    expect(res.sanitizedText).toContain('192.168.XXX.XXX');
    expect(res.sanitizedText).toContain('+91-XXXXXX3210');
  });

  it('supports Consistent Pseudonymization across normalized variants', () => {
    const repeated = [
      'A: ishant@example.com | 4532-0155-7812-3454 | +91 98765 43210',
      'B: ISHANT@EXAMPLE.COM | 4532015578123454 | 9876543210',
      'C: other@example.com',
    ].join('\n');

    const res = redactText(repeated, { mode: 'pseudonymize' });
    expect(res.sanitizedText).toContain('A: USER_01 | CARD_01 | PHONE_01');
    expect(res.sanitizedText).toContain('B: USER_01 | CARD_01 | PHONE_01');
    expect(res.sanitizedText).toContain('C: USER_02');
    expect(res.pseudonymMap).toHaveLength(4);
    expect(res.pseudonymMap.find((e) => e.token === 'USER_01')?.occurrences).toBe(2);
  });
});

describe('CSV Handler & Sample Presets', () => {
  it('parses and serializes RFC-4180 CSV with quoted commas and escaped quotes', () => {
    const csv = `name,notes,email\n"Sharma, Aarav","VIP ""Gold"" tier",aarav@indipay.in`;
    const parsed = parseCsv(csv);
    expect(parsed).toHaveLength(2);
    expect(parsed[1]).toEqual([
      'Sharma, Aarav',
      'VIP "Gold" tier',
      'aarav@indipay.in',
    ]);
    expect(serializeCsv(parsed)).toBe(csv);
  });

  it('sanitizes CSV per cell with shared pseudonymization and preserves non-Luhn order IDs', () => {
    const csvPreset = SAMPLE_PRESETS.find((p) => p.id === 'customer-data-csv')!;
    const res = sanitizeCsv(csvPreset.content, { mode: 'pseudonymize' });

    expect(res.headers).toContain('email');
    expect(res.rows).toHaveLength(3);
    // Row 1 and Row 3 share aarav.sharma@indipay.in -> USER_01
    expect(res.rows[0][2].sanitized).toBe('USER_01');
    expect(res.rows[2][2].sanitized).toBe('USER_01');
    // Row 2 diya.patel@indipay.in -> USER_02
    expect(res.rows[1][2].sanitized).toBe('USER_02');
    // Order refs fail Luhn and remain intact
    expect(res.rows[0][7].sanitized).toBe('9988776655443321');
    expect(res.aggregatedDetection.luhnSkippedCount).toBeGreaterThanOrEqual(3);

    // Roundtrip re-parse produces valid grid
    const reparsed = parseCsv(res.sanitizedCsv);
    expect(reparsed).toHaveLength(4);
    expect(reparsed[1][1]).toBe('Sharma, Aarav');
    expect(reparsed[1][9]).toBe('Verified KYC, "Priority" tier');
  });

  it('runs all 4 presets cleanly with expected detections', () => {
    for (const preset of SAMPLE_PRESETS) {
      const result = redactText(preset.content, { mode: 'partial' });
      expect(result.detection.totalDetected).toBeGreaterThan(0);
    }
  });

  it('respects disabledCategories across both raw redaction and CSV sanitization', () => {
    const disabled = new Set<'EMAIL'>(['EMAIL']);
    const sample = 'User alice@example.com from 192.168.1.10';
    const filtered = filterDetectionByCategories(detectPii(sample), disabled);
    const rawRes = redactWithDetection(sample, filtered, { mode: 'full' });
    expect(rawRes.sanitizedText).toContain('alice@example.com');
    expect(rawRes.sanitizedText).toContain('[REDACTED]');

    const csvPreset = SAMPLE_PRESETS.find((p) => p.format === 'csv')!;
    const csvRes = sanitizeCsv(csvPreset.content, {
      mode: 'pseudonymize',
      disabledCategories: disabled,
    });
    expect(csvRes.rows[0][2].sanitized).toBe('aarav.sharma@indipay.in');
    expect(csvRes.aggregatedDetection.counts.EMAIL).toBe(0);
  });

  it('detects and masks real-world cybersecurity secrets, JWTs, and DB credentials', () => {
    const ghToken = 'ghp_' + 'a1B2c3D4e5F6'.repeat(3);
    const awsKey = 'AKIA' + 'IOSFODNN7EXAMPLE';
    const jwt =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U';
    const dbUri = 'postgres://admin:S3cr3tP@ss@db.internal:5432/prod';
    const text = `Token=${ghToken}\nAWS=${awsKey}\nAuthorization: Bearer ${jwt}\nDB=${dbUri}`;

    const res = redactText(text, { mode: 'partial' });
    expect(res.detection.counts.SECRET).toBe(4);
    expect(res.detection.counts.EMAIL).toBe(0);
    expect(res.risk.frameworks).toContain('SOC 2 / ISO 27001');
    expect(res.sanitizedText).toContain('postgres://***:***@db.internal:5432/prod');
    expect(res.sanitizedText).not.toContain('S3cr3tP@ss');
    expect(res.sanitizedText).not.toContain(ghToken);

    const pseudo = redactText(text, { mode: 'pseudonymize' });
    expect(pseudo.sanitizedText).toContain('SECRET_01');
    expect(pseudo.sanitizedText).toContain('SECRET_04');
  });

  it('detects lowercase PANs and user-supplied custom sensitive terms (name, DOB)', () => {
    const sample = 'Applicant: Aarav Mehta | DOB: 15-08-1998 | PAN: abcpk1234z';
    const full = redactText(sample, {
      mode: 'full',
      useTypedBlocks: true,
      customTerms: ['Aarav Mehta', '15-08-1998'],
    });

    expect(full.detection.counts.PAN).toBe(1);
    expect(full.detection.counts.CUSTOM).toBe(2);
    expect(full.sanitizedText).toContain('[REDACTED_PAN]');
    expect(full.sanitizedText).toContain('[REDACTED_CUSTOM]');
    expect(full.sanitizedText).not.toContain('Aarav Mehta');
    expect(full.sanitizedText).not.toContain('15-08-1998');
    expect(full.sanitizedText).not.toContain('abcpk1234z');

    const pseudo = redactText(sample, {
      mode: 'pseudonymize',
      customTerms: ['Aarav Mehta'],
    });
    expect(pseudo.sanitizedText).toContain('TERM_01');
    expect(pseudo.sanitizedText).toContain('PAN_01');
  });

  it('detects Indian UPI handles & IFSC codes and supports AI Round-Trip re-hydration', () => {
    const text =
      'Pay to aarav@okicici or 9876543210@ybl | IFSC: SBIN0001234 | Email: dev@corp.in';
    const full = redactText(text, { mode: 'full', useTypedBlocks: true });
    expect(full.detection.counts.UPI).toBe(2);
    expect(full.detection.counts.IFSC).toBe(1);
    expect(full.detection.counts.EMAIL).toBe(1);
    expect(full.sanitizedText).toContain('[REDACTED_UPI]');
    expect(full.sanitizedText).toContain('[REDACTED_IFSC]');
    expect(full.sanitizedText).toContain('[REDACTED_EMAIL]');

    const pseudo = redactText(text, { mode: 'pseudonymize' });
    expect(pseudo.sanitizedText).toContain('UPI_01');
    expect(pseudo.sanitizedText).toContain('IFSC_01');
    expect(pseudo.sanitizedText).toContain('USER_01');

    const aiReply = 'Please settle invoice for USER_01 via UPI_01 (branch IFSC_01).';
    const restored = rehydrateAiReply(aiReply, pseudo.pseudonymMap);
    expect(restored.replacementsCount).toBe(3);
    expect(restored.restoredText).toBe(
      'Please settle invoice for dev@corp.in via aarav@okicici (branch SBIN0001234).',
    );
  });
});
