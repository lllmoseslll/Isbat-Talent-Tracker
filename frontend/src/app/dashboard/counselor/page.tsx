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
  IconDollar, IconZap, IconTrendingUp, IconStar,
} from '../../../lib/icons';
import { cn, formatDate, formatCurrency } from '../../../lib/utils';

// ── Inline types for review ───────────────────────────────────────────────────

interface SelectedCareerItem {
  careerId: string; careerTitle: string; compatibilityScore: number;
  industry?: string; jobOutlook?: string; salaryMin?: number; salaryMax?: number;
}
interface DetailSelection {
  id: string; selectedCareers: SelectedCareerItem[]; note?: string; createdAt: string;
  student: {
    id: string; firstName: string; lastName: string; email: string;
    studentProfile?: {
      bio?: string; interests: string[]; careerGoals: string[]; overallGPA?: number;
      institution?: string; gradeLevel?: string;
      skills: { name: string; proficiencyLevel: string }[];
      academicRecords: { subject: string; grade: string; year: number }[];
    };
  };
  recommendation: {
    id: string; version: number; overallInsights: string[];
    strengthAreas: string[]; developmentAreas: string[];
  };
  reviews: {
    id: string; status: ReviewStatus; feedback: string;
    expandedAdvice?: string; planOutline?: string;
    modifiedCareers?: SelectedCareerItem[];
    createdAt: string;
    counselor: { id: string; firstName: string; lastName: string };
  }[];
}

