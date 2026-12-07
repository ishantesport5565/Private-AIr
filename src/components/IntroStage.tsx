import { useEffect, useRef } from 'react';
import { BookOpen, LayoutDashboard } from 'lucide-react';
import { CtaArrowSvg } from './Header';

interface IntroStageProps {
  maskedCount: number;
  bytesSentExternally: number;
  activeFilename: string;
  onStartUploadOrPaste: () => void;
  onJumpToDashboard: () => void;
  onOpenGuide: () => void;
}

export function IntroStage({
  maskedCount,
  bytesSentExternally,
  activeFilename,
  onStartUploadOrPaste,
  onJumpToDashboard,
  onOpenGuide,
}: IntroStageProps) {
  const stageRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const container = stageRef.current;
    if (!container || typeof container.animate !== 'function') return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const anims: Animation[] = [];
    const lines = container.querySelectorAll<HTMLElement>('.ln > span');
    const sub = container.querySelector<HTMLElement>('.stage-sub');
    const stats = container.querySelectorAll<HTMLElement>('.stage-stat');

    lines.forEach((el, idx) => {
      anims.push(
        el.animate(
          [{ transform: 'translateY(120%)' }, { transform: 'translateY(0)' }],
          {
            duration: 600,
            delay: idx * 70,
            easing: 'cubic-bezier(0.22, 0.85, 0.24, 1)',
            fill: 'backwards',
          },
        ),
      );
    });

    if (sub) {
      anims.push(
        sub.animate(
          [
            { opacity: 0, transform: 'translateY(10px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 500,
            delay: 160,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          },
        ),
      );
    }

    stats.forEach((el, idx) => {
      anims.push(
        el.animate(
          [
            { opacity: 0, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 440,
            delay: 220 + idx * 65,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          },
        ),
      );
    });

    const cleanupTimer = window.setTimeout(() => {
      anims.forEach((a) => a.cancel());
    }, 1500);

    return () => {
      window.clearTimeout(cleanupTimer);
      anims.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <section
      id="intro"
      ref={stageRef}
      className="sharp-panel scroll-mt-20 p-6 sm:p-8"
    >
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 border border-white/20 bg-black px-3 py-1 font-jb text-[11px] uppercase tracking-[0.18em] text-[#e6e6e6]">
            <span className="h-2 w-2 bg-[#c81b1c]" aria-hidden="true" />
            <span>Browser-Native PII &amp; Secret Sanitizer</span>
          </div>

          <h1 className="font-sg text-3xl font-bold leading-[1.06] tracking-[-0.035em] text-white sm:text-5xl">
            <span className="ln">
              <span>Security built into</span>
            </span>
            <span className="ln">
              <span>every text layer</span>
            </span>
          </h1>

          <p className="stage-sub mt-4 font-jb text-xs leading-relaxed tracking-[-0.015em] text-[#e6e6e6] sm:text-sm">
            PrivateAir detects and hides credit cards, Aadhaar, PAN, emails, phone
            numbers, and API secrets directly inside your browser memory. Zero
            network requests leave your tab — sanitize logs or CSV files safely
            before pasting into AI tools or sharing with teams.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onStartUploadOrPaste}
              className="cta-red inline-flex min-h-[46px] items-center gap-3 px-6 py-3 font-sg text-sm font-medium tracking-[-0.02em]"
            >
              <span>Upload File or Paste Text</span>
              <CtaArrowSvg />
            </button>

            <button
              type="button"
              onClick={onJumpToDashboard}
              className="sharp-btn inline-flex min-h-[46px] items-center gap-2 border border-white/25 bg-black px-5 py-3 font-sg text-sm font-medium text-white hover:border-[#c81b1c] hover:text-white"
            >
              <LayoutDashboard className="h-4 w-4 text-[#c81b1c]" />
              <span>Open Live Dashboard</span>
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="sharp-btn inline-flex min-h-[46px] items-center gap-2 border border-white/15 bg-black px-5 py-3 font-jb text-xs text-[#e6e6e6] hover:border-white/45 hover:text-white"
            >
              <BookOpen className="h-4 w-4 text-[#949494]" />
              <span>30-Second Guide</span>
            </button>
          </div>
        </div>

        {/* Clean Stats + Active Workspace Indicator */}
        <div className="flex flex-col gap-4 border-t border-white/15 pt-5 lg:border-t-0 lg:pt-0">
          <div className="flex flex-wrap items-center gap-6">
            <div className="stage-stat">
              <div className="font-jb text-2xl font-medium text-white sm:text-3xl">
                {maskedCount}
              </div>
              <div className="font-sg text-xs text-[#949494]">
                Masked Items
              </div>
            </div>

            <div className="stat-rule h-11" aria-hidden="true" />

            <div className="stage-stat">
              <div className="font-jb text-2xl font-medium text-white sm:text-3xl">
                100%
              </div>
              <div className="font-sg text-xs text-[#949494]">
                Local Execution
              </div>
            </div>

            <div className="stat-rule h-11" aria-hidden="true" />

            <div className="stage-stat">
              <div className="font-jb text-2xl font-medium text-emerald-400 sm:text-3xl">
                {bytesSentExternally}B
              </div>
              <div className="font-sg text-xs text-[#949494]">
                External Egress
              </div>
            </div>
          </div>

          <div className="border border-white/15 bg-black px-3.5 py-2 font-jb text-[11px] text-[#949494]">
            ACTIVE INPUT:{' '}
            <strong className="text-white">{activeFilename}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
