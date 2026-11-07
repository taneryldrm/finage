import { DocPage } from '@/components/doc-page';
import { companyLine, SITE } from '@/lib/site';

export const metadata = { title: 'Kullanım Koşulları' };

export default function Page() {
  return (
    <DocPage title="Kullanım Koşulları">
      <h2>1. Taraflar ve kabul</h2>
      <p>
        Bu koşullar, {companyLine()} (&quot;Finage&quot;) ile Finage uygulamasını kullanan kişi arasındadır. Uygulamayı kullanarak
        bu koşulları kabul etmiş olursun.
      </p>

      <h2>2. Hizmet</h2>
      <p>
        Finage; gelir, gider, varlık, borç, limit, hedef ve abonelik takibi ile tasarrufa yönelik öneriler sunan kişisel finans
        uygulamasıdır. Verilerin telefonunda saklanır; yedeklemenin ve kurtarma kodunun güvenliği senin sorumluluğundadır.
        Kurtarma kodu ve cihaz anahtar zinciri kaybolursa şifreli yedek açılamaz.
      </p>

      <h2>3. Yatırım danışmanlığı değildir</h2>
      <p>
        Finage yatırım danışmanlığı değildir. Uygulamadaki içgörüler, öneriler ve yapay zekâ yanıtları genel bilgilendirme
        amaçlıdır; hisse, fon, döviz, altın veya kripto varlık alım-satım tavsiyesi içermez. Finansal kararlarının sorumluluğu
        sana aittir.
      </p>

      <h2>4. Yapay zekâ çıktıları</h2>
      <p>
        Yapay zekâ ile oluşturulan kayıt önerileri ve metinler hatalı olabilir. Finage hiçbir kaydı onayın olmadan oluşturmaz;
        kaydetmeden önce kontrol etmelisin. Gösterilen varlık fiyatları gün sonu ve yaklaşık değerlerdir.
      </p>

      <h2>5. Kullanım kuralları</h2>
      <ul>
        <li>Hizmeti hukuka aykırı amaçlarla veya otomatik araçlarla kötüye kullanmamalısın.</li>
        <li>Borç hatırlatma linkinde yalnızca paylaşmaya hakkın olan bilgileri paylaşmalısın.</li>
        <li>Uygulamanın tersine mühendisliği, kota ve güvenlik önlemlerinin aşılması yasaktır.</li>
      </ul>

      <h2>6. Ücretli hizmetler</h2>
      <p>Premium abonelik koşulları ayrıca <a href="/abonelik-kosullari">Abonelik Koşulları</a> sayfasında yer alır.</p>

      <h2>7. Sorumluluğun sınırı</h2>
      <p>
        Finage, hizmeti &quot;olduğu gibi&quot; sunar. Kanunun izin verdiği ölçüde; veri kaybı, yanlış girilen veya yanlış
        yorumlanan bilgiler ya da kullanıcı kararlarından doğan dolaylı zararlardan sorumlu değildir.
      </p>

      <h2>8. Fikri mülkiyet</h2>
      <p>Finage adı, logosu, tasarımı ve yazılımı Finage&apos;a aittir. Kendi verilerin sana aittir.</p>

      <h2>9. Değişiklikler ve uygulanacak hukuk</h2>
      <p>
        Koşullar güncellenebilir; önemli değişiklikler uygulama içinde duyurulur. Türkiye Cumhuriyeti hukuku uygulanır.
        Tüketici işlemlerinde Tüketici Hakem Heyetleri ve Tüketici Mahkemeleri yetkilidir.
      </p>

      <h2>10. İletişim</h2>
      <p>
        <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>
      </p>
    </DocPage>
  );
}
