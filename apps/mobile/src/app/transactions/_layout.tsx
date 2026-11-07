import { Stack } from 'expo-router';

const sheet = { presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } } as const;

export default function TransactionsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="filter" options={sheet} />
      <Stack.Screen name="delete" options={sheet} />
    </Stack>
  );
}
