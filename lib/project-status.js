export const projectStatuses = [
  { value: "DRAFT", label: "Draft" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "COMPLETE", label: "Complete" },
  { value: "CANCELLED", label: "Cancelled" },
];

export function formatProjectStatus(status) {
  return (
    projectStatuses.find((projectStatus) => projectStatus.value === status)
      ?.label ?? status
  );
}
