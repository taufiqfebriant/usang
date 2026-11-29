# Coding Standards

## Changes and tooling

- Use Node.js `26.13.1` and Nub `0.11.1`, pinned in `.node-version` and `package.json`. Use Nub to change dependencies and update `nub.lock`. Run workspace tasks through the existing scripts.
- Write code, documentation, and UI copy in English. Do not add source comments. Use names, types, tests, or documentation to explain intent. Keep required tool directives, including Varlock schema annotations.
- Prefer the existing entry points and components. Add a package or abstraction only when it solves a concrete need.

## Frontend

- `apps/web` is a TanStack Start SPA. Keep backend logic in Fastify, not in Start server routes or server functions.
- Define routes in `apps/web/src/routes`. Do not edit `routeTree.gen.ts` by hand.
- Reuse the local shadcn/ui components backed by Base UI. Use TanStack Form with Zod for form validation and TanStack Query for server state. Use the typed oRPC client for application endpoints and the Better Auth client for authentication.
- Use relative `/api` requests. Keep server secrets out of the web workspace and browser bundle.

## API and contracts

- `apps/api` owns handlers, authentication, and data access. Application endpoints use Fastify with oRPC OpenAPI under `/api/v1`; Better Auth owns `/api/auth`.
- Define application routes, inputs, and outputs in `packages/api-contract` with oRPC and Zod. Keep contracts safe to import from the browser: do not import server code, database code, or private environment variables. Use a new version for breaking changes to a released contract.
- Use Better Auth to check sessions on the server. Frontend redirects do not protect API endpoints. Keep public sign-up disabled; the seed is for local development only.

## Database and environment

- Keep application queries in `apps/api/src/queries` as Reylo-typed `.sql` files. Use `node:sqlite` for database access. Do not construct SQL by interpolating user input.
- Update `apps/api/reylo/schema.sql` and generate a Reylo migration for schema changes. Keep the schema, migration, and `reylo.lock` in sync. Use Reylo to apply migrations, including changes to Better Auth tables. Add a new migration instead of rewriting one already applied outside local development.
- Define environment variables in each app's `.env.schema` and load them with Varlock. Mark secrets as sensitive. Keep local values in untracked `.env.local` files.

## Verification

- Run the smallest checks that cover the change. See [README.md#checks](README.md#checks) for the full command list. API type checks need a migrated development database.
- Test API behavior with Fastify injection and an isolated SQLite database. For UI changes, verify the affected flow in a browser. Report checks that did not run.
