import Link from 'next/link';
import {
  IconArrowRight, IconBrain, IconTarget, IconTrendingUp, IconUsers,
  IconAward, IconBookOpen, IconSparkles, IconStar, IconZap,
  IconUser, IconClipboard, IconCheckCircle, IconRoadmap, IconMessage, IconCompass,
} from '../lib/icons';

const workflowSteps = [
  {
    num: '01',
    title: 'Register & Build Profile',
    desc: 'Create your account and enter your personal info, academic records, skills, and career goals.',
    icon: IconUser,
    color: 'from-violet-500 to-purple-600',
    glow: 'shadow-violet-500/30',
  },
  {
    num: '02',
    title: 'Take Assessments',
    desc: 'Complete three short tests — aptitude, interests, and personality — to map your strengths.',
    icon: IconClipboard,
    color: 'from-amber-400 to-orange-500',
    glow: 'shadow-amber-500/30',
  },
  {
    num: '03',
    title: 'AI Analyses Your Data',
    desc: 'Isbato AI scores every career against your unique profile using a multi-dimensional rubric.',
    icon: IconBrain,
    color: 'from-sky-400 to-blue-500',
    glow: 'shadow-sky-500/30',
  },
  {
    num: '04',
    title: 'Explore & Select Careers',
    desc: 'Browse AI-ranked career matches, review compatibility scores, and select the ones that excite you.',
    icon: IconTarget,
    color: 'from-emerald-400 to-teal-500',
    glow: 'shadow-emerald-500/30',
  },
  {
    num: '05',
    title: 'Counselor Reviews',
    desc: 'Your assigned counselor reviews your profile alongside your selected career preferences.',
    icon: IconUsers,
    color: 'from-rose-400 to-pink-500',
    glow: 'shadow-rose-500/30',
  },
  {
    num: '06',
    title: 'Expert Feedback',
    desc: 'The counselor approves, modifies, or expands your choices with personalised written guidance.',
    icon: IconMessage,
    color: 'from-indigo-400 to-violet-500',
    glow: 'shadow-indigo-500/30',
  },
  {
    num: '07',
    title: 'Receive Your Career Plan',
    desc: 'Get a structured career plan with goals, action steps, and a personalised roadmap to follow.',
    icon: IconRoadmap,
    color: 'from-gold-400 to-amber-500',
    glow: 'shadow-amber-500/30',
  },
];

const features = [
  {
    icon: IconBrain,
    title: 'AI-Powered Matching',
    description: 'Isbato AI scores every career against your personality, aptitude, and interest profiles with full explanations.',
    gradient: 'from-violet-500 to-purple-600',
    shadow: 'shadow-violet-500/25',
  },
  {
    icon: IconCompass,
    title: 'Personalised Career Plan',
    description: 'After counselor review, receive a structured plan with short-term goals, long-term milestones, and action steps.',
    gradient: 'from-amber-400 to-orange-500',
    shadow: 'shadow-amber-500/25',
  },
  {
    icon: IconTrendingUp,
    title: 'Talent & Skill Tracking',
    description: 'Visualise skill growth, achievements, certifications, and learning milestones on a living dashboard.',
    gradient: 'from-emerald-400 to-teal-500',
    shadow: 'shadow-emerald-500/25',
  },
  {
    icon: IconUsers,
    title: 'Dedicated Counselor',
    description: 'A real counselor reviews your selections, gives structured feedback, and helps you finalise your path.',
    gradient: 'from-sky-400 to-blue-500',
    shadow: 'shadow-sky-500/25',
  },
  {
    icon: IconAward,
    title: 'Certifications & Wins',
    description: 'Track credentials, competitions, and extracurricular achievements all in one place.',
    gradient: 'from-rose-400 to-pink-500',
    shadow: 'shadow-rose-500/25',
  },
  {
    icon: IconBookOpen,
    title: 'Career Explorer',
    description: 'Browse 500+ career profiles with salary data, growth outlook, required skills, and learning pathways.',
    gradient: 'from-indigo-400 to-violet-500',
    shadow: 'shadow-indigo-500/25',
  },
];

