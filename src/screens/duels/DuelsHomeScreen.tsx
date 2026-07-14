import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LoadingState, PrimaryButton, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { createCpuDuel, listDuels } from '../../services/duels';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { radii, space } from '../../theme/spacing';
import type { DuelsStackParamList } from '../../navigation/types';
import type { Duel } from '../../types/models';

type Props = NativeStackScreenProps<DuelsStackParamList, 'DuelsHome'>;

export function DuelsHomeScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [duels, setDuels] = useState<(Duel & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (!user) return;
        setLoading(true);
        const list = await listDuels(user.uid);
        if (active) {
          setDuels(list);
          setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [user]),
  );

  const playCpu = async () => {
    if (!user || busy) return;
    setBusy(true);
    try {
      const duel = await createCpuDuel(user.uid);
      navigation.navigate('DuelPlay', { duelId: duel.id });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen mode="duel">
      <View style={styles.wrap}>
        <Text style={[type.hero, { color: colors.blaze }]}>DUELS</Text>
        <Text style={[type.body, { color: colors.mute, marginTop: space.sm }]}>
          Head-to-head NFL trivia. Async turns. 36-hour window.
        </Text>

        <View style={styles.actions}>
          <PrimaryButton
            label={busy ? 'Starting…' : 'Play CPU'}
            mode="duel"
            onPress={playCpu}
            disabled={busy}
          />
          <View style={{ height: space.sm }} />
          <PrimaryButton
            label="Challenge a friend"
            mode="duel"
            variant="ghost"
            onPress={() => navigation.navigate('InviteFriend')}
          />
        </View>

        <Text style={[type.label, { color: colors.blaze, marginTop: space.xl }]}>YOUR DUELS</Text>
        {loading ? (
          <LoadingState label="Loading duels…" />
        ) : (
          <FlatList
            data={duels}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingTop: space.md, paddingBottom: space.xxl }}
            ListEmptyComponent={
              <Text style={[type.body, { color: colors.mute }]}>No duels yet. Start one above.</Text>
            }
            renderItem={({ item }) => (
              <Pressable
                style={styles.row}
                onPress={() => {
                  if (item.status === 'completed') {
                    navigation.navigate('DuelResult', {
                      playerScore: item.player1Score,
                      opponentScore: item.player2Score,
                      opponentLabel: item.player2Id === 'CPU' ? 'CPU' : 'Friend',
                    });
                  } else {
                    navigation.navigate('DuelPlay', { duelId: item.id });
                  }
                }}
              >
                <Text style={[type.bodyBold, { color: colors.chalk }]}>
                  vs {item.player2Id === 'CPU' ? 'CPU' : 'Friend'}
                </Text>
                <Text style={[type.caption, { color: colors.mute }]}>
                  {item.status.replace('_', ' ')} · {item.player1Score}-{item.player2Score}
                </Text>
              </Pressable>
            )}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: space.lg },
  actions: { marginTop: space.xl },
  row: {
    padding: space.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: space.sm,
    backgroundColor: 'rgba(196,60,26,0.12)',
  },
});
