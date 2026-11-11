import { router } from 'expo-router';

import { useDb } from '@/db/provider';
import { completeOnboarding } from '@/features/onboarding/complete';
import { Paywall } from '@/features/premium/paywall';
import { LAUNCH_OFFER } from '@/features/premium/store';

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
      subtitle={LAUNCH_OFFER ? 'Lansmana özel fiyatla, 7 gün ücretsiz dene.' : '7 gün ücretsiz dene, istediğin zaman iptal et.'}
      onClose={() => finish(false)}
      onUnlocked={() => finish(true)}
    />
  );
}
