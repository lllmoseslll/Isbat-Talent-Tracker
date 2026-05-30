'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { IconMoon, IconSun } from '../../lib/icons';
import { cn } from '../../lib/utils';

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className={cn('w-9 h-9 rounded-xl', className)} />;

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className={cn(
        'w-9 h-9 rounded-xl border border-border bg-secondary flex items-center justify-center',
        'text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200',
        className
      )}
      aria-label="Toggle theme"
    >
      {theme === 'dark'
        ? <IconSun className="w-4 h-4" />
        : <IconMoon className="w-4 h-4" />
      }
    </button>
  );
}
