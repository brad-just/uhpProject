# SCU Honors Mobile App

A React Native (Expo) app for a university honors program. Students browse upcoming events, RSVP,
**sign in to events from their phone (location-verified)**, and see whether they have met the yearly
requirement: one _UHP_ event and one _Social Justice_ event.

This is the companion to the web app (`uhpWebApp`). I wrote the first version in 2019 as an
undergraduate: Expo SDK 30, class components, and a PHP backend that is long gone. This repo is the
same idea, modernized: TypeScript, current Expo, a typed API layer, tests and CI. See
[What changed](#what-changed-since-2019).

## Quick start

Requires [Node 22](https://nodejs.org/) (`nvm use` reads `.nvmrc`) and the
[Expo Go](https://expo.dev/go) app on a phone, or an iOS simulator / Android emulator.

```bash
npm ci
npm start          # scan the QR code with Expo Go, or press i / a for a simulator
```

With no configuration the app runs against a **built-in demo backend**, so it works offline with no
server. Sign in with the demo account shown on the login screen (`student@example.edu` /
`demo-password`). The demo has an event that is happening _right now_ at fixed
coordinates; in a simulator set the location to **37.3496, -121.939** to sign in to it, or move away
to see the "too far" error.

To use a real backend, set its URL (HTTPS) before starting:

```bash
EXPO_PUBLIC_API_URL=https://uhp.example.edu npm start
```

The backend must implement the [API contract](docs/api.md); the companion web app does.

### Checks

```bash
npm run check      # eslint, prettier, tsc, jest
```

`npm run test:e2e` additionally checks the real client against a running web app ([docs/e2e.md](docs/e2e.md)).

The same checks run in CI on every pull request, along with a job that bundles the app for iOS and
Android and runs `expo-doctor`, so the build can't silently break.

## How it works

```mermaid
flowchart LR
  S[Screens<br/>Expo Router] --> Q[TanStack Query]
  Q --> A{UhpApi}
  A -->|EXPO_PUBLIC_API_URL set| H[HTTP client<br/>zod-validated]
  A -->|otherwise| D[Demo backend<br/>in memory]
  H --> W[(Web app<br/>/api/v1)]
  S --> L[src/lib<br/>geofence, time window, status rules]
```

- `src/app/`: screens, one file per route (login, home, events, event detail, status, FAQ, settings)
- `src/api/`: `UhpApi` interface, HTTP client, demo backend, response schemas
- `src/auth/`: session handling; the token is kept in the OS keychain/keystore
- `src/lib/`: pure, unit-tested rules (haversine, sign-in window, academic year, requirement status)

More detail: [docs/architecture.md](docs/architecture.md), [docs/api.md](docs/api.md),
[docs/security.md](docs/security.md), and the [decision records](docs/adr/).

## What changed since 2019

| Then                                                                   | Now                                                                                        |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Expo SDK 30, React 16.3, react-navigation 2 (all unsupported)          | Expo SDK 58, React Native 0.88, React 19, Expo Router                                      |
| Plain JavaScript, class components, `this.state` mutated directly      | Strict TypeScript, function components and hooks                                           |
| Fetch results copied into `AsyncStorage`, parsed again on each screen  | TanStack Query cache, refetch and pull-to-refresh                                          |
| Multipart posts to `.php` scripts on a hard-coded host                 | Typed JSON client for `/api/v1`, responses validated at runtime, 10 s timeout              |
| Login result was a boolean; the email was then sent with every request | Bearer token in the keychain/keystore; the server decides who you are                      |
| Location check done on the phone                                       | The phone reports coordinates; the server checks the window and distance                   |
| Screen sizes from `Dimensions` percentages                             | Small theme, light/dark mode, accessibility roles and labels                               |
| "Email the admin" error page, `alert()` for errors                     | Error boundary and inline messages                                                         |
| No tests, no CI                                                        | Jest (rules, API client, demo backend, a component), ESLint, `tsc`, CI, CodeQL, Dependabot |

## Known limitations

No password reset or change (the old flow generated the code on the phone, which is not secure, and
it was removed rather than ported), no push notifications, and no offline cache for events. The
backend contract in [docs/api.md](docs/api.md) is implemented by the web app and pinned by shared
fixtures (`contract/v1`); the app's own tests mock the server, and an optional end-to-end test
([docs/e2e.md](docs/e2e.md)) runs the real client against a live web app. The app has been bundled for
iOS and Android and unit-tested, but it has not been run on a physical device since the rewrite.

## Development

[CONTRIBUTING.md](CONTRIBUTING.md) · [CHANGELOG.md](CHANGELOG.md) · [SECURITY.md](SECURITY.md) · MIT licensed.
