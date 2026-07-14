import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton, Screen } from '../../components/ui';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { space } from '../../theme/spacing';
import type { DailyStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<DailyStackParamList, 'DailyResult'>;

export function DailyQuizResultScreen({ navigation, route }: Props) {
  const { totalPoints, weeklyRank, currentStreak } = route.params;
  const pop = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [pop]);

  return (
    <Screen>
      <View style={styles.wrap}>
        <Text style={[type.label, { color: colors.turfBright }]}>QUIZ COMPLETE</Text>
        <Animated.Text
          style={[type.hero, { color: colors.chalk, marginTop: space.md, transform: [{ scale: pop }] }]}
        >
          {totalPoints}
        </Animated.Text>
        <Text style={[type.body, { color: colors.mute }]}>points today</Text>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={[type.title, { color: colors.gold }]}>#{weeklyRank}</Text>
            <Text style={[type.caption, { color: colors.mute }]}>Weekly rank</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[type.title, { color: colors.turfBright }]}>{currentStreak}</Text>
            <Text style={[type.caption, { color: colors.mute }]}>Day streak</Text>
          </View>
        </View>

        <PrimaryButton
          label="View leaderboard"
          onPress={() => navigation.getParent()?.navigate('Leaderboard' as never)}
        />
        <View style={{ height: space.sm }} />
        <PrimaryButton
          label="Back to daily home"
          variant="ghost"
          onPress={() => navigation.navigate('DailyHome')}
        />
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
  wrap: { flex: 1, padding: space.lg, justifyContent: 'center', alignItems: 'center' },
  stats: {
    flexDirection: 'row',
    gap: space.xl,
    marginVertical: space.xl,
  },
  stat: { alignItems: 'center' },
  rules: { marginTop: space.lg },
});
