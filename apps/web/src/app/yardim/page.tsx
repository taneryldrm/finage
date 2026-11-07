import { DocPage } from '@/components/doc-page';
import { SITE } from '@/lib/site';

export const metadata = { title: 'Yardım' };

const FAQ = [
  ['Hesap açmam gerekiyor mu?', 'Hayır. Finage hesapsız çalışır; verilerin telefonunda şifreli durur.'],
  ['Yazarak nasıl kayıt eklerim?', '+ butonuna dokun ve "dün market 450" ya da "zara 2.499 3 taksit" gibi yaz. Finage tutarı, tarihi ve kategoriyi doldurur; kaydetmeden önce kontrol edersin.'],
  ['Telefonumu değiştirirsem verilerim ne olur?', 'Ayarlar > Yedekleme ile şifreli yedeğini iCloud veya Google Drive\'a al. Yeni telefonda "Yedeğim var" seçeneği ve kurtarma kodunla geri yükleyebilirsin.'],
  ['Kurtarma kodumu kaybettim.', 'Aynı Apple veya Google hesabına bağlı bir cihazda yedek otomatik açılır. Kod ve anahtar zinciri birlikte kaybolursa yedek açılamaz; bu, verinin yalnızca sende olmasını sağlayan bilinçli bir gizlilik önlemidir.'],
  ['Varlık fiyatları ne sıklıkla güncellenir?', 'Döviz, altın, gümüş ve kripto fiyatları her gün 18:30 civarında güncellenir. Fon ve hisse fiyatlarını şimdilik kendin girebilirsin.'],
  ['Premium\'u nasıl iptal ederim?', 'App Store veya Google Play abonelik ayarlarından iptal edebilirsin. Ayrıntılar Abonelik Koşulları sayfasında.'],
  ['Yapay zekâ verilerimi görüyor mu?', 'Hayır. Yapay zekâya yalnızca o görev için gereken anonim özet gider; isim, kart numarası, IBAN ve notların gönderilmez. Ayarlar > AI ve gizlilik\'ten kapatabilirsin.'],
] as const;

export default function Page() {
  return (
    <DocPage title="Yardım" updated={false}>
      {FAQ.map(([q, a]) => (
        <div key={q} className="box">
          <p className="t-row-strong" style={{ fontSize: 15 }}>
            {q}
          </p>
          <p style={{ marginTop: 6 }} className="muted">
            {a}
          </p>
        </div>
      ))}
      <h2>Bize ulaş</h2>
      <p>
        Uygulamada Ayarlar &gt; Geri bildirim gönder ya da <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>.
        Genellikle 2 iş günü içinde yanıtlıyoruz.
      </p>
    </DocPage>
  );
}
