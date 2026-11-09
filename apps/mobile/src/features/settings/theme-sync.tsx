import { useEffect } from 'react';
import { Appearance } from 'react-native';

import { useHapticsPref } from '@/lib/haptics';
import { useSetting } from './use-setting';

/** Applies Tercihler → Tema app-wide (also native UI such as the keyboard; "Sistem" follows the phone) and Titreşim. */
export function ThemeSync() {
  const [theme] = useSetting('theme');
  const [haptics] = useSetting('haptics');
  useEffect(() => {
    Appearance.setColorScheme(theme === 'system' ? 'unspecified' : theme);
  }, [theme]);
  useEffect(() => {
    useHapticsPref.getState().set(haptics);
  }, [haptics]);
  return null;
}
