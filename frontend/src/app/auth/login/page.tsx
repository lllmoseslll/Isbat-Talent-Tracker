'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import {
  IconBrain, IconLoader, IconEye, IconEyeOff, IconMail,
  IconCheckCircle, IconArrowRight, IconUsers, IconCompass, IconAward,
} from '../../../lib/icons';
import { useLogin } from '../../../hooks/useAuth';
import { ThemeToggle } from '../../../components/ui/ThemeToggle';

const AUTH_IMAGE = 'https://images.pexels.com/photos/34787372/pexels-photo-34787372.jpeg?auto=compress&cs=tinysrgb&w=1200&h=1800&dpr=1';

const loginSchema = z.object({
  email:    z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const highlights = [
  { icon: IconCompass,  text: 'Personalised AI career analysis' },
  { icon: IconUsers,    text: 'Expert counselor review & feedback' },
  { icon: IconAward,    text: 'Structured career plan with action steps' },
];

export default function LoginPage() {
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => login.mutate(data);

  return (
    <div className="h-screen overflow-hidden flex bg-background">

      {/* ── Left hero panel (70%) ─────────────────────────────────────────── */}
      <div className="hidden lg:flex w-[70%] relative overflow-hidden flex-col min-w-0">
        {/* Actual photo background */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${AUTH_IMAGE}')` }}
        />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full p-14">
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
          <div className="flex-1 flex flex-col justify-center max-w-[780px] mt-10 min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/20 px-3 py-1.5 text-xs font-semibold text-primary mb-7 w-fit backdrop-blur-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              10,000+ students guided
            </div>

            <h2 className="font-display text-4xl xl:text-5xl font-bold text-white leading-[1.1] mb-5 break-words">
              Your career<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">journey</span><br />
              starts here.
            </h2>

            <p className="text-white/60 text-base leading-relaxed mb-8 max-w-xs">
              AI-powered career matching meets expert human guidance  tailored to your unique talents.
            </p>

            <div className="space-y-4">
              {highlights.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-white/65 text-sm font-medium">{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonial card */}
          {/* <div className="bg-white/[0.07] backdrop-blur-md border border-white/10 rounded-2xl p-4 max-w-[360px]">
            <div className="flex gap-0.5 mb-2.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="w-3 h-3 rounded-sm bg-accent/80" />
              ))}
            </div>
            <p className="text-white/70 text-xs leading-relaxed mb-3 line-clamp-3">
              "Isbat Talent Tracker helped me discover my passion for UX design. The counselor feedback was exactly what I needed."
            </p>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                AM
              </div>
              <div className="min-w-0">
                <p className="text-white/70 text-xs font-semibold truncate">Amara M.</p>
                <p className="text-white/35 text-[10px] truncate">Design Student, Class of 2025</p>
              </div>
            </div>
          </div> */}
        </div>
      </div>

      {/* ── Right form panel (30%) ────────────────────────────────────────── */}
      <div className="flex-1 lg:w-[30%] flex flex-col justify-center p-6 lg:p-8 bg-background relative overflow-y-auto overflow-x-hidden min-w-0">
        <ThemeToggle className="absolute top-5 right-5" />

        <div className="w-full max-w-[300px] lg:max-w-none mx-auto lg:mx-0 min-w-0">
          {/* Mobile logo */}
          <Link href="/" className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-artistic flex items-center justify-center">
              <IconBrain className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg">Isbat Talent Tracker</span>
          </Link>

          <div className="mb-7">
            <h1 className="font-display text-2xl font-bold mb-1.5">Welcome back</h1>
            <p className="text-muted-foreground text-sm">Sign in to continue your journey</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">
                Email address
              </label>
              <div className="relative">
                <IconMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="you@example.com"
                  className="input-artistic pl-10 text-sm"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="text-destructive text-xs mt-1.5">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Password</label>
                <Link href="/auth/forgot-password" className="text-xs text-primary hover:underline font-medium">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-artistic pr-10 text-sm"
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
              <div className="rounded-xl border border-destructive/30 bg-destructive/8 text-destructive px-3.5 py-2.5 text-xs">
                {(login.error as { response?: { data?: { message: string } } })?.response?.data?.message ?? 'Login failed. Please check your credentials.'}
              </div>
            )}

            <button
              type="submit"
              disabled={login.isPending}
              className="btn-primary w-full py-3 text-sm mt-1"
            >
              {login.isPending ? (
                <><IconLoader className="w-4 h-4 animate-spin" /> Signing in…</>
              ) : (
                <>Sign In <IconArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-6">
            {"Don't have an account? "}
            <Link href="/auth/register" className="text-primary font-semibold hover:underline">
              Create one free
            </Link>
          </p>

          <div className="mt-5 pt-5 border-t border-border/60">
            <p className="text-xs text-muted-foreground text-center mb-3">Quick login (demo accounts)</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Admin',     email: 'admin@talenttracker.com',     password: 'Admin@1234',    color: 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-700' },
                { label: 'Counselor', email: 'counselor@talenttracker.com', password: 'Counsel@1234', color: 'bg-sky-50 dark:bg-sky-900/20 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-700' },
                { label: 'Student',   email: 'student@talenttracker.com',   password: 'Student@1234', color: 'bg-primary/5 text-primary border-primary/25' },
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
