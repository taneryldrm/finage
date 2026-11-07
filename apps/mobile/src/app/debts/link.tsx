import * as Clipboard from 'expo-clipboard';
import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Share, Text, View } from 'react-native';

import { HeroAmount } from '@/components/amount';
import { Icon } from '@/components/icon';
import { PrimaryButton } from '@/components/primary-button';
import { Sheet } from '@/components/sheet';
import { useToast } from '@/components/toast';
import { useDb } from '@/db/provider';
import { debts, profile } from '@/db/schema';
import { fullLocal } from '@/features/debts/labels';
import { useDebts } from '@/features/debts/queries';
import { api } from '@/lib/api';
import { WEB_BASE_URL } from '@/lib/config';
import { fonts, type, useTheme } from '@/theme';

/** DEBT-05 — Hatırlatma linki. Only name, amount and due date leave the phone (docs/10). */
export default function DebtLink() {
  const { colors } = useTheme();
  const d = useDb();
  const { id } = useLocalSearchParams<{ id: string }>();
  const x = useDebts().find((y) => y.id === id);
  const { data: me } = useLiveQuery(d.select().from(profile).where(eq(profile.id, 'me')));
  const sender = me[0]?.displayName ?? 'Bir arkadaşın';
  const [url, setUrl] = useState<string | null>(x?.shareLinkId ? `${WEB_BASE_URL.replace('https://', '')}/d/${x.shareLinkId}` : null);

  useEffect(() => {
    if (!x || x.shareLinkId) return;
    api<{ id: string; expiresAt: string }>('/debt-links', {
      sender,
      amountMinor: x.remainingMinor,
      dueDate: x.dueDate,
    })
      .then(async (r) => {
        await d.update(debts).set({ shareLinkId: r.id, shareLinkExpiresAt: r.expiresAt }).where(eq(debts.id, x.id));
        setUrl(`${WEB_BASE_URL.replace('https://', '')}/d/${r.id}`);
      })
      .catch(() => setUrl(null));
  }, [x?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!x) return null;
  const message = `${sender} sana bir hatırlatma gönderdi: ${(x.remainingMinor / 100).toLocaleString('tr-TR')} ₺${x.dueDate ? `, vade ${fullLocal(x.dueDate)}` : ''}.${url ? ` https://${url}` : ''}`;

  const revoke = async () => {
    if (x.shareLinkId) api('/debt-links/revoke', { id: x.shareLinkId }).catch(() => {});
    await d.update(debts).set({ shareLinkId: null, shareLinkExpiresAt: null }).where(eq(debts.id, x.id));
    router.back();
  };

  return (
    <Sheet title="Hatırlatma linki" top={200}>
      <View style={{ gap: 6, paddingVertical: 18, paddingHorizontal: 16, borderRadius: 12, backgroundColor: colors.canvas }}>
        <Text style={[type.group, { color: colors.textSecondary }]}>KARŞI TARAFIN GÖRECEĞİ</Text>
        <Text style={[type.rowTitle, { color: colors.textPrimary }]}>{sender} sana bir hatırlatma gönderdi</Text>
        <HeroAmount value={x.remainingMinor} />
        {x.dueDate ? <Text style={[type.note, { color: colors.textSecondary }]}>Vade: {fullLocal(x.dueDate)}</Text> : null}
      </View>
      <Pressable
        disabled={!url}
        onPress={async () => {
          await Clipboard.setStringAsync(`https://${url}`);
          useToast.getState().show('Link kopyalandı');
        }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 13, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface }}>
        <Icon name="link" size={20} />
        <Text style={[type.rowTitle, { flex: 1, color: url ? colors.textPrimary : colors.textSecondary }]}>{url ?? 'Link oluşturulamadı — mesaj olarak paylaşabilirsin'}</Text>
        {url ? <Icon name="kopyala" size={20} /> : null}
      </Pressable>
      <Text style={[type.note, { color: colors.textSecondary }]}>
        Link 30 gün geçerli. Sadece ad, tutar ve vade görünür; diğer verilerin telefonunda kalır.
      </Text>
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Paylaş" onPress={() => Share.share({ message })} />
      {x.shareLinkId ? (
        <Pressable onPress={revoke} hitSlop={8}>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: colors.brandStrong, textAlign: 'center' }}>Linki iptal et</Text>
        </Pressable>
      ) : null}
    </Sheet>
  );
}
