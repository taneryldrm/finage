import { DocPage } from '@/components/doc-page';

export const metadata = { title: 'Çerez Politikası' };

export default function Page() {
  return (
    <DocPage title="Çerez Politikası">
      <p>
        Bu web sitesi çerez, reklam veya izleme teknolojisi kullanmaz. Yalnızca sayfaların çalışması için gereken teknik
        sunucu kayıtları (ör. güvenlik ve hız sınırı amacıyla IP adresi) kısa süreyle tutulabilir.
      </p>
    </DocPage>
  );
}
