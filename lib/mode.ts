/**
 * APP_MODE=mock runs the whole site on in-memory demo data with a persona login (see MOCKDATA.md).
 * Start it with `npm run dev:mock`. Without the flag the app uses Neon Auth + Prisma as normal.
 * Read on the server only (proxy, server components, actions).
 */
export const isMock = process.env.APP_MODE === "mock";
