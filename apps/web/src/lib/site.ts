/** Public site config. Company details are pending (docs/10 §5.1) — fill before launch. */
export const SITE = {
  name: 'Finage',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.finage.tech',
  supportEmail: 'destek@finage.tech',
  /** Named in every AI disclosure (Apple 5.1.2(i)); keep in sync with AI_MODEL and the app's AI_PROVIDER. */
  aiProvider: 'Google (Gemini modelleri, Vercel AI Gateway üzerinden)',
  company: {
    name: null as string | null, // Şirket unvanı
    address: null as string | null,
    mersis: null as string | null,
    kep: null as string | null,
  },
  stores: {
    appStore: null as string | null,
    googlePlay: null as string | null,
  },
  updated: '8 Kasım 2026',
} as const;

export const companyLine = () =>
  SITE.company.name
    ? `${SITE.company.name}${SITE.company.address ? `, ${SITE.company.address}` : ''}`
    : 'Finage (şirket bilgileri yayın öncesi eklenecek)';
