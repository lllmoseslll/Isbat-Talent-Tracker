'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  IconSearch, IconFilter, IconDollar, IconBriefcase, IconTrendingUp,
  IconClose, IconChevronRight, IconTarget, IconGradCap, IconLoader,
  IconCheckCircle, IconBookOpen, IconAward,
} from '../../../lib/icons';
import apiClient from '../../../lib/axios';
import { PaginatedResponse, Career, ApiResponse } from '../../../types';
import { formatCurrency, cn } from '../../../lib/utils';
import Link from 'next/link';
import { useAuthStore } from '../../../stores/auth.store';

const outlookConfig = {
  high_demand: { label: 'High Demand', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' },
  growing:     { label: 'Growing',     color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' },
  stable:      { label: 'Stable',      color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  declining:   { label: 'Declining',   color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
};

const industryIcons: Record<string, string> = {
  'Technology': '💻', 'Healthcare': '🏥', 'Engineering': '⚙️',
  'Finance & Banking': '💰', 'Education': '🎓', 'Design & Creative': '🎨',
  'Marketing & Advertising': '📣',
};

// ── Career Detail Modal ───────────────────────────────────────────────────────

function CareerDetailModal({ slug, onClose }: { slug: string; onClose: () => void }) {
  const { user } = useAuthStore();
  const isStudent = user?.role === 'student';

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', handler); document.body.style.overflow = ''; };
  }, [onClose]);

  const { data: career, isLoading, error } = useQuery({
    queryKey: ['career', slug],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<Career>>(`/careers/${slug}`);
      return res.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const outlook = career ? (outlookConfig[career.jobOutlook] ?? outlookConfig.stable) : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-6 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-4xl bg-background rounded-3xl border shadow-artistic-lg animate-fade-in-scale overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-card">
          <p className="text-sm text-muted-foreground">Career Details</p>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto max-h-[80vh] p-6 space-y-6">
          {isLoading && (
            <div className="flex items-center justify-center py-20 gap-3">
              <IconLoader className="w-6 h-6 animate-spin text-primary" />
              <p className="text-muted-foreground">Loading career details…</p>
            </div>
          )}

          {(error || (!isLoading && !career)) && (
            <div className="text-center py-16">
              <p className="text-muted-foreground">Career not found.</p>
            </div>
          )}

          {career && (
            <>
              {/* Career header */}
              <div className="rounded-2xl border bg-card p-6">
                <div className="flex items-start justify-between flex-wrap gap-4 mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 text-2xl">
                      {industryIcons[career.industry] ?? '🏢'}
                    </div>
                    <div>
                      <h1 className="font-display text-2xl font-bold">{career.title}</h1>
                      <p className="text-muted-foreground">{career.industry}{career.subIndustry ? ` · ${career.subIndustry}` : ''}</p>
                    </div>
                  </div>
                  <span className={cn('px-3 py-1.5 rounded-full text-sm font-medium shrink-0', outlook!.color)}>
                    {outlook!.label}
                  </span>
                </div>

                <p className="text-muted-foreground leading-relaxed">{career.description}</p>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-5">
                  <div className="flex items-center gap-2 text-sm">
                    <IconDollar className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Salary Range</p>
                      <p className="font-medium">{formatCurrency(career.salaryMin)} – {formatCurrency(career.salaryMax)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <IconGradCap className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Education</p>
                      <p className="font-medium capitalize">{career.educationLevel.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <IconTrendingUp className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Job Outlook</p>
                      <p className="font-medium">{outlook!.label}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {career.requiredSkills.length > 0 && (
                  <div className="rounded-2xl border bg-card p-5">
                    <h2 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                      <IconCheckCircle className="w-4 h-4 text-primary" /> Required Skills
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {career.requiredSkills.map((s) => <span key={s} className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">{s}</span>)}
                    </div>
                  </div>
                )}

                {career.preferredSkills.length > 0 && (
                  <div className="rounded-2xl border bg-card p-5">
                    <h2 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                      <IconCheckCircle className="w-4 h-4 text-muted-foreground" /> Preferred Skills
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {career.preferredSkills.map((s) => <span key={s} className="px-2.5 py-1 rounded-full bg-secondary text-xs">{s}</span>)}
                    </div>
                  </div>
                )}

                {career.keyResponsibilities.length > 0 && (
                  <div className="rounded-2xl border bg-card p-5">
                    <h2 className="font-semibold mb-3 text-sm">Key Responsibilities</h2>
                    <ul className="space-y-1.5">
                      {career.keyResponsibilities.map((r, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />{r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {career.personalityTraits.length > 0 && (
                  <div className="rounded-2xl border bg-card p-5">
                    <h2 className="font-semibold mb-3 text-sm">Best Suited For</h2>
                    <div className="flex flex-wrap gap-1.5">
                      {career.personalityTraits.map((t) => <span key={t} className="px-2.5 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs">{t}</span>)}
                    </div>
                  </div>
                )}

                {career.recommendedSubjects.length > 0 && (
                  <div className="rounded-2xl border bg-card p-5">
                    <h2 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                      <IconBookOpen className="w-4 h-4 text-primary" /> Recommended Subjects
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {career.recommendedSubjects.map((s) => <span key={s} className="px-2.5 py-1 rounded-full bg-secondary text-xs">{s}</span>)}
                    </div>
                  </div>
                )}

                {career.certifications.length > 0 && (
                  <div className="rounded-2xl border bg-card p-5">
                    <h2 className="font-semibold mb-3 flex items-center gap-2 text-sm">
                      <IconAward className="w-4 h-4 text-primary" /> Certifications
                    </h2>
                    <ul className="space-y-1.5">
                      {career.certifications.map((c, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                          <IconCheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />{c}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Career pathways */}
              {career.pathways && career.pathways.length > 0 && (
                <div className="rounded-2xl border bg-card p-5">
                  <h2 className="font-semibold mb-4 text-sm">Career Pathway</h2>
                  <div className="flex items-start gap-0 overflow-x-auto pb-2">
                    {career.pathways.map((step, i) => (
                      <div key={step.id} className="flex items-start shrink-0">
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">{i + 1}</div>
                          <div className="w-px h-4 bg-border" />
                        </div>
                        <div className="ml-3 mr-6 min-w-[140px] pb-4">
                          <p className="font-medium text-sm">{step.title}</p>
                          <p className="text-xs text-primary mt-0.5">{step.yearsOfExperience}</p>
                          {step.description && <p className="text-xs text-muted-foreground mt-1">{step.description}</p>}
                        </div>
                        {i < career.pathways!.length - 1 && <IconChevronRight className="w-4 h-4 text-muted-foreground mt-2 shrink-0 -ml-4 mr-2" />}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Student-only CTA */}
              {isStudent && (
                <div className="flex items-center justify-end pt-2">
                  <Link
                    href="/dashboard/recommendations"
                    onClick={onClose}
                    className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
                  >
                    See My Career Matches <IconChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Career Card ───────────────────────────────────────────────────────────────

function CareerCard({ career, onSelect }: { career: Career; onSelect: (slug: string) => void }) {
  const outlook = outlookConfig[career.jobOutlook as keyof typeof outlookConfig] ?? outlookConfig.stable;
  const emoji   = industryIcons[career.industry] ?? '🏢';

  return (
    <button onClick={() => onSelect(career.slug)} className="group block h-full w-full text-left">
      <div className="rounded-2xl border bg-card p-5 h-full flex flex-col hover:shadow-md hover:border-primary/40 transition-all duration-200 group-hover:-translate-y-0.5">
        <div className="flex items-start justify-between mb-3">
          <div className="w-11 h-11 rounded-xl bg-primary/8 flex items-center justify-center text-xl">{emoji}</div>
          <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium shrink-0', outlook.color)}>{outlook.label}</span>
        </div>
        <h3 className="font-semibold text-base mb-0.5 group-hover:text-primary transition-colors line-clamp-1">{career.title}</h3>
        <p className="text-xs text-muted-foreground mb-2">{career.industry}</p>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
          <IconDollar className="w-3 h-3 shrink-0" />
          <span>{formatCurrency(career.salaryMin)} – {formatCurrency(career.salaryMax)} / yr</span>
        </div>
        {career.requiredSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-auto">
            {career.requiredSkills.slice(0, 3).map((skill) => <span key={skill} className="px-2 py-0.5 bg-secondary text-xs rounded-full">{skill}</span>)}
            {career.requiredSkills.length > 3 && <span className="px-2 py-0.5 bg-secondary text-xs rounded-full text-muted-foreground">+{career.requiredSkills.length - 3}</span>}
          </div>
        )}
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <IconGradCap className="w-3 h-3" />
            <span className="capitalize">{career.educationLevel.replace('_', ' ')}</span>
          </div>
          <span className="flex items-center gap-0.5 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
            View <IconChevronRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </button>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-2xl border bg-card p-5 animate-pulse space-y-3">
      <div className="flex justify-between"><div className="w-11 h-11 rounded-xl bg-secondary" /><div className="w-20 h-6 rounded-full bg-secondary" /></div>
      <div className="h-4 bg-secondary rounded w-3/4" /><div className="h-3 bg-secondary rounded w-1/2" /><div className="h-3 bg-secondary rounded w-2/3" />
      <div className="flex gap-1.5 pt-1"><div className="h-5 w-16 bg-secondary rounded-full" /><div className="h-5 w-16 bg-secondary rounded-full" /></div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function DashboardCareersPage() {
  const { user } = useAuthStore();
  const isStudent = user?.role === 'student';

  const [search, setSearch]         = useState('');
  const [industry, setIndustry]     = useState('');
  const [outlook, setOutlook]       = useState('');
  const [page, setPage]             = useState(1);
  const [selectedSlug, setSlug]     = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['careers', search, industry, outlook, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '12' });
      if (search)   params.set('search', search);
      if (industry) params.set('industry', industry);
      if (outlook)  params.set('outlook', outlook);
      const res = await apiClient.get<PaginatedResponse<Career>>(`/careers?${params}`);
      return res.data;
    },
    placeholderData: (prev) => prev,
  });

  const { data: industries } = useQuery({
    queryKey: ['careerIndustries'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<string[]>>('/careers/industries');
      return res.data.data;
    },
    staleTime: 10 * 60 * 1000,
  });

  const hasFilters = !!(search || industry || outlook);
  const clearAll   = () => { setSearch(''); setIndustry(''); setOutlook(''); setPage(1); };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
          <IconTrendingUp className="w-4 h-4" /><span>Career Explorer</span>
        </div>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold">Explore Careers</h1>
            <p className="text-muted-foreground mt-0.5">
              {data?.meta.total ? `${data.meta.total} careers` : 'Browse'} across all industries — find what fits you
            </p>
          </div>
        </div>
      </div>

      {/* Search + filters */}
      <div className="rounded-2xl border bg-card p-4 space-y-3">
        <div className="relative">
          <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by title, industry, or skill…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary transition-shadow" />
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><IconFilter className="w-3.5 h-3.5" /> Filters:</div>
          <select value={industry} onChange={(e) => { setIndustry(e.target.value); setPage(1); }} className="px-3 py-1.5 rounded-lg border text-xs bg-background outline-none focus:ring-2 focus:ring-primary cursor-pointer">
            <option value="">All Industries</option>
            {industries?.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
          </select>
          <select value={outlook} onChange={(e) => { setOutlook(e.target.value); setPage(1); }} className="px-3 py-1.5 rounded-lg border text-xs bg-background outline-none focus:ring-2 focus:ring-primary cursor-pointer">
            <option value="">All Outlooks</option>
            <option value="high_demand">High Demand</option>
            <option value="growing">Growing</option>
            <option value="stable">Stable</option>
            <option value="declining">Declining</option>
          </select>
          {hasFilters && <button onClick={clearAll} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"><IconClose className="w-3 h-3" /> Clear all</button>}
          {data && <span className="ml-auto text-xs text-muted-foreground">{data.meta.total} result{data.meta.total !== 1 ? 's' : ''}</span>}
        </div>
      </div>

      {/* Outlook chips */}
      <div className="flex gap-2 flex-wrap">
        {[{ value: '', label: 'All' }, { value: 'high_demand', label: '🔥 High Demand' }, { value: 'growing', label: '📈 Growing' }, { value: 'stable', label: '⚖️ Stable' }].map((opt) => (
          <button key={opt.value} onClick={() => { setOutlook(opt.value); setPage(1); }}
            className={cn('px-3 py-1.5 rounded-full text-xs font-medium border transition-colors',
              outlook === opt.value ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground')}>
            {opt.label}
          </button>
        ))}
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">{Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : data?.data.length === 0 ? (
        <div className="rounded-2xl border bg-card p-16 text-center">
          <IconBriefcase className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="font-semibold text-lg">No careers found</p>
          <p className="text-muted-foreground text-sm mt-1">Try different search terms or filters</p>
          <button onClick={clearAll} className="mt-4 text-sm text-primary hover:underline">Clear filters</button>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {data?.data.map((career) => <CareerCard key={career.id} career={career} onSelect={setSlug} />)}
          </div>
          {data && data.meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button onClick={() => setPage((p) => p - 1)} disabled={!data.meta.hasPrevPage} className="px-4 py-2 rounded-xl border text-sm font-medium disabled:opacity-40 hover:bg-secondary transition-colors flex items-center gap-1.5">← Previous</button>
              <div className="flex gap-1">
                {Array.from({ length: Math.min(data.meta.totalPages, 7) }, (_, i) => i + 1).map((n) => (
                  <button key={n} onClick={() => setPage(n)} className={cn('w-8 h-8 rounded-lg text-sm font-medium transition-colors', n === data.meta.page ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary text-muted-foreground')}>{n}</button>
                ))}
              </div>
              <button onClick={() => setPage((p) => p + 1)} disabled={!data.meta.hasNextPage} className="px-4 py-2 rounded-xl border text-sm font-medium disabled:opacity-40 hover:bg-secondary transition-colors flex items-center gap-1.5">Next →</button>
            </div>
          )}
        </>
      )}

      {/* Student-only recommendations CTA */}
      {isStudent && (
        <div className="rounded-2xl border bg-primary/5 border-primary/20 p-5 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <IconTarget className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm">Want personalised career matches?</p>
              <p className="text-xs text-muted-foreground">Complete your assessments and get AI-powered recommendations</p>
            </div>
          </div>
          <Link href="/dashboard/recommendations" className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
            View My Matches
          </Link>
        </div>
      )}

      {/* Career detail modal */}
      {selectedSlug && <CareerDetailModal slug={selectedSlug} onClose={() => setSlug(null)} />}
    </div>
  );
}
