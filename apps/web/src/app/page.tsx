import Link from 'next/link';

import { LEGAL_LINKS } from '@/components/doc-page';
import { FMark, Logo } from '@/components/logo';
import { StoreButtons } from '@/components/store-buttons';

const POINTS = [
  ['Yazarak ekle', '"dün market 450" yaz, gerisini Finage halletsin. Fişi okut, taksitleri ve abonelikleri tek yerde gör.'],
  ['Biriktirmeye odaklı', 'Haftalık özet, limitler, hedefler ve "Alsam mı?" ile her ay biraz daha fazla kenara koy.'],
  ['Verin sende', 'Hesap yok. Tüm kayıtların telefonunda şifreli durur; reklam ve veri satışı yok.'],
] as const;

export default function Home() {
  return (
    <main className="page" style={{ paddingTop: 64, gap: 32 }}>
      <FMark height={56} />
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
        <Logo size={30} />
        <p className="t-row muted" style={{ fontSize: 16, maxWidth: 320 }}>
          Harcamalarını yaz, Finage biriktirsin.
        </p>
      </div>
      <StoreButtons />
      <section style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {POINTS.map(([title, body]) => (
          <div key={title} className="card" style={{ alignItems: 'flex-start', textAlign: 'left', padding: '18px 20px', gap: 6 }}>
            <p className="t-row-strong">{title}</p>
            <p className="t-row muted" style={{ lineHeight: 1.5 }}>
              {body}
            </p>
          </div>
        ))}
      </section>
      <nav style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14 }} className="t-note muted">
        {LEGAL_LINKS.map(([href, label]) => (
          <Link key={href} href={href} style={{ textDecoration: 'none' }}>
            {label}
          </Link>
        ))}
      </nav>
      <p className="t-meta muted">Finage yatırım danışmanlığı değildir.</p>
    </main>
  );
}
