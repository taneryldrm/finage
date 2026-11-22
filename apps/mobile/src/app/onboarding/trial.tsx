import { router } from 'expo-router';

import { useDb } from '@/db/provider';
import { completeOnboarding } from '@/features/onboarding/complete';
import { Paywall } from '@/features/premium/paywall';

/** ONB-10 — Deneme teklifi (PAY-01 onboarding variant). Closing it keeps the free plan. */
export default function Trial() {
  const database = useDb();
  const finish = async (unlocked: boolean) => {
    await completeOnboarding(database);
    router.replace('/home');
    if (unlocked) router.push('/premium/welcome');
  };
  return (
    <Paywall
      source="onboarding"
      subtitle="Tüm Premium özelliklerini dene."
      onClose={() => finish(false)}
      onUnlocked={() => finish(true)}
    />
  );
}
