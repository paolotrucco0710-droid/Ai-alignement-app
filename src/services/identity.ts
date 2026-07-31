import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import { getIdentity, setIdentity } from '../db/database';

// Bundled markdown — edit WHO_I_WANT_TO_BECOME.md at project root.
// On first launch it seeds the local identity store.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const identityAsset = require('../../WHO_I_WANT_TO_BECOME.md');

async function readBundledIdentity(): Promise<string> {
  const asset = Asset.fromModule(identityAsset);
  await asset.downloadAsync();
  if (!asset.localUri) {
    throw new Error('Impossibile caricare WHO_I_WANT_TO_BECOME.md');
  }
  return FileSystem.readAsStringAsync(asset.localUri);
}

/**
 * Ensures identity exists in DB.
 * First launch: seed from WHO_I_WANT_TO_BECOME.md
 * Later: always use DB content (editable in-app).
 */
export async function ensureIdentityLoaded(): Promise<string> {
  const existing = await getIdentity();
  if (existing && existing.trim().length > 0) {
    return existing;
  }
  const bundled = await readBundledIdentity();
  await setIdentity(bundled);
  return bundled;
}

export async function loadIdentity(): Promise<string> {
  return ensureIdentityLoaded();
}

export async function updateIdentity(content: string): Promise<void> {
  await setIdentity(content.trim());
}

/** Re-import the bundled markdown file into the app (overwrites local identity). */
export async function resetIdentityFromBundledFile(): Promise<string> {
  const bundled = await readBundledIdentity();
  await setIdentity(bundled);
  return bundled;
}
