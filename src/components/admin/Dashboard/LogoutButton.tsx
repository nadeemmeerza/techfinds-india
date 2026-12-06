
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import styles from "./LogoutButton.module.scss";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch {
      setError("Unable to log out. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className={styles.container}>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className={styles.button}
      >
        {loading ? "Signing out..." : "Sign out"}
      </button>

      {error && <p role="alert">{error}</p>}
    </div>
  );
}
