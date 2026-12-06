//src/app/admin/showcase/ShowcaseProductForm.tsx
"use client";

import { useEffect, useState } from "react";
import styles from "./showcase.module.scss";

interface Product {
  _id: string;
  name: string;
  brand: string;
  category: string;
  image?: {
    url?: string;
    altText?: string;
  };
}

interface SavedShowcaseItem {
  category: string;
  image: string;
}

export default function ShowcaseProductForm() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [addedProductIds, setAddedProductIds] = useState<string[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    async function loadData() {
      try {
        setIsLoading(true);
        setError("");

        // Load all published products.
        const allProducts: Product[] = [];
        let page = 1;
        let totalPages = 1;

        do {
          const params = new URLSearchParams({
            status: "published",
            page: String(page),
            limit: "50",
          });

          const response = await fetch(`/api/admin/products?${params}`, {
            cache: "no-store",
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || "Unable to fetch products.");
          }

          allProducts.push(...data.products);
          totalPages = data.pagination.totalPages;
          page++;
        } while (page <= totalPages);

        setProducts(allProducts);

        const uniqueCategories = [
          ...new Set(
            allProducts
              .map((product) => product.category?.trim())
              .filter((category): category is string => Boolean(category)),
          ),
        ].sort((a, b) => a.localeCompare(b));

        setCategories(uniqueCategories);

        // Load previously saved homepage showcase items.
        const showcaseResponse = await fetch("/api/admin/showcase", {
          cache: "no-store",
        });

        const showcaseData = await showcaseResponse.json();

        if (!showcaseResponse.ok) {
          throw new Error(
            showcaseData.message || "Unable to load saved showcase items.",
          );
        }

        const savedItems: SavedShowcaseItem[] = showcaseData.items || [];

        // Restore selections by matching category and image URL.
        const savedProductIds = savedItems
          .map((item) => {
            const matchingProduct = allProducts.find(
              (product) =>
                product.category === item.category &&
                product.image?.url === item.image,
            );

            return matchingProduct?._id;
          })
          .filter((id): id is string => Boolean(id));

        setAddedProductIds(savedProductIds);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load showcase data.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, []);

  const filteredProducts = products.filter(
    (product) => product.category === selectedCategory,
  );

  const showcaseProducts = addedProductIds
    .map((id) => products.find((product) => product._id === id))
    .filter((product): product is Product => Boolean(product));

  const safeCarouselIndex = showcaseProducts.length
    ? carouselIndex % showcaseProducts.length
    : 0;

  const visibleShowcaseProducts = Array.from(
    { length: Math.min(3, showcaseProducts.length) },
    (_, index) =>
      showcaseProducts[
        (safeCarouselIndex + index) % showcaseProducts.length
      ],
  );

  function handleCarouselNext() {
    if (showcaseProducts.length <= 3) return;

    setCarouselIndex(
      (current) => (current + 1) % showcaseProducts.length,
    );
  }

  function handleCarouselPrevious() {
    if (showcaseProducts.length <= 3) return;

    setCarouselIndex(
      (current) =>
        (current - 1 + showcaseProducts.length) % showcaseProducts.length,
    );
  }

  function handleCategoryChange(category: string) {
    setSelectedCategory(category);
    setSelectedProduct(null);
  }

  function handleToggleProduct(product: Product) {
    setSaveMessage("");
    setError("");

    setAddedProductIds((current) => {
      // Remove the product if it is already selected.
      if (current.includes(product._id)) {
        return current.filter((id) => id !== product._id);
      }

      // Replace any existing selection from the same category.
      const otherCategories = current.filter((id) => {
        const existingProduct = products.find((item) => item._id === id);
        return existingProduct?.category !== product.category;
      });

      return [...otherCategories, product._id];
    });
  }

  async function handleSave() {
    try {
      setIsSaving(true);
      setError("");
      setSaveMessage("");

      const items: SavedShowcaseItem[] = showcaseProducts.map((product) => ({
        category: product.category,
        image: product.image?.url || "",
      }));

      const response = await fetch("/api/admin/showcase", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ items }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save homepage showcase.");
      }

      setSaveMessage("Homepage showcase saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save homepage showcase.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className={styles.section}>
      <h2>Manage Homepage Showcase</h2>

      <div className={styles.categoryInput}>
        <label htmlFor="showcaseCategory">Select category</label>

        <select
          id="showcaseCategory"
          value={selectedCategory}
          onChange={(event) => handleCategoryChange(event.target.value)}
          disabled={isLoading || categories.length === 0}
        >
          <option value="">
            {isLoading ? "Loading categories..." : "Select a category"}
          </option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {!isLoading && !error && !categories.length && (
        <p className={styles.error}>No published product categories found.</p>
      )}

      {isLoading && <p>Loading published products...</p>}

      {selectedCategory && !isLoading && (
        <div className={styles.showcaseWorkspace}>
          {/* LEFT: PRODUCT LIST */}
          <div className={styles.productList}>
            <h3>
              {selectedCategory} ({filteredProducts.length})
            </h3>

            {filteredProducts.map((product) => {
              const isAdded = addedProductIds.includes(product._id);
              const isSelected = selectedProduct?._id === product._id;

              return (
                <div
                  key={product._id}
                  className={`${styles.productRow} ${
                    isSelected ? styles.selectedRow : ""
                  }`}
                >
                  <button
                    type="button"
                    className={styles.productDetails}
                    onClick={() => setSelectedProduct(product)}
                  >
                    {product.image?.url ? (
                      <img
                        src={product.image.url}
                        alt={product.image.altText || product.name}
                      />
                    ) : (
                      <div className={styles.noImage}>No image</div>
                    )}

                    <span className={styles.productInfo}>
                      <small className={styles.imageUrl}>
                        {product.image?.url || "No image URL"}
                      </small>

                      <small>Category: {product.category}</small>
                    </span>
                  </button>

                  <button
                    type="button"
                    className={isAdded ? styles.removeButton : styles.addButton}
                    onClick={() => handleToggleProduct(product)}
                    disabled={!isAdded && !product.image?.url}
                    title={
                      !product.image?.url
                        ? "This product has no image URL"
                        : undefined
                    }
                  >
                    {isAdded ? "Remove" : "+ Add"}
                  </button>
                </div>
              );
            })}
          </div>

          {/* RIGHT: IMAGE PREVIEW */}
          <aside className={styles.imageViewer}>
            <h3>Image Preview</h3>

            {selectedProduct ? (
              <>
                <div className={styles.checkerboard}>
                  {selectedProduct.image?.url ? (
                    <img
                      src={selectedProduct.image.url}
                      alt={
                        selectedProduct.image.altText || selectedProduct.name
                      }
                    />
                  ) : (
                    <p>No image available</p>
                  )}
                </div>

                <strong>{selectedProduct.name}</strong>
                <small>{selectedProduct.category}</small>
              </>
            ) : (
              <div className={styles.viewerPlaceholder}>
                Select a product to preview its image.
              </div>
            )}
          </aside>
        </div>
      )}

      {/* LIVE HOMEPAGE SHOWCASE PREVIEW */}
      <section className={styles.livePreview}>
        <div className={styles.previewHeading}>
          <h3>Live Homepage Preview</h3>
          <span>{showcaseProducts.length} item(s) added</span>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.visualContent}>
            <p>Build a better workspace</p>
            <h2>Small upgrades. Better productivity.</h2>

            {showcaseProducts.length === 0 ? (
              <div className={styles.previewEmpty}>
                Add products from the list above to see them here.
              </div>
            ) : (
              <>
                <div className={styles.gadgetGrid}>
                  {visibleShowcaseProducts.map((product) => (
                    <div className={styles.gadget} key={product._id}>
                      {product.image?.url ? (
                        <img
                          src={product.image.url}
                          alt={product.image.altText || product.category}
                          className={styles.gadgetImage}
                        />
                      ) : (
                        <div className={styles.gadgetNoImage}>No image</div>
                      )}

                      <span>{product.category}</span>
                    </div>
                  ))}
                </div>

                {showcaseProducts.length > 3 && (
                  <div className={styles.carouselControls}>
                    <button
                      type="button"
                      onClick={handleCarouselPrevious}
                      aria-label="Previous showcase items"
                    >
                      ←
                    </button>

                    <span>
                      {safeCarouselIndex + 1} / {showcaseProducts.length}
                    </span>

                    <button
                      type="button"
                      onClick={handleCarouselNext}
                      aria-label="Next showcase items"
                    >
                      →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* SAVE */}
      <div className={styles.saveActions}>
        <button
          type="button"
          className={styles.saveButton}
          onClick={handleSave}
          disabled={isLoading || isSaving}
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </button>

        {saveMessage && (
          <p className={styles.success}>{saveMessage}</p>
        )}
      </div>
    </section>
  );
}
