import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

/** Platform-correct name of the unlock method: Face ID / Touch ID are Apple names, Android says Yüz tanıma / Parmak izi. */
export async function biometricLabel(): Promise<string> {
  try {
    const t = await LocalAuthentication.supportedAuthenticationTypesAsync();
    const ios = Platform.OS === 'ios';
    if (t.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) return ios ? 'Face ID' : 'Yüz tanıma';
    if (t.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) return ios ? 'Touch ID' : 'Parmak izi';
  } catch {}
  return 'Cihaz şifresi';
}
