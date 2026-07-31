import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { FadeIn } from './FadeIn';

type Props = {
  title: string;
  delay?: number;
  children: ReactNode;
  accent?: string;
};

export function Section({ title, delay = 0, children, accent }: Props) {
  return (
    <FadeIn delay={delay} style={styles.wrap}>
      <View style={styles.header}>
        <View style={[styles.bar, accent ? { backgroundColor: accent } : null]} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.body}>{children}</View>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  bar: {
    width: 3,
    height: 14,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  title: {
    color: colors.textSecondary,
    fontSize: 12,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    fontFamily: 'DMSans_500Medium',
  },
  body: {
    gap: 10,
  },
});
