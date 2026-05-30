'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { IconBrain, IconClock, IconCheckCircle, IconChevronRight, IconLoader, IconClipboard } from '../../lib/icons';
import apiClient from '../../lib/axios';
import { PaginatedResponse, Assessment, AssessmentResult, ApiResponse } from '../../types';
import { useAuthStore } from '../../stores/auth.store';

const typeConfig = {
  personality: { label: 'Personality', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' },
  aptitude: { label: 'Aptitude', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' },
  skill: { label: 'Skill', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' },
  interest: { label: 'Interest', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' },
};

export default function AssessmentsPage() {
  const { isAuthenticated, user } = useAuthStore();
  const [filter, setFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['assessments', filter],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: '20' });
      if (filter) params.set('type', filter);
      const res = await apiClient.get<PaginatedResponse<Assessment>>(`/assessments?${params}`);
      return res.data;
    },
  });

  const { data: myResults } = useQuery({
    queryKey: ['myResults'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<AssessmentResult[]>>('/assessments/results/me');
      return res.data.data;
    },
    enabled: isAuthenticated && user?.role === 'student',
  });

  const completedIds = new Set(myResults?.map((r) => r.assessmentId) ?? []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Assessments</h1>
        <p className="text-muted-foreground mt-1">
          Take assessments to unlock personalized AI career recommendations
        </p>
      </div>

      {/* My Results Summary */}
      {myResults && myResults.length > 0 && (
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <IconCheckCircle className="w-4 h-4 text-green-500" /> Completed Assessments
          </h2>
          <div className="space-y-2">
            {myResults.map((result) => (
              <div key={result.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <div>
                  <p className="font-medium text-sm">{result.assessmentTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    Score: <span className="font-medium">{result.percentage}%</span>
                    {result.passed !== null && result.passed !== undefined && (
                      <span className={`ml-2 ${result.passed ? 'text-green-600' : 'text-red-500'}`}>
                        {result.passed ? '· Passed' : '· Not passed'}
                      </span>
                    )}
                    {result.completedAt && ` · ${new Date(result.completedAt).toLocaleDateString()}`}
                  </p>
                </div>
                <IconCheckCircle className="w-5 h-5 text-green-500" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* IconFilter */}
      <div className="flex gap-2 flex-wrap">
        {[{ value: '', label: 'All' }, { value: 'personality', label: 'Personality' }, { value: 'aptitude', label: 'Aptitude' }, { value: 'skill', label: 'Skill' }, { value: 'interest', label: 'Interest' }].map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === opt.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Assessments Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border bg-card p-6 h-40 animate-pulse space-y-3">
              <div className="w-24 h-5 bg-secondary rounded-full" />
              <div className="h-4 bg-secondary rounded w-3/4" />
              <div className="h-3 bg-secondary rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : data?.data.length === 0 ? (
        <div className="text-center py-16 rounded-2xl border bg-card">
          <IconClipboard className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="font-medium">No assessments available yet</p>
          <p className="text-sm text-muted-foreground mt-1">Check back later — assessments will be added by administrators.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.data.map((assessment) => {
            const config = typeConfig[assessment.type] ?? typeConfig.personality;
            const isCompleted = completedIds.has(assessment.id);
            return (
              <div key={assessment.id} className={`rounded-2xl border bg-card p-6 flex flex-col hover:shadow-md transition-all ${isCompleted ? 'opacity-75' : ''}`}>
                <div className="flex items-start justify-between mb-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
                    {config.label}
                  </span>
                  {isCompleted && <IconCheckCircle className="w-5 h-5 text-green-500 shrink-0" />}
                </div>
                <h3 className="font-semibold mb-2">{assessment.title}</h3>
                <p className="text-sm text-muted-foreground flex-1 line-clamp-2 mb-4">{assessment.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <IconBrain className="w-3.5 h-3.5" /> {assessment.totalQuestions} questions
                    </span>
                    <span className="flex items-center gap-1">
                      <IconClock className="w-3.5 h-3.5" /> ~{assessment.estimatedDuration} min
                    </span>
                  </div>
                  {isAuthenticated && user?.role === 'student' && (
                    <AssessmentStartButton slug={assessment.slug} isCompleted={isCompleted} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AssessmentStartButton({ slug, isCompleted }: { slug: string; isCompleted: boolean }) {
  const queryClient = useQueryClient();
  const start = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post<ApiResponse<{ resultId: string }>>(`/assessments/${slug}/start`);
      return res.data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['myResults'] }),
  });

  return (
    <button
      onClick={() => start.mutate()}
      disabled={start.isPending}
      className="inline-flex items-center gap-1.5 text-sm text-primary font-medium hover:underline disabled:opacity-50"
    >
      {start.isPending ? (
        <IconLoader className="w-4 h-4 animate-spin" />
      ) : (
        <>
          {isCompleted ? 'Retake' : 'Start'}
          <IconChevronRight className="w-4 h-4" />
        </>
      )}
    </button>
  );
}
