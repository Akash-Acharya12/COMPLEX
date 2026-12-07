'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Activity,
  Brain,
  Wind,
  Dumbbell,
  Bone,
  Utensils,
  Sparkles,
  SlidersHorizontal,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import { BODY_SYSTEMS, BODY_SYSTEM_ORDER } from '@/lib/bodySystems';
import { getInsightsForSystem } from '@/lib/insightsEngine';
import { getEntriesForDate, summarizeDailyEntries } from '@/lib/healthMath';
import { BodySystemId } from '@/types/svastha';

const HumanTwinCanvas = dynamic(
  () => import('./HumanTwinCanvas').then((mod) => mod.HumanTwinCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[560px] w-full items-center justify-center rounded-3xl border border-[#172D33]/10 bg-[#E6DFD3]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#172D33] border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-[#34464A]">
            Initializing Interactive 3D Digital Twin...
          </p>
        </div>
      </div>
    ),
  }
);

const SYSTEM_ICONS: Record<BodySystemId, React.ReactNode> = {
  neural: <Brain className="h-4 w-4" />,
  cardiovascular: <Activity className="h-4 w-4" />,
  respiratory: <Wind className="h-4 w-4" />,
  muscular: <Dumbbell className="h-4 w-4" />,
  skeletal: <Bone className="h-4 w-4" />,
  digestive: <Utensils className="h-4 w-4" />,
};

export function DigitalTwinStudio() {
  const {
    todayIso,
    state,
    insights,
    selectedSystem,
    setSelectedSystem,
    setProfileModalOpen,
  } = useSvastha();

  const todaySummary = summarizeDailyEntries(
    todayIso ? getEntriesForDate(state.entries, todayIso) : []
  );

  const meta = BODY_SYSTEMS[selectedSystem];
  const systemInsights = getInsightsForSystem(insights, selectedSystem);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#172D33]/8 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#172D33]">
            Interactive Human Digital Twin
          </span>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#172D33] sm:text-4xl">
            {state.profile
              ? `${state.profile.name}'s Internal Systems`
              : 'Explore Your Internal Systems'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#34464A]">
            Rotate, zoom, and click any of the six physiological systems to see how your
            recorded everyday habits connect with your body.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setProfileModalOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-full border border-[#172D33]/20 bg-white/80 px-4 py-2 text-xs font-semibold text-[#172D33] hover:bg-white transition shadow-sm"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Customize Avatar & Measurements
        </button>
      </div>

      {/* System Selector Strip */}
      <div className="flex flex-wrap gap-2">
        {BODY_SYSTEM_ORDER.map((id) => {
          const item = BODY_SYSTEMS[id];
          const active = selectedSystem === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedSystem(id)}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[#172D33] text-[#EAE5DC] shadow-sm'
                  : 'bg-[#FAF8F4] text-[#34464A] border border-[#172D33]/12 hover:border-[#172D33]/30'
              }`}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full"
                style={{
                  backgroundColor: active ? item.color : item.badgeBg,
                  color: active ? '#FAF8F4' : item.color,
                }}
              >
                {SYSTEM_ICONS[id]}
              </span>
              {item.shortName}
            </button>
          );
        })}
      </div>

      {/* Main Split: 3D Twin + System Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <HumanTwinCanvas
            profile={state.profile}
            selectedSystem={selectedSystem}
            onSelectSystem={setSelectedSystem}
            userHeartRateBpm={todaySummary.heartRateBpm}
          />
          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-[#172D33]/10 bg-[#F6F2EB] px-4 py-2.5 text-xs text-[#34464A]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#648798]" />
            <span>
              <strong>Visualization clarity:</strong> Avatar height, frame balance, and
              surface tone reflect your profile settings for approximate educational
              visualization only—never an exact anatomical reconstruction or medical scan.
            </span>
          </div>
        </div>

        {/* Physiological Inspector Panel */}
        <div className="lg:col-span-5">
          <div className="svastha-card rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-sm"
                  style={{ backgroundColor: meta.color }}
                >
                  {SYSTEM_ICONS[selectedSystem]}
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#34464A]">
                    Selected System
                  </span>
                  <h2 className="text-xl font-semibold text-[#172D33]">
                    {meta.name}
                  </h2>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#EAE5DC]/65 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#172D33]">
                How This System Supports You
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#34464A]">
                {meta.functionExplanation}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#172D33]">
                Connected Lifestyle Factors
              </h3>
              <ul className="mt-2 space-y-1.5">
                {meta.lifestyleFactors.map((factor) => (
                  <li
                    key={factor}
                    className="flex items-start gap-2 text-sm text-[#34464A]"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* User's Actual Related Insights */}
            <div className="border-t border-[#172D33]/10 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#172D33]">
                  <Sparkles className="h-3.5 w-3.5 text-[#C9AD89]" />
                  Your Recorded Connections
                </h3>
                <Link
                  href="/log"
                  className="text-xs font-semibold text-[#648798] hover:text-[#172D33] inline-flex items-center gap-1"
                >
                  Log habits <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {systemInsights.length > 0 ? (
                <div className="mt-3 space-y-3">
                  {systemInsights.map((insight) => (
                    <div
                      key={insight.id}
                      className="rounded-2xl border border-[#172D33]/10 bg-white/80 p-3.5 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#172D33]">
                          {insight.title}
                        </span>
                        <span className="rounded-full bg-[#EAE5DC] px-2 py-0.5 text-[10px] font-medium text-[#34464A]">
                          {insight.evidenceType === 'recorded_fact'
                            ? 'Recorded Fact'
                            : 'Rule Estimate'}
                        </span>
                      </div>
                      <p className="text-[#34464A]">{insight.whatReported}</p>
                      <p className="text-[#172D33]/85">
                        <strong>Possible effect:</strong> {insight.possibleEffect}
                      </p>
                      <p className="text-[#2F5F5E] font-medium">
                        Suggestion: {insight.suggestion}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 rounded-2xl border border-dashed border-[#172D33]/20 bg-[#F6F2EB]/70 p-4 text-xs text-[#34464A]">
                  No lifestyle entries currently point to a specific alert for this system.
                  Log sleep, hydration, meals, screen time, or activity to see personalized
                  connections here.
                </div>
              )}
            </div>

            {/* Practical Suggestions */}
            <div className="border-t border-[#172D33]/10 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#172D33]">
                General Wellness Suggestions
              </h3>
              <ul className="mt-2 space-y-1.5">
                {meta.practicalSuggestions.map((tip) => (
                  <li
                    key={tip}
                    className="rounded-xl bg-[#EAE5DC]/50 px-3 py-2 text-xs text-[#34464A]"
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
