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
    chipBg: 'bg-[#F43F5E]/10',
    chipText: 'text-[#F43F5E]',
    chipBorder: 'border-[#F43F5E]/35',
    highlightBg: 'bg-[#F43F5E]/20 hover:bg-[#F43F5E]/30',
    highlightBorder: 'border-[#F43F5E]/60',
    redactedBg: 'bg-[#05080F] text-[#FDA4AF] border-[#F43F5E]/50',
    dotColor: 'bg-[#F43F5E]',
  },
  AADHAAR: {
    label: 'Aadhaar',
    shortLabel: 'Aadhaar',
    chipBg: 'bg-emerald-500/10',
    chipText: 'text-emerald-400',
    chipBorder: 'border-emerald-500/35',
    highlightBg: 'bg-emerald-500/20 hover:bg-emerald-500/30',
    highlightBorder: 'border-emerald-500/60',
    redactedBg: 'bg-[var(--bg-terminal)] text-emerald-400 border-emerald-500/50',
    dotColor: 'bg-emerald-400',
  },
  PAN: {
    label: 'Indian PAN',
    shortLabel: 'PAN',
    chipBg: 'bg-amber-500/10',
    chipText: 'text-amber-400',
    chipBorder: 'border-amber-500/35',
    highlightBg: 'bg-amber-500/20 hover:bg-amber-500/30',
    highlightBorder: 'border-amber-500/60',
    redactedBg: 'bg-[var(--bg-terminal)] text-amber-400 border-amber-500/50',
    dotColor: 'bg-amber-400',
  },
  EMAIL: {
    label: 'Email',
    shortLabel: 'Email',
    chipBg: 'bg-[#00E5FF]/10',
    chipText: 'text-[#00E5FF]',
    chipBorder: 'border-[#00E5FF]/35',
    highlightBg: 'bg-[#00E5FF]/15 hover:bg-[#00E5FF]/25',
    highlightBorder: 'border-[#00E5FF]/60',
    redactedBg: 'bg-[var(--bg-terminal)] text-cyan-400 border-cyan-500/50',
    dotColor: 'bg-[#00E5FF]',
  },
  IP: {
    label: 'IP Address',
    shortLabel: 'IP',
    chipBg: 'bg-sky-500/10',
    chipText: 'text-sky-400',
    chipBorder: 'border-sky-500/35',
    highlightBg: 'bg-sky-500/15 hover:bg-sky-500/25',
    highlightBorder: 'border-sky-400/60',
    redactedBg: 'bg-[var(--bg-terminal)] text-sky-400 border-sky-500/50',
    dotColor: 'bg-sky-400',
  },
  PHONE: {
    label: 'Phone',
    shortLabel: 'Phone',
    chipBg: 'bg-teal-500/10',
    chipText: 'text-teal-400',
    chipBorder: 'border-teal-500/35',
    highlightBg: 'bg-teal-500/15 hover:bg-teal-500/25',
    highlightBorder: 'border-teal-400/60',
    redactedBg: 'bg-[var(--bg-terminal)] text-teal-400 border-teal-500/50',
    dotColor: 'bg-teal-400',
  },
};
