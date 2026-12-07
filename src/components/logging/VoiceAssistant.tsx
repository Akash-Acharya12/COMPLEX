'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Check,
  RotateCcw,
  MessageSquare,
  AlertCircle,
  Square,
} from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import { getTodayIso } from '@/lib/healthMath';
import {
  normalizeWordsToDigits,
  ParsedVoiceCommand,
  parseVoiceCommand,
} from '@/lib/voiceParser';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal?: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

interface VoiceAssistantProps {
  onSaved?: (summary: string) => void;
}

const EXAMPLE_COMMANDS = [
  'SVASTHA, log my water intake.',
  'SVASTHA, I slept for seven hours.',
  'SVASTHA, record thirty minutes of walking.',
  'SVASTHA, I ate oats with 20g protein.',
  'SVASTHA, log 4 hours screen time.',
  'SVASTHA, stress level is 2.',
];

const emptySubscribe = () => () => {};

function getSpeechSupportSnapshot(): boolean {
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

function getMediaRecorderSupportSnapshot(): boolean {
  return Boolean(
    typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function' &&
      typeof MediaRecorder !== 'undefined'
  );
}

export function VoiceAssistant({ onSaved }: VoiceAssistantProps) {
  const { addEntry } = useSvastha();
  const speechSupported = useSyncExternalStore(
    emptySubscribe,
    getSpeechSupportSnapshot,
    () => false
  );
  const mediaRecorderSupported = useSyncExternalStore(
    emptySubscribe,
    getMediaRecorderSupportSnapshot,
    () => false
  );

  const [listening, setListening] = useState(false);
  const [recordingFallback, setRecordingFallback] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [commandInput, setCommandInput] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedVoiceCommand | null>(null);
  const [followUpValue, setFollowUpValue] = useState('');
  const [editValue, setEditValue] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Clean up any active mic streams or recognizers on unmount
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort?.();
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const processCommandText = (text: string) => {
    setSavedNotice('');
    setVoiceError(null);
    const result = parseVoiceCommand(text);
    setParsed(result);
    setFollowUpValue('');
    if (result.extracted.liters !== undefined) {
      setEditValue(String(result.extracted.liters));
    } else if (result.extracted.sleepHours !== undefined) {
      setEditValue(String(result.extracted.sleepHours));
    } else if (result.extracted.exerciseMinutes !== undefined) {
      setEditValue(String(result.extracted.exerciseMinutes));
    } else if (result.extracted.screenMinutes !== undefined) {
      setEditValue(String(result.extracted.screenMinutes));
    } else if (result.extracted.stressLevel !== undefined) {
      setEditValue(String(result.extracted.stressLevel));
    } else {
      setEditValue('');
    }
  };

  const stopMediaFallback = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecordingFallback(false);
  };

  const startMediaRecorderFallback = async () => {
    if (!mediaRecorderSupported) {
      setVoiceError(
        'Voice input is not supported in this browser. Type your command in the box below.'
      );
      return;
    }
    setVoiceError(null);
    setSavedNotice('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        setRecordingFallback(false);

        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size === 0) return;

        setTranscribing(true);
        try {
          const reader = new FileReader();
          reader.onloadend = async () => {
            try {
              const res = await fetch('/api/transcribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  audioBase64: reader.result,
                  mimeType: blob.type || 'audio/webm',
                }),
              });
              const data = (await res.json()) as {
                aiConfigured?: boolean;
                transcript?: string;
                message?: string;
                error?: string;
              };
              if (!data.aiConfigured) {
                setVoiceError(
                  data.message ||
                    'Browser speech recognition is unavailable and server STT is not configured. Use the typed command fallback below.'
                );
              } else if (data.transcript) {
                setCommandInput(data.transcript);
                processCommandText(data.transcript);
              } else {
                setVoiceError(
                  data.error || 'No speech detected in recording. Please try typing below.'
                );
              }
            } catch {
              setVoiceError('Could not transcribe audio. Use the text command input below.');
            } finally {
              setTranscribing(false);
            }
          };
          reader.readAsDataURL(blob);
        } catch {
          setTranscribing(false);
        }
      };

      setRecordingFallback(true);
      recorder.start();
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setVoiceError(
          'Microphone permission was denied. Allow microphone access in browser settings or type your command below.'
        );
      } else {
        setVoiceError(
          'Unable to access microphone hardware. Use the typed command input below.'
        );
      }
      setRecordingFallback(false);
    }
  };

  const handleMicButtonClick = () => {
    setVoiceError(null);
    setSavedNotice('');

    if (recordingFallback) {
      stopMediaFallback();
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    if (!speechSupported) {
      void startMediaRecorderFallback();
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      void startMediaRecorderFallback();
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        let finalText = '';
        let interimText = '';
        for (let i = 0; i < event.results.length; i++) {
          const r = event.results[i];
          const text = r?.[0]?.transcript ?? '';
          if (r.isFinal) finalText += text + ' ';
          else interimText += text + ' ';
        }
        if (interimText.trim()) {
          setInterimTranscript(interimText.trim());
        }
        if (finalText.trim()) {
          const clean = finalText.trim();
          setInterimTranscript('');
          setCommandInput(clean);
          processCommandText(clean);
        }
      };

      rec.onerror = (ev) => {
        setListening(false);
        setInterimTranscript('');
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setVoiceError(
            'Microphone permission was denied. Enable microphone access in Chrome or type your command below.'
          );
        } else if (ev.error === 'no-speech') {
          setVoiceError('No speech was heard. Try speaking clearly closer to the mic or type below.');
        } else if (ev.error === 'audio-capture') {
          setVoiceError('No working microphone was found on this device. Type your command below.');
        } else if (ev.error === 'network') {
          setVoiceError(
            'Browser speech service had a network error. You can type your command below.'
          );
        } else {
          setVoiceError(`Voice recognition stopped (${ev.error}). You can edit or type your command below.`);
        }
      };

      rec.onend = () => {
        setListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setVoiceError('Could not start speech recognition. Use the typed command fallback below.');
    }
  };

  const applyFollowUp = () => {
    if (!parsed || !followUpValue.trim()) return;
    const normalized = normalizeWordsToDigits(followUpValue.trim());
    const num = parseFloat(normalized.match(/(\d+(?:\.\d+)?)/)?.[1] ?? '');

    if (parsed.missingFieldKey === 'hydration_amount' && !Number.isNaN(num)) {
      const mentionsLiters =
        /\b(l|liter|liters|litre|litres)\b/.test(normalized) ||
        (num <= 4.5 && !/\b(glass|glasses|cup|cups|ml)\b/.test(normalized));
      const mentionsMl = /\bml\b/.test(normalized);
      const liters = mentionsMl
        ? Math.round((num / 1000) * 100) / 100
        : mentionsLiters
          ? num
          : Math.round(num * 0.25 * 100) / 100;
      const glasses = mentionsLiters
        ? Math.round(liters / 0.25)
        : mentionsMl
          ? Math.round(liters / 0.25)
          : Math.round(num);

      setParsed({
        ...parsed,
        extracted: { ...parsed.extracted, liters, glasses },
        missingFieldKey: undefined,
        missingFieldPrompt: undefined,
        confirmationSummary: `Log hydration: ${liters} L (${glasses} glasses)`,
      });
      setEditValue(String(liters));
    } else if (parsed.missingFieldKey === 'sleep_hours' && !Number.isNaN(num)) {
      setParsed({
        ...parsed,
        extracted: { ...parsed.extracted, sleepHours: num },
        missingFieldKey: undefined,
        missingFieldPrompt: undefined,
        confirmationSummary: `Log sleep duration: ${num} hours`,
      });
      setEditValue(String(num));
    } else if (parsed.missingFieldKey === 'activity_duration' && !Number.isNaN(num)) {
      const isSteps = /\bsteps\b/.test(normalized) || num > 300;
      setParsed({
        ...parsed,
        extracted: isSteps
          ? { ...parsed.extracted, steps: Math.round(num) }
          : { ...parsed.extracted, exerciseMinutes: Math.round(num) },
        missingFieldKey: undefined,
        missingFieldPrompt: undefined,
        confirmationSummary: isSteps
          ? `Log activity: ${Math.round(num).toLocaleString()} steps`
          : `Log activity: ${Math.round(num)} min of ${parsed.extracted.workoutType ?? 'Exercise'}`,
      });
      setEditValue(String(Math.round(num)));
    } else if (parsed.missingFieldKey === 'screen_minutes' && !Number.isNaN(num)) {
      const mins =
        /\b(h|hr|hrs|hour|hours)\b/.test(normalized) || num <= 16
          ? Math.round(num * 60)
          : Math.round(num);
      setParsed({
        ...parsed,
        extracted: { ...parsed.extracted, screenMinutes: mins },
        missingFieldKey: undefined,
        missingFieldPrompt: undefined,
        confirmationSummary: `Log screen time: ${mins} minutes`,
      });
      setEditValue(String(mins));
    } else if (parsed.missingFieldKey === 'stress_level' && !Number.isNaN(num)) {
      const lvl = Math.min(5, Math.max(1, Math.round(num))) as 1 | 2 | 3 | 4 | 5;
      setParsed({
        ...parsed,
        extracted: { ...parsed.extracted, stressLevel: lvl },
        missingFieldKey: undefined,
        missingFieldPrompt: undefined,
        confirmationSummary: `Log mental well-being: stress level ${lvl}/5`,
      });
      setEditValue(String(lvl));
    } else if (parsed.missingFieldKey === 'nutrition_food') {
      setParsed({
        ...parsed,
        extracted: { ...parsed.extracted, foodConsumed: followUpValue.trim() },
        missingFieldKey: undefined,
        missingFieldPrompt: undefined,
        confirmationSummary: `Log nutrition: "${followUpValue.trim()}"`,
      });
    }
  };

  const confirmAndSave = () => {
    if (!parsed || !parsed.category) return;
    const today = getTodayIso();
    const numericEdit = parseFloat(editValue);

    let savedReply = 'Your entry has been recorded.';

    if (parsed.category === 'hydration') {
      const liters = !Number.isNaN(numericEdit)
        ? numericEdit
        : parsed.extracted.liters;
      addEntry({
        mode: 'quick',
        date: today,
        hydration: {
          liters,
          glasses: liters ? Math.round(liters / 0.25) : parsed.extracted.glasses,
        },
        notes: `Voice/Command Assistant: "${parsed.rawText}"`,
      });
      savedReply = `Your water intake (${liters ?? 0} L) has been recorded.`;
    } else if (parsed.category === 'sleep') {
      const durationHours = !Number.isNaN(numericEdit)
        ? numericEdit
        : parsed.extracted.sleepHours;
      addEntry({
        mode: 'quick',
        date: today,
        sleep: { durationHours },
        notes: `Voice/Command Assistant: "${parsed.rawText}"`,
      });
      savedReply = `Your sleep duration (${durationHours ?? 0} hours) has been recorded.`;
    } else if (parsed.category === 'activity') {
      const exerciseMinutes =
        parsed.extracted.exerciseMinutes !== undefined && !Number.isNaN(numericEdit)
          ? Math.round(numericEdit)
          : parsed.extracted.exerciseMinutes;
      addEntry({
        mode: 'quick',
        date: today,
        activity: {
          exerciseMinutes,
          workoutType: parsed.extracted.workoutType,
          steps: parsed.extracted.steps,
        },
        notes: `Voice/Command Assistant: "${parsed.rawText}"`,
      });
      savedReply = `Your physical activity has been recorded.`;
    } else if (parsed.category === 'screenTime') {
      const totalMinutes = !Number.isNaN(numericEdit)
        ? Math.round(numericEdit)
        : parsed.extracted.screenMinutes;
      addEntry({
        mode: 'quick',
        date: today,
        screenTime: { totalMinutes },
        notes: `Voice/Command Assistant: "${parsed.rawText}"`,
      });
      savedReply = `Your screen time (${totalMinutes ?? 0} min) has been recorded.`;
    } else if (parsed.category === 'mental') {
      const stressLevel =
        parsed.extracted.stressLevel !== undefined && !Number.isNaN(numericEdit)
          ? (Math.min(5, Math.max(1, Math.round(numericEdit))) as 1 | 2 | 3 | 4 | 5)
          : parsed.extracted.stressLevel;
      addEntry({
        mode: 'quick',
        date: today,
        mental: {
          stressLevel,
          relaxationMinutes: parsed.extracted.relaxationMinutes,
        },
        notes: `Voice/Command Assistant: "${parsed.rawText}"`,
      });
      savedReply = `Your mental well-being log has been recorded.`;
    } else if (parsed.category === 'nutrition') {
      addEntry({
        mode: 'quick',
        date: today,
        nutrition: {
          foodConsumed: parsed.extracted.foodConsumed,
          calories: parsed.extracted.calories,
          proteinG: parsed.extracted.proteinG,
        },
        notes: `Voice/Command Assistant: "${parsed.rawText}"`,
      });
      savedReply = `Your food intake has been recorded.`;
    }

    setSavedNotice(savedReply);
    setParsed(null);
    setCommandInput('');
    onSaved?.(savedReply);
  };

  return (
    <div className="rounded-3xl border border-[#172D33]/12 bg-gradient-to-br from-[#FAF8F4] to-[#EFEAE1] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#172D33]">
            <Mic className="h-3.5 w-3.5 text-[#A85B56]" />
            Voice &amp; Natural Command Assistant
          </span>
          <p className="text-xs text-[#34464A] mt-0.5">
            {speechSupported
              ? 'Click the microphone to speak (permission requested only on click), or edit/type commands below.'
              : mediaRecorderSupported
                ? 'Native speech recognition unavailable—record audio for server STT or type your command below.'
                : 'Voice recognition unavailable in this browser—use the typed command fallback below.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleMicButtonClick}
          disabled={(!speechSupported && !mediaRecorderSupported) || transcribing}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
            !speechSupported && !mediaRecorderSupported
              ? 'bg-[#34464A]/15 text-[#34464A] cursor-not-allowed'
              : listening || recordingFallback
                ? 'bg-[#A85B56] text-white'
                : 'bg-[#172D33] text-[#EAE5DC] hover:bg-[#224149]'
          }`}
        >
          {recordingFallback ? (
            <>
              <Square className="h-3.5 w-3.5" />
              Stop Recording
            </>
          ) : listening ? (
            <>
              <MicOff className="h-3.5 w-3.5" />
              Stop Listening
            </>
          ) : transcribing ? (
            'Transcribing...'
          ) : (
            <>
              <Mic className="h-3.5 w-3.5" />
              {speechSupported ? 'Speak Command' : 'Record Voice'}
            </>
          )}
        </button>
      </div>

      {/* Live Interim Transcript Preview */}
      {interimTranscript && (
        <div className="rounded-xl bg-white/80 px-3 py-1.5 text-xs italic text-[#34464A] border border-[#648798]/25">
          Hearing: &quot;{interimTranscript}&quot;
        </div>
      )}

      {/* Honest Voice / Mic Error Alert */}
      {voiceError && (
        <div className="flex items-start gap-2 rounded-2xl border border-[#A85B56]/35 bg-[#A85B56]/10 px-3.5 py-2.5 text-xs text-[#87423D]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{voiceError}</span>
        </div>
      )}

      {/* Editable Recognized Text / Typed Command Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          processCommandText(commandInput);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder='Speak or type: "SVASTHA, log my water intake."'
          aria-label="Voice or text command input"
          className="svastha-input flex-1 rounded-2xl px-3.5 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-2xl bg-[#172D33] px-4 py-2.5 text-xs font-semibold text-[#EAE5DC] hover:bg-[#224149] transition"
        >
          <Send className="h-3.5 w-3.5" />
          Parse
        </button>
      </form>

      {/* Quick command chips */}
      <div className="flex flex-wrap gap-1.5">
        {EXAMPLE_COMMANDS.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setCommandInput(example);
              processCommandText(example);
            }}
            className="rounded-full border border-[#172D33]/14 bg-white/75 px-2.5 py-1 text-[11px] text-[#34464A] hover:border-[#172D33]/35 hover:text-[#172D33] transition"
          >
            {example}
          </button>
        ))}
      </div>

      {/* Multi-turn Missing Info Follow-up */}
      {parsed && parsed.recognized && parsed.missingFieldPrompt && (
        <div className="rounded-2xl border border-[#648798]/35 bg-white/95 p-3.5 space-y-2.5">
          <div className="flex items-start gap-2 text-xs text-[#172D33]">
            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#648798]" />
            <span className="font-medium">{parsed.missingFieldPrompt}</span>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applyFollowUp();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={followUpValue}
              onChange={(e) => setFollowUpValue(e.target.value)}
              placeholder={
                parsed.missingFieldKey === 'hydration_amount'
                  ? 'e.g. Two litres or 6 glasses'
                  : parsed.missingFieldKey === 'sleep_hours'
                    ? 'e.g. 7.5 hours'
                    : 'Enter value...'
              }
              className="svastha-input flex-1 rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#648798] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              Reply
            </button>
          </form>
        </div>
      )}

      {/* Confirmation & Correction Card */}
      {parsed && parsed.recognized && !parsed.missingFieldPrompt && (
        <div className="rounded-2xl border border-[#5E8E8D]/40 bg-white/95 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#172D33]">
              Review Recognized Entry Before Saving
            </span>
            <button
              type="button"
              onClick={() => setParsed(null)}
              className="inline-flex items-center gap-1 text-[11px] text-[#34464A] hover:text-[#172D33]"
            >
              <RotateCcw className="h-3 w-3" /> Discard
            </button>
          </div>
          <p className="text-sm font-medium text-[#172D33]">
            {parsed.confirmationSummary}
          </p>
          {editValue !== '' && (
            <div className="flex items-center gap-2 text-xs">
              <label className="text-[#34464A]">Edit numeric value if needed:</label>
              <input
                type="number"
                step="0.1"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="svastha-input w-24 rounded-lg px-2.5 py-1 text-xs font-mono"
              />
            </div>
          )}
          <button
            type="button"
            onClick={confirmAndSave}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#172D33] px-4 py-2 text-xs font-semibold text-[#EAE5DC] hover:bg-[#224149] transition"
          >
            <Check className="h-3.5 w-3.5" />
            Confirm &amp; Save Entry
          </button>
        </div>
      )}

      {parsed && !parsed.recognized && (
        <div className="rounded-2xl border border-[#A85B56]/30 bg-white/85 px-3.5 py-2.5 text-xs text-[#87423D]">
          Could not match a lifestyle category. Try mentioning water, food/protein, sleep,
          walking/exercise, screen time, or stress/mood.
        </div>
      )}

      {savedNotice && (
        <div className="rounded-2xl border border-[#5E8E8D]/40 bg-[#5E8E8D]/12 px-3.5 py-2 text-xs font-medium text-[#2F5F5E]">
          {savedNotice}
        </div>
      )}
    </div>
  );
}
