import { z } from "zod";

export const projectStatusSchema = z.enum([
  "DRAFT",
  "SCHEDULED",
  "IN_PROGRESS",
  "COMPLETE",
  "CANCELLED",
]);

export const projectTaskFormSchema = z.object({
  title: z.string().trim().min(1, "Task title is required."),
  estimatedMinutes: z.coerce
    .number()
    .int("Use whole minutes.")
    .min(1, "Estimated time must be at least 1 minute."),
  actualMinutes: z.coerce
    .number()
    .int("Use whole minutes.")
    .min(0, "Actual time cannot be negative.")
    .optional()
    .default(0),
  hourlyRate: z.coerce
    .number()
    .min(0, "Hourly rate cannot be negative.")
    .optional()
    .default(0),
});

export const projectFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  address: z.string().trim().optional().default(""),
  description: z.string().trim().optional().default(""),
  status: projectStatusSchema.default("DRAFT"),
  projectManagerId: z.string().optional().default(""),
  tasks: z.array(projectTaskFormSchema).optional().default([]),
});

export const assignmentFormSchema = z
  .object({
    teamMemberIds: z.array(z.string()).min(1, "Choose at least one crew member."),
    projectTaskId: z.string().min(1, "Choose a subtask."),
    date: z.string().min(1, "Choose a start date."),
    endDate: z.string().optional().default(""),
  })
  .refine(
    (assignment) =>
      !assignment.endDate || assignment.endDate >= assignment.date,
    {
      message: "End date must be on or after the start date.",
      path: ["endDate"],
    },
  );

export const projectIdSchema = z.string().min(1);
export const assignmentIdSchema = z.string().min(1);
export const projectTaskIdSchema = z.string().min(1);
