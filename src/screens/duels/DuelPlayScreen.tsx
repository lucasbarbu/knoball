import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ExplanationModal } from '../../components/ExplanationModal';
import { QuestionCard } from '../../components/QuestionCard';
import { LoadingState, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { DEMO_DUEL_QUESTIONS } from '../../data/demoContent';
import { submitDuelAnswer } from '../../services/duels';
import { colors } from '../../theme/colors';
import { space } from '../../theme/spacing';
import type { DuelsStackParamList } from '../../navigation/types';
import type { Duel } from '../../types/models';

type Props = NativeStackScreenProps<DuelsStackParamList, 'DuelPlay'>;

export function DuelPlayScreen({ navigation, route }: Props) {
  const { user } = useAuth();
  const { duelId } = route.params;
  const [qIndex, setQIndex] = useState(0);
  const [explain, setExplain] = useState<{ text: string; correctLabel: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const lastDuel = useRef<Duel | null>(null);

  const questions = DEMO_DUEL_QUESTIONS.slice(0, 6);
  const q = questions[qIndex];

  if (!q || !user) {
    return (
      <Screen mode="duel">
        <LoadingState />
      </Screen>
    );
  }

  const goNextOrFinish = (duel: Duel, finished: boolean) => {
    if (finished) {
      navigation.replace('DuelResult', {
        playerScore: duel.player1Score,
        opponentScore: duel.player2Score,
        opponentLabel: duel.player2Id === 'CPU' ? 'CPU' : 'Friend',
      });
      return;
    }
    setQIndex((i) => i + 1);
    setBusy(false);
  };

  const onAnswered = async (selectedIndex: number, _time: number, correct: boolean) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await submitDuelAnswer({
        duelId,
        userId: user.uid,
        questionIndex: qIndex,
        selectedIndex,
      });
      lastDuel.current = res.duel;

      if (!correct) {
        setExplain({
          text: res.explanation,
          correctLabel: q.options[q.correctIndex]!,
        });
        setBusy(false);
        return;
      }

      setTimeout(() => goNextOrFinish(res.duel, res.finished), 400);
    } catch (e) {
      console.warn(e);
      setBusy(false);
    }
  };

  return (
    <Screen mode="duel">
      <View style={styles.wrap}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${((qIndex + 1) / questions.length) * 100}%` },
            ]}
          />
        </View>
        <QuestionCard
          question={q}
          questionNumber={qIndex + 1}
          totalQuestions={questions.length}
          mode="duel"
          onAnswered={(selectedIndex, timeTakenMs, correct) => {
            void onAnswered(selectedIndex, timeTakenMs, correct);
          }}
        />
      </View>

      <ExplanationModal
        visible={!!explain}
        explanation={explain?.text ?? ''}
        correctOptionLabel={explain?.correctLabel ?? ''}
        mode="duel"
        onContinue={() => {
          setExplain(null);
          const duel = lastDuel.current;
          if (!duel) return;
          goNextOrFinish(duel, duel.status === 'completed');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: space.lg },
  progressTrack: {
    height: 4,
    backgroundColor: colors.line,
    borderRadius: 2,
    marginBottom: space.lg,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.blaze,
  },
});
