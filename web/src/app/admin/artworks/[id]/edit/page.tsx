"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import ArtworkEditor, { ArtworkEditorValues } from "@/components/ArtworkEditor";
import { Alert, Loading } from "@/components/ui";
import { api, ApiError } from "@/lib/api";
import type { Artwork } from "@/lib/types";

export default function EditArtworkPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getArtwork(id).then(setArtwork).catch((e: ApiError) => setError(e.message));
  }, [id]);

  async function save(values: ArtworkEditorValues) {
    const artworkId = Number(id);
    await api.updateArtwork(artworkId, {
      title: values.title,
      description: values.description,
      medium: values.medium,
      featured: values.featured,
      tags: values.tags,
    });
    if (values.image) {
      await api.replaceImage(artworkId, values.image);
    }
    router.push("/admin/artworks");
  }

  return (
    <AdminShell title={artwork ? `Edit “${artwork.title}”` : "Edit artwork"}>
      {error && <Alert>{error}</Alert>}
      {!error && !artwork && <Loading />}
      {artwork && <ArtworkEditor initial={artwork} submitLabel="Save changes" onSubmit={save} />}
    </AdminShell>
  );
}
