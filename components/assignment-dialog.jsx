"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { addAssignment } from "@/app/(dashboard)/dashboard/projects/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { assignmentFormSchema } from "@/lib/schemas/projects";

export function AddAssignmentDialog({ projectId, tasks, teamMembers }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useForm({
    resolver: zodResolver(assignmentFormSchema),
    defaultValues: {
      teamMemberIds: [],
      projectTaskId: "",
      date: "",
      endDate: "",
    },
  });

  function onSubmit(values) {
    startTransition(async () => {
      const result = await addAssignment(projectId, values);

      if (result.ok) {
        toast.success(result.message);
        form.reset();
        setOpen(false);
        return;
      }

      toast.error(result.message);
    });
  }

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger asChild>
        <Button
          disabled={teamMembers.length === 0 || tasks.length === 0}
          variant="outline"
        >
          <Plus className="size-4" />
          Add assignment
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add assignment</DialogTitle>
          <DialogDescription>
            Assign an active team member to this project for one day or a date
            range.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="projectTaskId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subtask</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a subtask" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {tasks.map((task) => (
                        <SelectItem key={task.id} value={task.id}>
                          {task.title}
                        </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  <FormMessage name="projectTaskId" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="teamMemberIds"
              render={() => (
                <FormItem>
                  <FormLabel>Crew</FormLabel>
                  <div className="min-h-10 rounded-md border bg-background p-3">
                    {teamMembers.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Add active team members first.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {teamMembers.map((teamMember) => (
                          <label
                            className="flex items-center gap-2 text-sm"
                            key={teamMember.id}
                          >
                            <input
                              className="size-4 accent-primary"
                              type="checkbox"
                              value={teamMember.id}
                              {...form.register("teamMemberIds")}
                            />
                            <span>{teamMember.name}</span>
                          </label>
                      ))}
                      </div>
                    )}
                  </div>
                  <FormMessage name="teamMemberIds" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage name="date" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="endDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage name="endDate" />
                </FormItem>
              )}
            />
            <Button className="w-full" disabled={isPending} type="submit">
              {isPending ? "Adding..." : "Add assignment"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
