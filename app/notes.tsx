import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PrimaryButton } from '../src/components/PrimaryButton';
import {
  formatDayLabel,
  formatTime,
  getNotesForDay,
  localDayKey,
} from '../src/db/database';
import type { Note } from '../src/db/types';
import { colors } from '../src/theme/colors';

export default function NotesScreen() {
  const router = useRouter();
  const dayKey = localDayKey();
  const [notes, setNotes] = useState<Note[]>([]);

  const load = useCallback(async () => {
    setNotes(await getNotesForDay(dayKey));
  }, [dayKey]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <View style={styles.root}>
      <Text style={styles.date}>{formatDayLabel(dayKey)}</Text>
      <Text style={styles.hint}>Le note restano modificabili per tutta la giornata.</Text>

      <FlatList
        data={notes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Nessuna nota. Scrivi qualcosa di vero, anche breve.</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({ pathname: '/note-editor', params: { id: String(item.id) } })
            }
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.time}>{formatTime(item.createdAt)}</Text>
            <Text style={styles.content}>{item.content}</Text>
          </Pressable>
        )}
      />

      <View style={styles.footer}>
        <PrimaryButton title="Nuova nota" onPress={() => router.push('/note-editor')} />
        <PrimaryButton
          title="Analizza la mia giornata"
          onPress={() => router.push('/analyze')}
          variant="ghost"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  date: {
    color: colors.text,
    fontSize: 22,
    fontFamily: 'CormorantGaramond_600SemiBold',
    textTransform: 'capitalize',
    marginBottom: 6,
  },
  hint: {
    color: colors.textMuted,
    fontSize: 13,
    fontFamily: 'DMSans_400Regular',
    marginBottom: 18,
  },
  list: {
    paddingBottom: 24,
    flexGrow: 1,
  },
  empty: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 23,
    fontFamily: 'DMSans_400Regular',
    marginTop: 24,
  },
  row: {
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSubtle,
    gap: 6,
  },
  time: {
    color: colors.accent,
    fontSize: 12,
    letterSpacing: 1,
    fontFamily: 'DMSans_500Medium',
  },
  content: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'DMSans_400Regular',
  },
  footer: {
    gap: 10,
    paddingBottom: 24,
    paddingTop: 8,
  },
});
