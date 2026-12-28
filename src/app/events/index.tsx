import { useRouter } from 'expo-router';
import { FlatList } from 'react-native';

import { EventCard } from '@/components/EventCard';
import { Body, ErrorState, Loading } from '@/components/ui';
import { useEvents, useNow, useParticipation } from '@/hooks';
import { eventPhase } from '@/lib/time';
import { spacing, useColors } from '@/theme';

export default function Events() {
  const router = useRouter();
  const c = useColors();
  const now = useNow();
  const events = useEvents();
  const participation = useParticipation();

  if (events.isPending) return <Loading />;
  if (events.isError) {
    return <ErrorState message={events.error.message} onRetry={() => void events.refetch()} />;
  }

  const upcoming = events.data.filter((e) => eventPhase(e, now) !== 'past');
  const rsvps = new Set(participation.data?.rsvps);

  return (
    <FlatList
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}
      data={upcoming}
      keyExtractor={(e) => String(e.id)}
      refreshing={events.isRefetching}
      onRefresh={() => void events.refetch()}
      ListEmptyComponent={<Body muted>No upcoming events right now.</Body>}
      renderItem={({ item }) => (
        <EventCard
          event={item}
          now={now}
          rsvped={rsvps.has(item.id)}
          onPress={() => router.push({ pathname: '/events/[id]', params: { id: String(item.id) } })}
        />
      )}
    />
  );
}
