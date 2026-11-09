import { router } from 'expo-router';
import { useState } from 'react';

import { PrimaryButton } from '@/components/primary-button';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { usePrompt } from '@/features/prompt/store';

/** Generic one-field text sheet used instead of Alert.prompt (which does not exist on Android). */
export default function TextPrompt() {
  const req = usePrompt((s) => s.request);
  const [value, setValue] = useState(req?.initial ?? '');
  if (!req) return null;
  const done = async () => {
    const v = value.trim();
    if (!v) return;
    await req.onSubmit(v);
    usePrompt.getState().set(null);
    router.back();
  };
  return (
    <Sheet title={req.title}>
      <TextField label={req.label ?? req.title} value={value} onChangeText={setValue} placeholder={req.placeholder} keyboardType={req.numeric ? 'decimal-pad' : 'default'} suffix={req.suffix} autoFocus maxLength={60} returnKeyType="done" onSubmitEditing={done} />
      <PrimaryButton label={req.confirm ?? 'Kaydet'} onPress={done} disabled={!value.trim()} />
    </Sheet>
  );
}
