"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  addProjectTask,
  removeProjectTask,
  updateProjectTask,
} from "@/app/(dashboard)/dashboard/projects/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) {
    return `${remainingMinutes} min`;
  }

  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remainingMinutes} min`;
}

const currencyFormatter = new Intl.NumberFormat("en-NZ", {
  style: "currency",
  currency: "NZD",
});

function calculateTaskCost(task) {
  const actualMinutes = Number(task.actualMinutes || 0);
  const hourlyRate = Number(task.hourlyRate || 0);

  return (actualMinutes / 60) * hourlyRate;
}

export function ProjectTasksEditor({ projectId, tasks }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [draftTasks, setDraftTasks] = useState(
    tasks.map((task) => ({
      id: task.id,
      title: task.title,
      estimatedMinutes: String(task.estimatedMinutes),
      actualMinutes: String(task.actualMinutes),
      hourlyRate: (task.hourlyRateCents / 100).toFixed(2),
    })),
  );
  const [newTask, setNewTask] = useState({
    title: "",
    estimatedMinutes: "60",
    actualMinutes: "0",
    hourlyRate: "0",
  });
  const totalEstimatedMinutes = draftTasks.reduce(
    (total, task) => total + Number(task.estimatedMinutes || 0),
    0,
  );
  const totalActualMinutes = draftTasks.reduce(
    (total, task) => total + Number(task.actualMinutes || 0),
    0,
  );
  const totalCost = draftTasks.reduce(
    (total, task) => total + calculateTaskCost(task),
    0,
  );

  function updateDraftTask(taskId, field, value) {
    setDraftTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, [field]: value } : task,
      ),
    );
  }

  function handleResult(result) {
    if (result.ok) {
      toast.success(result.message);
      router.refresh();
      return;
    }

    toast.error(result.message);
  }

  function handleAddTask(event) {
    event.preventDefault();

    startTransition(async () => {
      const result = await addProjectTask(projectId, newTask);
      handleResult(result);

      if (result.ok && result.task) {
        setDraftTasks((currentTasks) => [
          ...currentTasks,
          {
            id: result.task.id,
            title: result.task.title,
            estimatedMinutes: String(result.task.estimatedMinutes),
            actualMinutes: String(result.task.actualMinutes),
            hourlyRate: (result.task.hourlyRateCents / 100).toFixed(2),
          },
        ]);
        setNewTask({
          title: "",
          estimatedMinutes: "60",
          actualMinutes: "0",
          hourlyRate: "0",
        });
      }
    });
  }

  function handleUpdateTask(event, task) {
    event.preventDefault();

    startTransition(async () => {
      const result = await updateProjectTask(task.id, task);
      handleResult(result);
    });
  }

  function handleRemoveTask(taskId) {
    startTransition(async () => {
      const result = await removeProjectTask(taskId);
      handleResult(result);

      if (result.ok) {
        setDraftTasks((currentTasks) =>
          currentTasks.filter((task) => task.id !== taskId),
        );
      }
    });
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <div className="grid grid-cols-[1fr_120px_120px_120px_120px_96px] border-b bg-muted px-4 py-3 text-sm font-medium text-muted-foreground">
        <span>Task</span>
        <span>Est. time</span>
        <span>Actual time</span>
        <span>Rate/hr</span>
        <span>Cost</span>
        <span className="text-right">Actions</span>
      </div>
      {draftTasks.length === 0 ? (
        <div className="px-4 py-5 text-sm text-muted-foreground">
          No subtasks yet.
        </div>
      ) : (
        <div className="divide-y">
          {draftTasks.map((task) => (
            <form
              className="grid grid-cols-[1fr_120px_120px_120px_120px_96px] items-center gap-3 px-4 py-3 text-sm"
              key={task.id}
              onSubmit={(event) => handleUpdateTask(event, task)}
            >
              <Input
                aria-label="Task title"
                onChange={(event) =>
                  updateDraftTask(task.id, "title", event.target.value)
                }
                value={task.title}
              />
              <Input
                aria-label="Estimated minutes"
                min="1"
                onChange={(event) =>
                  updateDraftTask(
                    task.id,
                    "estimatedMinutes",
                    event.target.value,
                  )
                }
                type="number"
                value={task.estimatedMinutes}
              />
              <Input
                aria-label="Actual minutes"
                min="0"
                onChange={(event) =>
                  updateDraftTask(task.id, "actualMinutes", event.target.value)
                }
                type="number"
                value={task.actualMinutes}
              />
              <Input
                aria-label="Hourly rate"
                min="0"
                onChange={(event) =>
                  updateDraftTask(task.id, "hourlyRate", event.target.value)
                }
                step="0.01"
                type="number"
                value={task.hourlyRate}
              />
              <span className="text-muted-foreground">
                {currencyFormatter.format(calculateTaskCost(task))}
              </span>
              <div className="flex justify-end gap-2">
                <Button disabled={isPending} size="sm" type="submit">
                  <Save className="size-4" />
                </Button>
                <Button
                  aria-label="Remove task"
                  disabled={isPending}
                  onClick={() => handleRemoveTask(task.id)}
                  size="sm"
                  type="button"
                  variant="ghost"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </form>
          ))}
        </div>
      )}
      <form
        className="grid grid-cols-[1fr_120px_120px_120px_120px_96px] items-center gap-3 border-t bg-muted/30 px-4 py-3 text-sm"
        onSubmit={handleAddTask}
      >
        <Input
          aria-label="New task title"
          onChange={(event) =>
            setNewTask((task) => ({ ...task, title: event.target.value }))
          }
          placeholder="Add subtask"
          value={newTask.title}
        />
        <Input
          aria-label="New task estimated minutes"
          min="1"
          onChange={(event) =>
            setNewTask((task) => ({
              ...task,
              estimatedMinutes: event.target.value,
            }))
          }
          type="number"
          value={newTask.estimatedMinutes}
        />
        <Input
          aria-label="New task actual minutes"
          min="0"
          onChange={(event) =>
            setNewTask((task) => ({
              ...task,
              actualMinutes: event.target.value,
            }))
          }
          type="number"
          value={newTask.actualMinutes}
        />
        <Input
          aria-label="New task hourly rate"
          min="0"
          onChange={(event) =>
            setNewTask((task) => ({
              ...task,
              hourlyRate: event.target.value,
            }))
          }
          step="0.01"
          type="number"
          value={newTask.hourlyRate}
        />
        <span className="text-muted-foreground">
          {currencyFormatter.format(calculateTaskCost(newTask))}
        </span>
        <Button disabled={isPending} size="sm" type="submit">
          <Plus className="size-4" />
        </Button>
      </form>
      <div className="grid grid-cols-[1fr_120px_120px_120px_120px_96px] border-t bg-muted/60 px-4 py-3 text-sm font-semibold">
        <span>Total</span>
        <span>{formatMinutes(totalEstimatedMinutes)}</span>
        <span>{formatMinutes(totalActualMinutes)}</span>
        <span />
        <span>{currencyFormatter.format(totalCost)}</span>
        <span />
      </div>
    </div>
  );
}
