// Canonical host (apex finage.tech redirects here). Older builds still call finage-phi.vercel.app, which stays attached.
export const WEB_BASE_URL = 'https://www.finage.tech';

export const legalUrls = {
  kvkk: `${WEB_BASE_URL}/kvkk`,
  privacy: `${WEB_BASE_URL}/gizlilik`,
  terms: `${WEB_BASE_URL}/kosullar`,
} as const;

/** Store pages. The App Store id is assigned at first submission (docs/12); until then the search page is used. */
export const STORE_URLS = {
  android: 'https://play.google.com/store/apps/details?id=com.finage.app',
  ios: process.env.EXPO_PUBLIC_APP_STORE_URL ?? 'https://apps.apple.com/tr/search?term=Finage',
} as const;

/**
 * Support inbox (one place for About and Feedback); EXPO_PUBLIC_SUPPORT_EMAIL overrides it per build.
 * Mail to *@finage.tech is forwarded by ImprovMX (receive only — replies go out from the personal inbox).
 */
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'destek@finage.tech';

/** Third-party AI named in every AI consent text (Apple 5.1.2(i)); keep in sync with the server's AI_MODEL and SITE.aiProvider. */
export const AI_PROVIDER = 'Google Gemini';
