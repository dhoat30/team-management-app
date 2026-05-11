import { AddTeamMemberDialog } from "@/components/team-member-dialog";
import { EditTeamMemberDialog } from "@/components/team-member-edit-dialog";
import { TeamMemberToggle } from "@/components/team-member-toggle";
import { Badge } from "@/components/ui/badge";
import { getCurrentMembership } from "@/lib/current-organization";
import { db } from "@/lib/db";
import { formatTeamMemberRole } from "@/lib/team-member-role";

export default async function TeamPage() {
  const membership = await getCurrentMembership();
  const teamMembers = await db.teamMember.findMany({
    where: {
      organizationId: membership.organizationId,
    },
    orderBy: [{ active: "desc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Team</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Active crew members can be assigned to project dates.
          </p>
        </div>
        <AddTeamMemberDialog />
      </div>

      {teamMembers.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-card p-10 text-center">
          <h2 className="font-semibold">No team members yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Add your first worker before creating assignments.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border bg-card">
          <div className="grid grid-cols-[1fr_1fr_1fr_150px_120px_120px] border-b bg-muted px-4 py-3 text-sm font-medium text-muted-foreground">
            <span>Name</span>
            <span>Email</span>
            <span>Phone</span>
            <span>Role</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y">
            {teamMembers.map((teamMember) => (
              <div
                className="grid grid-cols-[1fr_1fr_1fr_150px_120px_120px] items-center px-4 py-4 text-sm"
                key={teamMember.id}
              >
                <span className="font-medium">{teamMember.name}</span>
                <span className="text-muted-foreground">
                  {teamMember.email ?? "—"}
                </span>
                <span className="text-muted-foreground">
                  {teamMember.phone ?? "—"}
                </span>
                <span className="text-muted-foreground">
                  {formatTeamMemberRole(teamMember.role)}
                </span>
                <span>
                  <Badge variant="outline">
                    {teamMember.active ? "Active" : "Inactive"}
                  </Badge>
                </span>
                <span className="flex justify-end gap-2">
                  <EditTeamMemberDialog teamMember={teamMember} />
                  <TeamMemberToggle teamMember={teamMember} />
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
