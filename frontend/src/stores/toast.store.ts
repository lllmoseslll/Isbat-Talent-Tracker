import { create } from 'zustand';

export type ToastVariant = 'default' | 'destructive' | 'success';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
}

interface ToastStore {
  toasts: ToastItem[];
  add: (item: Omit<ToastItem, 'id'> & { duration?: number }) => void;
  dismiss: (id: string) => void;
}

let _count = 0;

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  add: ({ duration = 5000, ...item }) => {
    const id = String(++_count);
    set((s) => ({ toasts: [...s.toasts, { id, ...item }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, duration);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

// ── Module-level helper callable outside React components ─────────────────────
export const toast = {
  error:   (description: string, title = 'Error')   => useToastStore.getState().add({ title, description, variant: 'destructive' }),
  success: (description: string, title = 'Success') => useToastStore.getState().add({ title, description, variant: 'success' }),
  info:    (description: string, title = 'Info')    => useToastStore.getState().add({ title, description, variant: 'default' }),
};
