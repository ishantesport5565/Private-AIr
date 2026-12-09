import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, ArrowRight, BookOpen, Check, ChevronDown, Lock, WifiOff } from 'lucide-react';
import { CyberButton } from './CyberButton';
import { NAV_SECTIONS } from './StepRail';
import { VIDEO_PLATE_URL } from './VideoBackdrop';
import type { AirlockTelemetry } from '../utils/airlockMonitor';

interface HeaderProps {
  telemetry: AirlockTelemetry;
  activeSectionId: string;
  forceOfflineMatrix: boolean;
  onToggleOfflineMatrix: () => void;
  onOpenHowToUse: () => void;
  onCopyOutput: () => void;
  copied: boolean;
  hasOutput: boolean;
}

function SecurityCrosshairLogo() {
  return (
    <svg
      viewBox="0 0 46 46"
      className="h-6 w-6 shrink-0 sm:h-10 sm:w-10"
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
    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
  );
}

export function Header({
  telemetry,
  activeSectionId,
  forceOfflineMatrix,
  onToggleOfflineMatrix,
  onOpenHowToUse,
  onCopyOutput,
  copied,
  hasOutput,
}: HeaderProps) {
  const [showProofDetails, setShowProofDetails] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'sections' | 'guard' | null>(null);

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

  const navigateTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-[72px] border-b border-white/10 bg-[#060608]/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-8">
          {/* Left: 4-Chevron Logo + PrivateAir Brand */}
          <a href="#intro" className="flex shrink-0 items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-[#ff2d2d] sm:gap-3">
            <SecurityCrosshairLogo />
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <span className="font-display text-[15px] font-bold tracking-tight text-white sm:text-xl">
                  Private-Air
                </span>
                <span className="whitespace-nowrap border border-white/15 bg-white/[0.04] px-1 py-0.5 font-mono text-[8px] uppercase tracking-[0.04em] text-[#e4e4e7] sm:px-2 sm:text-[10px] sm:tracking-[0.16em]">
                  100% OFFLINE
                </span>
              </div>
              <span className="hidden font-mono text-[11px] text-[#9ca3af] sm:block">
                Client-side PII &amp; secret sanitization
              </span>
            </div>
          </a>

          {/* Center Desktop Scroll-Spy Section Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 font-mono text-[13px] lg:flex"
          >
            {NAV_SECTIONS.map((item) => {
              const isActive = activeSectionId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative py-2 transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-[#9ca3af] hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="headerNavUnderline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#ff2d2d] shadow-[0_0_8px_rgba(255,45,45,0.85)]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right: Proof Badge + Guide + Desktop Copy CTA / Mobile Burger */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div className="relative" data-guide="privacy-badge">
              <CyberButton
                variant="ghost"
                size="sm"
                onClick={() => setShowProofDetails((prev) => !prev)}
                aria-expanded={showProofDetails}
                aria-label="Inspect runtime zero-network guard telemetry"
                className="!px-2.5 text-[#00e5a0] sm:!px-4"
                leftIcon={<WifiOff className="h-3.5 w-3.5 text-[#00e5a0]" />}
              >
                <span className="whitespace-nowrap font-mono text-[11px] text-[#00e5a0] sm:text-xs">
                  {telemetry.bytesSentExternally === 0
                    ? '0B Sent'
                    : `${telemetry.bytesSentExternally}B Sent`}
                </span>
              </CyberButton>

              {showProofDetails && (
                <div className="glass-panel absolute right-0 mt-2.5 w-80 border border-white/15 bg-[#08080a]/95 p-4 font-mono text-xs shadow-2xl">
                  <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="flex items-center gap-1.5 font-semibold text-[#00e5a0]">
                      <Lock className="h-3.5 w-3.5" />
                      ZERO-EGRESS GUARD
                    </span>
                    <span className="border border-[#00e5a0]/40 bg-[#00e5a0]/10 px-2 py-0.5 text-[10px] text-[#00e5a0]">
                      {telemetry.active ? 'ARMED' : 'IDLE'}
                    </span>
                  </div>
                  <dl className="space-y-1.5 text-white">
                    <div className="flex justify-between">
                      <dt className="text-[#9ca3af]">Blocked Probes:</dt>
                      <dd className="text-[#00e5a0]">
                        {telemetry.externalRequestsBlockedOrAttempted}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#9ca3af]">Bytes Sent:</dt>
                      <dd className="text-[#00e5a0]">
                        {telemetry.bytesSentExternally} B
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 flex items-start gap-1.5 border border-white/10 bg-black/70 p-2.5 text-[11px] leading-relaxed text-[#9ca3af]">
                    <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff2d2d]" />
                    <span>{telemetry.lastEvent}</span>
                  </p>
                  <button
                    type="button"
                    onClick={onToggleOfflineMatrix}
                    className={`mt-2.5 flex w-full items-center justify-between border px-3 py-2 text-[11px] transition ${
                      forceOfflineMatrix
                        ? 'border-[#00e5a0]/55 bg-[#00e5a0]/12 text-[#00e5a0]'
                        : 'border-white/15 bg-black/80 text-[#e4e4e7] hover:border-white/40'
                    }`}
                  >
                    <span>Offline Matrix Mode (No CDN video)</span>
                    <span className="font-bold">
                      {forceOfflineMatrix ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              )}
            </div>

            <CyberButton
              variant="ghost"
              size="sm"
              onClick={onOpenHowToUse}
              leftIcon={<BookOpen className="h-3.5 w-3.5 text-[#9ca3af]" />}
              className="hidden lg:inline-flex"
            >
              Guide
            </CyberButton>

            <CyberButton
              variant={copied ? 'safe' : 'primary'}
              size="sm"
              disabled={!hasOutput}
              onClick={onCopyOutput}
              rightIcon={
                copied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5" />
                )
              }
              className="hidden lg:inline-flex"
            >
              {copied ? 'COPIED ✓' : 'Copy Safe Text'}
            </CyberButton>

            {/* Mobile / Tablet Burger Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="menu"
              aria-hidden={menuOpen}
              tabIndex={menuOpen ? -1 : undefined}
              className="flex h-10 w-10 flex-col items-end justify-center gap-1.5 border border-white/15 bg-black/80 p-2 lg:hidden"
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
                <span className="font-display text-lg font-bold">Private-Air</span>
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

            <div className="h-[2px] mx-5 bg-[#ff2d2d]" />

            <div className="px-6 pt-7">
              <div className="font-mono text-[11.5px] uppercase tracking-[0.22em] text-[#9ca3af]">
                MENU
              </div>

              <div className="mt-5 flex flex-col divide-y divide-white/10">
                <button
                  type="button"
                  onClick={() => navigateTo('upload-section')}
                  className="py-4 text-left font-display text-2xl font-bold text-white transition-colors hover:text-[#ff2d2d]"
                >
                  Upload &amp; Samples
                </button>

                <div className="py-4">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion((prev) =>
                        prev === 'sections' ? null : 'sections',
                      )
                    }
                    className="flex w-full items-center justify-between font-display text-2xl font-bold text-white"
                  >
                    <span>Dashboards</span>
                    <ChevronDown
                      className={`h-5 w-5 transition-transform ${
                        openAccordion === 'sections'
                          ? 'rotate-180 text-[#ff2d2d]'
                          : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'sections' && (
                    <div className="mt-3 flex flex-col gap-2 pl-2 font-mono text-sm text-[#e4e4e7]">
                      <button
                        type="button"
                        onClick={() => navigateTo('controls-section')}
                        className="text-left hover:text-[#ff2d2d]"
                      >
                        Masking Controls &amp; Exports
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTo('workbench')}
                        className="text-left hover:text-[#ff2d2d]"
                      >
                        Diff, Charts, Table &amp; By Type
                      </button>
                    </div>
                  )}
                </div>

                <div className="py-4">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion((prev) =>
                        prev === 'guard' ? null : 'guard',
                      )
                    }
                    className="flex w-full items-center justify-between font-display text-2xl font-bold text-white"
                  >
                    <span>Security &amp; Guard</span>
                    <ChevronDown
                      className={`h-5 w-5 transition-transform ${
                        openAccordion === 'guard'
                          ? 'rotate-180 text-[#ff2d2d]'
                          : ''
                      }`}
                    />
                  </button>
                  {openAccordion === 'guard' && (
                    <div className="mt-3 flex flex-col gap-2 pl-2 font-mono text-sm text-[#e4e4e7]">
                      <button
                        type="button"
                        onClick={() => navigateTo('validators')}
                        className="text-left hover:text-[#ff2d2d]"
                      >
                        Zero-ML Validation Modules
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTo('airlock-lab')}
                        className="text-left hover:text-[#ff2d2d]"
                      >
                        Runtime Guard Lab
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenHowToUse();
                  }}
                  className="py-4 text-left font-display text-2xl font-bold text-white transition-colors hover:text-[#ff2d2d]"
                >
                  30-Second Guide
                </button>
              </div>
            </div>
          </div>

          <div className="relative z-10 border-t border-white/10 p-6">
            <CyberButton
              variant={copied ? 'safe' : 'primary'}
              size="lg"
              disabled={!hasOutput}
              onClick={() => {
                setMenuOpen(false);
                onCopyOutput();
              }}
              rightIcon={copied ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              className="w-full justify-between"
            >
              {copied ? 'COPIED ✓' : 'Copy Safe Text'}
            </CyberButton>
            <p className="mt-3 text-center font-mono text-xs text-[#9ca3af]">
              100% offline in browser &nbsp;/&nbsp; {telemetry.bytesSentExternally}B uploaded
            </p>
          </div>
        </div>
      )}
    </>
  );
}
