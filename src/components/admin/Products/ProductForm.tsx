//src/components/admin/products/productform.tsx
"use client";

import { useEffect, useState } from "react";
import styles from "./ProductForm.module.scss";
import { useRouter } from "next/navigation";
import GuideContentRenderer from "@/components/guides/GuideContentRenderer";
import UnsplashImagePicker, {
  UnsplashImageSelection,
} from "../UnsplashImagePicker/UnsplashImagePicker";

interface ProductFormProps {
  productId?: string;
}

interface ProductFormData {
  name: string;
  slug: string;
  brand: string;
  category: string;
  shortDescription: string;
  description: string;
  cardImage: {
    url: string;
    altText: string;
    photographer: string;
    photographerUrl: string;
    photoUrl: string;
  };
  coverImage: {
    url: string;
    altText: string;
    photographer: string;
    photographerUrl: string;
    photoUrl: string;
  };
  asin: string;
  amazonUrl: string;
  specifications: { name: string; value: string }[];
  pros: string[];
  cons: string[];
  bestFor: string[];
  notSuitableFor: string[];
  verdict: string;
  reviewContent: string;

  status: "draft" | "published" | "archived";
  featured: boolean;
  metaTitle: string;
  metaDescription: string;
}

const initialFormData: ProductFormData = {
  name: "",
  slug: "",
  brand: "",
  category: "",
  shortDescription: "",
  description: "",
  cardImage: {
    url: "",
    altText: "",
    photographer: "",
    photographerUrl: "",
    photoUrl: "",
  },
  coverImage: {
    url: "",
    altText: "",
    photographer: "",
    photographerUrl: "",
    photoUrl: "",
  },
  asin: "",
  amazonUrl: "",
  specifications: [],
  pros: [""],
  cons: [""],
  bestFor: [""],
  notSuitableFor: [""],
  verdict: "",
  reviewContent: "",
  status: "draft",
  featured: false,
  metaTitle: "",
  metaDescription: "",
};

