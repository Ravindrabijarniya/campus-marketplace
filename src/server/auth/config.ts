import { type Config } from "drizzle-kit";
import { eq } from "drizzle-orm";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { type DefaultSession, type NextAuthConfig } from "next-auth";
// 1. Import the Credentials provider 👇
import CredentialsProvider from "next-auth/providers/credentials";
import DiscordProvider from "next-auth/providers/discord";

import { db } from "~/server/db";
import {
  accounts,
  sessions,
  users,
  verificationTokens,
} from "~/server/db/schema";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

export const authConfig = {
  providers: [
    DiscordProvider,
    // 2. Add this custom local development provider 👇
    CredentialsProvider({
      name: "Mock Dev Login",
      credentials: {},
      async authorize() {
        const devUser = {
          id: "dev-user-123",
          name: "Ravi Dev Tester",
          email: "tester@iiest.ac.in",
          image:
            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80",
        };
        const peerUser = {
          id: "peer-user-456",
          name: "Amit Kumar",
          email: "amit.civil@iiest.ac.in",
          image:
            "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=100&q=80",
        };
        const existingUser1 = await db.query.users.findFirst({
          where: eq(users.id, devUser.id),
        });
        if (!existingUser1) {
          await db.insert(users).values({
            id: devUser.id,
            name: devUser.name,
            email: devUser.email,
            image: devUser.image,
            phone: "919876543210", // Real country code format for testing WhatsApp routing!
          });
        }

        // If it doesn't exist yet, insert it right now!
       const existingUser2 = await db.query.users.findFirst({
         where: eq(users.id, peerUser.id),
       });
       if (!existingUser2) {
         await db.insert(users).values({
           id: peerUser.id,
           name: peerUser.name,
           email: peerUser.email,
           image: peerUser.image,
           phone: "918765432109",
         });
       }

        return devUser;
      },
    }),
  ],
  // 3. Temporarily change strategy to jwt so credentials login works perfectly without hitting DB constraints on initial sessions
  session: { strategy: "jwt" },
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  callbacks: {
    // Inject the user's ID cleanly into the session token pool
    session: ({ session, token }) => ({
      ...session,
      user: {
        ...session.user,
        id: token.sub ?? "dev-user-123",
      },
    }),
  },
} satisfies NextAuthConfig;
