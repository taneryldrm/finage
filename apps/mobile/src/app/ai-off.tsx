import { eq } from 'drizzle-orm';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { FMark } from '@/components/logo';
import { PrimaryButton } from '@/components/primary-button';
import { Sheet } from '@/components/sheet';
import { useDb } from '@/db/provider';
import { profile } from '@/db/schema';
import { type, useTheme } from '@/theme';

/** SYS-06 — AI kapalı. */
export default function AiOff() {
  const { colors } = useTheme();
  const d = useDb();
  const enable = async () => {
    await d.update(profile).set({ aiConsent: true, aiConsentAt: new Date().toISOString() }).where(eq(profile.id, 'me'));
    router.back();
  };
  return (
    <Sheet title="" onClose={() => router.back()}>
      <View style={{ alignItems: 'center', gap: 14, paddingTop: 10 }}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center' }}>
          <FMark height={22} color={colors.textSecondary} />
        </View>
        <Text style={[type.screenTitle, { color: colors.textPrimary }]}>Bu özellik AI kullanır</Text>
        <Text style={[type.rowTitle, { color: colors.textSecondary, textAlign: 'center' }]}>
          AI&apos;ı açarsan yalnızca o işlem için gereken anonim özet gönderilir. Adın, kart numaran ve notların gönderilmez.
        </Text>
      </View>
      <PrimaryButton label="AI'ı aç" onPress={enable} />
      <Pressable onPress={() => router.back()} style={{ height: 52, borderRadius: 14, borderWidth: 1, borderColor: colors.borderSubtle, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={[type.rowAmount, { color: colors.textPrimary, fontSize: 15 }]}>Vazgeç</Text>
      </Pressable>
      <Pressable onPress={() => router.replace('/settings/ai')} hitSlop={8}>
        <Text style={[type.action, { color: colors.textSecondary, textAlign: 'center' }]}>Ne gönderilir?</Text>
      </Pressable>
    </Sheet>
  );
}
