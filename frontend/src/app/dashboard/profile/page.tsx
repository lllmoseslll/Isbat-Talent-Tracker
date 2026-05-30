'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useStudentProfile, useUpdateProfile, useAddSkill, useRemoveSkill, useAddCertification, useAddAcademicRecord } from '../../../hooks/useStudentProfile';
import { IconLoader, IconPlus, IconTrash, IconUser, IconBookOpen, IconAward, IconGradCap } from '../../../lib/icons';

const profileSchema = z.object({
  bio: z.string().max(500).optional(),
  institution: z.string().optional(),
  department: z.string().optional(),
  gradeLevel: z.string().optional(),
  nationality: z.string().optional(),
  overallGPA: z.coerce.number().min(0).max(4).optional(),
  interests: z.string().optional(),
  careerGoals: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

const proficiencyLevels = ['beginner', 'intermediate', 'advanced', 'expert'] as const;

export default function ProfilePage() {
  const { data: profile, isLoading } = useStudentProfile();
  const updateProfile = useUpdateProfile();
  const addSkill = useAddSkill();
  const removeSkill = useRemoveSkill();
  const addCertification = useAddCertification();
  const addAcademicRecord = useAddAcademicRecord();

  const [activeTab, setActiveTab] = useState<'info' | 'skills' | 'certifications' | 'academic'>('info');
  const [newSkill, setNewSkill] = useState({ name: '', category: '', proficiencyLevel: 'beginner' as typeof proficiencyLevels[number] });
  const [newCert, setNewCert] = useState({ title: '', issuer: '', issueDate: '' });
  const [newRecord, setNewRecord] = useState({ subject: '', grade: '', year: new Date().getFullYear(), term: 'Semester 1', score: '' });

  const { register, handleSubmit, formState: { isDirty } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: {
      bio: profile?.bio ?? '',
      institution: profile?.institution ?? '',
      department: profile?.department ?? '',
      gradeLevel: profile?.gradeLevel ?? '',
      nationality: profile?.nationality ?? '',
      overallGPA: profile?.overallGPA ?? undefined,
      interests: profile?.interests?.join(', ') ?? '',
      careerGoals: profile?.careerGoals?.join(', ') ?? '',
    },
  });

  const onSave = (data: ProfileForm) => {
    updateProfile.mutate({
      ...data,
      interests: data.interests ? data.interests.split(',').map((s) => s.trim()).filter(Boolean) : [],
      careerGoals: data.careerGoals ? data.careerGoals.split(',').map((s) => s.trim()).filter(Boolean) : [],
    } as never);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <IconLoader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const tabs = [
    { id: 'info', label: 'Personal Info', icon: IconUser },
    { id: 'skills', label: 'Skills', icon: IconGradCap },
    { id: 'certifications', label: 'Certifications', icon: IconAward },
    { id: 'academic', label: 'Academic Records', icon: IconBookOpen },
  ] as const;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground mt-1">
          Profile completeness: <span className="font-semibold text-primary">{profile?.profileCompleteness ?? 0}%</span>
        </p>
      </div>

      {/* Progress bar */}
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-500"
          style={{ width: `${profile?.profileCompleteness ?? 0}%` }}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Personal Info Tab */}
      {activeTab === 'info' && (
        <form onSubmit={handleSubmit(onSave)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium block mb-1.5">Institution</label>
              <input {...register('institution')} placeholder="Your school or university"
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1.5">Department</label>
              <input {...register('department')} placeholder="e.g. Computer Science"
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1.5">Grade / Year</label>
              <input {...register('gradeLevel')} placeholder="e.g. Year 3 / Grade 12"
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1.5">Nationality</label>
              <input {...register('nationality')} placeholder="e.g. Nigerian"
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1.5">GPA (0–4.0)</label>
              <input {...register('overallGPA')} type="number" step="0.01" min="0" max="4" placeholder="3.50"
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1.5">Bio</label>
            <textarea {...register('bio')} rows={3} placeholder="Tell us about yourself..."
              className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary resize-none" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5">Interests <span className="text-muted-foreground font-normal">(comma-separated)</span></label>
            <input {...register('interests')} placeholder="e.g. Technology, Mathematics, Design"
              className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5">Career Goals <span className="text-muted-foreground font-normal">(comma-separated)</span></label>
            <input {...register('careerGoals')} placeholder="e.g. Become a Software Engineer, Work in AI"
              className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
          </div>

          <button
            type="submit"
            disabled={updateProfile.isPending || !isDirty}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {updateProfile.isPending && <IconLoader className="w-4 h-4 animate-spin" />}
            {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
          </button>
          {updateProfile.isSuccess && (
            <p className="text-sm text-green-600">Profile saved successfully.</p>
          )}
        </form>
      )}

      {/* Skills Tab */}
      {activeTab === 'skills' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <input value={newSkill.name} onChange={(e) => setNewSkill((s) => ({ ...s, name: e.target.value }))}
              placeholder="Skill name" className="rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            <input value={newSkill.category} onChange={(e) => setNewSkill((s) => ({ ...s, category: e.target.value }))}
              placeholder="Category" className="rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            <div className="flex gap-2">
              <select value={newSkill.proficiencyLevel} onChange={(e) => setNewSkill((s) => ({ ...s, proficiencyLevel: e.target.value as typeof proficiencyLevels[number] }))}
                className="flex-1 rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary">
                {proficiencyLevels.map((l) => <option key={l} value={l} className="capitalize">{l}</option>)}
              </select>
              <button onClick={() => { if (newSkill.name && newSkill.category) { addSkill.mutate(newSkill); setNewSkill({ name: '', category: '', proficiencyLevel: 'beginner' }); } }}
                disabled={addSkill.isPending || !newSkill.name || !newSkill.category}
                className="px-3 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm disabled:opacity-50 hover:bg-primary/90 transition-colors">
                <IconPlus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {(profile?.skills ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No skills added yet. Add your first skill above.</p>
            )}
            {(profile?.skills ?? []).map((skill) => (
              <div key={skill.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <div>
                  <p className="font-medium text-sm">{skill.name}</p>
                  <p className="text-xs text-muted-foreground">{skill.category} · <span className="capitalize">{skill.proficiencyLevel}</span></p>
                </div>
                <button onClick={() => removeSkill.mutate(skill.id)}
                  className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors">
                  <IconTrash className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certifications Tab */}
      {activeTab === 'certifications' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <input value={newCert.title} onChange={(e) => setNewCert((c) => ({ ...c, title: e.target.value }))}
              placeholder="Certification title" className="rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            <input value={newCert.issuer} onChange={(e) => setNewCert((c) => ({ ...c, issuer: e.target.value }))}
              placeholder="Issuer (e.g. Google)" className="rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            <div className="flex gap-2">
              <input value={newCert.issueDate} onChange={(e) => setNewCert((c) => ({ ...c, issueDate: e.target.value }))}
                type="date" className="flex-1 rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
              <button onClick={() => { if (newCert.title && newCert.issuer && newCert.issueDate) { addCertification.mutate(newCert); setNewCert({ title: '', issuer: '', issueDate: '' }); } }}
                disabled={addCertification.isPending || !newCert.title || !newCert.issuer || !newCert.issueDate}
                className="px-3 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm disabled:opacity-50 hover:bg-primary/90 transition-colors">
                <IconPlus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {(profile?.certifications ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No certifications added yet.</p>
            )}
            {(profile?.certifications ?? []).map((cert) => (
              <div key={cert.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <div>
                  <p className="font-medium text-sm">{cert.title}</p>
                  <p className="text-xs text-muted-foreground">{cert.issuer} · {new Date(cert.issueDate).toLocaleDateString()}</p>
                </div>
                <IconAward className="w-4 h-4 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Academic Records Tab */}
      {activeTab === 'academic' && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-3">
            <input value={newRecord.subject} onChange={(e) => setNewRecord((r) => ({ ...r, subject: e.target.value }))}
              placeholder="Subject" className="rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            <input value={newRecord.grade} onChange={(e) => setNewRecord((r) => ({ ...r, grade: e.target.value }))}
              placeholder="Grade (e.g. A)" className="rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            <input value={newRecord.year} onChange={(e) => setNewRecord((r) => ({ ...r, year: parseInt(e.target.value) }))}
              type="number" placeholder="Year" className="rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
            <div className="flex gap-2">
              <input value={newRecord.term} onChange={(e) => setNewRecord((r) => ({ ...r, term: e.target.value }))}
                placeholder="Term" className="flex-1 rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary" />
              <button onClick={() => { if (newRecord.subject && newRecord.grade) { addAcademicRecord.mutate({ subject: newRecord.subject, grade: newRecord.grade, year: newRecord.year, term: newRecord.term, score: newRecord.score ? parseFloat(newRecord.score) : undefined }); setNewRecord({ subject: '', grade: '', year: new Date().getFullYear(), term: 'Semester 1', score: '' }); } }}
                disabled={addAcademicRecord.isPending || !newRecord.subject || !newRecord.grade}
                className="px-3 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm disabled:opacity-50 hover:bg-primary/90 transition-colors">
                <IconPlus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {(profile?.academicRecords ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No academic records added yet.</p>
            )}
            {(profile?.academicRecords ?? []).map((record) => (
              <div key={record.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <div>
                  <p className="font-medium text-sm">{record.subject}</p>
                  <p className="text-xs text-muted-foreground">{record.term} {record.year} · Grade: {record.grade}{record.score ? ` (${record.score}%)` : ''}</p>
                </div>
                <IconBookOpen className="w-4 h-4 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
