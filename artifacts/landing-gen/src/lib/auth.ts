import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@workspace/db";
import * as schema from "@workspace/db";
import { userCredits } from "@workspace/db";
import { generateId } from "@/lib/utils";

const baseURL =
  process.env.BETTER_AUTH_URL ||
  (process.env.REPLIT_DEV_DOMAIN
    ? `https://${process.env.REPLIT_DEV_DOMAIN}`
    : `http://localhost:${process.env.PORT || 3000}`);

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET!,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          // Give every new user 5 free credits
          try {
            await db.insert(userCredits).values({
              userId: user.id,
              credits: 5,
            }).onConflictDoNothing();
          } catch {
            // Non-critical — user was created successfully
          }
          // Log signup activity
          try {
            const { logActivity } = await import("@/lib/activity");
            await logActivity({
              type: "signup",
              userId: user.id,
              userEmail: user.email,
              userName: user.name,
            });
          } catch {
            // Non-critical
          }
        },
      },
    },
  },
});

export type Auth = typeof auth;
