import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { SecondaryButton } from '@/components/secondary-button';
import { parseReceipt } from '@/domain/receipt';
import { recognizeText } from '../../../modules/finage-ocr';
import { improveWithAi } from '@/features/receipt/ai-receipt';
import { useReceipt } from '@/features/receipt/store';
import { useDb } from '@/db/provider';
import { fonts, type, useTheme } from '@/theme';

/** SYS-07 — Kamera izni. */
function PermissionScreen({ onGallery }: { onGallery: () => void }) {
  const { colors } = useTheme();
  return (
    <Screen style={{ paddingHorizontal: 24, gap: 16 }}>
      <Pressable hitSlop={12} onPress={() => router.back()}>
        <Icon name="kapat" size={24} color={colors.textPrimary} />
      </Pressable>
      <View style={{ height: 190 }} />
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="kamera" size={28} />
      </View>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 20, letterSpacing: -0.2, color: colors.textPrimary }}>Kamera izni gerekiyor</Text>
      <Text style={[type.rowTitle, { color: colors.textSecondary }]}>Fişi okumak için kameraya erişmemiz gerekiyor. Fotoğraf telefonunda işlenir ve kaydettikten sonra silinir.</Text>
      <View style={{ flex: 1 }} />
      <PrimaryButton label="Ayarlara git" onPress={() => Linking.openSettings()} />
      <View style={{ flexDirection: 'row' }}>
        <SecondaryButton label="Galeriden seç" onPress={onGallery} />
      </View>
    </Screen>
  );
}

/** ADD-07 — Fiş kamera. OCR runs on the device; the photo is deleted after saving. */
export default function ReceiptCamera() {
  const d = useDb();
  const insets = useSafeAreaInsets();
  const [perm, request] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [busy, setBusy] = useState(false);
  const cam = useRef<CameraView>(null);
  const setReceipt = useReceipt((s) => s.set);

  const process = async (uri: string) => {
    setBusy(true);
    try {
      const text = await recognizeText(uri);
      const parsed = await improveWithAi(d, text, parseReceipt(text));
      setReceipt({ photo: uri, parsed });
      router.replace('/add/receipt-preview');
    } catch {
      Alert.alert('Fiş okunamadı', 'Fişi daha aydınlık bir yerde, çerçeveye sığdırarak tekrar dene ya da manuel gir.');
    } finally {
      setBusy(false);
    }
  };
  const gallery = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!res.canceled && res.assets[0]) process(res.assets[0].uri);
  };
  const shoot = async () => {
    const p = await cam.current?.takePictureAsync({ quality: 0.8, skipProcessing: true });
    if (p?.uri) process(p.uri);
  };

  if (!perm) return <View style={{ flex: 1, backgroundColor: '#111217' }} />;
  if (!perm.granted) {
    if (perm.canAskAgain) {
      request();
      return <View style={{ flex: 1, backgroundColor: '#111217' }} />;
    }
    return <PermissionScreen onGallery={gallery} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#111217' }}>
      <CameraView ref={cam} style={{ position: 'absolute', inset: 0 }} facing="back" enableTorch={torch} />
      <View style={{ paddingTop: insets.top, height: insets.top + 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 }}>
        <Pressable hitSlop={12} onPress={() => router.back()}>
          <Icon name="kapat" size={24} color="#FFFFFF" />
        </Pressable>
        <Text style={[type.screenTitle, { color: '#FFFFFF' }]}>Fiş tara</Text>
        <Pressable hitSlop={12} onPress={() => setTorch(!torch)}>
          <Icon name="flas" size={24} color={torch ? '#EF233C' : '#FFFFFF'} />
        </Pressable>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <View style={{ width: 290, height: 460, borderRadius: 18, borderWidth: 2, borderColor: '#FFFFFF' }} />
        <Text style={[type.heroSub, { color: '#FFFFFF' }]}>Fişi çerçeveye hizala</Text>
      </View>
      <View style={{ height: 80, marginBottom: Math.max(insets.bottom, 24), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 40 }}>
        <Pressable onPress={gallery} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="galeri" size={22} color="#FFFFFF" />
        </Pressable>
        <Pressable onPress={shoot} disabled={busy} style={{ width: 74, height: 74, borderRadius: 37, borderWidth: 4, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
          {busy ? <ActivityIndicator color="#FFFFFF" /> : <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: '#FFFFFF' }} />}
        </Pressable>
        <View style={{ width: 48 }} />
      </View>
    </View>
  );
}
