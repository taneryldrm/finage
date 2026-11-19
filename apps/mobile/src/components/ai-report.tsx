import { useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';

import { useToast } from '@/components/toast';
import { api } from '@/lib/api';
import { type, useTheme } from '@/theme';

type Reason = 'wrong' | 'offensive';

/**
 * "Bildir" link under AI output (docs/03 GR-09; Google Play AI-generated content policy: flag without leaving the app).
 * Sends only the flagged text and where it was shown.
 */
export function AiReport({ source, text, align = 'flex-start' }: { source: string; text: string; align?: 'flex-start' | 'center' }) {
  const { colors } = useTheme();
  const toast = useToast((s) => s.show);
  const [sent, setSent] = useState(false);

  const send = async (reason: Reason) => {
    try {
      await api('/ai/report', { source, text: text.slice(0, 2000), reason });
      setSent(true);
      toast('Bildirimin alındı, teşekkürler');
    } catch {
      toast('Bildirim gönderilemedi. İnternet bağlantını kontrol edip tekrar dene.');
    }
  };

  const open = () =>
    Alert.alert('Bu yanıtı bildir', 'Yanıtın metni incelenmek üzere Finage ekibine gönderilir.', [
      { text: 'Hatalı bilgi', onPress: () => send('wrong') },
      { text: 'Uygunsuz içerik', onPress: () => send('offensive') },
      { text: 'Vazgeç', style: 'cancel' },
    ]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="AI yanıtını bildir"
      hitSlop={8}
      disabled={sent}
      onPress={open}
      style={{ alignSelf: align }}>
      <Text style={[type.meta, { color: colors.textSecondary }]}>{sent ? 'Bildirildi' : 'Bildir'}</Text>
    </Pressable>
  );
}
