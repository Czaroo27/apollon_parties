import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    console.log("🔍 Middleware:", {
      pathname,
      hasToken: !!token,
      role: token?.role,
    });

    // Pozwól na dostęp do /register dla niezalogowanych
    if (pathname === "/register" && !token) {
      console.log("✅ Pozwalam na /register");
      return NextResponse.next();
    }

    // Jeśli użytkownik jest zalogowany i próbuje wejść na /login lub /register
    if (token && (pathname === "/login" || pathname === "/register")) {
      console.log("🔄 Redirect z /login na /dashboard");
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Jeśli ktoś próbuje wejść na /admin i nie jest adminem
    if (pathname.startsWith("/admin")) {
      if (!token) {
        console.log("❌ Brak tokenu, redirect na /login");
        return NextResponse.redirect(new URL("/login", req.url));
      }
      if (token.role !== "ADMIN") {
        console.log("❌ Nie admin, redirect na /dashboard");
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    console.log("✅ Pozwalam na:", pathname);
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
