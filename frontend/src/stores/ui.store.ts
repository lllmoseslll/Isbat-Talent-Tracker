'use client';

import { create } from 'zustand';

interface UIState {
  // Add UI state here if needed in the future
}

export const useUIStore = create<UIState>((set) => ({
}));
