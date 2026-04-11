import { NextAuthOptions } from "next-auth";
import { DrizzleAdapter } from "@auth/drizzle-adapter";

import { Adapter } from "next-auth/adapters";

import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import { registeredUsers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { db } from "@/db/index";

function getGoogleCredentials() {
  const clientId = `${process.env.GOOGLE_ID}`;
  const clientSecret = `${process.env.GOOGLE_SECRET}`;

  if (!clientId || clientId.length === 0) {
    throw new Error("Missing GOOGLE_CLIENT_ID");
  }
  if (!clientSecret || clientSecret.length === 0) {
    throw new Error("Missing GOOGLE_CLIENT_SECRET");
  }

  return { clientId, clientSecret };
}

function generateRandomString(length: number) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";

  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
}

async function checkStringIfNotTaken(str: string) {
  let newStr = str;
  const isTaken = await db
    .select()
    .from(registeredUsers)
    .where(eq(registeredUsers.userId, newStr));

  if (isTaken.length > 0) {
    return await checkStringIfNotTaken(generateRandomString(8));
  }

  return newStr;
}

export const authOpctions: NextAuthOptions = {
  // adapter: DrizzleAdapter(db) as Adapter,
  providers: [
    // GithubProvider({
    //   clientId: process.env.GITHUB_ID || "",
    //   clientSecret: process.env.GITHUB_SECRET || "",
    // }),
    GoogleProvider({
      clientId: getGoogleCredentials().clientId || "",
      clientSecret: getGoogleCredentials().clientSecret || "",
    }),
    // ...add more providers here
  ],

  callbacks: {
    // 1. SIGN IN (Check first-time user)
    async signIn({ user }) {
      // eq(registeredUserTable.email , user.email!)) what is a meaing of ! in last
      console.log("Heyyy in signIn")
      // const existingUser = await db
      //   .select()
      //   .from(registeredUserTable)
      //   .where(eq(registeredUserTable.email, user.email!));

      // if (existingUser.length === 0) {
      //   const addUser = await db.insert(registeredUserTable).values({
      //     name: user.name as string,
      //     email: user.email as string,
      //     imageUrl: user.image as string,
      //     userId: (await checkStringIfNotTaken(
      //       generateRandomString(8),
      //     )) as string,
      //   });
      // }
      return true;
    },

    // 2. JWT (store email in jwt token)
    async jwt({ token, user }) {
      if (user) {
        token.email = user.email;
      }
      return token;
    },

    //3. SESSION (attach userId)
    async session({ session, token }) {
      
      if (token?.email) {
        const dbUser = await db
          .select()
          .from(registeredUsers)
          .where(eq(registeredUsers.email, token.email));

        if (dbUser.length > 0) {
          (session.user as any).userId = dbUser[0].userId;
        }
      }
      return session;
    },
    // redirect() {
    //   return "/profile";
    // },
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
};
