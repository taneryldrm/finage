import { create } from 'zustand';

/**
 * Entitlement state. Purchases go through RevenueCat (docs/11 §2); until the SDK is wired the app runs on the free plan.
 */
type Plan = 'free' | 'trial' | 'premium';
type PremiumState = { plan: Plan; product: 'yearly' | 'monthly' | null; trialEndsAt: string | null; renewsAt: string | null; set: (p: Partial<Omit<PremiumState, 'set'>>) => void };
export const usePremium = create<PremiumState>((set) => ({ plan: 'free', product: null, trialEndsAt: null, renewsAt: null, set: (p) => set(p) }));

export const QUOTAS = { nl: 15, receipt: 3, ask: 3, buy: 1 } as const;
export const PRICES = { yearly: '799,99 ₺', yearlyMonthly: '66,67 ₺', monthly: '99,99 ₺', launchYearly: '399,99 ₺' } as const;
