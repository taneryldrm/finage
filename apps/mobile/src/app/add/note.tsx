import { router } from 'expo-router';
import { useState } from 'react';

import { PrimaryButton } from '@/components/primary-button';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { useDraft } from '@/features/transactions/draft';

export default function Note() {
  const [note, setNote] = useState(useDraft.getState().note);
  const done = () => {
    useDraft.getState().set({ note: note.trim() });
    router.back();
  };
  return (
    <Sheet title="Not">
      <TextField label="Not" value={note} onChangeText={setNote} autoFocus maxLength={200} returnKeyType="done" onSubmitEditing={done} />
      <PrimaryButton label="Tamam" onPress={done} />
    </Sheet>
  );
}
