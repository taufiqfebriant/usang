# Usang

Usang is a workspace for chat and voice agents. The first release supports email and password sign-in for a locally seeded account.

## Local development

1. Install Nub 0.11.1 and use Node.js 26.13.1 (`nub node install 26.13.1`).
2. Run `nub install --frozen-lockfile`.
3. Create `apps/api/.env.local` with the value below. Generate a secret with `openssl rand -hex 32`.

   ```dotenv
   BETTER_AUTH_SECRET=
   ```

4. Run `nub --cwd apps/api run db:migrate`, then `nub --cwd apps/api run db:seed` once.
5. Run `nub run dev` from the root and open [http://localhost:3000](http://localhost:3000).
6. Sign in with `test@test.com` and `Pa$$w0rd!`. These credentials are for local development only.

Only the local seed can create an account. Sign-up, password reset, and email verification are out of scope.

## Checks

Run `nub run check` from the root. It runs lint, formatting, type checks, tests, build, and browser tests. Reylo needs the migrated development SQLite database for type checking. The API test uses its own temporary database.

### Pull request signoff

Install the GitHub CLI extension once with `gh extension install basecamp/gh-signoff`.

For each PR commit, run `nub run check` with a clean working tree. Only sign off if all checks pass, including browser tests. Push that commit, run `gh signoff`, and verify the `signoff` status on the PR. Repeat after any new commit. `gh signoff` records the status for the commit; it does not run checks.

### Browser tests

Run `nub run test:e2e` from the root after installing dependencies. The runner starts its own Vite and Fastify instances on free loopback ports and seeds a temporary SQLite database. The sign-in tests do not need a model or a running development server.

Run `nub run test:e2e:video` to record the login flow. The recording run holds the signed-in screen for 1.5 seconds after the assertions. Find the WebM under `.e2e/results/`.

For tests that use `agent.*`, set `ARK_API_KEY` in `tests/env/.env.local` or export it in the terminal. Varlock loads the e2e schema before starting the runner. The configured BytePlus ModelArk model is `seed-2-0-lite-260428`. Do not commit `.env.local`.

## Production

Deploy `apps/web/dist/client` as static assets. Forward `/api/*` to Fastify before applying the SPA fallback to `/_shell.html`. Set `NODE_ENV=production` and `BETTER_AUTH_URL` to the public HTTPS origin, provision a strong `BETTER_AUTH_SECRET`, and point `DATABASE_URL` at a persistent SQLite file. Run `nub --cwd apps/api run db:deploy` before starting the API with `nub --cwd apps/api run start`.
