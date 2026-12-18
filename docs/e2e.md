# Testing against the real web app

The normal test suite never talks to the web app. It uses the pinned fixtures in `contract/v1`
(an identical copy lives in the web app repository, which tests its real responses against them),
so the two projects can change and run CI independently.

To check that the two really work together, run the optional end-to-end test, which drives this
app's real HTTP client against a running web app with demo data:

```bash
# in the web app repository
SECRET_KEY=dev SEED_DEMO_DATA=true SESSION_COOKIE_SECURE=false \
  uv run flask --app uhp_app run --port 5055

# in this repository
E2E_API_URL=http://127.0.0.1:5055 npm run test:e2e
```

It logs in, lists events, RSVPs, is refused sign-in from the wrong place, signs in at the event, and
checks the requirement is marked complete. Without `E2E_API_URL` the test is skipped.
It is deliberately not part of `npm test` or CI.

To run the app itself against that server, use `EXPO_PUBLIC_API_URL`. A physical phone needs your
computer's LAN address (not `127.0.0.1`) and the Flask server bound to it (`--host 0.0.0.0`).
