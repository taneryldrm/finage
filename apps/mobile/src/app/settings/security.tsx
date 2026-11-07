import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useState } from 'react';

import { Card } from '@/components/group';
import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { Page } from '@/components/page';
import { SwitchRow } from '@/components/switch';
import { TopBar } from '@/components/top-bar';
import { useSetting } from '@/features/settings/use-setting';

/** SET-04 — Güvenlik. */
export default function Security() {
  const [lock, setLock] = useSetting('app_lock');
  const [method, setMethod] = useState('Face ID');
  useEffect(() => {
    LocalAuthentication.supportedAuthenticationTypesAsync().then((t) =>
      setMethod(t.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION) ? 'Face ID' : t.includes(LocalAuthentication.AuthenticationType.FINGERPRINT) ? 'Parmak izi' : 'Cihaz şifresi'),
    );
  }, []);
  const toggle = async (on: boolean) => {
    if (on) {
      const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Uygulama kilidini aç', cancelLabel: 'Vazgeç' });
      if (!r.success) return;
    }
    await setLock({ ...lock, on });
  };
  return (
    <Page>
      <TopBar title="Güvenlik" />
      <Card>
        <SwitchRow title="Uygulama kilidi" subtitle={`Açarken ${method} veya cihaz şifresi iste`} value={lock.on} onChange={toggle} />
      </Card>
      <Card>
        <MenuRow icon="yuz" title="Yöntem" value={method} chevron={false} />
        <Divider />
        <MenuRow icon="kilit" title="Cihaz şifresi" value="Yedek yöntem" chevron={false} />
      </Card>
      <Card>
        <SwitchRow title="Arka planda gizle" subtitle="Uygulama değiştirirken ekranı bulanıklaştır" value={lock.blurInBackground} onChange={(v) => setLock({ ...lock, blurInBackground: v })} />
      </Card>
    </Page>
  );
}
