'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../lib/axios';
import {
  ApiResponse, CareerPlan, RecommendationSelection, CounselorReview,
} from '../../../types';
import {
  IconRoadmap, IconCheckCircle, IconClock, IconTarget, IconArrowRight,
  IconBriefcase, IconSparkles, IconUsers, IconZap, IconBookOpen,
  IconBrain, IconDollar, IconStar, IconStarFilled, IconCheck,
} from '../../../lib/icons';
import { formatCurrency, cn } from '../../../lib/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

const reviewStatusConfig: Record<string, { label: string; color: string; bg: string }> = {
  pending:  { label: 'Pending',  color: 'text-amber-700 dark:text-amber-300',   bg: 'bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700' },
  approved: { label: 'Approved', color: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700' },
  modified: { label: 'Modified', color: 'text-blue-700 dark:text-blue-300',     bg: 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700' },
  expanded: { label: 'Expanded', color: 'text-violet-700 dark:text-violet-300', bg: 'bg-violet-50 dark:bg-violet-900/20 border-violet-300 dark:border-violet-700' },
};

// ── Counselor Rating ──────────────────────────────────────────────────────────

function CounselorRating({ review }: { review: CounselorReview }) {
  const queryClient = useQueryClient();
  const [hovered, setHovered] = useState(0);
  const [selected, setSelected] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const rateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post(`/workflow/reviews/${review.id}/rate`, {
        rating: selected,
        feedback: feedback.trim() || undefined,
      });
      return res.data;
    },
    onSuccess: () => {
      setSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ['myPlan'] });
    },
  });

  // Already rated
  if (review.studentRating || submitted) {
    const rating = review.studentRating ?? selected;
    return (
      <div className="rounded-2xl border bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700 p-5">
        <div className="flex items-center gap-2 mb-2">
          <IconCheckCircle className="w-4 h-4 text-emerald-600" />
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">Rating Submitted</p>
        </div>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            n <= rating
              ? <IconStarFilled key={n} className="w-5 h-5 text-amber-400" />
              : <IconStar       key={n} className="w-5 h-5 text-muted-foreground/30" />
          ))}
          <span className="ml-1 text-sm font-semibold">{rating} / 5</span>
        </div>
        {review.studentFeedback && (
          <p className="text-sm text-muted-foreground mt-2 italic">"{review.studentFeedback}"</p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-2 mb-1">
        <IconStar className="w-4 h-4 text-amber-500" />
        <p className="text-sm font-semibold">Rate Your Counselor</p>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        How was your experience with {review.counselor.firstName}?
        Your feedback helps improve guidance for future students.
      </p>

      {/* Star picker */}
      <div className="flex items-center gap-2 mb-4">
        {[1, 2, 3, 4, 5].map((n) => {
          const active = n <= (hovered || selected);
          return (
            <button
              key={n}
              onMouseEnter={() => setHovered(n)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setSelected(n)}
              className="transition-transform hover:scale-110 focus:outline-none"
            >
              {active
                ? <IconStarFilled className="w-7 h-7 text-amber-400" />
                : <IconStar       className="w-7 h-7 text-muted-foreground/40 hover:text-amber-300" />
              }
            </button>
          );
        })}
        {selected > 0 && (
          <span className="ml-2 text-sm font-medium text-muted-foreground">
            {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][selected]}
          </span>
        )}
      </div>

      {/* Optional feedback */}
      {selected > 0 && (
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Share more about your experience (optional)…"
          rows={2}
          className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary resize-none mb-3"
        />
      )}

      <button
        onClick={() => rateMutation.mutate()}
        disabled={selected === 0 || rateMutation.isPending}
        className={cn(
          'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all',
          selected > 0
            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
            : 'bg-secondary text-muted-foreground cursor-not-allowed',
        )}
      >
        {rateMutation.isPending ? (
          <>Submitting…</>
        ) : (
          <><IconCheck className="w-4 h-4" /> Submit Rating</>
        )}
      </button>
      {rateMutation.isError && (
        <p className="text-xs text-destructive mt-2">Failed to submit rating. Please try again.</p>
      )}
    </div>
  );
}

// ── No selections yet ─────────────────────────────────────────────────────────

function NoSelections() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">
      <div className="w-20 h-20 rounded-3xl bg-secondary flex items-center justify-center">
        <IconRoadmap className="w-10 h-10 text-muted-foreground" />
      </div>
      <div>
        <h2 className="font-display text-2xl font-bold mb-2">No Career Plan Yet</h2>
        <p className="text-muted-foreground max-w-sm mx-auto">
          Get your AI recommendations and select the careers that interest you. Your counselor will then review and create your personalised plan.
        </p>
      </div>
      <div className="flex gap-3">
        <Link href="/dashboard/recommendations" className="btn-primary gap-2">
          View Recommendations <IconArrowRight className="w-4 h-4" />
        </Link>
        <Link href="/dashboard/assessments" className="btn-ghost gap-2">
          Take Assessments
        </Link>
      </div>
    </div>
  );
}

