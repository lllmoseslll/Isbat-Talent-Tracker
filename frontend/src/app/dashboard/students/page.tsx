'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  IconSearch, IconUsers, IconGradCap, IconAward, IconBookOpen,
  IconCheckCircle, IconClock, IconChevronRight, IconTarget,
} from '../../../lib/icons';
import apiClient from '../../../lib/axios';
import { PaginatedResponse, StudentListItem, ApiResponse } from '../../../types';
import { formatDate, cn } from '../../../lib/utils';
import { useAuthStore } from '../../../stores/auth.store';

// ── Profile completeness bar ──────────────────────────────────────────────────

function ProfileBadge({ value }: { value: number }) {
  const color = value >= 70 ? 'bg-green-500' : value >= 40 ? 'bg-amber-500' : 'bg-red-400';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden w-16">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs tabular-nums text-muted-foreground">{value}%</span>
    </div>
  );
}

// ── Counselor reassign dropdown (admin only) ──────────────────────────────────

function CounselorDropdown({
  profileId, currentCounselorId,
}: { profileId: string; currentCounselorId?: string | null }) {
  const queryClient = useQueryClient();

  const { data: counselors = [] } = useQuery<{ id: string; firstName: string; lastName: string }[]>({
    queryKey: ['allCounselors'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<{ id: string; firstName: string; lastName: string }[]>>('/admin/counselors');
      return res.data.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const mutation = useMutation({
    mutationFn: async (counselorId: string | '') => {
      await apiClient.patch(`/admin/students/${profileId}/counselor`, {
        counselorId: counselorId || null,
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['students'] }),
  });

  return (
    <div className="relative min-w-[180px]">
      <select
        defaultValue={currentCounselorId ?? ''}
        onChange={(e) => mutation.mutate(e.target.value)}
        disabled={mutation.isPending}
        className="w-full pl-3 pr-8 py-1.5 rounded-xl border bg-background text-xs outline-none focus:ring-2 focus:ring-primary cursor-pointer appearance-none transition-opacity disabled:opacity-50"
      >
        <option value="">Unassigned</option>
        {counselors.map((c) => (
          <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
        ))}
      </select>
      <IconChevronRight className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground rotate-90 pointer-events-none" />
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function StudentsPage() {
  const { user } = useAuthStore();
  const isAdmin  = user?.role === 'admin';

  const [search, setSearch] = useState('');
  const [page, setPage]     = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['students', search, page, isAdmin],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (search) params.set('search', search);

      const endpoint = isAdmin ? `/admin/all-students?${params}` : `/advice/students?${params}`;
      const res = await apiClient.get<PaginatedResponse<StudentListItem>>(endpoint);
      return res.data;
    },
    placeholderData: (prev) => prev,
    refetchInterval: 30_000,
  });

  const title    = isAdmin ? 'Student Activity' : 'My Students';
  const subTitle = isAdmin
    ? `${data?.meta.total ?? 0} student${(data?.meta.total ?? 0) !== 1 ? 's' : ''} on the platform`
    : `${data?.meta.total ?? 0} student${(data?.meta.total ?? 0) !== 1 ? 's' : ''} assigned to you`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {isAdmin
              ? <IconTarget className="w-4 h-4 text-rose-500" />
              : <IconUsers  className="w-4 h-4 text-primary" />
            }
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {isAdmin ? 'Admin' : 'Counselor'}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold">{title}</h1>
          <p className="text-muted-foreground mt-1">{subTitle}</p>
        </div>
        <div className="relative">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or email…"
            className="pl-9 pr-4 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary w-64"
          />
        </div>
      </div>

      {/* Table header for admin */}
      {isAdmin && !isLoading && (data?.data.length ?? 0) > 0 && (
        <div className="hidden md:grid grid-cols-[1fr_auto_auto_auto_auto_200px] gap-4 px-5 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          <span>Student</span>
          <span className="text-center">Skills</span>
          <span className="text-center">Certs</span>
          <span className="text-center">Records</span>
          <span>Profile</span>
          <span>Assigned Counselor</span>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="rounded-2xl border bg-card p-5 h-20 animate-pulse flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-secondary shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-secondary rounded w-1/3" />
                <div className="h-3 bg-secondary rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (data?.data.length ?? 0) === 0 ? (
        <div className="rounded-2xl border bg-card p-12 text-center">
          <IconUsers className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="font-medium">{search ? 'No students found' : isAdmin ? 'No students on the platform yet' : 'No students assigned yet'}</p>
          {search && <button onClick={() => setSearch('')} className="text-sm text-primary hover:underline mt-2">Clear search</button>}
        </div>
      ) : (
        <div className="space-y-3">
          {data?.data.map((student) => {
            const initials = `${student.user.firstName?.[0] ?? ''}${student.user.lastName?.[0] ?? ''}`;
            return (
              <div key={student.id} className="rounded-2xl border bg-card p-5 hover:shadow-sm transition-all">
                <div className={cn('flex items-start gap-4', isAdmin ? 'flex-wrap md:flex-nowrap' : 'flex-wrap')}>
                  {/* Avatar */}
                  <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                    {initials}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold">{student.user.firstName} {student.user.lastName}</p>
                      {student.onboardingCompleted ? (
                        <span className="flex items-center gap-1 text-xs text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full">
                          <IconCheckCircle className="w-3 h-3" /> Onboarded
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-amber-600 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
                          <IconClock className="w-3 h-3" /> Pending
                        </span>
                      )}

                      {/* For counselor view: show assigned counselor name */}
                      {!isAdmin && student.counselor && (
                        <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
                          {student.counselor.firstName} {student.counselor.lastName}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{student.user.email}</p>
                    {(student.institution || student.gradeLevel) && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {[student.institution, student.gradeLevel].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 text-sm shrink-0 flex-wrap">
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-muted-foreground mb-1">
                        <IconGradCap className="w-3.5 h-3.5" /><span className="text-xs">Skills</span>
                      </div>
                      <p className="font-semibold text-base">{student._count.skills}</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-muted-foreground mb-1">
                        <IconAward className="w-3.5 h-3.5" /><span className="text-xs">Certs</span>
                      </div>
                      <p className="font-semibold text-base">{student._count.certifications}</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-muted-foreground mb-1">
                        <IconBookOpen className="w-3.5 h-3.5" /><span className="text-xs">Records</span>
                      </div>
                      <p className="font-semibold text-base">{student._count.academicRecords}</p>
                    </div>
                    <div className="min-w-[90px]">
                      <p className="text-xs text-muted-foreground mb-1">Profile</p>
                      <ProfileBadge value={student.profileCompleteness} />
                    </div>
                  </div>

                  {/* Admin: counselor assignment dropdown */}
                  {isAdmin && (
                    <div className="shrink-0 flex flex-col gap-1">
                      <p className="text-xs text-muted-foreground">Assigned Counselor</p>
                      <CounselorDropdown
                        profileId={student.id}
                        currentCounselorId={student.counselor?.id}
                      />
                    </div>
                  )}
                </div>

                {student.interests.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {student.interests.slice(0, 4).map((i) => (
                      <span key={i} className="px-2 py-0.5 rounded-full bg-secondary text-xs">{i}</span>
                    ))}
                    {student.interests.length > 4 && (
                      <span className="text-xs text-muted-foreground">+{student.interests.length - 4} more</span>
                    )}
                  </div>
                )}

                <p className="text-xs text-muted-foreground mt-2">
                  Joined {formatDate(student.user.createdAt)}
                  {student.user.lastLogin && ` · Last active ${formatDate(student.user.lastLogin)}`}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => setPage((p) => p - 1)} disabled={!data.meta.hasPrevPage}
            className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40 hover:bg-secondary transition-colors">Previous</button>
          <span className="text-sm text-muted-foreground">Page {data.meta.page} of {data.meta.totalPages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={!data.meta.hasNextPage}
            className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40 hover:bg-secondary transition-colors">Next</button>
        </div>
      )}
    </div>
  );
}
