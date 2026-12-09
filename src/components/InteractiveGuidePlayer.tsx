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
  lines: string[];
  visualType: 'security' | 'detection' | 'ai-roundtrip' | 'photo' | 'comparison';
}

const SCENES: WalkthroughScene[] = [
  {
    id: 'security',
    tag: '01 // ZERO-UPLOAD ARCHITECTURE',
    title: 'Every Byte Stays Inside Your Browser Tab',
    durationMs: 11000,
    lines: [
      'Hey there, welcome to Private-Air!',
      'Normally, when you paste private text into an online tool, it gets sent straight to somebody else’s server.',
      'Here, everything stays right inside your own browser tab — zero logins, zero database, and zero bytes uploaded.',
    ],
    visualType: 'security',
  },
  {
    id: 'detection',
    tag: '02 // CHECKSUM PRECISION',
    title: 'Hides Real IDs While Keeping Order Numbers Safe',
    durationMs: 11500,
    lines: [
      'Just drop a text file, a spreadsheet, or paste your message.',
      'Private-Air spots credit cards, Aadhaar, PAN, UPI handles, bank IFSC codes, and secret keys automatically.',
      'And because it runs real Luhn and Verhoeff math checks, your normal order numbers stay completely untouched!',
    ],
    visualType: 'detection',
  },
  {
    id: 'ai-roundtrip',
    tag: '03 // SAFE AI ROUND-TRIP',
    title: 'Ask ChatGPT or Gemini Without Leaking Real Data',
    durationMs: 11500,
    lines: [
      'Want to use ChatGPT or Gemini without worrying about privacy?',
      'Switch to Fake Labels — Private-Air swaps real details for clean tags like USER 01 and PAN 01.',
      'Then just paste the AI’s reply right back here, and we’ll quietly fill your real details back in locally.',
    ],
    visualType: 'ai-roundtrip',
  },
  {
    id: 'photo',
    tag: '04 // OFFLINE PHOTO & ID SHIELD',
    title: 'Blur ID Photos, Add Watermarks & Strip GPS',
    durationMs: 11000,
    lines: [
      'Sharing an Aadhaar or PAN photo for rent, hostel, or a job application?',
      'Open Photo and ID Shield, drag to blur out sensitive numbers, and stamp a custom watermark right across the card.',
      'When you save the image, hidden GPS location data is automatically stripped out too.',
    ],
    visualType: 'photo',
  },
  {
    id: 'comparison',
    tag: '05 // WHY PRIVATE-AIR WINS',
    title: 'Built for Everyday People & Strict Privacy',
    durationMs: 10500,
    lines: [
      'Most redaction websites ask you to trust their servers and often break harmless numbers.',
      'Private-Air is built for everyday people — fast, honest, verifiable, and safe in a single click.',
      'Go ahead and try it with your own text or photo!',
    ],
    visualType: 'comparison',
  },
];

const NATURAL_VOICE_PRIORITY = [
  'natural',
  'aria',
  'jenny',
  'sonia',
  'libby',
  'guy',
  'samantha',
  'ava',
  'allison',
  'google us english',
  'google uk english',
  'ravi',
  'heera',
  'zira',
];

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  let score = lang.startsWith('en') ? 20 : 0;
  for (let i = 0; i < NATURAL_VOICE_PRIORITY.length; i += 1) {
    if (name.includes(NATURAL_VOICE_PRIORITY[i])) {
      score += 100 - i * 4;
      break;
    }
  }
  if (name.includes('online') || name.includes('neural')) {
    score += 35;
  }
  return score;
}

function pickBestHumanVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  return [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null;
}

/**
 * Warm, low-volume felt-piano style chord progression (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
 * with soft lowpass filtering and subtle arpeggio chime, keeping total gain gentle (~0.04).
 */
