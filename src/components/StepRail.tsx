import { useEffect, useState } from 'react';

export interface NavStepItem {
  num: string;
  id: string;
  label: string;
}

export const NAV_SECTIONS: NavStepItem[] = [
  { num: '01', id: 'upload-section', label: 'Upload' },
  { num: '02', id: 'controls-section', label: 'Controls' },
  { num: '03', id: 'workbench', label: 'Dashboard' },
  { num: '04', id: 'validators', label: 'Validators' },
  { num: '05', id: 'airlock-lab', label: 'Guard' },
];

export function useActiveSection(defaultId = 'upload-section'): string {
  const [activeId, setActiveId] = useState<string>(defaultId);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const elements = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-22% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return activeId;
}

interface StepRailProps {
  activeSectionId: string;
  onSelectSection: (id: string) => void;
}

/**
 * Sticky vertical step-rail along the left margin (desktop only)
 * highlighting the active 01–05 section via IntersectionObserver.
 */
export function StepRail({ activeSectionId, onSelectSection }: StepRailProps) {
  return (
    <aside
      aria-label="Section step navigation"
      className="pointer-events-none fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 xl:block 2xl:left-7"
    >
      <nav className="pointer-events-auto flex flex-col gap-3 border border-white/10 bg-[#08080a]/80 px-2 py-3 backdrop-blur-md">
        {NAV_SECTIONS.map((step) => {
          const active = activeSectionId === step.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onSelectSection(step.id)}
              aria-label={`Jump to ${step.num} ${step.label}`}
              aria-current={active ? 'step' : undefined}
              className="group relative flex items-center gap-2 py-1 text-left focus-visible:outline-2 focus-visible:outline-[#ff2d2d]"
            >
              <span
                className={`block h-2 w-2 transition-all duration-200 ${
                  active
                    ? 'scale-125 bg-[#ff2d2d] shadow-[0_0_10px_rgba(255,45,45,0.9)]'
                    : 'bg-white/25 group-hover:bg-white/75'
                }`}
              />
              <span
                className={`font-mono text-[10px] tracking-wider transition-colors ${
                  active
                    ? 'font-bold text-[#ff2d2d]'
                    : 'text-[#9ca3af] group-hover:text-white'
                }`}
              >
                {step.num}
              </span>

              <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap border border-white/15 bg-[#08080a] px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                {step.num} // {step.label}
              </span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
