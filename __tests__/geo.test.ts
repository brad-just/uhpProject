import { distanceMeters, withinGeofence } from '@/lib/geo';

const mission = { latitude: 37.3496, longitude: -121.939 };

describe('distanceMeters', () => {
  it('is zero for the same point', () => {
    expect(distanceMeters(mission, mission)).toBeCloseTo(0, 5);
  });

  it('matches a known distance (one degree of latitude is about 111.2 km)', () => {
    const d = distanceMeters({ latitude: 0, longitude: 0 }, { latitude: 1, longitude: 0 });
    expect(d).toBeGreaterThan(111_000);
    expect(d).toBeLessThan(111_400);
  });
});

describe('withinGeofence', () => {
  it('accepts a point inside the radius and rejects one outside', () => {
    const near = { latitude: 37.3497, longitude: -121.939 }; // ~11 m
    const far = { latitude: 37.36, longitude: -121.939 }; // ~1.1 km
    expect(withinGeofence(mission, 250, near)).toBe(true);
    expect(withinGeofence(mission, 250, far)).toBe(false);
  });

  it('skips the check for events without coordinates', () => {
    expect(
      withinGeofence({ latitude: null, longitude: null }, 100, { latitude: 1, longitude: 1 }),
    ).toBe(true);
  });
});
