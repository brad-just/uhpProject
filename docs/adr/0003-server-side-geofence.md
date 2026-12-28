# 3. Decide the location check on the server

**Status:** accepted

## Context

The original app computed "is the user close enough" on the phone (a flat lat/lon distance) and then
reported attendance with a client-supplied email.

## Decision

The app only reports coordinates. The server checks the sign-in window and the haversine distance
against the event's geofence. `src/lib/geo.ts` and `time.ts` duplicate the rules for UI decisions
only (for example, which button to show).

## Consequences

Casual bypasses are gone and the rules stay in one authoritative place. Coordinates remain
self-reported and can be spoofed, which is documented in `docs/security.md`.
