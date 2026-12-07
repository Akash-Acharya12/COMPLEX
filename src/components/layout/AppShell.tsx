'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  UserCheck,
  ClipboardPlus,
  Sparkles,
  Plus,
  Settings2,
  FlaskConical,
  ShieldCheck,
} from 'lucide-react';
import { useSvastha } from '@/context/SvasthaContext';
import { ProfileModal } from '@/components/profile/ProfileModal';
import { QuickLogModal } from '@/components/logging/QuickLogModal';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/body', label: 'My Body', icon: UserCheck },
  { href: '/log', label: 'Log Activities', icon: ClipboardPlus },
  { href: '/insights', label: 'Insights', icon: Sparkles },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    state,
    setProfileModalOpen,
    setQuickModalOpen,
    clearAllData,
  } = useSvastha();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#172D33]/10 bg-[#EAE5DC]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#172D33] text-[#EAE5DC] shadow-sm">
              <span className="font-serif text-lg font-bold tracking-tight">S</span>
            </div>
            <div>
              <span className="block text-sm font-bold tracking-[0.18em] text-[#172D33]">
                SVASTHA
              </span>
              <span className="hidden sm:block text-[10px] text-[#34464A]">
                Your Life. Your Body. Your Digital Twin.
              </span>
            </div>
          </Link>

          {/* Primary 4 Destinations (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-1 rounded-full border border-[#172D33]/12 bg-[#FAF8F4]/90 p-1 shadow-xs"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#172D33] text-[#EAE5DC] shadow-xs'
                      : 'text-[#34464A] hover:text-[#172D33]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Secondary Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuickModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#172D33] px-3.5 py-2 text-xs font-semibold text-[#EAE5DC] hover:bg-[#224149] transition shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quick Add</span>
              <span className="sm:hidden">Add</span>
            </button>
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#172D33]/18 bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#172D33] hover:bg-white transition"
              title="Profile & Privacy Settings"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">
                {state.profile ? state.profile.name : 'Profile'}
              </span>
            </button>
          </div>
        </div>

        {/* Clearly Labeled Sample Demo Banner */}
        {state.demoMode && (
          <div className="border-t border-[#C9AD89]/40 bg-[#C9AD89]/22 px-4 py-1.5 text-center text-xs text-[#172D33]">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1 font-semibold">
                <FlaskConical className="h-3.5 w-3.5 text-[#8C7A5B]" />
                Sample Demo Mode Active:
              </span>
              <span>Viewing illustrative sample data for demonstration.</span>
              <button
                type="button"
                onClick={clearAllData}
                className="rounded-full bg-[#172D33] px-2.5 py-0.5 text-[11px] font-semibold text-[#EAE5DC] hover:bg-[#224149]"
              >
                Clear Sample &amp; Start Fresh
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Navigation (4 Primary Destinations) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[#172D33]/12 bg-[#FAF8F4]/95 px-2 py-2 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[11px] font-semibold transition ${
                active ? 'bg-[#172D33] text-[#EAE5DC]' : 'text-[#34464A]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Persistent Wellness & Privacy Footer */}
      <footer className="border-t border-[#172D33]/10 bg-[#E4DDD1]/60 px-4 py-5 text-xs text-[#34464A] sm:px-6 mb-14 md:mb-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5E8E8D]" />
            <p>
              <strong>Wellness Disclaimer:</strong> SVASTHA provides educational
              lifestyle-to-physiology insights and illustrative 3D visualizations. It
              does not diagnose medical conditions, measure internal organ health, or
              replace professional healthcare advice.
            </p>
          </div>
          <span className="shrink-0 text-[11px] font-medium text-[#172D33]">
            SVASTHA · Personal Wellness Digital Twin
          </span>
        </div>
      </footer>

      <ProfileModal />
      <QuickLogModal />
    </div>
  );
}
