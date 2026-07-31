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

  useEffect(() => {
    loadIdentity().then(setContent);
  }, []);

  async function onSave() {
    if (!content.trim()) {
      Alert.alert('Identità vuota', 'Serve un riferimento. Anche breve.');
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

  function onReset() {
    Alert.alert(
      'Ripristinare dal file?',
      'Sovrascrive l\'identità locale con WHO_I_WANT_TO_BECOME.md incluso nell\'app.',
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
          Questo è il tuo riferimento assoluto. Se lo cambi, le analisi successive si adattano.
        </Text>
        <TextInput
          style={styles.input}
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
          placeholderTextColor={colors.textMuted}
        />
        <View style={styles.actions}>
          <PrimaryButton title="Salva identità" onPress={onSave} disabled={saving} />
          <PrimaryButton title="Ripristina da file" onPress={onReset} variant="ghost" />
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
