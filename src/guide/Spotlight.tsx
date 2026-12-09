import { useEffect, useState } from 'react';

interface SpotlightProps {
  active: boolean;
  targetSelector: string;
  tooltip: string;
}

interface BoxRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function Spotlight({ active, targetSelector, tooltip }: SpotlightProps) {
  const [rect, setRect] = useState<BoxRect | null>(null);

  useEffect(() => {
    if (!active || !targetSelector) {
      setRect(null);
      return;
    }

    const updateRect = () => {
      const el = document.querySelector(targetSelector);
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) {
        setRect(null);
        return;
      }
      const pad = 8;
      setRect({
        top: Math.max(4, r.top - pad),
        left: Math.max(4, r.left - pad),
        width: r.width + pad * 2,
        height: r.height + pad * 2,
      });
    };

    updateRect();
    const interval = window.setInterval(updateRect, 220);
    window.addEventListener('scroll', updateRect, true);
    window.addEventListener('resize', updateRect);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('scroll', updateRect, true);
      window.removeEventListener('resize', updateRect);
    };
  }, [active, targetSelector]);

  if (!active || !rect) return null;

  const tooltipTop =
    rect.top > 56 ? rect.top - 42 : rect.top + rect.height + 12;

  return (
    <div
      aria-hidden="true"
      data-voice-guide-ui="true"
      className="pointer-events-none fixed inset-0 z-[85]"
    >
      {/* Dimmed backdrop cutout using huge box-shadow around target */}
      <div
        className="absolute border-2 border-[#ff2d2d] transition-all duration-300"
        style={{
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
          boxShadow:
            '0 0 0 9999px rgba(0, 0, 0, 0.62), 0 0 26px rgba(255, 45, 45, 0.45)',
        }}
      />

      {/* Short tooltip label */}
      <div
        className="absolute border border-[#ff2d2d]/70 bg-[#08080c]/95 px-3 py-1.5 font-mono text-xs text-white shadow-[0_6px_20px_rgba(0,0,0,0.75)] transition-all duration-300"
        style={{
          top: Math.max(8, tooltipTop),
          left: Math.min(Math.max(12, rect.left), Math.max(12, window.innerWidth - 310)),
        }}
      >
        {tooltip}
      </div>
    </div>
  );
}
