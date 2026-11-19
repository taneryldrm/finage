/** Public site config. Data controller: sole proprietorship (şahıs işletmesi), trading as JamLabs Studio. */
export const SITE = {
  name: 'Finage',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.finage.tech',
  supportEmail: 'destek@finage.tech',
  /** Named in every AI disclosure (Apple 5.1.2(i)); keep in sync with AI_MODEL and the app's AI_PROVIDER. */
  aiProvider: 'Google (Gemini modelleri, Vercel AI Gateway üzerinden)',
  company: {
    name: 'Taner YILDIRIM (JamLabs Studio, şahıs işletmesi)' as string | null,
    address: null as string | null,
    mersis: null as string | null,
    taxNo: '9591047099' as string | null,
    kep: null as string | null,
  },
  stores: {
    appStore: null as string | null,
    googlePlay: null as string | null,
  },
  updated: '19 Kasım 2026',
} as const;

export const companyLine = () =>
  [SITE.company.name, SITE.company.address, SITE.company.taxNo ? `Vergi no: ${SITE.company.taxNo}` : null, `E-posta: ${SITE.supportEmail}`]
    .filter(Boolean)
    .join(' · ');
