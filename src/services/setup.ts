import { CONFIG } from '../../config';
import { getSettings } from '../db/database';
import { loadIdentity } from './identity';

export type SetupStatus = {
  hasApiKey: boolean;
  hasCustomIdentity: boolean;
};

export async function getSetupStatus(): Promise<SetupStatus> {
  const settings = await getSettings();
  const key = (settings.apiKey || CONFIG.OPENROUTER_API_KEY || '').trim();
  const hasApiKey = Boolean(key) && key !== 'YOUR_OPENROUTER_API_KEY_HERE';

  const identity = await loadIdentity();
  // Consider "configured" once the user has saved something (even if still the template).
  // We only flag missing identity if empty.
  const hasCustomIdentity = identity.trim().length > 0;

  return { hasApiKey, hasCustomIdentity };
}

export function isPlaceholderApiKey(value: string | null | undefined): boolean {
  const key = (value || '').trim();
  return !key || key === 'YOUR_OPENROUTER_API_KEY_HERE';
}
