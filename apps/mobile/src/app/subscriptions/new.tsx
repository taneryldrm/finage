import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Group } from '@/components/group';
import { Icon } from '@/components/icon';
import { ListRow } from '@/components/list-row';
import { Sheet } from '@/components/sheet';
import { SERVICES } from '@/domain/subscriptions';
import { useSubscriptions } from '@/features/subscriptions/queries';
import { fonts, type, useTheme } from '@/theme';

/** SUB-03 — Abonelik ekle (popüler servisler + elle ekle). */
export default function NewSubscription() {
  const { colors } = useTheme();
  const tracked = new Set(useSubscriptions().filter((s) => s.status === 'active').map((s) => s.serviceKey));
  const [q, setQ] = useState('');
  const list = SERVICES.filter((s) => !q || s.name.toLocaleLowerCase('tr-TR').includes(q.toLocaleLowerCase('tr-TR')));
  const open = (key?: string) => {
    router.back();
    router.push({ pathname: '/subscriptions/form', params: key ? { service: key } : {} });
  };
  return (
    <Sheet title="Abonelik ekle" top={120}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.canvas }}>
        <Icon name="ara" size={20} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Servis ara"
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.brand}
          style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.textPrimary, padding: 0 }}
        />
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 14 }}>
        <Group title={q ? 'Sonuçlar' : 'Popüler'}>
          {list.map((s) => (
            <ListRow
              key={s.key}
              icon="abonelik"
              title={s.name}
              meta={s.desc}
              value={tracked.has(s.key) ? 'Ekli' : 'Ekle'}
              valueColor={tracked.has(s.key) ? colors.textPrimary : colors.brandStrong}
              onPress={tracked.has(s.key) ? undefined : () => open(s.key)}
            />
          ))}
        </Group>
        <Pressable onPress={() => open()} hitSlop={8}>
          <Text style={[type.action, { color: colors.textPrimary }]}>Listede yok mu? Elle ekle</Text>
        </Pressable>
      </ScrollView>
    </Sheet>
  );
}
