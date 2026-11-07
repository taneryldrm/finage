import { DocPage } from '@/components/doc-page';

export const metadata = { title: 'Açık Kaynak Lisansları' };

const LIBS = [
  ['React, React Native', 'MIT'],
  ['Expo ve Expo modülleri', 'MIT'],
  ['Expo Router', 'MIT'],
  ['Drizzle ORM', 'Apache-2.0'],
  ['SQLite', 'Kamu malı'],
  ['SQLCipher', 'BSD-3-Clause'],
  ['Zustand', 'MIT'],
  ['react-native-svg', 'MIT'],
  ['react-native-view-shot', 'MIT'],
  ['uuid', 'MIT'],
  ['Inter (yazı tipi)', 'SIL Open Font License 1.1'],
  ['Poppins (yazı tipi)', 'SIL Open Font License 1.1'],
  ['Next.js', 'MIT'],
  ['AI SDK', 'Apache-2.0'],
  ['Zod', 'MIT'],
] as const;

export default function Page() {
  return (
    <DocPage title="Açık kaynak lisansları" updated={false}>
      <p>Finage aşağıdaki açık kaynak yazılımları kullanır. Emeği geçen herkese teşekkür ederiz.</p>
      <div className="wide">
        <table>
          <thead>
            <tr><th>Yazılım</th><th>Lisans</th></tr>
          </thead>
          <tbody>
            {LIBS.map(([n, l]) => (
              <tr key={n}><td>{n}</td><td>{l}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </DocPage>
  );
}
