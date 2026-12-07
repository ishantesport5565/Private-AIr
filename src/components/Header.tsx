import { useEffect, useState } from 'react';
import { Activity, ChevronDown, Lock, WifiOff } from 'lucide-react';
import { VIDEO_PLATE_URL } from './VideoBackdrop';
import type { AirlockTelemetry } from '../utils/airlockMonitor';

interface HeaderProps {
  telemetry: AirlockTelemetry;
  onOpenHowToUse: () => void;
  onCopyOutput: () => void;
  copied: boolean;
  hasOutput: boolean;
  onOpenValidators: () => void;
  onOpenGuardLab: () => void;
}

function SecurityCrosshairLogo() {
  return (
    <svg
      viewBox="0 0 46 46"
      className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
      aria-hidden="true"
    >
      {[0, 90, 180, 270].map((deg) => (
        <g
          key={deg}
          transform={`rotate(${deg} 23 23)`}
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="butt"
          fill="none"
        >
          <path d="M23 0V19.5" />
          <path d="M14 10.2L23 19.2L32 10.2" />
        </g>
      ))}
    </svg>
  );
}

export function CtaArrowSvg() {
  return (
    <svg
      viewBox="0 0 22 18"
      className="cta-arrow h-4 w-5 shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <path d="M0 9H20.1" stroke="#ffffff" strokeWidth="2" />
      <path d="M12.1 1L20.1 9L12.1 17" stroke="#ffffff" strokeWidth="2" />
    </svg>
  );
}

