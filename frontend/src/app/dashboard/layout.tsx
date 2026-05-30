'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '../../components/layout/Sidebar';
import { useAuthStore } from '../../stores/auth.store';
import apiClient from '../../lib/axios';
import { ApiResponse } from '../../types';
import { IconLoader } from '../../lib/icons';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Wait for Zustand to finish reading from localStorage before acting.
    // Without this guard, isAuthenticated is false on every hard refresh and
    // the user gets kicked to /auth/login even though they're logged in.
    if (!_hasHydrated) return;

    if (!isAuthenticated) {
      router.replace('/auth/login');
      return;
    }

    // Students must complete onboarding before accessing dashboard
    if (user?.role === 'student') {
      apiClient
        .get<ApiResponse<{ onboardingCompleted: boolean }>>('/onboarding/status')
        .then(({ data }) => {
          if (!data.data.onboardingCompleted) {
            router.replace('/onboarding');
          } else {
            setChecking(false);
          }
        })
        .catch(() => setChecking(false));
    } else {
      setChecking(false);
    }
  }, [_hasHydrated, isAuthenticated, user, router]);

  if (!_hasHydrated || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <IconLoader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-background">
        <div className="p-6 md:p-8 max-w-7xl mx-auto animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
