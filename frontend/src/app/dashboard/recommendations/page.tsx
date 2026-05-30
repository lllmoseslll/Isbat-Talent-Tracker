'use client';

import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../lib/axios';
import {
  ApiResponse, Recommendation, CareerMatch, AssessmentResult,
  RecommendationSelection, SelectedCareer, PaginatedResponse,
} from '../../../types';
import {
  IconBrain, IconRefresh, IconTrendingUp, IconAlert, IconChevronRight,
  IconBookOpen, IconZap, IconSparkles, IconSearch, IconFilter,
  IconDollar, IconChevronLeft, IconCheck, IconCheckCircle, IconClock,
  IconInfo, IconArrowRight, IconTarget, IconEdit, IconExternalLink,
  IconGlobe, IconCalendar,
} from '../../../lib/icons';
import Link from 'next/link';
import { cn, formatCurrency } from '../../../lib/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

function ScoreRing({ score }: { score: number }) {
  const [color, bg] = score >= 80
    ? ['text-emerald-600', 'bg-emerald-50 dark:bg-emerald-900/20']
    : score >= 60
    ? ['text-blue-600', 'bg-blue-50 dark:bg-blue-900/20']
    : score >= 40
    ? ['text-amber-600', 'bg-amber-50 dark:bg-amber-900/20']
    : ['text-red-500', 'bg-red-50 dark:bg-red-900/20'];

  return (
    <div className={`w-16 h-16 rounded-2xl ${bg} flex flex-col items-center justify-center shrink-0`}>
      <span className={`text-xl font-bold ${color}`}>{score}</span>
      <span className="text-xs text-muted-foreground">%</span>
    </div>
  );
}

const outlookConfig: Record<string, string> = {
  high_demand: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  growing:     'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  stable:      'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  declining:   'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const SCORE_FILTERS = [
  { label: 'All',       min: 0,  max: 100 },
  { label: 'Excellent', min: 80, max: 100 },
  { label: 'Good',      min: 60, max: 79 },
  { label: 'Fair',      min: 0,  max: 59 },
];

const PAGE_SIZE = 6;

// ── match card ────────────────────────────────────────────────────────────────

