import { Pressable, Text, View } from 'react-native';

import type { UhpEvent } from '@/api/types';
import { REQUIREMENT_LABEL } from '@/lib/participation';
import { eventPhase, formatEventTime } from '@/lib/time';
import { useColors } from '@/theme';

import { Badge, Body, Card } from './ui';

interface Props {
  event: UhpEvent;
  now: Date;
  rsvped?: boolean;
  onPress: () => void;
}

export function EventCard({ event, now, rsvped, onPress }: Props) {
  const c = useColors();
  const phase = eventPhase(event, now);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, ${formatEventTime(event)}`}
      onPress={onPress}
    >
      <Card>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Badge label={REQUIREMENT_LABEL[event.requirement]} tone="primary" />
          {phase === 'open' ? <Badge label="Open now" tone="success" /> : null}
          {rsvped ? <Badge label="RSVP’d" tone="muted" /> : null}
        </View>
        <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{event.title}</Text>
        <Body muted>{formatEventTime(event)}</Body>
        {event.location ? <Body muted>{event.location}</Body> : null}
      </Card>
    </Pressable>
  );
}
