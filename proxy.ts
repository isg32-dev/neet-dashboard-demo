import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { isMock } from "@/lib/mode";

/**
 * Optimistic gates only (Next docs: Proxy is not the authorization layer).
 * /app/*   → any signed-in student.  /admin/* → staff (admin or super_admin).
 * Every page and Server Action checks again with requireUser()/requireStaff().
 *
 * Everything this file imports transitively must use *non-sensitive* Vercel env vars
 * (hemm gotcha: DATABASE_URL, NEON_AUTH_*).
 */
const studentGate = auth.middleware({ loginUrl: "/login" });

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // A Server Action POSTs to the page that called it; redirecting it breaks the client.
  // The action re-checks the session itself.
  if (request.headers.has("next-action")) return NextResponse.next();

  if (isMock) {
    // MOCK — see MOCKDATA.md. Optimistic only: pages re-check with requireUser()/requireStaff().
    const userId = request.cookies.get("neet_mock_user")?.value;
    const role = request.cookies.get("neet_mock_user_role")?.value;
    if (!userId) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (pathname.startsWith("/admin") && role !== "admin" && role !== "super_admin") return NextResponse.redirect(new URL("/app", request.url));
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    const { data: session } = await auth.getSession();
    const email = session?.user?.email?.toLowerCase();
    if (!email) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    const user = await db.user.findUnique({ where: { email }, select: { role: true, blocked: true } });
    if (!user || user.blocked || user.role === "student") return NextResponse.redirect(new URL("/app", request.url));
    return NextResponse.next();
  }

  return studentGate(request);
}

export const config = {
  matcher: ["/app/:path*", "/admin/:path*"],
};
