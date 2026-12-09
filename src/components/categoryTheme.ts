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
  'CUSTOM',
  'SECRET',
  'CREDIT_CARD',
  'AADHAAR',
  'PAN',
  'UPI',
  'IFSC',
  'EMAIL',
  'IP',
  'PHONE',
];

export const CATEGORY_THEME: Record<PiiCategory, CategoryTheme> = {
  CUSTOM: {
    label: 'Custom Keyword',
    shortLabel: 'Custom',
    chipBg: 'bg-sky-500/15',
    chipText: 'text-sky-300',
    chipBorder: 'border-sky-500/60',
    highlightBg: 'bg-sky-500/20 hover:bg-sky-500/35',
    highlightBorder: 'border-sky-400',
    redactedBg: 'bg-black/90 text-sky-300 border-sky-500/70',
    dotColor: 'bg-sky-400',
    barHex: '#38bdf8',
  },
  SECRET: {
    label: 'API Key / Secret',
    shortLabel: 'Secret',
    chipBg: 'bg-[#ff2d2d]/15',
    chipText: 'text-[#ff7575]',
    chipBorder: 'border-[#ff2d2d]',
    highlightBg: 'bg-[#ff2d2d]/22 hover:bg-[#ff2d2d]/36',
    highlightBorder: 'border-[#ff2d2d]',
    redactedBg: 'bg-black/90 text-[#ff7575] border-[#ff2d2d]',
    dotColor: 'bg-[#ff2d2d]',
    barHex: '#ff2d2d',
  },
  CREDIT_CARD: {
    label: 'Credit Card',
    shortLabel: 'Card',
    chipBg: 'bg-red-500/15',
    chipText: 'text-red-400',
    chipBorder: 'border-red-500/60',
    highlightBg: 'bg-red-500/20 hover:bg-red-500/35',
    highlightBorder: 'border-red-500',
    redactedBg: 'bg-black text-red-400 border-red-500/70',
    dotColor: 'bg-red-500',
    barHex: '#ef4444',
  },
  AADHAAR: {
    label: 'Aadhaar',
    shortLabel: 'Aadhaar',
    chipBg: 'bg-emerald-500/15',
    chipText: 'text-emerald-400',
    chipBorder: 'border-emerald-500/60',
    highlightBg: 'bg-emerald-500/20 hover:bg-emerald-500/35',
    highlightBorder: 'border-emerald-500',
    redactedBg: 'bg-black text-emerald-400 border-emerald-500/70',
    dotColor: 'bg-emerald-400',
    barHex: '#10b981',
  },
  PAN: {
    label: 'Indian PAN',
    shortLabel: 'PAN',
    chipBg: 'bg-amber-500/15',
    chipText: 'text-amber-400',
    chipBorder: 'border-amber-500/60',
    highlightBg: 'bg-amber-500/20 hover:bg-amber-500/35',
    highlightBorder: 'border-amber-500',
    redactedBg: 'bg-black text-amber-400 border-amber-500/70',
    dotColor: 'bg-amber-400',
    barHex: '#f59e0b',
  },
  UPI: {
    label: 'UPI Handle',
    shortLabel: 'UPI',
    chipBg: 'bg-orange-500/15',
    chipText: 'text-orange-300',
    chipBorder: 'border-orange-500/60',
    highlightBg: 'bg-orange-500/20 hover:bg-orange-500/35',
    highlightBorder: 'border-orange-400',
    redactedBg: 'bg-black/90 text-orange-300 border-orange-500/70',
    dotColor: 'bg-orange-400',
    barHex: '#fb923c',
  },
  IFSC: {
    label: 'Bank IFSC',
    shortLabel: 'IFSC',
    chipBg: 'bg-lime-500/15',
    chipText: 'text-lime-300',
    chipBorder: 'border-lime-500/60',
    highlightBg: 'bg-lime-500/20 hover:bg-lime-500/35',
    highlightBorder: 'border-lime-400',
    redactedBg: 'bg-black/90 text-lime-300 border-lime-500/70',
    dotColor: 'bg-lime-400',
    barHex: '#a3e635',
  },
  EMAIL: {
    label: 'Email',
    shortLabel: 'Email',
    chipBg: 'bg-white/10',
    chipText: 'text-white',
    chipBorder: 'border-white/45',
    highlightBg: 'bg-white/15 hover:bg-white/25',
    highlightBorder: 'border-white/75',
    redactedBg: 'bg-black text-white border-white/60',
    dotColor: 'bg-white',
    barHex: '#ffffff',
  },
  IP: {
    label: 'IP Address',
    shortLabel: 'IP',
    chipBg: 'bg-zinc-500/20',
    chipText: 'text-zinc-300',
    chipBorder: 'border-zinc-500/60',
    highlightBg: 'bg-zinc-500/25 hover:bg-zinc-500/40',
    highlightBorder: 'border-zinc-400',
    redactedBg: 'bg-black text-zinc-300 border-zinc-500',
    dotColor: 'bg-zinc-400',
    barHex: '#a1a1aa',
  },
  PHONE: {
    label: 'Phone',
    shortLabel: 'Phone',
    chipBg: 'bg-teal-500/15',
    chipText: 'text-teal-300',
    chipBorder: 'border-teal-500/60',
    highlightBg: 'bg-teal-500/20 hover:bg-teal-500/35',
    highlightBorder: 'border-teal-400',
    redactedBg: 'bg-black text-teal-300 border-teal-500/70',
    dotColor: 'bg-teal-400',
    barHex: '#2dd4bf',
  },
};
