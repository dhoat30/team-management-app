import Link from "next/link";
import { CalendarDays, ClipboardList, LayoutDashboard, Users } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/projects", label: "Projects", icon: ClipboardList },
  { href: "/dashboard/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/dashboard/team", label: "Team", icon: Users },
];

export function DashboardSidebar() {
  return (
    <aside className="border-border bg-sidebar text-sidebar-foreground md:min-h-screen md:w-64 md:border-r">
      <div className="border-b border-border px-6 py-5">
        <Link className="text-lg font-semibold" href="/dashboard">
          Orchard OS
        </Link>
      </div>
      <nav className="grid gap-1 p-3">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <Link
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              href={link.href}
              key={link.href}
            >
              <Icon aria-hidden="true" className="size-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
