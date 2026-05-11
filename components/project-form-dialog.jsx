"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

import { createProject } from "@/app/(dashboard)/dashboard/projects/actions";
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
import { Textarea } from "@/components/ui/textarea";
import { projectStatuses } from "@/lib/project-status";
import { projectFormSchema } from "@/lib/schemas/projects";

export function NewProjectDialog({ projectManagers }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useForm({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: "",
      address: "",
      description: "",
      status: "DRAFT",
      projectManagerId: "",
      tasks: [],
    },
  });
  const { append, fields, remove } = useFieldArray({
    control: form.control,
    name: "tasks",
  });

  function onSubmit(values) {
    startTransition(async () => {
      const result = await createProject(values);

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
        <Button>
          <Plus className="size-4" />
          New Project
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>
            Create a manual project before it appears on schedules or boards.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input autoFocus placeholder="Winter pruning block A" {...field} />
                  </FormControl>
                  <FormMessage name="title" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Optional project notes" {...field} />
                  </FormControl>
                  <FormMessage name="description" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Orchard Road, Te Puke" {...field} />
                  </FormControl>
                  <FormMessage name="address" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {projectStatuses.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage name="status" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="projectManagerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project manager</FormLabel>
                  <Select
                    onValueChange={(value) =>
                      field.onChange(value === "none" ? "" : value)
                    }
                    value={field.value || "none"}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose manager" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">No manager</SelectItem>
                      {projectManagers.map((teamMember) => (
                        <SelectItem key={teamMember.id} value={teamMember.id}>
                          {teamMember.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage name="projectManagerId" />
                </FormItem>
              )}
            />
            <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-medium">Subtasks</h3>
                  <p className="text-sm text-muted-foreground">
                    Add the work steps and estimated time for each one.
                  </p>
                </div>
                <Button
                  onClick={() =>
                    append({
                      title: "",
                      estimatedMinutes: 60,
                      actualMinutes: 0,
                      hourlyRate: 0,
                    })
                  }
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <Plus className="size-4" />
                  Add task
                </Button>
              </div>
              {fields.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No subtasks added yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <div
                      className="grid gap-3 rounded-md border bg-background p-3 sm:grid-cols-[1fr_120px_120px_120px_36px]"
                      key={field.id}
                    >
                      <div className="space-y-2">
                        <FormLabel htmlFor={`tasks.${index}.title`}>
                          Task
                        </FormLabel>
                        <Input
                          id={`tasks.${index}.title`}
                          placeholder="Spray application"
                          {...form.register(`tasks.${index}.title`)}
                        />
                        {form.formState.errors.tasks?.[index]?.title?.message ? (
                          <p className="text-sm font-medium text-destructive">
                            {form.formState.errors.tasks[index].title.message}
                          </p>
                        ) : null}
                      </div>
                      <div className="space-y-2">
                        <FormLabel htmlFor={`tasks.${index}.estimatedMinutes`}>
                          Est. minutes
                        </FormLabel>
                        <Input
                          id={`tasks.${index}.estimatedMinutes`}
                          min="1"
                          type="number"
                          {...form.register(`tasks.${index}.estimatedMinutes`)}
                        />
                        {form.formState.errors.tasks?.[index]?.estimatedMinutes
                          ?.message ? (
                          <p className="text-sm font-medium text-destructive">
                            {
                              form.formState.errors.tasks[index]
                                .estimatedMinutes.message
                            }
                          </p>
                        ) : null}
                      </div>
                      <div className="space-y-2">
                        <FormLabel htmlFor={`tasks.${index}.actualMinutes`}>
                          Actual minutes
                        </FormLabel>
                        <Input
                          id={`tasks.${index}.actualMinutes`}
                          min="0"
                          type="number"
                          {...form.register(`tasks.${index}.actualMinutes`)}
                        />
                        {form.formState.errors.tasks?.[index]?.actualMinutes
                          ?.message ? (
                          <p className="text-sm font-medium text-destructive">
                            {
                              form.formState.errors.tasks[index].actualMinutes
                                .message
                            }
                          </p>
                        ) : null}
                      </div>
                      <div className="space-y-2">
                        <FormLabel htmlFor={`tasks.${index}.hourlyRate`}>
                          Rate/hr
                        </FormLabel>
                        <Input
                          id={`tasks.${index}.hourlyRate`}
                          min="0"
                          step="0.01"
                          type="number"
                          {...form.register(`tasks.${index}.hourlyRate`)}
                        />
                        {form.formState.errors.tasks?.[index]?.hourlyRate
                          ?.message ? (
                          <p className="text-sm font-medium text-destructive">
                            {
                              form.formState.errors.tasks[index].hourlyRate
                                .message
                            }
                          </p>
                        ) : null}
                      </div>
                      <Button
                        aria-label="Remove task"
                        className="self-end"
                        onClick={() => remove(index)}
                        size="sm"
                        type="button"
                        variant="ghost"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Button className="w-full" disabled={isPending} type="submit">
              {isPending ? "Creating..." : "Create project"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
