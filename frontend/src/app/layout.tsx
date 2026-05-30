import type { Metadata } from 'next';
import { Sora, Nunito } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const nunito = Nunito({
  subsets: ['latin'],
  variable: '--font-nunito',
  display: 'swap',
});

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: { default: 'Isbat Talent Tracker', template: '%s | Isbat Talent Tracker' },
  description: 'Discover your career path with AI-powered guidance and expert counselors — Isbat Talent Tracker.',
  keywords: ['career guidance', 'talent tracking', 'career assessment', 'student career', 'Isbat'],
  authors: [{ name: 'Isbat Talent Tracker' }],
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8F7F3' },
    { media: '(prefers-color-scheme: dark)', color: '#090D1A' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${nunito.variable} ${sora.variable} font-sans`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
