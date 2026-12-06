
import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-auth";
import AdminShell from "@/components/admin/layout/AdminShell";

import styles from "./showcase.module.scss";
import ShowcaseProductForm from "./ShowcaseProductForm";

export const dynamic = "force-dynamic";

export default async function HomepageShowcasePage() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell admin={admin}>
      <div className={styles.page}>
        <div className={styles.header}>
          <div>
            <span className="eyebrow">Website appearance</span>
            <h1>Homepage Showcase</h1>
            <p>
              Choose which products appear in your homepage showcase.
              Manage visibility and display order.
            </p>
          </div>
        </div>

        <ShowcaseProductForm />
      </div>
    </AdminShell>
  );
}
