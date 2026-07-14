import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { LoadingState, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { fetchWeeklyLeaderboard } from '../../services/leaderboard';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { radii, space } from '../../theme/spacing';
import type { LeaderboardEntry } from '../../types/models';

const TOP_N = 50;

export function LeaderboardScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [userRank, setUserRank] = useState(0);
  const [weekId, setWeekId] = useState('');
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (!user) return;
        setLoading(true);
        const data = await fetchWeeklyLeaderboard(user.uid, user.displayName);
        if (active) {
          setEntries(data.entries);
          setUserRank(data.userRank);
          setWeekId(data.weekId);
          setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [user]),
  );

  if (loading) {
    return (
      <Screen>
        <LoadingState label="Loading leaderboard…" />
      </Screen>
    );
  }

  const top = entries.slice(0, TOP_N);
  const me = entries.find((e) => e.userId === user?.uid);
  const showPinned = userRank > TOP_N && me;

  return (
    <Screen>
      <View style={styles.wrap}>
        <Text style={[type.hero, { color: colors.chalk }]}>WEEKLY</Text>
        <Text style={[type.body, { color: colors.mute }]}>
          {weekId} · Top {TOP_N} · Skill contest (accuracy + speed)
        </Text>

        <FlatList
          data={top}
          keyExtractor={(item) => item.userId}
          contentContainerStyle={{ paddingTop: space.lg, paddingBottom: space.xxl }}
          renderItem={({ item, index }) => {
            const isMe = item.userId === user?.uid;
            return (
              <View style={[styles.row, isMe && styles.rowMe]}>
                <Text style={[type.bodyBold, { color: isMe ? colors.gold : colors.mute, width: 40 }]}>
                  #{index + 1}
                </Text>
                <Text style={[type.bodyMedium, { color: colors.chalk, flex: 1 }]}>
                  {item.displayName}
                </Text>
                <Text style={[type.bodyBold, { color: colors.turfBright }]}>{item.totalPoints}</Text>
              </View>
            );
          }}
        />

        {showPinned && me && (
          <View style={styles.pinned}>
            <Text style={[type.caption, { color: colors.mute }]}>Your rank</Text>
            <View style={[styles.row, styles.rowMe]}>
              <Text style={[type.bodyBold, { color: colors.gold, width: 40 }]}>#{userRank}</Text>
              <Text style={[type.bodyMedium, { color: colors.chalk, flex: 1 }]}>{me.displayName}</Text>
              <Text style={[type.bodyBold, { color: colors.turfBright }]}>{me.totalPoints}</Text>
            </View>
          </View>
        )}

        <Pressable
          onPress={() =>
            // @ts-expect-error nested navigate to Daily stack rules
            navigation.navigate('Daily', { screen: 'OfficialRules' })
          }
          style={styles.rules}
        >
          <Text style={[type.caption, { color: colors.mute, textDecorationLine: 'underline' }]}>
            Official rules & eligibility
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: space.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: space.sm,
    paddingHorizontal: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  rowMe: {
    backgroundColor: 'rgba(245,185,66,0.08)',
    borderRadius: radii.sm,
  },
  pinned: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: space.sm,
    marginBottom: space.sm,
  },
  rules: { alignItems: 'center', paddingBottom: space.md },
});
