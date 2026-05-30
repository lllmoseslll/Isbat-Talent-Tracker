'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { IconBrain, IconCheckCircle, IconChevronRight, IconLoader, IconSparkles, IconTarget, IconTrendingUp, IconUser, IconClipboard, IconUsers } from '../../lib/icons';
import apiClient from '../../lib/axios';
import { useAuthStore } from '../../stores/auth.store';
import { ApiResponse } from '../../types';
import { cn } from '../../lib/utils';

// ── Types ────────────────────────────────────────────────────────────────────
interface Option { id: string; text: string; value: string; score: number; category?: string }
interface Question { id: string; text: string; type: 'multiple_choice' | 'scale'; options: Option[]; category: string; order: number }
interface Assessment { id: string; title: string; slug: string; description: string; type: string; instructions: string; totalQuestions: number; estimatedDuration: number; questions: Question[] }
interface CareerMatch { careerId: string; careerTitle: string; compatibilityScore: number; matchReasons: string[]; skillGaps: string[]; learningPath: string[]; estimatedTimeToReach: string }
interface Recommendation { careerMatches: CareerMatch[]; overallInsights: string[]; strengthAreas: string[]; developmentAreas: string[] }

// ── Steps config ─────────────────────────────────────────────────────────────
const STEPS = [
  { id: 'welcome',      label: 'Welcome',      icon: IconBrain },
  { id: 'profile',      label: 'About You',    icon: IconUser },
  { id: 'interest',     label: 'Interests',    icon: IconTarget },
  { id: 'aptitude',     label: 'Aptitude',     icon: IconClipboard },
  { id: 'personality',  label: 'Personality',  icon: IconTrendingUp },
  { id: 'results',      label: 'Results',      icon: IconSparkles },
];

// ── Progress Bar ─────────────────────────────────────────────────────────────
function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          const done = i < current;
          const active = i === current;
          return (
            <div key={step.id} className="flex items-center flex-1">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all',
                done ? 'bg-primary text-primary-foreground' : active ? 'bg-primary/20 text-primary ring-2 ring-primary' : 'bg-secondary text-muted-foreground'
              )}>
                {done ? <IconCheckCircle className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn('h-0.5 flex-1 mx-1 transition-all', i < current ? 'bg-primary' : 'bg-secondary')} />
              )}
            </div>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground text-center">Step {current + 1} of {total} — {STEPS[current]?.label}</p>
    </div>
  );
}

