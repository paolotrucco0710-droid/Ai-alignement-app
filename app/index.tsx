import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FadeIn } from '../src/components/FadeIn';
import { PrimaryButton } from '../src/components/PrimaryButton';
import { ScoreRing } from '../src/components/ScoreRing';
import {
  formatDayLabel,
  getAverageScore,
  getLatestAnalysis,
  getNotesForDay,
  localDayKey,
} from '../src/db/database';
import type { Analysis } from '../src/db/types';
import { getSetupStatus } from '../src/services/setup';
import { colors, scoreColor } from '../src/theme/colors';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [avg7, setAvg7] = useState<number | null>(null);
  const [avg30, setAvg30] = useState<number | null>(null);
  const [latest, setLatest] = useState<Analysis | null>(null);
  const [todayCount, setTodayCount] = useState(0);
  const [needsApiKey, setNeedsApiKey] = useState(false);

  const load = useCallback(async () => {
    const [a7, a30, last, notes, setup] = await Promise.all([
      getAverageScore(7),
      getAverageScore(30),
      getLatestAnalysis(),
      getNotesForDay(localDayKey()),
      getSetupStatus(),
    ]);
    setAvg7(a7);
    setAvg30(a30);
    setLatest(last);
    setTodayCount(notes.length);
    setNeedsApiKey(!setup.hasApiKey);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#141820', '#0B0C0E', '#0B0C0E']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.glow, { top: insets.top + 40 }]} />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <FadeIn>
          <View style={styles.topRow}>
            <Text style={styles.brand}>ALIGN</Text>
            <View style={styles.topActions}>
              <Pressable onPress={() => router.push('/identity')} hitSlop={12}>
                <Text style={styles.link}>Identità</Text>
              </Pressable>
              <Pressable onPress={() => router.push('/settings')} hitSlop={12}>
                <Text style={styles.link}>Impostazioni</Text>
              </Pressable>
            </View>
          </View>
          <Text style={styles.tagline}>
            Specchio della coerenza tra ciò che fai e chi vuoi diventare.
          </Text>
        </FadeIn>

        {needsApiKey ? (
          <FadeIn delay={60} style={styles.setupBox}>
            <Text style={styles.setupTitle}>Configura una volta</Text>
            <Text style={styles.setupText}>
              1. Impostazioni → inserisci la API Key OpenRouter{'\n'}
              2. Identità → importa o incolla il tuo Markdown{'\n'}
              Poi usa l\'app normalmente. Non serve ricompilare.
            </Text>
            <View style={styles.setupActions}>
              <PrimaryButton title="Inserisci API Key" onPress={() => router.push('/settings')} />
              <PrimaryButton
                title="Imposta identità"
                onPress={() => router.push('/identity')}
                variant="ghost"
              />
            </View>
          </FadeIn>
        ) : null}

        <FadeIn delay={100} style={styles.metrics}>
          <View style={styles.metric}>
            {avg7 != null ? (
              <ScoreRing score={avg7} size={108} stroke={7} label="7 giorni" />
            ) : (
              <EmptyMetric label="7 giorni" />
            )}
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metric}>
            {avg30 != null ? (
              <ScoreRing score={avg30} size={108} stroke={7} label="30 giorni" />
            ) : (
              <EmptyMetric label="30 giorni" />
            )}
          </View>
        </FadeIn>

        <FadeIn delay={180}>
          <Text style={styles.sectionLabel}>Ultima analisi</Text>
          {latest ? (
            <Pressable
              onPress={() => router.push(`/analysis/${latest.id}`)}
              style={({ pressed }) => [styles.latestCard, pressed && styles.pressed]}
            >
              <View style={styles.latestTop}>
                <Text style={styles.latestDate}>{formatDayLabel(latest.dayKey)}</Text>
                <Text style={[styles.latestScore, { color: scoreColor(latest.alignmentScore) }]}>
                  {latest.alignmentScore}
                </Text>
              </View>
              <Text style={styles.latestPreview} numberOfLines={3}>
                {latest.scoreRationale}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.latestEmpty}>
              <Text style={styles.latestEmptyText}>
                Nessuna analisi ancora. Scrivi la giornata, poi analizzala stasera.
              </Text>
            </View>
          )}
        </FadeIn>

        <FadeIn delay={260} style={styles.actions}>
          <PrimaryButton title="Nuova nota" onPress={() => router.push('/note-editor')} />
          <PrimaryButton
            title={`Note di oggi${todayCount ? ` · ${todayCount}` : ''}`}
            onPress={() => router.push('/notes')}
            variant="ghost"
          />
          <PrimaryButton
            title="Analizza la mia giornata"
            onPress={() => router.push('/analyze')}
            variant="ghost"
          />
          <PrimaryButton
            title="Storico"
            onPress={() => router.push('/history')}
            variant="ghost"
          />
        </FadeIn>
      </ScrollView>
    </View>
  );
}

function EmptyMetric({ label }: { label: string }) {
  return (
    <View style={styles.emptyMetric}>
      <Text style={styles.emptyScore}>—</Text>
      <Text style={styles.emptyLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  glow: {
    position: 'absolute',
    alignSelf: 'center',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(201, 162, 39, 0.06)',
  },
  content: {
    paddingHorizontal: 24,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  brand: {
    color: colors.text,
    fontSize: 48,
    lineHeight: 52,
    letterSpacing: 4,
    fontFamily: 'CormorantGaramond_700Bold',
  },
  topActions: {
    gap: 14,
    alignItems: 'flex-end',
    paddingTop: 10,
  },
  link: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: 'DMSans_400Regular',
  },
  tagline: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
    fontFamily: 'DMSans_400Regular',
    maxWidth: 320,
    marginBottom: 28,
  },
  setupBox: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: 18,
    marginBottom: 28,
    gap: 12,
  },
  setupTitle: {
    color: colors.accent,
    fontSize: 12,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    fontFamily: 'DMSans_500Medium',
  },
  setupText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'DMSans_400Regular',
  },
  setupActions: {
    gap: 10,
    marginTop: 4,
  },
  metrics: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    marginBottom: 36,
    paddingVertical: 8,
  },
  metric: {
    alignItems: 'center',
    minWidth: 120,
  },
  metricDivider: {
    width: StyleSheet.hairlineWidth,
    height: 72,
    backgroundColor: colors.border,
  },
  emptyMetric: {
    width: 108,
    height: 108,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyScore: {
    color: colors.textMuted,
    fontSize: 34,
    fontFamily: 'CormorantGaramond_600SemiBold',
  },
  emptyLabel: {
    marginTop: 4,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
    fontFamily: 'DMSans_400Regular',
  },
  sectionLabel: {
    color: colors.textMuted,
    fontSize: 12,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    fontFamily: 'DMSans_500Medium',
    marginBottom: 12,
  },
  latestCard: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: 18,
    marginBottom: 28,
  },
  pressed: { opacity: 0.75 },
  latestTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  latestDate: {
    color: colors.textSecondary,
    fontSize: 13,
    textTransform: 'capitalize',
    fontFamily: 'DMSans_400Regular',
    flex: 1,
    paddingRight: 12,
  },
  latestScore: {
    fontSize: 28,
    fontFamily: 'CormorantGaramond_600SemiBold',
  },
  latestPreview: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 23,
    fontFamily: 'DMSans_400Regular',
  },
  latestEmpty: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: 22,
    marginBottom: 28,
  },
  latestEmptyText: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 23,
    fontFamily: 'DMSans_400Regular',
  },
  actions: {
    gap: 12,
  },
});
