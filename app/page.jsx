import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
        <div className="max-w-2xl space-y-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Kiwifruit field service management
          </p>
          <h1 className="text-5xl font-semibold tracking-normal text-foreground sm:text-6xl">
            Orchard OS
          </h1>
          <p className="text-lg leading-8 text-muted-foreground">
            A focused operating base for orchard contractor projects, crews, and
            schedules.
          </p>
          <Button asChild>
            <Link href="/dashboard">Open dashboard</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
