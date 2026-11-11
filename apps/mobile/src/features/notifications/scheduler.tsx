import { and, count, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { create } from 'zustand';
import { AppState, Platform } from 'react-native';

import { useDb } from '@/db/provider';
import { buyDecisions, transactions } from '@/db/schema';
import { limitAlerts, planNotifications } from '@/domain/notifications';
import { toLocalDate } from '@/domain/period';
import { useLimits } from '@/features/limits/queries';
import { usePremium } from '@/features/premium/store';
import { useSetting } from '@/features/settings/use-setting';
import { useUpcoming } from '@/features/upcoming/use-upcoming';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

const WEEKLY_ID = 'weekly-summary';
const TRIAL_ID = 'trial-ending';
const RESCHEDULE_DEBOUNCE_MS = 1500;

/** Bumped when the OS permission changes (granted from Settings), so the queue is rebuilt without waiting for data changes. */
export const useNotifPermission = create<{ version: number; bump: () => void }>((set) => ({ version: 0, bump: () => set((s) => ({ version: s.version + 1 })) }));

export async function notificationPermission(): Promise<'granted' | 'undetermined' | 'denied'> {
  const p = await Notifications.getPermissionsAsync();
  if (p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) return 'granted';
  return p.canAskAgain ? 'undetermined' : 'denied';
}

async function granted() {
  const p = await Notifications.getPermissionsAsync();
  return p.granted || p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

/**
 * Keeps the OS notification queue in sync with local data and SET-03 switches. Everything is computed on-device
 * (docs/06): no push server, nothing leaves the phone. Mounted once under the DatabaseProvider.
 */
export function NotificationScheduler() {
  const d = useDb();
  const [prefs] = useSetting('notifications');
  const [fired, setFired] = useSetting('notif_fired');
  const permVersion = useNotifPermission((x) => x.version);
  const upcoming = useUpcoming(30);
  const { list: limits, key: periodKey } = useLimits();
  const [day, setDay] = useState(() => toLocalDate(new Date()));
  const { data: todayCount } = useLiveQuery(
    d.select({ n: count() }).from(transactions).where(and(eq(transactions.localDate, day), isNull(transactions.deletedAt))),
    [day],
  );
  const loggedToday = (todayCount[0]?.n ?? 0) > 0;
  const { data: laterRows } = useLiveQuery(d.select().from(buyDecisions).where(eq(buyDecisions.decision, 'later')));
  const buys = laterRows.filter((b) => b.remindAt).map((b) => ({ id: b.id, item: b.itemName, price: b.priceMinor, remindAt: b.remindAt! }));

  // Open the screen a tapped notification points to (also covers cold start).
  const response = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);
  useEffect(() => {
    const id = response?.notification.request.identifier;
    const url = response?.notification.request.content.data?.url;
    if (!id || handled.current === id || typeof url !== 'string') return;
    handled.current = id;
    router.push(url as Href);
  }, [response]);

  useEffect(() => {
    if (Platform.OS === 'android') Notifications.setNotificationChannelAsync('default', { name: 'Finage', importance: Notifications.AndroidImportance.DEFAULT });
    const sub = AppState.addEventListener('change', (s) => s === 'active' && setDay(toLocalDate(new Date())));
    return () => sub.remove();
  }, [setDay]);

  const plan = useMemo(
    () => planNotifications({ now: new Date(), today: day, prefs, upcoming, loggedToday, buys }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [day, JSON.stringify(prefs), upcoming.map((u) => `${u.key}|${u.date}|${u.amount}`).join(','), loggedToday, buys.map((b) => `${b.id}@${b.remindAt}`).join(',')],
  );
  // Store trials renew silently (Apple sends no reminder): warn a day before so cancelling is never a surprise.
  const trialEndsAt = usePremium((p) => (p.plan === 'trial' && p.willRenew ? p.trialEndsAt : null));
  const signature = useMemo(() => `${prefs.weekly}|${trialEndsAt}|${plan.map((n) => `${n.id}@${n.at.getTime()}|${n.body}`).join(',')}`, [plan, prefs.weekly, trialEndsAt]);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      if (!(await granted()) || cancelled) return;
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (prefs.weekly)
        await Notifications.scheduleNotificationAsync({
          identifier: WEEKLY_ID,
          content: { title: 'Haftalık özetin hazır', body: 'Geçen haftana bir bak: harcamalar, limitler ve öneriler.', data: { url: '/coach/weekly' } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 2, hour: 9, minute: 0, channelId: 'default' },
        });
      for (const n of plan) {
        if (cancelled) return;
        await Notifications.scheduleNotificationAsync({
          identifier: n.id,
          content: { title: n.title, body: n.body, data: { url: n.url } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.at, channelId: 'default' },
        });
      }
      const trialAt = trialEndsAt ? new Date(new Date(trialEndsAt).getTime() - 24 * 3600_000) : null;
      if (trialAt && trialAt.getTime() > Date.now() && !cancelled)
        await Notifications.scheduleNotificationAsync({
          identifier: TRIAL_ID,
          content: { title: 'Premium deneme süren yarın bitiyor', body: 'Devam etmek istemiyorsan mağazadan iptal edebilirsin; etmezsen aboneliğin başlar.', data: { url: '/premium/status' } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: trialAt, channelId: 'default' },
        });
    }, RESCHEDULE_DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [signature, permVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Limit alerts fire right when a threshold is crossed (usually just after the user saves an expense).
  const alerts = prefs.limits ? limitAlerts(limits, periodKey, fired) : [];
  const alertSig = alerts.map((a) => a.firedKey).join(',');
  // Debounced so the live queries (limits, fired map) settle first and a launch never re-announces old alerts.
  useEffect(() => {
    if (!alerts.length) return;
    const t = setTimeout(async () => {
      if (!(await granted())) return;
      await setFired({ ...fired, ...Object.fromEntries(alerts.map((a) => [a.firedKey, periodKey])) });
      for (const a of alerts) await Notifications.scheduleNotificationAsync({ content: { title: a.title, body: a.body, data: { url: a.url } }, trigger: { channelId: 'default' } });
    }, RESCHEDULE_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [alertSig]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
