import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { Dimensions } from 'react-native';

import { QA_NONCE, QA_ROUTE } from './route';

/** QA simulator = iPhone 17 (402 pt wide). Other devices are never driven. */
const isQaDevice = () => Math.round(Dimensions.get('window').width) === 402;

/** In development, navigates the QA simulator to QA_ROUTE whenever dev/route.ts changes. */
export function QaDriver() {
  useEffect(() => {
    if (!__DEV__ || !QA_ROUTE || !isQaDevice()) return;
    const t = setTimeout(() => router.replace(QA_ROUTE as Href), 300);
    return () => clearTimeout(t);
  }, []);
  return QA_NONCE ? null : null;
}
