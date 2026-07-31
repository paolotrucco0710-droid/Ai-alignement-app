import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AnalysisView } from '../../src/components/AnalysisView';
import { getAnalysisById } from '../../src/db/database';
import type { Analysis } from '../../src/db/types';
import { colors } from '../../src/theme/colors';

export default function AnalysisDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const num = Number(id);
    if (!Number.isFinite(num)) {
      setMissing(true);
      return;
    }
    getAnalysisById(num).then((a) => {
      if (!a) setMissing(true);
      else setAnalysis(a);
    });
  }, [id]);

  if (missing) {
    return (
      <View style={styles.center}>
        <Text style={styles.missing}>Analisi non trovata.</Text>
      </View>
    );
  }

  if (!analysis) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <AnalysisView analysis={analysis} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 40 },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missing: {
    color: colors.textMuted,
    fontFamily: 'DMSans_400Regular',
  },
});
