'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/auth.store';
import apiClient from '../../lib/axios';
import {
  IconBrain, IconClipboard, IconRoadmap, IconTarget, IconUser,
  IconCheckCircle, IconClock, IconArrowRight, IconSparkles,
  IconUsers, IconMessage, IconShield, IconBriefcase, IconLoader, IconCompass,
} from '../../lib/icons';
import { ApiResponse, Recommendation, SelectionWithStudent, CareerPlan } from '../../types';
import { cn } from '../../lib/utils';

// ── Workflow stages ──────────────────────────────────────────────────────────

const STUDENT_STAGES = [
  { id: 'profile',     label: 'Profile',     icon: IconUser },
  { id: 'assess',      label: 'Assessments', icon: IconClipboard },
  { id: 'ai',          label: 'Path Finding', icon: IconBrain },
  { id: 'select',      label: 'Selection',   icon: IconTarget },
  { id: 'review',      label: 'Review',      icon: IconUsers },
  { id: 'plan',        label: 'Career Plan',  icon: IconRoadmap },
];

function WorkflowProgress({ stage }: { stage: number }) {
  return (
    <div className="rounded-[2rem] border bg-card p-8 mb-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display font-black text-xl">Your Journey</h2>
        <span className="text-xs font-black uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
          {Math.round((stage / 6) * 100)}% Complete
        </span>
      </div>
      <div className="relative pt-4 pb-2 px-2">
        <div className="absolute top-[2.25rem] left-8 right-8 h-1 bg-secondary rounded-full" />
        <div 
          className="absolute top-[2.25rem] left-8 h-1 bg-primary rounded-full transition-all duration-1000 ease-out"
          style={{ width: `calc(${(stage / (STUDENT_STAGES.length - 1)) * 100}% - 4rem)` }}
        />
        <div className="relative flex justify-between">
          {STUDENT_STAGES.map((s, i) => {
            const Icon = s.icon;
            const isCompleted = i <= stage;
            const isCurrent   = i === stage;
            return (
              <div key={s.id} className="flex flex-col items-center gap-3">
                <div className={cn(
                  'w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-300 z-10 border-4 border-background',
                  isCompleted ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-110' : 'bg-secondary text-muted-foreground',
                  isCurrent && 'ring-4 ring-primary/20'
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={cn(
                  'text-[9px] font-black uppercase tracking-widest text-center max-w-[60px] leading-tight',
                  isCompleted ? 'text-foreground' : 'text-muted-foreground/60'
                )}>
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Student dashboard ─────────────────────────────────────────────────────────

function StudentDashboard() {
  const { user } = useAuthStore();

  const { data: recommendations } = useQuery({
    queryKey: ['recommendations', 'latest'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<Recommendation[]>>('/recommendations');
      return res.data.data;
    },
    refetchInterval: 30_000,
  });

  const { data: profile } = useQuery({
    queryKey: ['studentProfile'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<{ profileCompleteness: number; onboardingCompleted: boolean }>>('/students/me');
      return res.data.data;
    },
    refetchInterval: 30_000,
  });

  const { data: assessmentResults } = useQuery({
    queryKey: ['myAssessmentResults'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<{ status: string }[]>>('/assessments/results/me');
      return res.data.data;
    },
    refetchInterval: 30_000,
  });

  const latestRec = recommendations?.[0];

  const { data: mySelection } = useQuery({
    queryKey: ['mySelection', latestRec?.id],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<{ id: string } | null>>(
        `/workflow/recommendations/${latestRec!.id}/selections/me`
      );
      return res.data.data;
    },
    enabled: !!latestRec?.id,
    refetchInterval: 30_000,
  });

  const { data: careerPlan } = useQuery({
    queryKey: ['careerPlan'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<CareerPlan | null>>('/workflow/plans/me');
      return res.data.data;
    },
    refetchInterval: 30_000,
  });

  // ── Derive journey stage from real data ──────────────────────────────────
  const completedAssessments = assessmentResults?.filter((r) => r.status === 'completed').length ?? 0;

  let stage = 0;
  if (profile?.onboardingCompleted)        stage = 1;
  if (stage >= 1 && completedAssessments >= 3) stage = 2;
  if (stage >= 2 && latestRec)             stage = 3;
  if (stage >= 3 && mySelection)           stage = 4;
  if (stage >= 4 && careerPlan)            stage = 5;

  return (
    <div className="space-y-10 max-w-6xl animate-fade-in">
      <header className="flex flex-col gap-2">
        <h1 className="font-display font-black text-5xl tracking-tight">
          Hello, <span className="text-primary">{user?.firstName}</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl">
          Track your progress and discover your unique career path with precision.
        </p>
      </header>

      <WorkflowProgress stage={stage} />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/dashboard/assessments" 
          className="group rounded-[2.5rem] border bg-card p-10 hover:border-primary/40 hover:shadow-xl hover:-translate-y-1 transition-all">
          <div className="w-16 h-16 rounded-[1.5rem] bg-violet-100 dark:bg-violet-900/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <IconClipboard className="w-8 h-8 text-violet-500" />
          </div>
          <p className="font-display font-black text-2xl mb-2">Assessments</p>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Take scientific tests to uncover your hidden strengths and interests.
          </p>
        </Link>

        <Link href="/dashboard/recommendations"
          className="group rounded-[2.5rem] border bg-card p-10 hover:border-primary/40 hover:shadow-xl hover:-translate-y-1 transition-all">
          <div className="w-16 h-16 rounded-[1.5rem] bg-emerald-100 dark:bg-emerald-900/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <IconBrain className="w-8 h-8 text-emerald-500" />
          </div>
          <p className="font-display font-black text-2xl mb-2">Path Finder</p>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Get personalized career suggestions powered by intelligent analysis.
          </p>
        </Link>

        <Link href="/dashboard/careers"
          className="group rounded-[2.5rem] border bg-card p-10 hover:border-primary/40 hover:shadow-xl hover:-translate-y-1 transition-all">
          <div className="w-16 h-16 rounded-[1.5rem] bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <IconBriefcase className="w-8 h-8 text-blue-500" />
          </div>
          <p className="font-display font-black text-2xl mb-2">Career Hub</p>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Explore thousands of roles and find the one that fits your personality.
          </p>
        </Link>
      </div>

      {latestRec && (
        <div className="rounded-[2.5rem] bg-secondary/30 p-10 border border-border/60">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center">
              <IconSparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-display font-black text-2xl">Recent Insight</h2>
              <p className="text-muted-foreground text-sm">Based on your latest assessment results</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {latestRec.overallInsights.slice(0, 2).map((ins, i) => (
              <div key={i} className="rounded-3xl bg-card p-6 border border-border/40 shadow-sm flex gap-4">
                <div className="w-2 h-full bg-primary/20 rounded-full shrink-0" />
                <p className="text-sm text-foreground/90 leading-relaxed italic">&ldquo;{ins}&rdquo;</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Counselor dashboard ───────────────────────────────────────────────────────

function CounselorDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();

  const { data: pendingData } = useQuery({
    queryKey: ['pendingSelections', 'dashboard'],
    queryFn: async () => {
      const res = await apiClient.get<{ data: SelectionWithStudent[]; meta: { total: number } }>('/workflow/selections?status=pending&limit=5');
      return res.data;
    },
  });

  const { data: reviewedData } = useQuery({
    queryKey: ['reviewedCount', 'dashboard'],
    queryFn: async () => {
      const res = await apiClient.get<{ meta: { total: number } }>('/workflow/selections?status=reviewed&limit=1');
      return res.data;
    },
  });

  const pending       = pendingData?.data ?? [];
  const pendingCount  = pendingData?.meta?.total ?? 0;
  const reviewedCount = reviewedData?.meta?.total ?? 0;

  return (
    <div className="space-y-10 max-w-6xl animate-fade-in">
      <header className="flex flex-col gap-2">
        <h1 className="font-display font-black text-5xl tracking-tight">
          Counselor <span className="text-primary">Lounge</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl">
          Welcome back, {user?.firstName}. You have {pendingCount} students awaiting your guidance.
        </p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {[
          { label: 'Pending Reviews', value: pendingCount,   icon: IconMessage,     color: 'text-amber-500',   bg: 'bg-amber-100/30' },
          { label: 'Success Stories', value: reviewedCount, icon: IconCheckCircle, color: 'text-primary',     bg: 'bg-primary/10' },
          { label: 'Total Managed',  value: (pendingCount + reviewedCount) || '—', icon: IconUsers, color: 'text-blue-500', bg: 'bg-blue-100/30' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={cn('rounded-[2rem] border p-8 flex flex-col gap-4 transition-all hover:-translate-y-1 hover:shadow-lg', bg)}>
            <div className="w-12 h-12 rounded-2xl bg-card flex items-center justify-center shadow-sm">
              <Icon className={cn('w-6 h-6', color)} />
            </div>
            <div>
              <p className="font-display font-black text-4xl">{value}</p>
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mt-1">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-6 px-2">
          <h2 className="font-display font-black text-2xl tracking-tight">Priority Queue</h2>
          <Link href="/dashboard/counselor" className="text-xs font-black uppercase tracking-widest text-primary hover:underline flex items-center gap-2">
            View full queue <IconArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {pending.length === 0 ? (
          <div className="rounded-[3rem] border bg-card p-20 text-center shadow-sm">
            <div className="w-20 h-20 rounded-[2rem] bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <IconCheckCircle className="w-10 h-10 text-primary" />
            </div>
            <p className="font-display font-black text-2xl mb-2">All Clear!</p>
            <p className="text-muted-foreground max-w-xs mx-auto text-sm">Every student has been taken care of for now.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {pending.map((sel) => (
              <div key={sel.id} className="group rounded-[2rem] border bg-card p-6 flex items-center gap-6 hover:border-primary/40 hover:shadow-xl transition-all">
                <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center text-lg font-black text-foreground shrink-0 group-hover:scale-110 transition-transform">
                  {sel.student.firstName[0]}{sel.student.lastName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-lg truncate">{sel.student.firstName} {sel.student.lastName}</p>
                  <p className="text-xs text-muted-foreground font-bold mt-0.5">
                    {Array.isArray(sel.selectedCareers) ? sel.selectedCareers.length : 0} Careers Selected ·{' '}
                    {new Date(sel.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="hidden sm:flex px-4 py-1.5 rounded-xl bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-wider items-center gap-2">
                    <IconClock className="w-3.5 h-3.5" /> Pending
                  </span>
                  <Link
                    href={`/dashboard/counselor/reviews/${sel.id}`}
                    className="px-6 py-3 rounded-2xl bg-primary text-primary-foreground text-xs font-black uppercase tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                  >
                    Start Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    // Admin — redirect to admin dashboard immediately
    if (user?.role === 'admin') {
      router.replace('/dashboard/admin');
    }
  }, [user, router]);

  if (user?.role === 'student')   return <StudentDashboard />;
  if (user?.role === 'counselor') return <CounselorDashboard />;

  // While redirecting or if role is unknown, show a loader or empty state
  if (user?.role === 'admin') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <IconLoader className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  // Admin Overview (Fallback/Mixed access)
  return (
    <div className="space-y-10 max-w-6xl animate-fade-in">
      <header className="flex flex-col gap-2">
        <h1 className="font-display font-black text-5xl tracking-tight">
          Admin <span className="text-primary">Control</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl">
          Global platform overview and user management.
        </p>
      </header>

      <div className="grid sm:grid-cols-2 gap-6">
        <Link href="/dashboard/admin"
          className="group rounded-[2.5rem] border bg-card p-10 hover:border-primary/40 hover:shadow-xl transition-all">
          <div className="w-16 h-16 rounded-[1.5rem] bg-rose-100 dark:bg-rose-900/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <IconShield className="w-8 h-8 text-rose-500" />
          </div>
          <p className="font-display font-black text-2xl mb-2">Admin Panel</p>
          <p className="text-muted-foreground text-sm">Platform performance, counselor stats, student pipeline.</p>
        </Link>
        
        <Link href="/dashboard/counselor"
          className="group rounded-[2.5rem] border bg-card p-10 hover:border-primary/40 hover:shadow-xl transition-all">
          <div className="w-16 h-16 rounded-[1.5rem] bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <IconMessage className="w-8 h-8 text-amber-500" />
          </div>
          <p className="font-display font-black text-2xl mb-2">Review Queue</p>
          <p className="text-muted-foreground text-sm">Global student career selections and guidance tracking.</p>
        </Link>

        <Link href="/dashboard/students"
          className="group rounded-[2.5rem] border bg-card p-10 hover:border-primary/40 hover:shadow-xl transition-all">
          <div className="w-16 h-16 rounded-[1.5rem] bg-violet-100 dark:bg-violet-900/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <IconUsers className="w-8 h-8 text-violet-500" />
          </div>
          <p className="font-display font-black text-2xl mb-2">Student Directory</p>
          <p className="text-muted-foreground text-sm">Browse and manage all student profiles across the system.</p>
        </Link>

        <Link href="/dashboard/careers"
          className="group rounded-[2.5rem] border bg-card p-10 hover:border-primary/40 hover:shadow-xl transition-all">
          <div className="w-16 h-16 rounded-[1.5rem] bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
            <IconBriefcase className="w-8 h-8 text-blue-500" />
          </div>
          <p className="font-display font-black text-2xl mb-2">Career Hub</p>
          <p className="text-muted-foreground text-sm">Comprehensive database of all career paths and opportunities.</p>
        </Link>
      </div>
    </div>
  );
}
