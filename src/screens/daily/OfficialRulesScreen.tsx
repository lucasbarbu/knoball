import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { LoadingState, Screen } from '../../components/ui';
import { fetchOfficialRules } from '../../services/dailyQuiz';
import { colors } from '../../theme/colors';
import { type } from '../../theme/typography';
import { space } from '../../theme/spacing';
import type { OfficialRules } from '../../types/models';

export function OfficialRulesScreen() {
  const [rules, setRules] = useState<OfficialRules | null>(null);

  useEffect(() => {
    void fetchOfficialRules().then(setRules);
  }, []);

  if (!rules) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.wrap}>
        <Text style={[type.section, { color: colors.chalk }]}>{rules.title}</Text>
        <Text style={[type.body, { color: colors.mute, marginTop: space.lg }]}>{rules.body}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: space.lg, paddingBottom: space.xxl },
});
