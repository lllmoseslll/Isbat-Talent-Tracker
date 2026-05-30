'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  IconDollar, IconTrendingUp, IconGradCap, IconBriefcase,
  IconCheckCircle, IconChevronRight, IconBookOpen, IconAward,
} from '../../../lib/icons';
import apiClient from '../../../lib/axios';
import { ApiResponse, Career } from '../../../types';
import { formatCurrency } from '../../../lib/utils';
import { useAuthStore } from '../../../stores/auth.store';

const outlookConfig = {
  high_demand: { label: 'High Demand', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' },
  growing:     { label: 'Growing',     color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' },
  stable:      { label: 'Stable',      color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  declining:   { label: 'Declining',   color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
};

export default function CareerDetailPage() {
  const { slug }  = useParams<{ slug: string }>();
  const router    = useRouter();
  const { user }  = useAuthStore();
  const isStudent = user?.role === 'student';

  const { data: career, isLoading, error } = useQuery({
    queryKey: ['career', slug],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<Career>>(`/careers/${slug}`);
      return res.data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-secondary rounded w-1/3" />
          <div className="h-4 bg-secondary rounded w-2/3" />
          <div className="h-32 bg-secondary rounded" />
        </div>
      </div>
    );
  }

  if (error || !career) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center">
        <p className="text-muted-foreground">Career not found.</p>
        <button onClick={() => router.back()} className="text-primary hover:underline mt-2 inline-block">← Go back</button>
      </div>
    );
  }

  const outlook = outlookConfig[career.jobOutlook] ?? outlookConfig.stable;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="rounded-2xl border bg-card p-8 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
              <IconBriefcase className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{career.title}</h1>
              <p className="text-muted-foreground mt-1">{career.industry}{career.subIndustry ? ` · ${career.subIndustry}` : ''}</p>
            </div>
          </div>
          <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${outlook.color}`}>{outlook.label}</span>
        </div>

        <p className="mt-4 text-muted-foreground leading-relaxed">{career.description}</p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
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
              <p className="font-medium">{outlook.label}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {career.requiredSkills.length > 0 && (
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-semibold mb-3 flex items-center gap-2"><IconCheckCircle className="w-4 h-4 text-primary" /> Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {career.requiredSkills.map((s) => <span key={s} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">{s}</span>)}
            </div>
          </div>
        )}

        {career.preferredSkills.length > 0 && (
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-semibold mb-3 flex items-center gap-2"><IconCheckCircle className="w-4 h-4 text-muted-foreground" /> Preferred Skills</h2>
            <div className="flex flex-wrap gap-2">
              {career.preferredSkills.map((s) => <span key={s} className="px-3 py-1 rounded-full bg-secondary text-sm">{s}</span>)}
            </div>
          </div>
        )}

        {career.keyResponsibilities.length > 0 && (
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-semibold mb-3">Key Responsibilities</h2>
            <ul className="space-y-2">
              {career.keyResponsibilities.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />{r}
                </li>
              ))}
            </ul>
          </div>
        )}

        {career.personalityTraits.length > 0 && (
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-semibold mb-3">Best Suited For</h2>
            <div className="flex flex-wrap gap-2">
              {career.personalityTraits.map((t) => <span key={t} className="px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm">{t}</span>)}
            </div>
          </div>
        )}

        {career.recommendedSubjects.length > 0 && (
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-semibold mb-3 flex items-center gap-2"><IconBookOpen className="w-4 h-4 text-primary" /> Recommended Subjects</h2>
            <div className="flex flex-wrap gap-2">
              {career.recommendedSubjects.map((s) => <span key={s} className="px-3 py-1 rounded-full bg-secondary text-sm">{s}</span>)}
            </div>
          </div>
        )}

        {career.certifications.length > 0 && (
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-semibold mb-3 flex items-center gap-2"><IconAward className="w-4 h-4 text-primary" /> Certifications</h2>
            <ul className="space-y-1.5">
              {career.certifications.map((c, i) => (
                <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                  <IconCheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0" />{c}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {career.pathways && career.pathways.length > 0 && (
        <div className="rounded-2xl border bg-card p-6 mt-6">
          <h2 className="font-semibold mb-4">Career Pathway</h2>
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

      {/* Footer — student-only CTA, no /careers back link */}
      <div className="mt-6 flex items-center justify-between">
        <button onClick={() => router.back()} className="text-sm text-muted-foreground hover:text-foreground transition-colors">← Go back</button>
        {isStudent && (
          <Link href="/dashboard/recommendations" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors">
            See My Career Matches <IconChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
