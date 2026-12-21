"use client";

import { FormEvent, useState } from "react";
import { Alert, Button, Field, Input, Textarea } from "@/components/ui";
import type { Artwork } from "@/lib/types";

export type ArtworkEditorValues = {
  title: string;
  description: string;
  medium: string;
  featured: boolean;
  tags: string[];
  image: File | null;
};

/** One form for both "upload new" and "edit": the image is required only when creating. */
export default function ArtworkEditor({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Artwork;
  submitLabel: string;
  onSubmit: (values: ArtworkEditorValues) => Promise<void>;
}) {
  const [preview, setPreview] = useState<string | null>(initial?.imageUrl ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const image = data.get("image");
    const file = image instanceof File && image.size > 0 ? image : null;
    const title = String(data.get("title") ?? "").trim();

    if (!title) {
      setFieldErrors({ title: "Give the artwork a title." });
      return;
    }
    if (!initial && !file) {
      setFieldErrors({ image: "Choose an image to upload." });
      return;
    }

    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      await onSubmit({
        title,
        description: String(data.get("description") ?? ""),
        medium: String(data.get("medium") ?? ""),
        featured: data.get("featured") === "on",
        tags: String(data.get("tags") ?? "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        image: file,
      });
    } catch (err) {
      const apiError = err as { message: string; fieldErrors?: Record<string, string> };
      setFieldErrors(apiError.fieldErrors ?? {});
      setError(apiError.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div>
        <Field
          label={initial ? "Replace image (optional)" : "Image"}
          htmlFor="image"
          hint="JPEG, PNG, WEBP or GIF, up to 10 MB."
          error={fieldErrors.image}
        >
          <input
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setPreview(f ? URL.createObjectURL(f) : (initial?.imageUrl ?? null));
            }}
            className="text-sm file:mr-4 file:border file:border-rule file:bg-sheet file:px-4 file:py-2 file:font-semibold file:text-ink hover:file:border-ink"
          />
        </Field>
        <div className="mt-5 flex min-h-56 items-center justify-center bg-sheet p-3">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Preview of the selected image" className="max-h-96 w-auto" />
          ) : (
            <p className="text-graphite">The preview appears here.</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-6 bg-sheet p-6 sm:p-8">
        {error && <Alert>{error}</Alert>}
        <Field label="Title" htmlFor="title" error={fieldErrors.title}>
          <Input id="title" name="title" defaultValue={initial?.title} maxLength={150} required aria-invalid={fieldErrors.title ? true : undefined} />
        </Field>
        <Field label="Medium" htmlFor="medium" hint="For example pencil, ink, charcoal, digital." error={fieldErrors.medium}>
          <Input id="medium" name="medium" defaultValue={initial?.medium ?? ""} maxLength={50} />
        </Field>
        <Field label="Description" htmlFor="description" error={fieldErrors.description}>
          <Textarea id="description" name="description" rows={4} maxLength={2000} defaultValue={initial?.description ?? ""} />
        </Field>
        <Field label="Tags" htmlFor="tags" hint="Separate with commas, for example: portrait, ink" error={fieldErrors.tags}>
          <Input id="tags" name="tags" defaultValue={initial?.tags.join(", ") ?? ""} />
        </Field>
        <label className="flex items-center gap-3">
          <input type="checkbox" name="featured" defaultChecked={initial?.featured ?? false} className="h-5 w-5 accent-ultra" />
          <span>Feature on the home page</span>
        </label>
        <Button type="submit" disabled={saving} className="self-start">
          {saving ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
