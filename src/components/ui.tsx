import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, modeColors, ModeAccent } from '../theme/colors';
import { type } from '../theme/typography';
import { radii, space } from '../theme/spacing';

export function Screen({
  children,
  mode = 'daily',
  style,
}: {
  children: React.ReactNode;
  mode?: ModeAccent;
  style?: ViewStyle;
}) {
  const m = modeColors(mode);
  return (
    <LinearGradient colors={[m.bg, m.bgMid, m.bg]} style={styles.flex}>
      <SafeAreaView style={[styles.flex, style]} edges={['top', 'left', 'right']}>
        {children}
      </SafeAreaView>
    </LinearGradient>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  mode = 'daily',
  variant = 'solid',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  mode?: ModeAccent;
  variant?: 'solid' | 'ghost';
}) {
  const m = modeColors(mode);
  const scale = React.useRef(new Animated.Value(1)).current;

  const pressIn = () =>
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 40 }).start();
  const pressOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40 }).start();

  return (
    <Animated.View style={{ transform: [{ scale }], opacity: disabled ? 0.45 : 1 }}>
      <Pressable
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        disabled={disabled}
        style={[
          styles.btn,
          variant === 'solid'
            ? { backgroundColor: m.accent }
            : { borderWidth: 1.5, borderColor: m.accent, backgroundColor: 'transparent' },
        ]}
      >
        <Text
          style={[
            type.button,
            { color: variant === 'solid' ? colors.navyDeep : m.accent, textAlign: 'center' },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.turfBright} size="large" />
      <Text style={[type.caption, { color: colors.mute, marginTop: space.sm }]}>{label}</Text>
    </View>
  );
}

export function BrandMark({ size = 'lg' }: { size?: 'sm' | 'lg' }) {
  return (
    <Text
      style={[
        size === 'lg' ? type.hero : type.title,
        { color: colors.turfBright },
      ]}
    >
      KNOBALL
    </Text>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  btn: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: radii.md,
    minHeight: 56,
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
