import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, FileText, Image as ImageIcon, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { CyberButton } from './CyberButton';
import { TiltCard } from './TiltCard';

interface HeroProps {
  introDone: boolean;
  maskedCount: number;
  bytesSentExternally: number;
  activeFilename: string;
  onStartUploadOrPaste: () => void;
  onJumpToDashboard: () => void;
  onOpenPhotoShield?: () => void;
  onOpenGuide: () => void;
}

const HEADLINE_TARGET = 'Security built into every text layer';
const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&';

export function Hero({
  introDone,
  maskedCount,
  bytesSentExternally,
  activeFilename,
  onStartUploadOrPaste,
  onJumpToDashboard,
  onOpenPhotoShield,
  onOpenGuide,
}: HeroProps) {
  const [headlineText, setHeadlineText] = useState(HEADLINE_TARGET);

  useEffect(() => {
    if (!introDone) return;
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setHeadlineText(HEADLINE_TARGET);
      return;
    }

    let frame = 0;
    const totalFrames = 18;
    const timer = window.setInterval(() => {
      frame += 1;
      const lockedChars = Math.floor((frame / totalFrames) * HEADLINE_TARGET.length);
      const next = HEADLINE_TARGET.split('')
        .map((ch, idx) => {
          if (ch === ' ' || idx < lockedChars) return ch;
          return SCRAMBLE_GLYPHS[(idx + frame * 3) % SCRAMBLE_GLYPHS.length];
        })
        .join('');
      setHeadlineText(next);

      if (frame >= totalFrames) {
        window.clearInterval(timer);
        setHeadlineText(HEADLINE_TARGET);
      }
    }, 28);

    return () => window.clearInterval(timer);
  }, [introDone]);

  const stagger = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section
      id="intro"
      className="scroll-mt-24 py-10 lg:py-16"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Badge, Decrypted H1, Inter Body Copy & 3 CyberButtons */}
        <div className="lg:col-span-7">
          <motion.div
            {...stagger(0.02)}
            data-guide="hero-badge"
            className="mb-5 inline-flex items-center gap-2.5 border border-white/15 bg-[#08080a]/85 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#e4e4e7]"
          >
            <span className="h-2 w-2 animate-pulse bg-[#ff2d2d]" aria-hidden="true" />
            <span>Browser-Native PII &amp; Secret Sanitizer</span>
          </motion.div>

          <motion.h1
            {...stagger(0.08)}
            aria-label={HEADLINE_TARGET}
            className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem]"
          >
            {headlineText}
          </motion.h1>

          <motion.p
            {...stagger(0.16)}
            className="mt-5 max-w-[60ch] font-sans text-base leading-[1.6] text-[#e4e4e7]"
          >
            Private-Air hides Aadhaar, PAN, UPI, bank IFSC, cards, emails, phone
            numbers, and secrets inside browser memory — plus lets you blur ID
            photos with anti-scam watermarks and restore AI replies locally.
          </motion.p>

          <motion.div
            {...stagger(0.24)}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <CyberButton
              variant="primary"
              size="lg"
              onClick={onStartUploadOrPaste}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Upload File or Paste Text
            </CyberButton>

            <CyberButton
              variant="safe"
              size="lg"
              onClick={onOpenPhotoShield ?? onJumpToDashboard}
              leftIcon={<ImageIcon className="h-4 w-4" />}
            >
              Protect Photo / ID
            </CyberButton>

            <CyberButton
              variant="secondary"
              size="lg"
              onClick={onJumpToDashboard}
              leftIcon={<LayoutDashboard className="h-4 w-4 text-[#ff2d2d]" />}
            >
              Open Live Dashboard
            </CyberButton>

            <CyberButton
              variant="ghost"
              size="lg"
              onClick={onOpenGuide}
              leftIcon={<BookOpen className="h-4 w-4 text-[#9ca3af]" />}
            >
              30-Second Guide
            </CyberButton>
          </motion.div>
        </div>

        {/* Right Column: Balanced Dark-Glass Live Status Card */}
        <motion.div {...stagger(0.28)} className="lg:col-span-5">
          <TiltCard className="p-6 sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#e4e4e7]">
                <ShieldCheck className="h-4 w-4 text-[#00e5a0]" />
                <span>Live Runtime Status</span>
              </div>
              <span className="border border-[#00e5a0]/40 bg-[#00e5a0]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#00e5a0]">
                100% OFFLINE
              </span>
            </div>

            <div className="grid gap-3">
              <div className="glass-subpanel flex items-baseline justify-between px-4 py-3.5">
                <span className="font-sans text-sm text-[#a1a1aa]">
                  Masked Items
                </span>
                <span className="font-mono text-2xl font-bold text-white">
                  {maskedCount}
                </span>
              </div>

              <div className="glass-subpanel flex items-baseline justify-between px-4 py-3.5">
                <span className="font-sans text-sm text-[#a1a1aa]">
                  Local Execution
                </span>
                <span className="font-mono text-2xl font-bold text-white">
                  100%
                </span>
              </div>

              <div className="glass-subpanel flex items-baseline justify-between px-4 py-3.5">
                <span className="font-sans text-sm text-[#a1a1aa]">
                  External Egress
                </span>
                <span className="font-mono text-2xl font-bold text-[#00e5a0]">
                  {bytesSentExternally}B
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border border-white/10 bg-black/75 px-4 py-2.5">
              <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#9ca3af]">
                <FileText className="h-3.5 w-3.5 text-[#ff2d2d]" />
                Active Input
              </span>
              <strong className="truncate font-mono text-xs text-white">
                {activeFilename}
              </strong>
            </div>
          </TiltCard>
        </motion.div>
      </div>
    </section>
  );
}
