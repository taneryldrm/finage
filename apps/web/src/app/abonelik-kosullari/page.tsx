import { DocPage } from '@/components/doc-page';
import { SITE } from '@/lib/site';

export const metadata = { title: 'Abonelik Koşulları' };

export default function Page() {
  return (
    <DocPage title="Abonelik Koşulları">
      <h2>Planlar</h2>
      <div className="wide">
        <table>
          <thead>
            <tr><th>Plan</th><th>Fiyat (KDV dahil)</th><th>Deneme</th></tr>
          </thead>
          <tbody>
            <tr><td>Yıllık</td><td>799,99 ₺ / yıl (ayda 66,67 ₺)</td><td>7 gün ücretsiz</td></tr>
            <tr><td>Aylık</td><td>99,99 ₺ / ay</td><td>Yok</td></tr>
          </tbody>
        </table>
      </div>
      <p style={{ marginTop: 10 }}>
        Lansman döneminde yıllık plan ilk yıl için indirimli sunulabilir; indirimli fiyat ve süresi satın alma ekranında açıkça
        gösterilir. Fiyatlar mağaza tarafından yerel para biriminde tahsil edilir.
      </p>

      <h2>Ücretsiz deneme</h2>
      <p>
        Yıllık planın 7 günlük ücretsiz denemesi, daha önce deneme kullanmamış hesaplar içindir. Deneme bitmeden en az 24 saat
        önce iptal etmezsen yıllık ücret tahsil edilir ve abonelik başlar.
      </p>

      <h2>Otomatik yenileme ve iptal</h2>
      <ul>
        <li>Abonelik, dönem bitiminden en az 24 saat önce iptal edilmezse aynı süre ve fiyatla otomatik yenilenir.</li>
        <li>İptal işlemini App Store (Ayarlar &gt; Apple Kimliği &gt; Abonelikler) veya Google Play (Play Store &gt; Ödemeler ve abonelikler) üzerinden yapabilirsin.</li>
        <li>İptal ettiğinde Premium, ödenmiş dönemin sonuna kadar açık kalır.</li>
      </ul>

      <h2>İade</h2>
      <p>İade talepleri Apple ve Google&apos;ın iade politikalarına göre ilgili mağaza tarafından değerlendirilir.</p>

      <h2>Adil kullanım</h2>
      <p>
        Premium&apos;da yapay zekâ özellikleri pratikte sınırsızdır; kötüye kullanımı önlemek için aylık adil kullanım sınırları
        uygulanır (yazarak kayıt 1.000, fiş 300, Finage&apos;a Sor 300, Alsam mı? 100).
      </p>

      <h2>Geri yükleme</h2>
      <p>Yeni bir telefonda aynı mağaza hesabıyla Premium ekranındaki &quot;Geri yükle&quot; ile aboneliğini geri alabilirsin.</p>

      <h2>İletişim</h2>
      <p>
        <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>
      </p>
    </DocPage>
  );
}
