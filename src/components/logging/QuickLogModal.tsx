'use client';

import React, { useState } from 'react';
import { X, Droplets, Moon, Footprints, Monitor, Brain } from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import { VoiceAssistant } from './VoiceAssistant';

export function QuickLogModal() {
  const { todayIso, quickModalOpen, setQuickModalOpen, addEntry } = useSvastha();
  const [customDate, setCustomDate] = useState('');
  const date = customDate || todayIso;
  const [glasses, setGlasses] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [exerciseMinutes, setExerciseMinutes] = useState('');
  const [steps, setSteps] = useState('');
  const [screenMinutes, setScreenMinutes] = useState('');
  const [stressLevel, setStressLevel] = useState<number | null>(null);
  const [savedMsg, setSavedMsg] = useState('');

  if (!quickModalOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const g = glasses.trim() ? parseFloat(glasses) : undefined;
    const sh = sleepHours.trim() ? parseFloat(sleepHours) : undefined;
    const ex = exerciseMinutes.trim() ? parseFloat(exerciseMinutes) : undefined;
    const st = steps.trim() ? parseInt(steps, 10) : undefined;
    const sc = screenMinutes.trim() ? parseInt(screenMinutes, 10) : undefined;

    if (
      g === undefined &&
      sh === undefined &&
      ex === undefined &&
      st === undefined &&
      sc === undefined &&
      stressLevel === null
    ) {
      setSavedMsg('Enter at least one metric or use the Voice/Command bar above.');
      return;
    }

    addEntry({
      mode: 'quick',
      date,
      hydration:
        g !== undefined
          ? { glasses: Math.round(g), liters: Math.round(g * 0.25 * 100) / 100 }
          : undefined,
      sleep: sh !== undefined ? { durationHours: sh } : undefined,
      activity:
        ex !== undefined || st !== undefined
          ? { exerciseMinutes: ex, steps: st }
          : undefined,
      screenTime: sc !== undefined ? { totalMinutes: sc } : undefined,
      mental:
        stressLevel !== null
          ? { stressLevel: stressLevel as 1 | 2 | 3 | 4 | 5 }
          : undefined,
    });

    setGlasses('');
    setSleepHours('');
    setExerciseMinutes('');
    setSteps('');
    setScreenMinutes('');
    setStressLevel(null);
    setSavedMsg('Quick log saved! Unfilled fields were left unrecorded.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172D33]/55 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-log-title"
    >
      <div className="svastha-card relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#648798]">
              Partial Entry · Zero Pressure
            </span>
            <h2
              id="quick-log-title"
              className="mt-0.5 font-serif text-2xl font-semibold text-[#172D33]"
            >
              Quick Add Lifestyle Snapshot
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setQuickModalOpen(false)}
            className="rounded-full p-2 text-[#34464A] hover:bg-[#172D33]/10 transition"
            aria-label="Close Quick Add"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <VoiceAssistant onSaved={(msg) => setSavedMsg(msg)} />

        <form onSubmit={handleSave} className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <label className="text-xs font-semibold text-[#172D33]">Record Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setCustomDate(e.target.value)}
              className="svastha-input rounded-xl px-3 py-1.5 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/80 p-3 border border-[#172D33]/10">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#172D33]">
                <Droplets className="h-3.5 w-3.5 text-[#648798]" />
                Water (glasses · 250mL)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={glasses}
                onChange={(e) => setGlasses(e.target.value)}
                placeholder="Skip if unknown"
                className="svastha-input mt-1.5 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>

            <div className="rounded-2xl bg-white/80 p-3 border border-[#172D33]/10">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#172D33]">
                <Moon className="h-3.5 w-3.5 text-[#648798]" />
                Sleep (hours)
              </label>
              <input
                type="number"
                min={0}
                max={24}
                step={0.1}
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                placeholder="Skip if unknown"
                className="svastha-input mt-1.5 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>

            <div className="rounded-2xl bg-white/80 p-3 border border-[#172D33]/10">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#172D33]">
                <Footprints className="h-3.5 w-3.5 text-[#5E8E8D]" />
                Exercise (min) / Steps
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  value={exerciseMinutes}
                  onChange={(e) => setExerciseMinutes(e.target.value)}
                  placeholder="Min"
                  className="svastha-input w-full rounded-xl px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  value={steps}
                  onChange={(e) => setSteps(e.target.value)}
                  placeholder="Steps"
                  className="svastha-input w-full rounded-xl px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white/80 p-3 border border-[#172D33]/10">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#172D33]">
                <Monitor className="h-3.5 w-3.5 text-[#C9AD89]" />
                Manual Screen Time (min)
              </label>
              <input
                type="number"
                min={0}
                value={screenMinutes}
                onChange={(e) => setScreenMinutes(e.target.value)}
                placeholder="e.g. 240"
                className="svastha-input mt-1.5 w-full rounded-xl px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-white/80 p-3 border border-[#172D33]/10">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#172D33]">
              <Brain className="h-3.5 w-3.5 text-[#A85B56]" />
              Stress Level (1 calm – 5 high, optional)
            </label>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() =>
                    setStressLevel((prev) => (prev === lvl ? null : lvl))
                  }
                  className={`flex-1 rounded-xl py-1.5 text-xs font-semibold border transition ${
                    stressLevel === lvl
                      ? 'bg-[#172D33] text-[#EAE5DC] border-[#172D33]'
                      : 'bg-white text-[#34464A] border-[#172D33]/15'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {savedMsg && (
            <p className="rounded-xl bg-[#5E8E8D]/15 px-3 py-2 text-xs font-medium text-[#2F5F5E]">
              {savedMsg}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setQuickModalOpen(false)}
              className="rounded-full border border-[#172D33]/20 px-4 py-2 text-xs font-semibold text-[#34464A]"
            >
              Close
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#172D33] px-5 py-2 text-xs font-semibold text-[#EAE5DC] hover:bg-[#224149] transition"
            >
              Save Partial Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
