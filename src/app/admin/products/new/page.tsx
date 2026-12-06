import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-auth";
import AdminShell from "@/components/admin/layout/AdminShell";
import ProductForm from "@/components/admin/Products/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  // Ensure only authenticated administrators can access this page.
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={admin}>
      <ProductForm />
    </AdminShell>
  );
}