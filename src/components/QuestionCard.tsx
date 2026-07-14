import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { OptionButton } from './OptionButton';
import { colors, ModeAccent, modeColors } from '../theme/colors';
import { type } from '../theme/typography';
import { space } from '../theme/spacing';

export type QuestionLike = {
  questionId: string;
  text: string;
  options: string[];
  correctIndex: number;
  difficulty?: string;
  category?: string;
};

type Props = {
  question: QuestionLike;
  questionNumber: number;
  totalQuestions: number;
  mode?: ModeAccent;
  /** Called with selected index and elapsed ms when user locks in an answer. */
  onAnswered: (selectedIndex: number, timeTakenMs: number, correct: boolean) => void;
  /** If true, wait for parent before advancing (e.g. show explanation). */
  lockAfterAnswer?: boolean;
};

/**
 * Shared Q&A UI for Daily Quiz and Duel Mode.
 * Visual framing differs via `mode`; interaction pattern is identical.
 */
export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  mode = 'daily',
  onAnswered,
  lockAfterAnswer = true,
}: Props) {
  const m = modeColors(mode);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const startedAt = useRef(Date.now());

  useEffect(() => {
    setSelected(null);
    setRevealed(false);
    startedAt.current = Date.now();
  }, [question.questionId]);

  const handleSelect = (index: number) => {
    if (revealed) return;
    const timeTakenMs = Date.now() - startedAt.current;
    const correct = index === question.correctIndex;
    setSelected(index);
    setRevealed(true);
    onAnswered(index, timeTakenMs, correct);
    if (!lockAfterAnswer) {
      // parent may auto-advance
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.meta}>
        <Text style={[type.label, { color: m.accent }]}>
          {mode === 'duel' ? 'DUEL' : 'DAILY'} · {questionNumber}/{totalQuestions}
        </Text>
        {(question.difficulty || question.category) && (
          <Text style={[type.caption, { color: colors.mute }]}>
            {[question.category, question.difficulty].filter(Boolean).join(' · ')}
          </Text>
        )}
      </View>

      <Text style={[type.section, { color: colors.chalk, marginBottom: space.lg }]}>
        {question.text}
      </Text>

      {question.options.map((opt, i) => {
        let revealState: 'correct' | 'incorrect' | null = null;
        if (revealed) {
          if (i === question.correctIndex) revealState = 'correct';
          else if (i === selected) revealState = 'incorrect';
        }
        return (
          <OptionButton
            key={`${question.questionId}-${i}`}
            index={i}
            label={opt}
            selected={selected === i}
            revealed={revealState}
            disabled={revealed}
            onPress={() => handleSelect(i)}
            mode={mode}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.md,
  },
});
