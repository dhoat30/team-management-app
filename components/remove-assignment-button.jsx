"use client";

import { Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import { removeAssignment } from "@/app/(dashboard)/dashboard/projects/actions";
import { Button } from "@/components/ui/button";

export function RemoveAssignmentButton({ assignmentId }) {
  const [isPending, startTransition] = useTransition();

  function handleRemove() {
    startTransition(async () => {
      const result = await removeAssignment(assignmentId);

      if (result.ok) {
        toast.success(result.message);
        return;
      }

      toast.error(result.message);
    });
  }

  return (
    <Button
      aria-label="Remove assignment"
      disabled={isPending}
      onClick={handleRemove}
      size="sm"
      type="button"
      variant="ghost"
    >
      <Trash2 className="size-4" />
    </Button>
  );
}