const STATUS_OPTIONS: { value: ReviewStatus; label: string; desc: string; color: string; activeColor: string }[] = [
  { value: 'approved', label: 'Approve',  desc: 'The selected careers look great — proceed as chosen.',     color: 'border-emerald-300', activeColor: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300' },
  { value: 'modified', label: 'Modify',   desc: 'Suggest changes to which careers to focus on.',             color: 'border-blue-300',    activeColor: 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' },
  { value: 'expanded', label: 'Expand',   desc: 'The selections are good, with additional guidance added.',  color: 'border-violet-300',  activeColor: 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300' },
];

const outlookColor: Record<string, string> = {
  high_demand: 'bg-emerald-100 text-emerald-700', growing: 'bg-blue-100 text-blue-700',
  stable: 'bg-gray-100 text-gray-700', declining: 'bg-red-100 text-red-700',
};

// ── Review Modal ──────────────────────────────────────────────────────────────

function ReviewModal({ selectionId, onClose }: { selectionId: string; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [status, setStatus]           = useState<ReviewStatus>('approved');
  const [feedback, setFeedback]       = useState('');
  const [expandedAdvice, setExpanded] = useState('');
  const [planOutline, setPlan]        = useState('');
  const [modifyMode, setModifyMode]   = useState(false);
  const [modifiedIds, setModified]    = useState<Set<string>>(new Set());

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', handler); document.body.style.overflow = ''; };
  }, [onClose]);

  const { data: selection, isLoading } = useQuery({
    queryKey: ['selectionDetail', selectionId],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<DetailSelection>>(`/workflow/selections/${selectionId}`);
      return res.data.data;
    },
  });

  const submitReview = useMutation({
    mutationFn: async () => {
      const selectedCareers = selection?.selectedCareers ?? [];
      const modifiedCareers = modifyMode ? selectedCareers.filter((c) => modifiedIds.has(c.careerId)) : undefined;
      await apiClient.post(`/workflow/selections/${selectionId}/review`, {
        status, feedback: feedback.trim(),
        expandedAdvice: expandedAdvice.trim() || undefined,
        planOutline: planOutline.trim() || undefined,
        modifiedCareers,
      });
    },
    onSuccess: () => {
      // Force immediate refetch so stats and list update without delay
      queryClient.refetchQueries({ queryKey: ['counselorQueue'] });
      queryClient.refetchQueries({ queryKey: ['pendingCount'] });
      queryClient.refetchQueries({ queryKey: ['reviewedCount'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
      onClose();
    },
  });

  const toggleModified = (careerId: string) => {
    setModified((prev) => { const n = new Set(prev); n.has(careerId) ? n.delete(careerId) : n.add(careerId); return n; });
  };

  const { student, recommendation, reviews } = selection ?? {};
  const profile         = student?.studentProfile;
  const careers         = Array.isArray(selection?.selectedCareers) ? selection!.selectedCareers : [];
  const alreadyReviewed = (reviews?.length ?? 0) > 0;
  const lastReview      = reviews?.[reviews.length - 1];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-6 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-7xl bg-background rounded-3xl border shadow-artistic-lg animate-fade-in-scale overflow-hidden">

        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-card">
          <div>
            {isLoading ? (
              <div className="h-6 w-48 bg-secondary animate-pulse rounded" />
            ) : (
              <h2 className="font-display font-bold text-xl">
                Review: {student?.firstName} {student?.lastName}
              </h2>
            )}
            {selection && (
              <p className="text-xs text-muted-foreground mt-0.5">
                Submitted {new Date(selection.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                {' · '}Rec v{recommendation?.version}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {alreadyReviewed && (
              <span className="px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
                <IconCheckCircle className="w-3.5 h-3.5" /> Already Reviewed
              </span>
            )}
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
              <IconClose className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal body */}
        {isLoading ? (
          <div className="flex items-center justify-center py-24 gap-3">
            <IconLoader className="w-6 h-6 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading student profile…</p>
          </div>
        ) : !selection ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <IconAlert className="w-12 h-12 text-destructive" />
            <p className="font-semibold">Selection not found</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_1fr_1fr] gap-0 divide-y lg:divide-y-0 lg:divide-x">

            {/* ── Column 1: Student Profile ───────────────────────────────────── */}
            <div className="space-y-4 p-6 overflow-y-auto max-h-[75vh]">
              <h3 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wide">Student Profile</h3>

              <div className="rounded-2xl border bg-card p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-artistic flex items-center justify-center text-sm font-bold text-white shrink-0">
                    {student!.firstName[0]}{student!.lastName[0]}
                  </div>
                  <div>
                    <p className="font-semibold">{student!.firstName} {student!.lastName}</p>
                    <p className="text-xs text-muted-foreground">{student!.email}</p>
                    {profile?.institution && (
                      <p className="text-xs text-muted-foreground">{profile.institution}{profile.gradeLevel ? ` · ${profile.gradeLevel}` : ''}</p>
                    )}
                  </div>
                </div>
                {profile?.overallGPA && (
                  <div className="flex items-center gap-2 text-sm">
                    <IconStar className="w-4 h-4 text-amber-500" />
                    <span className="font-medium">GPA: {profile.overallGPA.toFixed(2)}</span>
                  </div>
                )}
                {profile?.bio && <p className="text-sm text-muted-foreground leading-relaxed">{profile.bio}</p>}
              </div>

              {profile?.interests && profile.interests.length > 0 && (
                <div className="rounded-2xl border bg-card p-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Interests</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.interests.map((i) => (
                      <span key={i} className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">{i}</span>
                    ))}
                  </div>
                </div>
              )}

              {profile?.careerGoals && profile.careerGoals.length > 0 && (
                <div className="rounded-2xl border bg-card p-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Career Goals</p>
                  <ul className="space-y-1">
                    {profile.careerGoals.map((g, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />{g}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {profile?.skills && profile.skills.length > 0 && (
                <div className="rounded-2xl border bg-card p-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Skills ({profile.skills.length})</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.slice(0, 12).map((s, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-lg bg-secondary text-xs">{s.name}</span>
                    ))}
                  </div>
                </div>
              )}

              {recommendation!.strengthAreas.length > 0 && (
                <div className="rounded-2xl border bg-card p-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
                    <IconTrendingUp className="w-3 h-3" /> AI Strengths
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {recommendation!.strengthAreas.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 text-xs">{s}</span>
                    ))}
                  </div>
                  {recommendation!.developmentAreas.length > 0 && (
                    <div className="mt-2 pt-2 border-t">
                      <p className="text-[10px] text-muted-foreground mb-1.5">Development Areas</p>
                      <div className="flex flex-wrap gap-1.5">
                        {recommendation!.developmentAreas.map((d) => (
                          <span key={d} className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 text-xs">{d}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ── Column 2: Selected Careers ──────────────────────────────────── */}
            <div className="space-y-4 p-6 overflow-y-auto max-h-[75vh]">
              <h3 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                Selected Careers ({careers.length})
              </h3>

              {selection.note && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-900/20 p-3 text-sm">
                  <p className="font-semibold text-blue-700 dark:text-blue-300 flex items-center gap-1 mb-1">
                    <IconInfo className="w-3.5 h-3.5" /> Student Note
                  </p>
                  <p className="text-blue-600 dark:text-blue-400">{selection.note}</p>
                </div>
              )}

              {modifyMode && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-900/20 p-3 text-xs text-blue-700 dark:text-blue-300">
                  <p className="font-semibold mb-1 flex items-center gap-1"><IconInfo className="w-3.5 h-3.5" /> Modify Mode</p>
                  <p>Check the careers to keep in the modified plan.</p>
                </div>
              )}

              <div className="space-y-3">
                {careers.map((c) => (
                  <div
                    key={c.careerId}
                    className={cn(
                      'rounded-2xl border bg-card p-4 transition-all',
                      modifyMode && modifiedIds.has(c.careerId) && 'border-primary/60 bg-primary/5',
                      modifyMode && !modifiedIds.has(c.careerId) && 'opacity-50',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {modifyMode && (
                        <button
                          onClick={() => toggleModified(c.careerId)}
                          className={cn(
                            'w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all',
                            modifiedIds.has(c.careerId) ? 'bg-primary border-primary text-white' : 'border-border',
                          )}
                        >
                          {modifiedIds.has(c.careerId) && <IconCheck className="w-3 h-3" />}
                        </button>
                      )}
                      <div className="w-10 h-10 rounded-xl bg-gradient-artistic flex items-center justify-center shrink-0">
                        <IconBriefcase className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{c.careerTitle}</p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          {c.industry && <span className="text-xs text-muted-foreground">{c.industry}</span>}
                          {c.jobOutlook && (
                            <span className={cn('px-1.5 py-0.5 rounded-full text-[10px] font-medium', outlookColor[c.jobOutlook] ?? 'bg-gray-100 text-gray-700')}>
                              {c.jobOutlook.replace('_', ' ')}
                            </span>
                          )}
                        </div>
                        {c.salaryMin && c.salaryMax && (
                          <p className="text-xs text-muted-foreground flex items-center gap-0.5 mt-0.5">
                            <IconDollar className="w-3 h-3" />
                            {formatCurrency(c.salaryMin)} – {formatCurrency(c.salaryMax)} / yr
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-lg font-bold text-primary">{c.compatibilityScore}</span>
                        <p className="text-[10px] text-muted-foreground">% match</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {recommendation!.overallInsights.length > 0 && (
                <div className="rounded-2xl border bg-card p-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
                    <IconZap className="w-3 h-3" /> AI Overall Insights
                  </p>
                  <ul className="space-y-1.5">
                    {recommendation!.overallInsights.map((ins, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" />{ins}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* ── Column 3: Review Form ────────────────────────────────────────── */}
            <div className="space-y-4 p-6 overflow-y-auto max-h-[75vh]">
              <h3 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                {alreadyReviewed ? 'Review Submitted' : 'Write Review'}
              </h3>

              {/* Previous review */}
              {alreadyReviewed && lastReview && (
                <div className={cn(
                  'rounded-2xl border p-4',
                  lastReview.status === 'approved' ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200' :
                  lastReview.status === 'modified' ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200' :
                  'bg-violet-50 dark:bg-violet-900/20 border-violet-200'
                )}>
                  <div className="flex items-center gap-2 mb-2">
                    <IconCheckCircle className="w-4 h-4 text-emerald-600" />
                    <p className="text-sm font-semibold">
                      Submitted {new Date(lastReview.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <p className="text-xs font-semibold capitalize mb-1">{lastReview.status}</p>
                  <p className="text-sm text-muted-foreground">{lastReview.feedback}</p>
                  {lastReview.expandedAdvice && (
                    <div className="mt-2 pt-2 border-t">
                      <p className="text-xs font-medium mb-1">Expanded Advice</p>
                      <p className="text-xs text-muted-foreground">{lastReview.expandedAdvice}</p>
                    </div>
                  )}
                </div>
              )}

              {!alreadyReviewed && (
                <>
                  {/* Status picker — as button group, no scrolling */}
                  <div>
                    <p className="text-sm font-semibold mb-2">Decision</p>
                    <div className="grid grid-cols-3 gap-2">
                      {STATUS_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => {
                            setStatus(opt.value);
                            setModifyMode(opt.value === 'modified');
                            if (opt.value === 'modified') {
                              setModified(new Set(careers.map((c) => c.careerId)));
                            }
                          }}
                          className={cn(
                            'flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-center transition-all',
                            status === opt.value ? opt.activeColor : 'border-border bg-card hover:border-border/80 text-muted-foreground hover:text-foreground'
                          )}
                        >
                          <span className="font-semibold text-sm">{opt.label}</span>
                          <span className="text-[10px] leading-tight opacity-75">{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Feedback */}
                  <div>
                    <label className="text-sm font-semibold block mb-1.5">
                      Feedback <span className="text-destructive">*</span>
                    </label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Write your personalised feedback for the student…"
                      rows={4}
                      className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                    {feedback.length < 20 && feedback.length > 0 && (
                      <p className="text-xs text-amber-600 mt-1">{feedback.length}/20 min characters</p>
                    )}
                  </div>

                  {/* Expanded advice */}
                  <div>
                    <label className="text-sm font-semibold block mb-1.5">
                      Expanded Advice <span className="text-muted-foreground text-xs font-normal">(optional)</span>
                    </label>
                    <textarea
                      value={expandedAdvice}
                      onChange={(e) => setExpanded(e.target.value)}
                      placeholder="Additional guidance, resources, or context…"
                      rows={3}
                      className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </div>

                  {/* Plan outline */}
                  <div>
                    <label className="text-sm font-semibold block mb-1.5">
                      Plan Outline <span className="text-muted-foreground text-xs font-normal">(one goal per line)</span>
                    </label>
                    <textarea
                      value={planOutline}
                      onChange={(e) => setPlan(e.target.value)}
                      placeholder={`Key goals for the career plan…\ne.g. Complete a Python course by Q1\nBuild a portfolio project`}
                      rows={4}
                      className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary resize-none font-mono"
                    />
                    <p className="text-xs text-muted-foreground mt-1">First half → short-term goals · Second half → long-term goals</p>
                  </div>

                  {submitReview.isError && (
                    <div className="rounded-xl border border-destructive/30 bg-destructive/8 text-destructive p-3 text-sm">
                      {(submitReview.error as { response?: { data?: { message: string } } })?.response?.data?.message ?? 'Failed to submit review.'}
                    </div>
                  )}

                  <button
                    onClick={() => submitReview.mutate()}
                    disabled={submitReview.isPending || feedback.trim().length < 20}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 disabled:opacity-50 transition-colors"
                  >
                    {submitReview.isPending
                      ? <><IconLoader className="w-4 h-4 animate-spin" /> Submitting…</>
                      : <><IconCheckCircle className="w-4 h-4" /> Submit Review & Create Career Plan</>
                    }
                  </button>
                  <p className="text-xs text-muted-foreground text-center">This automatically generates a career plan for the student.</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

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

function ReviewQueueTab({ onReview }: { onReview: (id: string) => void }) {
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
                        <button
                          onClick={() => onReview(sel.id)}
                          className={cn('px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5',
                            isReviewed ? 'bg-secondary text-foreground hover:bg-secondary/70' : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-artistic')}
                        >
                          {isReviewed ? 'View Review' : 'Review Now'} <IconArrowRight className="w-3 h-3" />
                        </button>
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
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Your Posts ({data?.meta.total ?? 0})</p>
        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="rounded-2xl border bg-card p-5 animate-pulse h-20" />)}</div>
        ) : adviceList.length === 0 ? (
          <div className="rounded-2xl border bg-card p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-4"><IconLightbulb className="w-7 h-7 text-emerald-500" /></div>
            <p className="font-semibold mb-1">No advice posted yet</p>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">Share career insights — your posts appear in students' Career Advice section.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {adviceList.map((advice) => {
              const cat = CATEGORY_CONFIG[advice.category] ?? CATEGORY_CONFIG.general;
              return (
                <div key={advice.id} className="flex gap-0 rounded-2xl border bg-card overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
                  <div className={cn('w-1 shrink-0', cat.stripe)} />
                  <div className="flex-1 p-5 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p className="font-semibold text-sm truncate">{advice.title}</p>
                          <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium shrink-0', cat.color)}>{cat.label}</span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">{advice.content}</p>
                        <p className="text-xs text-muted-foreground mt-1.5">{formatDate(advice.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => startEdit(advice)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors" title="Edit"><IconEdit className="w-3.5 h-3.5" /></button>
                        <button onClick={() => deleteMutation.mutate(advice.id)} disabled={deleteMutation.isPending} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title="Delete"><IconTrash className="w-3.5 h-3.5" /></button>
                      </div>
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
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-3xl font-bold">Counselor Dashboard</h1>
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

      {activeTab === 'queue'  && <ReviewQueueTab onReview={(id) => setReviewingId(id)} />}
      {activeTab === 'advice' && <CareerAdviceTab />}

      {reviewingId && <ReviewModal selectionId={reviewingId} onClose={() => setReviewingId(null)} />}
    </div>
  );
}
