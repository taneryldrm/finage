import Link from 'next/link';
import type { ReactNode } from 'react';

import { SITE } from '@/lib/site';
import { Logo } from './logo';

export const LEGAL_LINKS = [
  ['/gizlilik', 'Gizlilik'],
  ['/kvkk', 'KVKK'],
  ['/kosullar', 'Kullanım koşulları'],
  ['/abonelik-kosullari', 'Abonelik koşulları'],
  ['/veri-silme', 'Veri silme'],
  ['/yardim', 'Yardım'],
] as const;

/** Long-form page shell (legal texts, help). */
export function DocPage({ title, updated = true, children }: { title: string; updated?: boolean; children: ReactNode }) {
  return (
    <main className="doc">
      <header>
        <Link href="/" aria-label="Ana sayfa">
          <Logo size={20} />
        </Link>
      </header>
      <h1>{title}</h1>
      {updated ? <p className="lead">Son güncelleme: {SITE.updated}</p> : null}
      {children}
      <footer>
        {LEGAL_LINKS.map(([href, label]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </footer>
    </main>
  );
}
