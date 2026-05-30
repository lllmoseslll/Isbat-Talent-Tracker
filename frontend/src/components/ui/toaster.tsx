'use client';

import { useToastStore } from '../../stores/toast.store';
import { IconCheckCircle, IconAlert, IconClose, IconInfo } from '../../lib/icons';
import { cn } from '../../lib/utils';

export function Toaster() {
  const { toasts, dismiss } = useToastStore();

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none"
    >
      {toasts.map(({ id, title, description, variant }) => {
        const isError   = variant === 'destructive';
        const isSuccess = variant === 'success';

        const Icon = isError ? IconAlert : isSuccess ? IconCheckCircle : IconInfo;

        return (
          <div
            key={id}
            role="alert"
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-lg animate-fade-in-scale',
              isError
                ? 'bg-destructive text-destructive-foreground border-destructive/60'
                : isSuccess
                ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
                : 'bg-card text-card-foreground border-border'
            )}
          >
            <Icon
              className={cn(
                'w-4 h-4 mt-0.5 shrink-0',
                isError ? 'text-destructive-foreground' :
                isSuccess ? 'text-emerald-600 dark:text-emerald-400' :
                'text-primary'
              )}
            />
            <div className="flex-1 min-w-0">
              {title && <p className="font-semibold text-sm leading-snug">{title}</p>}
              {description && <p className="text-xs opacity-80 mt-0.5 leading-snug">{description}</p>}
            </div>
            <button
              onClick={() => dismiss(id)}
              className="shrink-0 opacity-60 hover:opacity-100 transition-opacity mt-0.5"
              aria-label="Dismiss"
            >
              <IconClose className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