function startAmbientMusic(audioCtx: AudioContext): () => void {
  let stopped = false;

  const masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.042, audioCtx.currentTime + 1.1);

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(540, audioCtx.currentTime);
  filter.Q.setValueAtTime(0.7, audioCtx.currentTime);

  filter.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  // Soft 4-chord progression (Hz)
  const chords: number[][] = [
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [164.81, 196.0, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.0, 261.63], // Dm7
    [130.81, 164.81, 196.0, 246.94], // Cmaj7
  ];

  let step = 0;
  const activeOscs = new Set<OscillatorNode>();

  const playChordStep = () => {
    if (stopped || audioCtx.state === 'closed') return;
    const now = audioCtx.currentTime;
    const chord = chords[step % chords.length];
    step += 1;

    chord.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 3, now);

      const startOffset = idx * 0.08;
      noteGain.gain.setValueAtTime(0.0001, now + startOffset);
      noteGain.gain.exponentialRampToValueAtTime(
        0.22 / chord.length,
        now + startOffset + 0.45,
      );
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);

      osc.connect(noteGain);
      noteGain.connect(filter);

      activeOscs.add(osc);
      osc.onended = () => activeOscs.delete(osc);
      osc.start(now + startOffset);
      osc.stop(now + 3.6);
    });
  };

  playChordStep();
  const intervalId = window.setInterval(playChordStep, 3500);

  return () => {
    stopped = true;
    window.clearInterval(intervalId);
    try {
      masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.18);
      window.setTimeout(() => {
        activeOscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        });
        activeOscs.clear();
      }, 240);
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
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('');

  const sceneTimerRef = useRef<number | null>(null);
  const breathTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopMusicRef = useRef<(() => void) | null>(null);

  const activeScene = SCENES[sceneIdx];

  // Discover natural browser voices cleanly
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices() ?? [];
        const english = list.filter((v) => v.lang.toLowerCase().startsWith('en'));
        const pool = english.length > 0 ? english : list;
        const sorted = [...pool].sort((a, b) => scoreVoice(b) - scoreVoice(a));
        setVoices(sorted);
        setSelectedVoiceUri((prev) => {
          if (prev && sorted.some((v) => v.voiceURI === prev)) return prev;
          return pickBestHumanVoice(sorted)?.voiceURI ?? '';
        });
      } catch {
        // ignore unsupported browser
      }
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, []);

  const cancelSpeechAndTimers = useCallback(() => {
    if (sceneTimerRef.current) {
      window.clearTimeout(sceneTimerRef.current);
      sceneTimerRef.current = null;
    }
    if (breathTimerRef.current) {
      window.clearTimeout(breathTimerRef.current);
      breathTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelSpeechAndTimers();
      if (stopMusicRef.current) {
        stopMusicRef.current();
        stopMusicRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [cancelSpeechAndTimers]);

  // Manage soft musical chord progression while playing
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
          // AudioContext unavailable in headless contexts
        }
      }
    } else if (stopMusicRef.current) {
      stopMusicRef.current();
      stopMusicRef.current = null;
    }
  }, [playing, musicEnabled]);

  // Speak conversational lines one sentence at a time with gentle breathing cadence
  useEffect(() => {
    if (!playing) {
      cancelSpeechAndTimers();
      return;
    }

    let cancelled = false;
    const chosenVoice =
      voices.find((v) => v.voiceURI === selectedVoiceUri) ??
      pickBestHumanVoice(voices);

    const advanceScene = () => {
      if (cancelled) return;
      if (sceneIdx < SCENES.length - 1) {
        setSceneIdx((prev) => prev + 1);
      } else {
        setPlaying(false);
      }
    };

    const hasSpeech =
      voiceEnabled &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';

    if (hasSpeech) {
      try {
        window.speechSynthesis.cancel();
        let lineIndex = 0;

        const speakNextLine = () => {
          if (cancelled || lineIndex >= activeScene.lines.length) {
            if (!cancelled) {
              breathTimerRef.current = window.setTimeout(advanceScene, 480);
            }
            return;
          }

          const utterance = new SpeechSynthesisUtterance(
            activeScene.lines[lineIndex],
          );
          if (chosenVoice) {
            utterance.voice = chosenVoice;
          }
          utterance.rate = 0.95; // Relaxed human conversational cadence
          utterance.pitch = lineIndex === 0 ? 1.05 : 1.01; // Warm welcoming opening inflection
          utterance.volume = 1.0;

          utterance.onend = () => {
            if (cancelled) return;
            lineIndex += 1;
            breathTimerRef.current = window.setTimeout(speakNextLine, 210);
          };
          utterance.onerror = () => {
            // Fallback timer handles advancement if speech errors
          };

          window.speechSynthesis.speak(utterance);
        };

        speakNextLine();
      } catch {
        // Ignore speech errors on headless hosts
      }
    }

    // Safety timer in case voice is muted or browser TTS events don't fire
    sceneTimerRef.current = window.setTimeout(
      advanceScene,
      hasSpeech ? activeScene.durationMs + 4000 : activeScene.durationMs,
    );

    return () => {
      cancelled = true;
      cancelSpeechAndTimers();
    };
  }, [playing, sceneIdx, voiceEnabled, activeScene, voices, selectedVoiceUri, cancelSpeechAndTimers]);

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
          <span>
            Interactive Audio-Visual Walkthrough ({sceneIdx + 1}/{SCENES.length})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {voices.length > 0 && (
            <select
              aria-label="Narrator voice"
              value={selectedVoiceUri}
              onChange={(e) => setSelectedVoiceUri(e.target.value)}
              className="max-w-[165px] truncate border border-white/15 bg-black px-2 py-1 font-mono text-[10px] text-[#e4e4e7] outline-none focus:border-[#ff2d2d]"
            >
              {voices.slice(0, 8).map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name.replace(/Microsoft |Google /g, '')}
                </option>
              ))}
            </select>
          )}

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
            <span>{voiceEnabled ? 'Human Voice ON' : 'Voice Muted'}</span>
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
            <span>{musicEnabled ? 'Warm Music ON' : 'Music Muted'}</span>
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
            {/* Left Conversational Narration */}
            <div className="md:col-span-7">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ff2d2d]">
                {activeScene.tag}
              </div>
              <h3 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
                {activeScene.title}
              </h3>
              <p className="mt-2 font-sans text-sm leading-relaxed text-[#d4d4d8]">
                {activeScene.lines.join(' ')}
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
                    <div className="mt-1 h-3 w-28 border border-[#ff2d2d]/70 bg-black" />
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
