import { Stack } from 'expo-router';

const sheet = { presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } } as const;

export default function SubscriptionsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="new" options={sheet} />
      <Stack.Screen name="form" options={sheet} />
      <Stack.Screen name="detect" options={sheet} />
    </Stack>
  );
}
