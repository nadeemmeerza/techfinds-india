import { redirect, notFound } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-auth";
import AdminShell from "@/components/admin/layout/AdminShell";
import ProductForm from "@/components/admin/Products/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await getCurrentAdmin();

  if (!admin) redirect("/admin/login");

  const { id } = await params;

  return (
    <AdminShell admin={admin}>
      <ProductForm productId={id} />
    </AdminShell>
  );
}