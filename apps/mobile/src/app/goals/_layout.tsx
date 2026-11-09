import { Stack } from 'expo-router';

/** Deep links that open a sheet directly still get the list screen underneath (and a back target). */
export const unstable_settings = { anchor: 'index' };

const sheet = { presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } } as const;

export default function GoalsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="new" options={sheet} />
      <Stack.Screen name="add" options={sheet} />
    </Stack>
  );
}
