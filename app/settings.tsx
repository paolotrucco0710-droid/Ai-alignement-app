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
import { colors } from '../src/theme/colors';

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState<string>(CONFIG.OPENROUTER_MODEL);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings().then((s) => {
      setApiKey(s.apiKey || '');
      setModel(s.model || CONFIG.OPENROUTER_MODEL);
    });
  }, []);

  async function onSave() {
    setSaving(true);
    try {
      await saveSettings({
        apiKey: apiKey.trim() || null,
        model: model.trim() || null,
      });
      Alert.alert(
        'Salvato',
        'Se la chiave in app è vuota, verrà usata quella in config.ts.'
      );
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
          OpenRouter alimenta l\'analisi. Puoi mettere la chiave qui oppure in{' '}
          <Text style={styles.mono}>config.ts</Text> prima di compilare l\'APK.
        </Text>

        <Text style={styles.label}>API Key OpenRouter</Text>
        <TextInput
          style={styles.input}
          value={apiKey}
          onChangeText={setApiKey}
          placeholder={CONFIG.OPENROUTER_API_KEY}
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
    marginBottom: 24,
  },
  mono: {
    color: colors.accent,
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
