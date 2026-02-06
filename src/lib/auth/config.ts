import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  // Adapter tylko dla OAuth providers, nie dla credentials
  adapter: process.env.GOOGLE_CLIENT_ID
    ? (PrismaAdapter(prisma) as any)
    : undefined,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          console.log("🔐 Próba logowania:", credentials?.email);

          if (!credentials?.email || !credentials?.password) {
            console.log("❌ Brak email lub hasła");
            return null;
          }

          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
          });

          console.log("👤 Znaleziony user:", user ? "TAK" : "NIE");

          if (!user || !user.password) {
            console.log("❌ Użytkownik nie istnieje lub brak hasła");
            return null;
          }

          console.log("🔑 Sprawdzanie hasła...");
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password,
          );

          console.log("✅ Hasło poprawne:", isPasswordValid);

          if (!isPasswordValid) {
            return null;
          }

          // Sprawdź czy email jest zweryfikowany
          if (!user.isVerified) {
            console.log("❌ Email nie jest zweryfikowany");
            // Zwróć null i obsłuż to po stronie klienta
            throw new Error("CredentialsSignin");
          }

          return {
            id: user.id,
            email: user.email!,
            name: user.name,
            role: user.role,
          };
        } catch (error) {
          console.error("🔥 Błąd w authorize:", error);
          // Sprawdź czy to błąd weryfikacji
          if (error instanceof Error && error.message === "CredentialsSignin") {
            throw error;
          }
          return null;
        }
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  session: {
    strategy: "database",
    maxAge: 30 * 24 * 60 * 60, // 30 days if remember me is checked
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
    callbackUrl: {
      name: `next-auth.callback-url`,
      options: {
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
    csrfToken: {
      name: `next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
    pkceCodeVerifier: {
      name: "next-auth.pkce.code_verifier",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        maxAge: 900,
      },
    },
    state: {
      name: "next-auth.state",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        maxAge: 900,
      },
    },
    nonce: {
      name: "next-auth.nonce",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  useSecureCookies: process.env.NODE_ENV === "production",
  callbacks: {
    async signIn({ user, account, profile }) {
      console.log("🔐 signIn callback:", {
        provider: account?.provider,
        email: user.email,
        accountId: account?.providerAccountId,
      });

      if (account?.provider === "google") {
        console.log("✅ Zezwalam na logowanie przez Google dla:", user.email);
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      } else if (token.email) {
        // Zawsze odświeżaj rolę z bazy dla każdego requestu
        const dbUser = await prisma.user.findUnique({
          where: { email: token.email },
          select: { id: true, role: true },
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Pozwól na redirecty tylko w obrębie naszej domeny
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      // Jeśli zewnętrzny URL, sprawdź czy jest bezpieczny
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
  debug: process.env.NODE_ENV === "development",
  secret: process.env.NEXTAUTH_SECRET,
};
