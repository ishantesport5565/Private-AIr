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
  'CREDIT_CARD',
  'AADHAAR',
  'PAN',
  'EMAIL',
  'IP',
  'PHONE',
];

export const CATEGORY_THEME: Record<PiiCategory, CategoryTheme> = {
  CREDIT_CARD: {
    label: 'Credit Card',
    shortLabel: 'Card',
    chipBg: 'bg-rose-500/10',
    chipText: 'text-rose-300',
    chipBorder: 'border-rose-500/30',
    highlightBg: 'bg-rose-500/20 hover:bg-rose-500/30',
    highlightBorder: 'border-rose-400/60',
    redactedBg: 'bg-rose-950/80 text-rose-200 border-rose-500/40',
    dotColor: 'bg-rose-400',
  },
  AADHAAR: {
    label: 'Aadhaar',
    shortLabel: 'Aadhaar',
    chipBg: 'bg-amber-500/10',
    chipText: 'text-amber-300',
    chipBorder: 'border-amber-500/30',
    highlightBg: 'bg-amber-500/20 hover:bg-amber-500/30',
    highlightBorder: 'border-amber-400/60',
    redactedBg: 'bg-amber-950/80 text-amber-200 border-amber-500/40',
    dotColor: 'bg-amber-400',
  },
  PAN: {
    label: 'Indian PAN',
    shortLabel: 'PAN',
    chipBg: 'bg-violet-500/10',
    chipText: 'text-violet-300',
    chipBorder: 'border-violet-500/30',
    highlightBg: 'bg-violet-500/20 hover:bg-violet-500/30',
    highlightBorder: 'border-violet-400/60',
    redactedBg: 'bg-violet-950/80 text-violet-200 border-violet-500/40',
    dotColor: 'bg-violet-400',
  },
  EMAIL: {
    label: 'Email',
    shortLabel: 'Email',
    chipBg: 'bg-cyan-500/10',
    chipText: 'text-cyan-300',
    chipBorder: 'border-cyan-500/30',
    highlightBg: 'bg-cyan-500/20 hover:bg-cyan-500/30',
    highlightBorder: 'border-cyan-400/60',
    redactedBg: 'bg-cyan-950/80 text-cyan-200 border-cyan-500/40',
    dotColor: 'bg-cyan-400',
  },
  IP: {
    label: 'IP Address',
    shortLabel: 'IP',
    chipBg: 'bg-sky-500/10',
    chipText: 'text-sky-300',
    chipBorder: 'border-sky-500/30',
    highlightBg: 'bg-sky-500/20 hover:bg-sky-500/30',
    highlightBorder: 'border-sky-400/60',
    redactedBg: 'bg-sky-950/80 text-sky-200 border-sky-500/40',
    dotColor: 'bg-sky-400',
  },
  PHONE: {
    label: 'Phone',
    shortLabel: 'Phone',
    chipBg: 'bg-emerald-500/10',
    chipText: 'text-emerald-300',
    chipBorder: 'border-emerald-500/30',
    highlightBg: 'bg-emerald-500/20 hover:bg-emerald-500/30',
    highlightBorder: 'border-emerald-400/60',
    redactedBg: 'bg-emerald-950/80 text-emerald-200 border-emerald-500/40',
    dotColor: 'bg-emerald-400',
  },
};
