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
import { CONFIG } from '../config';
import { PrimaryButton } from '../src/components/PrimaryButton';
import { getSettings, saveSettings } from '../src/db/database';
import { isPlaceholderApiKey } from '../src/services/setup';
import { colors } from '../src/theme/colors';

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState<string>(CONFIG.OPENROUTER_MODEL);
  const [saving, setSaving] = useState(false);
  const [configured, setConfigured] = useState(false);

  useEffect(() => {
    getSettings().then((s) => {
      setApiKey(s.apiKey || '');
      setModel(s.model || CONFIG.OPENROUTER_MODEL);
      setConfigured(!isPlaceholderApiKey(s.apiKey));
    });
  }, []);

  async function onSave() {
    const trimmed = apiKey.trim();
    if (isPlaceholderApiKey(trimmed)) {
      Alert.alert(
        'API Key mancante',
        'Incolla qui la tua chiave OpenRouter (inizia con sk-or-...).'
      );
      return;
    }
    setSaving(true);
    try {
      await saveSettings({
        apiKey: trimmed,
        model: model.trim() || CONFIG.OPENROUTER_MODEL,
      });
      setConfigured(true);
      Alert.alert('Salvato', 'Puoi analizzare le giornate. Non serve ricompilare l\'app.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.intro}>
          Inserisci la chiave qui, dopo aver installato l\'APK. Non serve ricompilare nulla.
          Ottienila su openrouter.ai/keys
        </Text>

        <View style={styles.statusRow}>
          <View
            style={[styles.dot, { backgroundColor: configured ? colors.align : colors.misalign }]}
          />
          <Text style={styles.statusText}>
            {configured ? 'API Key configurata' : 'API Key non ancora inserita'}
          </Text>
        </View>

        <Text style={styles.label}>API Key OpenRouter</Text>
        <TextInput
          style={styles.input}
          value={apiKey}
          onChangeText={setApiKey}
          placeholder="sk-or-v1-..."
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
        />

        <Text style={styles.label}>Modello</Text>
        <TextInput
          style={styles.input}
          value={model}
          onChangeText={setModel}
          placeholder={CONFIG.OPENROUTER_MODEL}
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.hint}>
          Consigliato: anthropic/claude-sonnet-4 — lucido e diretto.
        </Text>

        <View style={styles.actions}>
          <PrimaryButton title="Salva impostazioni" onPress={onSave} disabled={saving} />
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
    marginBottom: 18,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    color: colors.text,
    fontSize: 14,
    fontFamily: 'DMSans_500Medium',
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    fontFamily: 'DMSans_500Medium',
    marginBottom: 8,
  },
  input: {
    color: colors.text,
    fontSize: 15,
    fontFamily: 'DMSans_400Regular',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    paddingVertical: 12,
    marginBottom: 22,
  },
  hint: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    fontFamily: 'DMSans_400Regular',
    marginBottom: 28,
  },
  actions: { gap: 10 },
});
