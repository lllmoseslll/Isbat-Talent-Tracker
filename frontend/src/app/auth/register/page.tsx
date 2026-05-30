'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import {
  IconBrain, IconLoader, IconEye, IconEyeOff, IconUser, IconUsers, IconMail, IconCheckCircle,
} from '../../../lib/icons';
import { useRegister } from '../../../hooks/useAuth';
import { cn } from '../../../lib/utils';

const registerSchema = z.object({
  firstName: z.string().min(2, 'At least 2 characters'),
  lastName:  z.string().min(2, 'At least 2 characters'),
  email:     z.string().email('Please enter a valid email address'),
  password:  z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  role: z.enum(['student', 'counselor']).default('student'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

const passwordHints = [
  { label: '8+ characters',      test: (p: string) => p.length >= 8 },
  { label: 'Uppercase letter',   test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Contains a number',  test: (p: string) => /[0-9]/.test(p) },
];

export default function RegisterPage() {
  const registerUser = useRegister();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'student' },
  });

  const passwordVal = watch('password', '');
  const selectedRole = watch('role');
  const onSubmit = (data: RegisterFormData) => registerUser.mutate(data);

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* Left decorative panel */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-primary via-violet-600 to-purple-700 relative overflow-hidden flex-col items-start justify-between p-12">
        <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-white/10" />
        <div className="orb orb-gold w-96 h-96 -top-20 -right-20 opacity-30" />
        <div className="orb orb-rose w-72 h-72 bottom-0 left-0 opacity-20" />

        <div className="relative z-10 flex items-center gap-3 text-white">
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <IconBrain className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-bold text-xl">TalentTracker</span>
        </div>

        <div className="relative z-10 text-white max-w-sm">
          <h2 className="font-display text-4xl font-bold mb-4 leading-tight">
            Start your path to the right career.
          </h2>
          <p className="text-white/70 text-lg leading-relaxed mb-8">
            Create a free account and begin your AI-powered career discovery journey today.
          </p>
          <div className="flex flex-col gap-4">
            {[
              { step: '01', text: 'Complete your profile and assessments' },
              { step: '02', text: 'Get AI-ranked career recommendations' },
              { step: '03', text: 'Select your interests, receive your plan' },
            ].map(({ step, text }) => (
              <div key={step} className="flex items-center gap-3 text-white/80">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold shrink-0">{step}</div>
                <span className="text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-white/40 text-sm">© {new Date().getFullYear()} TalentTracker</p>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background overflow-y-auto">
        <div className="w-full max-w-md py-8">
          <Link href="/" className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-artistic flex items-center justify-center">
              <IconBrain className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl">TalentTracker</span>
          </Link>

          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold mb-2">Create your account</h1>
            <p className="text-muted-foreground">Start your career discovery journey — it's free.</p>
          </div>

          {/* Role selector */}
          <div className="mb-6">
            <label className="text-sm font-semibold mb-2 block">I am a…</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'student', label: 'Student', icon: IconUser, desc: 'Discover career paths' },
                { value: 'counselor', label: 'Counselor', icon: IconUsers, desc: 'Guide students' },
              ].map(({ value, label, icon: Icon, desc }) => (
                <label
                  key={value}
                  className={cn(
                    'flex flex-col gap-1.5 p-4 rounded-xl border-2 cursor-pointer transition-all',
                    selectedRole === value
                      ? 'border-primary bg-primary/8 shadow-artistic'
                      : 'border-border hover:border-primary/40 bg-card'
                  )}
                >
                  <input {...register('role')} type="radio" value={value} className="sr-only" />
                  <div className="flex items-center justify-between">
                    <Icon className={cn('w-5 h-5', selectedRole === value ? 'text-primary' : 'text-muted-foreground')} />
                    {selectedRole === value && <IconCheckCircle className="w-4 h-4 text-primary" />}
                  </div>
                  <span className="font-semibold text-sm">{label}</span>
                  <span className="text-xs text-muted-foreground">{desc}</span>
                </label>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-semibold mb-1.5 block">First Name</label>
                <input
                  {...register('firstName')}
                  placeholder="John"
                  className="input-artistic"
                  autoComplete="given-name"
                />
                {errors.firstName && <p className="text-destructive text-xs mt-1">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="text-sm font-semibold mb-1.5 block">Last Name</label>
                <input
                  {...register('lastName')}
                  placeholder="Doe"
                  className="input-artistic"
                  autoComplete="family-name"
                />
                {errors.lastName && <p className="text-destructive text-xs mt-1">{errors.lastName.message}</p>}
              </div>
            </div>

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
              {errors.email && <p className="text-destructive text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="text-sm font-semibold mb-1.5 block">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min. 8 characters"
                  className="input-artistic pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showPassword ? <IconEyeOff className="w-4 h-4" /> : <IconEye className="w-4 h-4" />}
                </button>
              </div>
              {/* Password strength hints */}
              {passwordVal && (
                <div className="flex gap-3 mt-2">
                  {passwordHints.map(({ label, test }) => (
                    <div key={label} className={cn('flex items-center gap-1 text-xs', test(passwordVal) ? 'text-emerald-600' : 'text-muted-foreground')}>
                      <div className={cn('w-1.5 h-1.5 rounded-full', test(passwordVal) ? 'bg-emerald-500' : 'bg-muted-foreground/40')} />
                      {label}
                    </div>
                  ))}
                </div>
              )}
              {errors.password && <p className="text-destructive text-xs mt-1">{errors.password.message}</p>}
            </div>

            {registerUser.error && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/8 text-destructive px-4 py-3 text-sm">
                {(registerUser.error as { response?: { data?: { message: string } } })?.response?.data?.message ?? 'Registration failed. Please try again.'}
              </div>
            )}

            <button
              type="submit"
              disabled={registerUser.isPending}
              className="btn-primary w-full py-3 text-base glow mt-2"
            >
              {registerUser.isPending
                ? <><IconLoader className="w-4 h-4 animate-spin" /> Creating account…</>
                : 'Create Free Account'}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-primary font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
