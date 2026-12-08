import type { ReactNode } from 'react';

interface SectionHeaderProps {
  step: string;
  label: string;
  title: string;
  description: string;
  action?: ReactNode;
}

/**
 * Uniform section header structure across sections 01–05:
 * "0X // LABEL" (red JetBrains Mono) -> Space Grotesk H2 -> 1-line Inter description underneath.
 */
export function SectionHeader({
  step,
  label,
  title,
  description,
  action,
}: SectionHeaderProps) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
      <div>
        <div className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-[#ff2d2d]">
          {step} // {label}
        </div>
        <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {title}
        </h2>
        <p className="mt-1.5 max-w-2xl font-sans text-base leading-relaxed text-[#a1a1aa]">
          {description}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
