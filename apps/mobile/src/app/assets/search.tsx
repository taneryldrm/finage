import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { Group } from '@/components/group';
import { Icon } from '@/components/icon';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { TopBar } from '@/components/top-bar';
import { CATALOG, TYPE_ICON, type AssetType } from '@/domain/assets';
import { fonts, type, useTheme } from '@/theme';

const TITLE: Record<string, string> = { fx: 'Döviz seç', gold: 'Altın ve gümüş', fund: 'Fon ara', stock: 'Hisse ara', crypto: 'Kripto ara', other: 'Diğer varlık' };
const NOTE: Record<string, string> = {
  fund: "Fon fiyatları TEFAS'tan günde bir kez güncellenir.",
  stock: 'Hisse fiyatları gün sonu kapanış fiyatıdır.',
  fx: 'Kurlar günde bir kez güncellenir.',
  gold: 'Altın fiyatları günde bir kez güncellenir.',
  crypto: 'Kripto fiyatları günde bir kez güncellenir.',
  other: 'Fiyatı olmayan varlıklar için değeri sen girersin.',
};
const UNIT_LABEL: Record<string, string> = { fund: 'adet', stock: 'lot', other: 'adet' };

/** AST-03 — Fon ara (shared search for every asset type). */
export default function AssetSearch() {
  const { colors } = useTheme();
  const { type: kind = 'fund' } = useLocalSearchParams<{ type?: string }>();
  const [q, setQ] = useState('');
  const types: AssetType[] = kind === 'gold' ? ['gold', 'silver'] : [kind as AssetType];
  const results = useMemo(() => {
    const needle = q.trim().toLocaleUpperCase('tr-TR');
    return CATALOG.filter((c) => types.includes(c.type)).filter(
      (c) => !needle || c.name.toLocaleUpperCase('tr-TR').includes(needle) || (c.detail ?? '').toLocaleUpperCase('tr-TR').includes(needle),
    );
  }, [q, kind]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (code: string, name: string) => router.push({ pathname: '/assets/trade', params: { code, name, type: kind } });

  return (
    <Page>
      <TopBar title={TITLE[kind]} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingHorizontal: 14,
          paddingVertical: 12,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.borderSubtle,
          backgroundColor: colors.surface,
        }}>
        <Icon name="ara" size={20} />
        <TextInput
          value={q}
          onChangeText={setQ}
          autoFocus={kind === 'fund' || kind === 'stock' || kind === 'other'}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder={kind === 'other' ? 'Varlık adı (ör. Arsa)' : 'Kod veya ad'}
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.brand}
          returnKeyType="done"
          onSubmitEditing={() => kind === 'other' && q.trim() && pick(`OTHER:${q.trim()}`, q.trim())}
          style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.textPrimary, padding: 0 }}
        />
      </View>
      {kind === 'other' ? null : (
        <Group title="Sonuçlar" count={`${results.length} ${UNIT_LABEL[kind] === 'lot' ? 'hisse' : kind === 'fund' ? 'fon' : 'sonuç'}`}>
          {results.map((c) => (
            <ListRow key={c.code} icon={TYPE_ICON[c.type]} title={c.name} meta={c.detail ?? c.unitLabel} onPress={() => pick(c.code, c.name)} />
          ))}
        </Group>
      )}
      {kind !== 'other' && q.trim() && !results.length ? (
        // Not in the catalog: let the user add it anyway (price entered by hand / from the trade).
        <View style={{ gap: 8 }}>
          <Text style={[type.note, { color: colors.textSecondary }]}>&quot;{q.trim()}&quot; listede yok.</Text>
          <ListRow
            icon={TYPE_ICON[types[0]]}
            title={`${q.trim().toLocaleUpperCase('tr-TR')} olarak ekle`}
            meta="Fiyatı alım sırasında sen girersin"
            onPress={() => {
              const code = q.trim().toLocaleUpperCase('tr-TR');
              const prefix = kind === 'stock' ? 'BIST:' : kind === 'fund' ? 'TEFAS:' : kind === 'crypto' ? 'CUSTOM:' : 'OTHER:';
              router.push({ pathname: '/assets/trade', params: { code: `${prefix}${code}`, name: code, type: kind === 'crypto' || kind === 'fx' || kind === 'gold' ? 'other' : kind } });
            }}
          />
        </View>
      ) : null}
      <Text style={[type.meta, { color: colors.textSecondary }]}>{NOTE[kind]}</Text>
    </Page>
  );
}
