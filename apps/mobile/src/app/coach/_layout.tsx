import { Stack } from 'expo-router';

/** Deep links that open a sheet directly still get the list screen underneath (and a back target). */
export const unstable_settings = { anchor: 'index' };

export default function CoachLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="weekly" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
      <Stack.Screen name="share" options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
    </Stack>
  );
}
