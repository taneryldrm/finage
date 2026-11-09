import { Stack } from 'expo-router';

/** Deep links that open a sheet directly still get the list screen underneath (and a back target). */
export const unstable_settings = { anchor: 'index' };

export default function WalletsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="new" options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
    </Stack>
  );
}
