// Vercel URL until the domain is decided (docs/13 O-01/O-02: finage.com or getfinage.com).
export const WEB_BASE_URL = 'https://finage-phi.vercel.app';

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
 * Support inbox. The domain is not decided yet (docs/13 O-01/O-02), so it is set per build:
 * EXPO_PUBLIC_SUPPORT_EMAIL (one place for About and Feedback). Set it to a working inbox before release.
 */
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? 'destek@finage.com';
