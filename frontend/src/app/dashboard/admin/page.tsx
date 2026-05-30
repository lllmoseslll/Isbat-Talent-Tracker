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
  Cell,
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
    <div className={cn('rounded-[2rem] border bg-card p-8 shadow-sm transition-transform hover:-translate-y-1', bg)}>
      <div className="w-12 h-12 rounded-2xl bg-background flex items-center justify-center mb-6 shadow-sm">
        <Icon className={cn('w-6 h-6', color)} />
      </div>
      <p className="font-display font-black text-4xl tracking-tight">{value}</p>
      <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mt-2">{label}</p>
      {sub && <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 mt-2">{sub}</p>}
    </div>
  );
}

// ── Progress bar ──────────────────────────────────────────────────────────────

function ProgressBar({ value, color = 'bg-primary' }: { value: number; color?: string }) {
  return (
    <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
      <div
        className={cn('h-full rounded-full transition-all duration-1000 ease-out', color)}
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
      <div className="space-y-10 animate-fade-in">
        <div>
          <h1 className="font-display font-black text-5xl">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Platform performance overview</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-[2rem] border bg-card p-8 animate-pulse space-y-6">
              <div className="w-12 h-12 rounded-2xl bg-secondary" />
              <div className="h-10 bg-secondary rounded-xl w-3/4" />
              <div className="h-3 bg-secondary rounded-lg w-1/2" />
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

  const { overview, counselors, recentStudents, topStudentCareers, topCounselorSuggestions } = stats;

  // Charts data
  const funnelData = [
    { name: 'Total Students',  value: overview.totalStudents,     fill: '#158E65' }, // Isbat Emerald
    { name: 'Onboarded',       value: overview.studentsOnboarded, fill: '#1DA1F2' }, // Blue
    { name: 'Submitted',       value: overview.totalSelections,   fill: '#F5A623' }, // Gold
    { name: 'Have Plans',      value: overview.studentsWithPlans, fill: '#7B35E8' }, // Violet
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
    <div className="space-y-12 max-w-7xl animate-fade-in">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <IconShield className="w-5 h-5 text-rose-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">System Admin</span>
          </div>
          <h1 className="font-display font-black text-5xl tracking-tight">Platform <span className="text-primary">Pulse</span></h1>
          <p className="text-muted-foreground text-lg mt-2">Real-time performance across all nodes</p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/admin/users"
            className="px-8 py-4 rounded-2xl bg-primary text-primary-foreground text-xs font-black uppercase tracking-[0.1em] hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            Manage Users
          </Link>
          <div className="px-4 py-2 rounded-xl bg-rose-100 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
            Live Feed
          </div>
        </div>
      </div>

      {/* Overview — 6 stat cards */}
      <div>
        <h2 className="font-display font-black text-2xl mb-6">Overview</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          <StatCard
            label="Students"   value={overview.totalStudents}
            icon={IconUser}          color="text-violet-500"  bg="bg-violet-50/50 dark:bg-violet-900/10"
          />
          <StatCard
            label="Onboarded"        value={overview.studentsOnboarded}
            icon={IconCheckCircle}   color="text-primary" bg="bg-primary/10"
            sub={`${overview.onboardingRate}% rate`}
          />
          <StatCard
            label="Counselors"       value={overview.totalCounselors}
            icon={IconUsers}         color="text-sky-500"     bg="bg-sky-50/50 dark:bg-sky-900/10"
          />
          <StatCard
            label="Reviews"    value={overview.totalReviews}
            icon={IconMessage}       color="text-amber-500"   bg="bg-amber-50/50 dark:bg-amber-900/10"
          />
          <StatCard
            label="Active Plans"     value={overview.studentsWithPlans}
            icon={IconRoadmap}       color="text-indigo-500"  bg="bg-indigo-50/50 dark:bg-indigo-900/10"
            sub={`${overview.planRate}% rate`}
          />
          <StatCard
            label="Pending"  value={overview.pendingSelections}
            icon={IconClock}         color="text-rose-500"  bg="bg-rose-50/50 dark:bg-rose-900/10"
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
              <RadialBar dataKey="value" cornerRadius={4} background={{ fill: 'rgba(0,0,0,0.05)' }} />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8 }}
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
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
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
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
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

      {/* Career charts */}
      <div className="grid lg:grid-cols-2 gap-6">

        {/* Student Pulse — top career choices */}
        <div className="rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-2 mb-1">
            <IconBriefcase className="w-4 h-4 text-violet-500" />
            <p className="text-sm font-semibold">Student Pulse</p>
          </div>
          <p className="text-xs text-muted-foreground mb-4">Most-selected career paths across all students</p>
          {topStudentCareers.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={topStudentCareers}
                layout="vertical"
                margin={{ top: 0, right: 24, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} className="opacity-20" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: string) => v.length > 16 ? v.slice(0, 15) + '…' : v}
                />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  formatter={(v: number) => [v, 'Students selected']}
                />
                <Bar dataKey="count" name="count" radius={[0, 6, 6, 0]} maxBarSize={18}>
                  {topStudentCareers.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={[
                        '#7c3aed','#6366f1','#0ea5e9','#10b981',
                        '#f59e0b','#ef4444','#ec4899','#14b8a6',
                      ][idx % 8]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[280px] text-muted-foreground text-sm">
              No selection data yet
            </div>
          )}
        </div>

        {/* Counselor Network — most endorsed careers */}
        <div className="rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-2 mb-1">
            <IconUsers className="w-4 h-4 text-primary" />
            <p className="text-sm font-semibold">Counselor Network</p>
          </div>
          <p className="text-xs text-muted-foreground mb-4">Most frequently endorsed career paths by counselors</p>
          {topCounselorSuggestions.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={topCounselorSuggestions}
                layout="vertical"
                margin={{ top: 0, right: 24, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} className="opacity-20" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: string) => v.length > 16 ? v.slice(0, 15) + '…' : v}
                />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  formatter={(v: number) => [v, 'Times endorsed']}
                />
                <Bar dataKey="count" name="count" radius={[0, 6, 6, 0]} maxBarSize={18}>
                  {topCounselorSuggestions.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={[
                        '#158E65','#29C28B','#0ea5e9','#6366f1',
                        '#f59e0b','#ef4444','#ec4899','#7c3aed',
                      ][idx % 8]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[280px] text-muted-foreground text-sm">
              No review data yet
            </div>
          )}
        </div>
      </div>

      {/* Recent students compact table */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IconUser className="w-4 h-4 text-violet-500" />
            <p className="font-semibold text-sm">Recent Students</p>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Latest {recentStudents.length}</span>
        </div>
        <div className="divide-y divide-border/40 max-h-64 overflow-y-auto scrollbar-thin">
          {recentStudents.map((s) => (
            <div key={s.id} className="flex items-center gap-3 px-6 py-3 hover:bg-secondary/20 transition-all">
              <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-900/20 flex items-center justify-center text-[10px] font-black text-violet-600 shrink-0">
                {s.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-xs truncate">{s.name}</p>
                <p className="text-[10px] text-muted-foreground truncate">{s.email}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-bold">{s.profileCompleteness}%</span>
                <span className={cn(
                  'px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider',
                  s.onboardingCompleted ? 'bg-primary/10 text-primary' : 'bg-amber-100 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400',
                )}>
                  {s.onboardingCompleted ? 'Active' : 'Pending'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
