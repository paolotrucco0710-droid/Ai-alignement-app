import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AnalysisView } from '../src/components/AnalysisView';
import { FadeIn } from '../src/components/FadeIn';
import { PrimaryButton } from '../src/components/PrimaryButton';
import {
  formatDayLabel,
  formatTime,
  getNotesForDay,
  localDayKey,
  saveAnalysis,
} from '../src/db/database';
import type { Analysis, Note } from '../src/db/types';
import { loadIdentity } from '../src/services/identity';
import { analyzeDay, OpenRouterError } from '../src/services/openrouter';
import { colors } from '../src/theme/colors';

export default function AnalyzeScreen() {
  const router = useRouter();
  const dayKey = localDayKey();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<Analysis | null>(null);

  useEffect(() => {
    getNotesForDay(dayKey).then((n) => {
      setNotes(n);
      setLoading(false);
    });
  }, [dayKey]);

  async function runAnalysis() {
    if (notes.length === 0) {
      Alert.alert(
        'Nessuna nota',
        'Scrivi almeno una nota prima di analizzare la giornata.'
      );
      return;
    }

    setRunning(true);
    try {
      const identity = await loadIdentity();
      const { payload, rawJson } = await analyzeDay({
        identityMarkdown: identity,
        dayKey,
        dateLabel: formatDayLabel(dayKey),
        notes,
      });
      const saved = await saveAnalysis(dayKey, payload, rawJson);
      setResult(saved);
    } catch (err) {
      const message =
        err instanceof OpenRouterError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Errore sconosciuto';
      Alert.alert('Analisi non riuscita', message);
    } finally {
      setRunning(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (result) {
    return (
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <AnalysisView analysis={result} />
        <PrimaryButton title="Torna alla home" onPress={() => router.replace('/')} />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <FadeIn>
        <Text style={styles.title}>Analizza la mia giornata</Text>
        <Text style={styles.subtitle}>
          Un solo pulsante. Confronto onesto tra le tue note e chi vuoi diventare.
        </Text>
      </FadeIn>

      <FadeIn delay={100} style={styles.preview}>
        <Text style={styles.previewLabel}>{formatDayLabel(dayKey)}</Text>
        {notes.length === 0 ? (
          <Text style={styles.empty}>Nessuna nota per oggi.</Text>
        ) : (
          notes.map((n) => (
            <View key={n.id} style={styles.noteRow}>
              <Text style={styles.noteTime}>{formatTime(n.createdAt)}</Text>
              <Text style={styles.noteText}>{n.content}</Text>
            </View>
          ))
        )}
      </FadeIn>

      {running ? (
        <View style={styles.running}>
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={styles.runningText}>Sto leggendo la tua giornata…</Text>
        </View>
      ) : (
        <FadeIn delay={180} style={styles.actions}>
          <PrimaryButton title="Analizza la mia giornata" onPress={runAnalysis} />
          <PrimaryButton
            title="Modifica note"
            onPress={() => router.push('/notes')}
            variant="ghost"
          />
        </FadeIn>
      )}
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
  title: {
    color: colors.text,
    fontSize: 32,
    fontFamily: 'CormorantGaramond_600SemiBold',
    marginBottom: 10,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
    fontFamily: 'DMSans_400Regular',
    marginBottom: 28,
  },
  preview: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: 18,
    marginBottom: 28,
    gap: 14,
  },
  previewLabel: {
    color: colors.textMuted,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontFamily: 'DMSans_500Medium',
    marginBottom: 4,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    fontFamily: 'DMSans_400Regular',
  },
  noteRow: { gap: 4 },
  noteTime: {
    color: colors.accent,
    fontSize: 12,
    fontFamily: 'DMSans_500Medium',
  },
  noteText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'DMSans_400Regular',
  },
  actions: { gap: 12 },
  running: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 32,
  },
  runningText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontFamily: 'DMSans_400Regular',
  },
});
