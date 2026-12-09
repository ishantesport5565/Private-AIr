import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Lock,
  Music,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CyberButton } from './CyberButton';

interface WalkthroughScene {
  id: string;
  tag: string;
  title: string;
  durationMs: number;
  narration: string;
  visualType: 'security' | 'detection' | 'ai-roundtrip' | 'photo' | 'comparison';
}

const SCENES: WalkthroughScene[] = [
  {
    id: 'security',
    tag: '01 // ZERO-UPLOAD ARCHITECTURE',
    title: 'Every Byte Stays Inside Your Browser Tab',
    durationMs: 9500,
    narration:
      'Welcome to Private-Air. Unlike normal websites that upload your files to a remote server, Private-Air runs completely inside your own browser memory. Before the app even loads, its egress guard blocks external fetch, X H R, and beacon requests so zero bytes leave your device.',
    visualType: 'security',
  },
  {
    id: 'detection',
    tag: '02 // CHECKSUM PRECISION',
    title: 'Hides Real IDs While Keeping Order Numbers Safe',
    durationMs: 9500,
    narration:
      'Paste any message, log, or CSV spreadsheet. Private-Air automatically detects credit cards, Aadhaar, PAN, UPI handles, bank IFSC codes, emails, phones, and API keys. Using Luhn and Verhoeff math checks, it masks real sensitive IDs while leaving normal order or tracking numbers untouched.',
    visualType: 'detection',
  },
  {
    id: 'ai-roundtrip',
    tag: '03 // SAFE AI ROUND-TRIP',
    title: 'Ask ChatGPT or Gemini Without Leaking Real Data',
    durationMs: 9500,
    narration:
      'Want to use AI safely? Switch to Fake Labels to turn private details into safe tokens like USER 01 and PAN 01. Paste that safe text into ChatGPT or Gemini, then paste the AI reply back into Private-Air to restore your real details locally.',
    visualType: 'ai-roundtrip',
  },
  {
    id: 'photo',
    tag: '04 // OFFLINE PHOTO & ID SHIELD',
    title: 'Blur ID Photos, Add Watermarks & Strip GPS',
    durationMs: 9000,
    narration:
      'Need to share an Aadhaar or PAN photo for rent, hostel, or job verification? Open Photo and ID Shield, drag to blur sensitive fields, stamp an anti-scam purpose watermark, and download a clean PNG with hidden GPS location metadata stripped out.',
    visualType: 'photo',
  },
  {
    id: 'comparison',
    tag: '05 // WHY PRIVATE-AIR WINS',
    title: 'Built for Everyday People & Strict Privacy',
    durationMs: 9000,
    narration:
      'Other redaction sites upload your documents, break harmless invoice numbers, and lack photo watermarking or AI reply restoration. Private-Air gives everyone instant, verifiable zero-database privacy in one click.',
    visualType: 'comparison',
  },
];

function startAmbientMusic(audioCtx: AudioContext): () => void {
  // Warm, low-volume ambient pad using gentle detuned sine oscillators + lowpass filter
  const masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.045, audioCtx.currentTime + 1.2);

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(420, audioCtx.currentTime);

  filter.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  const freqs = [110, 164.81, 220, 261.63]; // A2, E3, A3, C4 calm Am7 ambient chord
  const oscs: OscillatorNode[] = freqs.map((freq, idx) => {
    const osc = audioCtx.createOscillator();
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.detune.setValueAtTime((idx - 1.5) * 4, audioCtx.currentTime);
    const voiceGain = audioCtx.createGain();
    voiceGain.gain.setValueAtTime(0.22 / freqs.length, audioCtx.currentTime);
    osc.connect(voiceGain);
    voiceGain.connect(filter);
    osc.start();
    return osc;
  });

  return () => {
    try {
      masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.15);
      window.setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        });
      }, 220);
    } catch {
      // ignore closed context
    }
  };
}

