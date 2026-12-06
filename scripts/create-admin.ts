import { loadEnvConfig } from "@next/env";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import mongoose from "mongoose";

// Load environment variables from .env.local.
loadEnvConfig(process.cwd());

// Read a password without displaying its actual characters.
function askHidden(question: string): Promise<string> {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    return Promise.reject(
      new Error("Please run this script in an interactive terminal."),
    );
  }

  return new Promise((resolve, reject) => {
    let password = "";

    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();

    const cleanup = () => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(false);
      stdout.write("\n");
    };

    const onData = (data: Buffer) => {
      const input = data.toString("utf8");

      for (const char of input) {
        // Allow Ctrl+C to cancel password entry.
        if (char === "\u0003") {
          cleanup();
          reject(new Error("Operation cancelled."));
          return;
        }

        // Enter finishes password entry.
        if (char === "\r" || char === "\n") {
          cleanup();
          resolve(password);
          return;
        }

        // Backspace removes the last character.
        if (char === "\u007f" || char === "\b") {
          if (password.length > 0) {
            password = password.slice(0, -1);
            stdout.write("\b \b");
          }
          continue;
        }

        // Ignore other control characters.
        if (char >= " " && char !== "\u007f") {
          password += char;
          stdout.write("*");
        }
      }
    };

    stdin.on("data", onData);
  });
}

async function createAdmin() {
  const terminal = readline.createInterface({
    input: stdin,
    output: stdout,
  });

  let name: string;
  let email: string;

  try {
    name = (await terminal.question("Admin name: ")).trim();
    email = (await terminal.question("Admin email: ")).trim().toLowerCase();
  } finally {
    terminal.close();
  }

  // Basic input validation.
  if (name.length < 2 || name.length > 100) {
    throw new Error("Name must contain between 2 and 100 characters.");
  }

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid email address.");
  }

  const password = await askHidden("Admin password: ");
  const confirmation = await askHidden("Confirm password: ");

  if (password.length < 12 || password.length > 128) {
    throw new Error("Password must contain 12 to 128 characters.");
  }

  if (password !== confirmation) {
    throw new Error("Passwords do not match.");
  }

  // Import these modules only after environment variables are loaded.
  const { default: connectDB } = await import("../src/lib/mongodb");
  const { default: Admin } = await import("../src/models/Admin");
  const { hashPassword } = await import("../src/lib/password");

  // Connect to MongoDB.
  await connectDB();

  // This project currently supports a single administrator.
  const existingAdmin = await Admin.findOne();

  if (existingAdmin) {
    throw new Error("An admin account already exists. Bootstrap is disabled.");
  }

  // Never store a plain-text password.
  const passwordHash = await hashPassword(password);

  await Admin.create({
    name,
    email,
    passwordHash,
    role: "admin",
    status: "active",
  });

  console.log("\nAdmin account created successfully!");
  console.log(`Admin email: ${email}`);
}

async function main() {
  try {
    await createAdmin();
  } catch (error) {
    console.error(
      "\nAdmin creation failed:",
      error instanceof Error ? error.message : "Unknown error",
    );

    process.exitCode = 1;
  } finally {
    // Close the database connection when the script finishes.
    await mongoose.disconnect();
  }
}

main();
