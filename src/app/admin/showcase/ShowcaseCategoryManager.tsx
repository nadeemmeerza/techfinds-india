
"use client";

import { useEffect, useState } from "react";
import styles from "./showcase.module.scss";

interface Category {
  _id: string;
  name: string;
  slug: string;
  displayOrder: number;
  status: "active" | "inactive";
}

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function ShowcaseCategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadCategories() {
    try {
      const response = await fetch(
        "/api/admin/showcase/categories",
        { cache: "no-store" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load categories.");
      }

      setCategories(data.categories);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/showcase/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          slug: createSlug(name),
          displayOrder: categories.length,
          status: "active",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create category.");
      }

      setName("");
      setMessage("Category created successfully.");

      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className={styles.section}>
      <h2>Showcase categories</h2>
      <p>Create independent categories for your homepage showcase.</p>

      <form onSubmit={handleSubmit} className={styles.categoryForm}>
        <div className={styles.categoryInput}>
          <label htmlFor="categoryName">Category name</label>
          <input
            id="categoryName"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Build Your Workspace"
            maxLength={100}
            required
          />
        </div>

        <button type="submit" disabled={isSaving || name.trim().length < 2}>
          {isSaving ? "Adding..." : "Add category"}
        </button>
      </form>

      {error && <p className={styles.error}>{error}</p>}
      {message && <p role="status">{message}</p>}

      <div className={styles.categoryList}>
        {isLoading ? (
          <p>Loading categories...</p>
        ) : categories.length === 0 ? (
          <p>No showcase categories created yet.</p>
        ) : (
          categories.map((category) => (
            <div className={styles.categoryItem} key={category._id}>
              <div>
                <strong>{category.name}</strong>
                <span>{category.slug}</span>
              </div>

              <span
                className={
                  category.status === "active"
                    ? styles.activeStatus
                    : styles.inactiveStatus
                }
              >
                {category.status}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

