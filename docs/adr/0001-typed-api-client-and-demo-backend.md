# 1. Typed API client with a built-in demo backend

**Status:** accepted

## Context

The original PHP backend is gone, so the app could not run at all. It also had `fetch` calls
scattered across every screen, each parsing responses differently.

## Decision

All network access goes through one `UhpApi` interface. There are two implementations: an HTTP client
(zod-validated, with timeouts and uniform errors) and an in-memory demo backend that enforces the
same rules. The demo is used when `EXPO_PUBLIC_API_URL` is unset.

## Consequences

The app is runnable and testable anywhere, and screens know nothing about HTTP. The contract is
written down in `docs/api.md`; the demo must be kept in step with it.
