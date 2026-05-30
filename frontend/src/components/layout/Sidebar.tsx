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

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles?: UserRole[];
  badge?: string;
}

const navItems: NavItem[] = [
  // Non-admin dashboard
  { label: 'Dashboard',        href: '/dashboard',               icon: IconDashboard,  roles: ['student', 'counselor'] },
  // Admin dashboard (replaces the generic one)
  { label: 'Dashboard',        href: '/dashboard/admin',         icon: IconShield,     roles: ['admin'] },

  // Student-only
  { label: 'My Profile',       href: '/dashboard/profile',       icon: IconUser,       roles: ['student'] },
  { label: 'Assessments',      href: '/dashboard/assessments',   icon: IconClipboard,  roles: ['student'] },
  { label: 'Recommendations',  href: '/dashboard/recommendations', icon: IconBrain,    roles: ['student'] },
  { label: 'Career Plan',      href: '/dashboard/career-plan',   icon: IconRoadmap,    roles: ['student'] },
  { label: 'Career Advice',    href: '/dashboard/advice',        icon: IconCompass,    roles: ['student', 'admin'] },

  // Shared
  { label: 'Career Explorer',  href: '/dashboard/careers',       icon: IconBriefcase },

  // Counselor
  { label: 'Review Queue',     href: '/dashboard/counselor',     icon: IconMessage,    roles: ['counselor', 'admin'] },
  { label: 'My Students',      href: '/dashboard/students',      icon: IconUsers,      roles: ['counselor'] },

  // Admin-only
  { label: 'Student Activity', href: '/dashboard/students',      icon: IconTarget,     roles: ['admin'] },
  { label: 'User Management',  href: '/dashboard/admin/users',   icon: IconSettings,   roles: ['admin'] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const logout = useLogout();

  const filtered = navItems.filter(
    (item) => !item.roles || (user?.role && item.roles.includes(user.role))
  );

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`
    : '??';

  const roleColors: Record<string, string> = {
    student:   'from-violet-500 to-purple-600',
    counselor: 'from-sky-500 to-blue-600',
    admin:     'from-rose-500 to-red-600',
  };
  const avatarGradient = roleColors[user?.role ?? ''] ?? 'from-violet-500 to-purple-600';

  return (
    <aside className="flex flex-col w-64 border-r border-border/60 bg-card h-screen sticky top-0 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-border/60">
        <div className="w-8 h-8 rounded-xl bg-gradient-artistic flex items-center justify-center shadow-artistic">
          <IconBrain className="w-4 h-4 text-white" />
        </div>
        <span className="font-display font-bold text-lg">TalentTracker</span>
      </div>

      {/* Role badge */}
      {user?.role && (
        <div className="px-4 pt-3 pb-1">
          <span className={cn(
            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider text-white',
            `bg-gradient-to-r ${avatarGradient}`
          )}>
            {user.role === 'admin' && <IconShield className="w-2.5 h-2.5" />}
            {user.role}
          </span>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-2 px-3">
        <ul className="space-y-0.5">
          {filtered.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <li key={`${item.label}-${item.href}`}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-artistic'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {isActive && <IconChevronRight className="w-3 h-3 opacity-70" />}
                  {item.badge && (
                    <span className="ml-auto w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User / Logout */}
      <div className="px-3 py-4 border-t border-border/60">
        <div className="flex items-center gap-3 px-3 py-2.5 mb-1 rounded-xl bg-secondary/50">
          <div className={cn(
            'w-8 h-8 rounded-full bg-gradient-to-br flex items-center justify-center text-xs font-bold text-white shrink-0',
            avatarGradient
          )}>
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors disabled:opacity-50 mt-1"
        >
          <IconLogout className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
