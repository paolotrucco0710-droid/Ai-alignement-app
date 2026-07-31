import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton } from '../src/components/PrimaryButton';
import {
  createNote,
  deleteNote,
  formatTime,
  getNoteById,
  updateNote,
} from '../src/db/database';
import { colors } from '../src/theme/colors';

export default function NoteEditorScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const noteId = params.id ? Number(params.id) : null;
  const isEdit = Number.isFinite(noteId) && noteId != null;

  const [content, setContent] = useState('');
  const [meta, setMeta] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit || noteId == null) return;
    getNoteById(noteId).then((note) => {
      if (!note) {
        Alert.alert('Nota non trovata');
        router.back();
        return;
      }
      setContent(note.content);
      setMeta(`${formatTime(note.createdAt)} · modificabile`);
    });
  }, [isEdit, noteId, router]);

  async function onSave() {
    const trimmed = content.trim();
    if (!trimmed) {
      Alert.alert('Scrivi qualcosa', 'Una nota vuota non ha senso qui.');
      return;
    }
    setSaving(true);
    try {
      if (isEdit && noteId != null) {
        await updateNote(noteId, trimmed);
      } else {
        await createNote(trimmed);
      }
      router.back();
    } finally {
      setSaving(false);
    }
  }

  function onDelete() {
    if (!isEdit || noteId == null) return;
    Alert.alert('Eliminare questa nota?', 'L\'azione non si può annullare.', [
      { text: 'Annulla', style: 'cancel' },
      {
        text: 'Elimina',
        style: 'destructive',
        onPress: async () => {
          await deleteNote(noteId);
          router.back();
        },
      },
    ]);
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.body}>
        {meta ? <Text style={styles.meta}>{meta}</Text> : null}
        <TextInput
          style={styles.input}
          value={content}
          onChangeText={setContent}
          placeholder="Es. Ho lavorato 3 ore su Mentis."
          placeholderTextColor={colors.textMuted}
          multiline
          autoFocus
          textAlignVertical="top"
        />
      </View>
      <View style={styles.footer}>
        <PrimaryButton title={isEdit ? 'Salva' : 'Aggiungi nota'} onPress={onSave} disabled={saving} />
        {isEdit ? (
          <PrimaryButton title="Elimina" onPress={onDelete} variant="danger" />
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 24,
  },
  body: {
    flex: 1,
    paddingTop: 8,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 12,
    fontFamily: 'DMSans_400Regular',
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 20,
    lineHeight: 30,
    fontFamily: 'CormorantGaramond_500Medium',
    padding: 0,
  },
  footer: {
    gap: 10,
    paddingBottom: 28,
    paddingTop: 12,
  },
});
