import { and, asc, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { Chip } from '@/components/chip';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { Sheet } from '@/components/sheet';
import { useDb } from '@/db/provider';
import { categories, wallets } from '@/db/schema';
import { parseAmount } from '@/domain/money';
import { MONTHS_SHORT } from '@/domain/period';
import { useFilter } from '@/features/home/filter';
import { fonts, type, useTheme } from '@/theme';

function Section({ title, count, children }: { title: string; count?: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 }}>
        <Text style={[type.group, { color: colors.textSecondary }]}>{title.toLocaleUpperCase('tr-TR')}</Text>
        {count ? <Text style={[type.meta, { color: colors.textSecondary }]}>{count}</Text> : null}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
    </View>
  );
}

/** TRX-02 — Dönem ve filtre. */
export default function Filter() {
  const { colors } = useTheme();
  const d = useDb();
  const f = useFilter();
  const now = new Date();
  const [month, setMonth] = useState(f.month ?? { y: now.getFullYear(), m: now.getMonth() });
  const [cats, setCats] = useState<string[]>(f.categories);
  const [wals, setWals] = useState<string[]>(f.wallets);
  const [min, setMin] = useState(f.min ? String(f.min / 100) : '');
  const [max, setMax] = useState(f.max ? String(f.max / 100) : '');
  const { data: cs } = useLiveQuery(d.select().from(categories).where(and(eq(categories.isHidden, false), eq(categories.kind, 'expense'))).orderBy(asc(categories.sortOrder)));
  const { data: ws } = useLiveQuery(d.select().from(wallets).where(isNull(wallets.archivedAt)).orderBy(asc(wallets.sortOrder)));
  // Last 12 months up to this one (no future months; earlier years are labelled "Ara 25").
  const months = Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 11 + i, 1));
  const toggle = (list: string[], v: string, set: (l: string[]) => void) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const isNow = month.y === now.getFullYear() && month.m === now.getMonth();
  const input = (value: string, onChange: (v: string) => void, placeholder: string) => (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.textSecondary}
      keyboardType="decimal-pad"
      style={{ flex: 1, paddingVertical: 13, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.canvas, fontFamily: fonts.regular, fontSize: 14, color: colors.textPrimary }}
    />
  );

  return (
    <Sheet title="Dönem ve filtre" top={130} gap={18}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 18 }} keyboardShouldPersistTaps="handled">
        <Section title="Dönem" count={`${MONTHS_SHORT[month.m]} ${month.y}`}>
          {months.map((m) => (
            <Chip key={m.toISOString()} label={m.getFullYear() === now.getFullYear() ? MONTHS_SHORT[m.getMonth()] : `${MONTHS_SHORT[m.getMonth()]} ${String(m.getFullYear()).slice(2)}`} selected={m.getMonth() === month.m && m.getFullYear() === month.y} onPress={() => setMonth({ y: m.getFullYear(), m: m.getMonth() })} />
          ))}
        </Section>
        <Section title="Kategori" count={cats.length ? `${cats.length} seçili` : undefined}>
          {cs.map((c) => (
            <Chip key={c.id} label={c.name} selected={cats.includes(c.name)} onPress={() => toggle(cats, c.name, setCats)} />
          ))}
        </Section>
        <Section title="Cüzdan">
          {ws.map((w) => (
            <Chip key={w.id} label={w.name} selected={wals.includes(w.id)} onPress={() => toggle(wals, w.id, setWals)} />
          ))}
        </Section>
        <View style={{ gap: 10 }}>
          <Text style={[type.group, { color: colors.textSecondary, paddingHorizontal: 4 }]}>TUTAR</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {input(min, setMin, 'En az ₺')}
            {input(max, setMax, 'En çok ₺')}
          </View>
        </View>
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <SecondaryButton
          label="Temizle"
          onPress={() => {
            f.clear();
            router.back();
          }}
        />
        <View style={{ flex: 1 }}>
          <PrimaryButton
            label="Uygula"
            onPress={() => {
              f.set({ month: isNow ? null : month, categories: cats, wallets: wals, min: parseAmount(min), max: parseAmount(max) });
              router.back();
            }}
          />
        </View>
      </View>
    </Sheet>
  );
}
