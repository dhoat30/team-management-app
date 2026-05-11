import NextAuth from "next-auth";
import Nodemailer from "next-auth/providers/nodemailer";
import { PrismaAdapter } from "@auth/prisma-adapter";

import { db } from "@/lib/db";
import { env } from "@/lib/env";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  providers: [
    Nodemailer({
      server: {
        streamTransport: true,
        newline: "unix",
        buffer: true,
      },
      from: "Orchard OS <no-reply@orchardos.nz>",
      async sendVerificationRequest({ identifier, url, provider }) {
        console.log("\n--- Orchard OS dev magic link ---");
        console.log(`To: ${identifier}`);
        console.log(`From: ${provider.from}`);
        console.log(`Sign in: ${url}`);
        console.log("--- End magic link ---\n");
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  secret: env.AUTH_SECRET,
  trustHost: true,
});
