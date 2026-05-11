"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { toggleTeamMemberActive } from "@/app/(dashboard)/dashboard/team/actions";
import { Button } from "@/components/ui/button";

export function TeamMemberToggle({ teamMember }) {
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      const result = await toggleTeamMemberActive(teamMember.id);

      if (result.ok) {
        toast.success(result.message);
        return;
      }

      toast.error(result.message);
    });
  }

  return (
    <Button
      disabled={isPending}
      onClick={handleToggle}
      size="sm"
      type="button"
      variant="outline"
    >
      {teamMember.active ? "Deactivate" : "Activate"}
    </Button>
  );
}