function MatchCard({
  match, rank, selected, onToggle, selectionLocked,
}: {
  match: CareerMatch;
  rank: number;
  selected: boolean;
  onToggle: () => void;
  selectionLocked: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={cn(
      'rounded-2xl border bg-card overflow-hidden transition-all duration-200',
      selected ? 'border-primary/60 shadow-artistic ring-1 ring-primary/20' : 'hover:shadow-md',
    )}>
      {/* Header */}
      <div className="flex items-start gap-4 p-5">
        <button
          onClick={onToggle}
          disabled={selectionLocked}
          title={selectionLocked ? 'Click "New Recommendations" above to start a new career cycle' : selected ? 'Deselect' : 'Select this career'}
          className={cn(
            'w-6 h-6 rounded-md border-2 flex items-center justify-center shrink-0 mt-1 transition-all',
            selected
              ? 'bg-primary border-primary text-primary-foreground'
              : 'border-border hover:border-primary',
            selectionLocked && 'opacity-30 cursor-not-allowed',
          )}
        >
          {selected && <IconCheck className="w-3.5 h-3.5" />}
        </button>

        <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center shrink-0 text-xs font-bold text-muted-foreground">
          #{rank}
        </div>

        <ScoreRing score={match.compatibilityScore} />

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base">{match.careerTitle}</h3>
          <div className="flex items-center gap-2 flex-wrap mt-1">
            {match.industry && <span className="text-xs text-muted-foreground">{match.industry}</span>}
            {match.jobOutlook && (
              <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', outlookConfig[match.jobOutlook] ?? outlookConfig.stable)}>
                {match.jobOutlook.replace('_', ' ')}
              </span>
            )}
          </div>
          {match.salaryMin && match.salaryMax ? (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <IconDollar className="w-3 h-3" />
              {formatCurrency(match.salaryMin)} – {formatCurrency(match.salaryMax)} / yr
            </p>
          ) : null}
        </div>

        <button
          onClick={() => setExpanded((v) => !v)}
          className="text-xs text-primary hover:underline flex items-center gap-1 shrink-0 mt-1"
        >
          {expanded ? 'Less' : 'Details'}
          <IconChevronRight className={cn('w-3 h-3 transition-transform', expanded ? 'rotate-90' : '')} />
        </button>
      </div>

      {/* Score bar */}
      <div className="px-5 pb-4">
        <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-700',
              match.compatibilityScore >= 80 ? 'bg-emerald-500' :
              match.compatibilityScore >= 60 ? 'bg-blue-500' :
              match.compatibilityScore >= 40 ? 'bg-amber-500' : 'bg-red-400'
            )}
            style={{ width: `${match.compatibilityScore}%` }}
          />
        </div>
      </div>

      {/* Expandable details */}
      {expanded && (
        <div className="border-t px-5 py-4 space-y-4 bg-secondary/20 animate-fade-in">
          {match.matchReasons.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1 mb-2">
                <IconTrendingUp className="w-3 h-3" /> Why you match
              </p>
              <ul className="space-y-1">
                {match.matchReasons.map((r, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />{r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {match.skillGaps.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1 mb-2">
                <IconBookOpen className="w-3 h-3" /> Skills to develop
              </p>
              <div className="flex flex-wrap gap-1.5">
                {match.skillGaps.map((gap) => (
                  <span key={gap} className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs">{gap}</span>
                ))}
              </div>
            </div>
          )}

          {match.learningPath.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1 mb-2">
                <IconZap className="w-3 h-3" /> Learning path
              </p>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {match.learningPath.map((step, i) => (
                  <div key={i} className="flex items-center gap-1.5 shrink-0">
                    <span className="px-3 py-1.5 rounded-lg bg-secondary text-xs font-medium max-w-[160px] truncate" title={step}>{step}</span>
                    {i < match.learningPath.length - 1 && <IconChevronRight className="w-3 h-3 text-muted-foreground" />}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <p className="text-xs text-muted-foreground">
              Est. time: <span className="font-medium text-foreground">{match.estimatedTimeToReach}</span>
            </p>
            {match.slug && (
              <Link href={`/careers/${match.slug}`} className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
                View career <IconChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {/* Trusted internet sources */}
          <div className="pt-3 border-t">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
              <IconGlobe className="w-3 h-3" /> Trusted Sources
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                {
                  label: 'BLS Outlook',
                  href: `https://www.bls.gov/ooh/search.htm?q=${encodeURIComponent(match.careerTitle)}`,
                  color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700',
                },
                {
                  label: 'LinkedIn Jobs',
                  href: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(match.careerTitle)}`,
                  color: 'bg-sky-50 dark:bg-sky-900/20 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-700',
                },
                {
                  label: 'Indeed',
                  href: `https://www.indeed.com/jobs?q=${encodeURIComponent(match.careerTitle)}`,
                  color: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700',
                },
                {
                  label: 'Glassdoor',
                  href: `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${encodeURIComponent(match.careerTitle)}`,
                  color: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700',
                },
              ].map(({ label, href, color }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    'flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium transition-opacity hover:opacity-80',
                    color,
                  )}
                >
                  <IconExternalLink className="w-3 h-3" /> {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── page ─────────────────────────────────────────────────────────────────────

export default function RecommendationsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch]           = useState('');
  const [scoreFilter, setScore]       = useState(0);
  const [industryFilter, setIndustry] = useState('');
  const [page, setPage]               = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectionNote, setNote]      = useState('');
  const [showNoteInput, setShowNote]  = useState(false);
  const [editMode, setEditMode]       = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const { data: recommendation, isLoading, error } = useQuery({
    queryKey: ['recommendations'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<Recommendation>>('/careers/recommendations/me');
      return res.data.data;
    },
  });

  const { data: myResults } = useQuery({
    queryKey: ['myResults'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<AssessmentResult[]>>('/assessments/results/me');
      return res.data.data;
    },
  });

  const { data: existingSelection } = useQuery({
    queryKey: ['mySelection', recommendation?.id],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<RecommendationSelection | null>>(
        `/workflow/recommendations/${recommendation!.id}/selections/me`
      );
      return res.data.data;
    },
    enabled: !!recommendation?.id,
  });

  const { data: historyData } = useQuery({
    queryKey: ['recommendationHistory'],
    queryFn: async () => {
      const res = await apiClient.get<PaginatedResponse<Recommendation>>('/careers/recommendations/history');
      return res.data;
    },
    enabled: showHistory,
  });

  // Pre-populate selected IDs when entering edit mode
  useEffect(() => {
    if (editMode && existingSelection) {
      const ids = (existingSelection.selectedCareers ?? []).map((c) => c.careerId);
      setSelectedIds(new Set(ids));
      setNote(existingSelection.note ?? '');
    }
  }, [editMode, existingSelection]);

  const regenerate = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post<ApiResponse<Recommendation>>('/careers/recommendations/regenerate');
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      setPage(1);
      setSelectedIds(new Set());
      setEditMode(false);
    },
  });

  const submitSelections = useMutation({
    mutationFn: async () => {
      const allMatches = (recommendation?.careerMatches ?? []) as unknown as CareerMatch[];
      const selected: SelectedCareer[] = allMatches
        .filter((m) => selectedIds.has(m.careerId))
        .map((m) => ({
          careerId:           m.careerId,
          careerTitle:        m.careerTitle,
          compatibilityScore: m.compatibilityScore,
          industry:           m.industry,
          jobOutlook:         m.jobOutlook,
          salaryMin:          m.salaryMin,
          salaryMax:          m.salaryMax,
        }));

      const res = await apiClient.post<ApiResponse<RecommendationSelection>>(
        `/workflow/recommendations/${recommendation!.id}/selections`,
        { selectedCareers: selected, note: selectionNote || undefined }
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mySelection', recommendation?.id] });
      setShowNote(false);
      setEditMode(false);
    },
  });

  const allMatches = useMemo(
    () => (recommendation?.careerMatches ?? []) as unknown as CareerMatch[],
    [recommendation]
  );

  const industries = useMemo(() => {
    const set = new Set(allMatches.map((m) => m.industry).filter(Boolean) as string[]);
    return Array.from(set).sort();
  }, [allMatches]);

  const filtered = useMemo(() => {
    const { min, max } = SCORE_FILTERS[scoreFilter];
    return allMatches.filter((m) => {
      const scoreOk  = m.compatibilityScore >= min && m.compatibilityScore <= max;
      const searchOk = !search || m.careerTitle.toLowerCase().includes(search.toLowerCase()) || (m.industry ?? '').toLowerCase().includes(search.toLowerCase());
      const indOk    = !industryFilter || m.industry === industryFilter;
      return scoreOk && searchOk && indOk;
    });
  }, [allMatches, scoreFilter, search, industryFilter]);

  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage    = Math.min(page, totalPages);
  const pageMatches = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const resetPage   = () => setPage(1);

  const totalCompleted  = myResults?.filter((r) => r.status === 'completed').length ?? 0;
  const snapshot        = recommendation?.profileSnapshot as { assessmentResultIds?: string[] } | null;
  const assessmentsUsed = snapshot?.assessmentResultIds?.length ?? 0;
  const hasNewResults   = totalCompleted > assessmentsUsed;

  // Lock only when counselor has already reviewed (not just when selection exists)
  const hasReview       = (existingSelection?.reviews?.length ?? 0) > 0;
  const hasSelection    = !!existingSelection;
  const selectionLocked = hasReview; // counselor reviewed → fully locked
  const canEdit         = hasSelection && !hasReview && !editMode;

  const toggleSelect = (careerId: string) => {
    if (selectionLocked) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(careerId) ? next.delete(careerId) : next.add(careerId);
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center animate-pulse">
          <IconBrain className="w-8 h-8 text-primary" />
        </div>
        <p className="text-muted-foreground">Loading your recommendations…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <IconAlert className="w-12 h-12 text-destructive" />
        <p className="font-medium">Failed to load recommendations</p>
        <button onClick={() => queryClient.invalidateQueries({ queryKey: ['recommendations'] })}
          className="btn-primary px-4 py-2 text-sm">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="font-display text-3xl font-bold">Career Matches</h1>
            <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 text-xs font-medium flex items-center gap-1">
              <IconSparkles className="w-3 h-3" /> Isbato AI
            </span>
          </div>
          <p className="text-muted-foreground">
            {recommendation
              ? `v${recommendation.version} · ${new Date(recommendation.generatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
              : 'Personalised career matches based on your profile'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHistory((v) => !v)}
            className={cn('btn-ghost text-sm py-2 gap-2', showHistory && 'bg-secondary')}
          >
            <IconCalendar className="w-4 h-4" />
            History
          </button>
          <button onClick={() => regenerate.mutate()} disabled={regenerate.isPending}
            className="btn-ghost text-sm py-2 gap-2">
            <IconRefresh className={cn('w-4 h-4', regenerate.isPending ? 'animate-spin' : '')} />
            {regenerate.isPending ? 'Regenerating…' : 'Regenerate'}
          </button>
        </div>
      </div>

      {/* Recommendation history panel */}
      {showHistory && (
        <div className="rounded-2xl border bg-card p-5 animate-fade-in">
          <p className="text-sm font-semibold mb-3 flex items-center gap-2">
            <IconCalendar className="w-4 h-4 text-primary" /> Recommendation History
          </p>
          {!historyData ? (
            <div className="space-y-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="h-10 rounded-xl bg-secondary animate-pulse" />
              ))}
            </div>
          ) : historyData.data.length === 0 ? (
            <p className="text-sm text-muted-foreground">No previous recommendations found.</p>
          ) : (
            <div className="space-y-2">
              {historyData.data.map((rec) => (
                <div key={rec.id} className={cn(
                  'flex items-center justify-between p-3 rounded-xl border',
                  rec.isLatest ? 'bg-primary/5 border-primary/30' : 'bg-secondary/30',
                )}>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold',
                      rec.isLatest ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground',
                    )}>
                      v{rec.version}
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        Version {rec.version}
                        {rec.isLatest && <span className="ml-2 text-xs text-primary font-semibold">Current</span>}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(rec.generatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {' · '}{(rec.careerMatches as unknown[]).length} matches
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {rec.strengthAreas.slice(0, 2).join(', ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reviewed badge — counselor completed the review, offer new cycle */}
      {selectionLocked && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-900/20 dark:border-emerald-700 p-4 text-sm space-y-3">
          <div className="flex items-start gap-3">
            <IconCheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-emerald-800 dark:text-emerald-200">Reviewed by Counselor</p>
              <p className="text-emerald-700 dark:text-emerald-400 mt-0.5">
                Your counselor has reviewed your {Array.isArray(existingSelection?.selectedCareers) ? existingSelection.selectedCareers.length : 0} selected career{(Array.isArray(existingSelection?.selectedCareers) ? existingSelection!.selectedCareers.length : 0) !== 1 ? 's' : ''}. Your career plan is ready.
              </p>
            </div>
            <Link href="/dashboard/career-plan" className="shrink-0 flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-medium hover:underline text-xs">
              View Plan <IconArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="flex items-center gap-3 pt-2 border-t border-emerald-200 dark:border-emerald-700">
            <p className="text-xs text-emerald-700 dark:text-emerald-400 flex-1">
              Want to explore different careers? Generate a fresh set of AI recommendations and submit new selections to your counselor.
            </p>
            <button
              onClick={() => regenerate.mutate()}
              disabled={regenerate.isPending}
              className="shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors disabled:opacity-50"
            >
              <IconRefresh className={cn('w-3 h-3', regenerate.isPending && 'animate-spin')} />
              {regenerate.isPending ? 'Generating…' : 'New Recommendations'}
            </button>
          </div>
        </div>
      )}

      {/* Submitted — awaiting review, can still edit */}
      {hasSelection && !selectionLocked && !editMode && (
        <div className="flex items-start gap-3 rounded-xl border border-blue-300 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-700 p-4 text-sm">
          <IconClock className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-blue-800 dark:text-blue-200">Selections submitted — awaiting review</p>
            <p className="text-blue-700 dark:text-blue-400 mt-0.5">
              {Array.isArray(existingSelection?.selectedCareers) ? existingSelection.selectedCareers.length : 0} career{(Array.isArray(existingSelection?.selectedCareers) ? existingSelection!.selectedCareers.length : 0) !== 1 ? 's' : ''} submitted. Your counselor hasn't reviewed yet — you can still update your selection.
            </p>
          </div>
          <button
            onClick={() => setEditMode(true)}
            className="shrink-0 flex items-center gap-1 text-blue-700 dark:text-blue-300 font-medium hover:underline text-xs"
          >
            <IconEdit className="w-3 h-3" /> Edit
          </button>
        </div>
      )}

      {/* Edit mode banner */}
      {editMode && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700 p-4 text-sm">
          <IconEdit className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-amber-800 dark:text-amber-200">Editing selection</p>
            <p className="text-amber-700 dark:text-amber-400 mt-0.5">Select your updated choices below, then submit. Your previous selection will be replaced.</p>
          </div>
          <button onClick={() => { setEditMode(false); setSelectedIds(new Set()); setNote(''); }}
            className="shrink-0 text-xs text-amber-700 dark:text-amber-300 hover:underline">
            Cancel
          </button>
        </div>
      )}

      {/* New-results alert */}
      {hasNewResults && !selectionLocked && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700 p-4 text-sm">
          <IconInfo className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-amber-800 dark:text-amber-200">New assessment results available</p>
            <p className="text-amber-700 dark:text-amber-400 mt-0.5">Regenerate to update your scores with the latest results.</p>
          </div>
          <button onClick={() => regenerate.mutate()} disabled={regenerate.isPending}
            className="shrink-0 px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-medium hover:bg-amber-700 disabled:opacity-50">
            Update Now
          </button>
        </div>
      )}

      {/* Insights strip */}
      {recommendation && (recommendation.overallInsights.length > 0 || recommendation.strengthAreas.length > 0) && (
        <div className="rounded-2xl border bg-card p-5 grid md:grid-cols-2 gap-4">
          {recommendation.overallInsights.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
                <IconZap className="w-3 h-3" /> AI Insights
              </p>
              <ul className="space-y-1">
                {recommendation.overallInsights.slice(0, 2).map((ins, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0" />{ins}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {recommendation.strengthAreas.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Your Strengths</p>
              <div className="flex flex-wrap gap-1.5">
                {recommendation.strengthAreas.map((s) => (
                  <span key={s} className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs">{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Selection CTA */}
      {!selectionLocked && (editMode || !hasSelection) && selectedIds.size > 0 && (
        <div className="sticky top-4 z-20 animate-fade-in">
          <div className="rounded-2xl border-2 border-primary/40 bg-card shadow-artistic p-4 flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 flex-1">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
                <IconTarget className="w-4 h-4 text-primary-foreground" />
              </div>
              <div>
                <p className="font-semibold text-sm">{selectedIds.size} career{selectedIds.size !== 1 ? 's' : ''} selected</p>
                <p className="text-xs text-muted-foreground">
                  {editMode ? 'Update your submission' : 'Submit to your counselor for review'}
                </p>
              </div>
            </div>
            {showNoteInput ? (
              <div className="flex items-center gap-2 w-full mt-2">
                <input
                  value={selectionNote}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional: Add a note for your counselor…"
                  className="input-artistic flex-1 text-sm py-2"
                />
                <button
                  onClick={() => submitSelections.mutate()}
                  disabled={submitSelections.isPending}
                  className="btn-primary px-4 py-2 text-sm"
                >
                  {submitSelections.isPending ? 'Submitting…' : editMode ? 'Update' : 'Submit'}
                </button>
                <button onClick={() => setShowNote(false)} className="text-xs text-muted-foreground hover:text-foreground">Cancel</button>
              </div>
            ) : (
              <button onClick={() => setShowNote(true)} className="btn-primary px-5 py-2.5 text-sm">
                {editMode ? 'Update Selection' : 'Submit to Counselor'} <IconArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex gap-2 flex-wrap">
          {SCORE_FILTERS.map((f, i) => (
            <button key={f.label} onClick={() => { setScore(i); resetPage(); }}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
                scoreFilter === i ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}>
              {f.label}
              {i > 0 && (
                <span className="ml-1.5 opacity-70">
                  ({allMatches.filter((m) => m.compatibilityScore >= f.min && m.compatibilityScore <= f.max).length})
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); resetPage(); }}
              placeholder="Search careers…"
              className="w-full pl-9 pr-4 py-2 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary" />
          </div>
          {industries.length > 0 && (
            <div className="relative">
              <IconFilter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <select value={industryFilter} onChange={(e) => { setIndustry(e.target.value); resetPage(); }}
                className="pl-9 pr-8 py-2 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary appearance-none cursor-pointer">
                <option value="">All Industries</option>
                {industries.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
              </select>
            </div>
          )}
          {(search || industryFilter || scoreFilter > 0) && (
            <button onClick={() => { setSearch(''); setIndustry(''); setScore(0); resetPage(); }}
              className="text-sm text-primary hover:underline px-2">Clear</button>
          )}
        </div>
      </div>

      {!selectionLocked && !hasSelection && (
        <p className="text-xs text-muted-foreground bg-secondary/50 rounded-xl px-4 py-2.5 flex items-center gap-2">
          <IconInfo className="w-3.5 h-3.5 shrink-0" />
          Check the box on careers you're interested in, then click "Submit to Counselor" to request a review.
        </p>
      )}

      <p className="text-sm text-muted-foreground">
        Showing {pageMatches.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} match{filtered.length !== 1 ? 'es' : ''}
      </p>

      {/* Cards */}
      {pageMatches.length === 0 ? (
        <div className="rounded-2xl border bg-card p-12 text-center">
          <IconBrain className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="font-medium">No matches for these filters</p>
          <button onClick={() => { setSearch(''); setIndustry(''); setScore(0); resetPage(); }}
            className="text-sm text-primary hover:underline mt-2">Clear filters</button>
        </div>
      ) : (
        <div className="space-y-4">
          {pageMatches.map((match, i) => (
            <MatchCard
              key={match.careerId}
              match={match}
              rank={(safePage - 1) * PAGE_SIZE + i + 1}
              selected={editMode || !hasSelection ? selectedIds.has(match.careerId) : false}
              onToggle={() => toggleSelect(match.careerId)}
              selectionLocked={selectionLocked || (hasSelection && !editMode)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button onClick={() => setPage((p) => p - 1)} disabled={safePage === 1}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-secondary transition-colors">
            <IconChevronLeft className="w-4 h-4" /> Previous
          </button>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => setPage(n)}
                className={cn(
                  'w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                  n === safePage ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary text-muted-foreground'
                )}>
                {n}
              </button>
            ))}
          </div>
          <button onClick={() => setPage((p) => p + 1)} disabled={safePage === totalPages}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-secondary transition-colors">
            Next <IconChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
