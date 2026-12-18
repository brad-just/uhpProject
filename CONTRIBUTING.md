# Contributing

```bash
nvm use            # Node 22 (see .nvmrc)
npm ci
npm start          # Expo dev server, runs against the demo backend
npm run check      # lint, format check, typecheck, tests
```

- Branch from `master`; changes land through pull requests with passing CI.
- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:` …).
- Add tests for behaviour changes and update `CHANGELOG.md` and the docs.
- Keep business rules in `src/lib` (pure, unit-tested) and network code in `src/api`.
- Upgrade Expo with `npx expo install expo@latest && npx expo install --fix`, not by bumping single packages.
- Never commit secrets, `.env` files or real student data.
