import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useDb } from '@/db/provider';
import { useToast } from '@/components/toast';
import { useTheme } from '@/theme';

/**
 * DEV ONLY — store-screenshot demo data (6 months, net positive). Wipes all records, then opens home.
 * Open with `finage://dev/store-demo`, or long-press the logo in Ayarlar → Hakkında (debug builds).
 *
 * The seed is `require`d inside `if (__DEV__)`: release builds fold __DEV__ to false and drop the branch before
 * Metro collects dependencies, so src/dev/store-demo*.ts never ships. In a release build this route only goes home.
 */
export default function StoreDemo() {
  const d = useDb();
  const { colors } = useTheme();
  useEffect(() => {
    const home = () => {
      if (router.canDismiss()) router.dismissAll();
      router.replace('/home');
    };
    if (__DEV__) {
      const { seedStoreDemo } = require('@/dev/store-demo') as typeof import('@/dev/store-demo');
      seedStoreDemo(d)
        .then((n) => {
          useToast.getState().show(`Mağaza demosu yüklendi · ${n} kayıt`);
          home();
        })
        .catch((e: unknown) => {
          console.error('[store-demo]', e);
          home();
        });
    } else {
      home();
    }
  }, [d]);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.canvas }}>
      <ActivityIndicator />
    </View>
  );
}
