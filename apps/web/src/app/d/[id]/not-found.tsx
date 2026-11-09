import type { Metadata } from 'next';

import { Logo } from '@/components/logo';
import { StoreButtons } from '@/components/store-buttons';

export const metadata: Metadata = { title: 'Hatırlatma', robots: { index: false, follow: false } };

/** WEB-01 invalid state, served with HTTP 404. */
export default function DebtLinkNotFound() {
  return (
    <main className="page">
      <Logo size={22} />
      <section className="card">
        <p className="t-row-strong">Bu link artık geçerli değil</p>
        <p className="t-note muted">Linkin süresi dolmuş ya da paylaşan kişi iptal etmiş olabilir.</p>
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