export function InteractiveGuidePlayer() {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);

  const sceneTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopMusicRef = useRef<(() => void) | null>(null);

  const activeScene = SCENES[sceneIdx];

  const stopAudioAll = useCallback(() => {
    if (sceneTimerRef.current) {
      window.clearTimeout(sceneTimerRef.current);
      sceneTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore in unsupported env
      }
    }
    if (stopMusicRef.current) {
      stopMusicRef.current();
      stopMusicRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopAudioAll();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopAudioAll]);

  // Manage background ambient music when playing & musicEnabled
  useEffect(() => {
    if (playing && musicEnabled) {
      const AudioContextCtor =
        typeof window !== 'undefined'
          ? window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext
          : undefined;
      if (AudioContextCtor) {
        try {
          if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
            audioCtxRef.current = new AudioContextCtor();
          }
          if (audioCtxRef.current.state === 'suspended') {
            void audioCtxRef.current.resume().catch(() => {});
          }
          if (!stopMusicRef.current) {
            stopMusicRef.current = startAmbientMusic(audioCtxRef.current);
          }
        } catch {
          // AudioContext unavailable in restricted headless context
        }
      }
    } else if (stopMusicRef.current) {
      stopMusicRef.current();
      stopMusicRef.current = null;
    }
  }, [playing, musicEnabled]);

  // Speak active scene narration & auto-advance while playing
  useEffect(() => {
    if (!playing) {
      if (sceneTimerRef.current) {
        window.clearTimeout(sceneTimerRef.current);
        sceneTimerRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      return;
    }

    if (voiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        if (typeof SpeechSynthesisUtterance !== 'undefined') {
          const utterance = new SpeechSynthesisUtterance(activeScene.narration);
          utterance.rate = 1.0;
          utterance.pitch = 1.0;
          utterance.volume = 1.0;
          window.speechSynthesis.speak(utterance);
        }
      } catch {
        // Ignore speech synthesis errors on headless hosts
      }
    }

    sceneTimerRef.current = window.setTimeout(() => {
      if (sceneIdx < SCENES.length - 1) {
        setSceneIdx((prev) => prev + 1);
      } else {
        setPlaying(false);
      }
    }, activeScene.durationMs);

    return () => {
      if (sceneTimerRef.current) {
        window.clearTimeout(sceneTimerRef.current);
        sceneTimerRef.current = null;
      }
    };
  }, [playing, sceneIdx, voiceEnabled, activeScene]);

  const handleTogglePlay = () => {
    if (!playing && sceneIdx === SCENES.length - 1) {
      setSceneIdx(0);
    }
    setPlaying((p) => !p);
  };

  const goToScene = (idx: number) => {
    const bounded = Math.max(0, Math.min(SCENES.length - 1, idx));
    setSceneIdx(bounded);
  };

  return (
    <div className="border border-white/15 bg-[#050508]">
      {/* Top Player Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0a0a0f] px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#00e5a0]">
          <span
            className={`h-2 w-2 rounded-full ${
              playing ? 'animate-pulse bg-[#ff2d2d]' : 'bg-[#00e5a0]'
            }`}
          />
          <span>Interactive Audio-Visual Walkthrough ({sceneIdx + 1}/{SCENES.length})</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            aria-label={voiceEnabled ? 'Mute Voice' : 'Unmute Voice'}
            className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[10px] transition ${
              voiceEnabled
                ? 'border-[#00e5a0]/50 bg-[#00e5a0]/12 text-[#00e5a0]'
                : 'border-white/15 bg-black text-[#9ca3af]'
            }`}
          >
            {voiceEnabled ? (
              <Volume2 className="h-3 w-3" />
            ) : (
              <VolumeX className="h-3 w-3" />
            )}
            <span>{voiceEnabled ? 'AI Voice ON' : 'Voice Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMusicEnabled((m) => !m)}
            aria-label={musicEnabled ? 'Mute Music' : 'Unmute Music'}
            className={`inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[10px] transition ${
              musicEnabled
                ? 'border-[#ff2d2d]/55 bg-[#ff2d2d]/12 text-white'
                : 'border-white/15 bg-black text-[#9ca3af]'
            }`}
          >
            <Music className="h-3 w-3 text-[#ff2d2d]" />
            <span>{musicEnabled ? 'Low Music ON' : 'Music Muted'}</span>
          </button>
        </div>
      </div>

      {/* Animated Stage Viewport */}
      <div className="relative min-h-[225px] overflow-hidden bg-[radial-gradient(ellipse_at_top,rgba(255,45,45,0.14),rgba(4,4,6,0.96)_70%)] p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeScene.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="grid items-center gap-5 md:grid-cols-12"
          >
            {/* Left Narration Summary */}
            <div className="md:col-span-7">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff2d2d]">
                {activeScene.tag}
              </div>
              <h3 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
                {activeScene.title}
              </h3>
              <p className="mt-2 font-sans text-sm leading-relaxed text-[#d4d4d8]">
                {activeScene.narration}
              </p>
            </div>

            {/* Right Animated Visual Mock */}
            <div className="border border-white/15 bg-black/85 p-4 font-mono text-xs md:col-span-5">
              {activeScene.visualType === 'security' && (
                <div className="space-y-2.5 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#00e5a0]/60 bg-[#00e5a0]/12">
                    <Lock className="h-5 w-5 text-[#00e5a0]" />
                  </div>
                  <div className="text-sm font-bold text-[#00e5a0]">0B OUTBOUND</div>
                  <div className="border border-white/10 bg-[#09090d] p-2 text-[11px] text-[#9ca3af]">
                    fetch() / XHR / sendBeacon →{' '}
                    <span className="text-[#ff2d2d]">BLOCKED</span>
                  </div>
                </div>
              )}

              {activeScene.visualType === 'detection' && (
                <div className="space-y-2 text-[11px]">
                  <div className="flex justify-between border border-white/10 px-2.5 py-1.5">
                    <span className="text-amber-300">DOKPC6191B</span>
                    <span className="text-[#00e5a0]">→ [REDACTED_PAN]</span>
                  </div>
                  <div className="flex justify-between border border-white/10 px-2.5 py-1.5">
                    <span className="text-orange-300">aarav@okicici</span>
                    <span className="text-[#00e5a0]">→ [REDACTED_UPI]</span>
                  </div>
                  <div className="flex justify-between border border-[#00e5a0]/35 bg-[#00e5a0]/10 px-2.5 py-1.5">
                    <span className="text-white">Order #9988-7766</span>
                    <span className="text-[#00e5a0]">Kept Safe ✓</span>
                  </div>
                </div>
              )}

              {activeScene.visualType === 'ai-roundtrip' && (
                <div className="space-y-2 text-[11px]">
                  <div className="flex items-center gap-1.5 text-[#00e5a0]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>1. Send Safe: USER_01 + PAN_01</span>
                  </div>
                  <div className="border border-white/10 bg-[#09090d] p-2 text-[#9ca3af]">
                    AI Reply: &quot;Approve KYC for PAN_01&quot;
                  </div>
                  <div className="border border-[#00e5a0]/40 bg-[#00e5a0]/12 p-2 text-white">
                    2. Restored Locally: &quot;Approve KYC for ABCDE1234F&quot;
                  </div>
                </div>
              )}

              {activeScene.visualType === 'photo' && (
                <div className="space-y-2 text-center text-[11px]">
                  <div className="relative mx-auto flex h-24 flex-col items-center justify-center border border-white/20 bg-[#09090d] p-2">
                    <ImageIcon className="h-5 w-5 text-[#ff2d2d]" />
                    <div className="mt-1 h-3 w-28 bg-black border border-[#ff2d2d]/70" />
                    <span className="mt-1 rotate-[-8deg] text-[10px] font-bold text-[#ff2d2d]/85">
                      FOR RENT KYC ONLY
                    </span>
                  </div>
                  <div className="text-[#00e5a0]">GPS EXIF Removed · .safe-share.png</div>
                </div>
              )}

              {activeScene.visualType === 'comparison' && (
                <div className="space-y-2 text-[11px]">
                  <div className="flex items-center justify-between border border-[#ff2d2d]/40 bg-[#ff2d2d]/10 px-2.5 py-1.5 text-[#ff8585]">
                    <span>Other Sites</span>
                    <span>Upload to Server</span>
                  </div>
                  <div className="flex items-center justify-between border border-[#00e5a0]/50 bg-[#00e5a0]/12 px-2.5 py-1.5 text-[#00e5a0]">
                    <span className="flex items-center gap-1 font-bold">
                      <ShieldCheck className="h-3.5 w-3.5" /> Private-Air
                    </span>
                    <span>0B + Photo + AI</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls & Scene Scrubber */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0a0a0f] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <CyberButton
            variant={playing ? 'secondary' : 'primary'}
            size="sm"
            onClick={handleTogglePlay}
            leftIcon={
              playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />
            }
          >
            {playing ? 'Pause' : 'Play Walkthrough'}
          </CyberButton>

          <button
            type="button"
            onClick={() => goToScene(sceneIdx - 1)}
            disabled={sceneIdx === 0}
            aria-label="Previous scene"
            className="border border-white/15 bg-black p-1.5 text-[#e4e4e7] hover:border-white/40 disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => goToScene(sceneIdx + 1)}
            disabled={sceneIdx === SCENES.length - 1}
            aria-label="Next scene"
            className="border border-white/15 bg-black p-1.5 text-[#e4e4e7] hover:border-white/40 disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Scene Dots */}
        <div className="flex items-center gap-1.5">
          {SCENES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goToScene(idx)}
              aria-label={`Jump to scene ${idx + 1}: ${s.title}`}
              className={`h-2 transition-all ${
                idx === sceneIdx
                  ? 'w-6 bg-[#ff2d2d]'
                  : 'w-2 bg-white/25 hover:bg-white/55'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
