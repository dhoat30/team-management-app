"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";

import { getCurrentMembership } from "@/lib/current-organization";
import { db } from "@/lib/db";
import {
  teamMemberFormSchema,
  teamMemberIdSchema,
} from "@/lib/schemas/team";

export async function createTeamMember(values) {
  const membership = await getCurrentMembership();
  const parsed = teamMemberFormSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the team member.",
    };
  }

  await db.teamMember.create({
    data: {
      organizationId: membership.organizationId,
      name: parsed.data.name,
      role: parsed.data.role,
      email: parsed.data.email ?? null,
      phone: parsed.data.phone ?? null,
    },
  });

  revalidatePath("/dashboard/team");
  revalidatePath("/dashboard/projects");

  return {
    ok: true,
    message: "Team member added.",
  };
}

export async function updateTeamMember(teamMemberId, values) {
  const membership = await getCurrentMembership();
  const parsedTeamMemberId = teamMemberIdSchema.safeParse(teamMemberId);

  if (!parsedTeamMemberId.success) {
    notFound();
  }

  const parsed = teamMemberFormSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the team member.",
    };
  }

  const teamMember = await db.teamMember.findUnique({
    where: {
      id: parsedTeamMemberId.data,
    },
    select: {
      id: true,
      organizationId: true,
    },
  });

  if (!teamMember || teamMember.organizationId !== membership.organizationId) {
    notFound();
  }

  await db.teamMember.update({
    where: {
      id: teamMember.id,
    },
    data: {
      name: parsed.data.name,
      role: parsed.data.role,
      email: parsed.data.email ?? null,
      phone: parsed.data.phone ?? null,
    },
  });

  revalidatePath("/dashboard/team");
  revalidatePath("/dashboard/projects");

  return {
    ok: true,
    message: "Team member updated.",
  };
}

export async function toggleTeamMemberActive(teamMemberId) {
  const membership = await getCurrentMembership();
  const parsedTeamMemberId = teamMemberIdSchema.safeParse(teamMemberId);

  if (!parsedTeamMemberId.success) {
    notFound();
  }

  const teamMember = await db.teamMember.findUnique({
    where: {
      id: parsedTeamMemberId.data,
    },
    select: {
      id: true,
      active: true,
      organizationId: true,
    },
  });

  if (!teamMember || teamMember.organizationId !== membership.organizationId) {
    notFound();
  }

  await db.teamMember.update({
    where: {
      id: teamMember.id,
    },
    data: {
      active: !teamMember.active,
    },
  });

  revalidatePath("/dashboard/team");
  revalidatePath("/dashboard/projects");

  return {
    ok: true,
    message: teamMember.active ? "Team member deactivated." : "Team member activated.",
  };
}
