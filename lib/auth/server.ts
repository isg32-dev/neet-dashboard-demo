import { createNeonAuth } from "@neondatabase/auth/next/server";

import { isMock, MOCK_PLACEHOLDERS } from "@/lib/mode";

/**
 * Server-side Neon Auth instance: `.handler()` for the API route, `.middleware()` for
 * proxy.ts, and the Better Auth methods (`getSession`, `signIn`, …) for everything else
 * (server components, server actions). One instance, reused everywhere.
 */
export const auth = createNeonAuth({
  baseUrl: isMock ? MOCK_PLACEHOLDERS.authBaseUrl : process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: isMock ? MOCK_PLACEHOLDERS.authCookieSecret : process.env.NEON_AUTH_COOKIE_SECRET! },
});
