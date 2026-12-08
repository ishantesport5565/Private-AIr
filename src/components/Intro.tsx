import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, SkipForward } from 'lucide-react';

export const INTRO_STORAGE_KEY = 'privateair_intro_seen_v1';

interface BootLine {
  prefix: string;
  label: string;
  status?: string;
  safe?: boolean;
}

const BOOT_LINES: BootLine[] = [
  { prefix: '>', label: 'initializing Private-Air core...' },
  { prefix: '>', label: 'network egress guard ........', status: 'ARMED', safe: true },
  { prefix: '>', label: 'validators loaded ...........', status: 'LUHN · VERHOEFF · RFC-4180' },
  { prefix: '>', label: '0 bytes sent. you are safe.', safe: true },
];

interface IntroProps {
  visible: boolean;
  onComplete: () => void;
}

export function shouldShowIntroOnBoot(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1';
  } catch {
    return false;
  }
}

export function Intro({ visible, onComplete }: IntroProps) {
  const [lineCount, setLineCount] = useState(1);
  const [progress, setProgress] = useState(8);

  const finishIntro = () => {
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore storage failures in sandboxed contexts
    }
    onComplete();
  };

  useEffect(() => {
    if (!visible) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      finishIntro();
      return;
    }

    const timers: number[] = [];
    timers.push(window.setTimeout(() => { setLineCount(2); setProgress(38); }, 420));
    timers.push(window.setTimeout(() => { setLineCount(3); setProgress(70); }, 980));
    timers.push(window.setTimeout(() => { setLineCount(4); setProgress(100); }, 1550));
    timers.push(window.setTimeout(() => finishIntro(), 2450));

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="secure-boot-intro"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.015,
            transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
          }}
          role="region"
          aria-label="Private-Air secure boot sequence"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 px-4 backdrop-blur-md"
        >
          <div className="glass-panel relative w-full max-w-2xl border border-white/15 p-6 sm:p-8">
            {/* Top Boot Header & Skip Action */}
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#ff2d2d]">
                <ShieldCheck className="h-4 w-4 text-[#00e5a0]" />
                <span>PRIVATE-AIR // SECURE BOOT</span>
              </div>

              <button
                type="button"
                onClick={finishIntro}
                aria-label="Skip intro animation"
                className="cyber-btn inline-flex items-center gap-1.5 border border-white/20 bg-black/80 px-3.5 py-1.5 font-mono text-xs text-white/90 hover:border-[#ff2d2d] hover:text-white"
              >
                <span>Skip</span>
                <SkipForward className="h-3.5 w-3.5 text-[#ff2d2d]" />
              </button>
            </div>

            {/* Sequential Terminal Output */}
            <div className="min-h-[144px] space-y-3 font-mono text-xs sm:text-sm">
              {BOOT_LINES.slice(0, lineCount).map((line, index) => (
                <motion.div
                  key={line.label}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <span className="text-[#ff2d2d]">{line.prefix}</span>
                  <span
                    className={
                      line.safe && !line.status
                        ? 'font-semibold text-[#00e5a0]'
                        : 'text-[#e4e4e7]'
                    }
                  >
                    {line.label}
                  </span>
                  {line.status && (
                    <span
                      className={`font-bold ${
                        line.safe ? 'text-[#00e5a0]' : 'text-white'
                      }`}
                    >
                      {line.status}
                    </span>
                  )}
                  {index === lineCount - 1 && (
                    <span
                      aria-hidden="true"
                      className="inline-block h-4 w-2 animate-pulse bg-[#ff2d2d]"
                    />
                  )}
                </motion.div>
              ))}
            </div>

            {/* Thin Red Progress Bar */}
            <div className="mt-6">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-[#9ca3af]">
                <span>100% CLIENT MEMORY INITIALIZATION</span>
                <span className="text-white">{progress}%</span>
              </div>
              <div className="h-[3px] w-full overflow-hidden bg-white/10">
                <div
                  className="h-full bg-[#ff2d2d] transition-all duration-500 ease-out"
                  style={{
                    width: `${progress}%`,
                    boxShadow: '0 0 12px rgba(255, 45, 45, 0.85)',
                  }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
