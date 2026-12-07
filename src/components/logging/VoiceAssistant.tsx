'use client';

import React, { useRef, useState, useSyncExternalStore } from 'react';
import { Mic, MicOff, Send, Check, RotateCcw, MessageSquare } from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import { getTodayIso } from '@/lib/healthMath';
import { ParsedVoiceCommand, parseVoiceCommand } from '@/lib/voiceParser';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceAssistantProps {
  onSaved?: (summary: string) => void;
}

const EXAMPLE_COMMANDS = [
  'SVASTHA, log my water intake.',
  'SVASTHA, I slept for seven hours.',
  'SVASTHA, record thirty minutes of walking.',
];

const emptySubscribe = () => () => {};

function getSpeechSupportSnapshot(): boolean {
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function VoiceAssistant({ onSaved }: VoiceAssistantProps) {
  const { addEntry } = useSvastha();
  const speechSupported = useSyncExternalStore(
    emptySubscribe,
    getSpeechSupportSnapshot,
    () => false
  );
  const [listening, setListening] = useState(false);
  const [commandInput, setCommandInput] = useState('');
  const [parsed, setParsed] = useState<ParsedVoiceCommand | null>(null);
  const [followUpValue, setFollowUpValue] = useState('');
  const [editValue, setEditValue] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const processCommandText = (text: string) => {
    setSavedNotice('');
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

  const toggleMic = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        setCommandInput(transcript);
        processCommandText(transcript);
      };
      rec.onerror = () => {
        setListening(false);
      };
      rec.onend = () => {
        setListening(false);
      };
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const applyFollowUp = () => {
    if (!parsed || !followUpValue.trim()) return;
    const num = parseFloat(followUpValue);

    if (parsed.missingFieldKey === 'hydration_amount' && !Number.isNaN(num)) {
      const isLiters = followUpValue.toLowerCase().includes('l') || num <= 4.5 && !followUpValue.toLowerCase().includes('glass');
      const liters = isLiters ? num : Math.round(num * 0.25 * 100) / 100;
      const glasses = isLiters ? Math.round(num / 0.25) : Math.round(num);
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
      const isSteps = num > 300;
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
      const mins = num <= 18 ? Math.round(num * 60) : Math.round(num);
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
        notes: `Logged via Voice/Command Assistant: "${parsed.rawText}"`,
      });
    } else if (parsed.category === 'sleep') {
      const durationHours = !Number.isNaN(numericEdit)
        ? numericEdit
        : parsed.extracted.sleepHours;
      addEntry({
        mode: 'quick',
        date: today,
        sleep: { durationHours },
        notes: `Logged via Voice/Command Assistant: "${parsed.rawText}"`,
      });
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
        notes: `Logged via Voice/Command Assistant: "${parsed.rawText}"`,
      });
    } else if (parsed.category === 'screenTime') {
      const totalMinutes = !Number.isNaN(numericEdit)
        ? Math.round(numericEdit)
        : parsed.extracted.screenMinutes;
      addEntry({
        mode: 'quick',
        date: today,
        screenTime: { totalMinutes },
        notes: `Logged via Voice/Command Assistant: "${parsed.rawText}"`,
      });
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
        notes: `Logged via Voice/Command Assistant: "${parsed.rawText}"`,
      });
    } else if (parsed.category === 'nutrition') {
      addEntry({
        mode: 'quick',
        date: today,
        nutrition: {
          foodConsumed: parsed.extracted.foodConsumed,
          calories: parsed.extracted.calories,
          proteinG: parsed.extracted.proteinG,
        },
        notes: `Logged via Voice/Command Assistant: "${parsed.rawText}"`,
      });
    }

    const summary = parsed.confirmationSummary ?? 'Quick entry saved.';
    setSavedNotice(summary);
    setParsed(null);
    setCommandInput('');
    onSaved?.(summary);
  };

  return (
    <div className="rounded-3xl border border-[#172D33]/12 bg-gradient-to-br from-[#FAF8F4] to-[#EFEAE1] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#172D33]">
            <Mic className="h-3.5 w-3.5 text-[#A85B56]" />
            Voice & Natural Command Assistant
          </span>
          <p className="text-xs text-[#34464A] mt-0.5">
            {speechSupported
              ? 'Speak or type a quick wellness command. You always review before saving.'
              : 'Browser voice recognition is unavailable here—use the typed command bar below.'}
          </p>
        </div>

        <button
          type="button"
          onClick={toggleMic}
          disabled={!speechSupported}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
            !speechSupported
              ? 'bg-[#34464A]/15 text-[#34464A] cursor-not-allowed'
              : listening
                ? 'bg-[#A85B56] text-white animate-pulse'
                : 'bg-[#172D33] text-[#EAE5DC] hover:bg-[#224149]'
          }`}
        >
          {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          {listening ? 'Listening...' : speechSupported ? 'Speak Command' : 'Mic Unavailable'}
        </button>
      </div>

      {/* Typed command fallback / direct input */}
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
          placeholder='Try: "SVASTHA, I slept for 7 hours" or "log 30 min walking"'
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

      {/* Missing Info Follow-up */}
      {parsed && parsed.recognized && parsed.missingFieldPrompt && (
        <div className="rounded-2xl border border-[#648798]/35 bg-white/90 p-3.5 space-y-2.5">
          <div className="flex items-start gap-2 text-xs text-[#172D33]">
            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#648798]" />
            <span>{parsed.missingFieldPrompt}</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={followUpValue}
              onChange={(e) => setFollowUpValue(e.target.value)}
              placeholder={
                parsed.missingFieldKey === 'hydration_amount'
                  ? 'e.g. 2 glasses or 0.5 L'
                  : parsed.missingFieldKey === 'sleep_hours'
                    ? 'e.g. 7.5'
                    : 'Enter value...'
              }
              className="svastha-input flex-1 rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={applyFollowUp}
              className="rounded-xl bg-[#648798] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Confirmation & Correction Card */}
      {parsed && parsed.recognized && !parsed.missingFieldPrompt && (
        <div className="rounded-2xl border border-[#5E8E8D]/40 bg-white/95 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#172D33]">
              Confirm Entry Before Saving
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
              <label className="text-[#34464A]">Adjust number if needed:</label>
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
            Confirm & Save Quick Log
          </button>
        </div>
      )}

      {parsed && !parsed.recognized && (
        <div className="rounded-2xl border border-[#A85B56]/30 bg-white/85 px-3.5 py-2.5 text-xs text-[#87423D]">
          Could not match a lifestyle category. Mention water/hydration, sleep, walking/exercise,
          meals/protein, screen time, or stress/meditation.
        </div>
      )}

      {savedNotice && (
        <div className="rounded-2xl border border-[#5E8E8D]/40 bg-[#5E8E8D]/12 px-3.5 py-2 text-xs font-medium text-[#2F5F5E]">
          Saved: {savedNotice}
        </div>
      )}
    </div>
  );
}
