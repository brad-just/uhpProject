import { academicYearBounds, isFullyComplete, participationStatus } from '@/lib/participation';

describe('academicYearBounds', () => {
  it('starts on 1 Aug of the same year from August on', () => {
    const { start, end } = academicYearBounds(new Date(2026, 7, 1));
    expect(start).toEqual(new Date(2026, 7, 1));
    expect(end).toEqual(new Date(2027, 7, 1));
  });
  it('starts on 1 Aug of the previous year before August', () => {
    const { start } = academicYearBounds(new Date(2027, 6, 31));
    expect(start).toEqual(new Date(2026, 7, 1));
  });
});

describe('participationStatus', () => {
  const now = new Date(2026, 10, 15);

  it('reports both requirements incomplete with no attendance', () => {
    const s = participationStatus([], now);
    expect(s.map((r) => r.complete)).toEqual([false, false]);
    expect(isFullyComplete(s)).toBe(false);
  });

  it('counts events in the current academic year only', () => {
    const s = participationStatus(
      [
        { requirement: 'UHP', title: 'Last year', startsAt: new Date(2026, 6, 30) },
        { requirement: 'SJ', title: 'This year', startsAt: new Date(2026, 8, 20) },
      ],
      now,
    );
    expect(s[0]).toMatchObject({ requirement: 'UHP', complete: false });
    expect(s[1]).toMatchObject({ requirement: 'SJ', complete: true, eventTitle: 'This year' });
  });

  it('is fully complete with one of each, using the latest match', () => {
    const s = participationStatus(
      [
        { requirement: 'UHP', title: 'Early', startsAt: new Date(2026, 8, 1) },
        { requirement: 'UHP', title: 'Late', startsAt: new Date(2026, 9, 1) },
        { requirement: 'SJ', title: 'Garden', startsAt: new Date(2026, 9, 5) },
      ],
      now,
    );
    expect(isFullyComplete(s)).toBe(true);
    expect(s[0]?.eventTitle).toBe('Late');
  });
});
