/**
 * Coin economy client stubs.
 *
 * HARD BOUNDARY: these APIs must never be called from Daily Quiz or leaderboard flows.
 * Spends are limited to Duel Mode: extra_life, extra_spin.
 * Purchases via react-native-iap — wire last per build order §4.4.
 */

import { httpsCallable } from 'firebase/functions';
import { functions, isDemoMode } from '../config/firebase';
import { demoStore } from './demoStore';
import { track } from './analytics';

export type CoinSpendReason = 'extra_life' | 'extra_spin';

export async function spendCoins(reason: CoinSpendReason): Promise<{ spent: number }> {
  if (isDemoMode) {
    const user = await demoStore.getUser();
    if (!user) throw new Error('Not signed in');
    const cost = reason === 'extra_life' ? 50 : 30;
    if (user.coinBalance < cost) throw new Error('Insufficient coins');
    await demoStore.saveUser({ ...user, coinBalance: user.coinBalance - cost });
    return { spent: cost };
  }
  const callable = httpsCallable<{ reason: CoinSpendReason }, { spent: number }>(
    functions,
    'spendCoins',
  );
  return (await callable({ reason })).data;
}

export async function purchaseCoinsStub(_productId: string): Promise<void> {
  await track('iap_purchase', { status: 'stub' });
  // react-native-iap integration lands in §4.4 — receipt verified by verifyIapPurchase CF.
  throw new Error('IAP not wired yet — intentional stub');
}
