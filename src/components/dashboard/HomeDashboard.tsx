'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Plus,
  UserCheck,
  Moon,
  Droplets,
  Activity,
  Monitor,
  Sparkles,
  CalendarDays,
  ArrowRight,
  FlaskConical,
  UserPlus,
  AlertCircle,
} from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import { BODY_SYSTEMS } from '@/lib/bodySystems';
import { ORGAN_CATALOG } from '@/lib/anatomyCatalog';
import {
  formatMinutesAsHours,
  getEntriesForDate,
  summarizeDailyEntries,
  WELLNESS_GOAL_LABELS,
} from '@/lib/healthMath';
import { BmiCard } from '@/components/profile/BmiCard';
import { OrganId } from '@/types/svastha';

const DEFAULT_HOME_VISIBILITY = {
  muscular: true,
  skeletal: true,
  neural: true,
  cardiovascular: true,
  respiratory: true,
  digestive: true,
  urinary: true,
};

const HumanTwinCanvas = dynamic(
  () =>
    import('@/components/twin/HumanTwinCanvas').then((mod) => mod.HumanTwinCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[430px] w-full items-center justify-center rounded-3xl border border-[#172D33]/10 bg-[#E6DFD3]">
        <p className="text-xs font-medium text-[#34464A]">
          Loading 3D Digital Twin...
        </p>
      </div>
    ),
  }
);

