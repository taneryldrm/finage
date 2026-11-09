import { router } from 'expo-router';
import { create } from 'zustand';

/** Cross-platform replacement for Alert.prompt (iOS-only): opens the /text-prompt sheet. */
type PromptRequest = { title: string; label?: string; initial?: string; placeholder?: string; confirm?: string; numeric?: boolean; suffix?: string; onSubmit: (value: string) => void | Promise<void> };
type PromptState = { request: PromptRequest | null; set: (r: PromptRequest | null) => void };

export const usePrompt = create<PromptState>((set) => ({ request: null, set: (request) => set({ request }) }));

export function askText(request: PromptRequest) {
  usePrompt.getState().set(request);
  router.push('/text-prompt');
}
