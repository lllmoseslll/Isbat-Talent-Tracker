'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import apiClient from '../../../lib/axios';
import { SelectionWithStudent, CounselorAdvice, PaginatedResponse, AdviceCategory, ApiResponse, ReviewStatus } from '../../../types';
import {
  IconUsers, IconClock, IconCheckCircle, IconArrowRight,
  IconSearch, IconBriefcase, IconMessage, IconLightbulb,
  IconPlus, IconTrash, IconEdit, IconMail, IconPhone, IconMapPin,
  IconClose, IconCheck, IconLoader, IconAlert, IconInfo,
  IconDollar, IconZap, IconTrendingUp, IconStar, IconArrowLeft,
} from '../../../lib/icons';
import { cn, formatDate, formatCurrency } from '../../../lib/utils';

// ── Counselor: Review Queue page content ─────────────────────────────────────

// ── Review Queue Tab ──────────────────────────────────────────────────────────

const STATUS_TABS = [
  { label: 'All',      value: '' },
  { label: 'Pending',  value: 'pending' },
  { label: 'Reviewed', value: 'reviewed' },
];

function ReviewBadge({ reviews }: { reviews: { status: string }[] }) {
  if (reviews.length === 0) {
    return (
      <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs font-medium flex items-center gap-1 shrink-0">
        <IconClock className="w-3 h-3" /> Pending
      </span>
    );
  }
  const configs: Record<string, string> = {
    approved: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300',
    modified: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
    expanded: 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300',
  };
  const last = reviews[reviews.length - 1];
  return (
    <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 shrink-0', configs[last.status] ?? configs.approved)}>
      <IconCheckCircle className="w-3 h-3" />
      {last.status.charAt(0).toUpperCase() + last.status.slice(1)}
    </span>
  );
}

