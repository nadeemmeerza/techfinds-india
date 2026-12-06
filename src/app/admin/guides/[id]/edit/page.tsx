
import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-auth";
import AdminShell from "@/components/admin/layout/AdminShell";
import GuideForm from "@/components/admin/Guides/GuideForm";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditGuidePage({ params }: Props) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  const { id } = await params;

  return (
    <AdminShell admin={admin}>
      <GuideForm guideId={id} />
    </AdminShell>
  );
}
