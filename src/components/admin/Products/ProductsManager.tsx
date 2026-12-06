"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import styles from "./ProductsManager.module.scss";

// Product data returned by our admin API.
interface Product {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  image?: {
    url?: string;
    altText?: string;
  };
  status: "draft" | "published" | "archived";
  featured: boolean;
  asin?: string;
  amazonUrl?: string;
  updatedAt: string;
}

// Pagination information returned by the API.
interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ProductsResponse {
  products: Product[];
  pagination: Pagination;
  message?: string;
}

const PAGE_SIZE = 10;

export default function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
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

  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Fetch products whenever search, status or page changes.
  useEffect(() => {
    const controller = new AbortController();

    // Small delay prevents an API request on every keystroke.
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
          `/api/admin/products?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const data: ProductsResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load products.");
        }

        setProducts(data.products);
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

  //   delete the product
  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `Archive "${product.name}"? It will no longer be published.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(product._id);
      setError("");

      const response = await fetch(`/api/admin/products/${product._id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete product.");
      }

      setProducts((current) =>
        status === "all" || status === "archived"
          ? current.map((item) =>
              item._id === product._id ? { ...item, status: "archived" } : item,
            )
          : current.filter((item) => item._id !== product._id),
      );

      
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete product.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  // Reset to the first page when filters change.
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
      {/* Page heading */}
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>CONTENT MANAGEMENT</p>
          <h1>Products</h1>
          <p className={styles.description}>
            Manage your product information and Amazon affiliate content.
          </p>
        </div>

        <Link href="/admin/products/new" className={styles.addButton}>
          <span aria-hidden="true">+</span>
          Add product
        </Link>
      </div>

      {/* Search and filters */}
      <section className={styles.toolbar}>
        <div className={styles.searchBox}>
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search by product name, brand or ASIN..."
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            aria-label="Search products"
          />
        </div>

        <select
          value={status}
          onChange={(event) => handleStatusChange(event.target.value)}
          aria-label="Filter products by status"
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </section>

      {/* Product count */}
      <div className={styles.resultsInfo}>
        <span>
          {loading
            ? "Loading products..."
            : `${pagination.total} product${pagination.total === 1 ? "" : "s"} found`}
        </span>
      </div>

      {/* Error state */}
      {error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}

      {/* Products table */}
      <section className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Product</th>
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
                  <td colSpan={5} className={styles.messageCell}>
                    Loading products...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={5} className={styles.messageCell}>
                    Products could not be loaded.
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={5} className={styles.messageCell}>
                    <strong>No products found.</strong>
                    <span>Try changing your search or status filter.</span>
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className={styles.productCell}>
                        <div className={styles.productImage}>
                          {product.image?.url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={product.image.url}
                              alt={product.image.altText || product.name}
                            />
                          ) : (
                            <span aria-hidden="true">▣</span>
                          )}
                        </div>

                        <div className={styles.productInfo}>
                          <strong>{product.name}</strong>
                          <span>{product.brand}</span>
                        </div>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>
                      <span
                        className={`${styles.status} ${styles[product.status]}`}
                      >
                        {product.status}
                      </span>
                    </td>

                    <td>
                      {product.featured ? (
                        <span className={styles.featured}>Yes</span>
                      ) : (
                        <span className={styles.notFeatured}>No</span>
                      )}
                    </td>

                    <td>{formatDate(product.updatedAt)}</td>
                    <td>
                      <div className={styles.rowActions}>
                        <Link
                          href={`/admin/products/${product._id}/edit`}
                          className={styles.editButton}
                        >
                          Edit
                        </Link>

                        <button
                          type="button"
                          className={styles.deleteButton}
                          disabled={deletingId === product._id}
                          onClick={() => handleDelete(product)}
                        >
                          {deletingId === product._id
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

        {/* Pagination */}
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
