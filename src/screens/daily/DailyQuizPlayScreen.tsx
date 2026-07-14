import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ExplanationModal } from '../../components/ExplanationModal';
import { QuestionCard } from '../../components/QuestionCard';
import { LoadingState, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { fetchExistingResult, fetchTodaysQuiz, submitDailyQuiz } from '../../services/dailyQuiz';
import { colors } from '../../theme/colors';
import { space } from '../../theme/spacing';
import type { DailyStackParamList } from '../../navigation/types';
import type { QuizQuestion } from '../../types/models';

type Props = NativeStackScreenProps<DailyStackParamList, 'DailyPlay'>;

type PendingAnswer = {
  questionId: string;
  selectedIndex: number;
  timeTakenMs: number;
};

export function DailyQuizPlayScreen({ navigation }: Props) {
  const { user, refreshUser } = useAuth();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [date, setDate] = useState('');
  const [index, setIndex] = useState(0);
  const answersRef = useRef<PendingAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [explain, setExplain] = useState<{
    text: string;
    correctLabel: string;
  } | null>(null);

  useEffect(() => {
    (async () => {
      if (!user) return;
      const { date: d, set } = await fetchTodaysQuiz();
      const existing = await fetchExistingResult(user.uid, d);
      if (existing) {
        navigation.replace('DailyHome');
        return;
      }
      const order = ['easy', 'medium', 'hard', 'elite'] as const;
      const sorted = [...set.questions].sort(
        (a, b) => order.indexOf(a.difficulty) - order.indexOf(b.difficulty),
      );
      setQuestions(sorted);
      setDate(d);
      setLoading(false);
    })();
  }, [user, navigation]);

  const advance = async () => {
    if (index + 1 >= questions.length) {
      if (!user || submitting) return;
      setSubmitting(true);
      try {
        const res = await submitDailyQuiz(user.uid, {
          date,
          answers: answersRef.current,
        });
        await refreshUser();
        navigation.replace('DailyResult', {
          totalPoints: res.totalPoints,
          weeklyRank: res.weeklyRank,
          currentStreak: res.currentStreak,
        });
      } catch (e) {
        console.warn(e);
        setSubmitting(false);
      }
      return;
    }
    setIndex((i) => i + 1);
  };

  const onAnswered = (selectedIndex: number, timeTakenMs: number, correct: boolean) => {
    const q = questions[index]!;
    answersRef.current = [
      ...answersRef.current,
      { questionId: q.questionId, selectedIndex, timeTakenMs },
    ];

    if (!correct) {
      setExplain({
        text: q.explanation,
        correctLabel: q.options[q.correctIndex]!,
      });
      return;
    }

    setTimeout(() => void advance(), 450);
  };

  if (loading || submitting || !questions[index]) {
    return (
      <Screen>
        <LoadingState label={submitting ? 'Scoring on server…' : 'Loading questions…'} />
      </Screen>
    );
  }

  const q = questions[index]!;

  return (
    <Screen>
      <View style={styles.wrap}>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${((index + 1) / questions.length) * 100}%` },
            ]}
          />
        </View>

        <QuestionCard
          question={q}
          questionNumber={index + 1}
          totalQuestions={questions.length}
          mode="daily"
          onAnswered={onAnswered}
        />
      </View>

      <ExplanationModal
        visible={!!explain}
        explanation={explain?.text ?? ''}
        correctOptionLabel={explain?.correctLabel ?? ''}
        mode="daily"
        onContinue={() => {
          setExplain(null);
          void advance();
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
    backgroundColor: colors.turfBright,
  },
});
