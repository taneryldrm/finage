import { DocPage } from '@/components/doc-page';
import { SITE } from '@/lib/site';

export const metadata = { title: 'Veri Silme' };

export default function Page() {
  return (
    <DocPage title="Verilerini silme">
      <p>
        Finage&apos;ta hesap yoktur ve finansal verilerin sunucumuzda tutulmaz. Bu yüzden verilerinin neredeyse tamamı
        telefonundan silindiği anda yok olur.
      </p>

      <h2>Uygulamadan silme</h2>
      <ol style={{ paddingLeft: 20, marginTop: 6 }}>
        <li>Finage&apos;ı aç, sağ alttaki dişli ikonuyla <b>Ayarlar</b>&apos;a gir.</li>
        <li><b>Tüm verileri sil</b>&apos;e dokun ve onayla.</li>
        <li>Telefondaki tüm kayıtlar, şifreleme anahtarı ve paylaştığın borç linkleri silinir.</li>
      </ol>

      <h2>Yedeklerin</h2>
      <p>
        Şifreli yedek dosyaları kendi iCloud veya Google Drive alanındadır. Bunları iCloud ayarlarından (Hesap &gt; iCloud &gt;
        Depolama) ya da Google Drive &gt; Ayarlar &gt; Uygulamaları yönet &gt; Finage &gt; Gizli uygulama verilerini sil adımıyla
        silebilirsin.
      </p>

      <h2>Sunucuda kalan veriler</h2>
      <ul>
        <li>Borç hatırlatma linkleri: uygulamadan iptal ettiğinde hemen, aksi halde 30 gün sonra otomatik silinir.</li>
        <li>Anonim kota sayacı: 40 gün sonra otomatik silinir; kimliğinle ilişkilendirilmez.</li>
        <li>
          Anonim analitik verilerinin silinmesini istersen <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>{' '}
          adresine yazabilirsin.
        </li>
      </ul>

      <h2>Uygulamayı silmek</h2>
      <p>Uygulamayı telefonundan kaldırmak da telefondaki tüm Finage verilerini siler.</p>
    </DocPage>
  );
}
