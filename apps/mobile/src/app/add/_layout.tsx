import { Stack } from 'expo-router';

export default function AddLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }}>
      {/* First screen of a nested stack can't be a modal; the add group itself is presented over the current screen. */}
      <Stack.Screen name="index" options={{ presentation: 'card' }} />
      <Stack.Screen name="receipt" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
