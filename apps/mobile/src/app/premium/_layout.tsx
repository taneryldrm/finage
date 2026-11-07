import { Stack } from 'expo-router';

export default function PremiumLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ presentation: 'fullScreenModal' }} />
      <Stack.Screen name="quota" options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
      <Stack.Screen name="welcome" options={{ presentation: 'fullScreenModal' }} />
    </Stack>
  );
}
