import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { useEffect, useRef, useState } from 'react';

import { useToast } from '@/components/toast';
import { hapticTap } from '@/lib/haptics';

/** How long the user may pause before the message is considered finished. */
const SILENCE_MS = 3500;

/**
 * Turkish speech-to-text for Finage'a Sor. Uses the platform recognizer (Google on Android, Apple Speech on iOS);
 * the audio never reaches Finage's servers — only the transcript is sent, like typed text.
 *
 * Runs in continuous mode so short pauses do not cut the sentence: final segments are collected and the whole
 * text is sent after SILENCE_MS without new speech, or when the user taps stop.
 */
export function useVoice(onFinal: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState('');
  const final = useRef(onFinal);
  final.current = onFinal;
  const segments = useRef<string[]>([]);
  const interim = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = (m: string) => useToast.getState().show(m);

  const text = () => [...segments.current, interim.current].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const armTimer = () => {
    clearTimer();
    timer.current = setTimeout(() => ExpoSpeechRecognitionModule.stop(), SILENCE_MS);
  };
  const reset = () => {
    clearTimer();
    segments.current = [];
    interim.current = '';
    setPartial('');
  };

  useEffect(() => () => clearTimer(), []);

  useSpeechRecognitionEvent('start', () => {
    setListening(true);
    armTimer();
  });
  useSpeechRecognitionEvent('result', (e) => {
    const t = e.results[0]?.transcript?.trim() ?? '';
    if (e.isFinal) {
      if (t) segments.current.push(t);
      interim.current = '';
    } else interim.current = t;
    setPartial(text());
    armTimer();
  });
  useSpeechRecognitionEvent('end', () => {
    setListening(false);
    const out = text();
    reset();
    if (out) final.current(out);
  });
  useSpeechRecognitionEvent('error', (e) => {
    // 'no-speech' after the user already said something just means they stopped talking: keep the text ('end' sends it).
    if (e.error === 'aborted' || ((e.error === 'no-speech' || e.error === 'speech-timeout') && text())) return;
    clearTimer();
    setListening(false);
    segments.current = [];
    interim.current = '';
    setPartial('');
    if (e.error === 'not-allowed') toast('Mikrofon izni kapalı. Telefon ayarlarından Finage için açabilirsin.');
    else if (e.error === 'no-speech' || e.error === 'speech-timeout') toast('Bir şey duyamadım, tekrar dener misin?');
    else if (e.error === 'language-not-supported') toast('Bu cihazda Türkçe ses tanıma yok.');
    else if (e.error === 'network') toast('Ses tanıma için internet gerekli.');
    else toast('Ses tanıma şu an çalışmıyor.');
  });

  const start = async () => {
    try {
      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!perm.granted) return toast('Sesle kullanmak için mikrofon izni gerekli.');
      hapticTap();
      reset();
      ExpoSpeechRecognitionModule.start({
        lang: 'tr-TR',
        interimResults: true,
        continuous: true,
        addsPunctuation: true,
        // Older Android recognizers ignore `continuous`; give them a long silence window instead.
        androidIntentOptions: {
          EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: SILENCE_MS,
          EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS: SILENCE_MS,
          EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS: 4000,
        },
      });
    } catch {
      toast('Ses tanıma şu an çalışmıyor.');
    }
  };
  /** Finish now and send what was heard. */
  const stop = () => {
    clearTimer();
    ExpoSpeechRecognitionModule.stop();
  };

  return { listening, partial, start, stop, toggle: () => (listening ? stop() : start()) };
}
