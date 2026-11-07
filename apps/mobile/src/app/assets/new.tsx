import { router } from 'expo-router';
import { View } from 'react-native';

import { Divider } from '@/components/divider';
import { MenuRow } from '@/components/menu-row';
import { Sheet } from '@/components/sheet';
import { useTheme } from '@/theme';

const KINDS = [
  { type: 'fx', title: 'Döviz', value: 'USD, EUR, GBP', icon: 'doviz' },
  { type: 'gold', title: 'Altın ve gümüş', value: 'Gram, çeyrek, tam', icon: 'altin' },
  { type: 'fund', title: 'Fon (TEFAS)', value: 'AFT, TTE…', icon: 'fon' },
  { type: 'stock', title: 'Hisse (BIST)', value: 'THYAO, ASELS…', icon: 'hisse' },
  { type: 'crypto', title: 'Kripto', value: 'BTC, ETH…', icon: 'kripto' },
  { type: 'other', title: 'Diğer', value: 'Elle fiyat', icon: 'kalem' },
] as const;

/** AST-02 — Varlık türü. */
export default function NewAsset() {
  const { colors } = useTheme();
  return (
    <Sheet title="Varlık ekle">
      <View style={{ borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface, overflow: 'hidden' }}>
        {KINDS.map((k, i) => (
          <View key={k.type}>
            {i > 0 && <Divider />}
            <MenuRow
              icon={k.icon}
              title={k.title}
              value={k.value}
              onPress={() => {
                router.back();
                router.push({ pathname: '/assets/search', params: { type: k.type } });
              }}
            />
          </View>
        ))}
      </View>
    </Sheet>
  );
}
