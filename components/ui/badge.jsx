import { cn } from "@/lib/utils";

function Badge({ className, variant = "default", ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-1 text-xs font-medium",
        variant === "outline"
          ? "border border-border text-foreground"
          : "bg-secondary text-secondary-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
