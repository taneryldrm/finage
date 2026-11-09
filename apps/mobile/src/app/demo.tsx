import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useDb } from '@/db/provider';
import { profile } from '@/db/schema';
import { seedDemoData } from '@/features/demo/seed-demo';

/**
 * Demo mode (long-press on the welcome logo). seedDemoData wipes every table, so it only runs before onboarding,
 * when there is no real data yet. A `finage://demo` link on an onboarded phone just goes home.
 */
export default function Demo() {
  const d = useDb();
  useEffect(() => {
    (async () => {
      const [me] = await d.select({ done: profile.onboardingCompletedAt }).from(profile).limit(1);
      if (me?.done) return void router.replace('/home');
      await seedDemoData(d);
      router.replace('/home');
    })();
  }, [d]);
  return <View />;
}
