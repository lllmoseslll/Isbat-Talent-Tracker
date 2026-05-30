'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import {
  IconBrain, IconLoader, IconEye, IconEyeOff, IconUser, IconUsers,
  IconMail, IconCheckCircle, IconArrowRight,
} from '../../../lib/icons';
import { useRegister } from '../../../hooks/useAuth';
import { cn } from '../../../lib/utils';
import { ThemeToggle } from '../../../components/ui/ThemeToggle';

const AUTH_IMAGE = 'https://images.pexels.com/photos/34787372/pexels-photo-34787372.jpeg?auto=compress&cs=tinysrgb&w=1200&h=1800&dpr=1';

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
  { label: '8+ chars',  test: (p: string) => p.length >= 8 },
  { label: 'Uppercase', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'Number',    test: (p: string) => /[0-9]/.test(p) },
];

const onboardingSteps = [
  { num: '01', text: 'Complete your profile and assessments' },
  { num: '02', text: 'Get ranked career recommendations' },
  { num: '03', text: 'Select your interests, receive your plan' },
];

export default function RegisterPage() {
  const registerUser = useRegister();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'student' },
  });

  const passwordVal  = watch('password', '');
  const selectedRole = watch('role');
  const onSubmit     = (data: RegisterFormData) => registerUser.mutate(data);

  return (
    <div className="h-screen overflow-hidden flex bg-background">

      {/* ── Left hero panel (70%) ─────────────────────────────────────────── */}
      <div className="hidden lg:flex w-[70%] relative overflow-hidden flex-col">
        {/* Photo background */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${AUTH_IMAGE}')` }}
        />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/55 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/45 to-transparent" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between h-full p-14">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group w-fit">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-sm">
              <IconBrain className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display font-black text-white text-lg">Isbat</span>
              <span className="text-[9px] uppercase tracking-[0.25em] text-white/55 font-semibold mt-0.5">Talent Tracker</span>
            </div>
          </Link>

          {/* Main message */}
          <div className="max-w-[500px]">
            <h2 className="font-display text-5xl xl:text-6xl font-bold text-white leading-[1.1] mb-6">
              Start your path<br />
              to the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                right career.
              </span>
            </h2>
            <p className="text-white/55 text-lg leading-relaxed mb-10 max-w-sm">
              Create a free account and begin your personalised career discovery journey today.
            </p>

            <div className="space-y-4">
              {onboardingSteps.map(({ num, text }) => (
                <div key={num} className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-xs font-black text-white shrink-0 backdrop-blur-sm">
                    {num}
                  </div>
                  <span className="text-white/65 text-sm font-medium">{text}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-white/30 text-xs">© {new Date().getFullYear()} Isbat Talent Tracker</p>
        </div>
      </div>

      {/* ── Right form panel (30%) ────────────────────────────────────────── */}
      <div className="flex-1 lg:w-[30%] flex flex-col justify-center p-8 lg:p-10 bg-background relative overflow-y-auto">
        <ThemeToggle className="absolute top-6 right-6" />

        <div className="w-full max-w-[300px] lg:max-w-none mx-auto lg:mx-0 py-6">
          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-artistic flex items-center justify-center">
              <IconBrain className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg">Isbat Talent Tracker</span>
          </Link>

          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold mb-1.5">Create your account</h1>
            <p className="text-muted-foreground text-sm">Start your career journey — it&apos;s free.</p>
          </div>

          {/* Role selector */}
          <div className="mb-5">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2.5 block">I am a…</label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { value: 'student',   label: 'Student',   icon: IconUser,  desc: 'Discover career paths' },
                { value: 'counselor', label: 'Counselor', icon: IconUsers, desc: 'Guide students' },
              ].map(({ value, label, icon: Icon, desc }) => (
                <label
                  key={value}
                  className={cn(
                    'flex flex-col gap-1.5 p-3.5 rounded-xl border-2 cursor-pointer transition-all',
                    selectedRole === value
                      ? 'border-primary bg-primary/8 shadow-sm'
                      : 'border-border hover:border-primary/40 bg-card'
                  )}
                >
                  <input {...register('role')} type="radio" value={value} className="sr-only" />
                  <div className="flex items-center justify-between">
                    <Icon className={cn('w-4 h-4', selectedRole === value ? 'text-primary' : 'text-muted-foreground')} />
                    {selectedRole === value && <IconCheckCircle className="w-3.5 h-3.5 text-primary" />}
                  </div>
                  <span className="font-semibold text-xs">{label}</span>
                  <span className="text-xs text-muted-foreground leading-tight">{desc}</span>
                </label>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 block">First</label>
                <input
                  {...register('firstName')}
                  placeholder="John"
                  className="input-artistic text-sm py-2.5"
                  autoComplete="given-name"
                />
                {errors.firstName && <p className="text-destructive text-xs mt-1">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 block">Last</label>
                <input
                  {...register('lastName')}
                  placeholder="Doe"
                  className="input-artistic text-sm py-2.5"
                  autoComplete="family-name"
                />
                {errors.lastName && <p className="text-destructive text-xs mt-1">{errors.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 block">Email</label>
              <div className="relative">
                <IconMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  className="input-artistic pl-10 text-sm py-2.5"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="text-destructive text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 block">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min. 8 characters"
                  className="input-artistic pr-10 text-sm py-2.5"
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
              {passwordVal && (
                <div className="flex gap-2 mt-2 flex-wrap">
                  {passwordHints.map(({ label, test }) => (
                    <div key={label} className={cn('flex items-center gap-1 text-xs', test(passwordVal) ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground/60')}>
                      <div className={cn('w-1.5 h-1.5 rounded-full', test(passwordVal) ? 'bg-emerald-500' : 'bg-muted-foreground/30')} />
                      {label}
                    </div>
                  ))}
                </div>
              )}
              {errors.password && <p className="text-destructive text-xs mt-1">{errors.password.message}</p>}
            </div>

            {registerUser.error && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/8 text-destructive px-3.5 py-2.5 text-xs">
                {(registerUser.error as { response?: { data?: { message: string } } })?.response?.data?.message ?? 'Registration failed. Please try again.'}
              </div>
            )}

            <button
              type="submit"
              disabled={registerUser.isPending}
              className="btn-primary w-full py-3 text-sm mt-1"
            >
              {registerUser.isPending ? (
                <><IconLoader className="w-4 h-4 animate-spin" /> Creating account…</>
              ) : (
                <>Create Free Account <IconArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-5">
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