function ReviewQueueTab() {
  const [tab, setTab]       = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage]     = useState(1);
  const LIMIT = 10;

  const { data, isLoading } = useQuery({
    queryKey: ['counselorQueue', tab, search, page],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: String(LIMIT), page: String(page), ...(tab ? { status: tab } : {}), ...(search ? { search } : {}) });
      const res = await apiClient.get<{ data: SelectionWithStudent[]; meta: { total: number; totalPages: number; page: number } }>(`/workflow/selections?${params}`);
      return res.data;
    },
    refetchInterval: 30_000,
  });

  const { data: pendingCount } = useQuery({
    queryKey: ['pendingCount'],
    queryFn: async () => {
      const res = await apiClient.get<{ meta: { total: number } }>('/workflow/selections?status=pending&limit=1');
      return res.data.meta.total;
    },
    refetchInterval: 15_000,
  });

  const { data: reviewedCount } = useQuery({
    queryKey: ['reviewedCount'],
    queryFn: async () => {
      const res = await apiClient.get<{ meta: { total: number } }>('/workflow/selections?status=reviewed&limit=1');
      return res.data.meta.total;
    },
    refetchInterval: 15_000,
  });

  const selections = data?.data ?? [];
  const meta       = data?.meta;

  return (
    <div className="space-y-6">
      {/* How it works */}
      <div className="rounded-2xl border border-blue-200 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/20 p-4 text-sm">
        <p className="font-semibold text-blue-800 dark:text-blue-200 mb-1.5">How this works</p>
        <div className="flex flex-col sm:flex-row gap-2 text-blue-700 dark:text-blue-300">
          {['① Student completes assessments and gets AI recommendations', '② Student selects careers they are interested in', '③ You review their profile + selection here and provide guidance'].map((s) => (
            <div key={s} className="flex items-start gap-1.5 flex-1 text-xs"><span>{s}</span></div>
          ))}
        </div>
      </div>

      {/* Live stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Submissions', value: meta?.total ?? '—',   icon: IconUsers,       color: 'text-blue-500',    bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Pending Review',    value: pendingCount  ?? '—', icon: IconClock,       color: 'text-amber-500',   bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Reviewed',          value: reviewedCount ?? '—', icon: IconCheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`rounded-2xl border ${bg} p-4`}>
            <Icon className={`w-5 h-5 ${color} mb-2`} />
            <p className="font-display text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-1.5 bg-secondary rounded-xl p-1">
          {STATUS_TABS.map((t) => (
            <button key={t.value} onClick={() => { setTab(t.value); setPage(1); }}
              className={cn('px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                tab === t.value ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-[200px]">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by student name or email…"
            className="w-full pl-9 pr-4 py-2 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary" />
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="rounded-2xl border bg-card p-5 animate-pulse h-24" />)}</div>
      ) : selections.length === 0 ? (
        <div className="rounded-2xl border bg-card p-16 text-center">
          <IconMessage className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="font-semibold text-lg">
            {tab === 'pending' ? 'No pending reviews' : tab === 'reviewed' ? 'No reviewed submissions yet' : 'Queue is empty'}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {tab === '' ? 'Students will appear here once they submit their career selections.' : 'Try changing the filter above.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {selections.map((sel) => {
            const careers    = Array.isArray(sel.selectedCareers) ? sel.selectedCareers : [];
            const isReviewed = sel.reviews.length > 0;
            return (
              <div key={sel.id} className={cn('rounded-2xl border bg-card p-5 transition-all', !isReviewed ? 'hover:shadow-md hover:border-primary/30' : 'opacity-80')}>
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-full bg-gradient-artistic flex items-center justify-center text-sm font-bold text-white shrink-0">
                    {sel.student.firstName[0]}{sel.student.lastName[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <p className="font-semibold">{sel.student.firstName} {sel.student.lastName}</p>
                        <p className="text-xs text-muted-foreground">{sel.student.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <ReviewBadge reviews={sel.reviews} />
                        <Link
                          href={`/dashboard/counselor/reviews/${sel.id}`}
                          className={cn('px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5',
                            isReviewed ? 'bg-secondary text-foreground hover:bg-secondary/70' : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-artistic')}
                        >
                          {isReviewed ? 'View Review' : 'Review Now'} <IconArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                    {careers.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {careers.slice(0, 4).map((c, i) => (
                          <span key={i} className="px-2.5 py-1 rounded-lg bg-secondary text-xs font-medium flex items-center gap-1">
                            <IconBriefcase className="w-3 h-3 text-primary shrink-0" />{c.careerTitle}
                            <span className="text-muted-foreground ml-1">{c.compatibilityScore}%</span>
                          </span>
                        ))}
                        {careers.length > 4 && <span className="px-2 py-1 rounded-lg bg-secondary text-xs text-muted-foreground">+{careers.length - 4} more</span>}
                      </div>
                    )}
                    {sel.note && <p className="text-xs text-muted-foreground mt-2 italic">&ldquo;{sel.note}&rdquo;</p>}
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-muted-foreground">
                        Submitted {new Date(sel.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="text-xs text-muted-foreground">Rec v{sel.recommendation.version}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button onClick={() => setPage((p) => p - 1)} disabled={page === 1}
            className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-secondary transition-colors">← Prev</button>
          <span className="text-sm text-muted-foreground">Page {page} of {meta.totalPages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page === meta.totalPages}
            className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-secondary transition-colors">Next →</button>
        </div>
      )}
    </div>
  );
}

// ── Career Advice Tab ─────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<string, { label: string; color: string; stripe: string }> = {
  'general':           { label: 'General',           color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',              stripe: 'bg-gray-400' },
  'career-path':       { label: 'Career Path',       color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',            stripe: 'bg-blue-500' },
  'skill-development': { label: 'Skill Development', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', stripe: 'bg-emerald-500' },
  'study-tips':        { label: 'Study Tips',        color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',        stripe: 'bg-amber-500' },
  'motivation':        { label: 'Motivation',        color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',    stripe: 'bg-purple-500' },
  'further-education': { label: 'Further Education', color: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',            stripe: 'bg-rose-500' },
};
const CATEGORIES = Object.entries(CATEGORY_CONFIG).map(([value, { label }]) => ({ value, label }));

interface AdviceForm { title: string; content: string; category: AdviceCategory; contactEmail: string; contactPhone: string; contactOffice: string; }
const BLANK_FORM: AdviceForm = { title: '', content: '', category: 'general', contactEmail: '', contactPhone: '', contactOffice: '' };

function CareerAdviceTab() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm]       = useState(false);
  const [form, setForm]               = useState<AdviceForm>(BLANK_FORM);
  const [editingId, setEditingId]     = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['myAdvice'],
    queryFn: async () => { const res = await apiClient.get<PaginatedResponse<CounselorAdvice>>('/advice/mine'); return res.data; },
    refetchInterval: 60_000,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = { title: form.title, content: form.content, category: form.category, isPublic: true, contactEmail: form.contactEmail || undefined, contactPhone: form.contactPhone || undefined, contactOffice: form.contactOffice || undefined };
      if (editingId) { const res = await apiClient.put(`/advice/${editingId}`, payload); return res.data; }
      const res = await apiClient.post('/advice', payload); return res.data;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['myAdvice'] }); setForm(BLANK_FORM); setShowForm(false); setEditingId(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await apiClient.delete(`/advice/${id}`); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['myAdvice'] }),
  });

  function startEdit(advice: CounselorAdvice) {
    setForm({ title: advice.title, content: advice.content, category: advice.category, contactEmail: advice.contactEmail ?? '', contactPhone: advice.contactPhone ?? '', contactOffice: advice.contactOffice ?? '' });
    setEditingId(advice.id); setShowForm(true);
  }

  const adviceList = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 p-4 text-sm">
        <p className="font-semibold text-emerald-800 dark:text-emerald-200 mb-1">General Career Advice</p>
        <p className="text-emerald-700 dark:text-emerald-300 text-xs">Post advice visible to all students. Your name and role appear with each post. Students find it in their Career Advice section.</p>
      </div>

      {showForm ? (
        <div className="rounded-2xl border-l-4 border-l-primary border border-border bg-card p-6 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-base flex items-center gap-2"><IconLightbulb className="w-4 h-4 text-primary" />{editingId ? 'Edit Advice Post' : 'New Advice Post'}</p>
            <button onClick={() => { setForm(BLANK_FORM); setShowForm(false); setEditingId(null); }} className="text-muted-foreground hover:text-foreground"><IconClose className="w-4 h-4" /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Title *</label>
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Top skills to build before applying for tech jobs" className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Category *</label>
              <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as AdviceCategory }))} className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary cursor-pointer">
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Contact Email (optional)</label>
              <div className="relative"><IconMail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" /><input value={form.contactEmail} onChange={(e) => setForm((f) => ({ ...f, contactEmail: e.target.value }))} placeholder="your@email.com" type="email" className="w-full pl-9 pr-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary" /></div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Phone (optional)</label>
              <div className="relative"><IconPhone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" /><input value={form.contactPhone} onChange={(e) => setForm((f) => ({ ...f, contactPhone: e.target.value }))} placeholder="+1 (555) 000-0000" className="w-full pl-9 pr-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary" /></div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Office (optional)</label>
              <div className="relative"><IconMapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" /><input value={form.contactOffice} onChange={(e) => setForm((f) => ({ ...f, contactOffice: e.target.value }))} placeholder="Room 204, Block B" className="w-full pl-9 pr-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary" /></div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Content *</label>
              <textarea value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} placeholder="Share your guidance, tips, or career insights with students…" rows={5} className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary resize-none" />
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button onClick={() => { setForm(BLANK_FORM); setShowForm(false); setEditingId(null); }} className="px-4 py-2 rounded-xl border text-sm font-medium hover:bg-secondary transition-colors">Cancel</button>
            <button onClick={() => saveMutation.mutate()} disabled={!form.title.trim() || !form.content.trim() || saveMutation.isPending} className="flex items-center gap-2 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50 hover:bg-primary/90 transition-colors">
              <IconCheck className="w-4 h-4" />{saveMutation.isPending ? 'Saving…' : editingId ? 'Update Post' : 'Publish Advice'}
            </button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-5 py-3 rounded-2xl border-2 border-dashed border-primary/40 text-sm font-medium text-primary hover:bg-primary/5 hover:border-primary/60 transition-all w-full justify-center">
          <IconPlus className="w-4 h-4" /> Post New Career Advice
        </button>
      )}

      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">Your Posts ({data?.meta.total ?? 0})</p>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="rounded-2xl border bg-card p-5 animate-pulse h-32" />)}
          </div>
        ) : adviceList.length === 0 ? (
          <div className="rounded-2xl border bg-card p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-4"><IconLightbulb className="w-7 h-7 text-emerald-500" /></div>
            <p className="font-semibold mb-1">No advice posted yet</p>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">Share career insights — your posts appear in students' Career Advice section.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {adviceList.map((advice) => {
              const cat = CATEGORY_CONFIG[advice.category] ?? CATEGORY_CONFIG.general;
              return (
                <div key={advice.id} className="group relative flex flex-col h-full rounded-2xl border bg-card hover:border-primary/40 hover:shadow-sm transition-all duration-200 overflow-hidden">
                  <div className={cn('h-1 w-full shrink-0', cat.stripe)} />
                  <div className="p-5 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-3">
                      <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider', cat.color)}>
                        {cat.label}
                      </span>
                      <div className="flex items-center gap-1">
                        <button onClick={() => startEdit(advice)} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" title="Edit"><IconEdit className="w-3.5 h-3.5" /></button>
                        <button onClick={() => deleteMutation.mutate(advice.id)} disabled={deleteMutation.isPending} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title="Delete"><IconTrash className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>

                    <h3 className="font-semibold text-sm mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                      {advice.title}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-4 flex-1">
                      {advice.content}
                    </p>

                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-border/60">
                      <span className="text-[10px] text-muted-foreground">{formatDate(advice.createdAt)}</span>
                      <span className="text-[10px] font-medium text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        Manage <IconArrowRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

const MAIN_TABS = [
  { label: 'Review Queue',  value: 'queue' },
  { label: 'Career Advice', value: 'advice' },
];

export default function CounselorQueuePage() {
  const [activeTab, setActiveTab]     = useState<'queue' | 'advice'>('queue');

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link href="/dashboard" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 mb-2">
            <IconArrowLeft className="w-3 h-3" /> Back to Dashboard
          </Link>
          <h1 className="font-display text-3xl font-bold">Counselor Queue</h1>
          <p className="text-muted-foreground mt-1">Review student submissions and share career guidance</p>
        </div>

        <div className="flex gap-1.5 bg-secondary rounded-xl p-1 w-fit">
          {MAIN_TABS.map((t) => (
            <button key={t.value} onClick={() => setActiveTab(t.value as 'queue' | 'advice')}
              className={cn('px-4 py-2 rounded-lg text-sm font-medium transition-all',
                activeTab === t.value ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'queue'  && <ReviewQueueTab />}
      {activeTab === 'advice' && <CareerAdviceTab />}
    </div>
  );
}
