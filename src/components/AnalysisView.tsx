import { StyleSheet, Text, View } from 'react-native';
import type { Analysis } from '../db/types';
import { colors } from '../theme/colors';
import { FadeIn } from './FadeIn';
import { ScoreRing } from './ScoreRing';
import { Section } from './Section';
import { formatDayLabel } from '../db/database';

type Props = {
  analysis: Analysis;
};

export function AnalysisView({ analysis }: Props) {
  return (
    <View style={styles.container}>
      <FadeIn>
        <Text style={styles.date}>{formatDayLabel(analysis.dayKey)}</Text>
      </FadeIn>

      <FadeIn delay={80} style={styles.scoreBlock}>
        <ScoreRing score={analysis.alignmentScore} label="Alignment" size={148} stroke={9} />
        <Text style={styles.rationale}>{analysis.scoreRationale}</Text>
      </FadeIn>

      <Section title="Analisi" delay={160}>
        <Text style={styles.body}>{analysis.analysis}</Text>
      </Section>

      <Section title="Azioni più coerenti" delay={220} accent={colors.align}>
        {analysis.alignedActions.length === 0 ? (
          <Text style={styles.empty}>Nessuna azione nettamente coerente emersa.</Text>
        ) : (
          analysis.alignedActions.map((item, i) => (
            <View key={`a-${i}`} style={styles.bulletRow}>
              <View style={[styles.dot, { backgroundColor: colors.align }]} />
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))
        )}
      </Section>

      <Section title="Azioni meno coerenti" delay={280} accent={colors.misalign}>
        {analysis.misalignedActions.length === 0 ? (
          <Text style={styles.empty}>Nessuna azione nettamente incoerente emersa.</Text>
        ) : (
          analysis.misalignedActions.map((item, i) => (
            <View key={`m-${i}`} style={styles.bulletRow}>
              <View style={[styles.dot, { backgroundColor: colors.misalign }]} />
              <Text style={styles.bulletText}>{item}</Text>
            </View>
          ))
        )}
      </Section>

      <Section title="Punto cieco" delay={340}>
        <Text style={styles.body}>{analysis.blindSpot}</Text>
      </Section>

      <Section title="Effetto composto" delay={400}>
        <View style={styles.compoundBlock}>
          <Text style={styles.compoundLabel}>1 mese</Text>
          <Text style={styles.body}>{analysis.compoundOneMonth}</Text>
        </View>
        <View style={styles.compoundBlock}>
          <Text style={styles.compoundLabel}>1 anno</Text>
          <Text style={styles.body}>{analysis.compoundOneYear}</Text>
        </View>
        <View style={styles.compoundBlock}>
          <Text style={styles.compoundLabel}>5 anni</Text>
          <Text style={styles.body}>{analysis.compoundFiveYears}</Text>
        </View>
      </Section>

      <Section title="Priorità assoluta di domani" delay={460} accent={colors.accent}>
        <Text style={styles.priority}>{analysis.tomorrowPriority}</Text>
      </Section>

      <Section title="Domanda finale" delay={520}>
        <Text style={styles.question}>{analysis.finalQuestion}</Text>
      </Section>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
  date: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: 'DMSans_400Regular',
    textTransform: 'capitalize',
    marginBottom: 20,
  },
  scoreBlock: {
    alignItems: 'center',
    marginBottom: 36,
    gap: 18,
  },
  rationale: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    fontFamily: 'DMSans_400Regular',
    paddingHorizontal: 8,
  },
  body: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 26,
    fontFamily: 'DMSans_400Regular',
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    fontStyle: 'italic',
    fontFamily: 'DMSans_400Regular',
  },
  bulletRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 9,
  },
  bulletText: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    lineHeight: 24,
    fontFamily: 'DMSans_400Regular',
  },
  compoundBlock: {
    gap: 6,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
  },
  compoundLabel: {
    color: colors.accent,
    fontSize: 12,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    fontFamily: 'DMSans_500Medium',
  },
  priority: {
    color: colors.text,
    fontSize: 20,
    lineHeight: 30,
    fontFamily: 'CormorantGaramond_600SemiBold',
  },
  question: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 28,
    fontFamily: 'CormorantGaramond_500Medium',
    fontStyle: 'italic',
  },
});
