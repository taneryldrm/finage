import { create } from 'zustand';

/** A wallet entered during onboarding. `amount` is raw input: balance for cash/bank, current debt for cards. */
export type SetupAccount = {
  id: string;
  type: 'cash' | 'bank' | 'credit_card';
  name: string;
  amount: string;
  dueDay: number | null;
  /** Cards only, raw input. Kept apart: banks can let the debt run past the limit. */
  limit: string;
  available: string;
};

/** A recurring income/expense entered during onboarding. Rows without an amount are skipped on save. */
export type SetupRecurring = {
  id: string;
  presetKey: string | null;
  name: string;
  kind: 'expense' | 'income';
  categoryKey: string;
  serviceKey: string | null;
  amount: string;
  day: number;
  /** Amount changes monthly: `amount` is an optional estimate and the row is kept even without one. */
  variable: boolean;
};

// In-memory onboarding answers. Persisted to the local database at the end of onboarding.
type OnboardingState = {
  aiConsent: boolean;
  name: string;
  incomeRange: string | null;
  payday: number | null;
  accounts: SetupAccount[];
  recurring: SetupRecurring[];
  /** The salary row is pre-added once; removing it must not bring it back. */
  salarySuggested: boolean;
  firstEntry: import('@/domain/parse-entry').ParsedEntry | null;
  notificationsGranted: boolean;
  backupEnabled: boolean;
  set: (patch: Partial<Omit<OnboardingState, 'set'>>) => void;
};

export const CASH_ACCOUNT_ID = 'cash';

export const useOnboarding = create<OnboardingState>((set) => ({
  aiConsent: false,
  name: '',
  incomeRange: null,
  payday: null,
  accounts: [{ id: CASH_ACCOUNT_ID, type: 'cash', name: 'Nakit', amount: '', dueDay: null, limit: '', available: '' }],
  recurring: [],
  salarySuggested: false,
  firstEntry: null,
  notificationsGranted: false,
  backupEnabled: false,
  set: (patch) => set(patch),
}));
