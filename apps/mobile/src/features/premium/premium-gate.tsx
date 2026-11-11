import { router } from 'expo-router';
import type { ReactNode } from 'react';

import { PrimaryButton } from '@/components/primary-button';
import { StateScreen } from '@/components/state-screen';
import { TextButton } from '@/components/text-button';
import { useIsPremium } from './store';

type Props = { title: string; body: string; children: ReactNode };

/** Locked Premium screen (docs/11 §4 paywall #3): the paywall headline follows what the user tapped. */
export function PremiumGate({ title, body, children }: Props) {
  const premium = useIsPremium();
  if (premium) return <>{children}</>;
  return (
    <StateScreen icon="kilit" title={title} body={body}>
      <PrimaryButton label="Premium ile aç" onPress={() => router.push({ pathname: '/premium', params: { title } })} />
      <TextButton label="Şimdi değil" onPress={() => router.back()} />
    </StateScreen>
  );
}
