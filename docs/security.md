# Security notes

## Controls

| Area           | Control                                                                                                                           |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Credentials    | Sent only to the configured backend over HTTPS; never stored. The password is kept in component state only while the form is open |
| Session        | Bearer token in the OS keychain/keystore (`expo-secure-store`), not AsyncStorage; cleared on sign-out and on any 401              |
| Identity       | The app never tells the server who the user is; the token does                                                                    |
| Location       | Foreground permission only, requested at the moment of sign-in; one reading, sent to the server, not stored on the device         |
| Location check | Decided on the server (see ADR 0003)                                                                                              |
| Responses      | Validated with zod; malformed data is rejected rather than rendered                                                               |
| Network        | 10 second timeout; user-visible, non-technical error messages                                                                     |
| Cache          | Query cache cleared on sign-out so one student's data is not shown to the next                                                    |
| Config         | No secrets in the repo; `EXPO_PUBLIC_*` values are public by design                                                               |
| Supply chain   | Dependabot, `npm audit` and CodeQL in CI                                                                                          |

## Known limitations

- **Geolocation is self-reported.** A determined user can spoof coordinates. The server-side check
  stops casual abuse but is not proof of presence.
- `EXPO_PUBLIC_API_URL` should be HTTPS. The app does not enforce it; use HTTP only for local development.
- No certificate pinning, jailbreak/root detection, or biometric lock.
- `npm audit` reports moderate advisories in `minimatch` through Expo's CLI tooling. These are
  build-time only and are not shipped in the app; they clear when Expo updates the dependency.

## History

The 2019 app identified the user by the email typed at login and sent it with every request, so any
client could act as any student, and it decided "are you at the event" on the phone. Both were
replaced. No credentials were found in the repository history.
