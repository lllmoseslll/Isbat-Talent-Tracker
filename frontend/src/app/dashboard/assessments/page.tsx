'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  IconClipboard, IconCheckCircle, IconClock, IconChevronRight,
  IconLoader, IconBrain, IconTarget, IconTrendingUp, IconZap,
  IconClose, IconArrowLeft, IconArrowRight, IconSparkles,
} from '../../../lib/icons';
import apiClient from '../../../lib/axios';
import { PaginatedResponse, Assessment, AssessmentResult, ApiResponse } from '../../../types';
import { cn } from '../../../lib/utils';

// ── Assessment Question Types ─────────────────────────────────────────────────

interface OptionItem { id: string; text: string; value: string; score: number; category?: string }
interface Question   { id: string; text: string; type: 'multiple_choice' | 'scale'; options: OptionItem[]; category: string; order: number }
interface AssessmentFull extends Assessment { questions: Question[]; instructions?: string }

// ── Assessment Taking Modal ───────────────────────────────────────────────────

type Phase = 'starting' | 'questions' | 'submitting' | 'done';

function AssessmentModal({
  slug, title,
  onClose, onComplete,
}: {
  slug: string; title: string;
  onClose: () => void; onComplete: () => void;
}) {
  const queryClient                     = useQueryClient();
  const [phase, setPhase]               = useState<Phase>('starting');
  const [resultId, setResultId]         = useState<string | null>(null);
  const [currentQ, setCurrentQ]         = useState(0);
  const [answers, setAnswers]           = useState<Record<string, string>>({});
  const [error, setError]               = useState('');

  // Lock scroll; close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', handler); document.body.style.overflow = ''; };
  }, [onClose]);

  // Fetch full assessment with questions
  const { data: assessment, isLoading: loadingAssessment } = useQuery<AssessmentFull>({
    queryKey: ['assessmentDetail', slug],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<AssessmentFull>>(`/assessments/${slug}`);
      return res.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Start session once assessment is loaded
  const startMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post<ApiResponse<{ id?: string; resultId?: string }>>(`/assessments/${slug}/start`);
      return res.data.data;
    },
    onSuccess: (data) => {
      setResultId(data.id ?? data.resultId ?? null);
      setCurrentQ(0);
      setAnswers({});
      setPhase('questions');
    },
    onError: () => setError('Could not start assessment. Please try again.'),
  });

  // Auto-start once questions are available
  useEffect(() => {
    if (assessment && phase === 'starting') {
      startMutation.mutate();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessment]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!resultId) throw new Error('No result ID');
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedOption]) => ({ questionId, selectedOption }));
      await apiClient.post(`/assessments/results/${resultId}/submit`, { answers: formattedAnswers });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myResults'] });
      setPhase('done');
    },
    onError: () => setError('Failed to submit. Please try again.'),
  });

  const questions  = assessment?.questions ?? [];
  const current    = questions[currentQ];
  const totalQ     = questions.length;
  const isLast     = currentQ === totalQ - 1;
  const isAnswered = current ? !!answers[current.id] : false;
  const progress   = totalQ > 0 ? ((currentQ + (isAnswered ? 1 : 0)) / totalQ) * 100 : 0;

  const handleAnswer = (qId: string, value: string) => setAnswers((prev) => ({ ...prev, [qId]: value }));

  const handleNext = () => {
    if (isLast) {
      setPhase('submitting');
      submitMutation.mutate();
    } else {
      setCurrentQ((q) => q + 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center overflow-y-auto py-6 px-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-2xl bg-background rounded-3xl border shadow-artistic-lg animate-fade-in-scale overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-card">
          <div>
            <h2 className="font-display font-bold text-lg">{title}</h2>
            {phase === 'questions' && (
              <p className="text-xs text-muted-foreground mt-0.5">
                Question {currentQ + 1} of {totalQ}
              </p>
            )}
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        {/* Progress bar */}
        {phase === 'questions' && (
          <div className="h-1 bg-secondary">
            <div
              className="h-full bg-primary transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <div className="p-6">
          {/* Loading / starting */}
          {(loadingAssessment || phase === 'starting') && !error && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <IconLoader className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Preparing assessment…</p>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="flex flex-col items-center justify-center py-12 gap-4 text-center">
              <p className="text-destructive font-medium">{error}</p>
              <button onClick={() => { setError(''); startMutation.mutate(); }} className="btn-primary text-sm px-5 py-2">
                Try Again
              </button>
            </div>
          )}

          {/* Questions */}
          {phase === 'questions' && current && !error && (
            <div className="space-y-6 animate-fade-in">
              {/* Category chip */}
              {current.category && (
                <span className="inline-block px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium capitalize">
                  {current.category}
                </span>
              )}

              {/* Question text */}
              <p className="text-lg font-semibold leading-snug">{current.text}</p>

              {/* Options */}
              <div className="space-y-2.5">
                {current.options.map((opt) => {
                  const selected = answers[current.id] === opt.value;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleAnswer(current.id, opt.value)}
                      className={cn(
                        'w-full text-left px-4 py-3.5 rounded-xl border-2 text-sm font-medium transition-all duration-150',
                        selected
                          ? 'border-primary bg-primary/8 text-foreground'
                          : 'border-border bg-card hover:border-primary/50 hover:bg-secondary/50 text-foreground',
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-all',
                          selected ? 'border-primary bg-primary' : 'border-border',
                        )}>
                          {selected && <div className="w-1.5 h-1.5 rounded-full bg-primary-foreground" />}
                        </div>
                        {opt.text}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setCurrentQ((q) => Math.max(0, q - 1))}
                  disabled={currentQ === 0}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-medium disabled:opacity-30 hover:bg-secondary transition-colors"
                >
                  <IconArrowLeft className="w-4 h-4" /> Previous
                </button>

                <span className="text-xs text-muted-foreground">
                  {Object.keys(answers).length}/{totalQ} answered
                </span>

                <button
                  onClick={handleNext}
                  disabled={!isAnswered}
                  className={cn(
                    'flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold transition-all',
                    isAnswered
                      ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                      : 'bg-secondary text-muted-foreground cursor-not-allowed opacity-50',
                  )}
                >
                  {isLast ? 'Submit' : 'Next'} <IconArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Submitting */}
          {phase === 'submitting' && !error && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <IconLoader className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Submitting your answers…</p>
            </div>
          )}

          {/* Done */}
          {phase === 'done' && (
            <div className="flex flex-col items-center justify-center py-12 gap-5 text-center animate-fade-in">
              <div className="w-20 h-20 rounded-3xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                <IconCheckCircle className="w-10 h-10 text-emerald-500" />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold mb-1">Assessment Complete!</h3>
                <p className="text-muted-foreground text-sm">
                  Your results have been recorded. Your AI career recommendations will update to reflect your latest scores.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => { onComplete(); onClose(); }}
                  className="btn-primary px-6 py-2.5 text-sm flex items-center gap-2"
                >
                  <IconSparkles className="w-4 h-4" /> View Recommendations
                </button>
                <button onClick={onClose} className="btn-ghost px-4 py-2.5 text-sm">Close</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Type configs ──────────────────────────────────────────────────────────────

const typeConfig: Record<string, { label: string; color: string; icon: React.ElementType; gradient: string }> = {
  personality: { label: 'Personality', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300', icon: IconBrain,      gradient: 'from-purple-500 to-violet-600' },
  aptitude:    { label: 'Aptitude',    color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',          icon: IconZap,        gradient: 'from-sky-400 to-blue-500' },
  skill:       { label: 'Skill',       color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', icon: IconTarget,  gradient: 'from-emerald-400 to-teal-500' },
  interest:    { label: 'Interest',    color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',      icon: IconTrendingUp, gradient: 'from-amber-400 to-orange-500' },
};

const TYPE_FILTERS = ['', 'personality', 'aptitude', 'interest', 'skill'];
const TYPE_LABELS  = { '': 'All', personality: 'Personality', aptitude: 'Aptitude', interest: 'Interest', skill: 'Skill' };

// ── Page ──────────────────────────────────────────────────────────────────────

export default function DashboardAssessmentsPage() {
  const queryClient                         = useQueryClient();
  const [filter, setFilter]                 = useState('');
  const [activeModal, setActiveModal]       = useState<{ slug: string; title: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['assessments', filter],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: '20' });
      if (filter) params.set('type', filter);
      const res = await apiClient.get<PaginatedResponse<Assessment>>(`/assessments?${params}`);
      return res.data;
    },
  });

  const { data: myResults, refetch: refetchResults } = useQuery({
    queryKey: ['myResults'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<AssessmentResult[]>>('/assessments/results/me');
      return res.data.data;
    },
  });

  const completedByAssessmentId = new Map(
    myResults?.filter((r) => r.status === 'completed').map((r) => [r.assessmentId, r])
  );

  const assessments    = data?.data ?? [];
  const completedCount = completedByAssessmentId.size;

  function handleComplete() {
    refetchResults();
    queryClient.invalidateQueries({ queryKey: ['recommendations'] });
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Assessments</h1>
          <p className="text-muted-foreground mt-1">
            Complete all three core assessments to unlock your AI career recommendations
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary">
          <IconCheckCircle className={cn('w-4 h-4', completedCount >= 3 ? 'text-emerald-500' : 'text-muted-foreground')} />
          <span className="text-sm font-medium">{completedCount} / {assessments.length} completed</span>
        </div>
      </div>

      {/* Progress banner */}
      {completedCount < 3 && assessments.length > 0 && (
        <div className="rounded-2xl border bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 p-4 text-sm">
          <p className="font-semibold text-amber-800 dark:text-amber-200 mb-1">Complete all three core assessments</p>
          <p className="text-amber-700 dark:text-amber-300">
            You need personality, aptitude, and interest assessments completed to generate AI career recommendations.
          </p>
        </div>
      )}

      {/* Type filter */}
      <div className="flex gap-2 flex-wrap">
        {TYPE_FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
              filter === f ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground')}>
            {TYPE_LABELS[f as keyof typeof TYPE_LABELS]}
          </button>
        ))}
      </div>

      {/* Assessment cards */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="rounded-2xl border bg-card p-6 animate-pulse h-32" />)}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {assessments.map((a) => {
            const cfg        = typeConfig[a.type] ?? typeConfig.skill;
            const Icon       = cfg.icon;
            const result     = completedByAssessmentId.get(a.id);
            const isCompleted = !!result;

            return (
              <div
                key={a.id}
                className={cn(
                  'rounded-2xl border bg-card p-6 flex flex-col gap-4 transition-all hover:shadow-md',
                  isCompleted && 'border-emerald-200 dark:border-emerald-800/60',
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cfg.gradient} flex items-center justify-center shrink-0`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">{a.title}</h3>
                      {isCompleted ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-1 shrink-0">
                          <IconCheckCircle className="w-3 h-3" /> Done
                        </span>
                      ) : (
                        <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium shrink-0', cfg.color)}>
                          {cfg.label}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.description}</p>
                  </div>
                </div>

                {/* Meta */}
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><IconClipboard className="w-3 h-3" /> {a.totalQuestions} questions</span>
                  <span className="flex items-center gap-1"><IconClock className="w-3 h-3" /> ~{a.estimatedDuration} min</span>
                  {isCompleted && result && (
                    <span className="ml-auto font-semibold text-emerald-600">{Math.round(result.percentage)}% score</span>
                  )}
                </div>

                <button
                  onClick={() => setActiveModal({ slug: a.slug, title: a.title })}
                  className={cn(
                    'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all',
                    isCompleted
                      ? 'bg-secondary text-foreground hover:bg-secondary/80'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-artistic',
                  )}
                >
                  {isCompleted
                    ? <>Retake Assessment <IconChevronRight className="w-4 h-4" /></>
                    : <>Start Assessment <IconChevronRight className="w-4 h-4" /></>
                  }
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Assessment taking modal */}
      {activeModal && (
        <AssessmentModal
          slug={activeModal.slug}
          title={activeModal.title}
          onClose={() => setActiveModal(null)}
          onComplete={handleComplete}
        />
      )}
    </div>
  );
}
