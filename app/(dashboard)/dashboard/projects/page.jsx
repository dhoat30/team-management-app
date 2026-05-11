import Link from "next/link";

import { NewProjectDialog } from "@/components/project-form-dialog";
import { Badge } from "@/components/ui/badge";
import { getCurrentMembership } from "@/lib/current-organization";
import { db } from "@/lib/db";
import { formatProjectStatus } from "@/lib/project-status";

const dateFormatter = new Intl.DateTimeFormat("en-NZ", {
  dateStyle: "medium",
});

export default async function ProjectsPage() {
  const membership = await getCurrentMembership();
  const [projects, projectManagers] = await Promise.all([
    db.project.findMany({
      where: {
        organizationId: membership.organizationId,
      },
      include: {
        _count: {
          select: {
            assignments: true,
          },
        },
        projectManager: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Projects</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manual orchard jobs for {membership.organization.name}.
          </p>
        </div>
        <NewProjectDialog projectManagers={projectManagers} />
      </div>

      {projects.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-card p-10 text-center">
          <h2 className="font-semibold">No projects yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Create your first manual project to start assigning team members.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border bg-card">
          <div className="grid grid-cols-[1fr_150px_160px_120px_120px] border-b bg-muted px-4 py-3 text-sm font-medium text-muted-foreground">
            <span>Title</span>
            <span>Status</span>
            <span>Manager</span>
            <span>Assignments</span>
            <span>Created</span>
          </div>
          <div className="divide-y">
            {projects.map((project) => (
              <Link
                className="grid grid-cols-[1fr_150px_160px_120px_120px] items-center px-4 py-4 text-sm hover:bg-muted/60"
                href={`/dashboard/projects/${project.id}`}
                key={project.id}
              >
                <span className="font-medium">{project.title}</span>
                <span>
                  <Badge variant="outline">
                    {formatProjectStatus(project.status)}
                  </Badge>
                </span>
                <span className="text-muted-foreground">
                  {project.projectManager?.name ?? "Unassigned"}
                </span>
                <span className="text-muted-foreground">
                  {project._count.assignments}
                </span>
                <span className="text-muted-foreground">
                  {dateFormatter.format(project.createdAt)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
