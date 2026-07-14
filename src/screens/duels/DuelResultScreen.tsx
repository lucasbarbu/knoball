import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton, Screen } from '../../components/ui';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { space } from '../../theme/spacing';
import type { DuelsStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<DuelsStackParamList, 'DuelResult'>;

export function DuelResultScreen({ navigation, route }: Props) {
  const { playerScore, opponentScore, opponentLabel } = route.params;
  const won = playerScore > opponentScore;
  const tie = playerScore === opponentScore;
  const scale = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  }, [scale]);

  return (
    <Screen mode="duel">
      <View style={styles.wrap}>
        <Animated.Text
          style={[type.hero, { color: won ? colors.blaze : colors.chalk, transform: [{ scale }] }]}
        >
          {tie ? 'DRAW' : won ? 'YOU WIN' : 'YOU LOSE'}
        </Animated.Text>
        <Text style={[type.section, { color: colors.chalk, marginTop: space.lg }]}>
          {playerScore} – {opponentScore}
        </Text>
        <Text style={[type.body, { color: colors.mute, marginTop: space.sm }]}>
          vs {opponentLabel}
        </Text>
        <View style={{ height: space.xl }} />
        <PrimaryButton
          label="Back to duels"
          mode="duel"
          onPress={() => navigation.navigate('DuelsHome')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: space.lg, justifyContent: 'center', alignItems: 'center' },
});
