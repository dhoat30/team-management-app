"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { updateProject } from "@/app/(dashboard)/dashboard/projects/actions";
import { Button } from "@/components/ui/button";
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

export function ProjectEditForm({ project, projectManagers }) {
  const [isPending, startTransition] = useTransition();
  const form = useForm({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: project.title,
      address: project.address ?? "",
      description: project.description ?? "",
      status: project.status,
      projectManagerId: project.projectManagerId ?? "",
    },
  });

  function onSubmit(values) {
    startTransition(async () => {
      const result = await updateProject(project.id, values);

      if (result.ok) {
        toast.success(result.message);
        return;
      }

      toast.error(result.message);
    });
  }

  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input className="text-lg font-semibold" {...field} />
                </FormControl>
                <FormMessage name="title" />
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
        </div>
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="No description yet" {...field} />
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
                <Input placeholder="No address yet" {...field} />
              </FormControl>
              <FormMessage name="address" />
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
        <Button disabled={isPending} type="submit">
          <Save className="size-4" />
          {isPending ? "Saving..." : "Save changes"}
        </Button>
      </form>
    </Form>
  );
}
