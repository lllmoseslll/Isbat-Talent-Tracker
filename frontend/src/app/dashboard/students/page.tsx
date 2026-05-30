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

      {/* Responsive Table */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="divide-y">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-6 animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-secondary shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-secondary rounded w-1/3" />
                    <div className="h-3 bg-secondary rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (data?.data.length ?? 0) === 0 ? (
            <div className="p-16 text-center">
              <IconUsers className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="font-semibold">{search ? 'No students found' : isAdmin ? 'No students on the platform yet' : 'No students assigned yet'}</p>
              {search && <button onClick={() => setSearch('')} className="text-sm text-primary hover:underline mt-2">Clear search</button>}
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Student</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground text-center">Stats</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Profile</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Counselor</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden sm:table-cell">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data?.data.map((student) => {
                  const initials = `${student.user.firstName?.[0] ?? ''}${student.user.lastName?.[0] ?? ''}`;
                  return (
                    <tr key={student.id} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-sm truncate">{student.user.firstName} {student.user.lastName}</p>
                              {student.onboardingCompleted ? (
                                <IconCheckCircle className="w-3.5 h-3.5 text-green-500" title="Onboarded" />
                              ) : (
                                <IconClock className="w-3.5 h-3.5 text-amber-500" title="Pending Onboarding" />
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground truncate">{student.user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-4 text-center">
                          <div title="Skills">
                            <p className="text-[10px] text-muted-foreground uppercase font-bold">S</p>
                            <p className="text-sm font-semibold">{student._count.skills}</p>
                          </div>
                          <div title="Certifications">
                            <p className="text-[10px] text-muted-foreground uppercase font-bold">C</p>
                            <p className="text-sm font-semibold">{student._count.certifications}</p>
                          </div>
                          <div title="Academic Records">
                            <p className="text-[10px] text-muted-foreground uppercase font-bold">R</p>
                            <p className="text-sm font-semibold">{student._count.academicRecords}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="min-w-[100px]">
                          <ProfileBadge value={student.profileCompleteness} />
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {isAdmin ? (
                          <CounselorDropdown
                            profileId={student.id}
                            currentCounselorId={student.counselor?.id}
                          />
                        ) : (
                          <span className="text-xs font-medium text-muted-foreground">
                            {student.counselor ? `${student.counselor.firstName} ${student.counselor.lastName}` : 'Unassigned'}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-xs text-muted-foreground hidden sm:table-cell">
                        {formatDate(student.user.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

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
