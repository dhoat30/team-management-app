"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";

import { getCurrentMembership } from "@/lib/current-organization";
import { db } from "@/lib/db";
import {
  assignmentFormSchema,
  assignmentIdSchema,
  projectFormSchema,
  projectIdSchema,
  projectTaskFormSchema,
  projectTaskIdSchema,
} from "@/lib/schemas/projects";

async function requireProjectForCurrentOrg(projectId) {
  const membership = await getCurrentMembership();
  const project = await db.project.findUnique({
    where: {
      id: projectId,
    },
    select: {
      id: true,
      organizationId: true,
    },
  });

  if (!project || project.organizationId !== membership.organizationId) {
    notFound();
  }

  return { membership, project };
}

async function getValidActiveTeamMemberIds(organizationId, teamMemberIds) {
  const uniqueIds = [...new Set(teamMemberIds.filter(Boolean))];

  if (uniqueIds.length === 0) {
    return [];
  }

  const teamMembers = await db.teamMember.findMany({
    where: {
      id: {
        in: uniqueIds,
      },
      organizationId,
      active: true,
    },
    select: {
      id: true,
    },
  });

  if (teamMembers.length !== uniqueIds.length) {
    notFound();
  }

  return uniqueIds;
}

async function requireActiveProjectManager(organizationId, teamMemberId) {
  if (!teamMemberId) {
    return;
  }

  const teamMember = await db.teamMember.findUnique({
    where: {
      id: teamMemberId,
    },
    select: {
      active: true,
      organizationId: true,
      role: true,
    },
  });

  if (
    !teamMember ||
    !teamMember.active ||
    teamMember.organizationId !== organizationId ||
    teamMember.role !== "PROJECT_MANAGER"
  ) {
    notFound();
  }
}

async function requireProjectTaskForCurrentOrg(taskId) {
  const membership = await getCurrentMembership();
  const task = await db.projectTask.findUnique({
    where: {
      id: taskId,
    },
    include: {
      project: {
        select: {
          id: true,
          organizationId: true,
        },
      },
    },
  });

  if (!task || task.project.organizationId !== membership.organizationId) {
    notFound();
  }

  return { membership, task };
}

export async function createProject(values) {
  const membership = await getCurrentMembership();
  const parsed = projectFormSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the project details.",
    };
  }

  await requireActiveProjectManager(
    membership.organizationId,
    parsed.data.projectManagerId,
  );
  const project = await db.project.create({
    data: {
      organizationId: membership.organizationId,
      title: parsed.data.title,
      address: parsed.data.address || null,
      description: parsed.data.description || null,
      status: parsed.data.status,
      projectManagerId: parsed.data.projectManagerId || null,
      tasks:
        parsed.data.tasks.length > 0
          ? {
              create: parsed.data.tasks.map((task) => ({
                title: task.title,
                estimatedMinutes: task.estimatedMinutes,
                actualMinutes: task.actualMinutes,
                hourlyRateCents: Math.round(task.hourlyRate * 100),
              })),
            }
          : undefined,
    },
  });

  revalidatePath("/dashboard/projects");

  return {
    ok: true,
    message: "Project created.",
    projectId: project.id,
  };
}

export async function updateProject(projectId, values) {
  const parsedProjectId = projectIdSchema.safeParse(projectId);

  if (!parsedProjectId.success) {
    notFound();
  }

  await requireProjectForCurrentOrg(parsedProjectId.data);

  const parsed = projectFormSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the project details.",
    };
  }

  const membership = await getCurrentMembership();
  await requireActiveProjectManager(
    membership.organizationId,
    parsed.data.projectManagerId,
  );

  await db.project.update({
    where: {
      id: parsedProjectId.data,
    },
    data: {
      title: parsed.data.title,
      address: parsed.data.address || null,
      description: parsed.data.description || null,
      status: parsed.data.status,
      projectManagerId: parsed.data.projectManagerId || null,
    },
  });

  revalidatePath("/dashboard/projects");
  revalidatePath(`/dashboard/projects/${parsedProjectId.data}`);

  return {
    ok: true,
    message: "Project updated.",
  };
}

