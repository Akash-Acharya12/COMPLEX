'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  BodyInsight,
  BodySystemId,
  BmiRecord,
  ExerciseSuggestion,
  LifestyleEntry,
  SvasthaState,
  UserProfile,
} from '@/types/svastha';
import { calculateBmi, getTodayIso } from '@/lib/healthMath';
import {
  createDemoBmiHistory,
  createDemoEntries,
  createDemoProfile,
} from '@/lib/demoData';
import {
  generateDeterministicInsights,
  generateExerciseSuggestions,
} from '@/lib/insightsEngine';
import { isSupabaseConfigured, syncStateToSupabase } from '@/lib/supabase';

const STORAGE_KEY = 'svastha_state_v1';

const DEFAULT_STATE: SvasthaState = {
  profile: null,
  entries: [],
  bmiHistory: [],
  demoMode: false,
  supabaseSyncEnabled: false,
};

interface SvasthaContextValue {
  hydrated: boolean;
  todayIso: string;
  state: SvasthaState;
  insights: BodyInsight[];
  aiEnhanced: boolean;
  aiConfigured: boolean;
  aiLoading: boolean;
  suggestions: ExerciseSuggestion[];
  selectedSystem: BodySystemId;
  setSelectedSystem: (id: BodySystemId) => void;
  profileModalOpen: boolean;
  setProfileModalOpen: (open: boolean) => void;
  quickModalOpen: boolean;
  setQuickModalOpen: (open: boolean) => void;
  saveProfile: (
    data: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt' | 'onboardingComplete'>
  ) => void;
  addEntry: (
    entry: Omit<LifestyleEntry, 'id' | 'createdAt' | 'updatedAt'>
  ) => LifestyleEntry;
  updateEntry: (id: string, patch: Partial<LifestyleEntry>) => void;
  deleteEntry: (id: string) => void;
  enableDemoMode: () => void;
  clearAllData: () => void;
  toggleSupabaseSync: (enabled: boolean) => void;
  refreshAiInsights: () => Promise<void>;
}

const SvasthaContext = createContext<SvasthaContextValue | null>(null);
const emptySubscribe = () => () => {};