// Convert a product name into a URL-friendly slug.
function createSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function ProductForm({ productId }: ProductFormProps) {
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);

  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [isLoading, setIsLoading] = useState(Boolean(productId));
  const [cardImageError, setCardImageError] = useState(false);
  const [coverImageError, setCoverImageError] = useState(false);

  useEffect(() => {
    if (!productId) return;

    async function loadProduct() {
      try {
        const response = await fetch(`/api/admin/products/${productId}`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load product.");
        }

        const product = data.product;

        setFormData({
          name: product.name ?? "",
          slug: product.slug ?? "",
          brand: product.brand ?? "",
          category: product.category ?? "",
          shortDescription: product.shortDescription ?? "",
          description: product.description ?? "",
          cardImage: {
            url: product.cardImage?.url ?? "",
            altText: product.cardImage?.altText ?? "",
            photographer: product.cardImage?.photographer ?? "",
            photographerUrl: product.cardImage?.photographerUrl ?? "",
            photoUrl: product.cardImage?.photoUrl ?? "",
          },
          coverImage: {
            url: product.coverImage?.url ?? "",
            altText: product.coverImage?.altText ?? "",
            photographer: product.coverImage?.photographer ?? "",
            photographerUrl: product.coverImage?.photographerUrl ?? "",
            photoUrl: product.coverImage?.photoUrl ?? "",
          },
          asin: product.asin ?? "",
          amazonUrl: product.amazonUrl ?? "",
          specifications: product.specifications ?? [],
          pros: product.pros?.length ? product.pros : [""],
          cons: product.cons?.length ? product.cons : [""],
          bestFor: product.bestFor?.length ? product.bestFor : [""],
          notSuitableFor: product.notSuitableFor?.length
            ? product.notSuitableFor
            : [""],
          verdict: product.verdict ?? "",
          reviewContent: product.reviewContent ?? "",
          status: product.status ?? "draft",
          featured: product.featured ?? false,
          metaTitle: product.seo?.metaTitle ?? "",
          metaDescription: product.seo?.metaDescription ?? "",
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load product.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadProduct();
  }, [productId]);

  // Update a single field without changing the other form values.
  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
      ...(name === "name" ? { slug: createSlug(value) } : {}),
    }));
  }

  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    imageType: "cardImage" | "coverImage",
  ) => {
    const { id, value } = event.target;
    const field = id.endsWith("Url") ? "url" : "altText";

    setFormData((prev) => ({
      ...prev,
      [imageType]: {
        ...prev[imageType],
        [field]: value,
        ...(field === "url"
          ? {
              photographer: "",
              photographerUrl: "",
              photoUrl: "",
            }
          : {}),
      },
    }));

    if (imageType === "coverImage") {
      setCoverImageError(false);
    } else {
      setCardImageError(false);
    }
  };

  function selectProductImage(
    imageType: "coverImage" | "cardImage",
    image: UnsplashImageSelection,
  ) {
    setFormData((current) => ({
      ...current,
      [imageType]: {
        url: image.url,
        altText: image.altText,
        photographer: image.photographer,
        photographerUrl: image.photographerUrl,
        photoUrl: image.photoUrl,
      },
    }));

    if (imageType === "coverImage") {
      setCoverImageError(false);
    } else {
      setCardImageError(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setError("");

    const payload = {
      name: formData.name,
      slug: formData.slug,
      brand: formData.brand,
      category: formData.category,
      shortDescription: formData.shortDescription,
      description: formData.description,
      cardImage: formData.cardImage,
      coverImage: formData.coverImage,
      asin: formData.asin,
      amazonUrl: formData.amazonUrl,

      specifications: formData.specifications.filter(
        (item) => item.name.trim() && item.value.trim(),
      ),

      pros: formData.pros.filter((item) => item.trim()),
      cons: formData.cons.filter((item) => item.trim()),
      bestFor: formData.bestFor.filter((item) => item.trim()),
      notSuitableFor: formData.notSuitableFor.filter((item) => item.trim()),

      verdict: formData.verdict,
      reviewContent: formData.reviewContent,
      status: formData.status,
      featured: formData.featured,

      seo: {
        metaTitle: formData.metaTitle,
        metaDescription: formData.metaDescription,
      },
    };

    try {
      const response = await fetch(
        productId ? `/api/admin/products/${productId}` : "/api/admin/products",
        {
          method: productId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save product.");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function updateList(
    field: "pros" | "cons" | "bestFor" | "notSuitableFor",
    index: number,
    value: string,
  ) {
    setFormData((current) => {
      const items = [...current[field]];
      items[index] = value;
      return { ...current, [field]: items };
    });
  }

  function addListItem(field: "pros" | "cons" | "bestFor" | "notSuitableFor") {
    setFormData((current) => ({
      ...current,
      [field]: [...current[field], ""],
    }));
  }

  function removeListItem(
    field: "pros" | "cons" | "bestFor" | "notSuitableFor",
    index: number,
  ) {
    setFormData((current) => ({
      ...current,
      [field]: current[field].filter((_, i) => i !== index),
    }));
  }

  function addSpecification() {
    setFormData((current) => ({
      ...current,
      specifications: [...current.specifications, { name: "", value: "" }],
    }));
  }

  function updateSpecification(
    index: number,
    key: "name" | "value",
    value: string,
  ) {
    setFormData((current) => ({
      ...current,
      specifications: current.specifications.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    }));
  }

  function removeSpecification(index: number) {
    setFormData((current) => ({
      ...current,
      specifications: current.specifications.filter((_, i) => i !== index),
    }));
  }

  if (isLoading) {
    return <div>Loading product...</div>;
  }

  return (
    <div className={styles.formPage}>
      <div className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>CONTENT MANAGEMENT</p>
          <h1>{productId ? "Edit Product" : "Add Product"}</h1>
          <p>
            {productId
              ? "Update product information and affiliate content."
              : "Create a new product for your affiliate content library."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <section className={styles.section}>
          <h2>Basic information</h2>
          <p>Enter the product's essential details.</p>

          <div className={styles.grid}>
            <div className={styles.field}>
              <label htmlFor="name">Product name *</label>
              <input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Logitech MX Master 3S"
                required
                maxLength={150}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="slug">URL slug *</label>
              <input
                id="slug"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                placeholder="logitech-mx-master-3s"
                required
                maxLength={180}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="brand">Brand *</label>
              <input
                id="brand"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                placeholder="e.g. Logitech"
                required
                maxLength={100}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="category">Category *</label>
              <input
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="e.g. Computer Accessories"
                required
                maxLength={100}
              />
            </div>

            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="shortDescription">Short description *</label>
              <textarea
                id="shortDescription"
                name="shortDescription"
                value={formData.shortDescription}
                onChange={handleChange}
                placeholder="A concise summary of this product..."
                required
                maxLength={300}
                rows={3}
              />
              <span>{formData.shortDescription.length}/300 characters</span>
            </div>

            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="description">Full description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Write a detailed product description..."
                rows={6}
              />
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2>Amazon details</h2>
          <p>Provide product information and your affiliate link.</p>

          <div className={styles.grid}>
            <div className={styles.field}>
              <label htmlFor="asin">Amazon ASIN</label>
              <input
                id="asin"
                name="asin"
                value={formData.asin}
                onChange={handleChange}
                placeholder="e.g. B0XXXXXXXX"
                maxLength={10}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="amazonUrl">Amazon affiliate URL</label>
              <input
                id="amazonUrl"
                name="amazonUrl"
                type="url"
                value={formData.amazonUrl}
                onChange={handleChange}
                placeholder="https://www.amazon.in/dp/..."
              />
            </div>
          </div>
        </section>

        {/* Cover Image */}
        <section className={styles.section}>
          <h2>Cover Image</h2>
          <p>Large image displayed at the top of the product review page.</p>

          <div className={styles.imageEditor}>
            <div className={styles.imageFields}>
              <div className={styles.field}>
                <label htmlFor="coverImageUrl">Cover image URL</label>
                <input
                  id="coverImageUrl"
                  type="url"
                  value={formData.coverImage.url}
                  onChange={(event) => handleImageChange(event, "coverImage")}
                  placeholder="https://example.com/cover-image.jpg"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="coverImageAltText">Alt text</label>
                <input
                  id="coverImageAltText"
                  type="text"
                  value={formData.coverImage.altText}
                  onChange={(event) => handleImageChange(event, "coverImage")}
                  placeholder="Describe the cover image"
                  maxLength={200}
                />
              </div>
            </div>

            <div className={`${styles.imagePreview} ${styles.coverPreview}`}>
              {formData.coverImage.url ? (
                <img
                  src={formData.coverImage.url}
                  alt={formData.coverImage.altText || "Cover image preview"}
                />
              ) : (
                <span>Cover image preview</span>
              )}
            </div>
          </div>

          <UnsplashImagePicker
            onSelect={(image) => selectProductImage("coverImage", image)}
          />
        </section>

        {/* Card Image */}
        <section className={styles.section}>
          <h2>Card Image</h2>
          <p>Image displayed in product listing cards and homepage sections.</p>

          <div className={styles.imageEditor}>
            <div className={styles.imageFields}>
              <div className={styles.field}>
                <label htmlFor="cardImageUrl">Card image URL</label>
                <input
                  id="cardImageUrl"
                  type="url"
                  value={formData.cardImage.url}
                  onChange={(event) => handleImageChange(event, "cardImage")}
                  placeholder="https://example.com/card-image.jpg"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="cardImageAltText">Alt text</label>
                <input
                  id="cardImageAltText"
                  type="text"
                  value={formData.cardImage.altText}
                  onChange={(event) => handleImageChange(event, "cardImage")}
                  placeholder="Describe the card image"
                  maxLength={200}
                />
              </div>
            </div>

            <div className={`${styles.imagePreview} ${styles.cardPreview}`}>
              {formData.cardImage.url ? (
                <img
                  src={formData.cardImage.url}
                  alt={formData.cardImage.altText || "Card image preview"}
                />
              ) : (
                <span>Card image preview</span>
              )}
            </div>
          </div>
          <UnsplashImagePicker
            onSelect={(image) => selectProductImage("cardImage", image)}
          />
        </section>

        <section className={styles.section}>
          <h2>Product evaluation</h2>
          <p>Describe product features and your editorial assessment.</p>

          <div className={styles.field}>
            <label>Specifications</label>

            {formData.specifications.map((item, index) => (
              <div className={styles.dynamicRow} key={index}>
                <input
                  value={item.name}
                  placeholder="Specification name"
                  onChange={(event) =>
                    updateSpecification(index, "name", event.target.value)
                  }
                />
                <input
                  value={item.value}
                  placeholder="Specification value"
                  onChange={(event) =>
                    updateSpecification(index, "value", event.target.value)
                  }
                />
                <button
                  type="button"
                  onClick={() => removeSpecification(index)}
                >
                  ×
                </button>
              </div>
            ))}

            <button
              type="button"
              className={styles.addItemButton}
              onClick={addSpecification}
            >
              + Add specification
            </button>
          </div>

          <div className={styles.grid}>
            <DynamicList
              title="Pros"
              field="pros"
              values={formData.pros}
              onChange={updateList}
              onAdd={addListItem}
              onRemove={removeListItem}
            />

            <DynamicList
              title="Cons"
              field="cons"
              values={formData.cons}
              onChange={updateList}
              onAdd={addListItem}
              onRemove={removeListItem}
            />

            <DynamicList
              title="Best for"
              field="bestFor"
              values={formData.bestFor}
              onChange={updateList}
              onAdd={addListItem}
              onRemove={removeListItem}
            />

            <DynamicList
              title="Not suitable for"
              field="notSuitableFor"
              values={formData.notSuitableFor}
              onChange={updateList}
              onAdd={addListItem}
              onRemove={removeListItem}
            />

            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="verdict">Editorial verdict</label>
              <textarea
                id="verdict"
                name="verdict"
                value={formData.verdict}
                onChange={handleChange}
                rows={4}
                placeholder="Your overall assessment of this product..."
              />
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2>Full product review</h2>
          <p>
            Optional long-form review. Write in Markdown and preview it
            instantly.
          </p>

          <div className={styles.grid}>
            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="reviewContent">Review content (Markdown)</label>

              <textarea
                id="reviewContent"
                name="reviewContent"
                value={formData.reviewContent}
                onChange={handleChange}
                rows={16}
                placeholder={`# Product Review

## Introduction
Write your introduction here...

## Features
- Feature one
- Feature two

## Pros and Cons
- Great performance
- Premium price

## Final Verdict
Your conclusion here...`}
              />

              <span>{formData.reviewContent.length}/100000 characters</span>
            </div>

            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label>Live preview</label>

              <div className={styles.markdownPreview}>
                {formData.reviewContent.trim() ? (
                  <GuideContentRenderer content={formData.reviewContent} />
                ) : (
                  <p>Your Markdown preview will appear here.</p>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2>SEO & Publishing</h2>
          <p>Configure search metadata and publication status.</p>

          <div className={styles.grid}>
            <div className={styles.field}>
              <label htmlFor="metaTitle">SEO title</label>
              <input
                id="metaTitle"
                name="metaTitle"
                value={formData.metaTitle}
                onChange={handleChange}
                maxLength={70}
                placeholder="SEO title"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="status">Publication status</label>
              <select
                id="status"
                value={formData.status}
                onChange={(event) =>
                  setFormData((current) => ({
                    ...current,
                    status: event.target.value as ProductFormData["status"],
                  }))
                }
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="metaDescription">SEO description</label>
              <textarea
                id="metaDescription"
                name="metaDescription"
                value={formData.metaDescription}
                onChange={handleChange}
                maxLength={170}
                rows={3}
                placeholder="SEO description..."
              />
              <span>{formData.metaDescription.length}/170 characters</span>
            </div>

            <label className={styles.checkboxField}>
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(event) =>
                  setFormData((current) => ({
                    ...current,
                    featured: event.target.checked,
                  }))
                }
              />
              Feature this product on the website
            </label>
          </div>
        </section>

        {error && (
          <div className={styles.error} role="alert">
            {error}
          </div>
        )}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => router.push("/admin/products")}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={styles.submitButton}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? "Saving..."
              : productId
                ? "Update product"
                : "Save product"}
          </button>
        </div>
      </form>
    </div>
  );
}

type ListField = "pros" | "cons" | "bestFor" | "notSuitableFor";

function DynamicList({
  title,
  field,
  values,
  onChange,
  onAdd,
  onRemove,
}: {
  title: string;
  field: ListField;
  values: string[];
  onChange: (field: ListField, index: number, value: string) => void;
  onAdd: (field: ListField) => void;
  onRemove: (field: ListField, index: number) => void;
}) {
  return (
    <div className={styles.field}>
      <label>{title}</label>

      {values.map((value, index) => (
        <div className={styles.dynamicRow} key={`${field}-${index}`}>
          <input
            value={value}
            onChange={(event) => onChange(field, index, event.target.value)}
            placeholder={`${title} ${index + 1}`}
          />
          <button
            type="button"
            onClick={() => onRemove(field, index)}
            aria-label={`Remove ${title} ${index + 1}`}
          >
            ×
          </button>
        </div>
      ))}

      <button
        type="button"
        className={styles.addItemButton}
        onClick={() => onAdd(field)}
      >
        + Add item
      </button>
    </div>
  );
}
