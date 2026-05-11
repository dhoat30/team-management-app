export const teamMemberRoles = [
  { value: "ADMIN", label: "Admin" },
  { value: "PROJECT_MANAGER", label: "Project Manager" },
  { value: "TECHNICIAN", label: "Technician" },
  { value: "CREW", label: "Crew" },
];

export function formatTeamMemberRole(role) {
  return (
    teamMemberRoles.find((teamMemberRole) => teamMemberRole.value === role)
      ?.label ?? role
  );
}
