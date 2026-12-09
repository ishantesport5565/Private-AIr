import {
  ChevronLeft,
  ChevronRight,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { GhostCursor } from './GhostCursor';
import { GUIDE_SCRIPT, type GuideLang } from './guideScript';
import { Spotlight } from './Spotlight';
import { useVoiceGuide, type GuideUiSnapshot } from './useVoiceGuide';

interface VoiceGuideProps {
  getSnapshot: () => GuideUiSnapshot;
  restoreSnapshot: (snap: GuideUiSnapshot) => void;
  setDemoInputText: (text: string) => void;
}

const LANG_OPTIONS: { id: GuideLang; label: string }[] = [
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी' },
];

const SPEED_OPTIONS = [0.75, 1, 1.25] as const;

export function VoiceGuide({
  getSnapshot,
  restoreSnapshot,
  setDemoInputText,
}: VoiceGuideProps) {
  const {
    isOpen,
    status,
    stepIndex,
    totalSteps,
    currentStep,
    activeSentence,
    lang,
    setLang,
    speed,
    setSpeed,
    muted,
    setMuted,
    hasCompletedBefore,
    cursorPos,
    cursorClicking,
    highlightSelector,
    startGuide,
    pauseGuide,
    resumeGuide,
    restartGuide,
    closeGuide,
    goToStep,
  } = useVoiceGuide({
    getSnapshot,
    restoreSnapshot,
    setDemoInputText,
  });

  if (!isOpen) {
    return (
      <button
        type="button"
        data-voice-guide-ui="true"
        onClick={startGuide}
        aria-label={hasCompletedBefore ? 'Replay guide' : 'Start AI Voice Guide'}
        className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 border border-[#ff2d2d] bg-[#0a0a0f]/95 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_24px_rgba(255,45,45,0.38)] backdrop-blur-md transition hover:bg-[#ff2d2d] hover:shadow-[0_0_32px_rgba(255,45,45,0.65)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff2d2d]"
      >
        <Mic className="h-4 w-4 text-[#ff2d2d] group-hover:text-white" aria-hidden="true" />
        <span>{hasCompletedBefore ? '🎙 Replay guide' : '🎙 Guide Me'}</span>
      </button>
    );
  }

  return (
    <>
      <Spotlight
        active={status !== 'completed'}
        targetSelector={highlightSelector}
        tooltip={currentStep?.tooltip[lang] ?? ''}
      />

      <GhostCursor
        visible={status === 'playing'}
        x={cursorPos.x}
        y={cursorPos.y}
        clicking={cursorClicking}
      />

      {/* Floating Voice Guide Control & Live Captions Dock */}
      <div
        role="region"
        aria-label="AI Voice Guide controls"
        data-voice-guide-ui="true"
        className="fixed inset-x-3 bottom-4 z-[98] mx-auto max-w-3xl border border-white/20 bg-[#07070b]/95 p-3.5 shadow-[0_14px_45px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:inset-x-6"
      >
        {/* User-clicked pause banner */}
        {status === 'user-paused' && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border border-amber-500/45 bg-amber-500/12 px-3 py-2 font-mono text-xs text-amber-200">
            <span>Tour paused because you clicked on the page.</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resumeGuide}
                className="border border-[#00e5a0]/70 bg-[#00e5a0]/20 px-2.5 py-1 font-bold text-[#00e5a0] hover:bg-[#00e5a0]/30"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={closeGuide}
                className="border border-white/25 bg-black px-2.5 py-1 text-white hover:border-[#ff2d2d]"
              >
                Exit
              </button>
            </div>
          </div>
        )}

        {/* Completed banner */}
        {status === 'completed' && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border border-[#00e5a0]/55 bg-[#00e5a0]/12 px-3 py-2 font-mono text-xs text-[#00e5a0]">
            <span>✓ Tour complete! Your original workspace is restored.</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={restartGuide}
                className="border border-[#ff2d2d] bg-[#ff2d2d] px-2.5 py-1 font-bold text-white"
              >
                Replay guide
              </button>
              <button
                type="button"
                onClick={closeGuide}
                className="border border-white/25 bg-black px-2.5 py-1 text-white"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Top Control Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                status === 'playing' ? pauseGuide(false) : resumeGuide()
              }
              aria-label={status === 'playing' ? 'Pause guide' : 'Play guide'}
              className="inline-flex items-center gap-1.5 border border-[#ff2d2d] bg-[#ff2d2d] px-3 py-1 font-mono text-[11px] font-bold text-white transition hover:bg-[#e02424]"
            >
              {status === 'playing' ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => goToStep(stepIndex - 1)}
              disabled={stepIndex === 0}
              aria-label="Previous step"
              className="border border-white/15 bg-black p-1.5 text-white hover:border-white/40 disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => goToStep(stepIndex + 1)}
              disabled={stepIndex === totalSteps - 1}
              aria-label="Next step"
              className="border border-white/15 bg-black p-1.5 text-white hover:border-white/40 disabled:opacity-35"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={restartGuide}
              aria-label="Restart guide"
              className="inline-flex items-center gap-1 border border-white/15 bg-black px-2 py-1 font-mono text-[10px] text-[#d4d4d8] hover:border-white/40 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Restart</span>
            </button>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute guide voice' : 'Mute guide voice'}
              className={`inline-flex items-center gap-1 border px-2 py-1 font-mono text-[10px] ${
                muted
                  ? 'border-white/15 bg-black text-[#9ca3af]'
                  : 'border-[#00e5a0]/50 bg-[#00e5a0]/12 text-[#00e5a0]'
              }`}
            >
              {muted ? (
                <VolumeX className="h-3 w-3" />
              ) : (
                <Volume2 className="h-3 w-3" />
              )}
              <span>{muted ? 'Muted' : 'Voice ON'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Speed Selector */}
            <div
              role="group"
              aria-label="Guide speech speed"
              className="inline-flex border border-white/15 bg-black p-0.5 font-mono text-[10px]"
            >
              {SPEED_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  aria-pressed={speed === s}
                  className={`px-1.5 py-0.5 ${
                    speed === s
                      ? 'bg-white/15 font-bold text-white'
                      : 'text-[#9ca3af] hover:text-white'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            {/* Language Selector: Hinglish / English / हिन्दी */}
            <div
              role="group"
              aria-label="Guide language"
              className="inline-flex border border-white/15 bg-black p-0.5 font-mono text-[10px]"
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLang(opt.id)}
                  aria-pressed={lang === opt.id}
                  className={`px-2 py-0.5 ${
                    lang === opt.id
                      ? 'bg-[#ff2d2d] font-bold text-white'
                      : 'text-[#9ca3af] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={closeGuide}
              aria-label="Close AI Voice Guide"
              className="border border-white/15 bg-black p-1 text-[#d4d4d8] hover:border-[#ff2d2d] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live Captions (Always On) */}
        <div
          aria-live="polite"
          className="mt-2.5 flex min-h-[38px] items-center justify-between gap-4"
        >
          <p className="font-sans text-sm font-medium leading-snug text-white">
            {activeSentence || currentStep?.speech[lang]?.[0]}
          </p>
        </div>

        {/* Step Progress Dots */}
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#9ca3af]">
            Step {stepIndex + 1} of {totalSteps}
          </span>
          <div className="flex items-center gap-1.5">
            {GUIDE_SCRIPT.map((step, idx) => (
              <button
                key={step.id}
                type="button"
                onClick={() => goToStep(idx)}
                aria-label={`Jump to step ${idx + 1}: ${step.id}`}
                className={`h-2 transition-all ${
                  idx === stepIndex
                    ? 'w-6 bg-[#ff2d2d]'
                    : idx < stepIndex
                      ? 'w-2 bg-[#00e5a0]'
                      : 'w-2 bg-white/25 hover:bg-white/55'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
