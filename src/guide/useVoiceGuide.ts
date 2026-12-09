import { useCallback, useEffect, useRef, useState } from 'react';
import type { RedactionMode } from '../engine/types';
import type { DashboardViewMode } from '../components/DashboardSection';
import {
  getSpeechLangCode,
  pickBestVoiceForLang,
} from '../utils/voiceTts';
import { runDemoActions } from './DemoRunner';
import { GUIDE_SCRIPT, type GuideLang } from './guideScript';

const LANG_STORAGE_KEY = 'privateair_voice_guide_lang';
const COMPLETED_STORAGE_KEY = 'privateair_voice_guide_completed';

export interface GuideUiSnapshot {
  rawText: string;
  mode: RedactionMode;
  dashboardView: DashboardViewMode;
  isCsvMode: boolean;
  selectedPresetId: string;
  activeFilename: string;
}

export interface UseVoiceGuideOptions {
  getSnapshot: () => GuideUiSnapshot;
  restoreSnapshot: (snap: GuideUiSnapshot) => void;
  setDemoInputText: (text: string) => void;
}

export type GuideStatus = 'idle' | 'playing' | 'paused' | 'user-paused' | 'completed';

export function useVoiceGuide({
  getSnapshot,
  restoreSnapshot,
  setDemoInputText,
}: UseVoiceGuideOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<GuideStatus>('idle');
  const [stepIndex, setStepIndex] = useState(0);
  const [activeSentence, setActiveSentence] = useState('');
  const [lang, setLangState] = useState<GuideLang>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'hinglish' || saved === 'en' || saved === 'hi') return saved;
    } catch {
      // ignore storage failure
    }
    return 'hinglish';
  });
  const [speed, setSpeed] = useState<number>(1);
  const [muted, setMuted] = useState(false);
  const [hasCompletedBefore, setHasCompletedBefore] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(COMPLETED_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [cursorPos, setCursorPos] = useState({ x: 180, y: 180 });
  const [cursorClicking, setCursorClicking] = useState(false);
  const [highlightSelector, setHighlightSelector] = useState('');

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const getSnapshotRef = useRef(getSnapshot);
  const restoreSnapshotRef = useRef(restoreSnapshot);
  const setDemoInputTextRef = useRef(setDemoInputText);

  useEffect(() => {
    getSnapshotRef.current = getSnapshot;
    restoreSnapshotRef.current = restoreSnapshot;
    setDemoInputTextRef.current = setDemoInputText;
  }, [getSnapshot, restoreSnapshot, setDemoInputText]);

  const snapshotRef = useRef<GuideUiSnapshot | null>(null);
  const runTokenRef = useRef(0);
  const pausedRef = useRef(false);
  const pauseResolversRef = useRef<Array<() => void>>([]);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const sync = () => {
      try {
        voicesRef.current = window.speechSynthesis.getVoices() ?? [];
      } catch {
        // ignore
      }
    };
    sync();
    window.speechSynthesis.addEventListener?.('voiceschanged', sync);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', sync);
    };
  }, []);

  const setLang = useCallback((next: GuideLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const cancelSpeech = useCallback(() => {
    activeUtteranceRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, []);

  const wakePausedWaiters = useCallback(() => {
    const waiters = pauseResolversRef.current.splice(0);
    waiters.forEach((resolve) => resolve());
  }, []);

  const waitWhilePaused = useCallback(() => {
    if (!pausedRef.current) return Promise.resolve();
    return new Promise<void>((resolve) => {
      pauseResolversRef.current.push(resolve);
    });
  }, []);

  const closeGuide = useCallback(() => {
    runTokenRef.current += 1;
    pausedRef.current = false;
    wakePausedWaiters();
    cancelSpeech();
    setIsOpen(false);
    setStatus('idle');
    setHighlightSelector('');
    setActiveSentence('');
    if (snapshotRef.current) {
      restoreSnapshotRef.current(snapshotRef.current);
      snapshotRef.current = null;
    }
  }, [cancelSpeech, wakePausedWaiters]);

  const startGuide = useCallback(() => {
    if (!snapshotRef.current) {
      snapshotRef.current = getSnapshotRef.current();
    }
    pausedRef.current = false;
    wakePausedWaiters();
    setStepIndex(0);
    setIsOpen(true);
    setStatus('playing');
  }, [wakePausedWaiters]);

  const pauseGuide = useCallback(
    (byUserClick = false) => {
      pausedRef.current = true;
      cancelSpeech();
      setStatus(byUserClick ? 'user-paused' : 'paused');
    },
    [cancelSpeech],
  );

  const resumeGuide = useCallback(() => {
    pausedRef.current = false;
    wakePausedWaiters();
    setStatus('playing');
  }, [wakePausedWaiters]);

  const restartGuide = useCallback(() => {
    if (!snapshotRef.current) {
      snapshotRef.current = getSnapshotRef.current();
    }
    runTokenRef.current += 1;
    pausedRef.current = false;
    wakePausedWaiters();
    cancelSpeech();
    setStepIndex(0);
    setStatus('playing');
  }, [cancelSpeech, wakePausedWaiters]);

  const goToStep = useCallback(
    (idx: number) => {
      const bounded = Math.max(0, Math.min(GUIDE_SCRIPT.length - 1, idx));
      runTokenRef.current += 1;
      pausedRef.current = false;
      wakePausedWaiters();
      cancelSpeech();
      setStepIndex(bounded);
      setStatus('playing');
    },
    [cancelSpeech, wakePausedWaiters],
  );

  // Escape closes and restores UI; clicking outside guide UI pauses during tour
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeGuide();
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      if (status !== 'playing') return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-voice-guide-ui="true"]')) return;
      if (e.isTrusted) {
        pauseGuide(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [isOpen, status, closeGuide, pauseGuide]);

  // Master synchronized Step Runner: Voice + DemoActions in lockstep
  // IMPORTANT: Dependencies exclude callback props & voices so typing in App never restarts the step!
  useEffect(() => {
    if (!isOpen || status !== 'playing') return;

    const token = ++runTokenRef.current;
    const step = GUIDE_SCRIPT[stepIndex];
    if (!step) return;

    setHighlightSelector(step.target);
    const sentences = step.speech[lang];
    setActiveSentence(sentences[0] ?? '');

    const isCancelled = () => runTokenRef.current !== token;

    const speakAllSentences = async () => {
      const hasSpeech =
        !muted &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined';

      const voice = pickBestVoiceForLang(voicesRef.current, lang);

      // Flush any previous step's speech once at step start with a tiny 40ms Chrome queue breather
      if (hasSpeech) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
        await new Promise<void>((r) => window.setTimeout(r, 40));
      }

      for (let i = 0; i < sentences.length; i += 1) {
        if (isCancelled()) return;
        if (pausedRef.current) {
          await waitWhilePaused();
          if (isCancelled()) return;
        }

        const sentence = sentences[i];
        setActiveSentence(sentence);

        if (hasSpeech) {
          await new Promise<void>((resolve) => {
            try {
              const utterance = new SpeechSynthesisUtterance(sentence);
              activeUtteranceRef.current = utterance;
              utterance.lang = getSpeechLangCode(lang);
              if (voice) utterance.voice = voice;

              const variation = i === 0 ? 1.03 : 1.0;
              utterance.rate = Number((variation * speed).toFixed(2));
              utterance.pitch = i === 0 ? 1.04 : 1.01;
              utterance.volume = 1.0;

              let finished = false;
              let watchdog = 0;
              const done = () => {
                if (finished) return;
                finished = true;
                if (watchdog) window.clearTimeout(watchdog);
                resolve();
              };

              watchdog = window.setTimeout(done, 16000);
              utterance.onend = done;
              utterance.onerror = done;

              window.speechSynthesis.speak(utterance);
            } catch {
              resolve();
            }
          });
        } else {
          await new Promise<void>((r) =>
            window.setTimeout(r, Math.max(1100, sentence.length * 42) / speed),
          );
        }

        if (i < sentences.length - 1 && !isCancelled()) {
          await new Promise<void>((r) => window.setTimeout(r, 340 / speed));
        }
      }
    };

    const runActions = () =>
      runDemoActions(step.actions, speed, {
        onMoveCursor: (x, y) => setCursorPos({ x, y }),
        onClickPulse: () => {
          setCursorClicking(true);
          window.setTimeout(() => setCursorClicking(false), 380);
        },
        onHighlight: (sel) => setHighlightSelector(sel),
        onSetInputText: (txt) => setDemoInputTextRef.current(txt),
        isPaused: () => pausedRef.current,
        isCancelled,
        waitWhilePaused,
      });

    void Promise.all([speakAllSentences(), runActions()]).then(async () => {
      if (isCancelled()) return;
      if (pausedRef.current) {
        await waitWhilePaused();
        if (isCancelled()) return;
      }
      await new Promise<void>((r) => window.setTimeout(r, 750 / speed));
      if (isCancelled()) return;

      if (stepIndex < GUIDE_SCRIPT.length - 1) {
        setStepIndex((prev) => prev + 1);
      } else {
        setStatus('completed');
        setHasCompletedBefore(true);
        try {
          window.localStorage.setItem(COMPLETED_STORAGE_KEY, 'true');
        } catch {
          // ignore
        }
        if (snapshotRef.current) {
          restoreSnapshotRef.current(snapshotRef.current);
          snapshotRef.current = null;
        }
      }
    });

    return () => {
      runTokenRef.current += 1;
      cancelSpeech();
    };
  }, [isOpen, status, stepIndex, lang, speed, muted, cancelSpeech, waitWhilePaused]);

  return {
    isOpen,
    status,
    stepIndex,
    totalSteps: GUIDE_SCRIPT.length,
    currentStep: GUIDE_SCRIPT[stepIndex],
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
  };
}
