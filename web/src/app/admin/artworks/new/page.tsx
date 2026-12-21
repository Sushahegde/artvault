"use client";

import { useRouter } from "next/navigation";
import AdminShell from "@/components/AdminShell";
import ArtworkEditor, { ArtworkEditorValues } from "@/components/ArtworkEditor";
import { api } from "@/lib/api";

export default function NewArtworkPage() {
  const router = useRouter();

  async function create(values: ArtworkEditorValues) {
    const form = new FormData();
    form.append("image", values.image as File);
    form.append("title", values.title);
    form.append("description", values.description);
    form.append("medium", values.medium);
    form.append("featured", String(values.featured));
    values.tags.forEach((t) => form.append("tags", t));
    const created = await api.createArtwork(form);
    router.push(`/artworks/${created.id}`);
  }

  return (
    <AdminShell title="Upload artwork">
      <ArtworkEditor submitLabel="Publish to gallery" onSubmit={create} />
    </AdminShell>
  );
}
