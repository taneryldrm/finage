import { create } from 'zustand';

import type { ParsedReceipt } from '@/domain/receipt';

export const useReceipt = create<{ photo: string | null; parsed: ParsedReceipt | null; set: (p: { photo?: string | null; parsed?: ParsedReceipt | null }) => void }>((set) => ({
  photo: null,
  parsed: null,
  set: (p) => set(p),
}));
