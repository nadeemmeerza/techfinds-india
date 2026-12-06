
import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-auth";
import AdminShell from "@/components/admin/layout/AdminShell";
import GuideForm from "@/components/admin/Guides/GuideForm";

export const dynamic = "force-dynamic";

export default async function NewGuidePage() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={admin}>
      <GuideForm />
    </AdminShell>
  );
}
