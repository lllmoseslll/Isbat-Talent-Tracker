'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/auth.store';
import apiClient from '../../lib/axios';
import {
  IconBrain, IconClipboard, IconRoadmap, IconTarget, IconUser,
  IconCheckCircle, IconClock, IconArrowRight, IconSparkles,
  IconUsers, IconMessage, IconShield, IconBriefcase,
} from '../../lib/icons';
import { ApiResponse, Recommendation, SelectionWithStudent } from '../../types';

// ── Workflow progress bar ─────────────────────────────────────────────────────

const STUDENT_STAGES = [
  { id: 'profile',     label: 'Profile',     icon: IconUser },
  { id: 'assess',      label: 'Assessments', icon: IconClipboard },
  { id: 'ai',          label: 'AI Analysis', icon: IconBrain },
  { id: 'select',      label: 'Select',      icon: IconTarget },
  { id: 'review',      label: 'Review',      icon: IconUsers },
  { id: 'plan',        label: 'Plan',        icon: IconRoadmap },
];

function WorkflowProgress({ stage }: { stage: number }) {
  return (
    <div className="rounded-2xl border bg-card p-5 mb-6">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold">Your Journey Progress</p>
        <span className="text-xs text-muted-foreground">Step {stage + 1} of {STUDENT_STAGES.length}</span>
      </div>
      <div className="flex items-center">
        {STUDENT_STAGES.map((s, i) => {
          const Icon = s.icon;
          const done   = i < stage;
          const active = i === stage;
          return (
            <div key={s.id} className="flex items-center flex-1 min-w-0">
              <div
                title={s.label}
                className={[
                  'w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all',
                  done   ? 'bg-emerald-500 text-white' :
                  active ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' :
                           'bg-secondary text-muted-foreground',
                ].join(' ')}
              >
                {done ? <IconCheckCircle className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
              </div>
              {i < STUDENT_STAGES.length - 1 && (
                <div className={['h-0.5 flex-1 mx-0.5 transition-all', i < stage ? 'bg-emerald-400' : 'bg-border'].join(' ')} />
              )}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground mt-2.5">
        Current step: <span className="font-semibold text-foreground">{STUDENT_STAGES[stage]?.label}</span>
      </p>
    </div>
  );
}

// ── Student dashboard ─────────────────────────────────────────────────────────

function StudentDashboard() {
  const { data: rec } = useQuery({
    queryKey: ['recommendations'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<Recommendation>>('/careers/recommendations/me');
      return res.data.data;
    },
  });

  const { data: profile } = useQuery({
    queryKey: ['studentProfile'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<{ profileCompleteness: number; onboardingCompleted: boolean }>>('/students/me');
      return res.data.data;
    },
  });

  const { data: myPlan } = useQuery({
    queryKey: ['myPlan'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<{ id: string } | null>>('/workflow/plans/me');
      return res.data.data;
    },
  });

  const { data: assessmentResults } = useQuery({
    queryKey: ['myResults'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<{ id: string; status: string }[]>>('/assessments/results/me');
      return res.data.data;
    },
  });

  const completedAssessments = assessmentResults?.filter((r) => r.status === 'completed').length ?? 0;
  const hasAssessments = completedAssessments >= 3;
  const hasRec = !!rec;
  const hasPlan = !!myPlan;

  const workflowStage = hasPlan ? 5 : hasRec ? 3 : hasAssessments ? 2 : completedAssessments > 0 ? 1 : 0;

  const quickActions = [
    {
      href:  '/dashboard/profile',
      icon:  IconUser,
      title: 'Update Profile',
      desc:  `${profile?.profileCompleteness ?? 0}% complete`,
      color: 'from-violet-500 to-purple-600',
    },
    {
      href:  '/dashboard/assessments',
      icon:  IconClipboard,
      title: hasAssessments ? 'Retake Assessments' : 'Take Assessments',
      desc:  `${completedAssessments}/3 completed`,
      color: 'from-amber-400 to-orange-500',
    },
    {
      href:  '/dashboard/recommendations',
      icon:  IconTarget,
      title: 'Career Matches',
      desc:  hasRec ? 'Select & submit to counselor' : 'Generate AI recommendations',
      color: 'from-sky-400 to-blue-500',
    },
    {
      href:  '/dashboard/career-plan',
      icon:  IconRoadmap,
      title: 'Career Plan',
      desc:  hasPlan ? 'View your approved plan' : 'Awaiting counselor review',
      color: 'from-emerald-400 to-teal-500',
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl font-bold">Your Dashboard</h1>
        <p className="text-muted-foreground mt-1">Track your career journey progress</p>
      </div>

      <WorkflowProgress stage={workflowStage} />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Profile',       value: `${profile?.profileCompleteness ?? 0}%`,   icon: IconUser,        color: 'text-violet-500' },
          { label: 'Assessments',   value: `${completedAssessments}/3`,               icon: IconClipboard,   color: 'text-amber-500' },
          { label: 'Career Matches',value: rec ? (rec.careerMatches as unknown[]).length : '—', icon: IconBrain, color: 'text-blue-500' },
          { label: 'Plan Status',   value: hasPlan ? 'Active' : 'Pending',            icon: IconRoadmap,     color: hasPlan ? 'text-emerald-500' : 'text-muted-foreground' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border bg-card p-4">
            <Icon className={`w-5 h-5 ${color} mb-2`} />
            <p className="font-display text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="font-display font-semibold text-lg mb-4">Quick Actions</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <Link
                key={a.href}
                href={a.href}
                className="group rounded-2xl border bg-card p-5 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-sm">{a.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{a.desc}</p>
                  </div>
                  <IconArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* AI insights */}
      {rec && rec.overallInsights.length > 0 && (
        <div className="rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-2 mb-3">
            <IconSparkles className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">AI Insights for You</p>
            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">Isbato AI</span>
          </div>
          <ul className="space-y-2">
            {rec.overallInsights.slice(0, 2).map((ins, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                {ins}
              </li>
            ))}
          </ul>
          {rec.strengthAreas.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t">
              {rec.strengthAreas.map((s) => (
                <span key={s} className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium">{s}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Counselor dashboard ───────────────────────────────────────────────────────

function CounselorDashboard() {
  const { user } = useAuthStore();

  const { data: pendingData } = useQuery({
    queryKey: ['pendingSelections', 'dashboard'],
    queryFn: async () => {
      const res = await apiClient.get<{ data: SelectionWithStudent[]; meta: { total: number } }>('/workflow/selections?limit=5');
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
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl font-bold">Welcome, {user?.firstName}</h1>
        <p className="text-muted-foreground mt-1">Review students' career selections and provide guidance</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: 'Pending Reviews', value: pendingCount,   icon: IconMessage,     color: 'text-amber-500',   bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Reviewed',        value: reviewedCount, icon: IconCheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { label: 'Total Queue',     value: (pendingCount + reviewedCount) || '—', icon: IconUsers, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`rounded-2xl border ${bg} p-5`}>
            <Icon className={`w-6 h-6 ${color} mb-2`} />
            <p className="font-display text-3xl font-bold">{value}</p>
            <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-lg">Pending Reviews</h2>
          <Link href="/dashboard/counselor" className="text-sm text-primary hover:underline flex items-center gap-1">
            View all <IconArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pending.length === 0 ? (
          <div className="rounded-2xl border bg-card p-12 text-center">
            <IconCheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
            <p className="font-semibold">All caught up!</p>
            <p className="text-sm text-muted-foreground mt-1">No pending student reviews at this time.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pending.map((sel) => (
              <div key={sel.id} className="rounded-2xl border bg-card p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-artistic flex items-center justify-center text-sm font-bold text-white shrink-0">
                  {sel.student.firstName[0]}{sel.student.lastName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{sel.student.firstName} {sel.student.lastName}</p>
                  <p className="text-xs text-muted-foreground">
                    {Array.isArray(sel.selectedCareers) ? sel.selectedCareers.length : 0} career{(Array.isArray(sel.selectedCareers) ? sel.selectedCareers.length : 0) !== 1 ? 's' : ''} selected ·{' '}
                    {new Date(sel.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {sel.reviews.length === 0 ? (
                    <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 text-xs font-medium flex items-center gap-1">
                      <IconClock className="w-3 h-3" /> Pending
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 text-xs font-medium flex items-center gap-1">
                      <IconCheckCircle className="w-3 h-3" /> Reviewed
                    </span>
                  )}
                  <Link
                    href={`/dashboard/counselor/reviews/${sel.id}`}
                    className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors flex items-center gap-1"
                  >
                    Review <IconArrowRight className="w-3 h-3" />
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
  if (user?.role === 'student')   return <StudentDashboard />;
  if (user?.role === 'counselor') return <CounselorDashboard />;

  // Admin — redirect to admin dashboard immediately
  if (typeof window !== 'undefined') window.location.replace('/dashboard/admin');

  // Admin — show a combined overview linking to admin panel
  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl font-bold">Welcome, {user?.firstName}</h1>
        <p className="text-muted-foreground mt-1">You have admin access to the full TalentTracker platform</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Link href="/dashboard/admin"
          className="group rounded-2xl border bg-card p-6 hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <IconShield className="w-5 h-5 text-rose-500" />
          </div>
          <p className="font-semibold">Admin Panel</p>
          <p className="text-xs text-muted-foreground mt-0.5">Platform performance, counselor stats, student pipeline</p>
        </Link>
        <Link href="/dashboard/counselor"
          className="group rounded-2xl border bg-card p-6 hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <IconMessage className="w-5 h-5 text-amber-500" />
          </div>
          <p className="font-semibold">Review Queue</p>
          <p className="text-xs text-muted-foreground mt-0.5">Review student career selections and provide guidance</p>
        </Link>
        <Link href="/dashboard/students"
          className="group rounded-2xl border bg-card p-6 hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-900/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <IconUsers className="w-5 h-5 text-violet-500" />
          </div>
          <p className="font-semibold">All Students</p>
          <p className="text-xs text-muted-foreground mt-0.5">Browse and manage student profiles</p>
        </Link>
        <Link href="/dashboard/careers"
          className="group rounded-2xl border bg-card p-6 hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <IconBriefcase className="w-5 h-5 text-blue-500" />
          </div>
          <p className="font-semibold">Career Explorer</p>
          <p className="text-xs text-muted-foreground mt-0.5">Browse all careers in the platform database</p>
        </Link>
      </div>
    </div>
  );
}
