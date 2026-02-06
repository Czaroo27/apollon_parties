import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  // Adapter tylko dla OAuth providers, nie dla credentials
  adapter: process.env.GOOGLE_CLIENT_ID
    ? {
        ...(PrismaAdapter(prisma) as any),
        createUser: async (data: any) => {
          console.log("🆕 Adapter tworzy nowego użytkownika:", data.email);
          return await prisma.user.create({
            data: {
              ...data,
              isVerified: true, // Google users są automatycznie zweryfikowani
              role: data.role || "USER",
            },
          });
        },
      }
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
            throw new Error("EMAIL_NOT_VERIFIED");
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
          if (
            error instanceof Error &&
            error.message === "EMAIL_NOT_VERIFIED"
          ) {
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
  // ZMIANA: Używamy JWT dla credentials provider
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      console.log("🔐 signIn callback:", {
        provider: account?.provider,
        email: user.email,
        accountId: account?.providerAccountId,
      });

      if (account?.provider === "google") {
        console.log("✅ Zezwalam na logowanie przez Google dla:", user.email);
        
        // Sprawdź czy użytkownik istnieje
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email! },
        });

        // Jeśli użytkownik nie istnieje, adapter go utworzy automatycznie
        // Ale musimy ustawić isVerified na true dla użytkowników Google
        if (!existingUser && user.email) {
          console.log("🆕 Nowy użytkownik Google, zostanie utworzony przez adapter");
        } else if (existingUser && !existingUser.isVerified) {
          // Jeśli użytkownik istnieje ale nie jest zweryfikowany, zweryfikuj go
          await prisma.user.update({
            where: { email: user.email! },
            data: { isVerified: true },
          });
          console.log("✅ Użytkownik zweryfikowany przez Google");
        }
      }
      return true;
    },
    async jwt({ token, user, account, trigger }) {
      console.log("🎫 JWT callback:", {
        trigger,
        hasUser: !!user,
        email: token.email,
      });

      // Przy pierwszym logowaniu
      if (user) {
        token.id = user.id;
        token.role = user.role;
        console.log("✅ Token utworzony z user:", {
          id: user.id,
          role: user.role,
        });
      }
      // Przy każdym kolejnym request - odśwież dane
      else if (token.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: token.email },
          select: { id: true, role: true, isVerified: true },
        });

        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          console.log("✅ Token odświeżony z bazy:", {
            id: dbUser.id,
            role: dbUser.role,
          });
        }
      }

      return token;
    },
    async session({ session, token }) {
      console.log("📦 Session callback:", {
        email: session.user?.email,
        tokenId: token.id,
        tokenRole: token.role,
      });

      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        console.log("✅ Session utworzona:", session.user);
      }

      return session;
    },
    async redirect({ url, baseUrl }) {
      console.log("🔄 Redirect callback:", { url, baseUrl });

      // Jeśli URL jest relatywny (zaczyna się od /)
      if (url.startsWith("/")) {
        const redirectUrl = `${baseUrl}${url}`;
        console.log("✅ Redirect na (relatywny):", redirectUrl);
        return redirectUrl;
      }

      // Jeśli URL jest absolutny, sprawdź czy jest bezpieczny
      try {
        const urlObj = new URL(url);
        // Jeśli URL jest z tej samej domeny, pozwól
        if (urlObj.origin === baseUrl) {
          console.log("✅ Redirect na (absolutny, ta sama domena):", url);
          return url;
        }
      } catch (e) {
        console.log("❌ Błędny URL, używam domyślnego:", url);
      }

      // Domyślnie przekieruj na dashboard po zalogowaniu
      const defaultRedirect = `${baseUrl}/dashboard`;
      console.log("✅ Domyślny redirect na:", defaultRedirect);
      return defaultRedirect;
    },
  },
  debug: true, // WŁĄCZAMY DEBUG dla lepszego logowania
  secret: process.env.NEXTAUTH_SECRET,
};
