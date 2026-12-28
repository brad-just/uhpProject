/** Event timing rules. These mirror the web app's backend (`Event.sign_in_open`). */

export const SIGN_IN_EARLY_MINUTES = 15;

export type EventPhase = 'upcoming' | 'open' | 'past';

interface Timed {
  startsAt: Date;
  endsAt: Date;
}

/**
 * `open`: sign-in is possible (from `earlyMinutes` before the start until the end).
 * `upcoming`: not yet open (RSVP instead). `past`: over.
 */
export function eventPhase(
  event: Timed,
  now: Date,
  earlyMinutes: number = SIGN_IN_EARLY_MINUTES,
): EventPhase {
  const opensAt = event.startsAt.getTime() - earlyMinutes * 60_000;
  if (now.getTime() > event.endsAt.getTime()) return 'past';
  return now.getTime() >= opensAt ? 'open' : 'upcoming';
}

export function formatEventTime(event: Timed, locale?: string): string {
  const day = event.startsAt.toLocaleDateString(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const time = (d: Date) => d.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });
  return `${day}, ${time(event.startsAt)} – ${time(event.endsAt)}`;
}
