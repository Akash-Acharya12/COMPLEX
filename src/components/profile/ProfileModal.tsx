'use client';

import React, { useState } from 'react';
import { X, ShieldCheck, Trash2, Sparkles } from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import {
  ActivityLevel,
  AnatomicalModelId,
  AvatarTone,
  GenderIdentity,
  UserProfile,
  WellnessGoal,
} from '@/types/svastha';
import {
  ACTIVITY_LEVEL_LABELS,
  assessBmi,
  WELLNESS_GOAL_LABELS,
} from '@/lib/healthMath';
import { isSupabaseConfigured } from '@/lib/supabase';

export function ProfileModal() {
  const {
    state,
    profileModalOpen,
    setProfileModalOpen,
    saveProfile,
    clearAllData,
    toggleSupabaseSync,
    enableDemoMode,
  } = useSvastha();

  if (!profileModalOpen) return null;

  return (
    <ProfileModalBody
      key={`${state.profile?.id ?? 'new'}-${state.profile?.updatedAt ?? '0'}`}
      existing={state.profile}
      supabaseSyncEnabled={state.supabaseSyncEnabled}
      setProfileModalOpen={setProfileModalOpen}
      saveProfile={saveProfile}
      clearAllData={clearAllData}
      toggleSupabaseSync={toggleSupabaseSync}
      enableDemoMode={enableDemoMode}
    />
  );
}