export function HomeDashboard() {
  const {
    hydrated,
    todayIso,
    state,
    insights,
    selectedSystem,
    selectedOrgan,
    setSelectedOrgan,
    setSelectedSystem,
    anatomicalModel,
    setProfileModalOpen,
    setQuickModalOpen,
    enableDemoMode,
  } = useSvastha();

  const handlePreviewOrganSelect = (organId: OrganId) => {
    setSelectedOrgan(organId);
    setSelectedSystem(ORGAN_CATALOG[organId].relatedSystem);
  };

  const todayEntries = todayIso ? getEntriesForDate(state.entries, todayIso) : [];
  const today = summarizeDailyEntries(todayEntries);

  const distinctDaysLogged = new Set(
    state.entries.filter((e) => e.mode !== 'weekly').map((e) => e.date)
  ).size;
  const weeklySummariesCount = state.entries.filter(
    (e) => e.mode === 'weekly'
  ).length;
  const latestInsight = insights[0];

  if (!hydrated) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-44 animate-pulse rounded-3xl bg-[#E2DBD0]"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Onboarding / Empty Welcome Banner for brand-new users */}
      {!state.profile && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="svastha-card-dark rounded-3xl p-6 sm:p-8 text-[#EAE5DC]"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAE5DC]/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#C9AD89]">
                Welcome to SVASTHA
              </span>
              <h1 className="font-serif text-3xl font-semibold sm:text-4xl">
                Your everyday habits shape your internal systems.
              </h1>
              <p className="text-sm leading-relaxed text-[#EAE5DC]/85">
                Create your personal profile in under a minute to personalize your 3D
                Human Digital Twin and compute your BMI screening indicator—or explore
                instantly with clearly labeled sample data.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#C9AD89] px-5 py-3 text-xs font-bold text-[#172D33] hover:bg-[#d6bd9c] transition"
              >
                <UserPlus className="h-4 w-4" />
                Start Personal Onboarding
              </button>
              <button
                type="button"
                onClick={enableDemoMode}
                className="inline-flex items-center gap-2 rounded-full border border-[#EAE5DC]/30 bg-white/10 px-5 py-3 text-xs font-semibold text-[#EAE5DC] hover:bg-white/18 transition"
              >
                <FlaskConical className="h-4 w-4 text-[#C9AD89]" />
                Try Sample Demo Data
              </button>
            </div>
          </div>
        </motion.section>
      )}

      {/* Personalized Welcome + Hero Split with Interactive 3D Twin */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
          <div className="svastha-card rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#172D33]/8 px-3 py-1 text-xs font-semibold text-[#172D33]">
                Today · {todayIso}
              </span>
              {state.profile && (
                <span className="rounded-full bg-[#648798]/14 px-3 py-1 text-xs font-semibold text-[#3A5B6B]">
                  Goal: {WELLNESS_GOAL_LABELS[state.profile.wellnessGoal]}
                </span>
              )}
            </div>

            <div>
              <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#172D33] sm:text-4xl">
                {state.profile
                  ? `Good day, ${state.profile.name}.`
                  : 'Your Life. Your Body. Your Digital Twin.'}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#34464A]">
                {today.hasAnyData
                  ? 'Here is your wellness snapshot based strictly on what you recorded today. Unlogged items stay open without guesswork.'
                  : 'Nothing logged for today yet. Record a single quick habit or open your Digital Twin to explore how lifestyle connects to internal systems.'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => setQuickModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#172D33] px-5 py-2.5 text-xs font-semibold text-[#EAE5DC] hover:bg-[#224149] transition shadow-sm"
              >
                <Plus className="h-4 w-4" />
                Quick Add
              </button>
              <Link
                href="/body"
                className="inline-flex items-center gap-2 rounded-full border border-[#172D33]/25 bg-white px-5 py-2.5 text-xs font-semibold text-[#172D33] hover:bg-[#EAE5DC]/45 transition"
              >
                <UserCheck className="h-4 w-4 text-[#648798]" />
                View My Digital Twin
              </Link>
              <Link
                href="/log"
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold text-[#34464A] hover:text-[#172D33]"
              >
                Full Logger <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Today's Wellness Metrics Grid (honest missing indicators) */}
          <div className="grid grid-cols-2 gap-4">
            {/* Sleep Summary */}
            <div className="svastha-card rounded-3xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34464A]">
                  <Moon className="h-3.5 w-3.5 text-[#648798]" />
                  Sleep
                </span>
                {today.sleepHours === undefined && (
                  <span className="rounded-full bg-[#34464A]/10 px-2 py-0.5 text-[10px] font-medium text-[#34464A]">
                    Not logged
                  </span>
                )}
              </div>
              <p className="font-mono text-2xl font-bold text-[#172D33]">
                {today.sleepHours !== undefined ? `${today.sleepHours}h` : '—'}
              </p>
              <p className="text-[11px] text-[#34464A]">
                {today.sleepQuality !== undefined
                  ? `Quality rated ${today.sleepQuality}/5`
                  : 'Log sleep duration or quality anytime.'}
              </p>
            </div>

            {/* Hydration Summary */}
            <div className="svastha-card rounded-3xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34464A]">
                  <Droplets className="h-3.5 w-3.5 text-[#5E8E8D]" />
                  Hydration
                </span>
                {today.waterLiters === undefined && (
                  <span className="rounded-full bg-[#34464A]/10 px-2 py-0.5 text-[10px] font-medium text-[#34464A]">
                    Not logged
                  </span>
                )}
              </div>
              <p className="font-mono text-2xl font-bold text-[#172D33]">
                {today.waterLiters !== undefined ? `${today.waterLiters} L` : '—'}
              </p>
              <p className="text-[11px] text-[#34464A]">
                {today.waterGlasses !== undefined
                  ? `${today.waterGlasses} glasses recorded`
                  : 'Add glasses or litres via Quick Add.'}
              </p>
            </div>

            {/* Physical Activity Summary */}
            <div className="svastha-card rounded-3xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34464A]">
                  <Activity className="h-3.5 w-3.5 text-[#B86D52]" />
                  Activity
                </span>
                {today.exerciseMinutes === undefined && today.steps === undefined && (
                  <span className="rounded-full bg-[#34464A]/10 px-2 py-0.5 text-[10px] font-medium text-[#34464A]">
                    Not logged
                  </span>
                )}
              </div>
              <p className="font-mono text-2xl font-bold text-[#172D33]">
                {today.exerciseMinutes !== undefined
                  ? `${today.exerciseMinutes}m`
                  : today.steps !== undefined
                    ? today.steps.toLocaleString()
                    : '—'}
              </p>
              <p className="text-[11px] text-[#34464A]">
                {today.steps !== undefined
                  ? `${today.steps.toLocaleString()} steps today`
                  : 'Skip or enter exercise & steps.'}
              </p>
            </div>

            {/* Screen Time Summary */}
            <div className="svastha-card rounded-3xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34464A]">
                  <Monitor className="h-3.5 w-3.5 text-[#C9AD89]" />
                  Screen Time
                </span>
                {today.screenMinutes === undefined && (
                  <span className="rounded-full bg-[#34464A]/10 px-2 py-0.5 text-[10px] font-medium text-[#34464A]">
                    Manual
                  </span>
                )}
              </div>
              <p className="font-mono text-2xl font-bold text-[#172D33]">
                {today.screenMinutes !== undefined
                  ? formatMinutesAsHours(today.screenMinutes)
                  : '—'}
              </p>
              <p className="text-[11px] text-[#34464A]">
                {today.sittingMinutes !== undefined
                  ? `Sitting: ${formatMinutesAsHours(today.sittingMinutes)}`
                  : 'Manually entered screen & sit time.'}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive 3D Digital Twin Preview */}
        <div className="lg:col-span-6 flex flex-col">
          <HumanTwinCanvas
            profile={state.profile}
            anatomicalModel={anatomicalModel}
            systemVisibility={DEFAULT_HOME_VISIBILITY}
            splitAnatomy
            skinOpacity={0.18}
            selectedOrgan={selectedOrgan}
            selectedSystem={selectedSystem}
            onSelectOrgan={handlePreviewOrganSelect}
            animationMode="idle"
            isolateSelected={false}
            showLabels
            resetCounter={0}
            userHeartRateBpm={today.heartRateBpm}
            compact
          />
          <div className="mt-2.5 flex items-center justify-between px-1 text-xs text-[#34464A]">
            <span>
              Inspecting:{' '}
              <strong className="text-[#172D33]">
                {selectedOrgan
                  ? ORGAN_CATALOG[selectedOrgan].name
                  : BODY_SYSTEMS[selectedSystem].name}
              </strong>
            </span>
            <Link
              href="/body"
              className="font-semibold text-[#172D33] underline decoration-[#C9AD89] underline-offset-4 hover:text-[#648798]"
            >
              Open Full Anatomy Explorer →
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom Dashboard Row: BMI Card + Latest AI Insight + Weekly Progress Overview */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <BmiCard
          profile={state.profile}
          onEditProfile={() => setProfileModalOpen(true)}
        />

        {/* Latest Lifestyle Insight */}
        <div className="svastha-card rounded-3xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#34464A]">
                <Sparkles className="h-3.5 w-3.5 text-[#C9AD89]" />
                Latest Body Insight
              </span>
              {latestInsight && (
                <span
                  className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: BODY_SYSTEMS[latestInsight.bodySystem].badgeBg,
                    color: BODY_SYSTEMS[latestInsight.bodySystem].badgeText,
                  }}
                >
                  {BODY_SYSTEMS[latestInsight.bodySystem].shortName}
                </span>
              )}
            </div>

            {latestInsight ? (
              <div className="mt-3 space-y-2">
                <h3 className="text-base font-semibold text-[#172D33]">
                  {latestInsight.title}
                </h3>
                <p className="text-xs text-[#34464A]">
                  {latestInsight.whatReported}
                </p>
                <p className="rounded-2xl bg-[#EAE5DC]/60 p-3 text-xs leading-relaxed text-[#172D33]">
                  <strong>Why it matters:</strong> {latestInsight.whyItMatters}
                </p>
                <p className="text-xs font-medium text-[#2F5F5E]">
                  Suggestion: {latestInsight.suggestion}
                </p>
              </div>
            ) : (
              <div className="mt-3 flex items-start gap-2 rounded-2xl border border-dashed border-[#172D33]/20 bg-[#F4F0E9] p-4 text-xs text-[#34464A]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#648798]" />
                <span>
                  No lifestyle logs recorded yet. Log any single habit—even just water
                  or sleep—to unlock tailored physiological insights.
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 pt-2 border-t border-[#172D33]/8 flex justify-between items-center">
            <Link
              href="/insights"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#172D33] hover:text-[#648798]"
            >
              View All Insights &amp; Trends <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Weekly Progress Overview */}
        <div className="svastha-card rounded-3xl p-5 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#34464A]">
              <CalendarDays className="h-3.5 w-3.5 text-[#648798]" />
              Weekly Progress Overview
            </span>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/80 p-3 border border-[#172D33]/8">
                <span className="text-[11px] text-[#34464A]">Days Logged</span>
                <p className="mt-0.5 font-mono text-2xl font-bold text-[#172D33]">
                  {distinctDaysLogged}
                </p>
              </div>
              <div className="rounded-2xl bg-white/80 p-3 border border-[#172D33]/8">
                <span className="text-[11px] text-[#34464A]">Weekly Summaries</span>
                <p className="mt-0.5 font-mono text-2xl font-bold text-[#172D33]">
                  {weeklySummariesCount}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#34464A]">
              {state.entries.length > 0
                ? 'SVASTHA keeps daily records and weekly summaries clearly separated so incomplete days never get filled with fake averages.'
                : 'No historical records yet. Consistency starts small—log a weekly summary whenever daily tracking feels busy.'}
            </p>
          </div>

          <div className="mt-4 pt-2 border-t border-[#172D33]/8 flex items-center justify-between gap-2">
            <Link
              href="/log"
              className="text-xs font-semibold text-[#648798] hover:text-[#172D33]"
            >
              Add Daily / Weekly Log
            </Link>
            <Link
              href="/insights"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#172D33] hover:text-[#648798]"
            >
              Progress Charts <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
