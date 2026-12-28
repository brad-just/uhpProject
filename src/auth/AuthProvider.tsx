import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { UhpApi, User } from '@/api/types';

import { clearSession, loadSession, saveSession } from './session';
import { api, setToken, setUnauthorizedHandler } from './token';

type Status = 'loading' | 'signedOut' | 'signedIn' | 'guest';

interface AuthContextValue {
  status: Status;
  user: User | null;
  api: UhpApi;
  signIn(email: string, password: string): Promise<void>;
  continueAsGuest(): void;
  signOut(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<User | null>(null);

  const endSession = useCallback(async () => {
    setToken(null);
    setUser(null);
    setStatus('signedOut');
    queryClient.clear(); // never show one student's data to the next
    await clearSession();
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(() => void endSession());
    return () => setUnauthorizedHandler(null);
  }, [endSession]);

  useEffect(() => {
    let cancelled = false;
    void loadSession().then((session) => {
      if (cancelled) return;
      if (session) {
        setToken(session.token);
        setUser(session.user);
        setStatus('signedIn');
      } else {
        setStatus('signedOut');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      api,
      async signIn(email, password) {
        const res = await api.login(email.trim(), password);
        setToken(res.token);
        await saveSession(res);
        setUser(res.user);
        setStatus('signedIn');
      },
      continueAsGuest() {
        setStatus('guest');
      },
      async signOut() {
        await api.logout().catch(() => undefined); // best effort; the local session ends regardless
        await endSession();
      },
    }),
    [status, user, endSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
