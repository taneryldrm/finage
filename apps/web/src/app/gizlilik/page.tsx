import { DocPage } from '@/components/doc-page';
import { companyLine, SITE } from '@/lib/site';

export const metadata = { title: 'Gizlilik Politikası' };

const INVENTORY = [
  ['İşlemler, cüzdanlar, varlıklar, borçlar, limitler, hedefler, abonelikler', 'Telefonunda, şifreli', 'Hayır'],
  ['İsim (hitap), gelir aralığı, maaş günü', 'Telefonunda', 'Hayır (gelir aralığı AI özetine girebilir)'],
  ['Fiş fotoğrafı', 'Geçici dosya; telefonda okunduktan sonra silinir', 'Hayır'],
  ['Fiş metni (telefonda okunur, kart numarası maskelenir)', 'Bellekte', 'Yalnızca AI onayın varsa ve toplam okunamazsa, bir kez AI\'a (saklanmaz)'],
  ['AI için anonim özet ve yazdığın kayıt cümlesi', 'Bellekte', 'Geçici; sunucuda saklanmaz'],
  ['Varlık kodları (ör. USD, gram altın)', '—', 'Geçici; miktar asla gönderilmez'],
  ['Bildirdiğin AI yanıtı (yalnızca yanıt metni)', 'Sunucu', '90 gün, inceleme için'],
  ['Paylaştığın borç linki (ad, tutar, vade)', 'Sunucu', '30 gün veya iptal edene kadar'],
  ['Anonim kurulum kimliği ve kota sayacı', 'Telefon + sunucu', '40 gün'],
  ['Abonelik durumu', 'Apple / Google, RevenueCat', 'Abonelik süresince (anonim kimlikle)'],
  ['Anonim kullanım olayları', 'PostHog (AB)', '12 ay; kapatılabilir'],
  ['Çökme raporları', 'Sentry', '90 gün; kapatılabilir, içerik maskeli'],
  ['Yedek dosyası', 'Kendi iCloud / Google Drive alanın, şifreli', 'Finage sunucusuna gitmez'],
] as const;

export default function Page() {
  return (
    <DocPage title="Gizlilik Politikası">
      <h2>Kısaca</h2>
      <ul>
        <li>Finansal verin <b>telefonunda</b>, şifreli olarak durur. Hesap açman gerekmez; sunucumuzda kullanıcı veritabanı yoktur.</li>
        <li>Sunucuya giden her şey geçici ve en küçüktür (AI özeti, varlık kodları) ve saklanmaz.</li>
        <li>Tek istisna, kendi isteğinle paylaştığın borç hatırlatma linkidir (30 gün, istediğin an iptal).</li>
        <li>Reklam yok, veri satışı yok, uygulamalar arası takip yok.</li>
      </ul>

      <h2>Hangi veri nerede?</h2>
      <div className="wide">
        <table>
          <thead>
            <tr><th>Veri</th><th>Nerede</th><th>Sunucuya gider mi?</th></tr>
          </thead>
          <tbody>
            {INVENTORY.map(([a, b, c]) => (
              <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Yapay zekâ özellikleri</h2>
      <p>
        Yazarak kayıt, fiş okuma, haftalık özet, Finage&apos;a Sor ve Alsam mı? özellikleri yalnızca açık rızan varsa çalışır. Bu
        durumda yapay zekâya ham kayıtların değil, o görev için gereken en küçük <b>anonim özet</b> gönderilir (ör. kategori
        toplamları). İsim, telefon, kart numarası, IBAN, borçlu kişi adları, notların ve konumun gönderilmez. Rızanı Ayarlar &gt;
        AI ve gizlilik ekranından istediğin an geri alabilirsin; uygulama yapay zekâ olmadan da tam çalışır.
      </p>

      <h2>Hizmet sağlayıcılar</h2>
      <p>
        Yapay zekâ sağlayıcısı {SITE.aiProvider}, Vercel (sunucu), Upstash (geçici anahtar-değer deposu), RevenueCat (abonelik), PostHog (anonim
        analitik, AB bölgesi) ve Sentry (çökme raporu). Bu sağlayıcılar yurt dışında bulunur; aktarım kapsamı KVKK Aydınlatma
        Metni&apos;nde açıklanmıştır.
      </p>

      <h2>Hakların</h2>
      <p>
        Verilerinin tamamı zaten telefonundadır: CSV olarak dışa aktarabilir, düzenleyebilir veya Ayarlar &gt; Tüm verileri sil ile
        kalıcı olarak silebilirsin. KVKK md. 11 kapsamındaki taleplerin için <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>{' '}
        adresine yazabilirsin; en geç 30 gün içinde yanıtlanır.
      </p>

      <h2>Çocuklar</h2>
      <p>Finage 18 yaşından küçükler için tasarlanmamıştır.</p>

      <h2>Veri sorumlusu</h2>
      <p>{companyLine()}</p>
    </DocPage>
  );
}