export async function addAssignment(projectId, values) {
  const parsedProjectId = projectIdSchema.safeParse(projectId);

  if (!parsedProjectId.success) {
    notFound();
  }

  const { membership } = await requireProjectForCurrentOrg(parsedProjectId.data);
  const parsed = assignmentFormSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the assignment.",
    };
  }

  const teamMemberIds = await getValidActiveTeamMemberIds(
    membership.organizationId,
    parsed.data.teamMemberIds,
  );

  const projectTask = await db.projectTask.findUnique({
    where: {
      id: parsed.data.projectTaskId,
    },
    select: {
      id: true,
      projectId: true,
    },
  });

  if (!projectTask || projectTask.projectId !== parsedProjectId.data) {
    notFound();
  }

  await db.assignment.createMany({
    data: teamMemberIds.map((teamMemberId) => ({
      projectId: parsedProjectId.data,
      projectTaskId: projectTask.id,
      teamMemberId,
      date: new Date(`${parsed.data.date}T00:00:00.000Z`),
      endDate: parsed.data.endDate
        ? new Date(`${parsed.data.endDate}T00:00:00.000Z`)
        : null,
    })),
  });

  revalidatePath("/dashboard/projects");
  revalidatePath(`/dashboard/projects/${parsedProjectId.data}`);

  return {
    ok: true,
    message: "Assignment added.",
  };
}

export async function addProjectTask(projectId, values) {
  const parsedProjectId = projectIdSchema.safeParse(projectId);

  if (!parsedProjectId.success) {
    notFound();
  }

  await requireProjectForCurrentOrg(parsedProjectId.data);

  const parsed = projectTaskFormSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the subtask.",
    };
  }

  const task = await db.projectTask.create({
    data: {
      projectId: parsedProjectId.data,
      title: parsed.data.title,
      estimatedMinutes: parsed.data.estimatedMinutes,
      actualMinutes: parsed.data.actualMinutes,
      hourlyRateCents: Math.round(parsed.data.hourlyRate * 100),
    },
  });

  revalidatePath(`/dashboard/projects/${parsedProjectId.data}`);

  return {
    ok: true,
    message: "Subtask added.",
    task: {
      id: task.id,
      title: task.title,
      estimatedMinutes: task.estimatedMinutes,
      actualMinutes: task.actualMinutes,
      hourlyRateCents: task.hourlyRateCents,
    },
  };
}

export async function updateProjectTask(taskId, values) {
  const parsedTaskId = projectTaskIdSchema.safeParse(taskId);

  if (!parsedTaskId.success) {
    notFound();
  }

  const { task } = await requireProjectTaskForCurrentOrg(parsedTaskId.data);
  const parsed = projectTaskFormSchema.safeParse(values);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the subtask.",
    };
  }

  await db.projectTask.update({
    where: {
      id: task.id,
    },
    data: {
      title: parsed.data.title,
      estimatedMinutes: parsed.data.estimatedMinutes,
      actualMinutes: parsed.data.actualMinutes,
      hourlyRateCents: Math.round(parsed.data.hourlyRate * 100),
    },
  });

  revalidatePath(`/dashboard/projects/${task.project.id}`);

  return {
    ok: true,
    message: "Subtask updated.",
  };
}

export async function removeProjectTask(taskId) {
  const parsedTaskId = projectTaskIdSchema.safeParse(taskId);

  if (!parsedTaskId.success) {
    notFound();
  }

  const { task } = await requireProjectTaskForCurrentOrg(parsedTaskId.data);

  await db.projectTask.delete({
    where: {
      id: task.id,
    },
  });

  revalidatePath(`/dashboard/projects/${task.project.id}`);

  return {
    ok: true,
    message: "Subtask removed.",
  };
}

export async function removeAssignment(assignmentId) {
  const parsedAssignmentId = assignmentIdSchema.safeParse(assignmentId);

  if (!parsedAssignmentId.success) {
    notFound();
  }

  const membership = await getCurrentMembership();
  const assignment = await db.assignment.findUnique({
    where: {
      id: parsedAssignmentId.data,
    },
    include: {
      project: {
        select: {
          id: true,
          organizationId: true,
        },
      },
    },
  });

  if (
    !assignment ||
    assignment.project.organizationId !== membership.organizationId
  ) {
    notFound();
  }

  await db.assignment.delete({
    where: {
      id: parsedAssignmentId.data,
    },
  });

  revalidatePath("/dashboard/projects");
  revalidatePath(`/dashboard/projects/${assignment.project.id}`);

  return {
    ok: true,
    message: "Assignment removed.",
  };
}
