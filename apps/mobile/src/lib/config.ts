// Vercel URL until the domain is decided (docs/13 O-01/O-02: finage.com or getfinage.com).
export const WEB_BASE_URL = 'https://finage-phi.vercel.app';

export const legalUrls = {
  kvkk: `${WEB_BASE_URL}/kvkk`,
  privacy: `${WEB_BASE_URL}/gizlilik`,
  terms: `${WEB_BASE_URL}/kosullar`,
} as const;
