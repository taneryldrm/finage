import { Linking, Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage, type PurchasesStoreProduct } from 'react-native-purchases';
import { create } from 'zustand';

import { refreshAiQuota } from '@/lib/ai';
import { track } from '@/lib/analytics';
import { api } from '@/lib/api';
import { getInstallId } from '@/lib/install-id';
import { usePremium } from './store';

/**
 * RevenueCat integration (docs/11 §2). The app user id is the anonymous install id, so the server can look up the
 * same subscriber (POST /api/premium/sync, webhook) without any personal data. Without an API key for this platform
 * every call is a no-op and the app stays on the free plan.
 */
export const ENTITLEMENT = 'premium';
const API_KEY = Platform.select({ ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY, android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY });
export const purchasesEnabled = Boolean(API_KEY);

/** A store package as the paywall shows it: every price and the trial come from the store, never hard-coded. */
export type PlanOffer = {
  pkg: PurchasesPackage;
  price: string;
  perMonth: string | null;
  /** Free trial length the user is eligible for (store rule: one trial per account). */
  trialDays: number | null;
  /** Discounted first period(s), e.g. the launch offer: "399,99 ₺" for 1 year. */
  intro: { price: string; periods: number; unit: 'DAY' | 'WEEK' | 'MONTH' | 'YEAR' } | null;
};
type OfferState = { status: 'idle' | 'loading' | 'ready' | 'unavailable'; yearly: PlanOffer | null; monthly: PlanOffer | null };
export const useOffers = create<OfferState>(() => ({ status: 'idle', yearly: null, monthly: null }));

let configured = false;
let lastSynced = '';

const DAYS = { DAY: 1, WEEK: 7, MONTH: 30, YEAR: 365 } as const;
const unitOf = (u: string) => (u in DAYS ? (u as keyof typeof DAYS) : 'DAY');

function describe(pkg: PurchasesPackage, eligible: boolean): PlanOffer {
  const p: PurchasesStoreProduct = pkg.product;
  let trialDays: number | null = null;
  let intro: PlanOffer['intro'] = null;
  const opt = p.defaultOption; // Google Play: only offers this account is eligible for
  if (opt) {
    if (opt.freePhase) trialDays = opt.freePhase.billingPeriod.value * DAYS[unitOf(opt.freePhase.billingPeriod.unit)];
    if (opt.introPhase) intro = { price: opt.introPhase.price.formatted, periods: opt.introPhase.billingCycleCount ?? 1, unit: unitOf(opt.introPhase.billingPeriod.unit) };
  } else if (p.introPrice && eligible) {
    // App Store: one introductory offer per product, either free or discounted.
    const ip = p.introPrice;
    if (ip.price === 0) trialDays = ip.periodNumberOfUnits * ip.cycles * DAYS[unitOf(ip.periodUnit)];
    else intro = { price: ip.priceString, periods: ip.cycles, unit: unitOf(ip.periodUnit) };
  }
  return { pkg, price: p.priceString, perMonth: p.pricePerMonthString, trialDays, intro };
}

function apply(info: CustomerInfo) {
  const e = info.entitlements.active[ENTITLEMENT];
  if (!e) {
    usePremium.getState().set({ plan: 'free', product: null, trialEndsAt: null, renewsAt: null, willRenew: false });
  } else {
    const trial = e.periodType === 'TRIAL';
    usePremium.getState().set({
      plan: trial ? 'trial' : 'premium',
      product: /month/i.test(e.productIdentifier) ? 'monthly' : 'yearly',
      trialEndsAt: trial ? e.expirationDate : null,
      renewsAt: e.expirationDate,
      willRenew: e.willRenew,
    });
  }
  // The server keeps its own copy of the plan for AI quotas; tell it whenever the entitlement changes.
  const sig = e ? `${e.productIdentifier}|${e.expirationDate}|${e.periodType}` : 'free';
  if (sig !== lastSynced) {
    lastSynced = sig;
    syncServer();
  }
}

/** Asks the server to re-read this subscriber from RevenueCat, then refreshes the quota shown in the app. */
async function syncServer() {
  try {
    await api('/premium/sync', {}, { timeoutMs: 10_000 });
  } catch {
    // Offline or server not deployed yet: the webhook and the next app start will catch up.
  }
  refreshAiQuota();
}

