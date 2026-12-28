import * as SecureStore from 'expo-secure-store';
import { z } from 'zod';

import { userSchema, type User } from '@/api/types';

const KEY = 'uhp.session';

const storedSchema = z.object({ token: z.string().min(1), user: userSchema });
export type Session = { token: string; user: User };

/** The token lives in the OS keychain/keystore, never in plain AsyncStorage. */
export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return null;
    const parsed = storedSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function saveSession(session: Session): Promise<void> {
  await SecureStore.setItemAsync(KEY, JSON.stringify(session));
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY);
}
