import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { radii, space } from '../../theme/spacing';
import { ageFromDob } from '../../utils/dates';

export function OnboardingScreen() {
  const { completeOnboarding } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [dob, setDob] = useState('2000-01-15');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async () => {
    if (!displayName.trim() || !username.trim()) {
      setError('Display name and username are required.');
      return;
    }
    const parsed = Date.parse(dob);
    if (Number.isNaN(parsed)) {
      setError('Use YYYY-MM-DD for date of birth.');
      return;
    }
    const age = ageFromDob(parsed);
    if (age < 13) {
      setError('You must be at least 13 to use Knoball.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await completeOnboarding({
        displayName: displayName.trim(),
        username: username.trim(),
        dateOfBirth: parsed,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save profile');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={styles.wrap}>
        <Text style={[type.title, { color: colors.chalk }]}>Set up your profile</Text>
        <Text style={[type.body, { color: colors.mute, marginTop: space.sm }]}>
          We collect date of birth for contest eligibility and IAP age rules. Final enforcement
          lands with legal copy.
        </Text>

        <Text style={[type.label, { color: colors.turfBright, marginTop: space.lg }]}>
          Display name
        </Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Gridiron Gabe"
          placeholderTextColor={colors.mute}
          value={displayName}
          onChangeText={setDisplayName}
        />

        <Text style={[type.label, { color: colors.turfBright, marginTop: space.md }]}>
          Username
        </Text>
        <TextInput
          style={styles.input}
          autoCapitalize="none"
          placeholder="e.g. gridirongabe"
          placeholderTextColor={colors.mute}
          value={username}
          onChangeText={setUsername}
        />

        <Text style={[type.label, { color: colors.turfBright, marginTop: space.md }]}>
          Date of birth (YYYY-MM-DD)
        </Text>
        <TextInput
          style={styles.input}
          placeholder="2000-01-15"
          placeholderTextColor={colors.mute}
          value={dob}
          onChangeText={setDob}
        />

        {!!error && <Text style={styles.error}>{error}</Text>}
        <View style={{ height: space.lg }} />
        <PrimaryButton label={busy ? 'Saving…' : 'Enter Knoball'} onPress={onSubmit} disabled={busy} />
      </View>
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
    marginTop: space.sm,
    fontFamily: type.body.fontFamily,
    fontSize: 16,
  },
  error: { color: colors.incorrect, marginTop: space.sm, fontFamily: type.body.fontFamily },
});
