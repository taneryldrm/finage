import { router } from 'expo-router';
import { useEffect } from 'react';

import { useDb } from '@/db/provider';
import { profile } from '@/db/schema';
import { mustUpdate } from '@/features/settings/version-check';
import { View } from 'react-native';

import { Logo } from '@/components/logo';
import { Screen } from '@/components/screen';

/** ONB-01 — Açılış (splash). Shown while the app boots, then continues to onboarding. */
export default function Splash() {
  const database = useDb();
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [me] = await database.select({ done: profile.onboardingCompletedAt }).from(profile).limit(1);
      await new Promise((r) => setTimeout(r, 800));
      if (cancelled) return;
      if (await mustUpdate()) return void router.replace('/update');
      router.replace(me?.done ? '/home' : '/onboarding/welcome');
    })();
    return () => {
      cancelled = true;
    };
  }, [database]);

  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Logo size={46} />
      </View>
    </Screen>
  );
}
