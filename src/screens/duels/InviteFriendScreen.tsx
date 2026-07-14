import React, { useState } from 'react';
import { Share, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { createFriendDuel } from '../../services/duels';
import { track } from '../../services/analytics';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { radii, space } from '../../theme/spacing';
import type { DuelsStackParamList } from '../../navigation/types';

type Props = NativeStackScreenProps<DuelsStackParamList, 'InviteFriend'>;

export function InviteFriendScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const shareLink = async () => {
    const link = `https://knoball.app/invite/${user?.username || user?.uid}`;
    await Share.share({
      message: `Challenge me on Knoball — NFL trivia duels!\n${link}`,
    });
    await track('friend_invite_sent', { method: 'share' });
  };

  const challengeByUsername = async () => {
    if (!user || !username.trim()) return;
    setBusy(true);
    setMessage('');
    try {
      // Demo: treat username as friend id stub
      const duel = await createFriendDuel(user.uid, `friend:${username.trim().toLowerCase()}`);
      setMessage(`Challenge created (pending). Duel id: ${duel.id}`);
      navigation.navigate('DuelsHome');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not create duel');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen mode="duel">
      <View style={styles.wrap}>
        <Text style={[type.section, { color: colors.chalk }]}>Challenge a friend</Text>
        <Text style={[type.body, { color: colors.mute, marginTop: space.sm }]}>
          Search by username or share an invite link. No contacts sync in this version.
        </Text>

        <TextInput
          style={styles.input}
          autoCapitalize="none"
          placeholder="Friend's username"
          placeholderTextColor={colors.mute}
          value={username}
          onChangeText={setUsername}
        />

        <PrimaryButton
          label={busy ? 'Sending…' : 'Send challenge'}
          mode="duel"
          onPress={challengeByUsername}
          disabled={busy}
        />
        <View style={{ height: space.sm }} />
        <PrimaryButton label="Share invite link" mode="duel" variant="ghost" onPress={shareLink} />
        {!!message && (
          <Text style={[type.caption, { color: colors.gold, marginTop: space.md }]}>{message}</Text>
        )}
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
    marginVertical: space.lg,
    fontFamily: type.body.fontFamily,
    fontSize: 16,
  },
});
