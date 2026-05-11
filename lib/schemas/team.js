import { z } from "zod";

const optionalEmail = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : value))
  .pipe(z.string().email("Enter a valid email address.").optional());

const optionalText = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : value))
  .optional();

export const teamMemberFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  role: z
    .enum(["ADMIN", "PROJECT_MANAGER", "TECHNICIAN", "CREW"])
    .default("CREW"),
  email: optionalEmail,
  phone: optionalText,
});

export const teamMemberIdSchema = z.string().min(1);
