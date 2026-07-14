import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BrandMark, PrimaryButton, Screen } from '../../components/ui';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { space } from '../../theme/spacing';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <Screen>
      <View style={styles.wrap}>
        <View style={styles.hero}>
          <BrandMark />
          <Text style={[type.body, { color: colors.chalk, marginTop: space.md, opacity: 0.9 }]}>
            Test your NFL knowledge. Compete daily. Duel your friends.
          </Text>
        </View>
        <View style={styles.actions}>
          <PrimaryButton label="Create account" onPress={() => navigation.navigate('SignUp')} />
          <View style={{ height: space.sm }} />
          <PrimaryButton
            label="Sign in"
            variant="ghost"
            onPress={() => navigation.navigate('SignIn')}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: space.lg, justifyContent: 'space-between' },
  hero: { flex: 1, justifyContent: 'center' },
  actions: { paddingBottom: space.lg },
});
