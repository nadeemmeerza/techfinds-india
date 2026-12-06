
import bcrypt from "bcryptjs";

// Cost factor controls the computational effort of hashing.
const SALT_ROUNDS = 12;

/**
 * Hashes a plain-text password before storing it.
 */
export async function hashPassword(
  password: string
): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compares a login password with its stored hash.
 */
export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}
