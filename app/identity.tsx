import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PrimaryButton } from '../src/components/PrimaryButton';
import {
  loadIdentity,
  resetIdentityFromBundledFile,
  updateIdentity,
} from '../src/services/identity';
import { colors } from '../src/theme/colors';

export default function IdentityScreen() {
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    loadIdentity().then(setContent);
  }, []);

  async function onSave() {
    if (!content.trim()) {
      Alert.alert('Identità vuota', 'Incolla o importa il tuo Markdown.');
      return;
    }
    setSaving(true);
    try {
      await updateIdentity(content);
      Alert.alert('Salvata', 'Le analisi future useranno questa identità.');
    } finally {
      setSaving(false);
    }
  }

  async function onImportFile() {
    try {
      setImporting(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'text/markdown',
          'text/plain',
          'text/*',
          'application/octet-stream',
          '*/*',
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets?.[0]) return;

      const asset = result.assets[0];
      const name = (asset.name || '').toLowerCase();
      if (name && !name.endsWith('.md') && !name.endsWith('.txt') && !name.endsWith('.markdown')) {
        Alert.alert(
          'File insolito',
          'Di solito si importa un .md. Vuoi comunque caricarlo?',
          [
            { text: 'Annulla', style: 'cancel' },
            {
              text: 'Carica',
              onPress: async () => {
                const text = await FileSystem.readAsStringAsync(asset.uri);
                setContent(text);
              },
            },
          ]
        );
        return;
      }

      const text = await FileSystem.readAsStringAsync(asset.uri);
      if (!text.trim()) {
        Alert.alert('File vuoto', 'Il file non contiene testo.');
        return;
      }
      setContent(text);
      Alert.alert(
        'File caricato',
        'Rivedi il testo e premi Salva identità per usarlo nelle analisi.'
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Import fallito';
      Alert.alert('Errore import', message);
    } finally {
      setImporting(false);
    }
  }

  function onReset() {
    Alert.alert(
      'Ripristinare il template?',
      'Sostituisce il testo attuale con il modello iniziale incluso nell\'app.',
      [
        { text: 'Annulla', style: 'cancel' },
        {
          text: 'Ripristina',
          onPress: async () => {
            const bundled = await resetIdentityFromBundledFile();
            setContent(bundled);
          },
        },
      ]
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>
          Qui inserisci il contenuto di WHO_I_WANT_TO_BECOME.md. Puoi importare il file dal
          telefono oppure incollare il testo. Dopo il salvataggio, le analisi si adattano.
        </Text>

        <View style={styles.topActions}>
          <PrimaryButton
            title={importing ? 'Importazione…' : 'Importa file .md'}
            onPress={onImportFile}
            disabled={importing}
          />
        </View>

        <TextInput
          style={styles.input}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
          placeholder="# Chi voglio diventare&#10;&#10;Incolla qui il tuo Markdown…"
          placeholderTextColor={colors.textMuted}
        />
        <View style={styles.actions}>
          <PrimaryButton title="Salva identità" onPress={onSave} disabled={saving} />
          <PrimaryButton title="Ripristina template" onPress={onReset} variant="ghost" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 40 },
  intro: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    fontFamily: 'DMSans_400Regular',
    marginBottom: 16,
  },
  topActions: {
    marginBottom: 16,
  },
  input: {
    minHeight: 420,
    color: colors.text,
    fontSize: 15,
    lineHeight: 24,
    fontFamily: 'DMSans_400Regular',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: 16,
    marginBottom: 20,
  },
  actions: { gap: 10 },
});
