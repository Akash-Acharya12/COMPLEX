'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Activity,
  Brain,
  Wind,
  Dumbbell,
  Bone,
  Utensils,
  Droplets,
  Sparkles,
  SlidersHorizontal,
  ArrowRight,
  Info,
  Play,
  Pause,
  RotateCcw,
  Tag,
  Layers,
  Footprints,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import { BODY_SYSTEMS, BODY_SYSTEM_ORDER } from '@/lib/bodySystems';
import { ALL_ORGAN_IDS, ORGAN_CATALOG } from '@/lib/anatomyCatalog';
import { getInsightsForSystem } from '@/lib/insightsEngine';
import { getEntriesForDate, summarizeDailyEntries } from '@/lib/healthMath';
import {
  AnatomicalModelId,
  AnatomyAnimationMode,
  BodySystemId,
  OrganId,
  SystemVisibilityMap,
} from '@/types/svastha';

const HumanTwinCanvas = dynamic(
  () => import('./HumanTwinCanvas').then((mod) => mod.HumanTwinCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[580px] w-full items-center justify-center rounded-3xl border border-[#172D33]/12 bg-[#102227]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#C9AD89] border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-[#EAE5DC]">
            Initializing 3D Anatomy Explorer...
          </p>
        </div>
      </div>
    ),
  }
);

const SYSTEM_ICONS: Record<BodySystemId, React.ReactNode> = {
  muscular: <Dumbbell className="h-3.5 w-3.5" />,
  skeletal: <Bone className="h-3.5 w-3.5" />,
  neural: <Brain className="h-3.5 w-3.5" />,
  cardiovascular: <Activity className="h-3.5 w-3.5" />,
  respiratory: <Wind className="h-3.5 w-3.5" />,
  digestive: <Utensils className="h-3.5 w-3.5" />,
  urinary: <Droplets className="h-3.5 w-3.5" />,
};

const DEFAULT_VISIBILITY: SystemVisibilityMap = {
  muscular: true,
  skeletal: true,
  neural: true,
  cardiovascular: true,
  respiratory: true,
  digestive: true,
  urinary: true,
};

