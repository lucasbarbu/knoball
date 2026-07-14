import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, ModeAccent, modeColors } from '../theme/colors';
import { type } from '../theme/typography';
import { radii, space } from '../theme/spacing';

type Props = {
  index: number;
  label: string;
  selected: boolean;
  revealed?: 'correct' | 'incorrect' | null;
  disabled?: boolean;
  onPress: () => void;
  mode?: ModeAccent;
};

const LETTERS = ['A', 'B', 'C', 'D'];

export function OptionButton({
  index,
  label,
  selected,
  revealed,
  disabled,
  onPress,
  mode = 'daily',
}: Props) {
  const m = modeColors(mode);
  const bounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (revealed === 'correct' || revealed === 'incorrect') {
      Animated.sequence([
        Animated.timing(bounce, { toValue: 1, duration: 120, useNativeDriver: true }),
        Animated.spring(bounce, { toValue: 0, friction: 4, useNativeDriver: true }),
      ]).start();
    }
  }, [revealed, bounce]);

  let borderColor: string = colors.line;
  let bg = 'rgba(255,255,255,0.04)';
  let textColor = colors.chalk;

  if (revealed === 'correct') {
    borderColor = colors.correct;
    bg = 'rgba(31,169,113,0.2)';
  } else if (revealed === 'incorrect') {
    borderColor = colors.incorrect;
    bg = 'rgba(226,59,59,0.18)';
  } else if (selected) {
    borderColor = m.accent;
    bg = 'rgba(255,255,255,0.08)';
  }

  return (
    <Animated.View
      style={{
        transform: [
          {
            translateY: bounce.interpolate({
              inputRange: [0, 1],
              outputRange: [0, -4],
            }),
          },
        ],
      }}
    >
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={[styles.option, { borderColor, backgroundColor: bg }]}
      >
        <View style={[styles.letter, { backgroundColor: m.accentSoft }]}>
          <Text style={[type.bodyBold, { color: colors.chalk }]}>{LETTERS[index]}</Text>
        </View>
        <Text style={[type.bodyMedium, { color: textColor, flex: 1 }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radii.md,
    borderWidth: 1.5,
    marginBottom: space.sm,
    minHeight: 64,
  },
  letter: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
