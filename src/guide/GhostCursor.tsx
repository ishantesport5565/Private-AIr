import { AnimatePresence, motion } from 'framer-motion';

interface GhostCursorProps {
  visible: boolean;
  x: number;
  y: number;
  clicking: boolean;
}

export function GhostCursor({ visible, x, y, clicking }: GhostCursorProps) {
  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      data-voice-guide-ui="true"
      className="pointer-events-none fixed inset-0 z-[95] hidden md:block"
    >
      <motion.div
        animate={{ x, y }}
        transition={{
          type: 'spring',
          stiffness: 170,
          damping: 22,
          mass: 0.7,
        }}
        className="absolute left-0 top-0"
      >
        <AnimatePresence>
          {clicking && (
            <motion.span
              key="ripple"
              initial={{ scale: 0.3, opacity: 0.9 }}
              animate={{ scale: 2.3, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="absolute -left-3 -top-3 h-7 w-7 rounded-full border-2 border-[#ff2d2d] bg-[#ff2d2d]/25"
            />
          )}
        </AnimatePresence>

        {/* Styled SVG Pointer matching PrivateAir cyber palette */}
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          className="drop-shadow-[0_4px_12px_rgba(255,45,45,0.65)]"
        >
          <path
            d="M4 3L11.5 23.5L14.8 15.2L23 12L4 3Z"
            fill="#ffffff"
            stroke="#ff2d2d"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    </div>
  );
}
