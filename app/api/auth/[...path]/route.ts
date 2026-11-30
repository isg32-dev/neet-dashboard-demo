import { auth } from "@/lib/auth/server";

/** Proxies every auth request (sign-in, sign-up, Google, password reset, sessions, …) to Neon Auth. */
export const { GET, POST } = auth.handler();
