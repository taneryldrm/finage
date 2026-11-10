import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/theme';
import { Icon, type IconName } from './icon';
import { FMark } from './logo';

type Active = 'none' | 'home' | 'menu' | 'coach' | 'settings';

/** Figma: Kapsül Bar (6:135) — floating at the bottom, centered. */
export function CapsuleBar({ active = 'none', onAdd }: { active?: Active; onAdd?: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const item = (key: Exclude<Active, 'none'>, label: string, href: '/home' | '/menu' | '/coach' | '/settings', icon: IconName | 'finage') => {
    const on = active === key;
    const color = on ? colors.textPrimary : colors.textSecondary;
    return (
      <Pressable
        key={key}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: on }}
        onPress={() => (on ? undefined : router.navigate(href))}
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: on ? colors.track : 'transparent',
        }}>
        {icon === 'finage' ? <FMark height={20.24} color={color} /> : <Icon name={icon} size={22} color={color} />}
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom, 34) - 10, alignItems: 'center' }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          padding: 7,
          borderRadius: 9999,
          borderWidth: 1,
          borderColor: colors.borderSubtle,
          backgroundColor: colors.surface,
          boxShadow: '0px 4px 16px rgba(17,18,23,0.12)',
        }}>
        {item('home', 'Ana sayfa', '/home', 'ev')}
        {item('menu', 'Menü', '/menu', 'dots-three')}
        {item('coach', 'Koç', '/coach', 'finage')}
        {item('settings', 'Ayarlar', '/settings', 'gear-six')}
        <View style={{ width: 9, height: 24, paddingHorizontal: 4 }}>
          <View style={{ width: 1, height: 24, backgroundColor: colors.borderSubtle }} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yeni işlem ekle"
          onPress={onAdd ?? (() => router.push('/add'))}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.brand,
            opacity: pressed ? 0.85 : 1,
            boxShadow: '0px 1px 1px rgba(0,0,0,0.05)',
          })}>
          <Svg width={12.8333} height={12.8333} viewBox="0 0 12.8333 12.8333">
            <Path d="M5.5 7.33333H0V5.5H5.5V0H7.33333V5.5H12.8333V7.33333H7.33333V12.8333H5.5V7.33333V7.33333" fill="#FFFFFF" />
          </Svg>
        </Pressable>
      </View>
    </View>
  );
}
