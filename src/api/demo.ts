import { withinGeofence, type Coords } from '@/lib/geo';
import { participationStatus, type Attended } from '@/lib/participation';
import { eventPhase } from '@/lib/time';

import { ApiError, type LoginResponse, type UhpApi, type UhpEvent } from './types';

export const DEMO_EMAIL = 'student@example.edu';
export const DEMO_PASSWORD = 'demo-password';

const MIN = 60_000;
const DAY = 24 * 60 * MIN;

/**
 * An in-memory backend with the same rules as the real one, so the app runs with no server.
 * Dates are relative to `now()` so there is always an event happening right now.
 */
export function createDemoApi(now: () => Date = () => new Date()): UhpApi {
  const t0 = now().getTime();
  const at = (offsetMs: number) => new Date(t0 + offsetMs);
  const events: UhpEvent[] = [
    {
      id: 1,
      title: 'Honors Welcome Mixer',
      description: 'Meet fellow honors students and faculty over snacks.',
      requirement: 'UHP',
      location: 'Student Center, Room 101',
      startsAt: at(-10 * MIN),
      endsAt: at(2 * 60 * MIN),
      latitude: 37.3496,
      longitude: -121.939,
      radiusM: 250,
    },
    {
      id: 2,
      title: 'Community Garden Volunteer Day',
      description: 'Help prepare beds at the community garden. Gloves provided.',
      requirement: 'SJ',
      location: 'Community Garden',
      startsAt: at(3 * DAY),
      endsAt: at(3 * DAY + 3 * 60 * MIN),
      latitude: 37.3541,
      longitude: -121.9552,
      radiusM: 200,
    },
    {
      id: 3,
      title: 'Faculty Lecture: Ethics of AI',
      description: 'An evening lecture followed by Q&A.',
      requirement: 'UHP',
      location: 'Auditorium A',
      startsAt: at(10 * DAY),
      endsAt: at(10 * DAY + 2 * 60 * MIN),
      latitude: null,
      longitude: null,
      radiusM: 150,
    },
  ];
  const rsvps = new Set<number>();
  const attended = new Map<number, Attended>();
  let signedIn = false;

  const requireAuth = () => {
    if (!signedIn) throw new ApiError('Not signed in', 401);
  };
  const find = (id: number) => {
    const ev = events.find((e) => e.id === id);
    if (!ev) throw new ApiError('Event not found', 404);
    return ev;
  };

  return {
    async login(email, password): Promise<LoginResponse> {
      if (email.trim().toLowerCase() !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
        throw new ApiError('Invalid email or password.', 401);
      }
      signedIn = true;
      return { token: 'demo-token', user: { id: 1, email: DEMO_EMAIL, name: 'Demo Student' } };
    },
    async logout() {
      signedIn = false;
    },
    async events() {
      return events;
    },
    async participation() {
      requireAuth();
      return {
        requirements: participationStatus([...attended.values()], now()),
        rsvps: [...rsvps],
      };
    },
    async rsvp(id) {
      requireAuth();
      find(id);
      rsvps.add(id);
    },
    async signIn(id, coords: Coords) {
      requireAuth();
      const ev = find(id);
      if (eventPhase(ev, now()) !== 'open') {
        throw new ApiError('Sign-in is not open for this event.', 409);
      }
      if (!withinGeofence(ev, ev.radiusM, coords)) {
        throw new ApiError('You are too far from the event to sign in.', 403);
      }
      attended.set(id, { requirement: ev.requirement, title: ev.title, startsAt: ev.startsAt });
    },
  };
}
