import { create } from 'zustand';

// In-memory onboarding answers. Persisted to the local database at the end of onboarding.
type OnboardingState = {
  aiConsent: boolean;
  name: string;
  incomeRange: string | null;
  payday: number | null;
  firstEntry: import('@/domain/parse-entry').ParsedEntry | null;
  notificationsGranted: boolean;
  backupEnabled: boolean;
  set: (patch: Partial<Omit<OnboardingState, 'set'>>) => void;
};

export const useOnboarding = create<OnboardingState>((set) => ({
  aiConsent: false,
  name: '',
  incomeRange: null,
  payday: null,
  firstEntry: null,
  notificationsGranted: false,
  backupEnabled: false,
  set: (patch) => set(patch),
}));
