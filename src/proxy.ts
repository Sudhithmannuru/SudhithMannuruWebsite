import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ALLOWED_METHODS = new Set(["GET", "HEAD", "POST", "OPTIONS"]);

const PROBE =
  /(?:^|\/)(?:\.env(?:\.|$)|\.git(?:\/|$)|\.aws(?:\/|$)|\.ssh(?:\/|$)|\.svn(?:\/|$)|wp-admin|wp-login|xmlrpc\.php|phpmyadmin|cgi-bin|vendor\/phpunit|server-status|actuator)|\.(?:php|asp|aspx|jsp|sql|bak|old|swp|ini|log)$/i;

export function proxy(request: NextRequest) {
  if (!ALLOWED_METHODS.has(request.method)) {
    return new NextResponse(null, {
      status: 405,
      headers: { Allow: "GET, HEAD, POST, OPTIONS" },
    });
  }

  const path = request.nextUrl.pathname;
  const raw = `${path}${request.nextUrl.search}`;
  if (
    raw.includes("..") ||
    raw.includes("\0") ||
    /%(?:00|2e%2e|2f%2e)/i.test(request.url) ||
    PROBE.test(path)
  ) {
    return new NextResponse(null, { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|apple-touch-icon.png|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico)$).*)",
  ],
};
