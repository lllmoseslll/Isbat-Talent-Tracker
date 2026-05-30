import Link from 'next/link';
import { IconArrowRight, IconBrain, IconMedal, IconCheckCircle } from '../lib/icons';
import { ThemeToggle } from '../components/ui/ThemeToggle';

const HERO_IMAGE = 'https://images.pexels.com/photos/27945939/pexels-photo-27945939.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&dpr=1';

const highlights = [
  'AI-powered career analysis tailored to your profile',
  'Expert counselor review and personalised feedback',
  'Structured career plan with clear action steps',
];

const stats = [
  { value: '500+', label: 'Career Paths' },
  { value: '50+',  label: 'Assessments' },
  { value: '10K+', label: 'Students Guided' },
  { value: '95%',  label: 'Satisfaction' },
];

export default function LandingPage() {
  return (
    <div className="h-screen overflow-hidden relative flex flex-col">

      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${HERO_IMAGE}')` }}
      />

      {/* Gradient overlay — dark enough for text, lighter at bottom */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/40" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />

      {/* ── Navbar ───────────────────────────────────────────────────────── */}
      <header className="relative z-20 flex items-center justify-between h-16 px-6 md:px-12">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center backdrop-blur-sm">
            <IconBrain className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display font-black text-white text-base">Isbat</span>
            <span className="text-[9px] uppercase tracking-[0.2em] font-semibold text-white/60">Talent Tracker</span>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white" />
          <Link
            href="/auth/login"
            className="text-sm font-semibold text-white/80 hover:text-white transition-colors px-3 py-1.5"
          >
            Sign In
          </Link>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground font-bold text-sm px-5 py-2 rounded-2xl hover:opacity-90 transition-all hover:-translate-y-0.5 shadow-lg"
          >
            Get Started <IconArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* ── Hero Content ─────────────────────────────────────────────────── */}
      <div className="relative z-10 flex-1 flex flex-col justify-end pb-14 px-6 md:px-16 lg:px-24 max-w-7xl">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white/90 mb-6 w-fit backdrop-blur-sm animate-fade-in-scale">
          <IconMedal className="w-3.5 h-3.5 text-primary" />
          Powered by Isbato AI · Guided by Real Counselors
        </div>

        {/* Main heading */}
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.05] mb-6 animate-fade-in max-w-4xl">
          Discover Your Path,<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
            Shape Your Future
          </span>
        </h1>

        {/* Sub heading */}
        <p className="text-lg md:text-xl text-white/70 max-w-2xl mb-8 leading-relaxed animate-fade-in">
          AI-powered career analysis meets expert human guidance — tailored assessments,
          ranked career matches, and a personalised plan reviewed by your counselor.
        </p>

        {/* Feature bullets */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 mb-10 animate-fade-in">
          {highlights.map((text) => (
            <div key={text} className="flex items-start gap-2">
              <IconCheckCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <span className="text-white/65 text-sm leading-snug">{text}</span>
            </div>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex items-center gap-4 flex-wrap mb-12 animate-fade-in">
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-bold px-8 py-4 rounded-2xl text-base hover:opacity-90 transition-all hover:-translate-y-0.5 shadow-lg shadow-primary/30"
          >
            Start Free Assessment <IconArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 bg-white/10 text-white font-semibold px-8 py-4 rounded-2xl text-base border border-white/20 hover:bg-white/20 transition-all backdrop-blur-sm"
          >
            Sign In
          </Link>
        </div>

        {/* Stats bar */}
        <div className="flex flex-wrap items-center gap-6 md:gap-10 animate-fade-in">
          {stats.map(({ value, label }, i) => (
            <div key={label} className="flex items-center gap-3">
              {i > 0 && <div className="w-px h-6 bg-white/20 hidden sm:block" />}
              <div>
                <p className="font-display text-2xl font-bold text-white leading-none">{value}</p>
                <p className="text-xs text-white/50 font-medium mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
