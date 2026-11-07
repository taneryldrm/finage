import { create } from 'zustand';

type BuyDraft = { item: string; price: string; installments: number | null; when: 'now' | 'next'; set: (p: Partial<Omit<BuyDraft, 'set'>>) => void };
export const useBuyDraft = create<BuyDraft>((set) => ({ item: '', price: '', installments: null, when: 'now', set: (p) => set(p) }));
