/**
 * ALIGN — Configurazione opzionale (build-time)
 *
 * Uso consigliato: installa l'APK e configura tutto DENTRO l'app:
 * - Impostazioni → API Key OpenRouter
 * - Identità → importa/incolla WHO_I_WANT_TO_BECOME.md
 *
 * Questo file è solo un fallback opzionale se vuoi hardcodare la chiave
 * prima di ricompilare. Lascia il placeholder se configuri in-app.
 *
 * Ottieni una chiave su: https://openrouter.ai/keys
 */

export const CONFIG = {
  /** Opzionale: puoi lasciarlo così e inserire la chiave in Impostazioni */
  OPENROUTER_API_KEY: 'YOUR_OPENROUTER_API_KEY_HERE',

  /**
   * Modello consigliato: lucido, onesto, capace di ragionamento strutturato.
   * Alternative: 'anthropic/claude-sonnet-4', 'openai/gpt-4.1', 'google/gemini-2.5-pro'
   */
  OPENROUTER_MODEL: 'anthropic/claude-sonnet-4',

  /** URL base OpenRouter (non modificare) */
  OPENROUTER_BASE_URL: 'https://openrouter.ai/api/v1',
} as const;