function NavChevronSvg() {
  return (
    <svg
      viewBox="0 0 11 6"
      className="-mt-0.5 h-[7px] w-[11px] shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <path d="M1 1L5.5 5L10 1" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function Header({
  telemetry,
  onOpenHowToUse,
  onCopyOutput,
  copied,
  hasOutput,
  onOpenValidators,
  onOpenGuardLab,
}: HeaderProps) {
  const [showProofDetails, setShowProofDetails] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'resources' | 'benefits' | null>(null);

  useEffect(() => {
    document.body.classList.toggle('nav-open', menuOpen);
    return () => {
      document.body.classList.remove('nav-open');
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024 && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  const closeMenuAndRun = (fn: () => void) => {
    setMenuOpen(false);
    fn();
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/15 bg-black/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          {/* Left: 4-Chevron Logo + PrivateAir Brand */}
          <a href="#workbench" className="flex items-center gap-3">
            <SecurityCrosshairLogo />
            <div className="flex flex-col">
              <div className="flex items-center gap-2.5">
                <span className="font-sg text-lg font-bold tracking-tight text-white sm:text-xl">
                  PrivateAir
                </span>
                <span className="border border-white/20 bg-white/[0.04] px-2 py-0.5 font-jb text-[10px] uppercase tracking-[0.16em] text-[#e6e6e6]">
                  100% OFFLINE
                </span>
              </div>
              <span className="hidden font-jb text-[11px] text-[#949494] sm:block">
                Client-side PII &amp; secret sanitization
              </span>
            </div>
          </a>

          {/* Center Desktop Navigation ('JB' Mono 400, #c81b1c hover) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-9 font-jb text-[15px] text-white lg:flex"
          >
            <a href="#workbench" className="nav-link-red transition-colors">
              Sanitizer
            </a>
            <button
              type="button"
              onClick={onOpenValidators}
              className="nav-link-red inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Validators</span>
              <NavChevronSvg />
            </button>
            <button
              type="button"
              onClick={onOpenGuardLab}
              className="nav-link-red inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Zero-Network</span>
              <NavChevronSvg />
            </button>
            <button
              type="button"
              onClick={onOpenHowToUse}
              className="nav-link-red transition-colors"
            >
              Guide
            </button>
          </nav>

          {/* Right: Proof Badge + Sharp Red Top CTA (Desktop) / Burger (Mobile) */}
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProofDetails((prev) => !prev)}
                className="sharp-btn flex items-center gap-2 border border-white/20 bg-black/90 px-3 py-2 font-jb text-xs text-emerald-400 hover:border-white/45"
                title="Inspect runtime zero-network guard telemetry"
              >
                <WifiOff className="h-3.5 w-3.5 text-emerald-400" />
                <span>
                  {telemetry.bytesSentExternally === 0
                    ? '0B Sent'
                    : `${telemetry.bytesSentExternally}B Sent`}
                </span>
              </button>

              {showProofDetails && (
                <div className="sharp-panel absolute right-0 mt-2 w-80 bg-[#070707]/95 p-4 font-jb text-xs shadow-2xl shadow-black">
                  <div className="mb-2.5 flex items-center justify-between border-b border-white/15 pb-2">
                    <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                      <Lock className="h-3.5 w-3.5" />
                      ZERO-EGRESS GUARD
                    </span>
                    <span className="border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-400">
                      {telemetry.active ? 'ARMED' : 'IDLE'}
                    </span>
                  </div>
                  <dl className="space-y-1.5 text-white">
                    <div className="flex justify-between">
                      <dt className="text-[#949494]">Blocked Probes:</dt>
                      <dd className="text-emerald-400">
                        {telemetry.externalRequestsBlockedOrAttempted}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#949494]">Bytes Sent:</dt>
                      <dd className="text-emerald-400">
                        {telemetry.bytesSentExternally} B
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 flex items-start gap-1.5 border border-white/10 bg-black p-2.5 text-[11px] leading-relaxed text-[#949494]">
                    <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c81b1c]" />
                    <span>{telemetry.lastEvent}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Desktop Sharp Red CTA */}
            <button
              type="button"
              disabled={!hasOutput}
              onClick={onCopyOutput}
              className="cta-red hidden h-[44px] items-center gap-3 px-5 font-sg text-[15px] font-medium tracking-[-0.03em] disabled:cursor-not-allowed disabled:opacity-40 lg:inline-flex"
            >
              <span>{copied ? 'Copied Safe Text' : 'Copy Safe Text'}</span>
              <CtaArrowSvg />
            </button>

            {/* Mobile / Tablet Burger Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="menu"
              className="flex h-10 w-10 flex-col items-end justify-center gap-1.5 border border-white/20 bg-black p-2 lg:hidden"
            >
              <span
                className={`block h-[2px] w-full bg-white transition-transform duration-200 ${
                  menuOpen ? 'translate-y-[8px] rotate-45' : ''
                }`}
              />
              <span
                className={`block h-[2px] w-full bg-white transition-opacity duration-200 ${
                  menuOpen ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`block h-[2px] bg-white transition-all duration-200 ${
                  menuOpen ? 'w-full -translate-y-[8px] -rotate-45' : 'w-[47%]'
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Burger Overlay */}
      {menuOpen && (
        <div
          id="menu"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black text-white lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div className="menu-tex" aria-hidden="true">
            <video
              data-sync-plate="true"
              src={VIDEO_PLATE_URL}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
            />
          </div>

          <div className="relative z-10 flex flex-col">
            <div className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <SecurityCrosshairLogo />
                <span className="font-sg text-lg font-bold">PrivateAir</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 flex-col items-center justify-center border border-white/25 bg-black p-2"
              >
                <span className="block h-[2px] w-full translate-y-[1px] rotate-45 bg-white" />
                <span className="block h-[2px] w-full -translate-y-[1px] -rotate-45 bg-white" />
              </button>
            </div>

            <div className="menu-rule mx-5" />

            <div className="px-6 pt-7">
              <div className="font-jb text-[11.5px] uppercase tracking-[0.22em] text-[#949494]">
                MENU
              </div>

              <div className="mt-5 flex flex-col divide-y divide-white/10">
                <a
                  href="#workbench"
                  onClick={() => setMenuOpen(false)}
                  className="menu-stagger-0 py-4 font-sg text-2xl font-bold text-white transition-colors hover:text-[#c81b1c]"
                >
                  Sanitizer Workbench
                </a>

                <div className="menu-stagger-1 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion((prev) =>
                        prev === 'resources' ? null : 'resources',
                      )
                    }
                    className="flex w-full items-center justify-between font-sg text-2xl font-bold text-white"
                  >
                    <span>Validators</span>
                    <ChevronDown
                      className={`h-5 w-5 transition-transform ${
                        openAccordion === 'resources' ? 'rotate-180 text-[#c81b1c]' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'resources' && (
                    <div className="mt-3 flex flex-col gap-2 pl-2 font-jb text-sm text-[#e6e6e6]">
                      <button
                        type="button"
                        onClick={() => closeMenuAndRun(onOpenValidators)}
                        className="text-left hover:text-[#c81b1c]"
                      >
                        Luhn Mod-10 &amp; Payment Cards
                      </button>
                      <button
                        type="button"
                        onClick={() => closeMenuAndRun(onOpenValidators)}
                        className="text-left hover:text-[#c81b1c]"
                      >
                        Verhoeff Aadhaar &amp; PAN
                      </button>
                      <button
                        type="button"
                        onClick={() => closeMenuAndRun(onOpenValidators)}
                        className="text-left hover:text-[#c81b1c]"
                      >
                        API Secrets &amp; RFC-4180 CSV
                      </button>
                    </div>
                  )}
                </div>

                <div className="menu-stagger-2 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion((prev) =>
                        prev === 'benefits' ? null : 'benefits',
                      )
                    }
                    className="flex w-full items-center justify-between font-sg text-2xl font-bold text-white"
                  >
                    <span>Zero-Network</span>
                    <ChevronDown
                      className={`h-5 w-5 transition-transform ${
                        openAccordion === 'benefits' ? 'rotate-180 text-[#c81b1c]' : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'benefits' && (
                    <div className="mt-3 flex flex-col gap-2 pl-2 font-jb text-sm text-[#e6e6e6]">
                      <button
                        type="button"
                        onClick={() => closeMenuAndRun(onOpenGuardLab)}
                        className="text-left hover:text-[#c81b1c]"
                      >
                        Runtime Guard Lab
                      </button>
                      <button
                        type="button"
                        onClick={() => closeMenuAndRun(onOpenGuardLab)}
                        className="text-left hover:text-[#c81b1c]"
                      >
                        Checksum Proofs
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => closeMenuAndRun(onOpenHowToUse)}
                  className="menu-stagger-3 py-4 text-left font-sg text-2xl font-bold text-white transition-colors hover:text-[#c81b1c]"
                >
                  30-Second Guide
                </button>
              </div>
            </div>
          </div>

          <div className="relative z-10 border-t border-white/10 p-6">
            <button
              type="button"
              disabled={!hasOutput}
              onClick={() => closeMenuAndRun(onCopyOutput)}
              className="cta-red flex h-[50px] w-full items-center justify-between px-5 font-sg text-[17.5px] font-medium tracking-[-0.03em] disabled:opacity-40"
            >
              <span>{copied ? 'Copied Safe Text' : 'Copy Safe Text'}</span>
              <CtaArrowSvg />
            </button>
            <p className="mt-3 text-center font-jb text-xs text-[#949494]">
              100% offline in browser &nbsp;/&nbsp; {telemetry.bytesSentExternally}B uploaded
            </p>
          </div>
        </div>
      )}
    </>
  );
}
