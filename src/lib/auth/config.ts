import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import {
  normalizeEmail,
  normalizeEmailForUniqueness,
} from "@/lib/security/verification-code";

const SESSION_MAX_AGE_SECONDS = 12 * 60 * 60;
const ADMIN_SESSION_MAX_AGE_SECONDS = 2 * 60 * 60;

const APP_ROLES: UserRole[] = [
  "USER",
  "VIP",
  "BOUNCER",
  "ADMIN",
  "SUPER_ADMIN",
];

export const authOptions: NextAuthOptions = {
  adapter: process.env.GOOGLE_CLIENT_ID
    ? {
        ...(PrismaAdapter(prisma) as any),
        createUser: async (data: any) => {
          const normalizedEmail = normalizeEmail(data.email);
          return await prisma.user.create({
            data: {
              email: normalizedEmail,
              name: data.name,
              image: data.image,
              isVerified: true,
              role: "USER",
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
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = normalizeEmail(credentials.email);
        const rateLimitKey = `login:${email}`;
        const rate = await enforceRateLimit({
          key: rateLimitKey,
          limit: 8,
          windowMs: 15 * 60 * 1000,
          blockMs: 30 * 60 * 1000,
        });

        if (!rate.allowed) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.password || user.isBlocked || !user.isVerified) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password,
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email!,
          name: user.name,
          role: APP_ROLES.includes(user.role) ? user.role : "USER",
          sessionVersion: user.sessionVersion,
        };
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            allowDangerousEmailAccountLinking: false,
          }),
        ]
      : []),
  ],
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!user?.email || !account) {
        return false;
      }

      const email = normalizeEmail(user.email);

      if (account.provider === "google") {
        const googleProfile = profile as
          | { email_verified?: boolean }
          | undefined;
        if (googleProfile?.email_verified === false) {
          return false;
        }

        const existingUser = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            isVerified: true,
            isBlocked: true,
            password: true,
          },
        });

        if (existingUser?.isBlocked) {
          return false;
        }

        // Prevent account takeover by OAuth if a password-based account already exists.
        if (existingUser?.password) {
          const linkedGoogleAccount = await prisma.account.findFirst({
            where: {
              userId: existingUser.id,
              provider: "google",
              providerAccountId: account.providerAccountId,
            },
            select: { id: true },
          });

          if (!linkedGoogleAccount) {
            return false;
          }
        }

        if (existingUser && !existingUser.isVerified) {
          await prisma.user.update({
            where: { id: existingUser.id },
            data: { isVerified: true },
          });
        }
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role as UserRole;
        token.sessionVersion = user.sessionVersion ?? 0;
        if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") {
          token.adminExp =
            Math.floor(Date.now() / 1000) + ADMIN_SESSION_MAX_AGE_SECONDS;
        }
        token.disabled = false;
        return token;
      }

      if (!token.id) {
        token.disabled = true;
        return token;
      }

      const dbUser = await prisma.user.findUnique({
        where: { id: token.id as string },
        select: {
          id: true,
          role: true,
          isVerified: true,
          isBlocked: true,
          sessionVersion: true,
        },
      });

      if (
        !dbUser ||
        dbUser.isBlocked ||
        !dbUser.isVerified ||
        dbUser.sessionVersion !== (token.sessionVersion ?? -1)
      ) {
        token.disabled = true;
        return token;
      }

      token.role = dbUser.role;
      token.sessionVersion = dbUser.sessionVersion;

      if (dbUser.role === "ADMIN" || dbUser.role === "SUPER_ADMIN") {
        if (!token.adminExp) {
          token.adminExp =
            Math.floor(Date.now() / 1000) + ADMIN_SESSION_MAX_AGE_SECONDS;
        }

        if (token.adminExp < Math.floor(Date.now() / 1000)) {
          token.disabled = true;
          return token;
        }
      } else {
        token.adminExp = undefined;
      }

      token.disabled = false;
      return token;
    },
    async session({ session, token }) {
      if (token.disabled || !session.user || !token.id) {
        return null as any;
      }

      const dbUser = await prisma.user.findUnique({
        where: { id: token.id as string },
        select: {
          id: true,
          email: true,
          role: true,
          isVerified: true,
          isBlocked: true,
          sessionVersion: true,
        },
      });

      if (
        !dbUser ||
        dbUser.isBlocked ||
        !dbUser.isVerified ||
        dbUser.sessionVersion !== (token.sessionVersion ?? -1)
      ) {
        return null as any;
      }

      session.user.id = dbUser.id;
      session.user.email = dbUser.email;
      session.user.role = dbUser.role;
      session.user.sessionVersion = dbUser.sessionVersion;
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) {
        return `${baseUrl}${url}`;
      }

      try {
        const urlObj = new URL(url);
        if (urlObj.origin === baseUrl) {
          return url;
        }
      } catch {
        return `${baseUrl}/dashboard`;
      }

      return `${baseUrl}/dashboard`;
    },
  },
  events: {
    async createUser({ user }) {
      if (!user.email) {
        return;
      }

      const normalizedEmail = normalizeEmail(user.email);
      const uniqueFingerprint = normalizeEmailForUniqueness(normalizedEmail);
      const collisions = await prisma.user.findMany({
        where: {
          id: { not: user.id },
        },
        select: { id: true, email: true },
      });

      const hasAliasCollision = collisions.some(
        (candidate) =>
          normalizeEmailForUniqueness(candidate.email) === uniqueFingerprint,
      );

      if (hasAliasCollision) {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { id: true },
        });
        if (dbUser) {
          await prisma.user.update({
            where: { id: dbUser.id },
            data: { isBlocked: true, sessionVersion: { increment: 1 } },
          });
        }
      }
    },
  },
  debug: process.env.NODE_ENV !== "production",
  secret: process.env.NEXTAUTH_SECRET,
};
