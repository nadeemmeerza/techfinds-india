
import { NextRequest, NextResponse } from "next/server";
import { ipAddress } from "@vercel/functions";

import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import { verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/auth";
import { adminLoginSchema } from "@/lib/validations/auth";
import { adminLoginRateLimit } from "@/lib/rate-limit";

// Mongoose and bcryptjs require the Node.js runtime.
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    // 1. Identify the client and apply the login rate limit.
    const ip = ipAddress(request) ?? "unknown";

    const { success } = await adminLoginRateLimit.limit(ip);

    if (!success) {
      return NextResponse.json(
        { message: "Too many login attempts. Please try again later." },
        { status: 429 }
      );
    }

    // 2. Parse and validate the incoming request body.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body." },
        { status: 400 }
      );
    }

    const validation = adminLoginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Please check your email and password.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    // 3. Connect to MongoDB and retrieve the admin.
    await connectDB();

    // passwordHash has select:false, so explicitly include it.
    const admin = await Admin.findOne({ email }).select("+passwordHash");

    // 4. Verify credentials and account status.
    // Use the same error for all credential failures.
    if (
      !admin ||
      admin.status !== "active" ||
      !(await verifyPassword(password, admin.passwordHash))
    ) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    // 5. Create the HTTP-only session cookie.
    await createSession({
      adminId: admin._id.toString(),
      role: admin.role,
    });

    // 6. Record the successful login.
    admin.lastLoginAt = new Date();
    await admin.save();

    // Never return the password hash or the full admin document.
    return NextResponse.json({
      message: "Login successful.",
      admin: {
        id: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
