import { router, useLocalSearchParams } from 'expo-router';

import { Paywall } from '@/features/premium/paywall';

/** PAY-01 — Premium. `title` carries the context (docs/11 §4: "Tam haftalık özetini gör", kota doldu…). */
export default function Premium() {
  const { title } = useLocalSearchParams<{ title?: string }>();
  return (
    <Paywall
      source="premium"
      subtitle={title ?? 'Daha az uğraş, daha çok biriktir.'}
      onClose={() => router.back()}
      onUnlocked={() => router.replace('/premium/welcome')}
    />
  );
}
