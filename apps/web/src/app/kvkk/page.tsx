import { DocPage } from '@/components/doc-page';
import { companyLine, SITE } from '@/lib/site';

export const metadata = { title: 'KVKK Aydınlatma Metni' };

const PURPOSES = [
  ['Yapay zekâ özellikleri', 'Anonim özet, yazdığın kayıt cümlesi, fiş metni', 'Açık rıza'],
  ['Varlık fiyatlarını gösterme', 'Varlık kodları', 'Sözleşmenin ifası'],
  ['Premium abonelik', 'Anonim kimlik, satın alma kaydı', 'Sözleşmenin ifası'],
  ['Kota ve kötüye kullanımı önleme', 'Anonim kurulum kimliği', 'Meşru menfaat'],
  ['Anonim kullanım analitiği', 'Olaylar (tutar ve içerik yok)', 'Meşru menfaat; kapatılabilir'],
  ['Çökme raporu', 'Teknik hata verisi (maskeli)', 'Meşru menfaat; kapatılabilir'],
  ['Borç hatırlatma linki', 'Kişi adı, tutar, vade', 'Talebin / açık rızan (paylaşım anında)'],
  ['Destek', 'E-posta adresi, mesaj içeriği', 'Sözleşmenin ifası / meşru menfaat'],
] as const;

export default function Page() {
  return (
    <DocPage title="KVKK Aydınlatma Metni">
      <p>
        6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) md. 10 uyarınca, Finage mobil uygulaması ve
        finage web sitesi kapsamında işlenen kişisel verilere ilişkin seni bilgilendirmek isteriz.
      </p>

      <h2>1. Veri sorumlusu</h2>
      <p>{companyLine()}</p>

      <h2>2. Temel ilke</h2>
      <p>
        Finage cihaz öncelikli çalışır: finansal kayıtların telefonunda şifreli tutulur ve veri sorumlusunun sunucularına
        aktarılmaz. Aşağıdaki işlemeler yalnızca belirtilen sınırlı veriler için geçerlidir.
      </p>

      <h2>3. İşleme amaçları ve hukuki sebepler</h2>
      <div className="wide">
        <table>
          <thead>
            <tr><th>Amaç</th><th>Veri</th><th>Hukuki sebep (KVKK md. 5)</th></tr>
          </thead>
          <tbody>
            {PURPOSES.map(([a, b, c]) => (
              <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>4. Toplama yöntemi</h2>
      <p>Veriler, uygulamayı kullanman sırasında elektronik ortamda ve yalnızca senin girişinle veya onayınla toplanır.</p>

      <h2>5. Aktarım</h2>
      <p>
        Hizmetin sunulması için yapay zekâ sağlayıcısı ({SITE.aiProvider}), barındırma (Vercel), geçici veri deposu (Upstash), abonelik altyapısı
        (RevenueCat), analitik (PostHog, AB bölgesi) ve hata izleme (Sentry) hizmet sağlayıcılarına, yalnızca yukarıdaki
        amaçlarla sınırlı olarak aktarım yapılabilir. Bu sağlayıcılar yurt dışındadır. Yapay zekâ işlemesi açık rızana
        bağlıdır; diğer aktarımlar KVKK md. 9&apos;da öngörülen güvencelerle yapılır. Mümkün olan her hizmette AB bölgesi
        seçilir ve gönderilen veriler kimlik içermeyecek şekilde anonimleştirilir.
      </p>

      <h2>6. Saklama süreleri</h2>
      <ul>
        <li>Borç hatırlatma linki: 30 gün veya iptal edene kadar.</li>
        <li>Kota sayacı: 40 gün.</li>
        <li>Anonim analitik: 12 ay · Çökme raporları: 90 gün.</li>
        <li>Destek yazışmaları: talep kapandıktan sonra 1 yıl.</li>
      </ul>

      <h2>7. KVKK md. 11 kapsamındaki hakların</h2>
      <p>
        Kişisel verilerinin işlenip işlenmediğini öğrenme, bilgi talep etme, amacına uygun kullanılıp kullanılmadığını öğrenme,
        aktarıldığı üçüncü kişileri bilme, eksik veya yanlış işlenmişse düzeltilmesini, silinmesini veya yok edilmesini isteme,
        otomatik sistemlerle analiz sonucu aleyhine bir sonuca itiraz etme ve zararın giderilmesini talep etme haklarına
        sahipsin.
      </p>
      <p>
        Başvurularını <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>
        {SITE.company.kep ? <> veya KEP adresimiz {SITE.company.kep}</> : null} üzerinden iletebilirsin. Başvurular en geç 30
        gün içinde ücretsiz olarak sonuçlandırılır.
      </p>
    </DocPage>
  );
}
