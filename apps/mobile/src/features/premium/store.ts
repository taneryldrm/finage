import { create } from 'zustand';

/**
 * Entitlement state. Purchases go through RevenueCat (docs/11 §2); until the SDK is wired the app runs on the free plan.
 */
type Plan = 'free' | 'trial' | 'premium';
type PremiumState = { plan: Plan; product: 'yearly' | 'monthly' | null; trialEndsAt: string | null; renewsAt: string | null; set: (p: Partial<Omit<PremiumState, 'set'>>) => void };
export const usePremium = create<PremiumState>((set) => ({ plan: 'free', product: null, trialEndsAt: null, renewsAt: null, set: (p) => set(p) }));

export const QUOTAS = { nl: 15, receipt: 3, ask: 30, buy: 1 } as const;
export const PRICES = { yearly: '799,99 ₺', yearlyMonthly: '66,67 ₺', monthly: '99,99 ₺', launchYearly: '399,99 ₺' } as const;

/**
 * Launch introductory offer (docs/11: first 30 days after release, yearly 399,99 ₺ for the first year). Every paywall
 * reads this one flag so the onboarding trial and Premium screens always quote the same price; RevenueCat's
 * `launch` offering will drive it once store products are live.
 */
export const LAUNCH_OFFER = true;

export const yearlyOffer = () =>
  LAUNCH_OFFER
    ? { value: PRICES.launchYearly, subtitle: `İlk yıl · sonra ${PRICES.yearly} · 7 gün ücretsiz`, legal: `Deneme bitince yıllık ${PRICES.launchYearly} alınır, sonraki yıl ${PRICES.yearly} olarak yenilenir. İstediğin zaman iptal edebilirsin.` }
    : { value: PRICES.yearly, subtitle: `ayda ${PRICES.yearlyMonthly} · 7 gün ücretsiz`, legal: `Deneme bitince yıllık ${PRICES.yearly} otomatik yenilenir. İstediğin zaman iptal edebilirsin.` };
