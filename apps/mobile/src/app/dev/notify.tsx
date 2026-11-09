import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

/**
 * Dev-only: fires one immediate and one 15 s delayed test notification through the same channel and payload shape
 * the NotificationScheduler uses, then returns home. Open with `adb shell am start -d finage://dev/notify`.
 */
export default function NotifyTest() {
  useEffect(() => {
    if (!__DEV__) return void router.replace('/home');
    (async () => {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Finage test bildirimi', body: 'Anında gönderildi · dokununca Yaklaşan ödemeler açılır', data: { url: '/upcoming' } },
        trigger: { channelId: 'default' },
      });
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Finage zamanlı test', body: '15 sn sonra gönderildi · dokununca Limitler açılır', data: { url: '/limits' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 15, channelId: 'default' },
      });
      router.replace('/home');
    })();
  }, []);
  return <View />;
}
