import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import apiClient from '../lib/axios';
import { useAuthStore } from '../stores/auth.store';
import { ApiResponse, StudentProfile, Skill } from '../types';

export function useStudentProfile() {
  const { isAuthenticated, user } = useAuthStore();

  return useQuery({
    queryKey: ['studentProfile'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<StudentProfile>>('/students/me');
      return res.data.data;
    },
    enabled: isAuthenticated && user?.role === 'student',
    staleTime: 2 * 60 * 1000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<StudentProfile>) => {
      const res = await apiClient.put<ApiResponse<StudentProfile>>('/students/me', data);
      return res.data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentProfile'] }),
  });
}

export function useAddSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (skill: Omit<Skill, 'id' | 'profileId' | 'endorsements' | 'createdAt'>) => {
      const res = await apiClient.post<ApiResponse<Skill>>('/students/me/skills', skill);
      return res.data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentProfile'] }),
  });
}

export function useRemoveSkill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (skillId: string) => {
      await apiClient.delete(`/students/me/skills/${skillId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentProfile'] }),
  });
}

export function useAddCertification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (cert: {
      title: string; issuer: string; issueDate: string;
      expiryDate?: string; credentialId?: string; credentialUrl?: string;
    }) => {
      const res = await apiClient.post<ApiResponse<unknown>>('/students/me/certifications', cert);
      return res.data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentProfile'] }),
  });
}

export function useAddActivity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (activity: {
      title: string; category: string; startDate: string;
      isOngoing: boolean; role?: string; endDate?: string; description?: string;
    }) => {
      const res = await apiClient.post<ApiResponse<unknown>>('/students/me/activities', activity);
      return res.data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentProfile'] }),
  });
}

export function useAddAcademicRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (record: { subject: string; grade: string; score?: number; year: number; term: string }) => {
      const res = await apiClient.post<ApiResponse<unknown>>('/students/me/academic-records', record);
      return res.data.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentProfile'] }),
  });
}
