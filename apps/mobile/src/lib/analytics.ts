import PostHog from 'posthog-react-native';

import { getInstallId } from './install-id';

/**
 * Anonymous product analytics (docs/12 §9, docs/10 §8, D-47). Only the event names below with small enum/count
 * properties are sent: never amounts, merchant names, notes, people or free text. No autocapture, session replay,
 * GeoIP or person profiles. The distinct id is the anonymous install id (same as RevenueCat's app user id).
 * Off in development and whenever Ayarlar → "Anonim kullanım verisi" is off.
 */
export type AnalyticsEvent =
  | { name: 'app_opened' }
  | { name: 'onboarding_completed'; props: { accounts: number; recurring: number } }
  | { name: 'transaction_created'; props: { kind: 'expense' | 'income' | 'transfer'; method: 'manual' | 'nl' | 'receipt' | 'recurring' | 'import'; installments?: number } }
  | { name: 'paywall_shown'; props: { source: string } }
  | { name: 'purchase_started'; props: { plan: 'yearly' | 'monthly' } }
  | { name: 'subscribed'; props: { plan: 'yearly' | 'monthly'; trial: boolean } }
  | { name: 'purchase_restored' }
  | { name: 'insight_shown'; props: { kind: string } }
  | { name: 'insight_actioned'; props: { kind: string; action: string } }
  | { name: 'review_requested'; props: { trigger: 'entries' | 'weekly_digest' } };

const KEY = process.env.EXPO_PUBLIC_POSTHOG_KEY;
const HOST = 'https://eu.i.posthog.com';

let client: PostHog | null = null;
let starting: Promise<void> | null = null;
let allowed = false; // set from the stored setting; nothing is captured until it is known
const queue: AnalyticsEvent[] = []; // events fired before the client is ready (e.g. app_opened on launch)

async function start() {
  const installId = await getInstallId();
  client = new PostHog(KEY!, {
    host: HOST,
    bootstrap: { distinctId: installId },
    personProfiles: 'never',
    disableGeoip: true,
    captureAppLifecycleEvents: false,
    enableSessionReplay: false,
    preloadFeatureFlags: false,
    disableSurveys: true,
    errorTracking: { autocapture: { uncaughtExceptions: false, unhandledRejections: false, console: [] } },
  });
  for (const e of queue.splice(0)) send(e);
}

function send(e: AnalyticsEvent) {
  client?.capture(e.name, 'props' in e ? e.props : undefined);
}

/** Called with the stored setting on launch and whenever the user flips it. */
export function setAnalytics(on: boolean) {
  allowed = on;
  if (!KEY || __DEV__) return;
  if (!on) {
    queue.length = 0;
    void client?.optOut();
    return;
  }
  if (client) void client.optIn();
  else starting ??= start().catch(() => {
    starting = null;
  });
}

export function track(e: AnalyticsEvent) {
  if (!KEY || __DEV__) return;
  if (client) {
    if (allowed) send(e);
  } else if (queue.length < 50) queue.push(e);
}
