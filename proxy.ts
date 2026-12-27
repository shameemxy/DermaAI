import { NextResponse, type NextRequest } from "next/server";
import { getAuth, isAuthConfigured } from "@/lib/auth/server";

// Sends signed-out visitors to the login page. The API routes check the session
// themselves, and public pages (including /demo) never run this.
export default async function proxy(request: NextRequest) {
  if (!isAuthConfigured()) return NextResponse.redirect(new URL("/login", request.url));
  return getAuth().middleware({ loginUrl: "/login" })(request);
}

export const config = {
  matcher: ["/home/:path*", "/history/:path*", "/profile/:path*", "/wizard/:path*"],
};
