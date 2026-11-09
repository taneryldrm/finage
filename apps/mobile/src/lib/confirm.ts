import { Alert } from 'react-native';

/** Destructive confirmation (native alert). Resolves true when the user picks the red action. */
export function confirmDelete(title: string, message: string, action = 'Sil'): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Vazgeç', style: 'cancel', onPress: () => resolve(false) },
      { text: action, style: 'destructive', onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}
