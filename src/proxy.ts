import { NextResponse, type NextRequest } from "next/server";
import { TOKEN_COOKIE } from "@/lib/session";

// Reads the role from the token to choose a page. The real check is done by the API.
function roleOf(token: string) {
  try {
    return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString()).role;
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;

  // Not logged in: go to login and remember the page
  if (!token) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  // Logged in, but not an admin
  if (pathname.startsWith("/admin") && roleOf(token) !== "ROLE_ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

// The proxy runs only for these addresses
export const config = {
  matcher: ["/dashboard/:path*", "/rooms/:path*", "/profile/:path*", "/admin/:path*"],
};
