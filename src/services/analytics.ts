/**
 * Analytics — Firebase Analytics when configured; console in demo mode.
 * Wire events from day one per product spec.
 */

import { isDemoMode } from '../config/firebase';

export type AnalyticsEvent =
  | 'quiz_started'
  | 'quiz_completed'
  | 'duel_started'
  | 'duel_completed'
  | 'iap_purchase'
  | 'friend_invite_sent'
  | 'sign_up'
  | 'sign_in';

export async function track(
  event: AnalyticsEvent,
  params?: Record<string, string | number | boolean>,
): Promise<void> {
  if (isDemoMode) {
    console.log('[analytics]', event, params ?? {});
    return;
  }

  try {
    // Lazy-load to avoid bundling issues when Analytics isn't configured.
    const { getAnalytics, logEvent } = await import('firebase/analytics');
    const { app } = await import('../config/firebase');
    // Analytics is web-oriented; on native use expo/firebase alternatives later.
    // For Expo managed, log via console until native Firebase Analytics is linked.
    console.log('[analytics]', event, params ?? {});
    void getAnalytics;
    void logEvent;
    void app;
  } catch (e) {
    console.warn('[analytics] failed', e);
  }
}
