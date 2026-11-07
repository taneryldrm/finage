import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView } from 'react-native';

import { OptionRow } from '@/components/option-row';
import { Sheet } from '@/components/sheet';
import { MONTHS } from '@/domain/period';
import { useDraft } from '@/features/transactions/draft';
import { sameDay } from '@/features/transactions/labels';

const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

/** Date picker: last 45 days. */
export default function PickDate() {
  const { future } = useLocalSearchParams<{ future?: string }>();
  const isFuture = future === '1';
  const date = useDraft((s) => (isFuture ? (s.dueDate ?? new Date(0)) : s.date));
  const now = new Date();
  const days = Array.from({ length: isFuture ? 120 : 45 }, (_, i) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + (isFuture ? i + 1 : -i), date.getHours(), date.getMinutes()),
  );
  return (
    <Sheet title={isFuture ? 'Vade' : 'Tarih'} top={150}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 8 }} showsVerticalScrollIndicator={false}>
        {days.map((d, i) => (
          <OptionRow
            key={d.toISOString()}
            title={isFuture ? (i === 0 ? 'Yarın' : `${d.getDate()} ${MONTHS[d.getMonth()]}`) : i === 0 ? 'Bugün' : i === 1 ? 'Dün' : `${d.getDate()} ${MONTHS[d.getMonth()]}`}
            subtitle={WEEKDAYS[d.getDay()]}
            selected={sameDay(d, date)}
            onPress={() => {
              useDraft.getState().set(isFuture ? { dueDate: d } : { date: d });
              router.back();
            }}
          />
        ))}
      </ScrollView>
    </Sheet>
  );
}
