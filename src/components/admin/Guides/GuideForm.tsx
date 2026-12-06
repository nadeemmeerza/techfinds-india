"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import GuideContentRenderer from "@/components/guides/GuideContentRenderer";

import styles from "./GuideForm.module.scss";
import UnsplashImagePicker, {
  UnsplashImageSelection,
} from "../UnsplashImagePicker/UnsplashImagePicker";

interface GuideFormProps {
  guideId?: string;
}

interface GuideFormData {
  title: string;
  slug: string;
  description: string;
  category: string;
  readTime: string;

  coverImage: {
    url: string;
    altText: string;
    photographer: string;
    photographerUrl: string;
    photoUrl: string;
  };

  cardImage: {
    url: string;
    altText: string;
    photographer: string;
    photographerUrl: string;
    photoUrl: string;
  };

  content: string;
  featured: boolean;
  icon: string;
  status: "draft" | "published" | "archived";
  seo: {
    metaTitle: string;
    metaDescription: string;
  };
}

const initialFormData: GuideFormData = {
  title: "",
  slug: "",
  description: "",
  category: "",
  readTime: "",
  coverImage: {
    url: "",
    altText: "",
    photographer: "",
    photographerUrl: "",
    photoUrl: "",
  },
  cardImage: {
    url: "",
    altText: "",
    photographer: "",
    photographerUrl: "",
    photoUrl: "",
  },
  content: "",
  featured: false,
  icon: "📖",
  status: "draft",
  seo: {
    metaTitle: "",
    metaDescription: "",
  },
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function GuideForm({ guideId }: GuideFormProps) {
  const router = useRouter();

  const [formData, setFormData] = useState<GuideFormData>(initialFormData);

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [loading, setLoading] = useState(Boolean(guideId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);
  const [coverImageError, setCoverImageError] = useState(false);
  const [cardImageError, setCardImageError] = useState(false);

  useEffect(() => {
    if (!guideId) return;

    async function loadGuide() {
      try {
        const response = await fetch(`/api/admin/guides/${guideId}`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load guide.");
        }

        const guide = data.guide;

        setFormData({
          title: guide.title || "",
          slug: guide.slug || "",
          description: guide.description || "",
          category: guide.category || "",
          readTime: String(guide.readTime ?? ""),
          coverImage: {
            url: guide.coverImage?.url || "",
            altText: guide.coverImage?.altText || "",
            photographer: guide.coverImage?.photographer || "",
            photographerUrl: guide.coverImage?.photographerUrl || "",
            photoUrl: guide.coverImage?.photoUrl || "",
          },
          cardImage: {
            url: guide.cardImage?.url || "",
            altText: guide.cardImage?.altText || "",
            photographer: guide.cardImage?.photographer || "",
            photographerUrl: guide.cardImage?.photographerUrl || "",
            photoUrl: guide.cardImage?.photoUrl || "",
          },
          content: guide.content || "",
          featured: guide.featured ?? false,
          icon: guide.icon || "📖",
          status: guide.status || "draft",
          seo: {
            metaTitle: guide.seo?.metaTitle || "",
            metaDescription: guide.seo?.metaDescription || "",
          },
        });

        setSlugManuallyEdited(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load guide.");
      } finally {
        setLoading(false);
      }
    }

    loadGuide();
  }, [guideId]);

  function handleChange(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = event.target;

    if (name === "title") {
      setFormData((current) => ({
        ...current,
        title: value,
        slug: slugManuallyEdited ? current.slug : createSlug(value),
      }));
      return;
    }

    if (name === "slug") {
      setSlugManuallyEdited(true);
    }

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleSeoChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      seo: {
        ...current.seo,
        [name]: value,
      },
    }));
  }

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>,
    imageType: "coverImage" | "cardImage",
  ) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [imageType]: {
        ...current[imageType],
        [name]: value,
        ...(name === "url"
          ? {
              photographer: "",
              photographerUrl: "",
              photoUrl: "",
            }
          : {}),
      },
    }));

    if (name === "url") {
      if (imageType === "coverImage") {
        setCoverImageError(false);
      } else {
        setCardImageError(false);
      }
    }
  }

  function selectGuideImage(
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
    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        guideId ? `/api/admin/guides/${guideId}` : "/api/admin/guides",
        {
          method: guideId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save guide.");
      }

      router.push("/admin/guides");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save guide.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Loading guide...</p>;
  }

  return (
    <div className={styles.formPage}>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>CONTENT MANAGEMENT</p>
        <h1>{guideId ? "Edit Buying Guide" : "Create Buying Guide"}</h1>
        <p>Write and manage technology buying guides.</p>
      </header>

      <form className={styles.form} onSubmit={handleSubmit}>
        <section className={styles.section}>
          <h2>Guide information</h2>
          <p>Basic information displayed on the public website.</p>

          <div className={styles.grid}>
            <div className={styles.field}>
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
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
                required
                maxLength={180}
              />
              <span>Example: how-to-choose-a-keyboard</span>
            </div>

            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                maxLength={300}
                rows={3}
              />
              <span>{formData.description.length}/300</span>
            </div>

            <div className={styles.field}>
              <label htmlFor="category">Category *</label>
              <input
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="Keyboards"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="readTime">Reading time</label>
              <input
                id="readTime"
                type="text"
                name="readTime"
                value={formData.readTime}
                onChange={handleChange}
                placeholder="6 min read"
              />
              <span>Estimated reading time in minutes</span>
            </div>

            <div className={styles.field}>
              <label htmlFor="icon">Icon</label>
              <input
                id="icon"
                name="icon"
                value={formData.icon}
                onChange={handleChange}
                maxLength={10}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="status">Publication status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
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
              Feature this guide
            </label>
          </div>
        </section>

        <section className={styles.section}>
          <h2>Cover image</h2>
          <p>This image appears at the top of the published guide.</p>

          <div className={styles.coverImageGrid}>
            {/* Image fields */}
            <div className={styles.coverImageFields}>
              <div className={styles.field}>
                <label htmlFor="coverImageUrl">Image URL</label>
                <input
                  id="coverImageUrl"
                  name="url"
                  type="url"
                  value={formData.coverImage.url}
                  onChange={(event) => handleImageChange(event, "coverImage")}
                  placeholder="https://example.com/cover-image.jpg"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="coverImageAlt">Alternative text</label>
                <input
                  id="coverImageAlt"
                  name="altText"
                  value={formData.coverImage.altText}
                  onChange={(event) => handleImageChange(event, "coverImage")}
                  maxLength={200}
                  placeholder="Describe the cover image"
                />
              </div>
            </div>

            {/* Live image preview */}
            <div className={styles.coverImagePreview}>
              <label>Image preview</label>

              <div className={styles.checkerboard}>
                {formData.coverImage.url && !coverImageError ? (
                  <img
                    key={formData.coverImage.url}
                    src={formData.coverImage.url}
                    alt={formData.coverImage.altText || "Cover image preview"}
                    onError={() => setCoverImageError(true)}
                  />
                ) : (
                  <span>
                    {coverImageError
                      ? "Unable to load image"
                      : "Image preview will appear here"}
                  </span>
                )}
              </div>
            </div>
          </div>
          <UnsplashImagePicker
            onSelect={(image) => selectGuideImage("coverImage", image)}
          />
        </section>

        <section className={styles.section}>
          <h2>Card image</h2>
          <p>
            This image appears in guide listing cards and homepage previews.
          </p>

          <div className={styles.coverImageGrid}>
            <div className={styles.coverImageFields}>
              <div className={styles.field}>
                <label htmlFor="cardImageUrl">Image URL</label>
                <input
                  id="cardImageUrl"
                  name="url"
                  type="url"
                  value={formData.cardImage.url}
                  onChange={(event) => handleImageChange(event, "cardImage")}
                  placeholder="https://example.com/card-image.jpg"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="cardImageAlt">Alternative text</label>
                <input
                  id="cardImageAlt"
                  name="altText"
                  value={formData.cardImage.altText}
                  onChange={(event) => handleImageChange(event, "cardImage")}
                  maxLength={200}
                  placeholder="Describe the card image"
                />
              </div>
            </div>

            <div className={styles.coverImagePreview}>
              <label>Image preview</label>

              <div className={styles.checkerboard}>
                {formData.cardImage.url && !cardImageError ? (
                  <img
                    key={formData.cardImage.url}
                    src={formData.cardImage.url}
                    alt={formData.cardImage.altText || "Card image preview"}
                    onError={() => setCardImageError(true)}
                  />
                ) : (
                  <span>
                    {cardImageError
                      ? "Unable to load image"
                      : "Image preview will appear here"}
                  </span>
                )}
              </div>
            </div>
          </div>
          <UnsplashImagePicker
            onSelect={(image) => selectGuideImage("cardImage", image)}
          />
        </section>

        <section className={styles.section}>
          <h2>Guide content</h2>
          <p>Write your guide using Markdown formatting.</p>

          <div className={styles.editorToolbar}>
            <button
              type="button"
              className={!preview ? styles.activeTab : ""}
              onClick={() => setPreview(false)}
            >
              Write
            </button>

            <button
              type="button"
              className={preview ? styles.activeTab : ""}
              onClick={() => setPreview(true)}
            >
              Preview
            </button>
          </div>

          {preview ? (
            <div className={styles.markdownPreview}>
              {formData.content.trim() ? (
                <GuideContentRenderer content={formData.content} />
              ) : (
                <p>Your guide preview will appear here.</p>
              )}
            </div>
          ) : (
            <div className={styles.field}>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                required
                maxLength={100000}
                rows={22}
                placeholder={"# Your guide title\n\nWrite your guide here..."}
                className={styles.contentEditor}
              />
              <span>{formData.content.length}/100000</span>
            </div>
          )}
        </section>

        <section className={styles.section}>
          <h2>Search engine optimization</h2>
          <p>Optional metadata for search engines.</p>

          <div className={styles.grid}>
            <div className={styles.field}>
              <label htmlFor="metaTitle">Meta title</label>
              <input
                id="metaTitle"
                name="metaTitle"
                value={formData.seo.metaTitle}
                onChange={handleSeoChange}
                maxLength={70}
              />
              <span>{formData.seo.metaTitle.length}/70</span>
            </div>

            <div className={styles.field}>
              <label htmlFor="metaDescription">Meta description</label>
              <textarea
                id="metaDescription"
                name="metaDescription"
                value={formData.seo.metaDescription}
                onChange={handleSeoChange}
                maxLength={170}
                rows={3}
              />
              <span>{formData.seo.metaDescription.length}/170</span>
            </div>
          </div>
        </section>

        {error && (
          <div className={styles.error} role="alert">
            {error}
          </div>
        )}

        <div className={styles.actions}>
          <Link href="/admin/guides" className={styles.cancelButton}>
            Cancel
          </Link>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={saving}
          >
            {saving ? "Saving..." : guideId ? "Update guide" : "Create guide"}
          </button>
        </div>
      </form>
    </div>
  );
}
