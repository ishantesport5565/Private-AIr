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
    chipBg: 'bg-[#8B5CF6]/10',
    chipText: 'text-[#A78BFA]',
    chipBorder: 'border-[#8B5CF6]/35',
    highlightBg: 'bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/30',
    highlightBorder: 'border-[#8B5CF6]/60',
    redactedBg: 'bg-[#05080F] text-[#C4B5FD] border-[#8B5CF6]/50',
    dotColor: 'bg-[#8B5CF6]',
  },
  PAN: {
    label: 'Indian PAN',
    shortLabel: 'PAN',
    chipBg: 'bg-[#8B5CF6]/10',
    chipText: 'text-[#A78BFA]',
    chipBorder: 'border-[#8B5CF6]/35',
    highlightBg: 'bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/30',
    highlightBorder: 'border-[#8B5CF6]/60',
    redactedBg: 'bg-[#05080F] text-[#C4B5FD] border-[#8B5CF6]/50',
    dotColor: 'bg-[#8B5CF6]',
  },
  EMAIL: {
    label: 'Email',
    shortLabel: 'Email',
    chipBg: 'bg-[#00E5FF]/10',
    chipText: 'text-[#00E5FF]',
    chipBorder: 'border-[#00E5FF]/35',
    highlightBg: 'bg-[#00E5FF]/15 hover:bg-[#00E5FF]/25',
    highlightBorder: 'border-[#00E5FF]/60',
    redactedBg: 'bg-[#05080F] text-[#67E8F9] border-[#00E5FF]/50',
    dotColor: 'bg-[#00E5FF]',
  },
  IP: {
    label: 'IP Address',
    shortLabel: 'IP',
    chipBg: 'bg-[#00E5FF]/10',
    chipText: 'text-[#00E5FF]',
    chipBorder: 'border-[#00E5FF]/35',
    highlightBg: 'bg-[#00E5FF]/15 hover:bg-[#00E5FF]/25',
    highlightBorder: 'border-[#00E5FF]/60',
    redactedBg: 'bg-[#05080F] text-[#67E8F9] border-[#00E5FF]/50',
    dotColor: 'bg-[#00E5FF]',
  },
  PHONE: {
    label: 'Phone',
    shortLabel: 'Phone',
    chipBg: 'bg-[#00E5FF]/10',
    chipText: 'text-[#00E5FF]',
    chipBorder: 'border-[#00E5FF]/35',
    highlightBg: 'bg-[#00E5FF]/15 hover:bg-[#00E5FF]/25',
    highlightBorder: 'border-[#00E5FF]/60',
    redactedBg: 'bg-[#05080F] text-[#67E8F9] border-[#00E5FF]/50',
    dotColor: 'bg-[#00E5FF]',
  },
};
