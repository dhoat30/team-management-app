"use server";

import { AuthError } from "next-auth";
import { z } from "zod";

import { signIn } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
});

export async function requestMagicLink(_previousState, formData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { message: "Enter a valid email address." };
  }

  try {
    await signIn("nodemailer", {
      email: parsed.data.email,
      redirect: false,
      redirectTo: "/dashboard",
    });

    return { message: "Check the dev console for your magic link." };
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: "Unable to send a magic link right now." };
    }

    throw error;
  }
}