// ── Awaiting review ───────────────────────────────────────────────────────────

function AwaitingReview({ selection }: { selection: RecommendationSelection }) {
  const careers = Array.isArray(selection.selectedCareers) ? selection.selectedCareers : [];
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="text-center">
        <div className="w-20 h-20 rounded-3xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mx-auto mb-4">
          <IconClock className="w-10 h-10 text-amber-500" />
        </div>
        <h2 className="font-display text-2xl font-bold mb-2">Awaiting Counselor Review</h2>
        <p className="text-muted-foreground">
          Your selections have been submitted. Your counselor will review them and provide personalised feedback soon.
        </p>
      </div>

      <div className="rounded-2xl border bg-card p-5">
        <p className="text-sm font-semibold mb-3 flex items-center gap-2">
          <IconTarget className="w-4 h-4 text-primary" />
          Your Selected Careers ({careers.length})
        </p>
        <div className="space-y-3">
          {careers.map((c, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-secondary/40">
              <div className="w-8 h-8 rounded-xl bg-gradient-artistic flex items-center justify-center text-xs font-bold text-white shrink-0">
                {c.compatibilityScore}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{c.careerTitle}</p>
                <p className="text-xs text-muted-foreground">{c.industry}</p>
              </div>
              {c.salaryMin && c.salaryMax && (
                <p className="text-xs text-muted-foreground flex items-center gap-0.5">
                  <IconDollar className="w-3 h-3" />
                  {formatCurrency(c.salaryMin)}+
                </p>
              )}
            </div>
          ))}
        </div>
        {selection.note && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-xs text-muted-foreground">Your note: <span className="text-foreground">{selection.note}</span></p>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-amber-300/50 bg-amber-50/50 dark:bg-amber-900/10 p-4 text-sm">
        <p className="font-medium mb-1.5 flex items-center gap-2 text-amber-800 dark:text-amber-200">
          <IconSparkles className="w-4 h-4" /> What happens next?
        </p>
        <ul className="space-y-1.5 text-amber-700 dark:text-amber-300">
          <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />Your counselor will review your profile and selected careers</li>
          <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />They'll provide feedback, approve, modify, or expand your choices</li>
          <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />A personalised career plan will be created for you</li>
        </ul>
      </div>
    </div>
  );
}

// ── Career plan view ──────────────────────────────────────────────────────────

