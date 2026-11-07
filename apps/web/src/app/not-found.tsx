import Link from 'next/link';

import { Logo } from '@/components/logo';

export default function NotFound() {
  return (
    <main className="page">
      <Logo size={22} />
      <section className="card">
        <p className="t-row-strong">Sayfa bulunamadı</p>
        <Link href="/" className="t-note muted">
          Ana sayfaya dön
        </Link>
      </section>
    </main>
  );
}
