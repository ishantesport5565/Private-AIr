import type { PiiCategory } from '../engine/types';

export interface CategoryTheme {
  label: string;
  shortLabel: string;
  chipBg: string;
  chipText: string;
  chipBorder: string;
  highlightBg: string;
  highlightBorder: string;
  redactedBg: string;
  dotColor: string;
}

export const CATEGORY_ORDER: PiiCategory[] = [
  'SECRET',
  'CREDIT_CARD',
  'AADHAAR',
  'PAN',
  'EMAIL',
  'IP',
  'PHONE',
];

export const CATEGORY_THEME: Record<PiiCategory, CategoryTheme> = {
  SECRET: {
    label: 'API Key / Secret',
    shortLabel: 'Secret',
    chipBg: 'bg-[#8b5cf6]/15',
    chipText: 'text-[#a78bfa]',
    chipBorder: 'border-[#8b5cf6]/45',
    highlightBg: 'bg-[#8b5cf6]/20 hover:bg-[#8b5cf6]/30',
    highlightBorder: 'border-[#8b5cf6]/65',
    redactedBg:
      'bg-[var(--bg-card-solid)] text-[#a78bfa] border-[#8b5cf6]/55',
    dotColor: 'bg-[#8b5cf6]',
  },
  CREDIT_CARD: {
    label: 'Credit Card',
    shortLabel: 'Card',
    chipBg: 'bg-[#f43f5e]/12',
    chipText: 'text-[#f43f5e]',
    chipBorder: 'border-[#f43f5e]/40',
    highlightBg: 'bg-[#f43f5e]/18 hover:bg-[#f43f5e]/28',
    highlightBorder: 'border-[#f43f5e]/60',
    redactedBg: 'bg-[var(--bg-card-solid)] text-[#f43f5e] border-[#f43f5e]/55',
    dotColor: 'bg-[#ff00c1]',
  },
  AADHAAR: {
    label: 'Aadhaar',
    shortLabel: 'Aadhaar',
    chipBg: 'bg-emerald-500/12',
    chipText: 'text-emerald-400',
    chipBorder: 'border-emerald-500/40',
    highlightBg: 'bg-emerald-500/18 hover:bg-emerald-500/28',
    highlightBorder: 'border-emerald-500/60',
    redactedBg:
      'bg-[var(--bg-card-solid)] text-emerald-400 border-emerald-500/55',
    dotColor: 'bg-[#00ff9c]',
  },
  PAN: {
    label: 'Indian PAN',
    shortLabel: 'PAN',
    chipBg: 'bg-amber-500/12',
    chipText: 'text-amber-400',
    chipBorder: 'border-amber-500/40',
    highlightBg: 'bg-amber-500/18 hover:bg-amber-500/28',
    highlightBorder: 'border-amber-500/60',
    redactedBg: 'bg-[var(--bg-card-solid)] text-amber-400 border-amber-500/55',
    dotColor: 'bg-amber-400',
  },
  EMAIL: {
    label: 'Email',
    shortLabel: 'Email',
    chipBg: 'bg-[#00f3ff]/12',
    chipText: 'text-[var(--accent-cyan)]',
    chipBorder: 'border-[#00f3ff]/40',
    highlightBg: 'bg-[#00f3ff]/15 hover:bg-[#00f3ff]/25',
    highlightBorder: 'border-[#00f3ff]/60',
    redactedBg:
      'bg-[var(--bg-card-solid)] text-[var(--accent-cyan)] border-[#00f3ff]/55',
    dotColor: 'bg-[#00f3ff]',
  },
  IP: {
    label: 'IP Address',
    shortLabel: 'IP',
    chipBg: 'bg-sky-500/12',
    chipText: 'text-sky-400',
    chipBorder: 'border-sky-500/40',
    highlightBg: 'bg-sky-500/15 hover:bg-sky-500/25',
    highlightBorder: 'border-sky-400/60',
    redactedBg: 'bg-[var(--bg-card-solid)] text-sky-400 border-sky-500/55',
    dotColor: 'bg-sky-400',
  },
  PHONE: {
    label: 'Phone',
    shortLabel: 'Phone',
    chipBg: 'bg-teal-500/12',
    chipText: 'text-teal-400',
    chipBorder: 'border-teal-500/40',
    highlightBg: 'bg-teal-500/15 hover:bg-teal-500/25',
    highlightBorder: 'border-teal-400/60',
    redactedBg: 'bg-[var(--bg-card-solid)] text-teal-400 border-teal-500/55',
    dotColor: 'bg-teal-400',
  },
};
