import { create } from 'zustand';

/** TRX-02 filter state applied to the home list. */
type Filter = {
  month: { y: number; m: number } | null;
  categories: string[];
  wallets: string[];
  min: number | null;
  max: number | null;
  active: boolean;
  set: (p: Partial<Omit<Filter, 'set' | 'active'>>) => void;
  clear: () => void;
};

const empty = { month: null, categories: [], wallets: [], min: null, max: null };
export const useFilter = create<Filter>((set) => ({
  ...empty,
  active: false,
  set: (p) =>
    set((s) => {
      const n = { ...s, ...p };
      return { ...n, active: !!(n.month || n.categories.length || n.wallets.length || n.min !== null || n.max !== null) };
    }),
  clear: () => set({ ...empty, active: false }),
}));
