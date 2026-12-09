import { Lock, ShieldCheck } from 'lucide-react';

interface FooterProps {
  bytesSentExternally: number;
}

export function Footer({ bytesSentExternally }: FooterProps) {
  return (
    <footer className="mt-10 border-t border-white/10 bg-[#060608]/90 px-4 py-6 backdrop-blur-md sm:px-8">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-2.5 font-mono text-xs text-[#9ca3af] sm:justify-start">
          <Lock className="h-3.5 w-3.5 text-[#00e5a0]" />
          <span>
            Private-Air v1.0 · Client-side browser execution · {bytesSentExternally}B sent
          </span>
        </div>

        <div className="inline-flex items-center gap-2 border border-[#ff2d2d]/35 bg-[#ff2d2d]/10 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#e4e4e7] shadow-[0_0_20px_rgba(255,45,45,0.18)] backdrop-blur-sm">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 bg-[#ff2d2d] shadow-[0_0_8px_rgba(255,45,45,0.9)]"
          />
          <span className="text-[#9ca3af]">Made by</span>
          <span className="font-display font-bold tracking-[0.12em] text-white drop-shadow-[0_0_8px_rgba(255,45,45,0.45)]">
            NISARGA CHAUDHARI
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 border border-[#00e5a0]/35 bg-[#00e5a0]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#00e5a0]">
          <ShieldCheck className="h-3.5 w-3.5" />
          100% Zero-Database Privacy
        </span>
      </div>
    </footer>
  );
}
