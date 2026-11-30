"use client";

import { createAuthClient } from "@neondatabase/auth/next";

/** Talks to our own /api/auth/* route, which proxies to Neon Auth server-side. No URL to configure here. */
export const authClient = createAuthClient();
