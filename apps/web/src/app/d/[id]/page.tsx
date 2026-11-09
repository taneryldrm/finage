import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getDebtLink } from '@/app/api/debt-links/store';
import { Logo } from '@/components/logo';
import { StoreButtons } from '@/components/store-buttons';
import { ID_RE } from '@/lib/ids';
import { longDate, splitTry } from '@/lib/money';

export const dynamic = 'force-dynamic';

/** Figma sample data, for previewing the page (/d/ornek). */
const SAMPLE = { sender: 'Ece', amountMinor: 425_000, dueDate: '2026-11-20' };

export const metadata: Metadata = {
  title: 'Hatırlatma',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

/** WEB-01 — Borç linki sayfası (Figma: "WEB-01 Borç linki sayfası" / "… / Koyu"). */
export default async function DebtLinkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const link = id === 'ornek' ? SAMPLE : ID_RE.test(id) ? await getDebtLink(id) : null;
  // Expired / revoked / malformed: real 404 (shown by ./not-found.tsx with the same friendly message).
  if (!link) notFound();
  const amount = splitTry(link.amountMinor);

  return (
    <main className="page">
      <Logo size={22} />
      <section className="card">
        {amount ? (
          <>
            <p className="t-row muted">{link.sender} sana bir hatırlatma gönderdi</p>
            <p className="amount">
              <span className="t-hero">{amount.int}</span>
              <span className="t-cents">{amount.dec}</span>
            </p>
            <p className="t-note muted">Kalan tutar{link.dueDate ? ` · Vade ${longDate(link.dueDate)}` : ''}</p>
          </>
        ) : (
          <>
            <p className="t-row-strong">Bu link artık geçerli değil</p>
            <p className="t-note muted">Linkin süresi dolmuş ya da paylaşan kişi iptal etmiş olabilir.</p>
          </>
        )}
        <div className="divider" />
        <p className="t-meta muted">Bu sayfa bir Finage kullanıcısı tarafından paylaşıldı. Sadece bu kayıt görünür.</p>
      </section>
      <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, width: '100%' }}>
        <p className="t-row-strong">Harcamalarını yaz, Finage biriktirsin.</p>
        <StoreButtons />
      </section>
    </main>
  );
}
