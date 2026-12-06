
import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import { verifySession } from "@/lib/auth";

// Safe admin information returned to the application.
// Password hashes and other sensitive fields are excluded.
export interface CurrentAdmin {
  id: string;
  name: string;
  email: string;
  role: "admin";
}

export async function getCurrentAdmin(): Promise<CurrentAdmin | null> {
  // 1. Verify the session cookie.
  const session = await verifySession();

  if (!session) {
    return null;
  }

  // 2. Connect to the database.
  await connectDB();

  // 3. Fetch the current admin account.
  const admin = await Admin.findById(session.adminId).select(
    "name email role status"
  );

  // 4. Reject missing, suspended, or invalid accounts.
  if (!admin || admin.status !== "active" || admin.role !== "admin") {
    return null;
  }

  // 5. Return only safe information.
  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    role: admin.role,
  };
}
