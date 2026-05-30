'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconBrain, IconDashboard, IconUser, IconBriefcase, IconClipboard,
  IconTarget, IconUsers, IconLogout, IconChevronRight,
  IconRoadmap, IconMessage, IconCompass, IconShield, IconSettings,
} from '../../lib/icons';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../stores/auth.store';
import { useLogout } from '../../hooks/useAuth';
import { UserRole } from '../../types';
import { ThemeToggle } from '../ui/ThemeToggle';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles?: UserRole[];
  badge?: string;
}

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const logout = useLogout();

  const navItems: NavItem[] = [
    { label: 'Overview',          href: '/dashboard',                 icon: IconDashboard,  roles: ['student', 'counselor'] },
    { label: 'Platform Overview', href: '/dashboard/admin',           icon: IconShield,     roles: ['admin'] },
    { label: 'My Journey',        href: '/dashboard/profile',         icon: IconUser,       roles: ['student'] },
    { label: 'Assessments',       href: '/dashboard/assessments',     icon: IconClipboard,  roles: ['student'] },
    { label: 'Path Finder',       href: '/dashboard/recommendations', icon: IconCompass,    roles: ['student'] },
    { label: 'Career Plan',       href: '/dashboard/career-plan',     icon: IconRoadmap,    roles: ['student'] },
    { label: 'Mentorship',        href: '/dashboard/advice',          icon: IconMessage,    roles: ['student', 'admin'] },
    { label: 'Career Hub',        href: '/dashboard/careers',         icon: IconBriefcase },
    { label: 'Review Queue',      href: '/dashboard/counselor',       icon: IconClipboard,  roles: ['counselor', 'admin'] },
    { label: 'Student Directory', href: '/dashboard/students',        icon: IconUsers,      roles: ['counselor'] },
    { label: 'Platform Activity', href: '/dashboard/students',        icon: IconTarget,     roles: ['admin'] },
    { label: 'System Access',     href: '/dashboard/admin/users',     icon: IconSettings,   roles: ['admin'] },
  ];

  const filtered = navItems.filter(
    (item) => !item.roles || (user?.role && item.roles.includes(user.role))
  );

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`
    : '??';

  const roleColors: Record<string, string> = {
    student:   'bg-primary/20 text-primary',
    counselor: 'bg-accent/20 text-accent',
    admin:     'bg-destructive/20 text-destructive',
  };
  const roleBadge = roleColors[user?.role ?? ''] ?? 'bg-primary/20 text-primary';

  return (
    <aside className="flex flex-col w-72 border-r border-border bg-card h-screen sticky top-0 shrink-0 transition-all">

      {/* Brand */}
      <div className="flex items-center justify-between px-6 h-20 border-b border-border/50">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-2xl bg-gradient-artistic flex items-center justify-center shadow-artistic group-hover:shadow-artistic-lg transition-shadow">
            <IconBrain className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-black text-base tracking-tight leading-none">Isbat</span>
            <span className="text-[9px] uppercase tracking-[0.25em] font-bold text-muted-foreground mt-0.5">Talent Tracker</span>
          </div>
        </Link>
        <ThemeToggle />
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-hide py-4 px-3 space-y-1">
        <p className="px-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50 mb-3 mt-1">Menu</p>
        {filtered.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href));

          return (
            <Link
              key={`${item.label}-${item.href}`}
              href={item.href}
              className={cn(
                'group flex items-center gap-3 px-3 py-3 rounded-2xl text-sm font-semibold transition-all duration-200',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              )}
            >
              <Icon className={cn(
                'w-5 h-5 shrink-0 transition-transform group-hover:scale-110',
                isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-primary'
              )} />
              <span className="flex-1">{item.label}</span>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-primary-foreground/70" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-border mt-auto">
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="w-10 h-10 rounded-2xl bg-secondary flex items-center justify-center text-xs font-black text-foreground border border-border shadow-sm shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate">{user?.firstName} {user?.lastName}</p>
            <span className={cn('inline-block px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider mt-0.5', roleBadge)}>
              {user?.role}
            </span>
          </div>
        </div>

        <button
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-secondary text-sm font-semibold text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all disabled:opacity-50"
        >
          <IconLogout className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
