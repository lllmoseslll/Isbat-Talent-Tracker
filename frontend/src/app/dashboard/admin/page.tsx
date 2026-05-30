'use client';

import { useQuery } from '@tanstack/react-query';
import apiClient from '../../../lib/axios';
import { ApiResponse, AdminStats } from '../../../types';
import {
  IconUsers, IconClipboard, IconRoadmap, IconShield,
  IconStar, IconStarFilled, IconCheckCircle, IconClock,
  IconTrendingUp, IconBriefcase, IconMessage, IconUser,
  IconBarChart, IconTarget,
} from '../../../lib/icons';
import { cn } from '../../../lib/utils';
import {
  RadialBarChart, RadialBar, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import Link from 'next/link';

// ── Star display ──────────────────────────────────────────────────────────────

function StarRating({ rating, size = 'sm' }: { rating: number | null; size?: 'sm' | 'md' }) {
  if (!rating) return <span className="text-xs text-muted-foreground">No ratings yet</span>;
  const s = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        n <= Math.round(rating)
          ? <IconStarFilled key={n} className={cn(s, 'text-amber-400')} />
          : <IconStar       key={n} className={cn(s, 'text-muted-foreground/30')} />
      ))}
      <span className={cn('ml-1 font-medium', size === 'sm' ? 'text-xs' : 'text-sm')}>
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────

function StatCard({
  label, value, sub, icon: Icon, color, bg,
}: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color: string; bg: string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', bg)}>
        <Icon className={cn('w-5 h-5', color)} />
      </div>
      <p className="font-display text-3xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1 font-medium">{sub}</p>}
    </div>
  );
}

// ── Progress bar ──────────────────────────────────────────────────────────────

