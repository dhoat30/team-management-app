function LoadingBlock({ className = "" }) {
  return <div className={`animate-pulse rounded-md bg-muted ${className}`} />;
}

export function DashboardLoading({ title = "Loading..." }) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <LoadingBlock className="h-8 w-64" />
        <LoadingBlock className="h-4 w-96 max-w-full" />
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="grid grid-cols-4 gap-4 border-b bg-muted/60 px-4 py-3">
          <LoadingBlock className="h-4" />
          <LoadingBlock className="h-4" />
          <LoadingBlock className="h-4" />
          <LoadingBlock className="h-4" />
        </div>
        <div className="divide-y">
          {Array.from({ length: 5 }).map((_, index) => (
            <div className="grid grid-cols-4 gap-4 px-4 py-4" key={index}>
              <LoadingBlock className="h-5" />
              <LoadingBlock className="h-5" />
              <LoadingBlock className="h-5" />
              <LoadingBlock className="h-5" />
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{title}</p>
    </div>
  );
}

export function CalendarLoading() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-3">
          <LoadingBlock className="h-8 w-48" />
          <LoadingBlock className="h-4 w-80 max-w-full" />
        </div>
        <div className="flex gap-2">
          <LoadingBlock className="h-10 w-28" />
          <LoadingBlock className="h-10 w-20" />
          <LoadingBlock className="h-10 w-24" />
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="grid grid-cols-[180px_repeat(7,minmax(80px,1fr))] gap-0 border-b bg-muted/60 px-4 py-3">
          {Array.from({ length: 8 }).map((_, index) => (
            <LoadingBlock className="mx-2 h-5" key={index} />
          ))}
        </div>
        <div className="divide-y">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              className="grid min-h-28 grid-cols-[180px_repeat(7,minmax(80px,1fr))] gap-3 px-4 py-4"
              key={index}
            >
              <LoadingBlock className="h-10" />
              <LoadingBlock className="col-span-2 h-16" />
              <LoadingBlock className="col-span-3 h-16" />
              <LoadingBlock className="col-span-2 h-16" />
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">Loading calendar...</p>
    </div>
  );
}
