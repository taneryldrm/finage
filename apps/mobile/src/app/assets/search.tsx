import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { Group } from '@/components/group';
import { Icon } from '@/components/icon';
import { ListRow } from '@/components/list-row';
import { Page } from '@/components/page';
import { TopBar } from '@/components/top-bar';
import { CATALOG, TYPE_ICON, type AssetType, type CatalogItem } from '@/domain/assets';
import { fetchFunds } from '@/features/assets/price-sync';
import { fonts, type, useTheme } from '@/theme';

const TITLE: Record<string, string> = { fx: 'Döviz seç', gold: 'Altın ve gümüş', fund: 'Fon ara', stock: 'Hisse ara', crypto: 'Kripto ara', other: 'Diğer varlık' };
const NOTE: Record<string, string> = {
  fund: "Fon fiyatları TEFAS'tan alınır; fonlar günde bir fiyat açıklar.",
  stock: "Hisse fiyatları Borsa İstanbul'dan yaklaşık 15 dk gecikmeli gelir. Listede olmayan hisseyi koduyla ekleyebilirsin.",
  fx: 'Kurlar TCMB verisidir, günde bir kez açıklanır.',
  gold: 'Altın ve gümüş fiyatları uygulamayı açtığında güncellenir.',
  crypto: 'Kripto fiyatları uygulamayı açtığında güncellenir.',
  other: 'Fiyatı olmayan varlıklar için değeri sen girersin.',
};
const UNIT_LABEL: Record<string, string> = { fund: 'adet', stock: 'lot', other: 'adet' };

/** AST-03 — Fon ara (shared search for every asset type). */
export default function AssetSearch() {
  const { colors } = useTheme();
  const { type: kind = 'fund' } = useLocalSearchParams<{ type?: string }>();
  const [q, setQ] = useState('');
  const types: AssetType[] = kind === 'gold' ? ['gold', 'silver'] : [kind as AssetType];
  // Funds: the whole TEFAS list (≈2.300) from the price service; the built-in few show while it loads or offline.
  const [funds, setFunds] = useState<CatalogItem[]>([]);
  useEffect(() => {
    if (kind !== 'fund') return;
    fetchFunds().then((fs) =>
      setFunds(fs.map((f) => ({ code: `TEFAS:${f.code}`, name: f.code, detail: titleCase(f.name), type: 'fund', unit: 'share', unitLabel: 'adet' }))),
    );
  }, [kind]);
  const results = useMemo(() => {
    const needle = q.trim().toLocaleUpperCase('tr-TR');
    const builtIn = CATALOG.filter((c) => types.includes(c.type));
    const codes = new Set(builtIn.map((c) => c.code));
    const all = [...builtIn, ...funds.filter((f) => !codes.has(f.code))];
    const hits = all.filter(
      (c) => !needle || c.name.toLocaleUpperCase('tr-TR').includes(needle) || (c.detail ?? '').toLocaleUpperCase('tr-TR').includes(needle),
    );
    // Exact code first; long lists are capped so typing stays fast.
    return hits.sort((a, b) => Number(b.name.toLocaleUpperCase('tr-TR') === needle) - Number(a.name.toLocaleUpperCase('tr-TR') === needle)).slice(0, 60);
  }, [q, kind, funds]); // eslint-disable-line react-hooks/exhaustive-deps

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
            meta={kind === 'stock' || kind === 'fund' ? 'Kod doğruysa fiyatı otomatik güncellenir' : 'Fiyatı alım sırasında sen girersin'}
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

/** "AK PORTFÖY YENİ TEKNOLOJİLER" → "Ak Portföy Yeni Teknolojiler". */
const titleCase = (s: string) =>
  s
    .toLocaleLowerCase('tr-TR')
    .split(' ')
    .map((w) => (w ? w[0].toLocaleUpperCase('tr-TR') + w.slice(1) : w))
    .join(' ');
