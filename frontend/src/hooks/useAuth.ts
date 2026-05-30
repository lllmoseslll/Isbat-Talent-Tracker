import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import apiClient from '../lib/axios';
import { useAuthStore } from '../stores/auth.store';
import { ApiResponse, User } from '../types';

interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: 'student' | 'counselor';
}

interface LoginInput {
  email: string;
  password: string;
}

interface AuthData {
  user: User;
  tokens: { accessToken: string; refreshToken: string };
}

interface OnboardingStatus {
  onboardingCompleted: boolean;
}

export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const router = useRouter();

  return useMutation({
    mutationFn: async (data: RegisterInput) => {
      const res = await apiClient.post<ApiResponse<AuthData>>('/auth/register', data);
      return res.data.data;
    },
    onSuccess: (data) => {
      setAuth(data.user, data.tokens.accessToken, data.tokens.refreshToken);
      // Students go through onboarding; other roles go straight to dashboard
      if (data.user.role === 'student') {
        router.push('/onboarding');
      } else {
        router.push('/dashboard');
      }
    },
  });
}

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const router = useRouter();

  return useMutation({
    mutationFn: async (data: LoginInput) => {
      const res = await apiClient.post<ApiResponse<AuthData>>('/auth/login', data);
      return res.data.data;
    },
    onSuccess: async (data) => {
      setAuth(data.user, data.tokens.accessToken, data.tokens.refreshToken);

      if (data.user.role === 'student') {
        try {
          const statusRes = await apiClient.get<ApiResponse<OnboardingStatus>>('/onboarding/status');
          const { onboardingCompleted } = statusRes.data.data;
          router.push(onboardingCompleted ? '/dashboard' : '/onboarding');
        } catch {
          router.push('/dashboard');
        }
      } else if (data.user.role === 'admin') {
        router.push('/dashboard');
      } else {
        router.push('/dashboard');
      }
    },
  });
}

export function useLogout() {
  const { refreshToken, logout } = useAuthStore();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      await apiClient.post('/auth/logout', { refreshToken });
    },
    onSettled: () => {
      logout();
      queryClient.clear();
      router.push('/auth/login');
    },
  });
}

export function useCurrentUser() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<User>>('/auth/me');
      return res.data.data;
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });
}
