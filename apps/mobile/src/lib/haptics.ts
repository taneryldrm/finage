import * as Haptics from 'expo-haptics';
import { create } from 'zustand';

/** Mirrors Tercihler → Titreşim so non-React code (save helpers) can respect it. */
export const useHapticsPref = create<{ on: boolean; set: (on: boolean) => void }>((set) => ({ on: true, set: (on) => set({ on }) }));

/** Light feedback for saves and confirmations ("Kayıt ve onaylarda hafif titreşim"). */
export function hapticSuccess() {
  if (useHapticsPref.getState().on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export function hapticTap() {
  if (useHapticsPref.getState().on) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}
