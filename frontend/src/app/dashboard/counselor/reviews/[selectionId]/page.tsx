'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../../../lib/axios';
import { ApiResponse, ReviewStatus } from '../../../../../types';
import {
  IconUsers, IconCheckCircle, IconBriefcase, IconTarget,
  IconBookOpen, IconLoader, IconArrowLeft, IconDollar,
  IconZap, IconStar, IconTrendingUp, IconAlert, IconInfo,
} from '../../../../../lib/icons';
import { cn, formatCurrency } from '../../../../../lib/utils';
import Link from 'next/link';

// ── types ─────────────────────────────────────────────────────────────────────

interface SelectedCareer {
  careerId: string;
  careerTitle: string;
  compatibilityScore: number;
  industry?: string;
  jobOutlook?: string;
  salaryMin?: number;
  salaryMax?: number;
}

interface DetailSelection {
  id: string;
  selectedCareers: SelectedCareer[];
  note?: string;
  createdAt: string;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    studentProfile?: {
      bio?: string;
      interests: string[];
      careerGoals: string[];
      overallGPA?: number;
      institution?: string;
      gradeLevel?: string;
      skills: { name: string; proficiencyLevel: string }[];
      academicRecords: { subject: string; grade: string; year: number }[];
      certifications: { title: string; issuer: string }[];
    };
  };
  recommendation: {
    id: string;
    version: number;
    generatedAt: string;
    overallInsights: string[];
    strengthAreas: string[];
    developmentAreas: string[];
  };
  reviews: {
    id: string;
    status: ReviewStatus;
    feedback: string;
    expandedAdvice?: string;
    planOutline?: string;
    modifiedCareers?: SelectedCareer[];
    createdAt: string;
    counselor: { id: string; firstName: string; lastName: string };
  }[];
}

// ── status config ──────────────────────────────────────────────────────────────

