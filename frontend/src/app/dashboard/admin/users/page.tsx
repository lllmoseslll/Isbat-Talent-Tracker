'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../../../lib/axios';
import {
  IconSearch, IconUsers, IconPlus, IconEdit, IconTrash, IconShield,
  IconCheckCircle, IconXCircle, IconClose, IconCheck, IconLoader, IconAlert,
  IconEye, IconEyeOff, IconRefresh,
} from '../../../../lib/icons';
import { cn, formatDate } from '../../../../lib/utils';
import { PaginatedResponse } from '../../../../types';
import { useAuthStore } from '../../../../stores/auth.store';

// ── Types ─────────────────────────────────────────────────────────────────────

interface ManagedUser {
  id: string; firstName: string; lastName: string; email: string;
  role: 'student' | 'counselor' | 'admin';
  isActive: boolean; isEmailVerified: boolean;
  lastLogin: string | null; createdAt: string;
}

// ── Role badge ────────────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: string }) {
  const cfg = {
    admin:     'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
    counselor: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
    student:   'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  }[role] ?? 'bg-secondary text-muted-foreground';
  return <span className={cn('px-2 py-0.5 rounded-full text-xs font-semibold capitalize', cfg)}>{role}</span>;
}

// ── Create / Edit Modal ───────────────────────────────────────────────────────

