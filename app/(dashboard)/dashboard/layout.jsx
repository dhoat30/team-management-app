import { DashboardSidebar } from "@/components/dashboard-sidebar";

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen md:flex">
      <DashboardSidebar />
      <main className="flex-1 px-6 py-8 md:px-10">{children}</main>
    </div>
  );
}
