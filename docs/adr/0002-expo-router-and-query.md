# 2. Expo Router and TanStack Query

**Status:** accepted

## Context

react-navigation 2 with params threaded through every screen, and data copied into `AsyncStorage`
then re-read on each screen, caused stale data and a lot of plumbing (email passed to every route).

## Decision

File-based routes with Expo Router (typed routes, `Stack.Protected` for signed-out and signed-in
areas) and TanStack Query for server state. Screens read the signed-in user from context rather than
route params.

## Consequences

Less code per screen, consistent loading and error states, and no duplicated cache. Adds two
dependencies that follow Expo's supported versions.
