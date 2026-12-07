'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Dumbbell,
  Monitor,
  TrendingUp,
  ArrowRight,
  ShieldAlert,
  Smartphone,
  Info,
} from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import { BODY_SYSTEMS } from '@/lib/bodySystems';
import {
  formatMinutesAsHours,
  getEntriesForDate,
  summarizeDailyEntries,
} from '@/lib/healthMath';
import { ProgressCharts } from './ProgressCharts';

export function InsightsWorkspace() {
  const {
    todayIso,
    state,
    insights,
    suggestions,
    aiEnhanced,
    aiLoading,
    refreshAiInsights,
    setSelectedSystem,
  } = useSvastha();

  const todaySummary = summarizeDailyEntries(
    todayIso ? getEntriesForDate(state.entries, todayIso) : []
  );
  const latestScreenEntry = state.entries.find((e) => e.screenTime !== undefined);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#172D33]/8 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#172D33]">
            Evidence-Based Rules + AI Explanations
          </span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#172D33] sm:text-4xl">
            Body Insights, Activity &amp; Progress
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#34464A]">
            Discover how your recorded habits interact with internal physiological systems—with
            clear separation between recorded facts, estimates, and general guidance.
          </p>
        </div>

        {insights.length > 0 && (
          <button
            type="button"
            onClick={() => void refreshAiInsights()}
            disabled={aiLoading}
            className="inline-flex items-center gap-2 self-start rounded-full bg-[#172D33] px-4 py-2.5 text-xs font-semibold text-[#EAE5DC] hover:bg-[#224149] transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#C9AD89]" />
            {aiLoading
              ? 'Refining Explanations...'
              : aiEnhanced
                ? 'AI Language Enhanced'
                : 'Refine Explanations with AI'}
          </button>
        )}
      </div>

      {/* SECTION 1: AI BODY INSIGHTS ENGINE */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-semibold text-[#172D33]">
            Lifestyle-to-Physiology Insights
          </h2>
          <span className="text-xs text-[#34464A]">
            {aiEnhanced
              ? 'Hybrid: Deterministic rules + configured AI phrasing'
              : 'Deterministic rule engine active (zero invented facts)'}
          </span>
        </div>

        {insights.length === 0 ? (
          <div className="svastha-card rounded-3xl p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-[#172D33]">
              No insights generated yet—your record ledger is empty.
            </p>
            <p className="mx-auto max-w-md text-xs text-[#34464A]">
              Log sleep, hydration, movement, screen time, or meals to reveal connections
              between your daily habits and body systems.
            </p>
            <Link
              href="/log"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#172D33] px-5 py-2.5 text-xs font-semibold text-[#EAE5DC]"
            >
              Log First Activity <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {insights.map((insight) => {
              const sys = BODY_SYSTEMS[insight.bodySystem];
              return (
                <article
                  key={insight.id}
                  className="svastha-card rounded-3xl p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href="/body"
                        onClick={() => setSelectedSystem(insight.bodySystem)}
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition hover:opacity-85"
                        style={{
                          backgroundColor: sys.badgeBg,
                          color: sys.badgeText,
                        }}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: sys.color }}
                        />
                        {sys.name}
                      </Link>

                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full bg-[#EAE5DC] px-2.5 py-0.5 text-[10px] font-semibold text-[#34464A]">
                          {insight.evidenceType === 'recorded_fact'
                            ? 'Recorded Fact'
                            : insight.evidenceType === 'rule_estimate'
                              ? 'Rule Estimate'
                              : 'Educational'}
                        </span>
                        <span className="rounded-full border border-[#172D33]/12 px-2.5 py-0.5 text-[10px] text-[#34464A]">
                          {insight.periodLabel}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-base font-semibold text-[#172D33]">
                      {insight.title}
                    </h3>

                    <div className="space-y-2 text-xs leading-relaxed">
                      <div className="rounded-xl bg-white/80 p-2.5 border border-[#172D33]/8">
                        <span className="font-semibold text-[#172D33]">
                          1. What you reported:{' '}
                        </span>
                        <span className="text-[#34464A]">{insight.whatReported}</span>
                      </div>
                      <p className="text-[#34464A]">
                        <strong className="text-[#172D33]">2. Why it matters: </strong>
                        {insight.whyItMatters}
                      </p>
                      <p className="text-[#34464A]">
                        <strong className="text-[#172D33]">3. Possible effect: </strong>
                        {insight.possibleEffect}
                      </p>
                      <div className="rounded-xl bg-[#172D33]/6 p-2.5 text-[#172D33]">
                        <strong>4. Practical step: </strong>
                        {insight.suggestion}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <Link
                      href="/body"
                      onClick={() => setSelectedSystem(insight.bodySystem)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#648798] hover:text-[#172D33]"
                    >
                      Inspect {sys.shortName} on 3D Twin{' '}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: SCREEN-TIME & SEDENTARY ANALYTICS */}
      <section className="svastha-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C9AD89]/25 text-[#7D6442]">
              <Monitor className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#172D33]">
                Screen-Time &amp; Sedentary Summary
              </h2>
              <p className="text-xs text-[#34464A]">
                All web screen-time metrics are manually entered by you. Automatic Android
                usage-stats syncing is planned for a future native mobile app.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#172D33]/15 bg-white px-3 py-1 text-[11px] font-medium text-[#34464A]">
            <Smartphone className="h-3.5 w-3.5 text-[#648798]" />
            Manual Web Entry
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/80 p-4 border border-[#172D33]/10">
            <span className="text-[11px] font-semibold uppercase text-[#34464A]">
              Today&apos;s Screen Time
            </span>
            <p className="mt-1 font-mono text-2xl font-bold text-[#172D33]">
              {todaySummary.screenMinutes !== undefined
                ? formatMinutesAsHours(todaySummary.screenMinutes)
                : 'Not logged'}
            </p>
            <p className="mt-1 text-[11px] text-[#34464A]">
              {latestScreenEntry?.screenTime?.mobileMinutes !== undefined ||
              latestScreenEntry?.screenTime?.laptopMinutes !== undefined
                ? `Latest split: Mobile ${formatMinutesAsHours(
                    latestScreenEntry.screenTime.mobileMinutes
                  )} · Laptop ${formatMinutesAsHours(
                    latestScreenEntry.screenTime.laptopMinutes
                  )}`
                : 'Log mobile or laptop minutes in Log Activities.'}
            </p>
          </div>

          <div className="rounded-2xl bg-white/80 p-4 border border-[#172D33]/10">
            <span className="text-[11px] font-semibold uppercase text-[#34464A]">
              Daily Sitting Duration
            </span>
            <p className="mt-1 font-mono text-2xl font-bold text-[#172D33]">
              {todaySummary.sittingMinutes !== undefined
                ? formatMinutesAsHours(todaySummary.sittingMinutes)
                : 'Not logged'}
            </p>
            <p className="mt-1 text-[11px] text-[#34464A]">
              Prolonged sitting slows lower-body blood return and stiffens hip flexors.
            </p>
          </div>

          <div className="rounded-2xl bg-white/80 p-4 border border-[#172D33]/10">
            <span className="text-[11px] font-semibold uppercase text-[#34464A]">
              Most-Used Apps (Supplied)
            </span>
            {latestScreenEntry?.screenTime?.topApps &&
            latestScreenEntry.screenTime.topApps.length > 0 ? (
              <ul className="mt-1.5 space-y-1 text-xs text-[#172D33]">
                {latestScreenEntry.screenTime.topApps.slice(0, 3).map((app) => (
                  <li key={app.name} className="flex justify-between">
                    <span>{app.name}</span>
                    <span className="font-mono font-semibold">
                      {formatMinutesAsHours(app.minutes)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1.5 text-xs text-[#34464A]">
                No app breakdown entered yet.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 3: PERSONALIZED EXERCISE & WELLNESS SUGGESTIONS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#172D33]">
              Personalized Wellness &amp; Movement Ideas
            </h2>
            <p className="text-xs text-[#34464A]">
              Gentle, practical activities adapted to your logs and reported comfort notes.
            </p>
          </div>
          {state.profile?.limitations && (
            <span className="rounded-full bg-[#C9AD89]/25 px-3 py-1 text-xs font-medium text-[#6F5839]">
              Adapted for: {state.profile.limitations}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {suggestions.map((ex) => {
            const sys = BODY_SYSTEMS[ex.bodySystem];
            return (
              <div
                key={ex.id}
                className="svastha-card rounded-3xl p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: sys.badgeBg, color: sys.badgeText }}
                    >
                      <Dumbbell className="h-3 w-3" />
                      {sys.shortName}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#34464A]">
                      <span className="rounded-full bg-[#EAE5DC] px-2.5 py-0.5 font-medium">
                        {ex.duration}
                      </span>
                      <span className="rounded-full border border-[#172D33]/15 px-2.5 py-0.5 font-medium">
                        {ex.difficulty}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-semibold text-[#172D33]">{ex.name}</h3>
                  <p className="text-xs text-[#34464A]">{ex.purpose}</p>

                  <ol className="space-y-1 pl-4 text-xs text-[#172D33] list-decimal">
                    {ex.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>

                {ex.cautionNote && (
                  <div className="flex items-start gap-1.5 rounded-xl bg-[#A85B56]/10 px-3 py-2 text-[11px] text-[#87423D]">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{ex.cautionNote}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-start gap-2 rounded-2xl border border-[#172D33]/10 bg-[#F4F0E9] px-4 py-3 text-xs text-[#34464A]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#648798]" />
          <span>
            These suggestions are general wellness activities—not medical treatment or
            rehabilitation prescriptions. Seek qualified clinical evaluation for pain,
            dizziness, chest discomfort, or persistent symptoms.
          </span>
        </div>
      </section>

      {/* SECTION 4: BODY EVOLUTION & WEEKLY PROGRESS */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-[#172D33]" />
          <h2 className="font-serif text-2xl font-semibold text-[#172D33]">
            Body Evolution &amp; Weekly Progress
          </h2>
        </div>
        <ProgressCharts entries={state.entries} bmiHistory={state.bmiHistory} />
      </section>
    </div>
  );
}
