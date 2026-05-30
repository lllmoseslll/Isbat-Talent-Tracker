'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { IconBrain, IconLoader, IconEye, IconEyeOff, IconMail } from '../../../lib/icons';
import { useLogin } from '../../../hooks/useAuth';

const loginSchema = z.object({
  email:    z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => login.mutate(data);

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* Left decorative panel */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-primary via-violet-600 to-purple-700 relative overflow-hidden items-end p-12">
        <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-white/10" />
        <div className="orb orb-gold w-96 h-96 -top-20 -right-20 opacity-30" />
        <div className="orb orb-rose w-72 h-72 bottom-0 left-0 opacity-20" />

        <div className="relative z-10 text-white max-w-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <IconBrain className="w-6 h-6 text-white" />
            </div>
            <span className="font-display font-bold text-xl">TalentTracker</span>
          </div>
          <h2 className="font-display text-4xl font-bold mb-4 leading-tight">
            Your career journey continues here.
          </h2>
          <p className="text-white/70 text-lg leading-relaxed mb-8">
            Sign in to access your personalised recommendations, assessment results, and career plan.
          </p>
          <div className="flex flex-col gap-3">
            {[
              'AI-ranked career matches based on your profile',
              'Expert counselor review and feedback',
              'Personalised step-by-step career plan',
            ].map((text) => (
              <div key={text} className="flex items-start gap-2 text-white/80 text-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: form panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-artistic flex items-center justify-center">
              <IconBrain className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl">TalentTracker</span>
          </Link>

          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold mb-2">Welcome back</h1>
            <p className="text-muted-foreground">Sign in to continue your career journey</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="text-sm font-semibold mb-1.5 block">Email address</label>
              <div className="relative">
                <IconMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  className="input-artistic pl-10"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="text-destructive text-xs mt-1.5">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold">Password</label>
                <Link href="/auth/forgot-password" className="text-xs text-primary hover:underline font-medium">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-artistic pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-destructive text-xs mt-1.5">{errors.password.message}</p>}
            </div>

            {login.error && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/8 text-destructive px-4 py-3 text-sm">
                {(login.error as { response?: { data?: { message: string } } })?.response?.data?.message ?? 'Login failed. Please check your credentials.'}
              </div>
            )}

            <button
              type="submit"
              disabled={login.isPending}
              className="btn-primary w-full py-3 text-base glow"
            >
              {login.isPending
                ? <><IconLoader className="w-4 h-4 animate-spin" /> Signing in…</>
                : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-8">
            {"Don't have an account? "}
            <Link href="/auth/register" className="text-primary font-semibold hover:underline">
              Create one free
            </Link>
          </p>

          {/* Dev quick-login shortcuts */}
          <div className="mt-6 pt-5 border-t">
            <p className="text-xs text-muted-foreground text-center mb-3">Quick login (demo accounts)</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Admin',     email: 'admin@talenttracker.com',     password: 'Admin@1234',    color: 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-700' },
                { label: 'Counselor', email: 'counselor@talenttracker.com', password: 'Counsel@1234', color: 'bg-sky-50 dark:bg-sky-900/20 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-700' },
                { label: 'Student',   email: 'student@talenttracker.com',   password: 'Student@1234', color: 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-700' },
              ].map(({ label, email, password, color }) => (
                <button
                  key={label}
                  type="button"
                  disabled={login.isPending}
                  onClick={() => login.mutate({ email, password })}
                  className={`py-2 rounded-xl border text-xs font-semibold transition-colors hover:opacity-80 ${color}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
