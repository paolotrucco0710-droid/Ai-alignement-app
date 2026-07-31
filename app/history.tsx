import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatDayLabel, getAllAnalyses } from '../src/db/database';
import type { Analysis } from '../src/db/types';
import { colors, scoreColor } from '../src/theme/colors';

export default function HistoryScreen() {
  const router = useRouter();
  const [items, setItems] = useState<Analysis[]>([]);

  useFocusEffect(
    useCallback(() => {
      getAllAnalyses().then(setItems);
    }, [])
  );

  return (
    <View style={styles.root}>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Lo storico è vuoto. Torna stasera.</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/analysis/${item.id}`)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
          >
            <View style={styles.rowTop}>
              <Text style={styles.date}>{formatDayLabel(item.dayKey)}</Text>
              <Text style={[styles.score, { color: scoreColor(item.alignmentScore) }]}>
                {item.alignmentScore}
              </Text>
            </View>
            <Text style={styles.preview} numberOfLines={2}>
              {item.tomorrowPriority}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  list: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 40 },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    marginTop: 40,
    fontFamily: 'DMSans_400Regular',
  },
  row: {
    paddingVertical: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
    gap: 8,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  date: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 13,
    textTransform: 'capitalize',
    fontFamily: 'DMSans_400Regular',
  },
  score: {
    fontSize: 26,
    fontFamily: 'CormorantGaramond_600SemiBold',
  },
  preview: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'DMSans_400Regular',
  },
});
