
import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-auth";
import AdminShell from "@/components/admin/layout/AdminShell";
import ProductsManager from "@/components/admin/Products/ProductsManager";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  // Verify the admin session on the server.
  const admin = await getCurrentAdmin();

  // Redirect unauthenticated users to the login page.
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={admin}>
      <ProductsManager />
    </AdminShell>
  );
}
