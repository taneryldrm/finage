import { Stack } from 'expo-router';

const sheet = { presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } } as const;

export default function DebtsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="new" options={sheet} />
      <Stack.Screen name="link" options={sheet} />
      <Stack.Screen name="payment" options={sheet} />
    </Stack>
  );
}
