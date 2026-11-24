import { create } from 'zustand';

import type { Kurus } from '@/domain/money';

export type EntryKind = 'expense' | 'income' | 'transfer';

/** In-progress entry shared by ADD-01 / ADD-02 / ADD-03 and the pickers. */
export type Draft = {
  kind: EntryKind;
  text: string;
  amount: Kurus;
  /** keypad buffer for ADD-03, e.g. "380,5" */
  amountInput: string;
  categoryId: string | null;
  walletId: string | null;
  toWalletId: string | null;
  merchant: string | null;
  note: string;
  date: Date;
  source: 'manual' | 'nl';
  /** set when editing an existing transaction (TRX-03 → Düzenle) */
  editId: string | null;
  /** future date used by debts (vade) */
  dueDate: Date | null;
  /** 1 = peşin */
  installments: number;
  repeat: 'none' | 'weekly' | 'monthly' | 'yearly';
  /** Set when paying a variable recurring rule: saving records the occurrence and moves the rule on. */
  fromRuleId: string | null;
};

const initial = (): Draft => ({
  kind: 'expense',
  text: '',
  amount: 0,
  amountInput: '',
  categoryId: null,
  walletId: null,
  toWalletId: null,
  merchant: null,
  note: '',
  date: new Date(),
  source: 'manual',
  editId: null,
  dueDate: null,
  installments: 1,
  repeat: 'none',
  fromRuleId: null,
});

export const useDraft = create<Draft & { set: (p: Partial<Draft>) => void; reset: (p?: Partial<Draft>) => void }>((set) => ({
  ...initial(),
  set: (p) => set(p),
  reset: (p) => set({ ...initial(), ...p }),
}));
