import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

// Where the live database snapshot lives: localStorage on web, a JSON file in the app's documents on native.
const KEY = 'ziena-db.json';

export async function loadSnapshot(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return globalThis.localStorage?.getItem(KEY) ?? null;
    const f = new File(Paths.document, KEY);
    return f.exists ? await f.text() : null;
  } catch {
    return null;
  }
}

export async function saveSnapshot(json: string) {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(KEY, json);
    else new File(Paths.document, KEY).write(json);
  } catch (e) {
    console.warn('db: could not persist', e);
  }
}

export async function clearSnapshot() {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.removeItem(KEY);
    else {
      const f = new File(Paths.document, KEY);
      if (f.exists) f.delete();
    }
  } catch {}
}
