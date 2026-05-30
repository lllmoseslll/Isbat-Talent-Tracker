'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { IconBrain, IconLoader, IconArrowLeft, IconCheckCircle } from '../../../lib/icons';
import apiClient from '../../../lib/axios';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');

  const forgot = useMutation({
    mutationFn: async () => {
      await apiClient.post('/auth/forgot-password', { email });
    },
  });

  if (forgot.isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/30 p-4">
        <div className="w-full max-w-md text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
            <IconCheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Check your email</h2>
          <p className="text-muted-foreground mb-6">
            If <span className="font-medium text-foreground">{email}</span> is registered, a password reset link has been sent.
          </p>
          <Link href="/auth/login" className="text-primary font-medium hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/30 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <IconBrain className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl">Isbat Talent Tracker</span>
          </Link>
          <h1 className="text-2xl font-bold">Forgot password?</h1>
          <p className="text-muted-foreground mt-1">Enter your email and we'll send a reset link</p>
        </div>

        <div className="bg-card border rounded-2xl p-8 shadow-sm">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            {forgot.error && (
              <div className="rounded-lg bg-destructive/10 text-destructive px-4 py-3 text-sm">
                Something went wrong. Please try again.
              </div>
            )}

            <button
              onClick={() => forgot.mutate()}
              disabled={forgot.isPending || !email}
              className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold py-2.5 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {forgot.isPending ? <><IconLoader className="w-4 h-4 animate-spin" /> Sending...</> : 'Send reset link'}
            </button>
          </div>

          <div className="mt-6">
            <Link href="/auth/login" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <IconArrowLeft className="w-4 h-4" /> Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
