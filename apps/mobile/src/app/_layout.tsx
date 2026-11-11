import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { LockGate } from '@/components/lock-gate';
import { ToastHost } from '@/components/toast';
import { FullWindowOverlay } from 'react-native-screens';
import { Platform } from 'react-native';
import { StateScreen } from '@/components/state-screen';
import { PrimaryButton } from '@/components/primary-button';
import { DatabaseProvider } from '@/db/provider';
import { PriceSync } from '@/features/assets/price-sync-host';
import { NotificationScheduler } from '@/features/notifications/scheduler';
import { PurchasesHost } from '@/features/premium/purchases-host';
import { BackupScheduler } from '@/features/settings/backup-scheduler';
import { CrashSync } from '@/features/settings/crash-sync';
import { ThemeSync } from '@/features/settings/theme-sync';
import { WidgetSync } from '@/widget/widget-sync';
import { initSentry, reportError } from '@/lib/sentry';
import { QaDriver } from '@/dev/qa-driver';
import { QA_NONCE, QA_ROUTE } from '@/dev/route';

const QA_KEY = `${QA_ROUTE}#${QA_NONCE}`;
import { ThemeProvider, useTheme } from '@/theme';

initSentry();
SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { colors, scheme } = useTheme();
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }}>
        <Stack.Screen name="ai-off" options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="text-prompt" options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
      </Stack>
      <PurchasesHost />
      <NotificationScheduler />
      <PriceSync />
      <BackupScheduler />
      <ThemeSync />
      <CrashSync />
      <WidgetSync />
      {/* One global toast above every screen and modal (iOS modals need a full-window overlay). */}
      {Platform.OS === 'ios' ? (
        <FullWindowOverlay>
          <ToastHost />
        </FullWindowOverlay>
      ) : (
        <ToastHost />
      )}
      <LockGate />
      {__DEV__ ? <QaDriver key={QA_KEY} /> : null}
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Poppins_600SemiBold });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <DatabaseProvider>
          <RootStack />
        </DatabaseProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

/** SYS-03 — Genel hata (route-level error boundary). */
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  useEffect(() => reportError(error), [error]);
  return (
    <StateScreen icon="uyari" title="Bir şeyler ters gitti" body="Verilerin güvende; sadece bu ekran yüklenemedi.">
      <PrimaryButton label="Tekrar dene" onPress={retry} />
    </StateScreen>
  );
}
