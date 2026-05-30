'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  IconLightbulb, IconMail, IconPhone, IconMapPin, IconAlert,
  IconCompass, IconStar, IconStarFilled, IconCheck,
} from '../../../lib/icons';
import apiClient from '../../../lib/axios';
import { PaginatedResponse, CounselorAdvice, AdviceCategory } from '../../../types';
import { formatDate, cn } from '../../../lib/utils';
import { useAuthStore } from '../../../stores/auth.store';

// ── Config ────────────────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<string, { label: string; chip: string; stripe: string }> = {
  'general':           { label: 'General',           chip: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',          stripe: 'from-slate-400 to-slate-500' },
  'career-path':       { label: 'Career Path',       chip: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',            stripe: 'from-blue-400 to-blue-600' },
  'skill-development': { label: 'Skill Development', chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', stripe: 'from-emerald-400 to-emerald-600' },
  'study-tips':        { label: 'Study Tips',        chip: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',        stripe: 'from-amber-400 to-amber-500' },
  'motivation':        { label: 'Motivation',        chip: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',    stripe: 'from-purple-400 to-purple-600' },
  'further-education': { label: 'Further Education', chip: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',            stripe: 'from-rose-400 to-rose-500' },
};

const AVATAR_GRADIENTS = [
  'from-sky-500 to-blue-600', 'from-violet-500 to-purple-600',
  'from-emerald-500 to-teal-600', 'from-amber-500 to-orange-600', 'from-rose-500 to-pink-600',
];

function counselorGradient(name: string) {
  const code = name.charCodeAt(0) + (name.charCodeAt(1) || 0);
  return AVATAR_GRADIENTS[code % AVATAR_GRADIENTS.length];
}

// ── Star Rating Component ─────────────────────────────────────────────────────

function StarRating({ adviceId, ratings = [], currentUserId }: {
  adviceId: string;
  ratings: { userId: string; rating: number }[];
  currentUserId: string;
}) {
  const queryClient = useQueryClient();
  const [hovered, setHovered] = useState(0);

  const myRating      = ratings.find((r) => r.userId === currentUserId)?.rating ?? 0;
  const totalRatings  = ratings.length;
  const avgRating     = totalRatings > 0
    ? Math.round((ratings.reduce((s, r) => s + r.rating, 0) / totalRatings) * 10) / 10
    : 0;

  const rateMutation = useMutation({
    mutationFn: async (rating: number) => {
      await apiClient.post(`/advice/${adviceId}/rate`, { rating });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studentAdvice'] });
    },
  });

  const displayScore = hovered || myRating;

  return (
    <div className="pt-3 border-t">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {/* Star picker */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground mr-1">Rate this:</span>
          {[1, 2, 3, 4, 5].map((n) => {
            const filled = n <= displayScore;
            return (
              <button
                key={n}
                onMouseEnter={() => setHovered(n)}
                onMouseLeave={() => setHovered(0)}
                onClick={() => rateMutation.mutate(n)}
                disabled={rateMutation.isPending}
                className="transition-transform hover:scale-110 focus:outline-none disabled:opacity-50"
                title={['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][n]}
              >
                {filled
                  ? <IconStarFilled className="w-5 h-5 text-amber-400" />
                  : <IconStar       className="w-5 h-5 text-muted-foreground/30 hover:text-amber-300" />
                }
              </button>
            );
          })}
          {myRating > 0 && (
            <span className="ml-1 flex items-center gap-1 text-xs text-emerald-600 font-medium">
              <IconCheck className="w-3 h-3" /> Rated
            </span>
          )}
        </div>

        {/* Aggregate score */}
        {totalRatings > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <IconStarFilled className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold text-foreground">{avgRating}</span>
            <span>/ 5 · {totalRatings} rating{totalRatings !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Advice Card ───────────────────────────────────────────────────────────────

function AdviceCard({ advice, currentUserId }: { advice: CounselorAdvice; currentUserId: string }) {
  const cat        = CATEGORY_CONFIG[advice.category] ?? CATEGORY_CONFIG.general;
  const hasContact = advice.contactEmail || advice.contactPhone || advice.contactOffice;
  const initials   = `${advice.counselor.firstName[0] ?? ''}${advice.counselor.lastName[0] ?? ''}`.toUpperCase();
  const gradient   = counselorGradient(advice.counselor.firstName + advice.counselor.lastName);

  return (
    <div className="rounded-2xl border bg-card overflow-hidden transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5">
      {/* Category stripe */}
      <div className={cn('h-1 w-full bg-gradient-to-r', cat.stripe)} />

      <div className="p-6 space-y-4">
        {/* Counselor header */}
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className={cn('w-11 h-11 rounded-full bg-gradient-to-br flex items-center justify-center shrink-0 text-sm font-bold text-white shadow-sm', gradient)}>
              {initials}
            </div>
            <div>
              <p className="font-semibold text-sm">{advice.counselor.firstName} {advice.counselor.lastName}</p>
              <p className="text-xs text-muted-foreground">{formatDate(advice.createdAt)}</p>
            </div>
          </div>
          <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium shrink-0', cat.chip)}>
            {cat.label}
          </span>
        </div>

        {/* Content */}
        <div>
          <h3 className="font-semibold text-base mb-2 leading-snug">{advice.title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{advice.content}</p>
        </div>

        {/* Contact info */}
        {hasContact && (
          <div className="pt-3 border-t space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Reach your counselor</p>
            <div className="flex flex-wrap gap-4">
              {advice.contactEmail && (
                <a href={`mailto:${advice.contactEmail}`} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
                  <IconMail className="w-3.5 h-3.5" /> {advice.contactEmail}
                </a>
              )}
              {advice.contactPhone && (
                <a href={`tel:${advice.contactPhone}`} className="flex items-center gap-1.5 text-sm text-primary hover:underline">
                  <IconPhone className="w-3.5 h-3.5" /> {advice.contactPhone}
                </a>
              )}
              {advice.contactOffice && (
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <IconMapPin className="w-3.5 h-3.5" /> {advice.contactOffice}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Star rating */}
        <StarRating
          adviceId={advice.id}
          ratings={advice.ratings ?? []}
          currentUserId={currentUserId}
        />
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CareerAdvicePage() {
  const { user }                      = useAuthStore();
  const [categoryFilter, setCategory] = useState<string>('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['studentAdvice'],
    queryFn: async () => {
      const res = await apiClient.get<PaginatedResponse<CounselorAdvice>>('/advice/student');
      return res.data;
    },
  });

  const allAdvice = data?.data ?? [];
  const filtered  = categoryFilter ? allAdvice.filter((a) => a.category === categoryFilter) : allAdvice;
  const categoryOptions = [
    { value: '', label: 'All' },
    ...Object.entries(CATEGORY_CONFIG).map(([value, { label }]) => ({ value, label })),
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-sm">
            <IconCompass className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold">Career Advice</h1>
        </div>
        <p className="text-muted-foreground mt-1 ml-0.5">Guidance and insights from your career counselors</p>
      </div>

      {/* Category filter pills */}
      {!isLoading && allAdvice.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {categoryOptions.map((opt) => (
            <button key={opt.value} onClick={() => setCategory(opt.value)}
              className={cn('px-3.5 py-1.5 rounded-full text-xs font-medium transition-all',
                categoryFilter === opt.value
                  ? 'bg-primary text-primary-foreground shadow-artistic'
                  : 'bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/70')}>
              {opt.label}
              {opt.value && <span className="ml-1.5 opacity-70">({allAdvice.filter((a) => a.category === opt.value).length})</span>}
            </button>
          ))}
        </div>
      )}

      {/* Skeletons */}
      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border bg-card overflow-hidden animate-pulse">
              <div className="h-1 bg-secondary" />
              <div className="p-6 space-y-3">
                <div className="flex gap-3"><div className="w-11 h-11 rounded-full bg-secondary shrink-0" /><div className="flex-1 space-y-2"><div className="h-4 bg-secondary rounded w-1/3" /><div className="h-3 bg-secondary rounded w-1/4" /></div></div>
                <div className="h-4 bg-secondary rounded w-3/4" />
                <div className="h-3 bg-secondary rounded" /><div className="h-3 bg-secondary rounded w-5/6" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl bg-destructive/10 text-destructive p-4 text-sm">
          <IconAlert className="w-5 h-5 shrink-0" /> Failed to load career advice. Please try again.
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && allAdvice.length === 0 && (
        <div className="rounded-2xl border bg-card p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-4">
            <IconLightbulb className="w-7 h-7 text-emerald-500" />
          </div>
          <h3 className="font-semibold mb-1">No career advice yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Your counselor hasn't posted any advice yet. Check back soon.
          </p>
        </div>
      )}

      {/* Filtered empty */}
      {!isLoading && !error && allAdvice.length > 0 && filtered.length === 0 && (
        <div className="rounded-2xl border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">No advice in this category yet.</p>
          <button onClick={() => setCategory('')} className="mt-2 text-sm text-primary hover:underline">Clear filter</button>
        </div>
      )}

      {/* Cards */}
      {!isLoading && filtered.map((advice) => (
        <AdviceCard key={advice.id} advice={advice} currentUserId={user?.id ?? ''} />
      ))}

      {data?.meta.hasNextPage && (
        <p className="text-center text-sm text-muted-foreground">
          Showing {data.data.length} of {data.meta.total} posts
        </p>
      )}
    </div>
  );
}
