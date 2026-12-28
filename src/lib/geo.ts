/** Geofence helpers. The server is authoritative; the app only uses these to give quick feedback. */

const EARTH_RADIUS_M = 6_371_000;

export interface Coords {
  latitude: number;
  longitude: number;
}

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in metres between two points (haversine). */
export function distanceMeters(a: Coords, b: Coords): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** True if the event has no geofence, or `point` lies within `radiusM` of it. */
export function withinGeofence(
  center: { latitude: number | null; longitude: number | null },
  radiusM: number,
  point: Coords,
): boolean {
  if (center.latitude === null || center.longitude === null) return true;
  return (
    distanceMeters({ latitude: center.latitude, longitude: center.longitude }, point) <= radiusM
  );
}