export function SvasthaProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const todayIso = useSyncExternalStore(
    emptySubscribe,
    getTodayIso,
    () => ''
  );
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [state, setState] = useState<SvasthaState>(DEFAULT_STATE);
  const [selectedSystem, setSelectedSystem] = useState<BodySystemId>('cardiovascular');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [quickModalOpen, setQuickModalOpen] = useState(false);

  const [aiInsightsOverride, setAiInsightsOverride] = useState<{
    key: string;
    insights: BodyInsight[];
  } | null>(null);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Hydrate from localStorage on client mount asynchronously
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SvasthaState;
          setState({
            profile: parsed.profile ?? null,
            entries: Array.isArray(parsed.entries) ? parsed.entries : [],
            bmiHistory: Array.isArray(parsed.bmiHistory) ? parsed.bmiHistory : [],
            demoMode: Boolean(parsed.demoMode),
            supabaseSyncEnabled: Boolean(parsed.supabaseSyncEnabled),
          });
        }
      } catch {
        // Ignore malformed storage
      } finally {
        setStorageLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist to localStorage + optional Supabase sync
  useEffect(() => {
    if (!storageLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
    if (state.supabaseSyncEnabled && isSupabaseConfigured() && state.profile?.id) {
      void syncStateToSupabase(state.profile.id, state);
    }
  }, [storageLoaded, state]);

  const insightsKey = `${state.profile?.updatedAt ?? 'none'}-${state.entries.length}-${state.entries[0]?.updatedAt ?? '0'}`;

  const deterministicInsights = useMemo(
    () => generateDeterministicInsights(state.profile, state.entries, todayIso),
    [state.profile, state.entries, todayIso]
  );

  const refreshAiInsights = useCallback(async () => {
    if (deterministicInsights.length === 0) return;
    setAiLoading(true);
    try {
      const res = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile: state.profile,
          deterministicInsights,
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        aiConfigured?: boolean;
        insights?: BodyInsight[];
      };
      setAiConfigured(Boolean(data.aiConfigured));
      if (Array.isArray(data.insights) && data.insights.length > 0) {
        setAiInsightsOverride({ key: insightsKey, insights: data.insights });
      }
    } catch {
      // Fall back to deterministic insights silently
    } finally {
      setAiLoading(false);
    }
  }, [deterministicInsights, state.profile, insightsKey]);

  const activeAiMatch =
    aiInsightsOverride && aiInsightsOverride.key === insightsKey
      ? aiInsightsOverride.insights
      : null;
  const insights = activeAiMatch ?? deterministicInsights;
  const aiEnhanced = Boolean(activeAiMatch && aiConfigured);

  const suggestions = useMemo(
    () => generateExerciseSuggestions(state.profile, state.entries, todayIso),
    [state.profile, state.entries, todayIso]
  );

  const saveProfile = useCallback(
    (
      data: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt' | 'onboardingComplete'>
    ) => {
      const now = new Date().toISOString();
      const todayIso = getTodayIso();
      setState((prev) => {
        const existingId = prev.profile?.id ?? `user-${crypto.randomUUID()}`;
        const nextProfile: UserProfile = {
          ...data,
          id: existingId,
          onboardingComplete: true,
          createdAt: prev.profile?.createdAt ?? now,
          updatedAt: now,
        };

        const newBmi = calculateBmi(data.weightKg, data.heightCm);
        const lastBmi = prev.bmiHistory[prev.bmiHistory.length - 1];
        let nextBmiHistory: BmiRecord[] = prev.bmiHistory;

        if (
          newBmi > 0 &&
          (!lastBmi ||
            lastBmi.weightKg !== data.weightKg ||
            lastBmi.heightCm !== data.heightCm)
        ) {
          const filteredSameDay = prev.bmiHistory.filter((b) => b.date !== todayIso);
          nextBmiHistory = [
            ...filteredSameDay,
            {
              id: `bmi-${crypto.randomUUID()}`,
              date: todayIso,
              weightKg: data.weightKg,
              heightCm: data.heightCm,
              bmi: newBmi,
            },
          ].sort((a, b) => a.date.localeCompare(b.date));
        }

        return {
          ...prev,
          profile: nextProfile,
          bmiHistory: nextBmiHistory,
        };
      });
    },
    []
  );

  const addEntry = useCallback(
    (entry: Omit<LifestyleEntry, 'id' | 'createdAt' | 'updatedAt'>): LifestyleEntry => {
      const now = new Date().toISOString();
      const fullEntry: LifestyleEntry = {
        ...entry,
        id: `entry-${crypto.randomUUID()}`,
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        entries: [fullEntry, ...prev.entries],
      }));
      return fullEntry;
    },
    []
  );

  const updateEntry = useCallback(
    (id: string, patch: Partial<LifestyleEntry>) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        entries: prev.entries.map((e) =>
          e.id === id ? { ...e, ...patch, updatedAt: now } : e
        ),
      }));
    },
    []
  );

  const deleteEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => e.id !== id),
    }));
  }, []);

  const enableDemoMode = useCallback(() => {
    setState({
      profile: createDemoProfile(),
      entries: createDemoEntries(),
      bmiHistory: createDemoBmiHistory(),
      demoMode: true,
      supabaseSyncEnabled: false,
    });
  }, []);

  const clearAllData = useCallback(() => {
    setState(DEFAULT_STATE);
    setAiInsightsOverride(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const toggleSupabaseSync = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, supabaseSyncEnabled: enabled }));
  }, []);

  const value = useMemo<SvasthaContextValue>(
    () => ({
      hydrated,
      todayIso,
      state,
      insights,
      aiEnhanced,
      aiConfigured,
      aiLoading,
      suggestions,
      selectedSystem,
      setSelectedSystem,
      profileModalOpen,
      setProfileModalOpen,
      quickModalOpen,
      setQuickModalOpen,
      saveProfile,
      addEntry,
      updateEntry,
      deleteEntry,
      enableDemoMode,
      clearAllData,
      toggleSupabaseSync,
      refreshAiInsights,
    }),
    [
      hydrated,
      todayIso,
      state,
      insights,
      aiEnhanced,
      aiConfigured,
      aiLoading,
      suggestions,
      selectedSystem,
      profileModalOpen,
      quickModalOpen,
      saveProfile,
      addEntry,
      updateEntry,
      deleteEntry,
      enableDemoMode,
      clearAllData,
      toggleSupabaseSync,
      refreshAiInsights,
    ]
  );

  return (
    <SvasthaContext.Provider value={value}>{children}</SvasthaContext.Provider>
  );
}

export function useSvastha(): SvasthaContextValue {
  const ctx = useContext(SvasthaContext);
  if (!ctx) {
    throw new Error('useSvastha must be used within a SvasthaProvider');
  }
  return ctx;
}
