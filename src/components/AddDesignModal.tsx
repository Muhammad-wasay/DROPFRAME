import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { Upload, X } from "lucide-react";
import { isSafeImageDataUrl } from "../lib/authStore";
import {
  CATALOG_CATEGORIES,
  type CatalogCategory,
  type PosterCatalogItem,
} from "../lib/posterCatalog";

interface AddDesignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: PosterCatalogItem) => void;
}

const VALID_CATEGORIES = CATALOG_CATEGORIES.filter(
  (c): c is CatalogCategory => c !== "All"
);

export function AddDesignModal({
  isOpen,
  onClose,
  onAdd,
}: AddDesignModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CatalogCategory>("Street");
  const [concept, setConcept] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string>("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && isSafeImageDataUrl(reader.result)) {
        setImageDataUrl(reader.result);
        setError("");
      } else {
        setError("Upload a valid JPG, PNG, WebP, or GIF image file.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Give your design a short title.");
      return;
    }
    if (!imageDataUrl) {
      setError("Upload a poster artwork image (JPG, PNG, or WebP).");
      return;
    }

    const newItem: PosterCatalogItem = {
      id: `custom-${Date.now()}`,
      title: cleanTitle.toUpperCase(),
      subtitle: "CUSTOM UPLOAD",
      stamp: "USER 01",
      category,
      image: imageDataUrl,
      treatment: "editorial-minimal",
      concept:
        concept.trim() ||
        "Community contributed poster concept saved directly in this studio.",
      promptRecipe: `${cleanTitle}, ${category} editorial poster design, print quality.`,
      styleId: "editorial-minimal",
      isUserAdded: true,
    };

    onAdd(newItem);
    setTitle("");
    setConcept("");
    setImageDataUrl("");
    setError("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-design-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-reveal w-full max-w-lg rounded-lg border-2 border-ink bg-paper-2 p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="add-design-title" className="text-xl font-bold text-ink">
              Add a Poster Design
            </h2>
            <p className="mt-1 text-sm text-ink-2">
              Pin a poster concept directly onto the moving showcase and studio
              archive.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-sm p-1.5 text-ink-2 hover:bg-paper-3 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="custom-design-file"
              className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-rule-2 bg-paper p-5 text-center transition-colors hover:border-ink hover:bg-paper-3/60"
            >
              {imageDataUrl ? (
                <img
                  src={imageDataUrl}
                  alt="Uploaded poster preview"
                  className="max-h-44 rounded-sm object-contain"
                />
              ) : (
                <>
                  <Upload className="h-5 w-5 text-ink-2" />
                  <span className="mt-2 text-sm font-semibold text-ink">
                    Upload poster image
                  </span>
                  <span className="mt-1 text-xs text-ink-2">
                    JPG, PNG, or WebP stored in your browser
                  </span>
                </>
              )}
              <input
                id="custom-design-file"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="custom-design-title"
                className="block text-xs font-semibold text-ink"
              >
                Title
              </label>
              <input
                id="custom-design-title"
                type="text"
                maxLength={28}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="MIDNIGHT PRINT"
                className="mt-1 w-full rounded-md border border-rule-2 bg-paper px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="custom-design-category"
                className="block text-xs font-semibold text-ink"
              >
                Category
              </label>
              <select
                id="custom-design-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as CatalogCategory)
                }
                className="mt-1 w-full rounded-md border border-rule-2 bg-paper px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
              >
                {VALID_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="custom-design-concept"
              className="block text-xs font-semibold text-ink"
            >
              Concept Note
            </label>
            <textarea
              id="custom-design-concept"
              rows={2}
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              placeholder="Screenprint style poster with distressed paper texture"
              className="mt-1 w-full rounded-md border border-rule-2 bg-paper px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>

          {error ? (
            <p className="text-sm font-medium text-accent" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md border border-rule-2 bg-paper-2 px-4 py-2 text-sm font-medium text-ink hover:bg-paper-3 whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-md bg-ink px-5 py-2 text-sm font-semibold text-paper-2 transition-colors hover:bg-accent whitespace-nowrap"
            >
              Add to Showcase
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
