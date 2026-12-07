'use client';

import React from 'react';
import { Scale, Info } from 'lucide-react';
import { assessBmi } from '@/lib/healthMath';
import { UserProfile } from '@/types/svastha';

interface BmiCardProps {
  profile: UserProfile | null;
  onEditProfile?: () => void;
}

const TONE_BADGE: Record<string, string> = {
  blue: 'bg-[#648798]/15 text-[#3A5B6B] border-[#648798]/30',
  teal: 'bg-[#5E8E8D]/15 text-[#2F5F5E] border-[#5E8E8D]/30',
  sand: 'bg-[#C9AD89]/25 text-[#6F5839] border-[#C9AD89]/45',
  coral: 'bg-[#A85B56]/15 text-[#87423D] border-[#A85B56]/30',
  neutral: 'bg-[#34464A]/10 text-[#34464A] border-[#34464A]/20',
};

export function BmiCard({ profile, onEditProfile }: BmiCardProps) {
  if (!profile) {
    return (
      <div className="svastha-card rounded-3xl p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#34464A]">
              <Scale className="h-3.5 w-3.5 text-[#C9AD89]" />
              BMI Screening Index
            </span>
          </div>
          <p className="mt-3 text-sm text-[#34464A]">
            Add your height, weight, and age in onboarding to compute your BMI screening
            indicator and personalize your 3D avatar proportions.
          </p>
        </div>
        {onEditProfile && (
          <button
            type="button"
            onClick={onEditProfile}
            className="mt-4 inline-flex items-center justify-center rounded-full bg-[#172D33] px-4 py-2 text-xs font-semibold text-[#EAE5DC] hover:bg-[#224149] transition"
          >
            Set Profile Measurements
          </button>
        )}
      </div>
    );
  }

  const assessment = assessBmi(profile.weightKg, profile.heightCm, profile.age);
  // Position marker on a 15–38 visual scale
  const markerPercent = Math.min(
    96,
    Math.max(4, ((assessment.bmi - 15) / (38 - 15)) * 100)
  );

  return (
    <div className="svastha-card rounded-3xl p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#34464A]">
            <Scale className="h-3.5 w-3.5 text-[#C9AD89]" />
            BMI Screening Index
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${TONE_BADGE[assessment.categoryTone]}`}
          >
            {assessment.categoryLabel}
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-3">
          <span className="font-mono text-3xl font-bold tracking-tight text-[#172D33]">
            {assessment.bmi > 0 ? assessment.bmi.toFixed(1) : '—'}
          </span>
          <span className="text-xs text-[#34464A]">
            {profile.weightKg} kg · {profile.heightCm} cm · Age {profile.age}
          </span>
        </div>

        {/* Visual Scale Indicator */}
        {assessment.isAdult ? (
          <div className="mt-3">
            <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-gradient-to-r from-[#648798] via-[#5E8E8D] via-55% to-[#A85B56]">
              <div
                className="absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#172D33] ring-2 ring-[#FAF8F4]"
                style={{ left: `${markerPercent}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] font-mono text-[#34464A]/80">
              <span>15</span>
              <span>18.5</span>
              <span>25.0</span>
              <span>30.0</span>
              <span>38</span>
            </div>
          </div>
        ) : (
          <div className="mt-2 rounded-xl bg-[#648798]/12 px-3 py-1.5 text-[11px] text-[#3A5B6B]">
            Numeric BMI displayed without adult categories (age under 20).
          </div>
        )}

        <p className="mt-2.5 text-xs leading-relaxed text-[#34464A]">
          {assessment.explanation}
        </p>
      </div>

      <div className="mt-3 flex items-start gap-1.5 border-t border-[#172D33]/8 pt-2.5 text-[11px] text-[#34464A]/85">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#648798]" />
        <span>{assessment.disclaimer}</span>
      </div>
    </div>
  );
}
