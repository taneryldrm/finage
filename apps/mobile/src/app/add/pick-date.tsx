import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Chip } from '@/components/chip';
import { Sheet } from '@/components/sheet';
import { MONTHS } from '@/domain/period';
import { askText } from '@/features/prompt/store';
import { useDraft } from '@/features/transactions/draft';
import { sameDay } from '@/features/transactions/labels';
import { fonts, type, useTheme } from '@/theme';

const NO_DATE = new Date(0);
const WEEK = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Date picker. Past mode (entries): any day up to today, with Bugün/Dün shortcuts and a time row.
 * Future mode (`future=1`: debt due date, goal target date): from tomorrow up to 10 years ahead.
 */
export default function PickDate() {
  const { colors } = useTheme();
  const { future } = useLocalSearchParams<{ future?: string }>();
  const isFuture = future === '1';
  // Select the stored value as-is: a selector that builds a new Date on every call makes zustand re-render forever.
  const picked = useDraft((s) => (isFuture ? s.dueDate : s.date));
  const date = picked && picked.getTime() > 0 ? picked : null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const min = isFuture ? new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1) : new Date(today.getFullYear() - 10, 0, 1);
  const max = isFuture ? new Date(today.getFullYear() + 10, 11, 31) : today;
  const start = date ?? (isFuture ? min : today);
  const [month, setMonth] = useState({ y: start.getFullYear(), m: start.getMonth() });

  const first = new Date(month.y, month.m, 1);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const count = new Date(month.y, month.m + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.y, month.m, i + 1))];
  const canPrev = new Date(month.y, month.m, 0) >= min;
  const canNext = new Date(month.y, month.m + 1, 1) <= max;
  const shift = (k: number) => setMonth(({ y, m }) => ({ y: m + k < 0 ? y - 1 : m + k > 11 ? y + 1 : y, m: (m + k + 12) % 12 }));

  const choose = (d: Date) => {
    const base = date ?? now;
    const v = new Date(d.getFullYear(), d.getMonth(), d.getDate(), base.getHours(), base.getMinutes());
    useDraft.getState().set(isFuture ? { dueDate: v } : { date: v });
    router.back();
  };
  const editTime = () => {
    const base = date ?? now;
    askText({
      title: 'Saat',
      label: 'Saat (SS:DD)',
      numeric: true,
      initial: `${pad(base.getHours())}:${pad(base.getMinutes())}`,
      onSubmit: (v) => {
        const m = v.match(/^(\d{1,2})[:.,]?(\d{2})?$/);
        if (!m) return;
        const h = Math.min(23, Number(m[1]));
        const mi = Math.min(59, Number(m[2] ?? 0));
        const d = new Date(base.getFullYear(), base.getMonth(), base.getDate(), h, mi);
        useDraft.getState().set({ date: d > now ? now : d });
      },
    });
  };

  return (
    <Sheet title={isFuture ? 'Tarih seç' : 'Tarih'} top={150}>
      {!isFuture ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Chip label="Bugün" selected={!!date && sameDay(date, today)} onPress={() => choose(today)} />
          <Chip label="Dün" selected={!!date && sameDay(date, new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1))} onPress={() => choose(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1))} />
          <View style={{ flex: 1 }} />
          <Pressable hitSlop={8} onPress={editTime}>
            <Text style={[type.note, { color: colors.textPrimary, fontFamily: fonts.semibold }]}>Saat {pad((date ?? now).getHours())}:{pad((date ?? now).getMinutes())}</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable accessibilityLabel="Önceki ay" hitSlop={12} disabled={!canPrev} onPress={() => shift(-1)}>
          <Text style={{ fontSize: 22, color: canPrev ? colors.textPrimary : colors.track }}>‹</Text>
        </Pressable>
        <Pressable hitSlop={8} onPress={() => isFuture && setMonth(({ y, m }) => ({ y: Math.min(max.getFullYear(), y + 1), m }))}>
          <Text style={[type.rowAmount, { color: colors.textPrimary }]}>
            {MONTHS[month.m]} {month.y}
          </Text>
        </Pressable>
        <Pressable accessibilityLabel="Sonraki ay" hitSlop={12} disabled={!canNext} onPress={() => shift(1)}>
          <Text style={{ fontSize: 22, color: canNext ? colors.textPrimary : colors.track }}>›</Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {WEEK.map((w) => (
          <Text key={w} style={[type.meta, { flex: 1, textAlign: 'center', color: colors.textSecondary }]}>
            {w}
          </Text>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((d, i) => {
          if (!d) return <View key={`e${i}`} style={{ width: `${100 / 7}%`, height: 44 }} />;
          const off = d < min || d > max;
          const sel = !!date && sameDay(d, date);
          return (
            <Pressable
              key={d.toISOString()}
              accessibilityLabel={`${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`}
              disabled={off}
              onPress={() => choose(d)}
              style={{ width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: sel ? colors.textPrimary : 'transparent', borderWidth: sameDay(d, today) && !sel ? 1 : 0, borderColor: colors.borderSubtle }}>
                <Text style={{ fontFamily: fonts.medium, fontSize: 15, color: sel ? colors.textInverse : off ? colors.track : colors.textPrimary }}>{d.getDate()}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      {isFuture ? <Text style={[type.meta, { color: colors.textSecondary }]}>Yıla dokunarak bir yıl ileri gidebilirsin.</Text> : null}
    </Sheet>
  );
}
