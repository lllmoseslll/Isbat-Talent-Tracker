'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../lib/axios';
import { PaginatedResponse, CounselorAdvice, AdviceCategory } from '../../../types';
import { formatDate, cn } from '../../../lib/utils';
import { useAuthStore } from '../../../stores/auth.store';

// ── Icons ─────────────────────────────────────────────────────────────────────

import {
  IconLightbulb, IconMail, IconPhone, IconMapPin, IconAlert,
  IconCompass, IconStar, IconStarFilled, IconCheck, IconClose,
  IconArrowRight, IconUser, IconCalendar, IconTag
} from '../../../lib/icons';

// ── Config ────────────────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<string, { label: string; chip: string; stripe: string; bg: string }> = {
  'general':           { label: 'General',           chip: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',          stripe: 'from-slate-400 to-slate-500',      bg: 'bg-slate-50 dark:bg-slate-900/20' },
  'career-path':       { label: 'Career Path',       chip: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',            stripe: 'from-blue-400 to-blue-600',        bg: 'bg-blue-50 dark:bg-blue-900/20' },
  'skill-development': { label: 'Skill Development', chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', stripe: 'from-emerald-400 to-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  'study-tips':        { label: 'Study Tips',        chip: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',        stripe: 'from-amber-400 to-amber-500',      bg: 'bg-amber-50 dark:bg-amber-900/20' },
  'motivation':        { label: 'Motivation',        chip: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',    stripe: 'from-purple-400 to-purple-600',    bg: 'bg-purple-50 dark:bg-purple-900/20' },
  'further-education': { label: 'Further Education', chip: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',            stripe: 'from-rose-400 to-rose-500',        bg: 'bg-rose-50 dark:bg-rose-900/20' },
};

const AVATAR_GRADIENTS = [
  'from-sky-500 to-blue-600', 'from-violet-500 to-purple-600',
  'from-emerald-500 to-teal-600', 'from-amber-500 to-orange-600', 'from-rose-500 to-pink-600',
];

function counselorGradient(name: string) {
  const code = name.charCodeAt(0) + (name.charCodeAt(1) || 0);
  return AVATAR_GRADIENTS[code % AVATAR_GRADIENTS.length];
}

// ── Detail Modal ──────────────────────────────────────────────────────────────

function AdviceDetailModal({ advice, currentUserId, onClose }: {
  advice: CounselorAdvice;
  currentUserId: string;
  onClose: () => void;
}) {
  const cat        = CATEGORY_CONFIG[advice.category] ?? CATEGORY_CONFIG.general;
  const hasContact = advice.contactEmail || advice.contactPhone || advice.contactOffice;
  const initials   = `${advice.counselor.firstName[0] ?? ''}${advice.counselor.lastName[0] ?? ''}`.toUpperCase();
  const gradient   = counselorGradient(advice.counselor.firstName + advice.counselor.lastName);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-2xl bg-background rounded-3xl border shadow-artistic-lg overflow-hidden animate-fade-in-scale max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b bg-card shrink-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <IconTag className="w-3.5 h-3.5" /> {cat.label}
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary text-muted-foreground hover:text-foreground">
            <IconClose className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 overflow-y-auto custom-scrollbar space-y-6">
          <h2 className="font-display text-3xl font-bold leading-tight">{advice.title}</h2>

          <div className="flex items-center gap-3">
            <div className={cn('w-12 h-12 rounded-full bg-gradient-to-br flex items-center justify-center shrink-0 text-sm font-bold text-white shadow-sm', gradient)}>
              {initials}
            </div>
            <div>
              <p className="font-semibold">{advice.counselor.firstName} {advice.counselor.lastName}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <IconCalendar className="w-3 h-3" /> {formatDate(advice.createdAt)}
              </p>
            </div>
          </div>

          <div className="prose prose-sm dark:prose-invert max-w-none">
            <p className="text-base text-foreground/90 leading-relaxed whitespace-pre-wrap">{advice.content}</p>
          </div>

          {hasContact && (
            <div className="rounded-2xl border p-5 bg-secondary/30 space-y-3">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Reach your counselor</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {advice.contactEmail && (
                  <a href={`mailto:${advice.contactEmail}`} className="flex items-center gap-1.5 text-sm text-primary hover:underline font-medium">
                    <IconMail className="w-4 h-4" /> {advice.contactEmail}
                  </a>
                )}
                {advice.contactPhone && (
                  <a href={`tel:${advice.contactPhone}`} className="flex items-center gap-1.5 text-sm text-primary hover:underline font-medium">
                    <IconPhone className="w-4 h-4" /> {advice.contactPhone}
                  </a>
                )}
                {advice.contactOffice && (
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground font-medium">
                    <IconMapPin className="w-4 h-4" /> {advice.contactOffice}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="pt-4 border-t">
            <StarRating
              adviceId={advice.id}
              ratings={advice.ratings ?? []}
              currentUserId={currentUserId}
            />
          </div>
        </div>
      </div>
    </div>
  );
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
    <div className="flex items-center justify-between gap-3 flex-wrap">
      {/* Star picker */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground mr-1">Your rating:</span>
        {[1, 2, 3, 4, 5].map((n) => {
          const filled = n <= displayScore;
          return (
            <button
              key={n}
              onMouseEnter={() => setHovered(n)}
              onMouseLeave={() => setHovered(0)}
              onClick={(e) => { e.stopPropagation(); rateMutation.mutate(n); }}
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
            <IconCheck className="w-3 h-3" />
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
  );
}

// ── Advice Box ───────────────────────────────────────────────────────────────

function AdviceBox({ advice, onClick }: { advice: CounselorAdvice; onClick: () => void }) {
  const cat        = CATEGORY_CONFIG[advice.category] ?? CATEGORY_CONFIG.general;
  const initials   = `${advice.counselor.firstName[0] ?? ''}${advice.counselor.lastName[0] ?? ''}`.toUpperCase();
  const gradient   = counselorGradient(advice.counselor.firstName + advice.counselor.lastName);

  const totalRatings = advice.ratings?.length ?? 0;
  const avgRating    = totalRatings > 0
    ? Math.round((advice.ratings!.reduce((s, r) => s + r.rating, 0) / totalRatings) * 10) / 10
    : 0;

  return (
    <div
      onClick={onClick}
      className="group relative flex flex-col h-full rounded-3xl border bg-card hover:border-primary/40 hover:shadow-artistic-sm transition-all duration-300 cursor-pointer overflow-hidden"
    >
      <div className={cn('h-1.5 w-full bg-gradient-to-r shrink-0', cat.stripe)} />

      <div className="p-6 flex flex-col h-full">
        <div className="flex items-center justify-between mb-4">
          <span className={cn('px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider', cat.chip)}>
            {cat.label}
          </span>
          {totalRatings > 0 && (
            <div className="flex items-center gap-1 text-xs font-semibold text-amber-500">
              <IconStarFilled className="w-3.5 h-3.5" />
              {avgRating}
            </div>
          )}
        </div>

        <h3 className="font-display font-bold text-lg mb-2 leading-tight group-hover:text-primary transition-colors line-clamp-2">
          {advice.title}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
          {advice.content}
        </p>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/60">
          <div className="flex items-center gap-2">
            <div className={cn('w-7 h-7 rounded-full bg-gradient-to-br flex items-center justify-center shrink-0 text-[10px] font-bold text-white', gradient)}>
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold truncate">{advice.counselor.firstName} {advice.counselor.lastName}</p>
              <p className="text-[10px] text-muted-foreground">{formatDate(advice.createdAt)}</p>
            </div>
          </div>
          <IconArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function CareerAdvicePage() {
  const { user }                      = useAuthStore();
  const [categoryFilter, setCategory] = useState<string>('');
  const [selectedAdvice, setSelected] = useState<CounselorAdvice | null>(null);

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
    <div className="space-y-8 max-w-6xl pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-artistic">
              <IconCompass className="w-6 h-6 text-white" />
            </div>
            <h1 className="font-display text-4xl font-bold">Career Advice</h1>
          </div>
          <p className="text-muted-foreground mt-1 ml-0.5 max-w-md">
            Expert guidance, industry insights, and career success strategies from our counselor network.
          </p>
        </div>

        {/* Category filter pills */}
        {!isLoading && allAdvice.length > 0 && (
          <div className="flex flex-wrap gap-2 bg-secondary/50 p-1.5 rounded-2xl border">
            {categoryOptions.map((opt) => (
              <button key={opt.value} onClick={() => setCategory(opt.value)}
                className={cn('px-4 py-2 rounded-xl text-xs font-semibold transition-all',
                  categoryFilter === opt.value
                    ? 'bg-background shadow-sm text-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/40')}>
                {opt.label}
                {opt.value && <span className="ml-1.5 opacity-60 font-normal">{allAdvice.filter((a) => a.category === opt.value).length}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 rounded-3xl border bg-card animate-pulse" />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl bg-destructive/10 text-destructive p-6 text-sm">
          <IconAlert className="w-5 h-5 shrink-0" /> Failed to load career advice. Please try again.
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && allAdvice.length === 0 && (
        <div className="rounded-3xl border bg-card p-20 text-center">
          <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-6">
            <IconLightbulb className="w-8 h-8 text-emerald-500" />
          </div>
          <h3 className="font-display text-2xl font-bold mb-2">No career advice yet</h3>
          <p className="text-muted-foreground max-w-sm mx-auto">
            Your counselors are working on sharing their wisdom. Check back soon for new articles!
          </p>
        </div>
      )}

      {/* Filtered empty */}
      {!isLoading && !error && allAdvice.length > 0 && filtered.length === 0 && (
        <div className="rounded-3xl border bg-card p-12 text-center">
          <p className="text-muted-foreground">No advice articles found in this category.</p>
          <button onClick={() => setCategory('')} className="mt-4 text-sm font-bold text-primary hover:underline">
            Browse all categories
          </button>
        </div>
      )}

      {/* Grid of Boxes */}
      {!isLoading && filtered.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((advice) => (
            <AdviceBox
              key={advice.id}
              advice={advice}
              onClick={() => setSelected(advice)}
            />
          ))}
        </div>
      )}

      {data?.meta.hasNextPage && (
        <div className="pt-8 text-center border-t">
          <p className="text-sm text-muted-foreground">
            Showing {data.data.length} of {data.meta.total} posts
          </p>
        </div>
      )}

      {/* Detail Modal */}
      {selectedAdvice && (
        <AdviceDetailModal
          advice={selectedAdvice}
          currentUserId={user?.id ?? ''}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
