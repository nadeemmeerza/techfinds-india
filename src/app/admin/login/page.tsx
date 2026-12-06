
import { redirect } from "next/navigation";

import { getCurrentAdmin } from "@/lib/admin-auth";
import LoginForm from "@/components/admin/LoginForm";

export default async function AdminLoginPage() {
  // If an administrator is already logged in,
  // don't show the login page again.
  const admin = await getCurrentAdmin();

  if (admin) {
    redirect("/admin/dashboard");
  }

  return (
    <main>
      <LoginForm />
    </main>
  );
}
