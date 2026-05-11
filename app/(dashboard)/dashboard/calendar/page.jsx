import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCurrentMembership } from "@/lib/current-organization";
import { db } from "@/lib/db";

const dayFormatter = new Intl.DateTimeFormat("en-NZ", {
  weekday: "short",
});

const dateFormatter = new Intl.DateTimeFormat("en-NZ", {
  day: "numeric",
  month: "short",
});

const rangeFormatter = new Intl.DateTimeFormat("en-NZ", {
  dateStyle: "medium",
});

function startOfDay(date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

function addDays(date, days) {
  const value = new Date(date);
  value.setDate(value.getDate() + days);
  return value;
}

function startOfWeek(date) {
  const value = startOfDay(date);
  const day = value.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  return addDays(value, mondayOffset);
}

function parseWeekStart(value) {
  if (!value) {
    return startOfWeek(new Date());
  }

  const parsed = new Date(`${value}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return startOfWeek(new Date());
  }

  return startOfWeek(parsed);
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getAssignmentEndDate(assignment) {
  return assignment.endDate ?? assignment.date;
}

function getVisibleSpan(assignment, weekStart) {
  const weekEnd = addDays(weekStart, 6);
  const assignmentStart = startOfDay(assignment.date);
  const assignmentEnd = startOfDay(getAssignmentEndDate(assignment));
  const visibleStart = assignmentStart < weekStart ? weekStart : assignmentStart;
  const visibleEnd = assignmentEnd > weekEnd ? weekEnd : assignmentEnd;
  const startOffset = Math.round(
    (visibleStart.getTime() - weekStart.getTime()) / 86_400_000,
  );
  const duration =
    Math.round((visibleEnd.getTime() - visibleStart.getTime()) / 86_400_000) +
    1;

  return {
    gridColumn: `${startOffset + 2} / span ${duration}`,
  };
}

function formatAssignmentRange(assignment) {
  const start = rangeFormatter.format(assignment.date);
  const endDate = getAssignmentEndDate(assignment);

  if (startOfDay(assignment.date).getTime() === startOfDay(endDate).getTime()) {
    return start;
  }

  return `${start} to ${rangeFormatter.format(endDate)}`;
}

export default async function CalendarPage({ searchParams }) {
  const params = await searchParams;
  const weekStart = parseWeekStart(params?.week);
  const weekEnd = addDays(weekStart, 6);
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const previousWeek = addDays(weekStart, -7);
  const nextWeek = addDays(weekStart, 7);
  const membership = await getCurrentMembership();
  const [crewMembers, assignments] = await Promise.all([
    db.teamMember.findMany({
      where: {
        organizationId: membership.organizationId,
        active: true,
      },
      orderBy: {
        name: "asc",
      },
    }),
    db.assignment.findMany({
      where: {
        project: {
          organizationId: membership.organizationId,
        },
        date: {
          lte: weekEnd,
        },
        OR: [
          {
            endDate: null,
          },
          {
            endDate: {
              gte: weekStart,
            },
          },
        ],
      },
      include: {
        project: {
          select: {
            id: true,
            title: true,
            address: true,
            projectManager: {
              select: {
                name: true,
              },
            },
          },
        },
        projectTask: {
          select: {
            title: true,
          },
        },
        teamMember: {
          select: {
            id: true,
          },
        },
      },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    }),
  ]);
  const assignmentsByCrew = new Map(
    crewMembers.map((crewMember) => [crewMember.id, []]),
  );

  for (const assignment of assignments) {
    assignmentsByCrew.get(assignment.teamMember.id)?.push(assignment);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Calendar</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Crew schedule by subtask for {membership.organization.name}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link href={`/dashboard/calendar?week=${toDateInputValue(previousWeek)}`}>
              <ChevronLeft className="size-4" />
              Previous
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard/calendar">Today</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/dashboard/calendar?week=${toDateInputValue(nextWeek)}`}>
              Next
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        <div className="grid grid-cols-[180px_repeat(7,minmax(130px,1fr))] border-b bg-muted text-sm font-medium text-muted-foreground">
          <div className="border-r px-4 py-3">Crew</div>
          {days.map((day) => (
            <div className="border-r px-4 py-3 last:border-r-0" key={day.toISOString()}>
              <div>{dayFormatter.format(day)}</div>
              <div className="text-foreground">{dateFormatter.format(day)}</div>
            </div>
          ))}
        </div>

        {crewMembers.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Add active team members before using the calendar.
          </div>
        ) : (
          <div className="divide-y">
            {crewMembers.map((crewMember) => {
              const crewAssignments = assignmentsByCrew.get(crewMember.id) ?? [];

              return (
                <div
                  className="grid min-h-28 grid-cols-[180px_repeat(7,minmax(130px,1fr))]"
                  key={crewMember.id}
                >
                  <div className="border-r bg-muted/30 px-4 py-4">
                    <div className="font-medium">{crewMember.name}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {crewAssignments.length} assignment
                      {crewAssignments.length === 1 ? "" : "s"}
                    </div>
                  </div>
                  <div className="col-span-7 grid grid-cols-subgrid gap-y-2 p-2">
                    {days.map((day) => (
                      <div
                        className="min-h-20 border-r border-dashed last:border-r-0"
                        key={day.toISOString()}
                      />
                    ))}
                    {crewAssignments.map((assignment) => (
                      <Link
                        className="z-10 min-h-16 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-sm shadow-sm hover:bg-primary/15"
                        href={`/dashboard/projects/${assignment.project.id}`}
                        key={assignment.id}
                        style={getVisibleSpan(assignment, weekStart)}
                      >
                        <div className="flex items-center gap-2">
                          <Badge className="bg-background" variant="outline">
                            {assignment.projectTask?.title ?? "Subtask"}
                          </Badge>
                        </div>
                        <div className="mt-2 font-medium">
                          {assignment.project.title}
                        </div>
                        <div className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                          {assignment.project.address ?? "No address"}
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">
                          {formatAssignmentRange(assignment)}
                        </div>
                        {assignment.project.projectManager ? (
                          <div className="mt-1 text-xs text-muted-foreground">
                            PM: {assignment.project.projectManager.name}
                          </div>
                        ) : null}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {assignments.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
          No assignments overlap this week.
        </div>
      ) : null}
    </div>
  );
}
