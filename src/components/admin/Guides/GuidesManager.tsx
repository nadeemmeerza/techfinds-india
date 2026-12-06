
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import styles from "./GuidesManager.module.scss";

interface Guide {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  readTime: string;
  icon: string;
  status: "draft" | "published" | "archived";
  featured: boolean;
  updatedAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface GuidesResponse {
  guides: Guide[];
  pagination: Pagination;
  message?: string;
}

const PAGE_SIZE = 10;

export default function GuidesManager() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [archivingId, setArchivingId] = useState<string | null>(null);

  // Fetch guides whenever search, status or page changes.
  useEffect(() => {
    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(pagination.page),
          limit: String(PAGE_SIZE),
        });

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (status !== "all") {
          params.set("status", status);
        }

        const response = await fetch(
          `/api/admin/guides?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const data: GuidesResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load guides.");
        }

        setGuides(data.guides);
        setPagination(data.pagination);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [search, status, pagination.page]);

  // Archive a guide instead of permanently deleting it.
  async function handleArchive(guide: Guide) {
    const confirmed = window.confirm(
      `Archive "${guide.title}"? It will no longer be published.`,
    );

    if (!confirmed) return;

    try {
      setArchivingId(guide._id);
      setError("");

      const response = await fetch(`/api/admin/guides/${guide._id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to archive guide.");
      }

      setGuides((current) =>
        status === "all" || status === "archived"
          ? current.map((item) =>
              item._id === guide._id
                ? { ...item, status: "archived" }
                : item,
            )
          : current.filter((item) => item._id !== guide._id),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to archive guide.",
      );
    } finally {
      setArchivingId(null);
    }
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPagination((current) => ({ ...current, page: 1 }));
  }

  function handleStatusChange(value: string) {
    setStatus(value);
    setPagination((current) => ({ ...current, page: 1 }));
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  }

  return (
    <div className={styles.manager}>
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>CONTENT MANAGEMENT</p>
          <h1>Buying Guides</h1>
          <p className={styles.description}>
            Create and manage technology buying guides.
          </p>
        </div>

        <Link href="/admin/guides/new" className={styles.addButton}>
          <span aria-hidden="true">+</span>
          Add guide
        </Link>
      </div>

      <section className={styles.toolbar}>
        <div className={styles.searchBox}>
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search by title, category or slug..."
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            aria-label="Search guides"
          />
        </div>

        <select
          value={status}
          onChange={(event) => handleStatusChange(event.target.value)}
          aria-label="Filter guides by status"
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </section>

      <div className={styles.resultsInfo}>
        <span>
          {loading
            ? "Loading guides..."
            : `${pagination.total} guide${pagination.total === 1 ? "" : "s"} found`}
        </span>
      </div>

      {error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      <section className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Guide</th>
                <th>Category</th>
                <th>Status</th>
                <th>Featured</th>
                <th>Last updated</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className={styles.messageCell}>
                    Loading guides...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className={styles.messageCell}>
                    Guides could not be loaded.
                  </td>
                </tr>
              ) : guides.length === 0 ? (
                <tr>
                  <td colSpan={6} className={styles.messageCell}>
                    <strong>No guides found.</strong>
                    <span>Try changing your search or status filter.</span>
                  </td>
                </tr>
              ) : (
                guides.map((guide) => (
                  <tr key={guide._id}>
                    <td>
                      <div className={styles.guideCell}>
                        <span className={styles.guideIcon}>
                          {guide.icon || "📖"}
                        </span>

                        <div className={styles.guideInfo}>
                          <strong>{guide.title}</strong>
                          <span>{guide.slug}</span>
                        </div>
                      </div>
                    </td>

                    <td>{guide.category}</td>

                    <td>
                      <span
                        className={`${styles.status} ${styles[guide.status]}`}
                      >
                        {guide.status}
                      </span>
                    </td>

                    <td>
                      {guide.featured ? (
                        <span className={styles.featured}>Yes</span>
                      ) : (
                        <span className={styles.notFeatured}>No</span>
                      )}
                    </td>

                    <td>{formatDate(guide.updatedAt)}</td>

                    <td>
                      <div className={styles.rowActions}>
                        <Link
                          href={`/admin/guides/${guide._id}/edit`}
                          className={styles.editButton}
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          className={styles.deleteButton}
                          disabled={archivingId === guide._id}
                          onClick={() => handleArchive(guide)}
                        >
                          {archivingId === guide._id
                            ? "Archiving..."
                            : "Archive"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && !error && pagination.totalPages > 0 && (
          <div className={styles.pagination}>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <div className={styles.paginationButtons}>
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() =>
                  setPagination((current) => ({
                    ...current,
                    page: current.page - 1,
                  }))
                }
              >
                Previous
              </button>

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setPagination((current) => ({
                    ...current,
                    page: current.page + 1,
                  }))
                }
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
