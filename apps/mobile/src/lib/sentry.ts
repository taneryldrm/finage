import * as Sentry from '@sentry/react-native';

/**
 * Crash reporting (docs/10 §8): no PII, no screenshots / session replay / view hierarchy, amounts and free text
 * masked before anything leaves the device. Off in development and whenever the user turns "Çökme raporları" off.
 */
const DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;

let allowed = false; // mirrors settings.privacy.crash; nothing starts until the stored setting is read
let running = false;

/** Called by PrivacySync once the stored setting is read and whenever the user flips it; off also stops the native SDK. */
export function setCrashReporting(on: boolean) {
  allowed = on;
  if (!on && running) {
    running = false;
    void Sentry.close();
  } else if (on && !running) initSentry();
}

// Digits (amounts, dates, card endings, phone numbers) and quoted strings can carry user data.
const mask = (s: string) => s.replace(/"[^"]*"|'[^']*'/g, '"…"').replace(/\d[\d.,:\s]*/g, '#');

function scrub(event: Sentry.ErrorEvent): Sentry.ErrorEvent {
  delete event.user;
  delete event.request;
  delete event.extra;
  if (event.message) event.message = mask(event.message);
  for (const ex of event.exception?.values ?? []) if (ex.value) ex.value = mask(ex.value);
  // Keep only navigation breadcrumbs (route names); drop console, touch and network crumbs that may hold content.
  event.breadcrumbs = event.breadcrumbs?.filter((b) => b.category === 'navigation').map((b) => ({ ...b, data: { to: b.data?.to } }));
  return event;
}

function initSentry() {
  if (!DSN || __DEV__ || running) return;
  running = true;
  Sentry.init({
    dsn: DSN,
    sendDefaultPii: false,
    attachScreenshot: false,
    attachViewHierarchy: false,
    enableAutoSessionTracking: true,
    tracesSampleRate: 0,
    maxBreadcrumbs: 30,
    beforeBreadcrumb: (b) => (b.category === 'navigation' ? b : null),
    beforeSend: (event) => (allowed ? scrub(event) : null),
  });
}

export const reportError = (e: unknown) => {
  if (DSN && !__DEV__ && allowed) Sentry.captureException(e);
};
