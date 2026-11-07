import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useDb } from '@/db/provider';
import { seedDemoData } from '@/features/demo/seed-demo';

/** Loads sample data, then opens the home screen. */
export default function Seed() {
  const d = useDb();
  useEffect(() => {
    seedDemoData(d).then(() => router.replace('/home'));
  }, [d]);
  return <View />;
}
