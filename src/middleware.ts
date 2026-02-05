import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Pozwól na dostęp do /register dla niezalogowanych
    if (pathname === "/register" && !token) {
      return NextResponse.next();
    }

    // Jeśli użytkownik jest zalogowany i próbuje wejść na /login lub /register
    if (token && (pathname === "/login" || pathname === "/register")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Jeśli ktoś próbuje wejść na /admin i nie jest adminem
    if (pathname.startsWith("/admin")) {
      if (!token) {
        return NextResponse.redirect(new URL("/login", req.url));
      }
      if (token.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    pages: {
      signIn: "/login",
    },
    callbacks: {
      authorized: ({ req, token }) => {
        const pathname = req.nextUrl.pathname;
        // Pozwól niezalogowanym na /login i /register
        if (pathname === "/login" || pathname === "/register") {
          return true;
        }
        // Reszta wymaga tokenu
        return !!token;
      },
    },
  },
);

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/register"],
};
