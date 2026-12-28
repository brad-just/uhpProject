import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { ApiError } from '@/api/types';
import { useAuth } from '@/auth/AuthProvider';
import { Badge, Body, Button, Card, ErrorState, Heading, Loading, Screen } from '@/components/ui';
import { useEvents, useNow, useParticipation } from '@/hooks';
import { REQUIREMENT_LABEL } from '@/lib/participation';
import { eventPhase, formatEventTime } from '@/lib/time';
import { useColors } from '@/theme';

export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { api, status } = useAuth();
  const queryClient = useQueryClient();
  const c = useColors();
  const now = useNow(15_000);
  const events = useEvents();
  const participation = useParticipation();
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const rsvp = useMutation({
    mutationFn: (eventId: number) => api.rsvp(eventId),
    onSuccess: () => {
      setMessage({ text: 'See you there! You are on the RSVP list.', ok: true });
      void queryClient.invalidateQueries({ queryKey: ['participation'] });
    },
    onError: (e) => setMessage({ text: e.message, ok: false }),
  });

  const signIn = useMutation({
    mutationFn: async (eventId: number) => {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        throw new ApiError('Location permission is needed to confirm you are at the event.', null);
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      // The server decides whether this is close enough; the app only reports where you are.
      await api.signIn(eventId, {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    },
    onSuccess: () => {
      setMessage({ text: 'You are signed in. Your participation status is updated.', ok: true });
      void queryClient.invalidateQueries({ queryKey: ['participation'] });
    },
    onError: (e) => setMessage({ text: e.message, ok: false }),
  });

  if (events.isPending) return <Loading />;
  if (events.isError)
    return <ErrorState message={events.error.message} onRetry={() => void events.refetch()} />;
  const event = events.data.find((e) => String(e.id) === id);
  if (!event) return <ErrorState message="This event could not be found." />;

  const phase = eventPhase(event, now);
  const rsvped = participation.data?.rsvps.includes(event.id) ?? false;

  return (
    <Screen>
      <Badge label={REQUIREMENT_LABEL[event.requirement]} tone="primary" />
      <Heading>{event.title}</Heading>
      <Body muted>{formatEventTime(event)}</Body>
      {event.location ? <Body muted>{event.location}</Body> : null}
      {event.description ? <Body>{event.description}</Body> : null}

      {status === 'guest' ? (
        <Card>
          <Body>Sign in with your honors account to RSVP or sign in to events.</Body>
        </Card>
      ) : phase === 'open' ? (
        <>
          <Body muted>
            Make sure location services are on and that you are at the event. You can’t sign in from
            elsewhere.
          </Body>
          <Button
            title="Sign in to this event"
            loading={signIn.isPending}
            onPress={() => signIn.mutate(event.id)}
          />
        </>
      ) : phase === 'upcoming' ? (
        <>
          <Body muted>
            RSVP to let us know you’re coming. You still need to sign in at the event to get credit.
          </Body>
          <Button
            title={rsvped ? 'RSVP’d' : 'RSVP'}
            disabled={rsvped}
            loading={rsvp.isPending}
            onPress={() => rsvp.mutate(event.id)}
          />
        </>
      ) : (
        <Body muted>This event has ended.</Body>
      )}

      {message ? (
        <Text
          accessibilityRole="alert"
          style={{ color: message.ok ? c.success : c.danger, fontSize: 16 }}
        >
          {message.text}
        </Text>
      ) : null}
    </Screen>
  );
}
