import type { Metadata, Viewport } from 'next';
import { Inter, Poppins } from 'next/font/google';
import type { ReactNode } from 'react';

import { SITE } from '@/lib/site';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600', '700'], variable: '--font-inter' });
const poppins = Poppins({ subsets: ['latin', 'latin-ext'], weight: ['600'], variable: '--font-poppins' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Finage — Harcamalarını yaz, Finage biriktirsin', template: '%s · Finage' },
  description: 'Gelir ve giderlerini saniyeler içinde kaydet, tasarruf etmeni sağlayan önerileri al. Verin telefonunda kalır.',
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F9F9FF' },
    { media: '(prefers-color-scheme: dark)', color: '#0E0F12' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={`${inter.variable} ${poppins.variable}`}>
      <body>{children}</body>
    </html>
  );
}
