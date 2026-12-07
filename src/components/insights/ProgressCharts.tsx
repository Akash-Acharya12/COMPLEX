'use client';

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Info } from 'lucide-react';
import { BmiRecord, LifestyleEntry } from '@/types/svastha';
import { formatDisplayDate, getEntriesForDate, summarizeDailyEntries } from '@/lib/healthMath';

interface ProgressChartsProps {
  entries: LifestyleEntry[];
  bmiHistory: BmiRecord[];
}

export function ProgressCharts({ entries, bmiHistory }: ProgressChartsProps) {
  // Build chronological daily series ONLY from actual daily/quick dates (never fabricating missing days or splitting weekly logs!)
  const dailySeries = useMemo(() => {
    const dailyOnly = entries.filter((e) => e.mode !== 'weekly');
    const uniqueDates = Array.from(new Set(dailyOnly.map((e) => e.date))).sort();
    return uniqueDates.map((dateIso) => {
      const summary = summarizeDailyEntries(getEntriesForDate(entries, dateIso));
      return {
        date: dateIso,
        label: dateIso.slice(5), // MM-DD
        sleepHours: summary.sleepHours ?? null,
        waterLiters: summary.waterLiters ?? null,
        exerciseMinutes: summary.exerciseMinutes ?? null,
        screenHours:
          summary.screenMinutes !== undefined
            ? Math.round((summary.screenMinutes / 60) * 10) / 10
            : null,
      };
    });
  }, [entries]);

  const bmiSeries = useMemo(
    () =>
      [...bmiHistory]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((b) => ({
          label: b.date.slice(5),
          bmi: b.bmi,
          weightKg: b.weightKg,
        })),
    [bmiHistory]
  );

  const hasEnoughDailyHistory = dailySeries.length >= 2;
  const hasBmiHistory = bmiSeries.length >= 2;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Sleep & Hydration Patterns */}
        <div className="svastha-card rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#172D33]">
                Sleep &amp; Hydration Trends (Recorded Days)
              </h3>
              <p className="text-[11px] text-[#34464A]">
                Only dates with actual entries are plotted—no values are interpolated.
              </p>
            </div>
          </div>

          {hasEnoughDailyHistory ? (
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,45,51,0.08)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#34464A' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#34464A' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FAF8F4',
                      borderRadius: '14px',
                      border: '1px solid rgba(23,45,51,0.12)',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sleepHours"
                    name="Sleep (hrs)"
                    stroke="#648798"
                    strokeWidth={2.5}
                    connectNulls={false}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="waterLiters"
                    name="Water (L)"
                    stroke="#5E8E8D"
                    strokeWidth={2.5}
                    connectNulls={false}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4 flex h-44 items-center justify-center rounded-2xl border border-dashed border-[#172D33]/20 bg-[#F4F0E9] p-4 text-center text-xs text-[#34464A]">
              Insufficient daily history yet. Log at least 2 daily/quick entries on
              different dates to visualize sleep and hydration trends.
            </div>
          )}
        </div>

        {/* Activity & Screen Time */}
        <div className="svastha-card rounded-3xl p-5">
          <div>
            <h3 className="text-sm font-semibold text-[#172D33]">
              Physical Activity vs. Manual Screen Time
            </h3>
            <p className="text-[11px] text-[#34464A]">
              Exercise duration (min) and manually entered screen hours across logged days.
            </p>
          </div>

          {hasEnoughDailyHistory ? (
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,45,51,0.08)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#34464A' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#34464A' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FAF8F4',
                      borderRadius: '14px',
                      border: '1px solid rgba(23,45,51,0.12)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="exerciseMinutes"
                    name="Exercise (min)"
                    fill="#B86D52"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="screenHours"
                    name="Screen Time (hrs)"
                    fill="#C9AD89"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4 flex h-44 items-center justify-center rounded-2xl border border-dashed border-[#172D33]/20 bg-[#F4F0E9] p-4 text-center text-xs text-[#34464A]">
              Log activity or screen time across at least 2 days to compare movement and
              sedentary screen trends.
            </div>
          )}
        </div>

        {/* BMI History */}
        <div className="svastha-card rounded-3xl p-5">
          <div>
            <h3 className="text-sm font-semibold text-[#172D33]">BMI Screening History</h3>
            <p className="text-[11px] text-[#34464A]">
              Tracks recorded profile weight/height updates—not body composition or organ
              measurements.
            </p>
          </div>

          {hasBmiHistory ? (
            <div className="mt-4 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={bmiSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,45,51,0.08)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#34464A' }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#34464A' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FAF8F4',
                      borderRadius: '14px',
                      border: '1px solid rgba(23,45,51,0.12)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bmi"
                    name="BMI"
                    stroke="#172D33"
                    fill="rgba(100, 135, 152, 0.25)"
                    strokeWidth={2.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4 flex h-40 items-center justify-center rounded-2xl border border-dashed border-[#172D33]/20 bg-[#F4F0E9] p-4 text-center text-xs text-[#34464A]">
              BMI history appears here as you update your weight over time in your profile.
            </div>
          )}
        </div>

        {/* Weekly Summary Timeline */}
        <div className="svastha-card rounded-3xl p-5">
          <div>
            <h3 className="text-sm font-semibold text-[#172D33]">
              Weekly Summaries &amp; Consistency
            </h3>
            <p className="text-[11px] text-[#34464A]">
              Weekly check-ins remain at weekly granularity alongside your active daily
              logging days.
            </p>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="flex items-center justify-between rounded-2xl bg-[#EAE5DC]/65 px-3.5 py-2.5 text-xs">
              <span className="font-medium text-[#34464A]">Distinct Daily Dates Logged</span>
              <span className="font-mono text-sm font-bold text-[#172D33]">
                {dailySeries.length} {dailySeries.length === 1 ? 'day' : 'days'}
              </span>
            </div>

            {entries.filter((e) => e.mode === 'weekly').length > 0 ? (
              entries
                .filter((e) => e.mode === 'weekly')
                .map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl border border-[#C9AD89]/40 bg-white/80 p-3 text-xs space-y-1"
                  >
                    <p className="font-semibold text-[#172D33]">
                      {w.periodStart && w.periodEnd
                        ? `${formatDisplayDate(w.periodStart)} – ${formatDisplayDate(w.periodEnd)}`
                        : formatDisplayDate(w.date)}
                    </p>
                    <p className="text-[#34464A]">
                      {[
                        w.sleep?.durationHours !== undefined
                          ? `Typical sleep ${w.sleep.durationHours}h`
                          : null,
                        w.activity?.exerciseMinutes !== undefined
                          ? `${w.activity.exerciseMinutes} min weekly activity`
                          : null,
                        w.hydration?.liters !== undefined
                          ? `~${w.hydration.liters}L hydration`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Partial weekly summary recorded'}
                    </p>
                  </div>
                ))
            ) : (
              <div className="flex items-start gap-2 rounded-2xl border border-dashed border-[#172D33]/20 bg-[#F4F0E9] p-3.5 text-xs text-[#34464A]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#648798]" />
                <span>
                  No weekly summaries saved yet. Busy weeks? Use &quot;Weekly Summary&quot;
                  inside Log Activities anytime.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
