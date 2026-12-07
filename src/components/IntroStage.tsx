import { useEffect, useRef } from 'react';
import { ArrowRight, ChevronDown, ShieldCheck } from 'lucide-react';

interface IntroStageProps {
  maskedCount: number;
  riskScore: number;
  bytesSentExternally: number;
  activeFilename: string;
  onStartUploadOrPaste: () => void;
  onOpenQuickPanel: () => void;
}

export function IntroStage({
  maskedCount,
  riskScore,
  bytesSentExternally,
  activeFilename,
  onStartUploadOrPaste,
  onOpenQuickPanel,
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

    lines.forEach((el, idx) => {
      anims.push(
        el.animate(
          [{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }],
          {
            duration: 580,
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
            delay: 140,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          },
        ),
      );
    }

    const cleanupTimer = window.setTimeout(() => {
      anims.forEach((a) => a.cancel());
    }, 1200);

    return () => {
      window.clearTimeout(cleanupTimer);
      anims.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <section
      id="intro"
      ref={stageRef}
      className="relative overflow-hidden border border-white/10 bg-[#030612]/65 px-6 py-10 backdrop-blur-md sm:px-10 sm:py-14"
      style={{ borderRadius: '12px' }}
    >
      <div className="grid items-center gap-10 lg:grid-cols-12">
        {/* Left: Micro Badges, 2-Tone Headline, 2-Line Summary & Joined Cobalt Split CTA */}
        <div className="lg:col-span-7">
          <div className="mb-6 flex flex-wrap items-center gap-2.5 font-jb text-[11px] uppercase tracking-[0.14em]">
            <span className="border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[#c6cfdf]">
              ZERO-EGRESS CLIENT ENGINE
            </span>
            <span className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[#c6cfdf]">
              <span>STATUS:</span>
              <span className="h-2 w-2 bg-emerald-400" aria-hidden="true" />
              <span className="text-white">
                MONITORING · {bytesSentExternally}B SENT
              </span>
            </span>
          </div>

          <h1 className="font-sg text-[clamp(2.35rem,5.2vw,4.35rem)] font-medium leading-[1.03] tracking-[-0.035em]">
            <span className="ln">
              <span className="text-[#8b94a8]">Sanitized before</span>
            </span>
            <span className="ln">
              <span className="text-white">it leaves your tab</span>
            </span>
          </h1>

          <p className="stage-sub mt-5 max-w-xl font-sg text-sm leading-relaxed text-[#a8b3cb] sm:text-base">
            PrivateAir detects and hides credit cards, Aadhaar, PAN, emails, phone
            numbers, and API keys inside browser memory. Clean sensitive logs or
            spreadsheets locally before pasting into AI tools or sharing with teams.
          </p>

          {/* Signature Joined Split Cobalt Button + Upper Drawer Trigger */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <div className="inline-flex items-stretch gap-1">
              <button
                type="button"
                onClick={onStartUploadOrPaste}
                className="btn-cobalt inline-flex min-h-[48px] items-center px-6 py-3 font-sg text-sm font-medium"
              >
                Start Sanitizing
              </button>
              <button
                type="button"
                onClick={onStartUploadOrPaste}
                aria-label="Go to Upload and Paste section"
                className="btn-cobalt inline-flex min-h-[48px] w-12 items-center justify-center"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenQuickPanel}
              className="ui-btn inline-flex min-h-[48px] items-center gap-2 border border-white/15 bg-white/[0.05] px-5 py-3 font-sg text-sm font-medium text-white hover:border-[#4f86ff]/60 hover:bg-white/[0.1]"
            >
              <span>Quick Actions Menu</span>
              <ChevronDown className="h-4 w-4 text-[#6ea0ff]" />
            </button>
          </div>

          {/* Bottom Trust / Compliance Strip */}
          <div className="mt-10 border-t border-white/10 pt-5">
            <div className="font-jb text-[10px] uppercase tracking-[0.2em] text-[#7f899f]">
              BUILT FOR PRIVACY &amp; COMPLIANCE WORKFLOWS
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-6 font-sg text-sm font-semibold text-white/85">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#6ea0ff]" />
                PCI-DSS
              </span>
              <span>India DPDP Act</span>
              <span>GDPR</span>
              <span>SOC 2 / ISO 27001</span>
            </div>
          </div>
        </div>

        {/* Right: Isometric Cobalt Glass Benchmark / Telemetry Visual */}
        <div className="relative flex items-center justify-center lg:col-span-5">
          <div className="animate-iso-float relative flex w-full max-w-md items-center justify-center py-4">
            <svg
              viewBox="0 0 420 320"
              className="h-auto w-full drop-shadow-[0_24px_50px_rgba(37,87,255,0.45)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="plateFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6ea0ff" stopOpacity="0.46" />
                  <stop offset="100%" stopColor="#2456ff" stopOpacity="0.22" />
                </linearGradient>
                <linearGradient id="plateStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#b8d0ff" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#3b76ff" stopOpacity="0.35" />
                </linearGradient>
              </defs>

              {/* Outer isometric frame */}
              <polygon
                points="210,36 376,132 210,228 44,132"
                fill="none"
                stroke="rgba(160, 195, 255, 0.25)"
                strokeWidth="1.2"
              />

              {/* Elevated Cobalt Isometric Plate */}
              <polygon
                points="210,56 356,140 210,224 64,140"
                fill="url(#plateFill)"
                stroke="url(#plateStroke)"
                strokeWidth="1.8"
              />

              {/* Subtle telemetry wave line inside the isometric plate */}
              <path
                d="M116 146 Q 152 108, 184 134 T 244 126 T 302 142"
                fill="none"
                stroke="#dce8ff"
                strokeOpacity="0.5"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Bottom shadow rim */}
              <polygon
                points="210,234 356,150 356,158 210,242 64,158 64,150"
                fill="rgba(255, 255, 255, 0.08)"
              />
            </svg>

            {/* Crisp Floating Center Telemetry Tag */}
            <div className="pointer-events-none absolute flex flex-col items-center gap-2 text-center">
              <div className="rounded bg-white/95 px-3.5 py-1.5 font-jb text-[11px] font-bold tracking-[0.14em] text-[#1537b8] shadow-lg shadow-black/40">
                PRIVATEAIR TELEMETRY
              </div>
              <div className="rounded border border-white/25 bg-[#050b1f]/85 px-3 py-1 font-jb text-[11px] text-white backdrop-blur-md">
                {maskedCount} hidden · Risk {riskScore}/100 · {activeFilename}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
