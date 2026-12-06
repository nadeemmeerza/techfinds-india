import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-auth";
import AdminShell from "@/components/admin/layout/AdminShell";
import AdminDashboard from "@/components/admin/Dashboard/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  // Verify the session and confirm that the admin account is active.
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={admin}>
      <AdminDashboard />
    </AdminShell>
  );
}