import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { radii, space } from '../../theme/spacing';
import type { AuthStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUp'>;

export function SignUpScreen({ navigation }: Props) {
  const { signUp, isDemoMode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (!email.includes('@') || password.length < 6) {
      setError('Use a valid email and a password of at least 6 characters.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await signUp(email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign up failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.wrap}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={[type.title, { color: colors.chalk }]}>Join Knoball</Text>
        <Text style={[type.body, { color: colors.mute, marginTop: space.sm }]}>
          Email/password now. Apple & Google sign-in wire up once Firebase providers are enabled.
        </Text>
        {isDemoMode && (
          <Text style={[type.caption, { color: colors.gold, marginTop: space.sm }]}>
            Demo mode — account is stored on-device only.
          </Text>
        )}
        <TextInput
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="Email"
          placeholderTextColor={colors.mute}
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          secureTextEntry
          placeholder="Password (min 6)"
          placeholderTextColor={colors.mute}
          value={password}
          onChangeText={setPassword}
        />
        {!!error && <Text style={styles.error}>{error}</Text>}
        <View style={{ height: space.md }} />
        <PrimaryButton
          label={busy ? 'Creating…' : 'Create account'}
          onPress={onSubmit}
          disabled={busy}
        />
        <View style={{ height: space.md }} />
        <PrimaryButton
          label="Already have an account?"
          variant="ghost"
          onPress={() => navigation.navigate('SignIn')}
        />
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: space.lg, justifyContent: 'center' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    padding: space.md,
    color: colors.chalk,
    marginTop: space.md,
    fontFamily: type.body.fontFamily,
    fontSize: 16,
  },
  error: { color: colors.incorrect, marginVertical: space.sm, fontFamily: type.body.fontFamily },
});