const stats = [
  { value: '500+', label: 'Career Paths',  icon: IconBookOpen },
  { value: '50+',  label: 'Assessments',   icon: IconZap },
  { value: '10K+', label: 'Students',      icon: IconUsers },
  { value: '95%',  label: 'Satisfaction',  icon: IconStar },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">

      {/* Navbar */}
      <header className="frosted fixed top-0 inset-x-0 z-50 border-b border-border/50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-artistic flex items-center justify-center shadow-artistic group-hover:shadow-artistic-lg transition-shadow">
              <IconBrain className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl">TalentTracker</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/dashboard/careers" className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium">
              Explore Careers
            </Link>
            <Link href="/assessments" className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium">
              Assessments
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5">
              Sign In
            </Link>
            <Link href="/auth/register" className="btn-primary text-sm py-2 px-5 glow">
              Get Started <IconArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        <div className="orb orb-violet w-[700px] h-[700px] -top-48 -left-40 opacity-50" />
        <div className="orb orb-gold   w-[450px] h-[450px] top-16 right-0  opacity-45" />
        <div className="orb orb-rose   w-[350px] h-[350px] bottom-0 left-1/2 -translate-x-1/2 opacity-35" />

        <div className="container relative text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/8 px-4 py-1.5 text-sm font-medium text-primary mb-8 animate-fade-in-scale">
            <IconSparkles className="w-3.5 h-3.5" />
            Powered by Isbato AI · Guided by Real Counselors
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight mb-6 animate-fade-in leading-[1.05]">
            Discover Your Path,<br />
            <span className="gradient-text">Shape Your Future</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in">
            AI-powered career analysis meets expert human guidance. Take assessments,
            get matched with ideal careers, and receive a personalised plan reviewed by your counselor.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap animate-fade-in">
            <Link href="/auth/register" className="btn-primary px-8 py-4 text-base glow">
              Start Free Assessment <IconArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/dashboard/careers" className="btn-ghost px-8 py-4 text-base">
              Browse Careers
            </Link>
          </div>
          <p className="mt-5 text-sm text-muted-foreground animate-fade-in">
            Free to start · No credit card required
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-border/50 bg-secondary/30">
        <div className="container grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center space-y-2">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <p className="font-display text-4xl font-bold gradient-text">{value}</p>
              <p className="text-sm text-muted-foreground font-medium">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7-Step Workflow */}
      <section className="py-28 relative overflow-hidden">
        <div className="orb orb-violet w-[600px] h-[600px] -top-32 right-0 opacity-20" />
        <div className="container relative">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">How It Works</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Seven steps to your<br /><span className="gradient-text">ideal career path</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              A structured, end-to-end journey — from self-discovery to a counselor-approved career plan.
            </p>
          </div>

          {/* Desktop: horizontal flow */}
          <div className="hidden lg:grid grid-cols-7 gap-3 relative">
            <div className="absolute top-10 left-[7%] right-[7%] h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent pointer-events-none" />
            {workflowSteps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="relative flex flex-col items-center text-center group">
                  <div
                    className={`relative w-20 h-20 rounded-2xl bg-gradient-to-br ${step.color} ${step.glow} shadow-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-all duration-300 animate-float z-10`}
                    style={{ animationDelay: `${i * 0.5}s` }}
                  >
                    <Icon className="w-8 h-8 text-white" />
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-background border-2 border-primary flex items-center justify-center text-[9px] font-bold text-primary">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-sm mb-1.5 leading-tight">{step.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Mobile: vertical stacked */}
          <div className="lg:hidden space-y-4 max-w-md mx-auto">
            {workflowSteps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="flex items-start gap-4 group">
                  <div className="relative shrink-0">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.color} shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-background border-2 border-primary flex items-center justify-center text-[8px] font-bold text-primary">
                      {step.num}
                    </span>
                    {i < workflowSteps.length - 1 && (
                      <div className="absolute left-1/2 -translate-x-1/2 top-full w-0.5 h-4 bg-border mt-1" />
                    )}
                  </div>
                  <div className="pt-1">
                    <h3 className="font-display font-semibold text-sm mb-1">{step.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-28 bg-secondary/20 relative">
        <div className="orb orb-gold w-[500px] h-[500px] bottom-0 -right-32 opacity-25" />
        <div className="container relative">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">Everything You Need</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Built for every step of<br /><span className="gradient-text">your career journey</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="group relative rounded-2xl border bg-card p-6 hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 group-hover:from-primary/[0.02] group-hover:to-accent/[0.02] transition-all duration-300 rounded-2xl" />
                  <div className={`relative w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} ${f.shadow} shadow-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-display font-semibold text-lg mb-2 relative">{f.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed relative">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-28 relative overflow-hidden">
        <div className="orb orb-violet w-[700px] h-[700px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20" />
        <div className="container relative">
          <div className="border-gradient max-w-3xl mx-auto">
            <div className="rounded-3xl bg-gradient-to-br from-primary via-violet-600 to-purple-700 p-12 text-center text-white relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-white/10 rounded-3xl" />
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-6">
                  <IconSparkles className="w-8 h-8 text-white" />
                </div>
                <h2 className="font-display text-4xl font-bold mb-4">Ready to Find Your Path?</h2>
                <p className="text-white/80 text-lg mb-8 max-w-lg mx-auto leading-relaxed">
                  Join thousands of students who discovered their ideal career with AI-powered analysis
                  and expert counselor guidance.
                </p>
                <Link href="/auth/register" className="inline-flex items-center gap-2 bg-white text-primary font-bold px-8 py-4 rounded-xl hover:bg-white/95 transition-all hover:-translate-y-0.5 text-base">
                  Create Free Account <IconArrowRight className="w-5 h-5" />
                </Link>
                <p className="text-white/50 text-sm mt-4">No credit card · Takes 2 minutes</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-10">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-artistic flex items-center justify-center">
              <IconBrain className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-semibold text-foreground">TalentTracker</span>
            <span className="mx-1 text-border">·</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/dashboard/careers"       className="hover:text-foreground transition-colors">Careers</Link>
            <Link href="/assessments"   className="hover:text-foreground transition-colors">Assessments</Link>
            <Link href="/auth/login"    className="hover:text-foreground transition-colors">Sign In</Link>
            <Link href="/auth/register" className="hover:text-foreground transition-colors">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
