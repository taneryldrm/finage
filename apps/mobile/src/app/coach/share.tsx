import { gte, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { type ComponentRef, useRef, useState } from 'react';
import { Share, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { Logo } from '@/components/logo';
import { PrimaryButton } from '@/components/primary-button';
import { Sheet } from '@/components/sheet';
import { SwitchRow } from '@/components/switch';
import { useDb } from '@/db/provider';
import { savingsEvents } from '@/db/schema';
import { toLocalDate } from '@/domain/period';
import { fonts, type, useTheme } from '@/theme';

/** COACH-05 — Paylaşım kartı (9:16 image). */
export default function ShareCard() {
  const { colors } = useTheme();
  const d = useDb();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [hide, setHide] = useState(false);
  const now = new Date();
  const { data } = useLiveQuery(
    d.select({ t: sql<number>`coalesce(sum(${savingsEvents.amountMinor}),0)` }).from(savingsEvents).where(gte(savingsEvents.localDate, toLocalDate(new Date(now.getFullYear(), now.getMonth(), 1)))),
  );
  const total = Math.round((data[0]?.t ?? 0) / 100).toLocaleString('tr-TR');
  const share = async () => {
    const uri = await captureRef(ref as never, { format: 'png', quality: 1 });
    await Share.share({ url: uri, message: 'Finage ile biriktiriyorum.' });
  };
  return (
    <Sheet title="Paylaş" top={60}>
      <View style={{ alignItems: 'center' }}>
        <View
          ref={ref}
          collapsable={false}
          style={{ width: 240, height: 426, borderRadius: 20, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.canvas, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 20 }}>
          <Text style={[type.heroSub, { color: colors.textSecondary }]}>Bu ay Finage ile</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            <Text style={[type.heroAmount, { color: colors.textPrimary }]}>{hide ? '•••' : total}</Text>
            <Text style={[type.heroCents, { color: colors.textSecondary }]}> ₺</Text>
          </View>
          <Text style={[type.heroSub, { color: colors.textSecondary }]}>biriktirdim</Text>
          <View style={{ height: 80 }} />
          <Logo size={20} />
          <Text style={[type.meta, { color: colors.textSecondary, fontFamily: fonts.medium, textAlign: 'center', alignSelf: 'stretch' }]}>Harcamalarını yaz, Finage biriktirsin.</Text>
        </View>
      </View>
      <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, overflow: 'hidden' }}>
        <SwitchRow title="Tutarı gizle" value={hide} onChange={setHide} />
      </View>
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Paylaş" onPress={share} />
    </Sheet>
  );
}
