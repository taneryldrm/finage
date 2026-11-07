import { requireNativeModule } from 'expo';

type Native = { recognize(uri: string): Promise<string> };
const Native = requireNativeModule<Native>('FinageOcr');

/** On-device text recognition — Apple Vision on iOS, ML Kit on Android. Returns lines top-to-bottom. */
export function recognizeText(uri: string): Promise<string> {
  return Native.recognize(uri);
}