function CareerPlanView({ plan }: { plan: CareerPlan }) {
  const review = plan.review;
  const status = review?.status ?? 'approved';
  const statusCfg = reviewStatusConfig[status] ?? reviewStatusConfig.approved;
  const careers = Array.isArray(plan.targetCareers) ? plan.targetCareers : [];
  const actionSteps = Array.isArray(plan.actionSteps)
    ? plan.actionSteps as { step: number; action: string; timeframe: string }[]
    : [];

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold mb-1">{plan.title}</h1>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('px-2.5 py-1 rounded-full border text-xs font-semibold flex items-center gap-1', statusCfg.bg, statusCfg.color)}>
              <IconCheckCircle className="w-3 h-3" />
              Counselor {statusCfg.label}
            </span>
            <span className="text-xs text-muted-foreground">
              Created {new Date(plan.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>
        {plan.timeline && (
          <div className="px-4 py-2 rounded-xl bg-secondary text-sm font-medium flex items-center gap-2">
            <IconClock className="w-4 h-4 text-muted-foreground" />
            {plan.timeline}
          </div>
        )}
      </div>

      {/* Counselor feedback */}
      {review?.feedback && (
        <div className={cn('rounded-2xl border p-5', statusCfg.bg)}>
          <div className="flex items-center gap-2 mb-2">
            <IconUsers className={cn('w-4 h-4', statusCfg.color)} />
            <p className={cn('text-sm font-semibold', statusCfg.color)}>
              Counselor Feedback — {review.counselor?.firstName} {review.counselor?.lastName}
            </p>
          </div>
          <p className="text-sm leading-relaxed">{review.feedback}</p>
          {review.expandedAdvice && (
            <div className="mt-3 pt-3 border-t border-current/10">
              <p className="text-xs font-semibold mb-1">Expanded Advice:</p>
              <p className="text-sm leading-relaxed">{review.expandedAdvice}</p>
            </div>
          )}
        </div>
      )}

      {/* Counselor rating */}
      {review && <CounselorRating review={review} />}

      {/* Target careers */}
      <div className="rounded-2xl border bg-card p-5">
        <p className="text-sm font-semibold mb-4 flex items-center gap-2">
          <IconBriefcase className="w-4 h-4 text-primary" />
          Target Careers ({careers.length})
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          {careers.map((c, i) => (
            <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-secondary/40">
              <div className={cn(
                'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center shrink-0',
                i % 2 === 0 ? 'from-violet-500 to-purple-600' : 'from-sky-400 to-blue-500'
              )}>
                <IconBriefcase className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{c.careerTitle}</p>
                <p className="text-xs text-muted-foreground">{c.industry}</p>
                {c.salaryMin && (
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-0.5">
                    <IconDollar className="w-3 h-3" /> {formatCurrency(c.salaryMin)}+ / yr
                  </p>
                )}
              </div>
              <div className="text-right shrink-0">
                <span className="text-lg font-bold text-primary">{c.compatibilityScore}</span>
                <p className="text-[10px] text-muted-foreground">% match</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Goals */}
      <div className="grid md:grid-cols-2 gap-4">
        {plan.shortTermGoals.length > 0 && (
          <div className="rounded-2xl border bg-card p-5 min-w-0">
            <p className="text-sm font-semibold mb-3 flex items-center gap-2">
              <IconZap className="w-4 h-4 text-amber-500" /> Short-term Goals
            </p>
            <ul className="space-y-2">
              {plan.shortTermGoals.map((g, i) => (
                <li key={i} className="flex items-start gap-2 text-sm min-w-0">
                  <div className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 text-[10px] font-bold shrink-0 mt-0.5">{i + 1}</div>
                  <span className="text-muted-foreground leading-relaxed break-words min-w-0 flex-1">{g}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {plan.longTermGoals.length > 0 && (
          <div className="rounded-2xl border bg-card p-5 min-w-0">
            <p className="text-sm font-semibold mb-3 flex items-center gap-2">
              <IconTarget className="w-4 h-4 text-primary" /> Long-term Goals
            </p>
            <ul className="space-y-2">
              {plan.longTermGoals.map((g, i) => (
                <li key={i} className="flex items-start gap-2 text-sm min-w-0">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold shrink-0 mt-0.5">{i + 1}</div>
                  <span className="text-muted-foreground leading-relaxed break-words min-w-0 flex-1">{g}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Action steps */}
      {actionSteps.length > 0 && (
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm font-semibold mb-4 flex items-center gap-2">
            <IconRoadmap className="w-4 h-4 text-primary" /> Action Steps
          </p>
          <div className="space-y-3">
            {actionSteps.map((step) => (
              <div key={step.step} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
                    {step.step}
                  </div>
                  {step.step < actionSteps.length && <div className="w-0.5 flex-1 bg-border mt-1 mb-1" />}
                </div>
                <div className="flex-1 pb-4">
                  <p className="font-medium text-sm">{step.action}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                    <IconClock className="w-3 h-3" /> {step.timeframe}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resources */}
      {plan.resources.length > 0 && (
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm font-semibold mb-3 flex items-center gap-2">
            <IconBookOpen className="w-4 h-4 text-primary" /> Resources
          </p>
          <div className="flex flex-wrap gap-2">
            {plan.resources.map((r, i) => (
              <span key={i} className="px-3 py-1.5 rounded-xl bg-secondary text-sm">{r}</span>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <Link href="/dashboard/recommendations" className="btn-ghost text-sm gap-2">
          <IconBrain className="w-4 h-4" /> View All Matches
        </Link>
        <Link href="/dashboard/careers" className="btn-ghost text-sm gap-2">
          <IconBriefcase className="w-4 h-4" /> Explore Careers
        </Link>
      </div>
    </div>
  );
}

// ── main page ─────────────────────────────────────────────────────────────────

export default function CareerPlanPage() {
  const { data: plan, isLoading: planLoading } = useQuery({
    queryKey: ['myPlan'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<CareerPlan | null>>('/workflow/plans/me');
      return res.data.data;
    },
  });

  const { data: recommendation } = useQuery({
    queryKey: ['recommendations'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<{ id: string } | null>>('/careers/recommendations/me');
      return res.data.data;
    },
    enabled: !plan,
  });

  const { data: existingSelection } = useQuery({
    queryKey: ['mySelection', recommendation?.id],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<RecommendationSelection | null>>(
        `/workflow/recommendations/${recommendation!.id}/selections/me`
      );
      return res.data.data;
    },
    enabled: !!recommendation?.id && !plan,
  });

  if (planLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center animate-pulse">
          <IconRoadmap className="w-8 h-8 text-primary" />
        </div>
        <p className="text-muted-foreground">Loading your career plan…</p>
      </div>
    );
  }

  if (plan) return <CareerPlanView plan={plan} />;
  if (existingSelection) return <AwaitingReview selection={existingSelection} />;
  return <NoSelections />;
}