export async function initPurchases() {
  if (!API_KEY || configured) return;
  configured = true;
  Purchases.configure({ apiKey: API_KEY, appUserID: await getInstallId() });
  Purchases.addCustomerInfoUpdateListener(apply);
  try {
    apply(await Purchases.getCustomerInfo());
  } catch {
    // Offline on first launch: stay free until the SDK can reach the store.
  }
  loadOffers();
}

/** Re-reads the entitlement (app back in foreground: the trial may have ended or been cancelled meanwhile). */
export async function refreshPurchases() {
  if (!configured) return;
  try {
    apply(await Purchases.getCustomerInfo());
  } catch {}
}

export async function loadOffers() {
  if (!configured) return void useOffers.setState({ status: 'unavailable' });
  if (useOffers.getState().status === 'loading') return;
  useOffers.setState({ status: 'loading' });
  try {
    const all = await Purchases.getOfferings();
    // docs/11: a `launch` offering carries the launch discount while it runs; otherwise the default one.
    const offering = all.all.launch ?? all.current;
    const pkgs = [offering?.annual, offering?.monthly].filter((x): x is PurchasesPackage => !!x);
    let eligible: Record<string, boolean> = {};
    if (Platform.OS === 'ios' && pkgs.length) {
      const res = await Purchases.checkTrialOrIntroductoryPriceEligibility(pkgs.map((p) => p.product.identifier));
      eligible = Object.fromEntries(Object.entries(res).map(([id, r]) => [id, r.status !== Purchases.INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_INELIGIBLE]));
    }
    const make = (p?: PurchasesPackage | null) => (p ? describe(p, eligible[p.product.identifier] ?? true) : null);
    const yearly = make(offering?.annual);
    const monthly = make(offering?.monthly);
    useOffers.setState({ status: yearly || monthly ? 'ready' : 'unavailable', yearly, monthly });
  } catch {
    useOffers.setState({ status: 'unavailable' });
  }
}

export type PurchaseResult = 'ok' | 'cancelled' | 'pending' | 'unavailable' | 'error';

export async function purchase(offer: PlanOffer | null): Promise<PurchaseResult> {
  if (!configured || !offer) return 'unavailable';
  const plan = offer.pkg.packageType === Purchases.PACKAGE_TYPE.ANNUAL ? 'yearly' : 'monthly';
  track({ name: 'purchase_started', props: { plan } });
  try {
    const { customerInfo } = await Purchases.purchasePackage(offer.pkg);
    apply(customerInfo);
    const active = customerInfo.entitlements.active[ENTITLEMENT];
    if (active) track({ name: 'subscribed', props: { plan, trial: active.periodType === 'TRIAL' } });
    return active ? 'ok' : 'pending';
  } catch (e) {
    const err = e as { userCancelled?: boolean | null; code?: string };
    if (err.userCancelled || err.code === Purchases.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return 'cancelled';
    if (err.code === Purchases.PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return 'pending';
    return 'error';
  }
}

/** "Satın alımları geri yükle": re-attaches a store subscription to this install. */
export async function restore(): Promise<'restored' | 'none' | 'unavailable' | 'error'> {
  if (!configured) return 'unavailable';
  try {
    const info = await Purchases.restorePurchases();
    apply(info);
    if (info.entitlements.active[ENTITLEMENT]) track({ name: 'purchase_restored' });
    return info.entitlements.active[ENTITLEMENT] ? 'restored' : 'none';
  } catch {
    return 'error';
  }
}

/** After "Tüm verileri sil" the install id changes; the store subscription stays and can be restored. */
export async function switchPurchasesUser() {
  lastSynced = '';
  usePremium.getState().set({ plan: 'free', product: null, trialEndsAt: null, renewsAt: null, willRenew: false });
  if (!configured) return;
  try {
    const { customerInfo } = await Purchases.logIn(await getInstallId());
    apply(customerInfo);
  } catch {}
}

/** Opens the store's subscription page (cancel / change plan). */
export async function manageSubscription() {
  if (configured) {
    try {
      return await Purchases.showManageSubscriptions();
    } catch {}
  }
  await Linking.openURL(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions');
}
