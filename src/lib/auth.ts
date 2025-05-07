// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const isLoggedIn = req.cookies.get("authToken"); // ou autre token

  const { pathname } = req.nextUrl;

  const isPublic = pathname === "/" || pathname.startsWith("/login");

  if (!isLoggedIn && !isPublic) {
    // Rediriger un utilisateur non connecté vers la page d'accueil
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (isLoggedIn && pathname === "/") {
    // Rediriger un utilisateur connecté depuis l'accueil vers dashboard
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

// Définir les routes concernées
export const config = {
  matcher: ["/", "/dashboard/:path*", "/profile/:path*"],
};
