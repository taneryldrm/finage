import * as LocalAuthentication from 'expo-local-authentication';
import { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSetting } from '@/features/settings/use-setting';
import { type, useTheme } from '@/theme';
import { Icon } from './icon';
import { Logo } from './logo';
import { PrimaryButton } from './primary-button';

const RELOCK_AFTER_MS = 30_000;

/** LOCK-01 — Kilit. Covers the app on launch / after 30 s in background; blurs (covers) while switching apps. */
export function LockGate() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [lock] = useSetting('app_lock');
  const [locked, setLocked] = useState(true);
  const [cover, setCover] = useState(false);
  const leftAt = useRef<number | null>(null);
  const [method, setMethod] = useState('Face ID');

  const unlock = async () => {
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Finage kilidini aç', cancelLabel: 'Vazgeç' });
    if (r.success) setLocked(false);
  };

  useEffect(() => {
    LocalAuthentication.supportedAuthenticationTypesAsync().then((t) => setMethod(t.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION) ? 'Face ID' : 'parmak izi'));
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        setCover(false);
        if (leftAt.current && Date.now() - leftAt.current > RELOCK_AFTER_MS) setLocked(true);
        leftAt.current = null;
      } else {
        setCover(true);
        leftAt.current ??= Date.now();
      }
    });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (lock.on && locked) unlock();
  }, [lock.on, locked]); // eslint-disable-line react-hooks/exhaustive-deps

  if (lock.on && locked)
    return (
      <View style={{ position: 'absolute', inset: 0, backgroundColor: colors.canvas, paddingTop: insets.top + 16, paddingBottom: Math.max(insets.bottom, 34), paddingHorizontal: 20, alignItems: 'center', gap: 16 }}>
        <View style={{ height: 180 }} />
        <Logo size={32} />
        <View style={{ height: 40 }} />
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="kilit" size={28} />
        </View>
        <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Finage kilitli</Text>
        <View style={{ flex: 1 }} />
        <PrimaryButton label={`${method} ile aç`} onPress={unlock} />
        <Pressable onPress={unlock} hitSlop={8}>
          <Text style={[type.action, { color: colors.textSecondary }]}>Cihaz şifresiyle aç</Text>
        </Pressable>
      </View>
    );
  if (cover && lock.blurInBackground) return <View style={{ position: 'absolute', inset: 0, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' }}><Logo size={32} /></View>;
  return null;
}
