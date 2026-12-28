import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { useAuth } from '@/auth/AuthProvider';

/** Current time, refreshed so "open now" / "past" labels stay correct while a screen is open. */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function useEvents() {
  const { api } = useAuth();
  return useQuery({
    queryKey: ['events'],
    queryFn: async () =>
      (await api.events()).sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime()),
  });
}

export function useParticipation() {
  const { api, status } = useAuth();
  return useQuery({
    queryKey: ['participation'],
    queryFn: () => api.participation(),
    enabled: status === 'signedIn',
  });
}
