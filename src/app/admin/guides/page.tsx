
import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-auth";
import AdminShell from "@/components/admin/layout/AdminShell";
import GuidesManager from "@/components/admin/Guides/GuidesManager";

export const dynamic = "force-dynamic";

export default async function GuidesPage() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={admin}>
      <GuidesManager />
    </AdminShell>
  );
}
