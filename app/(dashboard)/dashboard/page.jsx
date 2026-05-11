import { auth } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await auth();
  const name = session?.user?.name || session?.user?.email || "there";

  return (
    <div className="space-y-8">
      <div>
     
        <p className="mt-2 text-muted-foreground">
          Your project schedule will appear here once work starts flowing in.
        </p>
      </div>
      <div className="rounded-lg border border-dashed bg-card p-10 text-center text-muted-foreground">
        No projects scheduled yet.
      </div>
    </div>
  );
}
