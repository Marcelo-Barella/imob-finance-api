## Cursor Cloud specific instructions

Single-service Node.js/TypeScript REST API for real estate financial management, using Express, Prisma ORM, and SQLite (file-based).

### Quick reference

- **Dev server**: `npm run dev` (port 3000, hot-reload via ts-node-dev)
- **Build**: `npm run build` (runs `tsc`)
- **Tests**: `npm test` (auto-pushes schema to `test.db`, then runs Jest)
- **Prisma generate**: `npx prisma generate` (required after schema changes)
- **Prisma DB push**: `npx prisma db push` (sync schema to `dev.db`)

See `README.md` for full API endpoint documentation.

### Non-obvious caveats

- The `.env` file must exist before the server or tests can run. Copy from `.env.example` if missing: `cp .env.example .env`.
- `npm test` uses a separate `test.db` (set via inline `DATABASE_URL` in the test script), so tests do not affect `dev.db`.
- The test script in `package.json` runs `prisma db push --accept-data-loss` before Jest, so no manual migration is needed for tests.
- Jest may print "Force exiting" due to the Express server listener not closing; this is expected and not a failure.
- There is no dedicated ESLint config in this project; type checking is done via `npm run build` (`tsc`).
- API key creation (`POST /api/api-keys`) does not require authentication. All other `/api/*` routes require `Authorization: Bearer <key>`.