function ProgressBar({ value, color = 'bg-primary' }: { value: number; color?: string }) {
  return (
    <div className="w-full h-1.5 rounded-full bg-secondary overflow-hidden">
      <div
        className={cn('h-full rounded-full transition-all duration-700', color)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

// ── Custom legend dot ─────────────────────────────────────────────────────────

function LegendDot({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
      <span className="text-[10px] text-muted-foreground truncate">{label}</span>
      <span className="text-[10px] font-bold ml-auto">{value}</span>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AdminDashboardPage() {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<AdminStats>>('/workflow/admin/stats');
      return res.data.data;
    },
    refetchInterval: 60_000,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Platform performance overview</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border bg-card p-5 animate-pulse space-y-3">
              <div className="w-10 h-10 rounded-xl bg-secondary" />
              <div className="h-7 bg-secondary rounded w-1/2" />
              <div className="h-3 bg-secondary rounded w-3/4" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <IconShield className="w-12 h-12 text-destructive" />
        <p className="font-semibold">Failed to load admin stats</p>
        <p className="text-sm text-muted-foreground">You need admin access to view this page.</p>
      </div>
    );
  }

  const { overview, counselors, recentStudents } = stats;

  // Charts data
  const funnelData = [
    { name: 'Total Students',  value: overview.totalStudents,     fill: '#6366f1' },
    { name: 'Onboarded',       value: overview.studentsOnboarded, fill: '#8b5cf6' },
    { name: 'Submitted',       value: overview.totalSelections,   fill: '#a78bfa' },
    { name: 'Have Plans',      value: overview.studentsWithPlans, fill: '#c4b5fd' },
  ];

  const counselorBarData = counselors.map((c) => ({
    name:     c.name.split(' ')[0],
    reviews:  c.totalReviews,
    students: c.studentsAssigned,
  }));

  const counselorPerfData = counselors.map((c) => ({
    name:    c.name.split(' ')[0],
    rating:  c.avgRating ? Math.round(c.avgRating * 20) : 0,
    posts:   c.advicePosts,
    reviews: c.totalReviews,
  }));

  const reviewedCount = overview.totalSelections > 0
    ? overview.totalSelections - overview.pendingSelections
    : 0;
  const reviewRate = overview.totalSelections > 0
    ? Math.round((reviewedCount / overview.totalSelections) * 100)
    : 0;

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <IconShield className="w-5 h-5 text-rose-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Admin</span>
          </div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Real-time performance across all users</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/admin/users"
            className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <IconUsers className="w-4 h-4" /> Manage Users
          </Link>
          <div className="px-3 py-1.5 rounded-full bg-rose-100 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            Live
          </div>
        </div>
      </div>

      {/* Overview — 6 stat cards */}
      <div>
        <h2 className="font-display font-semibold text-lg mb-4">Overview</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard
            label="Total Students"   value={overview.totalStudents}
            icon={IconUser}          color="text-violet-500"  bg="bg-violet-50 dark:bg-violet-900/20"
          />
          <StatCard
            label="Onboarded"        value={overview.studentsOnboarded}
            icon={IconCheckCircle}   color="text-emerald-500" bg="bg-emerald-50 dark:bg-emerald-900/20"
            sub={`${overview.onboardingRate}% rate`}
          />
          <StatCard
            label="Counselors"       value={overview.totalCounselors}
            icon={IconUsers}         color="text-sky-500"     bg="bg-sky-50 dark:bg-sky-900/20"
          />
          <StatCard
            label="Reviews Given"    value={overview.totalReviews}
            icon={IconMessage}       color="text-amber-500"   bg="bg-amber-50 dark:bg-amber-900/20"
          />
          <StatCard
            label="Active Plans"     value={overview.studentsWithPlans}
            icon={IconRoadmap}       color="text-indigo-500"  bg="bg-indigo-50 dark:bg-indigo-900/20"
            sub={`${overview.planRate}% rate`}
          />
          <StatCard
            label="Pending Reviews"  value={overview.pendingSelections}
            icon={IconClock}         color="text-orange-500"  bg="bg-orange-50 dark:bg-orange-900/20"
          />
        </div>
      </div>

      {/* Pipeline + funnel + key numbers */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Pipeline progress bars */}
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <p className="text-sm font-semibold flex items-center gap-2">
            <IconTrendingUp className="w-4 h-4 text-primary" /> Student Pipeline
          </p>
          {[
            { label: 'Onboarding Complete',   value: overview.onboardingRate, color: 'bg-violet-500' },
            { label: 'Career Plan Rate',       value: overview.planRate,       color: 'bg-emerald-500' },
            { label: 'Submissions Reviewed',   value: reviewRate,              color: 'bg-amber-500' },
          ].map(({ label, value, color }) => (
            <div key={label}>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-semibold">{value}%</span>
              </div>
              <ProgressBar value={value} color={color} />
            </div>
          ))}
        </div>

        {/* Student funnel radial chart */}
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm font-semibold mb-4 flex items-center gap-2">
            <IconBarChart className="w-4 h-4 text-primary" /> Student Funnel
          </p>
          <ResponsiveContainer width="100%" height={130}>
            <RadialBarChart
              cx="50%" cy="50%"
              innerRadius="20%" outerRadius="90%"
              data={funnelData}
              startAngle={90} endAngle={-270}
            >
              <RadialBar dataKey="value" cornerRadius={4} background={{ fill: 'hsl(var(--secondary))' }} />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(var(--border))' }}
                formatter={(v: number, _: string, props: { payload?: { name?: string } }) => [v, props?.payload?.name ?? '']}
              />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {funnelData.map((d) => (
              <LegendDot key={d.name} color={d.fill} label={d.name} value={d.value} />
            ))}
          </div>
        </div>

        {/* Key numbers */}
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm font-semibold mb-1 flex items-center gap-2">
            <IconTarget className="w-4 h-4 text-primary" /> Key Numbers
          </p>
          <div className="space-y-3 mt-3">
            {[
              {
                label: 'Avg Counselor Rating',
                value: overview.avgCounselorRating ? `${overview.avgCounselorRating} / 5` : 'No ratings yet',
                icon: IconStarFilled, color: 'text-amber-500',
              },
              { label: 'Pending Reviews',   value: overview.pendingSelections, icon: IconClock,     color: 'text-orange-500' },
              { label: 'Career Selections', value: overview.totalSelections,   icon: IconBriefcase, color: 'text-blue-500' },
              { label: 'Active Counselors', value: overview.totalCounselors,   icon: IconShield,    color: 'text-rose-500' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  <Icon className={cn('w-3.5 h-3.5', color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-sm font-bold">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Counselor activity — fixed colors + legend */}
      {counselorBarData.length > 0 && (
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm font-semibold mb-4 flex items-center gap-2">
            <IconBarChart className="w-4 h-4 text-primary" /> Counselor Activity
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={counselorBarData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid hsl(var(--border))' }}
                formatter={(value: number, name: string) => [
                  value,
                  name === 'reviews' ? 'Reviews Given' : 'Students Assigned',
                ]}
              />
              <Legend
                iconSize={10}
                wrapperStyle={{ fontSize: 11 }}
                formatter={(name: string) => name === 'reviews' ? 'Reviews Given' : 'Students Assigned'}
              />
              <Bar dataKey="reviews"  name="reviews"  fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="students" name="students" fill="#0ea5e9" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Counselor performance chart (rating + posts + reviews) */}
      {counselorPerfData.length > 0 && (
        <div className="rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-2 mb-1">
            <IconStar className="w-4 h-4 text-amber-500" />
            <p className="text-sm font-semibold">Counselor Performance</p>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            Rating (scaled 0–100), advice posts, and reviews per counselor
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={counselorPerfData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid hsl(var(--border))' }}
                formatter={(value: number, name: string) => {
                  if (name === 'rating')  return [`${(value / 20).toFixed(1)} / 5`, 'Avg Rating'];
                  if (name === 'posts')   return [value, 'Advice Posts'];
                  return [value, 'Reviews Given'];
                }}
              />
              <Legend
                iconSize={10}
                wrapperStyle={{ fontSize: 11 }}
                formatter={(name: string) => {
                  if (name === 'rating')  return 'Avg Rating (×20)';
                  if (name === 'posts')   return 'Advice Posts';
                  return 'Reviews Given';
                }}
              />
              <Bar dataKey="rating"  name="rating"  fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="posts"   name="posts"   fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="reviews" name="reviews" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Counselor performance table */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="px-5 py-4 border-b flex items-center gap-2">
          <IconUsers className="w-4 h-4 text-primary" />
          <p className="font-semibold text-sm">Counselor Breakdown</p>
          <span className="ml-auto text-xs text-muted-foreground">{counselors.length} counselor{counselors.length !== 1 ? 's' : ''}</span>
        </div>
        {counselors.length === 0 ? (
          <div className="p-12 text-center">
            <IconUsers className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-semibold text-muted-foreground">No counselors registered yet</p>
            <Link href="/dashboard/admin/users" className="text-xs text-primary hover:underline mt-2 inline-block">
              Create a counselor account →
            </Link>
          </div>
        ) : (
          <div className="divide-y">
            {counselors.map((c, i) => (
              <div key={c.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-secondary/30 transition-colors">
                <div className="w-7 h-7 rounded-full bg-sky-100 dark:bg-sky-900/30 flex items-center justify-center text-xs font-bold text-sky-700 dark:text-sky-300 shrink-0">
                  {i + 1}
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {c.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{c.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{c.email}</p>
                </div>
                <div className="text-center shrink-0">
                  <p className="font-bold text-sm">{c.totalReviews}</p>
                  <p className="text-[10px] text-muted-foreground">Reviews</p>
                </div>
                <div className="text-center shrink-0">
                  <p className="font-bold text-sm">{c.studentsAssigned}</p>
                  <p className="text-[10px] text-muted-foreground">Students</p>
                </div>
                <div className="text-center shrink-0">
                  <p className="font-bold text-sm">{c.advicePosts}</p>
                  <p className="text-[10px] text-muted-foreground">Posts</p>
                </div>
                <div className="shrink-0 min-w-[120px]">
                  <StarRating rating={c.avgRating} />
                  {c.ratingCount > 0 && (
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {c.ratingCount} rating{c.ratingCount !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent students */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="px-5 py-4 border-b flex items-center gap-2">
          <IconUser className="w-4 h-4 text-primary" />
          <p className="font-semibold text-sm">Recent Students</p>
          <span className="ml-auto text-xs text-muted-foreground">{recentStudents.length} shown</span>
        </div>
        {recentStudents.length === 0 ? (
          <div className="p-12 text-center">
            <IconUsers className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No students yet</p>
          </div>
        ) : (
          <div className="divide-y">
            {recentStudents.map((s) => (
              <div key={s.id} className="flex items-center gap-4 px-5 py-3 hover:bg-secondary/30 transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {s.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{s.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{s.email}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap justify-end">
                  <span className={cn(
                    'px-2 py-0.5 rounded-full text-[10px] font-medium',
                    s.onboardingCompleted
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
                  )}>
                    {s.onboardingCompleted ? 'Onboarded' : 'Pending'}
                  </span>
                  <div className="text-right shrink-0 min-w-[60px]">
                    <p className="text-xs font-bold">{s.profileCompleteness}%</p>
                    <p className="text-[10px] text-muted-foreground">Profile</p>
                  </div>
                  <div className="flex gap-2 text-[10px] text-muted-foreground shrink-0">
                    <span>{s.skillsCount} skills</span>
                    <span>{s.assessmentCount} tests</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
