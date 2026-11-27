export function stripSeparators(value: string): string {
  return value.replace(/[\s-]/g, '');
}

/**
 * Validates a 13-19 digit payment card number using the Luhn mod-10 algorithm.
 * Rejects non-digit inputs and uniform repeated digits (e.g. all zeros).
 */
export function isValidLuhn(input: string): boolean {
  const digits = stripSeparators(input);
  if (!/^\d{13,19}$/.test(digits)) {
    return false;
  }
  if (/^(\d)\1+$/.test(digits)) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = digits.charCodeAt(i) - 48;
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function classifyCardNetwork(input: string): string {
  const digits = stripSeparators(input);
  if (/^4/.test(digits)) return 'Visa';
  if (/^3[47]/.test(digits)) return 'American Express';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) {
    return 'Mastercard';
  }
  if (/^(60|6521|6522|81|82|508)/.test(digits)) return 'RuPay / Discover';
  if (/^35/.test(digits)) return 'JCB';
  return 'Payment Card';
}

// Verhoeff dihedral group D5 multiplication table
const VERHOEFF_D: readonly (readonly number[])[] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

// Verhoeff permutation table
const VERHOEFF_P: readonly (readonly number[])[] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

const VERHOEFF_INV: readonly number[] = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

/**
 * Validates a 12-digit Indian Aadhaar UID using UIDAI prefix rules (cannot start
 * with 0 or 1) and the Verhoeff checksum algorithm.
 */
export function isValidVerhoeff(input: string): boolean {
  const digits = stripSeparators(input);
  if (!/^[2-9]\d{11}$/.test(digits)) {
    return false;
  }

  let checksum = 0;
  for (let i = 0; i < digits.length; i++) {
    const digit = digits.charCodeAt(digits.length - 1 - i) - 48;
    checksum = VERHOEFF_D[checksum][VERHOEFF_P[i % 8][digit]];
  }

  return checksum === 0;
}

/**
 * Computes the Verhoeff check digit for an 11-digit payload (used in test generation).
 */
export function computeVerhoeffCheckDigit(elevenDigits: string): string {
  const digits = stripSeparators(elevenDigits);
  let c = 0;
  for (let i = 0; i < digits.length; i++) {
    const digit = digits.charCodeAt(digits.length - 1 - i) - 48;
    c = VERHOEFF_D[c][VERHOEFF_P[(i + 1) % 8][digit]];
  }
  return String(VERHOEFF_INV[c]);
}

const PAN_ENTITY_CODES: Record<string, string> = {
  P: 'Individual / Person',
  C: 'Company',
  H: 'HUF (Hindu Undivided Family)',
  F: 'Firm / Partnership',
  A: 'AOP (Association of Persons)',
  T: 'Trust',
  B: 'BOI (Body of Individuals)',
  L: 'Local Authority',
  J: 'Artificial Juridical Person',
  G: 'Government',
};

export function classifyPanType(pan: string): { code: string; label: string } {
  const normalized = pan.trim().toUpperCase();
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(normalized)) {
    return { code: '?', label: 'Invalid PAN Format' };
  }
  const code = normalized.charAt(3);
  return {
    code,
    label: PAN_ENTITY_CODES[code] ?? 'Other Entity',
  };
}

export function isValidIPv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^(?:0|[1-9]\d{0,2})$/.test(part)) return false;
    const num = Number(part);
    return num >= 0 && num <= 255;
  });
}

export function isValidIPv6(ip: string): boolean {
  if (!ip.includes(':')) return false;
  const doubleColonParts = ip.split('::');
  if (doubleColonParts.length > 2) return false;

  const left = doubleColonParts[0] ? doubleColonParts[0].split(':') : [];
  const right =
    doubleColonParts.length === 2 && doubleColonParts[1]
      ? doubleColonParts[1].split(':')
      : [];

  const isHexGroup = (g: string) => /^[0-9a-fA-F]{1,4}$/.test(g);

  if (!left.every(isHexGroup) || !right.every(isHexGroup)) {
    return false;
  }

  const totalGroups = left.length + right.length;
  if (doubleColonParts.length === 1) {
    return totalGroups === 8;
  }
  return totalGroups < 8;
}
