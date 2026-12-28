# Changelog

## Unreleased

### Added

- Contract tests against shared `contract/v1` fixtures (server mocked) and an optional end-to-end test
  against a live web app (`npm run test:e2e`).

## 2.0.0 — Modernization

Rewrite of the original 2019 app (Expo SDK 30, React 16.3, react-navigation 2, PHP backend).

### Added

- TypeScript (strict), Expo SDK 58, React Native 0.88, React 19, Expo Router (file-based, typed routes).
- Typed API client with runtime response validation (zod), request timeouts and a documented
  [API contract](docs/api.md) for the web app's backend.
- Built-in demo backend: the app runs with no server, with the same sign-in rules as the real one.
- Session token stored in the OS keychain/keystore (`expo-secure-store`).
- Server-driven participation status; the app only reports coordinates when signing in.
- Light/dark theme, accessibility roles and labels, pull-to-refresh, error boundary.
- Jest tests, ESLint, Prettier, `tsc`, CI (checks, iOS/Android bundle, `npm audit`), CodeQL, Dependabot.
- Documentation: README, architecture, API contract, security notes, ADRs.

### Changed

- Data fetching with TanStack Query instead of copying fetch results into `AsyncStorage`.
- Class components and inline `Dimensions` maths replaced with function components and a small theme.
- Login uses JSON over HTTPS to `/api/v1` instead of multipart posts to `.php` scripts.

### Removed

- Client-side location check and client-supplied email identifying the user.
- PHP endpoints, the hard-coded production host, the "email the admin" error page, and the
  client-generated password-reset code (no reset flow until the backend supports one).
- IDE files, `yarn.lock`, dead code (`unused_code.js`) and unused images.

### Fixed

- Sign-in no longer trusts the device: the server checks the time window and distance.
- Race conditions from mutating `this.state` directly and fetching in render paths.