function UserFormModal({
  editing,
  onClose,
}: {
  editing: ManagedUser | null;   // null = create mode
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const isEdit = !!editing;

  const [firstName, setFirstName] = useState(editing?.firstName ?? '');
  const [lastName,  setLastName]  = useState(editing?.lastName  ?? '');
  const [email,     setEmail]     = useState(editing?.email     ?? '');
  const [role,      setRole]      = useState<string>(editing?.role ?? 'student');
  const [password,  setPassword]  = useState('');
  const [showPw,    setShowPw]    = useState(false);

  const mutation = useMutation({
    mutationFn: async () => {
      if (isEdit) {
        await apiClient.patch(`/admin/users/${editing!.id}`, { firstName, lastName, email });
      } else {
        await apiClient.post('/admin/users', { firstName, lastName, email, password, role });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      onClose();
    },
  });

  const canSubmit = firstName.trim() && lastName.trim() && email.trim() && (isEdit || password.length >= 8);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-md bg-background rounded-3xl border shadow-artistic-lg animate-fade-in-scale overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b bg-card">
          <h2 className="font-display font-bold text-lg">{isEdit ? 'Edit User' : 'Create Account'}</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary transition-colors text-muted-foreground">
            <IconClose className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">First Name *</label>
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="John"
                className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Last Name *</label>
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Doe"
                className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Email Address *</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@example.com" type="email"
              className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary" />
          </div>

          {!isEdit && (
            <>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Role *</label>
                <div className="grid grid-cols-3 gap-2">
                  {['student', 'counselor', 'admin'].map((r) => (
                    <button key={r} onClick={() => setRole(r)}
                      className={cn('py-2 rounded-xl border-2 text-xs font-semibold capitalize transition-all',
                        role === r ? 'border-primary bg-primary/8 text-primary' : 'border-border text-muted-foreground hover:border-primary/50')}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Password * (min 8 chars)</label>
                <div className="relative">
                  <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                    type={showPw ? 'text' : 'password'}
                    className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary pr-10" />
                  <button type="button" onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPw ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          )}

          {mutation.isError && (
            <p className="text-xs text-destructive">
              {(mutation.error as { response?: { data?: { message: string } } })?.response?.data?.message ?? 'Something went wrong.'}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border text-sm font-medium hover:bg-secondary transition-colors">Cancel</button>
            <button onClick={() => mutation.mutate()} disabled={!canSubmit || mutation.isPending}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50 hover:bg-primary/90 transition-colors">
              {mutation.isPending ? <><IconLoader className="w-4 h-4 animate-spin" /> Saving…</> : <><IconCheck className="w-4 h-4" /> {isEdit ? 'Update' : 'Create Account'}</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Reset Password Modal ──────────────────────────────────────────────────────

function ResetPasswordModal({ user, onClose }: { user: ManagedUser; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [newPassword, setNewPassword] = useState('');
  const [showPw, setShowPw]           = useState(false);
  const [result, setResult]           = useState('');

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post(`/admin/users/${user.id}/reset-password`, { newPassword: newPassword || undefined });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      setResult(data.data?.temporaryPassword ?? (newPassword || 'Reset@1234'));
    },
  });

  if (result) {
    return (
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-background rounded-3xl border shadow-artistic-lg p-6 animate-fade-in-scale text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto">
            <IconCheckCircle className="w-7 h-7 text-emerald-500" />
          </div>
          <div>
            <p className="font-semibold">Password Reset</p>
            <p className="text-sm text-muted-foreground mt-1">New temporary password for <strong>{user.firstName}</strong>:</p>
            <code className="block mt-2 px-4 py-2 rounded-xl bg-secondary font-mono text-sm font-bold">{result}</code>
            <p className="text-xs text-muted-foreground mt-2">Share this with the user securely.</p>
          </div>
          <button onClick={onClose} className="btn-primary px-6 py-2 text-sm w-full">Done</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-sm bg-background rounded-3xl border shadow-artistic-lg animate-fade-in-scale overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b bg-card">
          <h2 className="font-display font-bold text-lg">Reset Password</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary text-muted-foreground"><IconClose className="w-5 h-5" /></button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-muted-foreground">
            Reset password for <strong>{user.firstName} {user.lastName}</strong>. Leave blank to use the default <code className="bg-secondary px-1 rounded text-xs">Reset@1234</code>.
          </p>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">New Password (optional)</label>
            <div className="relative">
              <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Leave blank for default"
                type={showPw ? 'text' : 'password'}
                className="w-full px-3 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary pr-10" />
              <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                {showPw ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50 hover:bg-primary/90 transition-colors">
            {mutation.isPending ? <><IconLoader className="w-4 h-4 animate-spin" /> Resetting…</> : <><IconRefresh className="w-4 h-4" /> Reset Password</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Confirm delete modal ──────────────────────────────────────────────────────

function ConfirmDeleteModal({ user, onClose }: { user: ManagedUser; onClose: () => void }) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => apiClient.delete(`/admin/users/${user.id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['adminUsers'] }); onClose(); },
  });
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-sm bg-background rounded-3xl border shadow-artistic-lg p-6 animate-fade-in-scale text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
          <IconAlert className="w-7 h-7 text-destructive" />
        </div>
        <div>
          <p className="font-semibold">Delete Account?</p>
          <p className="text-sm text-muted-foreground mt-1">
            This will permanently delete <strong>{user.firstName} {user.lastName}</strong> and all their data. This cannot be undone.
          </p>
        </div>
        {mutation.isError && <p className="text-xs text-destructive">{(mutation.error as { response?: { data?: { message: string } } })?.response?.data?.message ?? 'Delete failed.'}</p>}
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border text-sm font-medium hover:bg-secondary">Cancel</button>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-destructive text-destructive-foreground text-sm font-semibold disabled:opacity-50 hover:bg-destructive/90">
            {mutation.isPending ? <IconLoader className="w-4 h-4 animate-spin" /> : <IconTrash className="w-4 h-4" />} Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function UserManagementPage() {
  const { user: currentUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [search, setSearch]       = useState('');
  const [roleFilter, setRole]     = useState('');
  const [page, setPage]           = useState(1);
  const [creating, setCreating]   = useState(false);
  const [editing, setEditing]     = useState<ManagedUser | null>(null);
  const [resetting, setResetting] = useState<ManagedUser | null>(null);
  const [deleting, setDeleting]   = useState<ManagedUser | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['adminUsers', search, roleFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (search)     params.set('search', search);
      if (roleFilter) params.set('role', roleFilter);
      const res = await apiClient.get<PaginatedResponse<ManagedUser>>(`/admin/users?${params}`);
      return res.data;
    },
    placeholderData: (prev) => prev,
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => apiClient.post(`/admin/users/${id}/toggle-status`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['adminUsers'] }),
  });

  const users = data?.data ?? [];
  const meta  = data?.meta;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <IconShield className="w-4 h-4 text-rose-500" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Admin</span>
          </div>
          <h1 className="font-display text-3xl font-bold">User Management</h1>
          <p className="text-muted-foreground mt-1">Create, update, suspend, and delete user accounts</p>
        </div>
        <button onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-artistic">
          <IconPlus className="w-4 h-4" /> Create Account
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[220px]">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or email…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border bg-background text-sm outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <div className="flex gap-1.5 bg-secondary rounded-xl p-1">
          {[{ v: '', l: 'All' }, { v: 'student', l: 'Students' }, { v: 'counselor', l: 'Counselors' }, { v: 'admin', l: 'Admins' }].map(({ v, l }) => (
            <button key={v} onClick={() => { setRole(v); setPage(1); }}
              className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                roleFilter === v ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {l}
            </button>
          ))}
        </div>
        {meta && <span className="ml-auto text-xs text-muted-foreground">{meta.total} user{meta.total !== 1 ? 's' : ''}</span>}
      </div>

      {/* Responsive Table */}
      <div className="rounded-2xl border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="divide-y">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-secondary shrink-0" />
                  <div className="flex-1 space-y-2"><div className="h-4 bg-secondary rounded w-1/3" /><div className="h-3 bg-secondary rounded w-1/2" /></div>
                </div>
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="p-16 text-center">
              <IconUsers className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="font-semibold">No users found</p>
              {search && <button onClick={() => setSearch('')} className="text-sm text-primary hover:underline mt-2">Clear search</button>}
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">User</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Role</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden sm:table-cell">Status</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground hidden md:table-cell">Joined</th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((u) => {
                  const initials = `${u.firstName[0] ?? ''}${u.lastName[0] ?? ''}`.toUpperCase();
                  const gradients: Record<string, string> = {
                    admin: 'from-rose-500 to-red-600',
                    counselor: 'from-sky-500 to-blue-600',
                    student: 'from-violet-500 to-purple-600',
                  };
                  const isSelf = currentUser?.id === u.id;
                  return (
                    <tr key={u.id} className={cn('hover:bg-secondary/20 transition-colors', !u.isActive && 'opacity-60')}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={cn('w-9 h-9 rounded-full bg-gradient-to-br flex items-center justify-center text-[10px] font-bold text-white shrink-0', gradients[u.role] ?? gradients.student)}>
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm truncate">{u.firstName} {u.lastName} {isSelf && <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full ml-1">You</span>}</p>
                            <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="px-5 py-4 hidden sm:table-cell">
                        <div className="flex items-center gap-2">
                          <div className="shrink-0" title={u.isEmailVerified ? 'Email verified' : 'Email not verified'}>
                            {u.isEmailVerified
                              ? <IconCheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                              : <IconXCircle     className="w-3.5 h-3.5 text-muted-foreground/50" />
                            }
                          </div>
                          {u.isActive
                            ? <span className="text-[10px] font-medium text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full uppercase tracking-wider">Active</span>
                            : <span className="text-[10px] font-medium text-muted-foreground bg-secondary px-2 py-0.5 rounded-full uppercase tracking-wider">Suspended</span>
                          }
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-muted-foreground hidden md:table-cell">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setEditing(u)} title="Edit" className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                            <IconEdit className="w-4 h-4" />
                          </button>
                          <button onClick={() => setResetting(u)} title="Reset password" className="p-2 rounded-lg text-muted-foreground hover:text-amber-600 hover:bg-amber-50 transition-colors">
                            <IconRefresh className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => toggleMutation.mutate(u.id)}
                            disabled={toggleMutation.isPending || isSelf}
                            title={isSelf ? 'Cannot suspend your own account' : (u.isActive ? 'Suspend account' : 'Activate account')}
                            className={cn('p-2 rounded-lg transition-colors',
                              isSelf ? 'opacity-30 cursor-not-allowed' :
                              u.isActive
                                ? 'text-muted-foreground hover:text-orange-600 hover:bg-orange-50'
                                : 'text-muted-foreground hover:text-emerald-600 hover:bg-emerald-50')}
                          >
                            {u.isActive ? <IconClose className="w-4 h-4" /> : <IconCheckCircle className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={() => setDeleting(u)}
                            disabled={isSelf}
                            title={isSelf ? 'Cannot delete your own account' : 'Delete account'}
                            className={cn('p-2 rounded-lg transition-colors',
                              isSelf ? 'opacity-30 cursor-not-allowed' : 'text-muted-foreground hover:text-destructive hover:bg-destructive/10')}
                          >
                            <IconTrash className="w-4 h-4" />
                          </button>
                        </div>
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
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage((p) => p - 1)} disabled={!meta.hasPrevPage}
            className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-secondary transition-colors">← Prev</button>
          <span className="text-sm text-muted-foreground">Page {meta.page} of {meta.totalPages}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={!meta.hasNextPage}
            className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-secondary transition-colors">Next →</button>
        </div>
      )}

      {/* Modals */}
      {(creating || editing) && (
        <UserFormModal editing={editing} onClose={() => { setCreating(false); setEditing(null); }} />
      )}
      {resetting && <ResetPasswordModal user={resetting} onClose={() => setResetting(null)} />}
      {deleting  && <ConfirmDeleteModal user={deleting}  onClose={() => setDeleting(null)} />}
    </div>
  );
}