export function DigitalTwinStudio() {
  const {
    todayIso,
    state,
    insights,
    selectedSystem,
    setSelectedSystem,
    selectedOrgan,
    setSelectedOrgan,
    anatomicalModel,
    setAnatomicalModelOverride,
    setProfileModalOpen,
  } = useSvastha();

  const [systemVisibility, setSystemVisibility] =
    useState<SystemVisibilityMap>(DEFAULT_VISIBILITY);
  const [splitAnatomy, setSplitAnatomy] = useState(true);
  const [skinOpacity, setSkinOpacity] = useState(0.18);
  const [animationMode, setAnimationMode] = useState<AnatomyAnimationMode>('idle');
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [resetCounter, setResetCounter] = useState(0);
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);

  const todaySummary = summarizeDailyEntries(
    todayIso ? getEntriesForDate(state.entries, todayIso) : []
  );

  const handleSelectOrgan = (id: OrganId) => {
    setSelectedOrgan(id);
    const meta = ORGAN_CATALOG[id];
    if (meta) {
      setSelectedSystem(meta.relatedSystem);
      setSystemVisibility((prev) => ({
        ...prev,
        [meta.relatedSystem]: true,
      }));
    }
  };

  const handleSelectSystemPill = (id: BodySystemId) => {
    setSelectedSystem(id);
    setSystemVisibility((prev) => ({ ...prev, [id]: true }));
    const matchingOrgan = ALL_ORGAN_IDS.find(
      (oid) => ORGAN_CATALOG[oid].relatedSystem === id
    );
    if (matchingOrgan) {
      setSelectedOrgan(matchingOrgan);
    }
  };

  const toggleSystemLayer = (id: BodySystemId) => {
    setSystemVisibility((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleReset = () => {
    setResetCounter((c) => c + 1);
    setAnimationMode('idle');
    setSplitAnatomy(true);
    setSkinOpacity(0.18);
    setIsolateSelected(false);
    setSystemVisibility(DEFAULT_VISIBILITY);
  };

  const activeOrgan = selectedOrgan ? ORGAN_CATALOG[selectedOrgan] : null;
  const activeSysId = activeOrgan?.relatedSystem ?? selectedSystem;
  const activeSysMeta = BODY_SYSTEMS[activeSysId];
  const systemInsights = getInsightsForSystem(insights, activeSysId);

  return (
    <div className="space-y-4">
      {/* Page Title & Profile Personalization Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#172D33]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#172D33]">
            Anatomy Explorer · Interactive Human Digital Twin
          </span>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-[#172D33] sm:text-4xl">
            {state.profile
              ? `${state.profile.name}'s Anatomical Digital Twin`
              : 'Interactive Human Digital Twin'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setProfileModalOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-full border border-[#172D33]/20 bg-white/85 px-4 py-2 text-xs font-semibold text-[#172D33] hover:bg-white transition shadow-xs"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Profile &amp; Proportions
        </button>
      </div>

      {/* TOP BAR: Body System Navigation + Animation Controls + Labels + Reset */}
      <div className="svastha-card rounded-3xl p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* 7 Body System Quick Navigation */}
          <div className="flex flex-wrap gap-1.5">
            {BODY_SYSTEM_ORDER.map((id) => {
              const item = BODY_SYSTEMS[id];
              const active = activeSysId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectSystemPill(id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#172D33] text-[#EAE5DC] shadow-xs'
                      : 'bg-white/80 text-[#34464A] border border-[#172D33]/12 hover:border-[#172D33]/35'
                  }`}
                >
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded-full"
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

          {/* Animation, Labels, Split, Focus, Reset Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-full border border-[#172D33]/15 bg-white/85 p-0.5">
              {(
                [
                  { id: 'idle', label: 'Idle', icon: Play },
                  { id: 'breathing', label: 'Breathing', icon: Wind },
                  { id: 'walking', label: 'Walking', icon: Footprints },
                  { id: 'paused', label: 'Pause', icon: Pause },
                ] as const
              ).map((anim) => {
                const Icon = anim.icon;
                const active = animationMode === anim.id;
                return (
                  <button
                    key={anim.id}
                    type="button"
                    onClick={() => setAnimationMode(anim.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-[#172D33] text-[#EAE5DC]'
                        : 'text-[#34464A] hover:text-[#172D33]'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {anim.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setSplitAnatomy((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold border transition ${
                splitAnatomy
                  ? 'bg-[#648798] text-white border-[#648798]'
                  : 'bg-white text-[#172D33] border-[#172D33]/15'
              }`}
              title="Toggle Split-Anatomy (Muscular on right, Skeletal on left)"
            >
              <Layers className="h-3 w-3" />
              {splitAnatomy ? 'Split View' : 'Full View'}
            </button>

            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold border transition ${
                showLabels
                  ? 'bg-[#172D33] text-[#EAE5DC] border-[#172D33]'
                  : 'bg-white text-[#34464A] border-[#172D33]/15'
              }`}
            >
              <Tag className="h-3 w-3" />
              Labels
            </button>

            <button
              type="button"
              onClick={() => setIsolateSelected((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold border transition ${
                isolateSelected
                  ? 'bg-[#C9AD89] text-[#172D33] border-[#C9AD89]'
                  : 'bg-white text-[#34464A] border-[#172D33]/15'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              Focus
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-full border border-[#172D33]/20 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#172D33] hover:bg-[#EAE5DC]/45 transition"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Expandable Controls Toggle */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileControlsOpen((v) => !v)}
          className="svastha-card flex w-full items-center justify-between rounded-2xl px-4 py-3 text-xs font-semibold text-[#172D33]"
        >
          <span>Anatomy Layers, Model Switcher &amp; Organ List</span>
          {mobileControlsOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* 3-COLUMN ANATOMY EXPLORER: LEFT CONTROLS | CENTER 3D VIEWPORT | RIGHT ORGAN INSPECTOR */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[265px_minmax(0,1fr)_320px] items-start">
        {/* LEFT PANEL */}
        <aside
          className={`svastha-card rounded-3xl p-4 space-y-5 ${
            mobileControlsOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Anatomical Model Selection (Separate from Gender Identity) */}
          <div className="space-y-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#34464A]">
              Anatomical Model
            </h2>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'male', label: 'Male' },
                  { id: 'female', label: 'Female' },
                  { id: 'neutral', label: 'Neutral' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAnatomicalModelOverride(m.id as AnatomicalModelId)}
                  className={`rounded-xl py-1.5 text-xs font-semibold border transition ${
                    anatomicalModel === m.id
                      ? 'bg-[#172D33] text-[#EAE5DC] border-[#172D33]'
                      : 'bg-white text-[#34464A] border-[#172D33]/15 hover:border-[#172D33]/35'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <p className="text-[10px] leading-snug text-[#34464A]">
              Switch anytime independently of gender identity.
            </p>
          </div>

          {/* 7 System Layer Toggles */}
          <div className="space-y-2 border-t border-[#172D33]/10 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#34464A]">
                System Visibility (7)
              </h2>
              <button
                type="button"
                onClick={() => setSystemVisibility(DEFAULT_VISIBILITY)}
                className="text-[10px] font-semibold text-[#648798] hover:text-[#172D33]"
              >
                Show All
              </button>
            </div>
            <div className="space-y-1.5">
              {BODY_SYSTEM_ORDER.map((id) => {
                const sys = BODY_SYSTEMS[id];
                const enabled = systemVisibility[id];
                return (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center justify-between rounded-xl bg-white/80 px-3 py-1.5 border border-[#172D33]/8 hover:border-[#172D33]/25 transition"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-[#172D33]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: sys.color }}
                      />
                      {sys.shortName}
                    </span>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() => toggleSystemLayer(id)}
                      className="h-3.5 w-3.5 accent-[#172D33] cursor-pointer"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          {/* Outer Body Surface Transparency */}
          <div className="space-y-2 border-t border-[#172D33]/10 pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#34464A]">
                Outer Skin Opacity
              </span>
              <span className="font-mono text-xs font-bold text-[#172D33]">
                {Math.round(skinOpacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={0.75}
              step={0.05}
              value={skinOpacity}
              onChange={(e) => setSkinOpacity(parseFloat(e.target.value))}
              aria-label="Outer body surface transparency"
              className="w-full accent-[#172D33] cursor-pointer"
            />
          </div>

          {/* Selectable Organ & Structure Categories */}
          <div className="space-y-2 border-t border-[#172D33]/10 pt-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#34464A]">
              Internal Organs &amp; Structures
            </h2>
            <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
              {ALL_ORGAN_IDS.map((oid) => {
                const org = ORGAN_CATALOG[oid];
                const sys = BODY_SYSTEMS[org.relatedSystem];
                const active = selectedOrgan === oid;
                return (
                  <button
                    key={oid}
                    type="button"
                    onClick={() => handleSelectOrgan(oid)}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs transition ${
                      active
                        ? 'bg-[#172D33] text-[#EAE5DC] font-semibold'
                        : 'bg-white/65 text-[#34464A] hover:bg-white hover:text-[#172D33]'
                    }`}
                  >
                    <span className="truncate">{org.name}</span>
                    <span
                      className="h-2 w-2 rounded-full shrink-0 ml-2"
                      style={{ backgroundColor: sys.color }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* CENTER: LARGE 3D ANATOMICAL VIEWPORT */}
        <div className="space-y-3">
          <HumanTwinCanvas
            profile={state.profile}
            anatomicalModel={anatomicalModel}
            systemVisibility={systemVisibility}
            splitAnatomy={splitAnatomy}
            skinOpacity={skinOpacity}
            selectedOrgan={selectedOrgan}
            selectedSystem={activeSysId}
            onSelectOrgan={handleSelectOrgan}
            animationMode={animationMode}
            isolateSelected={isolateSelected}
            showLabels={showLabels}
            resetCounter={resetCounter}
            userHeartRateBpm={todaySummary.heartRateBpm}
          />

          <div className="flex items-start gap-2 rounded-2xl border border-[#172D33]/10 bg-[#F6F2EB] px-4 py-2.5 text-xs text-[#34464A]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#648798]" />
            <span>
              <strong>Educational Digital Twin:</strong> Height and weight adapt
              approximate outer frame proportions without distorting internal organs.
              Models are derived from BodyParts3D 4.0 &amp; HuBMAP (CC BY 4.0)—not a
              personal medical scan.
            </span>
          </div>
        </div>

        {/* RIGHT PANEL: SELECTED ORGAN & LIFESTYLE INSIGHTS */}
        <aside className="svastha-card rounded-3xl p-5 space-y-4">
          {activeOrgan ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: activeSysMeta.badgeBg,
                      color: activeSysMeta.badgeText,
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: activeSysMeta.color }}
                    />
                    {activeSysMeta.name}
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-[#172D33]">
                    {activeOrgan.name}
                  </h2>
                  <p className="text-[11px] italic text-[#34464A]">
                    {activeOrgan.latinName}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#EAE5DC]/65 p-3.5 space-y-2 text-xs">
                <div>
                  <span className="font-semibold uppercase tracking-wider text-[10px] text-[#34464A]">
                    Anatomical Location
                  </span>
                  <p className="mt-0.5 text-[#172D33] font-medium">
                    {activeOrgan.location}
                  </p>
                </div>
                <div className="border-t border-[#172D33]/10 pt-2">
                  <span className="font-semibold uppercase tracking-wider text-[10px] text-[#34464A]">
                    Main Physiological Function
                  </span>
                  <p className="mt-0.5 leading-relaxed text-[#34464A]">
                    {activeOrgan.functionSummary}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#172D33]">
                  Relevant Lifestyle Factors
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {activeOrgan.lifestyleFactors.map((factor) => (
                    <li
                      key={factor}
                      className="flex items-start gap-2 text-xs text-[#34464A]"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: activeSysMeta.color }}
                      />
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="rounded-2xl bg-[#EAE5DC]/60 p-4 text-xs text-[#34464A]">
              Click any highlighted organ, muscle group, bone, or exterior callout label
              to inspect its anatomical location, physiological function, and lifestyle
              connections.
            </div>
          )}

          {/* Related SVASTHA Recorded Insights */}
          <div className="border-t border-[#172D33]/10 pt-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#172D33]">
                <Sparkles className="h-3.5 w-3.5 text-[#C9AD89]" />
                Your SVASTHA Insights
              </h3>
              <Link
                href="/log"
                className="text-[11px] font-semibold text-[#648798] hover:text-[#172D33] inline-flex items-center gap-1"
              >
                Log <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {systemInsights.length > 0 ? (
              <div className="space-y-2.5">
                {systemInsights.map((insight) => (
                  <div
                    key={insight.id}
                    className="rounded-2xl border border-[#172D33]/10 bg-white/85 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#172D33]">
                        {insight.title}
                      </span>
                      <span className="rounded-full bg-[#EAE5DC] px-2 py-0.5 text-[10px] font-medium text-[#34464A]">
                        {insight.evidenceType === 'recorded_fact'
                          ? 'Fact'
                          : 'Estimate'}
                      </span>
                    </div>
                    <p className="text-[#34464A]">{insight.whatReported}</p>
                    <p className="text-[#2F5F5E] font-medium">{insight.suggestion}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#172D33]/20 bg-[#F6F2EB] p-3 text-xs text-[#34464A]">
                No recorded lifestyle alerts for {activeSysMeta.shortName} yet. Log
                habits in Log Activities to connect your data.
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
