import { eventPhase } from '@/lib/time';

const start = new Date('2026-03-10T18:00:00Z');
const end = new Date('2026-03-10T20:00:00Z');
const ev = { startsAt: start, endsAt: end };
const at = (iso: string) => new Date(iso);

describe('eventPhase', () => {
  it('is upcoming before the early window', () => {
    expect(eventPhase(ev, at('2026-03-10T17:44:00Z'))).toBe('upcoming');
  });
  it('opens 15 minutes before the start', () => {
    expect(eventPhase(ev, at('2026-03-10T17:45:00Z'))).toBe('open');
  });
  it('stays open until the end, inclusive', () => {
    expect(eventPhase(ev, at('2026-03-10T20:00:00Z'))).toBe('open');
  });
  it('is past after the end', () => {
    expect(eventPhase(ev, at('2026-03-10T20:00:01Z'))).toBe('past');
  });
  it('honours a custom early window', () => {
    expect(eventPhase(ev, at('2026-03-10T17:00:00Z'), 60)).toBe('open');
  });
});
