# Architecture

## Sign-in flow

```mermaid
sequenceDiagram
  participant U as Student
  participant A as App
  participant S as Server
  U->>A: Open event (sign-in open)
  A->>A: Ask for location permission (when in use)
  A->>S: POST /api/v1/events/{id}/sign-in {latitude, longitude} + Bearer token
  S->>S: valid token? window open? within geofence?
  S-->>A: 200 / 401 / 403 / 409 (+ {error})
  A->>S: refetch GET /api/v1/me/participation
  A-->>U: signed in, or the server's reason it was refused
```

## Business rules

The rules live on the server; `src/lib` mirrors them for UI decisions and for the demo backend.

- **Academic year**: 1 Aug to 31 Jul.
- **Status**: complete when the student attended at least one `UHP` and one `SJ` event that started in
  the current academic year.
- **Sign-in window**: from 15 minutes before the start until the end of the event. Outside it the app
  shows RSVP (before) or "ended" (after) instead of a sign-in button.
- **Geofence**: within the event's `radiusM` of its coordinates; events without coordinates skip it.

## State

| What                         | Where                                                          |
| ---------------------------- | -------------------------------------------------------------- |
| Session token and user       | OS keychain/keystore (`expo-secure-store`), mirrored in memory |
| Events, participation, RSVPs | TanStack Query cache (cleared on sign-out)                     |
| Form fields, messages        | Component state                                                |

Modes: `signedOut`, `signedIn`, and `guest` (can browse events, cannot RSVP or sign in).

## Layout

```
src/app/        routes (Expo Router)       src/lib/    pure rules, unit-tested
src/api/        client, demo, schemas      src/auth/   session + provider
src/components/ shared UI                  __tests__/  jest suite
```
