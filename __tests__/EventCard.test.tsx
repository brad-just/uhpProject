import { fireEvent, render, screen } from '@testing-library/react-native';

import type { UhpEvent } from '@/api/types';
import { EventCard } from '@/components/EventCard';

const event: UhpEvent = {
  id: 1,
  title: 'Honors Welcome Mixer',
  description: '',
  requirement: 'UHP',
  location: 'Student Center',
  startsAt: new Date('2026-11-15T19:00:00Z'),
  endsAt: new Date('2026-11-15T21:00:00Z'),
  latitude: null,
  longitude: null,
  radiusM: 150,
};

describe('EventCard', () => {
  it('shows an "Open now" badge while sign-in is open and handles presses', async () => {
    const onPress = jest.fn();
    await render(
      <EventCard event={event} now={new Date('2026-11-15T19:30:00Z')} onPress={onPress} />,
    );
    expect(screen.getByText('Open now')).toBeTruthy();
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalled();
  });

  it('shows the RSVP badge and no "Open now" for a future event', async () => {
    await render(
      <EventCard event={event} now={new Date('2026-11-01T00:00:00Z')} rsvped onPress={() => {}} />,
    );
    expect(screen.queryByText('Open now')).toBeNull();
    expect(screen.getByText('RSVP’d')).toBeTruthy();
  });
});
