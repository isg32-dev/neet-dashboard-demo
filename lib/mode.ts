/**
 * APP_MODE=mock runs the whole site on in-memory demo data with a persona login (see MOCKDATA.md).
 * Start it with `npm run dev:mock`. Without the flag the app uses Neon Auth + Prisma as normal.
 * `APP_MODE` is inlined at build time (next.config.ts `env`), so a mock build stays mock when deployed.
 */
export const isMock = process.env.APP_MODE === "mock";

/**
 * Placeholders used only in mock mode, so the Neon Auth and Prisma modules can load without env vars
 * (nothing connects to them in mock mode). Not secrets.
 */
export const MOCK_PLACEHOLDERS = {
  authBaseUrl: "https://example.invalid/auth",
  authCookieSecret: "mock-mode-cookie-secret-not-a-real-secret-00",
  databaseUrl: "postgresql://mock:mock@example.invalid/mock",
} as const;