function ProfileModalBody({
  existing,
  supabaseSyncEnabled,
  setProfileModalOpen,
  saveProfile,
  clearAllData,
  toggleSupabaseSync,
  enableDemoMode,
}: {
  existing: UserProfile | null;
  supabaseSyncEnabled: boolean;
  setProfileModalOpen: (open: boolean) => void;
  saveProfile: (
    data: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt' | 'onboardingComplete'>
  ) => void;
  clearAllData: () => void;
  toggleSupabaseSync: (enabled: boolean) => void;
  enableDemoMode: () => void;
}) {
  const [name, setName] = useState(existing?.name ?? '');
  const [age, setAge] = useState(String(existing?.age ?? 26));
  const [gender, setGender] = useState<GenderIdentity>(
    existing?.gender ?? 'prefer_not_to_say'
  );
  const [anatomicalModel, setAnatomicalModel] = useState<AnatomicalModelId>(
    existing?.anatomicalModel ?? 'neutral'
  );
  const [avatarTone, setAvatarTone] = useState<AvatarTone>(
    existing?.avatarTone ?? 'sand'
  );
  const [heightCm, setHeightCm] = useState(String(existing?.heightCm ?? 170));
  const [weightKg, setWeightKg] = useState(String(existing?.weightKg ?? 68));
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    existing?.activityLevel ?? 'moderate'
  );
  const [wellnessGoal, setWellnessGoal] = useState<WellnessGoal>(
    existing?.wellnessGoal ?? 'balanced_wellness'
  );
  const [limitations, setLimitations] = useState(existing?.limitations ?? '');
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState('');

  const parsedAge = parseInt(age, 10) || 0;
  const parsedHeight = parseFloat(heightCm) || 0;
  const parsedWeight = parseFloat(weightKg) || 0;
  const liveBmi = assessBmi(parsedWeight, parsedHeight, parsedAge);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name or preferred nickname.');
      return;
    }
    if (parsedAge < 5 || parsedAge > 120) {
      setError('Please enter a valid age between 5 and 120.');
      return;
    }
    if (parsedHeight < 80 || parsedHeight > 250) {
      setError('Please enter height in cm between 80 and 250.');
      return;
    }
    if (parsedWeight < 20 || parsedWeight > 300) {
      setError('Please enter weight in kg between 20 and 300.');
      return;
    }

    saveProfile({
      name: name.trim(),
      age: parsedAge,
      gender,
      anatomicalModel,
      avatarTone,
      heightCm: parsedHeight,
      weightKg: parsedWeight,
      activityLevel,
      wellnessGoal,
      limitations: limitations.trim() || undefined,
    });
    setProfileModalOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172D33]/55 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="svastha-card relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#172D33]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#172D33]">
              Personal Profile & Digital Twin Setup
            </span>
            <h2
              id="profile-modal-title"
              className="mt-1.5 font-serif text-2xl font-semibold text-[#172D33]"
            >
              {existing ? 'Update Your SVASTHA Profile' : 'Create Your Digital Twin'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setProfileModalOpen(false)}
            className="rounded-full p-2 text-[#34464A] hover:bg-[#172D33]/10 transition"
            aria-label="Close profile dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!existing && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C9AD89]/45 bg-[#C9AD89]/15 px-4 py-3 text-xs text-[#172D33]">
            <span>
              Exploring for a demo? Load clearly labeled sample data with one click.
            </span>
            <button
              type="button"
              onClick={() => {
                enableDemoMode();
                setProfileModalOpen(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#172D33] px-3 py-1.5 font-semibold text-[#EAE5DC] hover:bg-[#224149] transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Load Sample Demo
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#172D33]">
                Name / Nickname *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav"
                className="svastha-input mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172D33]">
                Age (years) *
              </label>
              <input
                type="number"
                min={5}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="svastha-input mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172D33]">
                Height (cm) *
              </label>
              <input
                type="number"
                step="0.5"
                min={80}
                max={250}
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="svastha-input mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172D33]">
                Weight (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                min={20}
                max={300}
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="svastha-input mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
                required
              />
            </div>
          </div>

          {/* Live BMI Preview */}
          <div className="rounded-2xl border border-[#172D33]/10 bg-[#EAE5DC]/60 p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#172D33]">
                Live BMI Preview:{' '}
                <span className="font-mono text-sm">
                  {liveBmi.bmi > 0 ? liveBmi.bmi.toFixed(1) : '—'}
                </span>
              </span>
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-medium text-[#34464A]">
                {liveBmi.categoryLabel}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#34464A]">{liveBmi.disclaimer}</p>
          </div>

          {/* Gender & Separate Anatomical Model Selection */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#172D33]">
                Gender Identity
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as GenderIdentity)}
                className="svastha-input mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non_binary">Non-binary</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
              <p className="mt-1 text-[11px] text-[#34464A]">
                Used respectfully for your profile; does not automatically dictate your 3D
                model.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172D33]">
                3D Anatomical Model Appearance
              </label>
              <select
                value={anatomicalModel}
                onChange={(e) =>
                  setAnatomicalModel(e.target.value as AnatomicalModelId)
                }
                className="svastha-input mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option value="male">Male anatomical model</option>
                <option value="female">Female anatomical model</option>
                <option value="neutral">Neutral anatomical model</option>
              </select>
              <p className="mt-1 text-[11px] text-[#34464A]">
                Personalized visual approximation only—not a medical scan; internal organs
                stay undistorted.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#172D33]">
                Outer Surface Tone
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                {(
                  [
                    { id: 'ivory', label: 'Ivory', hex: '#EDE7DD' },
                    { id: 'sand', label: 'Sand', hex: '#DFCBB2' },
                    { id: 'slate', label: 'Slate', hex: '#B8C6CB' },
                    { id: 'bronze', label: 'Bronze', hex: '#B89578' },
                  ] as const
                ).map((tone) => (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => setAvatarTone(tone.id)}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      avatarTone === tone.id
                        ? 'border-[#172D33] bg-[#172D33] text-[#EAE5DC]'
                        : 'border-[#172D33]/15 bg-white text-[#34464A]'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: tone.hex }}
                    />
                    {tone.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#172D33]">
                Activity Level
              </label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                className="svastha-input mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                {Object.entries(ACTIVITY_LEVEL_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172D33]">
                Main Wellness Goal
              </label>
              <select
                value={wellnessGoal}
                onChange={(e) => setWellnessGoal(e.target.value as WellnessGoal)}
                className="svastha-input mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
              >
                {Object.entries(WELLNESS_GOAL_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172D33]">
              Physical Limitations or Comfort Notes (optional)
            </label>
            <input
              type="text"
              value={limitations}
              onChange={(e) => setLimitations(e.target.value)}
              placeholder="e.g. Mild knee sensitivity, prefer low-impact walks"
              className="svastha-input mt-1 w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-[#A85B56]/12 px-3 py-2 text-xs font-medium text-[#87423D]">
              {error}
            </p>
          )}

          {/* Privacy & Data Controls */}
          <div className="rounded-2xl border border-[#172D33]/10 bg-[#F4F0E9] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#172D33]">
              <ShieldCheck className="h-4 w-4 text-[#5E8E8D]" />
              Privacy & Storage Transparency
            </div>
            <p className="text-[11px] leading-relaxed text-[#34464A]">
              SVASTHA stores only the profile details and lifestyle records you enter. By
              default, data remains privately in your browser&apos;s local storage and is
              never shared across users.
            </p>
            {isSupabaseConfigured() && (
              <label className="flex items-center gap-2 text-xs text-[#172D33] cursor-pointer">
                <input
                  type="checkbox"
                  checked={supabaseSyncEnabled}
                  onChange={(e) => toggleSupabaseSync(e.target.checked)}
                  className="accent-[#172D33]"
                />
                Enable optional Supabase workspace sync
              </label>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {existing ? (
              confirmClear ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      clearAllData();
                      setProfileModalOpen(false);
                    }}
                    className="rounded-full bg-[#A85B56] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
                  >
                    Confirm Delete All Data
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="text-xs font-medium text-[#34464A] underline"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A85B56]/35 px-3.5 py-2 text-xs font-semibold text-[#87423D] hover:bg-[#A85B56]/10 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete All Records
                </button>
              )
            ) : (
              <span />
            )}

            <button
              type="submit"
              className="rounded-full bg-[#172D33] px-6 py-2.5 text-sm font-semibold text-[#EAE5DC] hover:bg-[#224149] transition shadow-sm"
            >
              {existing ? 'Save Changes' : 'Complete Setup'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