const STATUS_OPTIONS: { value: ReviewStatus; label: string; desc: string; color: string }[] = [
  { value: 'approved', label: 'Approve',  desc: 'The selected careers look great — proceed as chosen.', color: 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300' },
  { value: 'modified', label: 'Modify',   desc: 'Suggest changes to which careers to focus on.',         color: 'border-blue-400 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' },
  { value: 'expanded', label: 'Expand',   desc: 'The selections are good, with additional guidance.',     color: 'border-violet-400 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300' },
];

const outlookColor: Record<string, string> = {
  high_demand: 'bg-emerald-100 text-emerald-700',
  growing:     'bg-blue-100 text-blue-700',
  stable:      'bg-gray-100 text-gray-700',
  declining:   'bg-red-100 text-red-700',
};

export default function ReviewPage() {
  const { selectionId } = useParams<{ selectionId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [status, setStatus]           = useState<ReviewStatus>('approved');
  const [feedback, setFeedback]       = useState('');
  const [expandedAdvice, setExpanded] = useState('');
  const [planOutline, setPlan]        = useState('');
  const [modifyMode, setModifyMode]   = useState(false);
  const [modifiedIds, setModified]    = useState<Set<string>>(new Set());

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
      const modifiedCareers = modifyMode
        ? selectedCareers.filter((c) => modifiedIds.has(c.careerId))
        : undefined;

      await apiClient.post(`/workflow/selections/${selectionId}/review`, {
        status,
        feedback: feedback.trim(),
        expandedAdvice: expandedAdvice.trim() || undefined,
        planOutline: planOutline.trim() || undefined,
        modifiedCareers,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['counselorQueue'] });
      queryClient.invalidateQueries({ queryKey: ['selectionDetail', selectionId] });
      router.push('/dashboard/counselor');
    },
  });

  const toggleModified = (careerId: string) => {
    setModified((prev) => {
      const next = new Set(prev);
      next.has(careerId) ? next.delete(careerId) : next.add(careerId);
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] gap-3">
        <IconLoader className="w-6 h-6 animate-spin text-primary" />
        <p className="text-muted-foreground">Loading student profile…</p>
      </div>
    );
  }

  if (!selection) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
        <IconAlert className="w-12 h-12 text-destructive" />
        <p className="font-semibold">Selection not found</p>
        <Link href="/dashboard/counselor" className="btn-ghost text-sm">← Back to Queue</Link>
      </div>
    );
  }

  const { student, recommendation, reviews } = selection;
  const profile     = student.studentProfile;
  const careers     = Array.isArray(selection.selectedCareers) ? selection.selectedCareers : [];
  const alreadyReviewed = reviews.length > 0;
  const lastReview  = reviews[reviews.length - 1];

  return (
    <div className="max-w-7xl">
      {/* Back button */}
      <Link href="/dashboard/counselor" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <IconArrowLeft className="w-4 h-4" /> Back to Review Queue
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold">
            Review: {student.firstName} {student.lastName}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Submitted {new Date(selection.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} ·
            Rec v{recommendation.version}
          </p>
        </div>
        {alreadyReviewed && (
          <span className="px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
            <IconCheckCircle className="w-3.5 h-3.5" /> Already Reviewed
          </span>
        )}
      </div>

      <div className="grid lg:grid-cols-[1fr_1fr_1fr] gap-6">

        {/* ── Column 1: Student Profile ──────────────────────────────────────── */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-base border-b pb-2">Student Profile</h2>

          {/* Bio + info */}
          <div className="rounded-2xl border bg-card p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-artistic flex items-center justify-center text-sm font-bold text-white shrink-0">
                {student.firstName[0]}{student.lastName[0]}
              </div>
              <div>
                <p className="font-semibold">{student.firstName} {student.lastName}</p>
                <p className="text-xs text-muted-foreground">{student.email}</p>
                {profile?.institution && <p className="text-xs text-muted-foreground">{profile.institution}{profile.gradeLevel ? ` · ${profile.gradeLevel}` : ''}</p>}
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

          {/* Interests */}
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

          {/* Career goals */}
          {profile?.careerGoals && profile.careerGoals.length > 0 && (
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Career Goals</p>
              <ul className="space-y-1">
                {profile.careerGoals.map((g, i) => (
                  <li key={i} className="text-sm flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Skills */}
          {profile?.skills && profile.skills.length > 0 && (
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Skills ({profile.skills.length})</p>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.slice(0, 10).map((s, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-lg bg-secondary text-xs">{s.name}</span>
                ))}
              </div>
            </div>
          )}

          {/* Academic records */}
          {profile?.academicRecords && profile.academicRecords.length > 0 && (
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Recent Academic Records</p>
              <div className="space-y-1">
                {profile.academicRecords.slice(0, 5).map((r, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{r.subject} ({r.year})</span>
                    <span className="font-semibold">{r.grade}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Insights */}
          {recommendation.strengthAreas.length > 0 && (
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
                <IconTrendingUp className="w-3 h-3" /> AI Strengths
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recommendation.strengthAreas.map((s) => (
                  <span key={s} className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 text-xs">{s}</span>
                ))}
              </div>
              {recommendation.developmentAreas.length > 0 && (
                <div className="mt-2 pt-2 border-t">
                  <p className="text-[10px] text-muted-foreground mb-1.5">Development Areas</p>
                  <div className="flex flex-wrap gap-1.5">
                    {recommendation.developmentAreas.map((d) => (
                      <span key={d} className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 text-xs">{d}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Column 2: Selected Careers ─────────────────────────────────────── */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-base border-b pb-2">
            Selected Careers ({careers.length})
          </h2>

          {selection.note && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-900/20 p-3 text-sm">
              <p className="font-semibold text-blue-700 dark:text-blue-300 flex items-center gap-1 mb-1">
                <IconInfo className="w-3.5 h-3.5" /> Student Note
              </p>
              <p className="text-blue-600 dark:text-blue-400">{selection.note}</p>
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
                      {modifiedIds.has(c.careerId) && <IconCheckCircle className="w-3 h-3" />}
                    </button>
                  )}
                  <div className="w-10 h-10 rounded-xl bg-gradient-artistic flex items-center justify-center shrink-0">
                    <IconBriefcase className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{c.careerTitle}</p>
                    <div className="flex items-center gap-2 mt-0.5">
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

          {/* AI Insights */}
          {recommendation.overallInsights.length > 0 && (
            <div className="rounded-2xl border bg-card p-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
                <IconZap className="w-3 h-3" /> AI Overall Insights
              </p>
              <ul className="space-y-1.5">
                {recommendation.overallInsights.map((ins, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" />{ins}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* ── Column 3: Review Form ──────────────────────────────────────────── */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-base border-b pb-2">
            {alreadyReviewed ? 'Your Review' : 'Write Review'}
          </h2>

          {/* Previous review */}
          {alreadyReviewed && lastReview && (
            <div className={cn(
              'rounded-2xl border p-4',
              lastReview.status === 'approved' ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700' :
              lastReview.status === 'modified' ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700' :
              'bg-violet-50 dark:bg-violet-900/20 border-violet-200 dark:border-violet-700'
            )}>
              <div className="flex items-center gap-2 mb-2">
                <IconCheckCircle className="w-4 h-4 text-emerald-600" />
                <p className="text-sm font-semibold">Review submitted on {new Date(lastReview.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              </div>
              <p className="text-xs font-medium mb-1 capitalize">{lastReview.status}</p>
              <p className="text-sm text-muted-foreground">{lastReview.feedback}</p>
              {lastReview.expandedAdvice && (
                <div className="mt-2 pt-2 border-t">
                  <p className="text-xs font-medium mb-1">Expanded Advice</p>
                  <p className="text-xs text-muted-foreground">{lastReview.expandedAdvice}</p>
                </div>
              )}
            </div>
          )}

          {/* New review form */}
          {!alreadyReviewed && (
            <>
              {/* Status selector */}
              <div className="space-y-2">
                <p className="text-sm font-semibold">Decision</p>
                {STATUS_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={cn(
                      'flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all',
                      status === opt.value ? opt.color : 'border-border bg-card hover:border-border/80',
                    )}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={opt.value}
                      checked={status === opt.value}
                      onChange={() => {
                        setStatus(opt.value);
                        setModifyMode(opt.value === 'modified');
                        if (opt.value === 'modified') {
                          const careers_ = Array.isArray(selection?.selectedCareers) ? selection!.selectedCareers : [];
                          setModified(new Set(careers_.map((c) => c.careerId)));
                        }
                      }}
                      className="sr-only"
                    />
                    <div className={cn('w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5', status === opt.value ? 'border-current' : 'border-border')}>
                      {status === opt.value && <div className="w-2 h-2 rounded-full bg-current" />}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{opt.label}</p>
                      <p className="text-xs opacity-75">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              {/* Modify career selection hint */}
              {modifyMode && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-900/20 p-3 text-xs text-blue-700 dark:text-blue-300">
                  <p className="font-semibold mb-1 flex items-center gap-1"><IconInfo className="w-3.5 h-3.5" /> Modify Mode Active</p>
                  <p>Use the checkboxes in the career list (center column) to select which careers to keep in the modified plan.</p>
                </div>
              )}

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
                  className="input-artistic resize-none"
                />
                {feedback.length < 20 && feedback.length > 0 && (
                  <p className="text-xs text-amber-600 mt-1">Please provide more detail ({feedback.length}/20 min chars)</p>
                )}
              </div>

              {/* Expanded advice (optional) */}
              <div>
                <label className="text-sm font-semibold block mb-1.5">
                  Expanded Advice <span className="text-muted-foreground text-xs font-normal">(optional)</span>
                </label>
                <textarea
                  value={expandedAdvice}
                  onChange={(e) => setExpanded(e.target.value)}
                  placeholder="Provide additional guidance, resources, or context…"
                  rows={3}
                  className="input-artistic resize-none"
                />
              </div>

              {/* Plan outline (optional) */}
              <div>
                <label className="text-sm font-semibold block mb-1.5">
                  Plan Outline <span className="text-muted-foreground text-xs font-normal">(one goal per line)</span>
                </label>
                <textarea
                  value={planOutline}
                  onChange={(e) => setPlan(e.target.value)}
                  placeholder="Write key goals for the career plan (one per line)…&#10;e.g. Complete a Python course by Q1&#10;Build a portfolio project&#10;Secure an internship by Year 2"
                  rows={5}
                  className="input-artistic resize-none font-mono text-xs"
                />
                <p className="text-xs text-muted-foreground mt-1">First half becomes short-term goals, second half becomes long-term goals.</p>
              </div>

              {submitReview.error && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/8 text-destructive p-3 text-sm">
                  {(submitReview.error as { response?: { data?: { message: string } } })?.response?.data?.message ?? 'Failed to submit review.'}
                </div>
              )}

              <button
                onClick={() => submitReview.mutate()}
                disabled={submitReview.isPending || feedback.trim().length < 20}
                className="btn-primary w-full py-3 text-base"
              >
                {submitReview.isPending
                  ? <><IconLoader className="w-4 h-4 animate-spin" /> Submitting…</>
                  : <>Submit Review & Create Career Plan <IconCheckCircle className="w-4 h-4" /></>}
              </button>
              <p className="text-xs text-muted-foreground text-center">
                This will automatically generate a career plan for the student.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
