import { notFound } from "next/navigation";

import { AddAssignmentDialog } from "@/components/assignment-dialog";
import { ProjectEditForm } from "@/components/project-edit-form";
import { ProjectTasksEditor } from "@/components/project-tasks-editor";
import { RemoveAssignmentButton } from "@/components/remove-assignment-button";
import { Badge } from "@/components/ui/badge";
import { getCurrentMembership } from "@/lib/current-organization";
import { db } from "@/lib/db";
import { formatProjectStatus } from "@/lib/project-status";

const dateFormatter = new Intl.DateTimeFormat("en-NZ", {
  dateStyle: "full",
});

function formatAssignmentDates(assignment) {
  const startDate = dateFormatter.format(assignment.date);

  if (!assignment.endDate) {
    return startDate;
  }

  return `${startDate} to ${dateFormatter.format(assignment.endDate)}`;
}

function getAssignmentGroupKey(assignment) {
  return [
    assignment.projectTask?.id ?? "none",
    assignment.date.toISOString(),
    assignment.endDate?.toISOString() ?? "none",
  ].join(":");
}

function groupAssignments(assignments) {
  const groupedAssignments = new Map();

  for (const assignment of assignments) {
    const key = getAssignmentGroupKey(assignment);
    const existingAssignment = groupedAssignments.get(key);

    if (existingAssignment) {
      existingAssignment.teamMembers.push(assignment.teamMember);
      existingAssignment.assignmentIds.push(assignment.id);
      continue;
    }

    groupedAssignments.set(key, {
      assignmentIds: [assignment.id],
      date: assignment.date,
      endDate: assignment.endDate,
      projectTask: assignment.projectTask,
      teamMembers: [assignment.teamMember],
    });
  }

  return [...groupedAssignments.values()];
}

export default async function ProjectDetailPage({ params }) {
  const { id } = await params;
  const membership = await getCurrentMembership();
  const [project, crewMembers, projectManagers] = await Promise.all([
    db.project.findFirst({
      where: {
        id,
        organizationId: membership.organizationId,
      },
      include: {
        assignments: {
          include: {
            projectTask: true,
            teamMember: true,
          },
          orderBy: {
            date: "asc",
          },
        },
        tasks: {
          orderBy: {
            createdAt: "asc",
          },
        },
        projectManager: true,
      },
    }),
    db.teamMember.findMany({
      where: {
        organizationId: membership.organizationId,
        active: true,
      },
      orderBy: {
        name: "asc",
      },
    }),
    db.teamMember.findMany({
      where: {
        organizationId: membership.organizationId,
        active: true,
        role: "PROJECT_MANAGER",
      },
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  if (!project) {
    notFound();
  }

  const groupedAssignments = groupAssignments(project.assignments);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Badge variant="outline">{formatProjectStatus(project.status)}</Badge>
          <h1 className="mt-3 text-3xl font-semibold">{project.title}</h1>
        </div>
      </div>

      <section className="rounded-lg border bg-card p-6">
        <ProjectEditForm
          project={{
            id: project.id,
            title: project.title,
            address: project.address,
            description: project.description,
            status: project.status,
            projectManagerId: project.projectManagerId,
          }}
          projectManagers={projectManagers}
        />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <h2 className="text-sm font-medium text-muted-foreground">Address</h2>
          <p className="mt-2 text-sm font-medium">
            {project.address || "No address set"}
          </p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <h2 className="text-sm font-medium text-muted-foreground">
            Project manager
          </h2>
          <p className="mt-2 text-sm font-medium">
            {project.projectManager?.name ?? "Unassigned"}
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Subtasks</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Estimated work needed to complete this project.
          </p>
        </div>

        <ProjectTasksEditor projectId={project.id} tasks={project.tasks} />
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Assignments</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Team members assigned to this project by date.
            </p>
          </div>
          <AddAssignmentDialog
            projectId={project.id}
            tasks={project.tasks}
            teamMembers={crewMembers}
          />
        </div>

        {groupedAssignments.length === 0 ? (
          <div className="rounded-lg border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            No assignments yet.
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border bg-card">
            <div className="grid grid-cols-[1fr_1fr_1fr_80px] border-b bg-muted px-4 py-3 text-sm font-medium text-muted-foreground">
              <span>Subtask</span>
              <span>Team member</span>
              <span>Date</span>
              <span className="text-right">Action</span>
            </div>
            <div className="divide-y">
              {groupedAssignments.map((assignment) => (
                <div
                  className="grid grid-cols-[1fr_1fr_1fr_80px] items-center px-4 py-4 text-sm"
                  key={assignment.assignmentIds.join("-")}
                >
                  <span className="font-medium">
                    {assignment.projectTask?.title ?? "Unassigned"}
                  </span>
                  <span className="font-medium">
                    {assignment.teamMembers
                      .map((teamMember) => teamMember.name)
                      .join(", ")}
                  </span>
                  <span className="text-muted-foreground">
                    {formatAssignmentDates(assignment)}
                  </span>
                  <span className="text-right">
                    {assignment.assignmentIds.map((assignmentId) => (
                      <RemoveAssignmentButton
                        assignmentId={assignmentId}
                        key={assignmentId}
                      />
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {crewMembers.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Add an active team member before creating assignments.
          </p>
        ) : null}
        {project.tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Add a subtask before creating assignments.
          </p>
        ) : null}
      </section>
    </div>
  );
}
