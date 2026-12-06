
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

// Cookie name used to store the admin session.
const COOKIE_NAME = "techfinds_admin_session";

// Session duration: 8 hours.
const SESSION_DURATION = 60 * 60 * 8;

// Read the secret from environment variables.
const secret = process.env.SESSION_SECRET;

if (!secret || secret.length < 32) {
  throw new Error(
    "SESSION_SECRET must contain at least 32 characters."
  );
}

const secretKey = new TextEncoder().encode(secret);

export interface SessionPayload {
  adminId: string;
  role: "admin";
}

/**
 * Creates a signed session token and stores it in an HTTP-only cookie.
 */
export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT({
    adminId: payload.adminId,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(secretKey);

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION,
  });
}

/**
 * Verifies the session token stored in the browser cookie.
 */
export async function verifySession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.adminId !== "string" ||
      payload.role !== "admin"
    ) {
      return null;
    }

    return {
      adminId: payload.adminId,
      role: "admin",
    };
  } catch {
    return null;
  }
}

/**
 * Deletes the session cookie during logout.
 */
export async function deleteSession() {
  const cookieStore = await cookies();

  cookieStore.delete(COOKIE_NAME);
//   console.log("cookie deleted")
}
