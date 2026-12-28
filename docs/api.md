# API contract (`/api/v1`)

What the app expects from a backend. JSON everywhere; timestamps are ISO-8601 with a UTC offset.
Authenticated calls send `Authorization: Bearer <token>`. Errors are `{"error": "message"}` with the
status below; the app shows `error` to the user, so keep it human-readable.

| Method and path             | Auth | Request                 | Success                                                                        | Errors                                                        |
| --------------------------- | ---- | ----------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `POST /auth/login`          | no   | `{email, password}`     | `200 {token, user:{id,email,name}}`                                            | 401 bad credentials                                           |
| `POST /auth/logout`         | yes  | none                    | `204` / `200`                                                                  |                                                               |
| `GET /events`               | no   | none                    | `200 [Event]`                                                                  |                                                               |
| `GET /me/participation`     | yes  | none                    | `200 {requirements:[{requirement,complete,eventTitle,date}], rsvps:[eventId]}` | 401                                                           |
| `POST /events/{id}/rsvp`    | yes  | none                    | `200` (idempotent)                                                             | 401, 404                                                      |
| `POST /events/{id}/sign-in` | yes  | `{latitude, longitude}` | `200` (idempotent)                                                             | 400 bad coordinates, 401, 403 too far, 404, 409 window closed |

`Event`: `{id, title, description, requirement: "UHP"|"SJ", location, startsAt, endsAt, latitude|null, longitude|null, radiusM}`.

`participation.requirements` always has one entry per requirement (`UHP`, `SJ`), computed for the
current academic year; `date` is the start of the event that satisfied it, else `null`.

## Implementation and tests

The web app implements this in `uhp_app/mobile_api.py`. Example bodies are pinned in
`contract/v1/*.json`; each repository keeps an identical copy and tests against it (here:
`__tests__/contract.test.ts`), so neither needs the other to run. Change the contract by editing
the fixtures in both repositories in the same change. See [e2e.md](e2e.md) for the optional
end-to-end run against a live server.