// ── Welcome Step ─────────────────────────────────────────────────────────────
function WelcomeStep({ name, onNext }: { name: string; onNext: () => void }) {
  return (
    <div className="text-center space-y-6 animate-fade-in">
      <div className="w-20 h-20 rounded-3xl bg-gradient-artistic flex items-center justify-center mx-auto shadow-artistic">
        <IconBrain className="w-10 h-10 text-white" />
      </div>
      <div>
        <h1 className="font-display text-3xl font-bold">Welcome, {name}!</h1>
        <p className="text-muted-foreground mt-2 text-lg">Let's discover the career that's right for you.</p>
      </div>

      {/* Onboarding steps */}
      <div className="bg-secondary/50 rounded-2xl p-6 text-left space-y-3 max-w-md mx-auto">
        <p className="font-semibold text-sm mb-4">What we'll do in the next 5–10 minutes:</p>
        {[
          { num: '1', text: 'Tell us about yourself, your interests, and career goals' },
          { num: '2', text: 'Complete a short Interest Inventory (8 questions)' },
          { num: '3', text: 'Take an Aptitude Test (8 questions)' },
          { num: '4', text: 'Complete a Personality & Work-Style Profile (8 questions)' },
          { num: '5', text: 'Get AI-powered career recommendations based on your results' },
        ].map(({ num, text }) => (
          <div key={num} className="flex items-start gap-3 text-sm">
            <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{num}</span>
            <span className="text-muted-foreground">{text}</span>
          </div>
        ))}
      </div>

      {/* Full 7-step overview */}
      <div className="rounded-2xl border bg-card p-5 text-left max-w-md mx-auto">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Your Full Journey After Onboarding</p>
        <div className="space-y-2">
          {[
            { icon: IconTarget,  text: 'Browse and select careers that excite you' },
            { icon: IconUsers,   text: 'A counselor reviews your selection' },
            { icon: IconSparkles, text: 'Receive personalised feedback and a career plan' },
          ].map(({ icon: Icon, text }, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon className="w-4 h-4 text-primary shrink-0" />
              {text}
            </div>
          ))}
        </div>
      </div>

      <button onClick={onNext} className="btn-primary px-8 py-3 text-base glow">
        Let's Get Started <IconChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

// ── Career field quick-select chips ─────────────────────────────────────────
const CAREER_FIELDS = [
  'Technology', 'Healthcare', 'Engineering', 'Business', 'Finance',
  'Education', 'Law', 'Arts & Design', 'Science & Research', 'Social Work',
  'Media & Communications', 'Agriculture', 'Architecture', 'Hospitality', 'Politics & Government',
];

// ── Profile Step ─────────────────────────────────────────────────────────────
function ProfileStep({ onNext }: {
  onNext: (data: {
    bio: string; interests: string[]; careerGoals: string[];
    preferredCareerFields: string[]; institution: string; gradeLevel: string;
  }) => void;
}) {
  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState('');
  const [goals, setGoals] = useState('');
  const [institution, setInstitution] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [selectedFields, setSelectedFields] = useState<string[]>([]);

  const toggleField = (field: string) => {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  };

  const submit = () => {
    onNext({
      bio,
      interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
      careerGoals: goals.split(',').map((s) => s.trim()).filter(Boolean),
      preferredCareerFields: selectedFields,
      institution,
      gradeLevel,
    });
  };

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div>
        <h2 className="text-2xl font-bold">Tell us about yourself</h2>
        <p className="text-muted-foreground mt-1">This data directly powers your AI career recommendations.</p>
      </div>
      <div className="space-y-5">
        {/* Preferred career fields — most important for AI scoring */}
        <div>
          <label className="text-sm font-medium block mb-1.5">
            Which career fields interest you?{' '}
            <span className="text-primary font-semibold">(used for AI scoring)</span>
          </label>
          <p className="text-xs text-muted-foreground mb-3">
            Select all that apply — these directly boost matching careers in your recommendations.
          </p>
          <div className="flex flex-wrap gap-2">
            {CAREER_FIELDS.map((field) => (
              <button
                key={field}
                type="button"
                onClick={() => toggleField(field)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
                  selectedFields.includes(field)
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                )}
              >
                {field}
              </button>
            ))}
          </div>
          {selectedFields.length > 0 && (
            <p className="text-xs text-primary mt-2 font-medium">
              ✓ {selectedFields.length} field{selectedFields.length > 1 ? 's' : ''} selected
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium block mb-1.5">What are your career goals?</label>
          <input value={goals} onChange={(e) => setGoals(e.target.value)}
            placeholder="e.g. Become a software engineer, Work in healthcare"
            className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary transition-all" />
          <p className="text-xs text-muted-foreground mt-1">Separate multiple goals with a comma</p>
        </div>

        <div>
          <label className="text-sm font-medium block mb-1.5">What are your interests?</label>
          <input value={interests} onChange={(e) => setInterests(e.target.value)}
            placeholder="e.g. Technology, Mathematics, Art, Science"
            className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary transition-all" />
          <p className="text-xs text-muted-foreground mt-1">Separate with commas</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium block mb-1.5">School / University <span className="text-muted-foreground font-normal">(optional)</span></label>
            <input value={institution} onChange={(e) => setInstitution(e.target.value)}
              placeholder="e.g. University of Lagos"
              className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary transition-all" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5">Grade / Year <span className="text-muted-foreground font-normal">(optional)</span></label>
            <input value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)}
              placeholder="e.g. Year 3, Grade 12"
              className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary transition-all" />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium block mb-1.5">Brief bio <span className="text-muted-foreground font-normal">(optional)</span></label>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3}
            placeholder="Tell us about yourself, your strengths, or what you enjoy..."
            className="w-full rounded-xl border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary transition-all resize-none" />
        </div>
      </div>

      <button
        onClick={submit}
        className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold py-3 rounded-xl hover:bg-primary/90 transition-colors"
      >
        Continue to Assessments <IconChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

// ── Assessment Step ──────────────────────────────────────────────────────────
function AssessmentStep({ assessment, onComplete }: { assessment: Assessment; onComplete: (answers: Record<string, string>) => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);

  const questions = assessment.questions;
  const q = questions[current];
  const answered = Object.keys(answers).length;
  const isLast = current === questions.length - 1;
  const canProceed = !!answers[q?.id];

  const handleSelect = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const next = () => {
    if (isLast) { onComplete(answers); return; }
    setCurrent((c) => c + 1);
  };

  const prev = () => setCurrent((c) => Math.max(0, c - 1));

  if (!q) return null;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wide">
            {assessment.type.replace('_', ' ')}
          </span>
          <span className="text-sm text-muted-foreground">{current + 1} / {questions.length}</span>
        </div>
        <h2 className="text-xl font-bold">{assessment.title}</h2>
        {current === 0 && (
          <p className="text-sm text-muted-foreground mt-1 p-3 bg-secondary/50 rounded-xl">{assessment.instructions}</p>
        )}
      </div>

      {/* Progress within assessment */}
      <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
        <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${((current + 1) / questions.length) * 100}%` }} />
      </div>

      {/* Question */}
      <div className="rounded-2xl border bg-card p-6">
        <p className="font-semibold text-base mb-4 leading-relaxed whitespace-pre-line">{q.text}</p>

        {q.type === 'multiple_choice' ? (
          <div className="space-y-2.5">
            {q.options.map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleSelect(q.id, opt.value)}
                className={cn(
                  'w-full text-left px-4 py-3 rounded-xl border text-sm transition-all',
                  answers[q.id] === opt.value
                    ? 'border-primary bg-primary/10 text-primary font-medium'
                    : 'border-border hover:border-primary/50 hover:bg-secondary/50'
                )}
              >
                <span className={cn(
                  'inline-flex w-6 h-6 rounded-full border items-center justify-center text-xs font-bold mr-3 shrink-0',
                  answers[q.id] === opt.value ? 'border-primary bg-primary text-primary-foreground' : 'border-border'
                )}>
                  {String.fromCharCode(65 + q.options.indexOf(opt))}
                </span>
                {opt.text}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
              <span>Not at all like me</span>
              <span>Very much like me</span>
            </div>
            <div className="flex gap-3 justify-center">
              {q.options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleSelect(q.id, opt.value)}
                  className={cn(
                    'w-12 h-12 rounded-xl border font-bold text-base transition-all',
                    answers[q.id] === opt.value
                      ? 'border-primary bg-primary text-primary-foreground scale-110'
                      : 'border-border hover:border-primary/50 hover:bg-secondary'
                  )}
                >
                  {opt.value}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button onClick={prev} disabled={current === 0}
          className="px-4 py-2 rounded-lg border text-sm font-medium disabled:opacity-30 hover:bg-secondary transition-colors">
          Back
        </button>
        <span className="text-xs text-muted-foreground">{answered} of {questions.length} answered</span>
        <button onClick={next} disabled={!canProceed}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2 rounded-lg text-sm font-semibold disabled:opacity-40 hover:bg-primary/90 transition-colors">
          {isLast ? 'Submit' : 'Next'} <IconChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ── Results Step ─────────────────────────────────────────────────────────────
function ResultsStep({ recommendation, isLoading, onDone }: { recommendation: Recommendation | null; isLoading: boolean; onDone: () => void }) {
  if (isLoading) {
    return (
      <div className="text-center space-y-6 py-8">
        <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto animate-pulse">
          <IconSparkles className="w-10 h-10 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Analysing your results...</h2>
          <p className="text-muted-foreground mt-2">Isbato AI is matching your profile to career paths</p>
        </div>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <IconLoader className="w-4 h-4 animate-spin" />
          This usually takes 5–15 seconds
        </div>
      </div>
    );
  }

  const matches = (recommendation?.careerMatches ?? []) as CareerMatch[];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
          <IconCheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold">Your Career Matches Are Ready!</h2>
        <p className="text-muted-foreground mt-1">Based on your interests, aptitude, and personality profile</p>
      </div>

      {recommendation?.overallInsights && recommendation.overallInsights.length > 0 && (
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5">
          <p className="text-sm font-semibold text-primary mb-2 flex items-center gap-2">
            <IconSparkles className="w-4 h-4" /> AI Insights
          </p>
          <ul className="space-y-1.5">
            {recommendation.overallInsights.map((insight, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />{insight}
              </li>
            ))}
          </ul>
        </div>
      )}

      {matches.length > 0 ? (
        <div className="space-y-3">
          <h3 className="font-semibold">Top {matches.length} Career Matches</h3>
          {matches.slice(0, 5).map((match, i) => (
            <div key={match.careerId} className="flex items-center gap-4 p-4 rounded-xl border bg-card hover:shadow-sm transition-all">
              <div className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm',
                i === 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30' : 'bg-secondary text-muted-foreground'
              )}>
                #{i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{match.careerTitle}</p>
                {match.matchReasons[0] && <p className="text-xs text-muted-foreground mt-0.5 truncate">{match.matchReasons[0]}</p>}
              </div>
              <div className="text-right shrink-0">
                <p className={cn(
                  'text-lg font-bold',
                  match.compatibilityScore >= 70 ? 'text-green-600' : match.compatibilityScore >= 50 ? 'text-primary' : 'text-muted-foreground'
                )}>{match.compatibilityScore}%</p>
                <p className="text-xs text-muted-foreground">match</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground text-sm">
          No matches yet — complete your profile to improve recommendations.
        </div>
      )}

      {recommendation?.strengthAreas && recommendation.strengthAreas.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border bg-card p-4">
            <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Your Strengths</p>
            <div className="flex flex-wrap gap-1.5">
              {recommendation.strengthAreas.map((s) => (
                <span key={s} className="px-2.5 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-medium">{s}</span>
              ))}
            </div>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Areas to Develop</p>
            <div className="flex flex-wrap gap-1.5">
              {(recommendation.developmentAreas ?? []).map((s) => (
                <span key={s} className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs font-medium">{s}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      <button onClick={onDone} className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold py-3.5 rounded-xl hover:bg-primary/90 transition-colors text-base">
        Go to My Dashboard <IconChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

// ── Main Onboarding Page ─────────────────────────────────────────────────────
export default function OnboardingPage() {
  const router = useRouter();
  const { user, isAuthenticated, _hasHydrated } = useAuthStore();

  const [step, setStep] = useState(0); // 0=welcome,1=profile,2=interest,3=aptitude,4=personality,5=results
  const [profileData, setProfileData] = useState<Record<string, unknown>>({});
  const [completedAssessments, setCompletedAssessments] = useState<string[]>([]);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    if (!_hasHydrated) return;
    if (!isAuthenticated) { router.replace('/auth/login'); return; }
    if (user?.role !== 'student') { router.replace('/dashboard'); }
  }, [_hasHydrated, isAuthenticated, user, router]);

  const { data: assessments = [] } = useQuery<Assessment[]>({
    queryKey: ['onboarding-assessments'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<Assessment[]>>('/onboarding/assessments');
      return res.data.data;
    },
    enabled: isAuthenticated,
  });

  const interestAssessment = assessments.find((a) => a.type === 'interest');
  const aptitudeAssessment = assessments.find((a) => a.type === 'aptitude');
  const personalityAssessment = assessments.find((a) => a.type === 'personality');

  const submitAssessmentMutation = useMutation({
    mutationFn: async ({ slug, answers }: { slug: string; answers: Record<string, string> }) => {
      const startRes = await apiClient.post<ApiResponse<{ resultId: string }>>(`/assessments/${slug}/start`);
      const resultId = startRes.data.data.resultId;
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedOption]) => ({ questionId, selectedOption }));
      await apiClient.post(`/assessments/results/${resultId}/submit`, { answers: formattedAnswers });
    },
  });

  const completeMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post<ApiResponse<unknown>>('/onboarding/complete', { profileData });
      return res.data;
    },
  });

  const fetchRecommendation = async () => {
    try {
      const res = await apiClient.get<ApiResponse<Recommendation>>('/careers/recommendations/me');
      setRecommendation(res.data.data);
    } catch {
      setRecommendation(null);
    }
  };

  const handleProfileDone = (data: Record<string, unknown>) => {
    setProfileData(data);
    setStep(2);
  };

  const handleAssessmentComplete = async (assessment: Assessment, answers: Record<string, string>) => {
    try {
      await submitAssessmentMutation.mutateAsync({ slug: assessment.slug, answers });
      setCompletedAssessments((prev) => [...prev, assessment.slug]);
    } catch {
      // Non-fatal — continue
    }

    const nextStep = step + 1;

    if (nextStep === 5) {
      // All assessments done — finalize
      setStep(5);
      setIsFinishing(true);
      try {
        await completeMutation.mutateAsync();
        await fetchRecommendation();
      } finally {
        setIsFinishing(false);
      }
    } else {
      setStep(nextStep);
    }
  };

  const handleDone = () => router.push('/dashboard');

  if (!_hasHydrated || !isAuthenticated || user?.role !== 'student') return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20 flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <IconBrain className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold">Isbat Talent Tracker</span>
          <span className="ml-auto text-sm text-muted-foreground">Career Discovery</span>
        </div>
      </header>

      {/* Progress */}
      {step > 0 && step < 5 && (
        <div className="max-w-3xl mx-auto w-full px-4 pt-6">
          <ProgressBar current={step} total={STEPS.length} />
        </div>
      )}

      {/* Content */}
      <main className="flex-1 flex items-start justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {step === 0 && <WelcomeStep name={user?.firstName ?? 'there'} onNext={() => setStep(1)} />}
          {step === 1 && <ProfileStep onNext={handleProfileDone} />}
          {step === 2 && interestAssessment && (
            <AssessmentStep
              assessment={interestAssessment}
              onComplete={(answers) => handleAssessmentComplete(interestAssessment, answers)}
            />
          )}
          {step === 3 && aptitudeAssessment && (
            <AssessmentStep
              assessment={aptitudeAssessment}
              onComplete={(answers) => handleAssessmentComplete(aptitudeAssessment, answers)}
            />
          )}
          {step === 4 && personalityAssessment && (
            <AssessmentStep
              assessment={personalityAssessment}
              onComplete={(answers) => handleAssessmentComplete(personalityAssessment, answers)}
            />
          )}
          {step === 5 && (
            <ResultsStep
              recommendation={recommendation}
              isLoading={isFinishing}
              onDone={handleDone}
            />
          )}

          {/* Loading state for missing assessments */}
          {((step === 2 && !interestAssessment) || (step === 3 && !aptitudeAssessment) || (step === 4 && !personalityAssessment)) && (
            <div className="text-center py-12">
              <IconLoader className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
              <p className="text-muted-foreground">Loading assessment...</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
