"use client";

import { FormEvent, useState } from "react";
import styles from "./UnsplashImagePicker.module.scss";

export interface UnsplashImageSelection {
  url: string;
  altText: string;
  photographer: string;
  photographerUrl: string;
  photoUrl: string;
}

interface UnsplashPhoto extends UnsplashImageSelection {
  id: string;
  thumbnailUrl: string;
  downloadLocation: string;
}

interface UnsplashImagePickerProps {
  onSelect: (image: UnsplashImageSelection) => void;
}

export default function UnsplashImagePicker({
  onSelect,
}: UnsplashImagePickerProps) {
  const [query, setQuery] = useState("");
  const [photos, setPhotos] = useState<UnsplashPhoto[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectingId, setSelectingId] = useState("");
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  async function handleSearch() {
    const searchTerm = query.trim();

    if (!searchTerm) {
      setError("Enter something to search.");
      return;
    }

    setIsSearching(true);
    setError("");
    setHasSearched(true);
    setPhotos([]);

    try {
      const response = await fetch(
        `/api/admin/unsplash/search?query=${encodeURIComponent(searchTerm)}`,
        { cache: "no-store" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to search images.");
      }

      const results: UnsplashPhoto[] = (data.photos ?? []).map(
        (photo: {
          id: string;
          alt: string;
          imageUrl: string;
          thumbnailUrl: string;
          downloadLocation: string;
          photographer: string;
          photographerUrl: string;
          photoUrl: string;
        }) => ({
          id: photo.id,
          url: photo.imageUrl,
          altText: photo.alt,
          thumbnailUrl: photo.thumbnailUrl,
          downloadLocation: photo.downloadLocation,
          photographer: photo.photographer,
          photographerUrl: photo.photographerUrl,
          photoUrl: photo.photoUrl,
        }),
      );

      setPhotos(results);

      if (!data.photos?.length) {
        setError("No images found. Try another search.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to search Unsplash.",
      );
    } finally {
      setIsSearching(false);
    }
  }

  async function handleSelect(photo: UnsplashPhoto) {
    setSelectingId(photo.id);
    setError("");

    try {
      const response = await fetch("/api/admin/unsplash/select", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          downloadLocation: photo.downloadLocation,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to select this image.");
      }

      onSelect({
        url: photo.url,
        altText: photo.altText,
        photographer: photo.photographer,
        photographerUrl: photo.photographerUrl,
        photoUrl: photo.photoUrl,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to select this image.",
      );
    } finally {
      setSelectingId("");
    }
  }

  function attributionUrl(value: string) {
    const url = new URL(value);
    url.searchParams.set("utm_source", "techfindsindia");
    url.searchParams.set("utm_medium", "referral");
    return url.toString();
  }

  return (
    <div className={styles.picker}>
      <div className={styles.searchForm}>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleSearch();
            }
          }}
          placeholder="Search technology, laptop, workspace..."
          maxLength={100}
          aria-label="Search Unsplash images"
        />

        <button type="button" disabled={isSearching} onClick={handleSearch}>
          {isSearching ? "Searching..." : "Search Unsplash"}
        </button>
      </div>

      {error && (
        <p className={styles.message} role="alert">
          {error}
        </p>
      )}

      {isSearching && <p className={styles.status}>Searching images...</p>}

      {!isSearching && hasSearched && photos.length > 0 && (
        <div className={styles.results}>
          {photos.map((photo) => (
            <article className={styles.photo} key={photo.id}>
              <img
                src={photo.thumbnailUrl}
                alt={photo.altText}
                loading="lazy"
              />

              <div className={styles.photoInfo}>
                <a
                  href={attributionUrl(photo.photographerUrl)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {photo.photographer}
                </a>

                <button
                  type="button"
                  onClick={() => handleSelect(photo)}
                  disabled={Boolean(selectingId)}
                >
                  {selectingId === photo.id ? "Selecting..." : "Use image"}
                </button>
              </div>

              <a
                className={styles.photoLink}
                href={attributionUrl(photo.photoUrl)}
                target="_blank"
                rel="noreferrer"
              >
                View on Unsplash
              </a>
            </article>
          ))}
        </div>
      )}

      <p className={styles.credit}>
        Photos provided by{" "}
        <a
          href="https://unsplash.com/?utm_source=techfindsindia&utm_medium=referral"
          target="_blank"
          rel="noreferrer"
        >
          Unsplash
        </a>
      </p>
    </div>
  );
}
