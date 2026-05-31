import { NextResponse } from "next/server";

export default function proxy(request) {
  const access = request.cookies.get("access")?.value;
  const { pathname } = request.nextUrl;

  const publicRoutes = ["/login", "/register"];

  const isPublicRoute =
    pathname === "/" ||
    publicRoutes.some((route) => pathname.startsWith(route));

  if (!isPublicRoute && !access) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|public|.*\\..*).*)" ],
};