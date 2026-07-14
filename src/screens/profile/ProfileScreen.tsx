import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BrandMark, PrimaryButton, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { ageFromDob } from '../../utils/dates';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { radii, space } from '../../theme/spacing';

/**
 * Coin economy UI is intentionally minimal here.
 * Coins are earned/spent only via Duel Mode (extra life / extra spin) and IAP.
 * Hard boundary: zero interaction with Daily Quiz / leaderboard.
 */
export function ProfileScreen() {
  const { user, signOut, isDemoMode } = useAuth();
  const age = user?.dateOfBirth ? ageFromDob(user.dateOfBirth) : null;

  return (
    <Screen>
      <View style={styles.wrap}>
        <BrandMark size="sm" />
        <Text style={[type.title, { color: colors.chalk, marginTop: space.lg }]}>
          {user?.displayName || 'Fan'}
        </Text>
        <Text style={[type.caption, { color: colors.mute }]}>
          @{user?.username || 'username'} · {user?.email}
        </Text>

        <View style={styles.grid}>
          <Stat label="Lifetime pts" value={String(user?.totalPoints ?? 0)} />
          <Stat label="Streak" value={String(user?.currentStreak ?? 0)} />
          <Stat label="Coins" value={String(user?.coinBalance ?? 0)} hint="Duel Mode only" />
          <Stat label="Age gate" value={age != null ? `${age}` : '—'} hint="Eligibility" />
        </View>

        <Text style={[type.caption, { color: colors.mute, marginBottom: space.lg }]}>
          Coins never affect Daily Quiz scoring or weekly leaderboard standing.
          {isDemoMode ? ' · Running in demo mode (no Firebase project linked).' : ''}
        </Text>

        <PrimaryButton label="Sign out" variant="ghost" onPress={() => void signOut()} />
      </View>
    </Screen>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <View style={styles.stat}>
      <Text style={[type.title, { color: colors.turfBright }]}>{value}</Text>
      <Text style={[type.caption, { color: colors.mute }]}>{label}</Text>
      {hint ? <Text style={[type.caption, { color: colors.gold }]}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: space.lg },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.md,
    marginVertical: space.xl,
  },
  stat: {
    width: '46%',
    padding: space.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
});
