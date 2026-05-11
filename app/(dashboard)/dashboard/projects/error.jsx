"use client";

import { Button } from "@/components/ui/button";

export default function ProjectsError({ error, reset }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Projects failed to load</h1>
      <p className="text-sm text-muted-foreground">{error.message}</p>
      <Button onClick={reset} type="button">
        Try again
      </Button>
    </div>
  );
}
