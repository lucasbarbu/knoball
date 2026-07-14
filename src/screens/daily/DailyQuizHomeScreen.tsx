import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BrandMark, LoadingState, PrimaryButton, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { fetchExistingResult, fetchTodaysQuiz } from '../../services/dailyQuiz';
import { track } from '../../services/analytics';
import { todayDateString } from '../../utils/dates';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { radii, space } from '../../theme/spacing';
import type { DailyStackParamList } from '../../navigation/types';
import type { DailyQuizResult } from '../../types/models';

type Props = NativeStackScreenProps<DailyStackParamList, 'DailyHome'>;

export function DailyQuizHomeScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [existing, setExisting] = useState<DailyQuizResult | null>(null);
  const date = todayDateString();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        setLoading(true);
        try {
          await fetchTodaysQuiz();
          if (user) {
            const result = await fetchExistingResult(user.uid, date);
            if (active) setExisting(result);
          }
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [user, date]),
  );

  const startQuiz = async () => {
    await track('quiz_started', { date });
    navigation.navigate('DailyPlay');
  };

  if (loading) {
    return (
      <Screen>
        <LoadingState label="Loading today's quiz…" />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.wrap}>
        <BrandMark size="sm" />
        <Text style={[type.hero, { color: colors.chalk, marginTop: space.lg }]}>DAILY QUIZ</Text>
        <Text style={[type.body, { color: colors.mute, marginTop: space.sm }]}>
          10 questions. One shot. Accuracy and speed only — no buys, no luck.
        </Text>

        <View style={styles.card}>
          <Text style={[type.label, { color: colors.turfBright }]}>{date}</Text>
          <Text style={[type.bodyMedium, { color: colors.chalk, marginTop: space.sm }]}>
            3 Easy · 3 Medium · 3 Hard · 1 Elite
          </Text>
          <Text style={[type.caption, { color: colors.mute, marginTop: space.xs }]}>
            Streak: {user?.currentStreak ?? 0} day{(user?.currentStreak ?? 0) === 1 ? '' : 's'}
          </Text>
        </View>

        {existing ? (
          <View>
            <Text style={[type.body, { color: colors.gold, marginBottom: space.md }]}>
              You already played today — {existing.totalPoints} pts. Come back tomorrow.
            </Text>
            <PrimaryButton
              label="View leaderboard"
              onPress={() => navigation.getParent()?.navigate('Leaderboard' as never)}
            />
          </View>
        ) : (
          <PrimaryButton label="Start today's quiz" onPress={startQuiz} />
        )}

        <Pressable onPress={() => navigation.navigate('OfficialRules')} style={styles.rules}>
          <Text style={[type.caption, { color: colors.mute, textDecorationLine: 'underline' }]}>
            Official rules & eligibility
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: space.lg, justifyContent: 'center' },
  card: {
    marginVertical: space.xl,
    padding: space.lg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: 'rgba(31,169,113,0.08)',
  },
  rules: { marginTop: space.lg, alignItems: 'center' },
});
