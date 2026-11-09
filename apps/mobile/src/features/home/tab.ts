import { create } from 'zustand';

export type HomeTab = 'income' | 'expense';

/** Home Gelir/Gider tab. Saving an entry switches to its tab so the new row is visible right away. */
export const useHomeTab = create<{ tab: HomeTab; set: (tab: HomeTab) => void }>((set) => ({ tab: 'expense', set: (tab) => set({ tab }) }));
