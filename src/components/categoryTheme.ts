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
  barHex: string;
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
    chipBg: 'bg-rose-500/15',
    chipText: 'text-rose-400',
    chipBorder: 'border-rose-500/45',
    highlightBg: 'bg-rose-500/20 hover:bg-rose-500/35',
    highlightBorder: 'border-rose-500/70',
    redactedBg: 'bg-[#040711] text-rose-400 border-rose-500/60',
    dotColor: 'bg-rose-400',
    barHex: '#fb7185',
  },
  CREDIT_CARD: {
    label: 'Credit Card',
    shortLabel: 'Card',
    chipBg: 'bg-orange-500/15',
    chipText: 'text-orange-400',
    chipBorder: 'border-orange-500/45',
    highlightBg: 'bg-orange-500/20 hover:bg-orange-500/35',
    highlightBorder: 'border-orange-500/70',
    redactedBg: 'bg-[#040711] text-orange-400 border-orange-500/60',
    dotColor: 'bg-orange-400',
    barHex: '#fb923c',
  },
  AADHAAR: {
    label: 'Aadhaar',
    shortLabel: 'Aadhaar',
    chipBg: 'bg-emerald-500/15',
    chipText: 'text-emerald-400',
    chipBorder: 'border-emerald-500/45',
    highlightBg: 'bg-emerald-500/20 hover:bg-emerald-500/35',
    highlightBorder: 'border-emerald-500/70',
    redactedBg: 'bg-[#040711] text-emerald-400 border-emerald-500/60',
    dotColor: 'bg-emerald-400',
    barHex: '#34d399',
  },
  PAN: {
    label: 'Indian PAN',
    shortLabel: 'PAN',
    chipBg: 'bg-amber-500/15',
    chipText: 'text-amber-400',
    chipBorder: 'border-amber-500/45',
    highlightBg: 'bg-amber-500/20 hover:bg-amber-500/35',
    highlightBorder: 'border-amber-500/70',
    redactedBg: 'bg-[#040711] text-amber-400 border-amber-500/60',
    dotColor: 'bg-amber-400',
    barHex: '#fbbf24',
  },
  EMAIL: {
    label: 'Email',
    shortLabel: 'Email',
    chipBg: 'bg-[#2557ff]/20',
    chipText: 'text-[#84adff]',
    chipBorder: 'border-[#4f86ff]/50',
    highlightBg: 'bg-[#2557ff]/25 hover:bg-[#2557ff]/40',
    highlightBorder: 'border-[#4f86ff]/75',
    redactedBg: 'bg-[#040711] text-[#84adff] border-[#4f86ff]/65',
    dotColor: 'bg-[#4f86ff]',
    barHex: '#4f86ff',
  },
  IP: {
    label: 'IP Address',
    shortLabel: 'IP',
    chipBg: 'bg-sky-500/15',
    chipText: 'text-sky-300',
    chipBorder: 'border-sky-500/45',
    highlightBg: 'bg-sky-500/20 hover:bg-sky-500/35',
    highlightBorder: 'border-sky-400/70',
    redactedBg: 'bg-[#040711] text-sky-300 border-sky-500/60',
    dotColor: 'bg-sky-400',
    barHex: '#38bdf8',
  },
  PHONE: {
    label: 'Phone',
    shortLabel: 'Phone',
    chipBg: 'bg-teal-500/15',
    chipText: 'text-teal-300',
    chipBorder: 'border-teal-500/45',
    highlightBg: 'bg-teal-500/20 hover:bg-teal-500/35',
    highlightBorder: 'border-teal-400/70',
    redactedBg: 'bg-[#040711] text-teal-300 border-teal-500/60',
    dotColor: 'bg-teal-400',
    barHex: '#2dd4bf',
  },
};
