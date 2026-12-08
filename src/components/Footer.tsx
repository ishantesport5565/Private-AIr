import { FileText, Lock } from 'lucide-react';
import { CyberButton } from './CyberButton';

interface FooterProps {
  bytesSentExternally: number;
  onOpenPromptLog: () => void;
}

export function Footer({ bytesSentExternally, onOpenPromptLog }: FooterProps) {
  return (
    <footer className="mt-10 border-t border-white/10 bg-[#060608]/90 px-4 py-6 backdrop-blur-md sm:px-8">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-2.5 font-mono text-xs text-[#9ca3af] sm:justify-start">
          <Lock className="h-3.5 w-3.5 text-[#00e5a0]" />
          <span>
            Private-Air v1.0 · Client-side browser execution · {bytesSentExternally}B sent
          </span>
        </div>

        <CyberButton
          variant="ghost"
          size="sm"
          onClick={onOpenPromptLog}
          leftIcon={<FileText className="h-3.5 w-3.5 text-[#ff2d2d]" />}
        >
          Build Prompt Log
        </CyberButton>
      </div>
    </footer>
  );
}
