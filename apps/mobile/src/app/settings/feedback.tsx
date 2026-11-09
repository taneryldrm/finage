import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Text, TextInput, View } from 'react-native';

import { Card } from '@/components/group';
import { Divider } from '@/components/divider';
import { Page } from '@/components/page';
import { Segmented } from '@/components/segmented';
import { SwitchRow } from '@/components/switch';
import { TextAction } from '@/components/text-action';
import { TextField } from '@/components/text-field';
import { TopBar } from '@/components/top-bar';
import { SUPPORT_EMAIL } from '@/lib/config';
import { fonts, type, useTheme } from '@/theme';

/** SET-11 — Geri bildirim (sent by e-mail; no financial data attached). */
export default function Feedback() {
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ kind?: 'idea' | 'bug' | 'other'; text?: string }>();
  const [kind, setKind] = useState<'idea' | 'bug' | 'other'>(params.kind ?? 'idea');
  const [text, setText] = useState(params.text ? `${params.text}\n\n` : '');
  const [tech, setTech] = useState(true);
  const [email, setEmail] = useState('');
  const send = () => {
    const subject = { idea: 'Öneri', bug: 'Hata', other: 'Geri bildirim' }[kind];
    const info = tech ? `\n\n---\nSürüm ${Constants.expoConfig?.version} · ${Device.modelName} · ${Device.osName} ${Device.osVersion}` : '';
    const reply = email ? `\nDönüş: ${email}` : '';
    Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Finage · ${subject}`)}&body=${encodeURIComponent(text + reply + info)}`);
    router.back();
  };
  return (
    <Page>
      <TopBar title="Geri bildirim" right={<TextAction label="Gönder" onPress={send} />} />
      <Segmented
        options={[
          { value: 'idea', label: 'Öneri' },
          { value: 'bug', label: 'Hata' },
          { value: 'other', label: 'Diğer' },
        ]}
        value={kind}
        onChange={setKind}
      />
      <View style={{ height: 160, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.surface }}>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          placeholder="Ne düşünüyorsun?"
          placeholderTextColor={colors.textSecondary}
          style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.textPrimary, padding: 0, textAlignVertical: 'top' }}
        />
      </View>
      <Card>
        <SwitchRow title="Teknik bilgi ekle" subtitle="Sürüm, cihaz modeli · finansal veri yok" value={tech} onChange={setTech} />
      </Card>
      <TextField label="E-posta (isteğe bağlı)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="ad@ornek.com" />
      <Text style={[type.meta, { color: colors.textSecondary }]}>Sana dönüş yapabilmemiz için. Başka bir amaçla kullanılmaz.</Text>
      <Divider />
    </Page>
  );
}
