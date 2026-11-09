import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useDb } from '@/db/provider';
import { seedDemoData } from '@/features/demo/seed-demo';

/** Loads sample data, then opens the home screen. */
export default function Seed() {
  const d = useDb();
  useEffect(() => {
    // Wipes all data: development builds only (deep links reach this route in production too).
    if (!__DEV__) return void router.replace('/home');
    seedDemoData(d).then(() => router.replace('/home'));
  }, [d]);
  return <View />;
}
