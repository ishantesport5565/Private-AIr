import { useRef, type MouseEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Dark-glass card surface with GPU-composited desktop 3D cursor tilt (max 4deg)
 * and animated gradient border sheen, preserving crisp readability over the backdrop.
 */
export function TiltCard({ children, className = '' }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches)
    ) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = (px * 8).toFixed(2); // max 4deg each direction
    const rotateX = (-py * 8).toFixed(2);
    el.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, -2px, 0)`;
  };

  const handleMouseLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform = '';
    }
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`tilt-card-shell glass-panel ${className}`}
    >
      <div className="tilt-card-border" aria-hidden="true" />
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </div>
  );
}

interface RevealSectionProps {
  id: string;
  className?: string;
  children: ReactNode;
  delay?: number;
}

/**
 * Scroll-reveal wrapper animating strictly transform (translateY: 24px -> 0) and opacity,
 * staggered cleanly and automatically static under prefers-reduced-motion.
 */
export function RevealSection({
  id,
  className = '',
  children,
  delay = 0,
}: RevealSectionProps) {
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const noObserver = typeof IntersectionObserver === 'undefined';

  if (reduced || noObserver) {
    return (
      <section id={id} className={`scroll-mt-24 ${className}`}>
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.48,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`scroll-mt-24 ${className}`}
    >
      {children}
    </motion.section>
  );
}
