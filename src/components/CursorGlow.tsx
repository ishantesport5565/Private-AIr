import { useEffect, useRef } from 'react';

/**
 * Desktop-only ambient red radial aura following the pointer using
 * requestAnimationFrame and transform: translate3d for 60fps composition.
 */
export function CursorGlow() {
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const el = glowRef.current;
    if (!el) return;

    let rafId = 0;
    let targetX = -999;
    let targetY = -999;

    const update = () => {
      el.style.opacity = '1';
      el.style.transform = `translate3d(${targetX - 210}px, ${targetY - 210}px, 0)`;
      rafId = 0;
    };

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const handleLeave = () => {
      el.style.opacity = '0';
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[2] hidden h-[420px] w-[420px] opacity-0 transition-opacity duration-300 lg:block"
      style={{
        background:
          'radial-gradient(circle, rgba(255, 45, 45, 0.11) 0%, rgba(255, 45, 45, 0.04) 38%, transparent 72%)',
        willChange: 'transform',
      }}
    />
  );
}
