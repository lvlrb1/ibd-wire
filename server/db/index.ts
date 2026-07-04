// The data layer now lives in:
//   - articles.ts  — the public async API + driver selection
//   - sqlite.ts    — local-dev driver (better-sqlite3)
//   - postgres.ts  — production driver (postgres.js, via DATABASE_URL)
// This file is intentionally left as a pointer to avoid stale imports.
export {}
