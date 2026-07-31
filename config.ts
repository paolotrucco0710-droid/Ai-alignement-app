/**
 * ALIGN — Configurazione personale
 *
 * 1. Inserisci la tua API Key OpenRouter
 * 2. (Opzionale) Scegli il modello
 * 3. Ricompila l'APK
 *
 * Puoi anche impostare/sovrascrivere la chiave dall'app (Impostazioni).
 * Ottieni una chiave su: https://openrouter.ai/keys
 */

export const CONFIG = {
  /** La tua API Key OpenRouter */
  OPENROUTER_API_KEY: 'YOUR_OPENROUTER_API_KEY_HERE',

  /**
   * Modello consigliato: lucido, onesto, capace di ragionamento strutturato.
   * Alternative: 'anthropic/claude-sonnet-4', 'openai/gpt-4.1', 'google/gemini-2.5-pro'
   */
  OPENROUTER_MODEL: 'anthropic/claude-sonnet-4',

  /** URL base OpenRouter (non modificare) */
  OPENROUTER_BASE_URL: 'https://openrouter.ai/api/v1',
} as const;
