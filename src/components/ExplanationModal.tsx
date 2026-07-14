import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, ModeAccent, modeColors } from '../theme/colors';
import { type } from '../theme/typography';
import { radii, space } from '../theme/spacing';
import { PrimaryButton } from './ui';

type Props = {
  visible: boolean;
  explanation: string;
  correctOptionLabel: string;
  mode?: ModeAccent;
  onContinue: () => void;
};

/**
 * Learning layer — not a separate screen.
 * Shows immediately after any wrong answer in Daily Quiz or Duel Mode.
 */
export function ExplanationModal({
  visible,
  explanation,
  correctOptionLabel,
  mode = 'daily',
  onContinue,
}: Props) {
  const m = modeColors(mode);
  const slide = useRef(new Animated.Value(40)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(slide, { toValue: 0, friction: 8, useNativeDriver: true }),
      ]).start();
    } else {
      opacity.setValue(0);
      slide.setValue(40);
    }
  }, [visible, opacity, slide]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onContinue}>
      <Pressable style={styles.backdrop} onPress={onContinue}>
        <Animated.View
          style={[
            styles.sheet,
            {
              opacity,
              transform: [{ translateY: slide }],
              borderColor: m.accent,
            },
          ]}
        >
          <Text style={[type.label, { color: colors.incorrect }]}>NOT QUITE</Text>
          <Text style={[type.section, { color: colors.ink, marginTop: space.sm }]}>
            Correct answer
          </Text>
          <Text style={[type.bodyBold, { color: m.accentSoft, marginTop: space.xs }]}>
            {correctOptionLabel}
          </Text>
          <View style={styles.divider} />
          <Text style={[type.body, { color: colors.ink }]}>{explanation}</Text>
          <View style={{ marginTop: space.lg }}>
            <PrimaryButton label="Got it" onPress={onContinue} mode={mode} />
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6,16,28,0.72)',
    justifyContent: 'flex-end',
    padding: space.md,
  },
  sheet: {
    backgroundColor: colors.chalk,
    borderRadius: radii.lg,
    padding: space.lg,
    borderWidth: 2,
    marginBottom: space.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.lineDark,
    marginVertical: space.md,
  },
});
